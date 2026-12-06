import { cleanEntries } from "./export";
import { DEFAULT_RANGES, cleanRanges, type Ranges } from "./ranges";
import type { Entry } from "./entries";

const KEY = "bloodtest:v1";

export interface Stored {
  entries: Entry[];
  ranges: Ranges;
}

export function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { entries: [], ranges: DEFAULT_RANGES };
    const data = JSON.parse(raw) as { entries?: unknown; ranges?: unknown };
    return { entries: cleanEntries(data.entries), ranges: cleanRanges(data.ranges) };
  } catch {
    return { entries: [], ranges: DEFAULT_RANGES };
  }
}

/** Returns false when the browser refuses to store the data (private mode, storage full). */
export function save(stored: Stored): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(stored));
    return true;
  } catch {
    return false;
  }
}
