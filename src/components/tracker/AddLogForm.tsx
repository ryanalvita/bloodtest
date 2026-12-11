import { useEffect, useRef, useState, type FormEvent } from "react";
import { hasAnyValue, makeId, type Entry } from "../../lib/tracker/entries";
import TimeField from "./TimeField";
import type { Context } from "../../lib/tracker/ranges";
import { MARKERS, MARKER_INFO, UNIT, formatValue, readInput, type Marker } from "../../lib/tracker/units";

const CONTEXTS: { value: Context; label: string }[] = [
  { value: "fasting", label: "Fasting" },
  { value: "after-meal", label: "After meal" },
  { value: "other", label: "Other" },
];

const pad = (n: number) => String(n).padStart(2, "0");
/** "YYYY-MM-DDTHH:mm" in the person's local time. */
const toLocalInput = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

type Texts = Record<Marker, string>;
const EMPTY: Texts = { glucose: "", cholesterol: "", uricAcid: "" };

interface Props {
  /** Set when editing an existing log. */
  editing: Entry | null;
  onSave: (entry: Entry) => void;
  onCancel: () => void;
}

const fieldClass =
  "h-14 w-full rounded-xl border border-line-strong bg-bg px-4 pr-20 text-xl text-ink focus:outline-none focus:ring-2 focus:ring-accent";

export default function AddLogForm({ editing, onSave, onCancel }: Props) {
  const [texts, setTexts] = useState<Texts>(EMPTY);
  const [context, setContext] = useState<Context | undefined>(undefined);
  const [when, setWhen] = useState(() => toLocalInput(Date.now()));
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Marker | "form" | "when", string>>>({});
  const [saved, setSaved] = useState("");
  const firstField = useRef<HTMLInputElement>(null);

  // Load the log being edited, or reset to a fresh form.
  useEffect(() => {
    setErrors({});
    if (editing) {
      setTexts({
        glucose: editing.glucose === undefined ? "" : formatValue("glucose", editing.glucose),
        cholesterol: editing.cholesterol === undefined ? "" : formatValue("cholesterol", editing.cholesterol),
        uricAcid: editing.uricAcid === undefined ? "" : formatValue("uricAcid", editing.uricAcid),
      });
      setContext(editing.context);
      setWhen(toLocalInput(editing.ts));
      setNote(editing.note ?? "");
      setShowNote(!!editing.note);
      setSaved("");
      firstField.current?.focus();
    }
  }, [editing]);

  function reset() {
    setTexts(EMPTY);
    setContext(undefined);
    setWhen(toLocalInput(Date.now()));
    setNote("");
    setShowNote(false);
    setErrors({});
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    const values: Partial<Record<Marker, number>> = {};
    for (const m of MARKERS) {
      const r = readInput(m, texts[m]);
      if (!r.ok) next[m] = r.error;
      else if (r.value !== null) values[m] = r.value;
    }
    const ts = new Date(when).getTime();
    if (Number.isNaN(ts)) next.when = "Choose a date and time";
    else if (ts > Date.now() + 5 * 60 * 1000) next.when = "The time is in the future";
    if (!next.glucose && !next.cholesterol && !next.uricAcid && !hasAnyValue(values as Entry)) {
      next.form = "Enter at least one value";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const entry: Entry = { id: editing?.id ?? makeId(), ts, ...values };
    if (values.glucose !== undefined && context) entry.context = context;
    if (note.trim()) entry.note = note.trim().slice(0, 500);
    onSave(entry);
    setSaved(editing ? "Log updated." : "Log saved. Add another or scroll down to see your results.");
    reset();
    if (!editing) firstField.current?.focus();
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-line bg-card p-5 md:p-7" aria-labelledby="add-title">
      <h2 id="add-title" className="mb-1 text-2xl font-bold">
        {editing ? "Edit log" : "Add a log"}
      </h2>
      <p className="mb-5 text-muted">Fill in what you measured. Leave the rest empty.</p>

      <div className="flex flex-col gap-5">
        {MARKERS.map((m, i) => (
          <div key={m}>
            <label htmlFor={`f-${m}`} className="mb-1.5 block text-base font-semibold">
              {MARKER_INFO[m].label}
            </label>
            <div className="relative">
              <input
                id={`f-${m}`}
                ref={i === 0 ? firstField : undefined}
                type="text"
                inputMode="decimal"
                enterKeyHint={i === MARKERS.length - 1 ? "done" : "next"}
                autoComplete="off"
                value={texts[m]}
                onChange={(e) => setTexts({ ...texts, [m]: e.target.value })}
                aria-invalid={errors[m] ? true : undefined}
                aria-describedby={errors[m] ? `e-${m}` : undefined}
                className={fieldClass}
                placeholder="0"
              />
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">{UNIT}</span>
            </div>
            {errors[m] && (
              <p id={`e-${m}`} role="alert" className="mt-1.5 text-red-700 dark:text-red-400">
                {errors[m]}
              </p>
            )}
            {m === "glucose" && (
              <fieldset className="mt-3">
                <legend className="mb-1.5 text-sm text-muted">When was it measured? Pick Fasting to compare with the fasting range.</legend>
                <div className="flex flex-wrap gap-2">
                  {CONTEXTS.map((c) => {
                    const on = context === c.value;
                    return (
                      <button
                        key={c.value}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setContext(on ? undefined : c.value)}
                        className={`min-h-11 cursor-pointer rounded-full border px-4 text-base font-medium ${
                          on ? "border-accent bg-accent-soft text-ink" : "border-line-strong text-ink hover:bg-bg"
                        }`}
                      >
                        {c.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
          </div>
        ))}

        <div>
          <label htmlFor="f-when" className="mb-1.5 block text-base font-semibold">
            Date and time
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="f-when"
              type="date"
              value={when.slice(0, 10)}
              onChange={(e) => setWhen(`${e.target.value}T${when.slice(11, 16)}`)}
              aria-invalid={errors.when ? true : undefined}
              className="h-14 w-full min-w-0 rounded-xl border border-line-strong bg-bg px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent sm:flex-1"
            />
            <TimeField label="Time" value={when.slice(11, 16)} onChange={(t) => setWhen(`${when.slice(0, 10)}T${t}`)} className="sm:flex-1" />
          </div>
          {errors.when && (
            <p role="alert" className="mt-1.5 text-red-700 dark:text-red-400">
              {errors.when}
            </p>
          )}
        </div>

        {showNote ? (
          <div>
            <label htmlFor="f-note" className="mb-1.5 block text-base font-semibold">
              Note
            </label>
            <textarea
              id="f-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-bg px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
        ) : (
          <button type="button" onClick={() => setShowNote(true)} className="min-h-11 cursor-pointer self-start text-left font-semibold text-accent-text">
            + Add a note
          </button>
        )}
      </div>

      {errors.form && (
        <p role="alert" className="mt-4 text-red-700 dark:text-red-400">
          {errors.form}
        </p>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <button type="submit" className="btn btn-primary min-h-14 w-full text-lg">
          {editing ? "Update log" : "Save log"}
        </button>
        {editing && (
          <button
            type="button"
            onClick={() => {
              reset();
              onCancel();
            }}
            className="btn btn-ghost min-h-14 w-full text-lg"
          >
            Cancel
          </button>
        )}
      </div>
      <p aria-live="polite" className="mt-3 min-h-6 text-accent-text">
        {saved}
      </p>
    </form>
  );
}
