import { expect, it } from "vitest";
import reports from "../../src/data/videos/return-reports-20261103.json";
import { eventUpdates } from "../../src/lib/videos/event-updates";

it("preserves the 238-video November 3 snapshot with dated sources for eligible events", () => {
  const cutoff = "2026-11-03";
  const events = new Map(
    eventUpdates.entries.map((event) => [event.slug, event]),
  );
  expect(Object.keys(reports)).toHaveLength(238);
  for (const [slug, report] of Object.entries(reports)) {
    const event = events.get(slug);
    expect(event, slug).toBeDefined();
    expect(report.summary.trim(), slug).not.toBe("");
    if (event?.eventDate && event.eventDate > cutoff) {
      expect(report.sources, slug).toEqual([]);
      continue;
    }
    expect(report.sources.length, slug).toBeGreaterThan(0);
    for (const source of report.sources) {
      expect(source.date, slug).toMatch(/^\d{4}(-\d{2}(-\d{2})?)?$/);
      expect(source.date <= cutoff, slug).toBe(true);
      expect(new URL(source.url).protocol, slug).toBe("https:");
    }
  }
});
