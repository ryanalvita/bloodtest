import { describe, expect, it } from "vitest";
import { DEFAULT_RANGES, cleanRanges, statusFor } from "./ranges";
import { formatValue, parseNumber, readInput } from "./units";
import { lastTwo, withinRange, type Entry } from "./entries";
import { cleanEntries, cleanEntry, toCsv } from "./export";
import { niceTicks } from "./ticks";
import { fromCloud } from "./storage";

describe("units", () => {
  it("formats with the right number of decimals", () => {
    expect(formatValue("glucose", 100)).toBe("100");
    expect(formatValue("cholesterol", 187.4)).toBe("187");
    expect(formatValue("uricAcid", 6)).toBe("6.0");
  });
  it("parses plain numbers with a dot or comma only", () => {
    expect(parseNumber("95")).toBe(95);
    expect(parseNumber(" 6,5 ")).toBe(6.5);
    expect(parseNumber("6.5.1")).toBeNaN();
    expect(parseNumber("abc")).toBeNaN();
    expect(parseNumber("-3")).toBeNaN();
  });
  it("validates typed values", () => {
    expect(readInput("glucose", "")).toEqual({ ok: true, value: null });
    expect(readInput("glucose", "95")).toEqual({ ok: true, value: 95 });
    expect(readInput("glucose", "9").ok).toBe(false);
    expect(readInput("glucose", "1001").ok).toBe(false);
    expect(readInput("uricAcid", "6,2")).toEqual({ ok: true, value: 6.2 });
    expect(readInput("uricAcid", "62").ok).toBe(false);
    expect(readInput("cholesterol", "x").ok).toBe(false);
  });
});

describe("ranges", () => {
  it("uses the upper limit as exclusive", () => {
    expect(statusFor("cholesterol", 199, DEFAULT_RANGES)).toBe("within");
    expect(statusFor("cholesterol", 200, DEFAULT_RANGES)).toBe("above");
    expect(statusFor("uricAcid", 6, DEFAULT_RANGES)).toBe("above");
  });
  it("applies the glucose range to fasting readings only", () => {
    expect(statusFor("glucose", 90, DEFAULT_RANGES, "fasting")).toBe("within");
    expect(statusFor("glucose", 130, DEFAULT_RANGES, "fasting")).toBe("above");
    expect(statusFor("glucose", 130, DEFAULT_RANGES, "after-meal")).toBeNull();
    expect(statusFor("glucose", 130, DEFAULT_RANGES)).toBeNull();
  });
  it("reads stored ranges and falls back to defaults for bad ones", () => {
    expect(cleanRanges(null)).toEqual(DEFAULT_RANGES);
    const r = cleanRanges({ glucose: { min: 70, max: 99 }, cholesterol: { min: 300, max: 200 }, uricAcid: { max: "x" } });
    expect(r.glucose).toEqual({ min: 70, max: 99 });
    expect(r.cholesterol).toEqual(DEFAULT_RANGES.cholesterol);
    expect(r.uricAcid).toEqual(DEFAULT_RANGES.uricAcid);
  });
  it("supports a lower limit", () => {
    expect(statusFor("cholesterol", 90, { ...DEFAULT_RANGES, cholesterol: { min: 100, max: 200 } })).toBe("below");
  });
});

const E = (id: string, ts: number, extra: Partial<Entry> = {}): Entry => ({ id, ts, glucose: 90, ...extra });

describe("entries", () => {
  const day = 86_400_000;
  const now = 100 * day;
  it("keeps only entries inside the period, oldest first", () => {
    const list = [E("a", now - 40 * day), E("b", now - 5 * day), E("c", now - 10 * day)];
    expect(withinRange(list, "30d", now).map((e) => e.id)).toEqual(["c", "b"]);
    expect(withinRange(list, "all", now).map((e) => e.id)).toEqual(["a", "c", "b"]);
  });
  it("finds the last two entries that have the marker", () => {
    const list = [E("a", 1), E("b", 2, { glucose: undefined, uricAcid: 5 }), E("c", 3), E("d", 4)];
    expect(lastTwo(list, "glucose").map((e) => e.id)).toEqual(["d", "c"]);
    expect(lastTwo(list, "uricAcid").map((e) => e.id)).toEqual(["b"]);
  });
});

describe("stored data and csv", () => {
  it("drops entries with no values or out-of-bounds values", () => {
    expect(cleanEntry({ id: "a", ts: 1 })).toBeNull();
    expect(cleanEntry({ id: "a", ts: 1, glucose: 5 })).toBeNull();
    expect(cleanEntry({ id: "a", ts: 1, glucose: 95, context: "fasting" })).toEqual({ id: "a", ts: 1, glucose: 95, context: "fasting" });
  });
  it("skips bad and duplicate entries instead of failing", () => {
    const list = cleanEntries([{ id: "x", ts: 1, glucose: 90 }, { id: "x", ts: 2, glucose: 91 }, { id: "y", ts: 3, glucose: 5 }, "junk"]);
    expect(list.map((e) => e.id)).toEqual(["x"]);
    expect(cleanEntries("not a list")).toEqual([]);
  });
  it("writes a csv with quoting, newest first", () => {
    const csv = toCsv([
      E("a", new Date(2025, 0, 2, 8, 30).getTime(), { context: "fasting", note: 'a "b", c' }),
      E("b", new Date(2025, 0, 1, 7, 0).getTime()),
    ]);
    const lines = csv.split("\n");
    expect(lines[0]).toBe("Date,Time,Glucose (mg/dL),Glucose context,Cholesterol (mg/dL),Uric acid (mg/dL),Note");
    expect(lines[1]).toBe('2025-01-02,08:30,90,fasting,,,"a ""b"", c"');
    expect(lines[2].startsWith("2025-01-01,07:00")).toBe(true);
  });
});

describe("chart ticks", () => {
  it("covers the whole range with round values", () => {
    const t = niceTicks(80, 118);
    expect(t[0]).toBeLessThanOrEqual(80);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(118);
    expect(t).toEqual([80, 100, 120]);
  });
  it("handles small ranges such as uric acid", () => {
    const t = niceTicks(4.8, 7.1);
    expect(t[0]).toBeLessThanOrEqual(4.8);
    expect(t[t.length - 1]).toBeGreaterThanOrEqual(7.1);
  });
  it("handles a flat range", () => {
    const t = niceTicks(100, 100);
    expect(t.length).toBeGreaterThanOrEqual(1);
  });
});

describe("fromCloud", () => {
  it("starts empty with default ranges for a new account", () => {
    expect(fromCloud(null)).toEqual({ entries: [], ranges: DEFAULT_RANGES });
    expect(fromCloud(undefined)).toEqual({ entries: [], ranges: DEFAULT_RANGES });
  });
  it("keeps valid logs and ranges and drops bad data", () => {
    const good = { id: "a", ts: Date.UTC(2026, 0, 2, 8), glucose: 95 };
    const out = fromCloud({ entries: [good, { id: 5 }, "x"], ranges: { glucose: "nope" }, updatedAt: {} });
    expect(out.entries).toHaveLength(1);
    expect(out.entries[0]).toMatchObject(good);
    expect(out.ranges).toEqual(cleanRanges({ glucose: "nope" }));
  });
});
