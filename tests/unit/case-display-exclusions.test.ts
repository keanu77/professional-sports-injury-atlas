import { readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { InjuryCase } from "../../src/lib/contracts/case";
import {
  buildCaseIndexManifest,
  buildCaseIndexShards,
  permittedCasesForMode,
} from "../../src/lib/cases/pagination";
import { selectReviewCases } from "../../src/lib/cases/selectors";
import { caseRouteParams } from "../../src/lib/routes/static-paths";
import { projectUpdateForDisplay } from "../../src/lib/cases/display-exclusions";

const directory = new URL("../../src/content/cases/", import.meta.url);
const records: InjuryCase[] = readdirSync(directory)
  .filter((name) => name.endsWith(".json"))
  .map((name) => JSON.parse(readFileSync(new URL(name, directory), "utf8")));
const blocked = records.find(
  (record) => record.slug === "anthony-edwards-ankle-sprain-2023",
)!;

describe("source-bound case display removal", () => {
  it("filters quarterly display entries without rewriting the historical update", () => {
    const original = JSON.parse(
      readFileSync(
        new URL("../../src/content/updates/2026-q3.json", import.meta.url),
        "utf8",
      ),
    );
    const before = JSON.stringify(original);
    const display = projectUpdateForDisplay(original, records);
    expect(display.addedCases).toHaveLength(25);
    expect(display.addedCases.map((entry) => entry.caseId)).not.toContain(
      blocked.id,
    );
    expect(JSON.stringify(original)).toBe(before);
  });

  it("removes the confirmed Taiwan-blocked source from visitor listings", () => {
    expect(
      permittedCasesForMode("review", records).map((record) => record.id),
    ).not.toContain(blocked.id);
  });

  it("does not generate a direct case URL for the removed source", () => {
    expect(caseRouteParams("review", records)).not.toContainEqual({
      slug: blocked.slug,
    });
  });

  it("removes it from deferred search shards and corresponding counts", () => {
    const selected = permittedCasesForMode("review", records);
    const shards = buildCaseIndexShards("review", records);
    const indexed = [...shards.values()].flat(2);
    expect(indexed.map((entry) => entry.id)).not.toContain(blocked.id);
    expect(
      buildCaseIndexManifest("review", records, [
        "acl",
        "ankle-sprain",
        "achilles-rupture",
      ]).totalEntries,
    ).toBe(selected.length);
  });

  it("preserves all original records for private research and medical history", () => {
    expect(records).toHaveLength(26);
    expect(selectReviewCases(records)).toContainEqual(blocked);
    expect(blocked.status).toBe("approved");
    expect(blocked.video.canonicalUrl).toBe(
      "https://www.youtube.com/watch?v=V9mtX4mE8wQ",
    );
  });

  it("does not confuse absent captions with an embedding prohibition", () => {
    for (const slug of [
      "jayson-tatum-achilles-rupture-2025",
      "tyrese-haliburton-achilles-rupture-2025",
    ]) {
      expect(
        permittedCasesForMode("review", records).some(
          (record) => record.slug === slug,
        ),
      ).toBe(true);
    }
  });

  it("does not apply an old source removal to a replacement video", () => {
    const replacement = structuredClone(blocked);
    replacement.video.canonicalUrl =
      "https://www.youtube.com/watch?v=abcdefghijk";
    expect(permittedCasesForMode("review", [replacement])).toEqual([
      replacement,
    ]);
  });

  it("does not remove the 18 NBA sources on inconclusive HTTP 403 evidence", () => {
    expect(
      permittedCasesForMode("review", records).filter(
        (record) => record.video.provider === "nba",
      ),
    ).toHaveLength(18);
    expect(permittedCasesForMode("review", records)).toHaveLength(25);
  });

  it("preserves a verified independent backup of all 26 original case files", () => {
    const root = new URL("../../", import.meta.url);
    const manifest = JSON.parse(
      readFileSync(
        new URL("backups/2026-09-06-embed-audit/manifest.json", root),
        "utf8",
      ),
    );
    const archive = fileURLToPath(new URL(manifest.archivePath, root));
    const sha = (bytes: Buffer) =>
      createHash("sha256").update(bytes).digest("hex");
    expect(sha(readFileSync(archive))).toBe(manifest.archiveSha256);
    expect(manifest.entries).toHaveLength(26);
    for (const entry of manifest.entries) {
      const archived = execFileSync("tar", ["-xOf", archive, entry.path]);
      expect(sha(archived)).toBe(entry.sha256);
      expect(sha(readFileSync(new URL(entry.path, root)))).toBe(entry.sha256);
    }
  });
});
