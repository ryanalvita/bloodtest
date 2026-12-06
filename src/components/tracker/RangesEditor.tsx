import { useState } from "react";
import { DEFAULT_RANGES, RANGE_NOTES, type Range, type Ranges } from "../../lib/tracker/ranges";
import { MARKERS, MARKER_INFO, UNIT, parseNumber, type Marker } from "../../lib/tracker/units";

interface Props {
  ranges: Ranges;
  onChange: (ranges: Ranges) => void;
}

const inputClass =
  "h-12 w-full rounded-xl border border-line-strong bg-bg px-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent";

function RangeRow({ marker, range, onChange }: { marker: Marker; range: Range; onChange: (r: Range) => void }) {
  const note = RANGE_NOTES[marker];
  const [min, setMin] = useState(range.min === undefined ? "" : String(range.min));
  const [max, setMax] = useState(range.max === undefined ? "" : String(range.max));
  const [error, setError] = useState("");

  function commit(nextMin: string, nextMax: string) {
    const a = nextMin.trim() === "" ? undefined : parseNumber(nextMin);
    const b = nextMax.trim() === "" ? undefined : parseNumber(nextMax);
    if ((a !== undefined && (Number.isNaN(a) || a <= 0)) || (b !== undefined && (Number.isNaN(b) || b <= 0))) {
      setError("Enter a number above 0, or leave the box empty");
      return;
    }
    if (a !== undefined && b !== undefined && a >= b) {
      setError("The lowest value must be below the upper limit");
      return;
    }
    setError("");
    const r: Range = {};
    if (a !== undefined) r.min = a;
    if (b !== undefined) r.max = b;
    onChange(r);
  }

  return (
    <div className="border-t border-line py-5">
      <h3 className="text-lg font-bold">{MARKER_INFO[marker].label}</h3>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`min-${marker}`} className="mb-1 block text-sm font-semibold">
            Lowest ({UNIT})
          </label>
          <input
            id={`min-${marker}`}
            type="text"
            inputMode="decimal"
            value={min}
            onChange={(e) => {
              setMin(e.target.value);
              commit(e.target.value, max);
            }}
            className={inputClass}
            placeholder="none"
          />
        </div>
        <div>
          <label htmlFor={`max-${marker}`} className="mb-1 block text-sm font-semibold">
            Stay under ({UNIT})
          </label>
          <input
            id={`max-${marker}`}
            type="text"
            inputMode="decimal"
            value={max}
            onChange={(e) => {
              setMax(e.target.value);
              commit(min, e.target.value);
            }}
            className={inputClass}
            placeholder="none"
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <p className="mt-3 text-sm text-muted">
        {note.text} Source: <a href={note.url} target="_blank" rel="noopener">{note.source}</a>.
      </p>
    </div>
  );
}

export default function RangesEditor({ ranges, onChange }: Props) {
  const [version, setVersion] = useState(0);
  return (
    <details className="rounded-2xl border border-line bg-card p-5">
      <summary className="min-h-11 text-lg font-bold">Your target ranges</summary>
      <p className="mt-2 text-muted">
        These start at published values for lab tests. Home meters are less accurate, so use the range your doctor gave you if you have one. Nothing here is medical advice.
      </p>
      <div key={version}>
        {MARKERS.map((m) => (
          <RangeRow key={m} marker={m} range={ranges[m]} onChange={(r) => onChange({ ...ranges, [m]: r })} />
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          onChange(DEFAULT_RANGES);
          setVersion((v) => v + 1);
        }}
        className="btn btn-ghost min-h-12 w-full"
      >
        Reset to the published values
      </button>
    </details>
  );
}
