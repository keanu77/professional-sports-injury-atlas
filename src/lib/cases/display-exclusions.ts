/** Visitor display decisions do not retire or rewrite clinical source records. */
import exclusions from "../../data/case-display-exclusions.v1.json";
import type { InjuryCase } from "../contracts/case";
import type { QuarterlyUpdate } from "../contracts/update";

/** A replacement source must be assessed afresh; an old URL decision cannot hide it. */
export function isCaseDisplayExcluded(
  record: Pick<InjuryCase, "id" | "video">,
): boolean {
  return exclusions.exclusions.some(
    (entry) =>
      entry.caseId === record.id &&
      entry.provider === record.video.provider &&
      entry.canonicalUrl === record.video.canonicalUrl,
  );
}

/** Keep the authored update and its review digest intact; filter only its display. */
export function projectUpdateForDisplay(
  update: QuarterlyUpdate,
  records: InjuryCase[],
): QuarterlyUpdate {
  const hiddenIds = new Set(
    records.filter(isCaseDisplayExcluded).map((record) => record.id),
  );
  const visible = (entry: { caseId: string }) => !hiddenIds.has(entry.caseId);
  return {
    ...update,
    addedCases: update.addedCases.filter(visible),
    updatedCases: update.updatedCases.filter(visible),
    retiredCases: update.retiredCases.filter(visible),
    unavailableCases: update.unavailableCases.filter(visible),
  };
}
