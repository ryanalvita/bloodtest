import { useState } from "react";
import { newest, type Entry } from "../../lib/tracker/entries";
import { formatDateTime } from "../../lib/tracker/format";
import { MARKERS, MARKER_INFO, UNIT, formatValue } from "../../lib/tracker/units";

const SHOWN = 10;

interface Props {
  entries: Entry[];
  onEdit: (entry: Entry) => void;
  onDelete: (id: string) => void;
}

export default function History({ entries, onEdit, onDelete }: Props) {
  const [all, setAll] = useState(false);
  const [confirming, setConfirming] = useState<string | null>(null);
  const list = newest(entries);
  const shown = all ? list : list.slice(0, SHOWN);

  return (
    <section aria-labelledby="history-title">
      <h2 id="history-title" className="mb-3 text-2xl font-bold">
        History
      </h2>
      <ul className="flex flex-col gap-3">
        {shown.map((e) => (
          <li key={e.id} className="rounded-2xl border border-line bg-card p-4">
            <p className="font-semibold">{formatDateTime(e.ts)}</p>
            <p className="mt-1 text-muted">
              {MARKERS.filter((m) => e[m] !== undefined)
                .map((m) => `${MARKER_INFO[m].label} ${formatValue(m, e[m]!)} ${UNIT}${m === "glucose" && e.context ? ` (${e.context.replace("-", " ")})` : ""}`)
                .join(" · ")}
            </p>
            {e.note && <p className="mt-1 text-sm text-muted">{e.note}</p>}
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => onEdit(e)} className="btn btn-ghost min-h-11 flex-1 px-4 py-2 text-base">
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirming === e.id) {
                    onDelete(e.id);
                    setConfirming(null);
                  } else setConfirming(e.id);
                }}
                onBlur={() => setConfirming((c) => (c === e.id ? null : c))}
                className={`btn min-h-11 flex-1 px-4 py-2 text-base ${confirming === e.id ? "btn-primary" : "btn-ghost"}`}
              >
                {confirming === e.id ? "Tap again to delete" : "Delete"}
              </button>
            </div>
          </li>
        ))}
      </ul>
      {list.length > SHOWN && (
        <button type="button" onClick={() => setAll(!all)} className="mt-3 min-h-11 cursor-pointer font-semibold text-accent-text">
          {all ? "Show fewer" : `Show all ${list.length} readings`}
        </button>
      )}
    </section>
  );
}
