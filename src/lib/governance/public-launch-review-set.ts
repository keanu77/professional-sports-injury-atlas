/** Strict public-only review bundle for atlas-public-launch-v1. */

import { z } from "astro/zod";

import {
  computeCaseContentDigest,
  computeVideoSourceDigest,
} from "../cases/digest";
import { effectiveVideoRendering } from "../cases/selectors";
import { computeInjuryOverviewDigest } from "../cases/injury-overview-digest";
import { computeQuarterlyUpdateDigest } from "../cases/update-digest";
import type { InjuryCase } from "../contracts/case";
import {
  canonicalJson,
  CanonicalJsonError,
  compareCodePoints,
  issue,
  parseStrictJson,
  SHA256_RE,
  sha256Hex,
  type ValidationIssue,
} from "../contracts/canonical";
import type { InjuryOverview } from "../contracts/injury-overview";
import {
  ATLAS_PUBLIC_LAUNCH_CASE_IDS,
  ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS,
  ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
  type PublicLaunchPolicy,
} from "../contracts/public-launch-policy";
import {
  resolveSourceManifestBinding,
  type SourceManifestRegistryV1,
} from "../contracts/source-manifest-registry";
import type { QuarterlyUpdate } from "../contracts/update";
import {
  PLAYER_PHOTO_REGISTRY_V8_PATH,
  PLAYER_PHOTO_REGISTRY_V8_SHA256,
  type PlayerPhotoRegistryV8,
} from "../contracts/player-photo-registry-v8";
import { photoCreditPresentation } from "../rights/photo-credits";

export const PUBLIC_LAUNCH_REVIEW_SET_PATH =
  "review/public-launch-review-set.v1.json" as const;

export const PUBLIC_LAUNCH_PRESENTATION_COUNTS = Object.freeze({
  "nba-citation": 18,
  "youtube-embed": 5,
  "youtube-external": 3,
} as const);

export type PublicLaunchPresentationMode =
  keyof typeof PUBLIC_LAUNCH_PRESENTATION_COUNTS;

const sha256Lower = z.string().regex(SHA256_RE);
const nonEmpty = z.string().min(1);

const caseBindingSchema = z.strictObject({
  caseId: nonEmpty,
  clinicalDigest: sha256Lower,
});

const sourcePolicyBindingSchema = z.strictObject({
  caseId: nonEmpty,
  candidateId: nonEmpty,
  manifestId: nonEmpty,
  manifestPath: nonEmpty,
  manifestDigest: sha256Lower,
  entryDigest: sha256Lower,
  sourceReviewDecisionPath: nonEmpty,
  sourceReviewDecisionDigest: sha256Lower,
  sourcePolicyVersion: nonEmpty,
});

const photoCreditBindingSchema = z.strictObject({
  caseId: nonEmpty,
  athleteName: nonEmpty,
  registryPath: z.literal(PLAYER_PHOTO_REGISTRY_V8_PATH),
  registryDigest: sha256Lower,
  localFilePath: nonEmpty,
  localFileDigest: sha256Lower,
  creditPresentationDigest: sha256Lower,
});

const videoPresentationSchema = z.strictObject({
  caseId: nonEmpty,
  videoSourceDigest: sha256Lower,
  mode: z.enum(["youtube-embed", "youtube-external", "nba-citation"]),
});

export const publicLaunchReviewSetSchema = z.strictObject({
  schemaVersion: z.literal(1),
  manifestType: z.literal("public-launch-review-set"),
  launchPolicy: z.strictObject({
    path: z.literal(ATLAS_PUBLIC_LAUNCH_POLICY_PATH),
    digest: sha256Lower,
  }),
  cases: z.array(caseBindingSchema).length(26),
  overviews: z
    .array(
      z.strictObject({ injuryCode: nonEmpty, overviewDigest: sha256Lower }),
    )
    .length(3),
  currentUpdate: z.strictObject({
    updateId: z.literal("2026-q3"),
    updateDigest: sha256Lower,
  }),
  rendererTreeDigest: sha256Lower,
  sourcePolicyBindings: z.array(sourcePolicyBindingSchema).length(26),
  photoCreditBindings: z.array(photoCreditBindingSchema).length(26),
  videoPresentations: z.array(videoPresentationSchema).length(26),
  presentationCounts: z.strictObject({
    "youtube-embed": z.literal(5),
    "youtube-external": z.literal(3),
    "nba-citation": z.literal(18),
  }),
});

export type PublicLaunchReviewSet = z.infer<typeof publicLaunchReviewSetSchema>;

export interface ParsedPublicLaunchReviewSet {
  manifest: PublicLaunchReviewSet | null;
  reviewSetDigest: string;
  issues: ValidationIssue[];
}

function stringsIn(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(stringsIn);
  if (value !== null && typeof value === "object") {
    return Object.values(value).flatMap(stringsIn);
  }
  return [];
}

function exactCaseOrder(values: readonly { caseId: string }[]): boolean {
  return (
    values.length === ATLAS_PUBLIC_LAUNCH_CASE_IDS.length &&
    values.every(
      (entry, index) => entry.caseId === ATLAS_PUBLIC_LAUNCH_CASE_IDS[index],
    )
  );
}

function validateManifestSemantics(
  manifest: PublicLaunchReviewSet,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  for (const [field, values] of [
    ["cases", manifest.cases],
    ["sourcePolicyBindings", manifest.sourcePolicyBindings],
    ["photoCreditBindings", manifest.photoCreditBindings],
    ["videoPresentations", manifest.videoPresentations],
  ] as const) {
    if (!exactCaseOrder(values)) {
      issues.push(
        issue(
          "public-launch-review-set-case-order",
          field,
          `${field} must contain the exact sorted atlas-public-launch-v1 case IDs`,
        ),
      );
    }
  }
  if (
    manifest.overviews.some(
      (entry, index) =>
        entry.injuryCode !== ATLAS_PUBLIC_LAUNCH_OVERVIEW_IDS[index],
    )
  ) {
    issues.push(
      issue(
        "public-launch-review-set-overviews",
        "overviews",
        "overviews must contain the exact sorted atlas-public-launch-v1 IDs",
      ),
    );
  }
  for (const [mode, expected] of Object.entries(
    PUBLIC_LAUNCH_PRESENTATION_COUNTS,
  ) as Array<[PublicLaunchPresentationMode, number]>) {
    const actual = manifest.videoPresentations.filter(
      (entry) => entry.mode === mode,
    ).length;
    if (actual !== expected || manifest.presentationCounts[mode] !== actual) {
      issues.push(
        issue(
          "public-launch-review-set-presentation-count",
          `presentationCounts.${mode}`,
          `${mode} must contain exactly ${expected} cases`,
        ),
      );
    }
  }
  return issues;
}

/** Duplicate-key detecting, exact-canonical-byte parser. */
export function parsePublicLaunchReviewSetBytes(
  bytes: Uint8Array | string,
): ParsedPublicLaunchReviewSet {
  const reviewSetDigest = sha256Hex(bytes);
  const text =
    typeof bytes === "string" ? bytes : Buffer.from(bytes).toString("utf8");
  let parsed: unknown;
  try {
    parsed = parseStrictJson(text);
  } catch (error) {
    return {
      manifest: null,
      reviewSetDigest,
      issues: [
        issue(
          "public-launch-review-set-parse",
          "",
          error instanceof CanonicalJsonError ? error.message : String(error),
        ),
      ],
    };
  }

  const issues: ValidationIssue[] = [];
  if (canonicalJson(parsed) !== text) {
    issues.push(
      issue(
        "public-launch-review-set-not-canonical",
        "",
        "public launch review-set bytes must be exact canonical JSON without a trailing newline",
      ),
    );
  }
  for (const value of stringsIn(parsed)) {
    if (/pending(?:-owner)?-signoff|pending signoff/i.test(value)) {
      issues.push(
        issue(
          "public-launch-review-set-pending-signoff",
          "",
          "pending-signoff data is forbidden from the public launch review set",
        ),
      );
      break;
    }
    if (/^\/(?:api\/)?review(?:\/|$)/.test(value)) {
      issues.push(
        issue(
          "public-launch-review-set-review-route",
          "",
          "review-only routes are forbidden from the public launch review set",
        ),
      );
      break;
    }
  }
  const result = publicLaunchReviewSetSchema.safeParse(parsed);
  if (!result.success) {
    issues.push(
      ...result.error.issues.map((entry) =>
        issue(
          "public-launch-review-set-schema",
          entry.path.join("."),
          entry.message,
        ),
      ),
    );
  } else {
    issues.push(...validateManifestSemantics(result.data));
  }
  if (!result.success || issues.length > 0) {
    return { manifest: null, reviewSetDigest, issues };
  }
  return { manifest: result.data, reviewSetDigest, issues };
}

export interface PublicLaunchReviewSetPhotoInputs {
  photoRegistryPath: typeof PLAYER_PHOTO_REGISTRY_V8_PATH;
  photoRegistryDigest: string;
  photoRegistry: PlayerPhotoRegistryV8;
  localPhotoDigests: ReadonlyMap<string, string>;
}

export interface PublicLaunchReviewSetBuildInput extends PublicLaunchReviewSetPhotoInputs {
  policy: PublicLaunchPolicy;
  policyDigest: string;
  cases: readonly InjuryCase[];
  overviews: readonly InjuryOverview[];
  currentUpdate: QuarterlyUpdate;
  rendererTreeDigest: string;
  registry: SourceManifestRegistryV1;
}

export class PublicLaunchReviewSetError extends Error {}

export function publicLaunchPresentationMode(
  record: InjuryCase,
): PublicLaunchPresentationMode {
  if (record.video.provider === "nba") return "nba-citation";
  if (record.video.provider !== "youtube") {
    throw new PublicLaunchReviewSetError(
      `unsupported public launch video provider ${record.video.provider}`,
    );
  }
  return effectiveVideoRendering(record) === "embed"
    ? "youtube-embed"
    : "youtube-external";
}

/** Build only the immutable public corpus; follow-up state is not an input. */
export function buildPublicLaunchReviewSet(
  input: PublicLaunchReviewSetBuildInput,
): PublicLaunchReviewSet {
  if (
    input.photoRegistryPath !== PLAYER_PHOTO_REGISTRY_V8_PATH ||
    input.photoRegistryDigest !== PLAYER_PHOTO_REGISTRY_V8_SHA256
  ) {
    throw new PublicLaunchReviewSetError(
      "public launch photo bindings require the exact player-photo registry v8 bytes",
    );
  }
  const policyIds = input.policy.cases.map((entry) => entry.caseId);
  if (
    canonicalJson(policyIds) !== canonicalJson(ATLAS_PUBLIC_LAUNCH_CASE_IDS)
  ) {
    throw new PublicLaunchReviewSetError(
      "launch policy is not the exact atlas-public-launch-v1 corpus",
    );
  }
  const cases = [...input.cases].sort((a, b) => compareCodePoints(a.id, b.id));
  if (!exactCaseOrder(cases.map((record) => ({ caseId: record.id })))) {
    throw new PublicLaunchReviewSetError(
      "case inputs do not equal the exact public launch policy corpus",
    );
  }

  const selectionByCaseId = new Map<
    string,
    PlayerPhotoRegistryV8["selections"][number]
  >();
  for (const selection of input.photoRegistry.selections) {
    for (const caseId of selection.caseIds) {
      if (selectionByCaseId.has(caseId)) {
        throw new PublicLaunchReviewSetError(
          `duplicate photo binding for ${caseId}`,
        );
      }
      selectionByCaseId.set(caseId, selection);
    }
  }

  const sourcePolicyBindings = cases.map((record) => {
    const resolved = resolveSourceManifestBinding(
      input.registry,
      record.sourceManifestBinding,
    );
    return {
      caseId: record.id,
      candidateId: record.sourceManifestBinding.candidateId,
      manifestId: resolved.entry.manifestId,
      manifestPath: resolved.entry.manifestPath,
      manifestDigest: resolved.entry.manifestDigest,
      entryDigest: record.sourceManifestBinding.entryDigest,
      sourceReviewDecisionPath: resolved.entry.sourceReviewDecisionPath,
      sourceReviewDecisionDigest: resolved.entry.sourceReviewDecisionDigest,
      sourcePolicyVersion: resolved.entry.sourcePolicyVersion,
    };
  });
  const photoCreditBindings = cases.map((record) => {
    const selection = selectionByCaseId.get(record.id);
    if (
      selection === undefined ||
      selection.athleteName !== record.athlete.name
    ) {
      throw new PublicLaunchReviewSetError(
        `missing exact photo-credit binding for ${record.id}`,
      );
    }
    const localFileDigest = input.localPhotoDigests.get(
      selection.localFile.path,
    );
    if (localFileDigest !== selection.localFile.sha256) {
      throw new PublicLaunchReviewSetError(
        `photo bytes differ from the registry for ${record.id}`,
      );
    }
    return {
      caseId: record.id,
      athleteName: selection.athleteName,
      registryPath: input.photoRegistryPath,
      registryDigest: input.photoRegistryDigest,
      localFilePath: selection.localFile.path,
      localFileDigest,
      creditPresentationDigest: sha256Hex(
        canonicalJson(photoCreditPresentation(selection)),
      ),
    };
  });
  const videoPresentations = cases.map((record) => ({
    caseId: record.id,
    videoSourceDigest: computeVideoSourceDigest(record),
    mode: publicLaunchPresentationMode(record),
  }));
  const manifest = {
    schemaVersion: 1 as const,
    manifestType: "public-launch-review-set" as const,
    launchPolicy: {
      path: ATLAS_PUBLIC_LAUNCH_POLICY_PATH,
      digest: input.policyDigest,
    },
    cases: cases.map((record) => ({
      caseId: record.id,
      clinicalDigest: computeCaseContentDigest(record),
    })),
    overviews: [...input.overviews]
      .sort((a, b) => compareCodePoints(a.injuryCode, b.injuryCode))
      .map((overview) => ({
        injuryCode: overview.injuryCode,
        overviewDigest: computeInjuryOverviewDigest(overview),
      })),
    currentUpdate: {
      updateId: input.currentUpdate.id,
      updateDigest: computeQuarterlyUpdateDigest(input.currentUpdate),
    },
    rendererTreeDigest: input.rendererTreeDigest,
    sourcePolicyBindings,
    photoCreditBindings,
    videoPresentations,
    presentationCounts: { ...PUBLIC_LAUNCH_PRESENTATION_COUNTS },
  };
  const result = publicLaunchReviewSetSchema.safeParse(manifest);
  const semanticIssues = result.success
    ? validateManifestSemantics(result.data)
    : [];
  if (!result.success || semanticIssues.length > 0) {
    throw new PublicLaunchReviewSetError(
      `generated public launch review set is invalid: ${
        result.success
          ? semanticIssues.map((entry) => entry.code).join(", ")
          : result.error.issues.map((entry) => entry.path.join(".")).join(", ")
      }`,
    );
  }
  return result.data;
}

export function canonicalPublicLaunchReviewSetBytes(
  manifest: PublicLaunchReviewSet,
): string {
  return canonicalJson(publicLaunchReviewSetSchema.parse(manifest));
}
