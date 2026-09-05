/** Prepare review material only. This command never records a rights decision. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { canonicalJson, sha256Hex } from "../src/lib/contracts/canonical";
import { CURRENT_PUBLIC_RIGHTS_POLICY_VERSION } from "../src/lib/contracts/site-governance";
import {
  buildPublicLaunchReviewSet,
  type PublicLaunchReviewSetBuildInput,
} from "../src/lib/governance/public-launch-review-set";
import {
  assertPublicLaunchSourcePreflight,
  repositoryPublicLaunchReviewSetInputs,
} from "./generate-public-launch-review-set";
import { registryArtifactLoader, REPO_ROOT } from "./check-content";

export const PUBLIC_VIDEO_RIGHTS_REVIEW_PATH =
  "review/public-video-rights-review.v1.json";
const MARKDOWN_PATH = "review/public-video-rights-review.v1.md";
const EMBED_SLUGS = [
  "anfernee-simons-ankle-sprain-2023",
  "kevin-durant-achilles-rupture-2019",
  "kyrie-irving-ankle-sprain-2021",
  "lamelo-ball-ankle-sprain-2023",
  "lamelo-ball-ankle-sprain-2025",
].sort();
const EXTERNAL_SLUGS = [
  "anthony-edwards-ankle-sprain-2023",
  "jayson-tatum-achilles-rupture-2025",
  "tyrese-haliburton-achilles-rupture-2025",
].sort();

export function buildPublicVideoRightsReview(
  input: PublicLaunchReviewSetBuildInput,
) {
  const reviewSet = buildPublicLaunchReviewSet(input);
  const rows = reviewSet.videoPresentations.map((presentation) => {
    const record = input.cases.find(
      (entry) => entry.id === presentation.caseId,
    )!;
    const video = record.video;
    const source = record.sources.find(
      (entry) =>
        entry.type === "video-original" && entry.url === video.canonicalUrl,
    );
    if (!source)
      throw new Error(`Missing original video source for ${record.id}`);
    return {
      caseId: record.id,
      slug: record.slug,
      athleteName: record.athlete.name,
      eventDate: record.eventDate,
      videoSourceDigest: presentation.videoSourceDigest,
      provider: video.provider,
      canonicalUrl: video.canonicalUrl,
      sourceLabel: {
        title: source.title,
        publisher: source.publisher,
        publishedAt: source.publishedAt,
      },
      requestedPresentation: presentation.mode,
      technicalEvidence: {
        embedStatus: video.embedStatus,
        embedCheckedAt: video.embedCheckedAt,
        captionStatus: video.captionStatus,
        captionCheckedAt: video.captionCheckedAt,
        provenanceCheckedAt: video.sourceProvenanceVerification.verifiedAt,
      },
      policyVersion: CURRENT_PUBLIC_RIGHTS_POLICY_VERSION,
      evidenceLimitations: [
        "Technical availability and oEmbed responses do not establish public-use rights.",
        "Recorded checks describe their stated dates; current player availability still needs release-time verification.",
        ...(presentation.mode === "nba-citation"
          ? [
              "Plain-text citation only; no clickable NBA URL, iframe, remote thumbnail, download, or reproduction.",
            ]
          : []),
      ],
    };
  });
  for (const [mode, expected] of [
    ["youtube-embed", EMBED_SLUGS],
    ["youtube-external", EXTERNAL_SLUGS],
  ] as const) {
    const actual = rows
      .filter((row) => row.requestedPresentation === mode)
      .map((row) => row.slug)
      .sort();
    if (canonicalJson(actual) !== canonicalJson(expected))
      throw new Error(`Unexpected exact ${mode} selection`);
  }
  return {
    schemaVersion: 1,
    manifestType: "public-video-rights-review",
    status: "awaiting-owner-decision",
    launchPolicy: reviewSet.launchPolicy,
    policyVersion: CURRENT_PUBLIC_RIGHTS_POLICY_VERSION,
    presentationCounts: reviewSet.presentationCounts,
    rows,
  };
}

export function renderPublicVideoRightsReview(
  bundle: ReturnType<typeof buildPublicVideoRightsReview>,
  digest: string,
): string {
  const labels = {
    "youtube-embed": "站內嵌入",
    "youtube-external": "YouTube 外部觀看",
    "nba-citation": "NBA 純文字引註",
  };
  return [
    "# 26 案影片呈現審閱",
    "",
    `審閱包 SHA-256：\`${digest}\``,
    "",
    "狀態：待 owner 決定。此文件沒有授權任何影片公開使用。",
    "",
    "指定呈現：5 案站內嵌入、3 案 YouTube 外部觀看、18 案 NBA 純文字引註。技術可播放不等於取得使用權。",
    "",
    ...bundle.rows.flatMap((row, index) => [
      `## ${index + 1}. ${row.athleteName} · ${row.eventDate}`,
      "",
      `呈現：${labels[row.requestedPresentation]}。來源：${row.sourceLabel.publisher}。`,
      "",
      row.sourceLabel.title,
      "",
      `原始 URL（紀錄用途）：\`${row.canonicalUrl}\``,
      "",
      `影片檢查時間：${row.technicalEvidence.embedCheckedAt ?? "未記錄"}；字幕檢查：${row.technicalEvidence.captionCheckedAt ?? "未記錄"}。`,
      "",
      `來源 digest：\`${row.videoSourceDigest}\``,
      "",
    ]),
  ].join("\n");
}

export function runPublicVideoRightsReview(root = REPO_ROOT, check = false) {
  const input = repositoryPublicLaunchReviewSetInputs(root);
  assertPublicLaunchSourcePreflight(input, registryArtifactLoader(root));
  const bundle = buildPublicVideoRightsReview(input);
  const bytes = canonicalJson(bundle);
  const digest = sha256Hex(bytes);
  for (const [relativePath, content] of [
    [PUBLIC_VIDEO_RIGHTS_REVIEW_PATH, bytes],
    [MARKDOWN_PATH, renderPublicVideoRightsReview(bundle, digest)],
  ]) {
    const target = join(root, relativePath!);
    if (check) {
      if (!existsSync(target) || readFileSync(target, "utf8") !== content)
        throw new Error(`Missing or stale ${relativePath}`);
    } else writeFileSync(target, content!);
  }
  return { digest, rows: bundle.rows.length };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  console.log(
    runPublicVideoRightsReview(REPO_ROOT, process.argv.includes("--check")),
  );
}
