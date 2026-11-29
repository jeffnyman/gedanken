import type { YearRange } from "../../content/schema";

export function formatYears(years: YearRange): string {
  return years.end === undefined ? `${years.start}` : `${years.start}–${years.end}`;
}
