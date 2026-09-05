/**
 * Verifies a built public artifact in `dist/`: no review-only route, no
 * noindex inconsistency, and no embedded video whose caption status forbids
 * an in-site embed. This runs only after `release-check.ts` has passed and a
 * public build exists. HTTP delivery is still reported as not-verified until
 * a hosting plan sends a real request.
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { issue, type ValidationIssue } from "../src/lib/contracts/canonical";
import { selectPublicCases } from "../src/lib/cases/selectors";
import {
  buildCaseIndexManifest,
  buildCaseIndexShards,
} from "../src/lib/cases/pagination";
import { INJURIES } from "../src/data/taxonomy/injuries";
import {
  resolveBuildMode,
  robotsTxtBody,
} from "../src/lib/governance/build-mode";
import { siteGovernanceRecordSchema } from "../src/lib/governance/site-digest";
import { auditPublicArtifact } from "../src/lib/governance/public-artifact-audit";
import { publicLaunchPresentationMode } from "../src/lib/governance/public-launch-review-set";
import { buildPublicRouteInventory } from "../src/lib/routes/public-routes";
import { assertPublicHeadersFile } from "../src/lib/security/public-header-contract";
import { validatePublicOutput } from "../src/lib/governance/release-gate";
import { loadContentCollections, REPO_ROOT } from "./check-content";
import {
  checkNbaDeepLinkRedirectArtifacts,
  checkNbaPlainTextCitations,
  checkReviewArtifactScanStability,
  loadBuiltOutput,
  readBoundedArtifactText,
  scanReviewArtifactFiles,
} from "./verify-review-artifact";

export function verifyPublicArtifact(
  root: string = REPO_ROOT,
): ValidationIssue[] {
  const mode = resolveBuildMode();
  if (mode !== "public") {
    return [
      issue(
        "public-artifact-mode",
        "ATLAS_BUILD_MODE",
        `Expected public build mode, got ${mode}`,
      ),
    ];
  }
  const distDir = join(root, "dist");
  if (!existsSync(distDir)) {
    return [
      issue(
        "public-artifact-missing",
        "dist",
        "Build public output before verification",
      ),
    ];
  }
  const { pages, files, artifactFileFacts, artifactFileIssues, artifactScan } =
    loadBuiltOutput(distDir);
  const loaded = loadContentCollections(root);
  const issues: ValidationIssue[] = [...loaded.issues, ...artifactFileIssues];
  const publicCases = selectPublicCases(
    loaded.cases.map((entry) => entry.record),
  );

  issues.push(...validatePublicOutput(pages, files, publicCases));
  issues.push(...checkNbaDeepLinkRedirectArtifacts(distDir, artifactFileFacts));
  const nbaCitations = checkNbaPlainTextCitations(root, pages, publicCases);
  issues.push(...nbaCitations.issues);

  const readText = (path: string): string => {
    const fact = artifactFileFacts.find((file) => file.path === path);
    if (!fact) {
      issues.push(
        issue(
          "public-artifact-required-file",
          path,
          "Required public artifact is missing",
        ),
      );
      return "";
    }
    const read = readBoundedArtifactText(distDir, fact);
    issues.push(...read.issues);
    return read.text ?? "";
  };
  const expectedIndexDocuments = new Map<string, string>([
    [
      "case-index/manifest.json",
      JSON.stringify(
        buildCaseIndexManifest(
          "public",
          publicCases,
          INJURIES.map((injury) => injury.code),
        ),
      ),
    ],
  ]);
  for (const [injury, shards] of buildCaseIndexShards("public", publicCases)) {
    shards.forEach((shard, index) =>
      expectedIndexDocuments.set(
        `case-index/${injury}/${index + 1}.json`,
        JSON.stringify(shard),
      ),
    );
  }
  for (const [path, expected] of expectedIndexDocuments) {
    if (readText(path) !== expected)
      issues.push(
        issue(
          "public-artifact-case-index",
          path,
          "Built case index must exactly match the public-only projection",
        ),
      );
  }
  try {
    assertPublicHeadersFile(readText("_headers"));
  } catch (error) {
    issues.push(issue("public-artifact-headers", "_headers", String(error)));
  }
  try {
    const governance = siteGovernanceRecordSchema.parse(
      JSON.parse(
        readFileSync(join(root, "src/data/site-governance.v1.json"), "utf8"),
      ),
    );
    const routes = buildPublicRouteInventory(
      publicCases,
      loaded.updates.map((entry) => entry.record),
    );
    issues.push(
      ...auditPublicArtifact({
        pages,
        files,
        routes,
        siteUrl: governance.publicSiteUrl ?? "",
        sitemap: readText("sitemap.xml"),
        robots: readText("robots.txt"),
        expectedRobots: robotsTxtBody("public", governance),
        cases: publicCases.map((record) => ({
          id: record.id,
          slug: record.slug,
          videoUrl: record.video.canonicalUrl,
          videoMode: publicLaunchPresentationMode(record),
        })),
        textAssets: files
          .filter((path) => /\.(?:js|css|svg)$/.test(path))
          .map((path) => ({ path, text: readText(path) })),
      }),
    );
  } catch (error) {
    issues.push(issue("public-artifact-input", "governance", String(error)));
  }
  issues.push(
    ...checkReviewArtifactScanStability(
      artifactScan,
      scanReviewArtifactFiles(distDir),
    ),
  );
  return issues;
}

function main(): void {
  const issues = verifyPublicArtifact();
  if (issues.length > 0) {
    for (const entry of issues) {
      console.error(`[${entry.code}] ${entry.path}: ${entry.message}`);
    }
    console.error(
      `verify:public-artifact FAILED with ${issues.length} issue(s)`,
    );
    process.exit(1);
  }
  console.log("Static public artifact checks OK.");
  console.log(
    "HTTP access/header delivery: not-verified — no hosting request has been made; this is not a pass for header delivery.",
  );
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main();
}
