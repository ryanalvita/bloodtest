import type { Context } from "./ranges";
import type { Marker } from "./units";

export interface Entry {
  id: string;
  /** Measurement time, milliseconds since the epoch. */
  ts: number;
  glucose?: number; // all values in mg/dL
  cholesterol?: number;
  uricAcid?: number;
  context?: Context;
  note?: string;
}

export type RangeKey = "30d" | "90d" | "1y" | "all";
export const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: "30d", label: "30 days" },
  { key: "90d", label: "90 days" },
  { key: "1y", label: "1 year" },
  { key: "all", label: "All" },
];
const DAY = 24 * 60 * 60 * 1000;

export const newest = (entries: Entry[]) => [...entries].sort((a, b) => b.ts - a.ts);

/** Entries from the last period, oldest first, for charts. */
export function withinRange(entries: Entry[], key: RangeKey, now: number): Entry[] {
  const days = key === "30d" ? 30 : key === "90d" ? 90 : key === "1y" ? 365 : Infinity;
  return [...entries].filter((e) => e.ts >= now - days * DAY).sort((a, b) => a.ts - b.ts);
}

/** Latest two entries that contain the marker, newest first. */
export function lastTwo(entries: Entry[], marker: Marker): Entry[] {
  return newest(entries).filter((e) => e[marker] !== undefined).slice(0, 2);
}

export function hasAnyValue(e: Pick<Entry, Marker>): boolean {
  return e.glucose !== undefined || e.cholesterol !== undefined || e.uricAcid !== undefined;
}

export const makeId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
