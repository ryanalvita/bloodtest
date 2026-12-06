import type { Context } from "./ranges";
import type { Entry } from "./entries";
import { MARKER_INFO, UNIT, formatValue, type Marker } from "./units";

const CONTEXTS: Context[] = ["fasting", "after-meal", "other"];
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Keep only the valid fields of one stored entry, or return null if it is unusable. */
export function cleanEntry(raw: unknown): Entry | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || !isNum(r.ts)) return null;
  const e: Entry = { id: r.id, ts: r.ts };
  for (const m of Object.keys(MARKER_INFO) as Marker[]) {
    const v = r[m];
    if (v === undefined) continue;
    const { min, max } = MARKER_INFO[m].bounds;
    if (!isNum(v) || v < min || v > max) return null;
    e[m] = v;
  }
  if (e.glucose === undefined && e.cholesterol === undefined && e.uricAcid === undefined) return null;
  if (typeof r.context === "string" && (CONTEXTS as string[]).includes(r.context)) e.context = r.context as Context;
  if (typeof r.note === "string" && r.note.trim()) e.note = r.note.slice(0, 500);
  return e;
}

/** Read the stored list. Anything that is not a list of valid entries is skipped. */
export function cleanEntries(raw: unknown): Entry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Entry[] = [];
  for (const item of raw) {
    const e = cleanEntry(item);
    if (e && !seen.has(e.id)) {
      seen.add(e.id);
      out.push(e);
    }
  }
  return out;
}

const csvCell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** One row per entry, newest first. */
export function toCsv(entries: Entry[]): string {
  const header = ["Date", "Time", `Glucose (${UNIT})`, "Glucose context", `Cholesterol (${UNIT})`, `Uric acid (${UNIT})`, "Note"];
  const rows = [...entries]
    .sort((a, b) => b.ts - a.ts)
    .map((e) => {
      const d = new Date(e.ts);
      const pad = (n: number) => String(n).padStart(2, "0");
      const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      const val = (m: Marker) => (e[m] === undefined ? "" : formatValue(m, e[m]!));
      return [date, time, val("glucose"), e.glucose === undefined ? "" : (e.context ?? ""), val("cholesterol"), val("uricAcid"), e.note ?? ""];
    });
  return [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n");
}
