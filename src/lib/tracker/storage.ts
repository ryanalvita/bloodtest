import { cleanEntries } from "./export";
import { DEFAULT_RANGES, cleanRanges, type Ranges } from "./ranges";
import type { Entry } from "./entries";

export interface Stored {
  entries: Entry[];
  ranges: Ranges;
}

/** The account's data, cleaned. A new account (no data yet) starts with no logs and the default ranges. */
export function fromCloud(data: unknown): Stored {
  if (!data) return { entries: [], ranges: DEFAULT_RANGES };
  const d = data as { entries?: unknown; ranges?: unknown };
  return { entries: cleanEntries(d.entries), ranges: cleanRanges(d.ranges) };
}
