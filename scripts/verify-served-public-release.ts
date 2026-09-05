/** Explicit production origin required. Reads remote bytes; writes only the requested local receipt. */
import { isAbsolute, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { requirePublicSiteUrl } from "../src/lib/governance/build-mode";
import {
  parsePublicArtifactManifestBytes,
  PUBLIC_ARTIFACT_MANIFEST_PATH,
  PUBLIC_RELEASE_MAX_JSON_BYTES,
} from "../src/lib/governance/public-artifact-manifest";
import {
  servedPublicReleaseReceiptBytes,
  verifyServedPublicRelease,
} from "../src/lib/governance/served-public-release-receipt";
import {
  readPublicRegularFile,
  writeNewPublicReleaseFile,
} from "./generate-public-artifact-manifest";

export function parseServedPublicReleaseArguments(args: string[]): {
  manifestPath: string;
  productionUrl: string;
  deploymentId: string;
  rollbackDeploymentId: string | null;
  outputPath: string;
} {
  const values = new Map<string, string>();
  const allowed = new Set([
    "--manifest",
    "--production-url",
    "--deployment-id",
    "--rollback-deployment-id",
    "--output",
  ]);
  for (let index = 0; index < args.length; index += 2) {
    const flag = args[index]!;
    const value = args[index + 1];
    if (
      !allowed.has(flag) ||
      values.has(flag) ||
      !value ||
      value.startsWith("--")
    )
      throw new Error(`Unknown, duplicate, or incomplete argument: ${flag}`);
    values.set(flag, value);
  }
  const productionUrl = values.get("--production-url");
  const deploymentId = values.get("--deployment-id");
  const output = values.get("--output");
  if (!productionUrl || !deploymentId || !output)
    throw new Error(
      "Explicit --production-url, --deployment-id and --output are required",
    );
  const normalizedOrigin = requirePublicSiteUrl(productionUrl).origin;
  const manifestPath = resolve(
    values.get("--manifest") ?? PUBLIC_ARTIFACT_MANIFEST_PATH,
  );
  const outputPath = resolve(output);
  for (const path of [manifestPath, outputPath]) {
    const withinDist = relative(resolve("dist"), path);
    if (
      withinDist === "" ||
      (!isAbsolute(withinDist) &&
        withinDist !== ".." &&
        !withinDist.startsWith(`..${sep}`))
    )
      throw new Error(
        "Manifest and receipt paths must stay outside the public dist directory",
      );
  }
  if (manifestPath === outputPath || !outputPath.endsWith(".json"))
    throw new Error("Receipt output must be a separate local JSON file");
  return {
    manifestPath,
    productionUrl: normalizedOrigin,
    deploymentId,
    rollbackDeploymentId: values.get("--rollback-deployment-id") ?? null,
    outputPath,
  };
}

export async function verifyServedPublicReleaseMain(
  args: string[],
): Promise<boolean> {
  const options = parseServedPublicReleaseArguments(args);
  const manifest = parsePublicArtifactManifestBytes(
    readPublicRegularFile(options.manifestPath, PUBLIC_RELEASE_MAX_JSON_BYTES),
  );
  const receipt = await verifyServedPublicRelease({
    manifest,
    productionUrl: options.productionUrl,
    deploymentId: options.deploymentId,
    rollbackDeploymentId: options.rollbackDeploymentId,
    checkedAt: new Date().toISOString().replace(/\.\d{3}Z$/, "Z"),
  });
  // Persist failure observations before returning nonzero. Never rewrite a prior receipt.
  writeNewPublicReleaseFile(
    options.outputPath,
    servedPublicReleaseReceiptBytes(receipt, manifest),
  );
  console.log(
    `Served public release ${receipt.passed ? "PASS" : "FAIL"}: checked=${receipt.checkedCount} failed=${receipt.failedCount} mismatches=${receipt.mismatchCount}; receipt=${options.outputPath}`,
  );
  return receipt.passed;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  verifyServedPublicReleaseMain(process.argv.slice(2))
    .then((passed) => {
      if (!passed) process.exitCode = 1;
    })
    .catch((error) => {
      console.error(
        error instanceof Error
          ? error.message
          : "Served public release verification failed",
      );
      process.exitCode = 1;
    });
}
