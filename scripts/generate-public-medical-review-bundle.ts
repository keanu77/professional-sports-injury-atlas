/** Deterministic review material. Never creates a physician decision or alters content. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { canonicalJson, sha256Hex } from "../src/lib/contracts/canonical";
import { OVERVIEW_NARRATIVE_FIELDS } from "../src/lib/contracts/injury-overview";
import { PUBLIC_LAUNCH_REVIEW_SET_PATH } from "../src/lib/governance/public-launch-review-set";
import {
  PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH,
  buildPublicMedicalReviewBundle,
  type PublicMedicalReviewBundle,
} from "../src/lib/governance/medical-review-decision-v2";
import { REPO_ROOT, registryArtifactLoader } from "./check-content";
import {
  generatePublicLaunchReviewSetBytes,
  repositoryPublicLaunchReviewSetInputs,
} from "./generate-public-launch-review-set";

export const PUBLIC_MEDICAL_REVIEW_BUNDLE_MARKDOWN_PATH =
  "review/public-medical-review-bundle.v1.md";

export { buildPublicMedicalReviewBundle } from "../src/lib/governance/medical-review-decision-v2";

export function renderPublicMedicalReviewBundle(
  bundle: PublicMedicalReviewBundle,
): string {
  const lines = [
    "# 公開上線醫療審閱資料",
    "",
    "狀態：等待擁有者審閱。此檔案是審閱資料，尚未形成醫師核准決定。",
    "",
    "請對下列三篇傷害總覽與 2026-q3 季度更新提出核准、修正或拒絕；核准記錄須另載明醫師姓名、資格及審閱時間。26 個案例保留既有審閱欄位與內容 digest。",
    "",
    `Canonical JSON SHA-256: \`${sha256Hex(canonicalJson(bundle))}\``,
    "",
    `JSON: \`${PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH}\``,
    "",
    `Public launch review-set SHA-256: \`${bundle.reviewSet.digest}\``,
    "",
    `Launch policy SHA-256: \`${bundle.launchPolicy.digest}\``,
    "",
    "## 傷害總覽全文與來源",
    "",
  ];
  for (const overview of bundle.overviews) {
    lines.push(
      `### ${overview.content.titleZh} (${overview.injuryCode})`,
      "",
      `檔案：\`${overview.path}\``,
      "",
      `Clinical SHA-256: \`${overview.overviewDigest}\``,
      "",
      overview.content.summaryZh,
      "",
    );
    for (const field of OVERVIEW_NARRATIVE_FIELDS)
      lines.push(`#### ${field}`, "", overview.content[field], "");
    lines.push("#### 逐項主張與引用", "");
    for (const claim of overview.content.claims)
      lines.push(
        `- ${claim.id} (${claim.field}): ${claim.text} [${claim.evidenceIds.join(", ")}]`,
        "",
      );
    lines.push(
      `Evidence IDs: ${overview.content.evidenceIds.join(", ")}`,
      "",
      "#### 完整來源記錄",
      "",
      "```json",
      JSON.stringify(overview.content.sources, null, 2),
      "```",
      "",
    );
  }
  lines.push(
    "## 2026-q3 季度更新全文",
    "",
    `檔案：\`${bundle.currentUpdate.path}\``,
    "",
    `Clinical SHA-256: \`${bundle.currentUpdate.updateDigest}\``,
    "",
    "完整期間、摘要及新增／更新／退役／無法觀看清單如下。季度更新原始結構沒有獨立文獻欄位；其案例來源完整列在下一節，依 caseId 對應。",
    "",
    "```json",
    JSON.stringify(bundle.currentUpdate.content, null, 2),
    "```",
    "",
    "## 26 個案例 digest 摘要與季度更新來源",
    "",
  );
  for (const record of bundle.caseSummaries) {
    lines.push(
      `### ${record.athleteName} · ${record.eventDate} · ${record.caseId}`,
      "",
      `檔案：\`${record.path}\``,
      "",
      `傷害：${record.injuryCode}；已確認診斷：${record.confirmedDiagnosis}`,
      "",
      `Clinical SHA-256: \`${record.clinicalDigest}\``,
      "",
      `Video/source SHA-256: \`${record.videoSourceDigest}\``,
      "",
      "既有審閱欄位（僅轉載，未重新簽核）：",
      "",
      "```json",
      JSON.stringify(record.existingAppliedState, null, 2),
      "```",
      "",
      "來源綁定：",
      "",
      "```json",
      JSON.stringify(record.sourceManifestBinding, null, 2),
      "```",
      "",
      "完整來源記錄：",
      "",
      "```json",
      JSON.stringify(record.sources, null, 2),
      "```",
      "",
    );
  }
  return lines.join("\n");
}

export function runPublicMedicalReviewBundleGenerator(
  root = REPO_ROOT,
  check = false,
) {
  if (process.version !== "v24.14.0")
    throw new Error(
      `medical review material requires Node v24.14.0; received ${process.version}`,
    );
  const input = repositoryPublicLaunchReviewSetInputs(root);
  const reviewSetBytes = generatePublicLaunchReviewSetBytes(
    input,
    registryArtifactLoader(root),
  );
  const committedSet = join(root, PUBLIC_LAUNCH_REVIEW_SET_PATH);
  if (
    !existsSync(committedSet) ||
    readFileSync(committedSet, "utf8") !== reviewSetBytes
  )
    throw new Error(
      "public launch review set is stale; regenerate it before generating medical review material",
    );
  const bundle = buildPublicMedicalReviewBundle(input, reviewSetBytes);
  const bytes = canonicalJson(bundle);
  const markdown = renderPublicMedicalReviewBundle(bundle);
  for (const [path, value] of [
    [PUBLIC_MEDICAL_REVIEW_BUNDLE_PATH, bytes],
    [PUBLIC_MEDICAL_REVIEW_BUNDLE_MARKDOWN_PATH, markdown],
  ] as const) {
    const target = join(root, path);
    if (check) {
      if (!existsSync(target) || readFileSync(target, "utf8") !== value)
        throw new Error(`${path} is missing or stale`);
    } else {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, value);
    }
  }
  return { bytes, markdown, digest: sha256Hex(bytes) };
}
if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    const result = runPublicMedicalReviewBundleGenerator(
      REPO_ROOT,
      process.argv.includes("--check"),
    );
    console.log(
      `public medical review material ${process.argv.includes("--check") ? "OK" : "generated"}: ${result.digest}`,
    );
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
