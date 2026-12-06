import { lastTwo, type Entry } from "../../lib/tracker/entries";
import { formatDate } from "../../lib/tracker/format";
import { STATUS_TEXT, describeRange, statusFor, type Ranges } from "../../lib/tracker/ranges";
import { MARKERS, MARKER_INFO, UNIT, formatValue, type Marker } from "../../lib/tracker/units";

const STATUS_SYMBOL = { below: "▼", within: "✓", above: "▲" } as const;

function Card({ marker, entries, ranges }: { marker: Marker; entries: Entry[]; ranges: Ranges }) {
  const [latest, previous] = lastTwo(entries, marker);
  const info = MARKER_INFO[marker];
  if (!latest) {
    return (
      <div className="rounded-2xl border border-line bg-card p-5">
        <h3 className="text-base font-semibold text-muted">{info.label}</h3>
        <p className="mt-2 text-muted">No readings yet</p>
      </div>
    );
  }
  const value = latest[marker]!;
  const status = statusFor(marker, value, ranges, latest.context);
  const diff = previous ? value - previous[marker]! : null;
  const diffText = diff === null ? null : diff === 0 ? "Same as the previous reading" : `${diff > 0 ? "+" : "−"}${formatValue(marker, Math.abs(diff))} since the previous reading`;
  return (
    <div className="rounded-2xl border border-line bg-card p-5">
      <h3 className="text-base font-semibold text-muted">{info.label}</h3>
      <p className="mt-1 text-4xl font-bold tracking-tight">
        {formatValue(marker, value)} <span className="text-lg font-medium text-muted">{UNIT}</span>
      </p>
      <p className="text-sm text-muted">{formatDate(latest.ts)}{latest.context && marker === "glucose" ? `, ${latest.context.replace("-", " ")}` : ""}</p>
      <p className={`mt-3 font-semibold ${status === "within" ? "text-green-700 dark:text-green-400" : "text-amber-700 dark:text-amber-400"}`}>
        {status ? (
          <>
            <span aria-hidden="true">{STATUS_SYMBOL[status]}</span> {STATUS_TEXT[status]}
          </>
        ) : (
          <span className="font-normal text-muted">{marker === "glucose" ? "Mark a reading as Fasting to compare" : ""}</span>
        )}
      </p>
      <p className="mt-1 text-sm text-muted">
        Your range: {describeRange(ranges[marker])}
        {marker === "glucose" ? " (fasting)" : ""}
      </p>
      {diffText && <p className="mt-1 text-sm text-muted">{diffText}</p>}
    </div>
  );
}

export default function Summary({ entries, ranges }: { entries: Entry[]; ranges: Ranges }) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {MARKERS.map((m) => (
        <Card key={m} marker={m} entries={entries} ranges={ranges} />
      ))}
    </div>
  );
}
