import type { Marker } from "./units";

export type Context = "fasting" | "after-meal" | "other";

/** A range in mg/dL. `max` is exclusive: a value below it is within range. */
export interface Range {
  min?: number;
  max?: number;
}

export type Ranges = Record<Marker, Range>;
export type Status = "below" | "within" | "above";

// Defaults come from published classifications. They are for lab tests, home meters
// are less accurate, and the person can change them to the range their doctor gave.
// All values are in mg/dL.
export const DEFAULT_RANGES: Ranges = {
  glucose: { max: 100 }, // ADA fasting: under 100 normal, 100 to 125 prediabetes, 126+ diabetes
  cholesterol: { max: 200 }, // NCEP ATP III total cholesterol: under 200 desirable
  uricAcid: { max: 6 }, // ACR treatment target for gout: under 6.0
};

export const RANGE_NOTES: Record<Marker, { text: string; source: string; url: string }> = {
  glucose: {
    text: "Fasting readings only: under 100 mg/dL is normal, 100 to 125 is the prediabetes range and 126 or more is the diabetes range.",
    source: "American Diabetes Association, via Mayo Clinic",
    url: "https://www.mayoclinic.org/diseases-conditions/prediabetes/diagnosis-treatment/drc-20355284",
  },
  cholesterol: {
    text: "Total cholesterol: under 200 mg/dL is desirable, 200 to 239 is borderline high and 240 or more is high.",
    source: "NCEP ATP III classification",
    url: "https://www.pubinfo.vcu.edu/pathLabs/print_menu/appendix_ncep_guidelines.pdf",
  },
  uricAcid: {
    text: "Target of under 6.0 mg/dL for people treated for gout. Typical lab upper limits are about 7.0 for men and 6.0 for women, and labs differ.",
    source: "NCBI Bookshelf and American College of Rheumatology",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK273/",
  },
};

/** Whether a range applies to this reading. Glucose ranges are for fasting readings. */
export function rangeApplies(marker: Marker, context: Context | undefined): boolean {
  return marker !== "glucose" || context === "fasting";
}

export function statusFor(
  marker: Marker,
  mgdl: number,
  ranges: Ranges,
  context?: Context,
): Status | null {
  if (!rangeApplies(marker, context)) return null;
  const { min, max } = ranges[marker];
  if (min !== undefined && mgdl < min) return "below";
  if (max !== undefined && mgdl >= max) return "above";
  return "within";
}

/** Words for a range, for example "under 100" or "100 to under 200". */
export function describeRange(range: Range): string {
  const { min, max } = range;
  if (min !== undefined && max !== undefined) return `${min} to under ${max}`;
  if (max !== undefined) return `under ${max}`;
  if (min !== undefined) return `${min} or more`;
  return "none set";
}

export const STATUS_TEXT: Record<Status, string> = {
  below: "Below range",
  within: "Within range",
  above: "Above range",
};

/** Read stored ranges. Anything missing or invalid falls back to the default for that marker. */
export function cleanRanges(raw: unknown): Ranges {
  const out: Ranges = { glucose: { ...DEFAULT_RANGES.glucose }, cholesterol: { ...DEFAULT_RANGES.cholesterol }, uricAcid: { ...DEFAULT_RANGES.uricAcid } };
  if (typeof raw !== "object" || raw === null) return out;
  for (const m of Object.keys(out) as Marker[]) {
    const r = (raw as Record<string, unknown>)[m];
    if (typeof r !== "object" || r === null) continue;
    const { min, max } = r as { min?: unknown; max?: unknown };
    const ok = (v: unknown) => v === undefined || (typeof v === "number" && Number.isFinite(v) && v > 0);
    if (!ok(min) || !ok(max)) continue;
    if (typeof min === "number" && typeof max === "number" && min >= max) continue;
    out[m] = {};
    if (typeof min === "number") out[m].min = min;
    if (typeof max === "number") out[m].max = max;
  }
  return out;
}
