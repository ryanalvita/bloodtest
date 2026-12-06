// All readings are in mg/dL, the unit that home glucose, cholesterol and uric acid meters show.

export type Marker = "glucose" | "cholesterol" | "uricAcid";

export const MARKERS: Marker[] = ["glucose", "cholesterol", "uricAcid"];

interface MarkerInfo {
  label: string;
  /** Decimals shown. */
  decimals: number;
  /** Sanity bounds for typed values. These reject typos, they are not medical limits. */
  bounds: { min: number; max: number };
}

export const MARKER_INFO: Record<Marker, MarkerInfo> = {
  glucose: { label: "Glucose", decimals: 0, bounds: { min: 10, max: 1000 } },
  cholesterol: { label: "Cholesterol", decimals: 0, bounds: { min: 50, max: 1000 } },
  uricAcid: { label: "Uric acid", decimals: 1, bounds: { min: 0.5, max: 30 } },
};

export const UNIT = "mg/dL";

export function formatValue(marker: Marker, value: number): string {
  return value.toFixed(MARKER_INFO[marker].decimals);
}

/** Accept "95" and "6,5" as well as "6.5". Returns NaN when the text is not a plain number. */
export function parseNumber(text: string): number {
  const t = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

/** Validate typed text. Returns the value, null for empty text, or an error message. */
export function readInput(
  marker: Marker,
  text: string,
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (text.trim() === "") return { ok: true, value: null };
  const n = parseNumber(text);
  if (Number.isNaN(n)) return { ok: false, error: "Enter a number, for example 95" };
  const { min, max } = MARKER_INFO[marker].bounds;
  if (n < min || n > max) {
    return { ok: false, error: `Check the value (expected ${formatValue(marker, min)} to ${formatValue(marker, max)} ${UNIT})` };
  }
  return { ok: true, value: n };
}
