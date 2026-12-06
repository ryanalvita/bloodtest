import { useEffect, useState } from "react";
import { RANGE_OPTIONS, withinRange, type Entry, type RangeKey } from "../../lib/tracker/entries";
import { MARKERS } from "../../lib/tracker/units";
import { DEFAULT_RANGES, type Ranges } from "../../lib/tracker/ranges";
import { load, save } from "../../lib/tracker/storage";
import AddReadingForm from "./AddReadingForm";
import DataTools from "./DataTools";
import RangesEditor from "./RangesEditor";
import History from "./History";
import Summary from "./Summary";
import TrendChart from "./TrendChart";

export default function BloodTestLog() {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ranges, setRanges] = useState<Ranges>(DEFAULT_RANGES);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const [period, setPeriod] = useState<RangeKey>("90d");

  useEffect(() => {
    const stored = load();
    setEntries(stored.entries);
    setRanges(stored.ranges);
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) setStorageFailed(!save({ entries, ranges }));
  }, [ready, entries, ranges]);

  function saveEntry(entry: Entry) {
    setEntries((list) => (list.some((e) => e.id === entry.id) ? list.map((e) => (e.id === entry.id ? entry : e)) : [...list, entry]));
    setEditing(null);
  }

  function deleteEntry(id: string) {
    setEntries((list) => list.filter((e) => e.id !== id));
    if (editing?.id === id) setEditing(null);
  }

  function startEdit(entry: Entry) {
    setEditing(entry);
    document.getElementById("add-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Same height as the loaded form so the page does not jump when the data loads.
  if (!ready) return <div aria-busy="true" className="min-h-[44rem] rounded-2xl border border-line bg-card" />;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      {storageFailed && (
        <p role="alert" className="rounded-xl border border-line-strong bg-card p-4">
          This browser is not letting the page save data (private mode or full storage), so your readings will be lost when you close the tab.
        </p>
      )}
      <AddReadingForm editing={editing} onSave={saveEntry} onCancel={() => setEditing(null)} />
      <section aria-labelledby="results-title" className="flex flex-col gap-4">
        <h2 id="results-title" className="text-2xl font-bold">
          Your results
        </h2>
        {entries.length === 0 && <p className="text-muted">Nothing to show yet. Add your first reading above and the graphs fill in.</p>}
        <Summary entries={entries} ranges={ranges} />
        <div role="group" aria-label="Period" className="flex flex-wrap gap-2">
          {RANGE_OPTIONS.map((o) => (
            <button
              key={o.key}
              type="button"
              aria-pressed={period === o.key}
              onClick={() => setPeriod(o.key)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-base font-medium ${
                period === o.key ? "border-accent bg-accent-soft text-ink" : "border-line-strong text-ink hover:bg-card"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {MARKERS.map((m) => (
          <TrendChart key={m} marker={m} entries={withinRange(entries, period, Date.now())} ranges={ranges} />
        ))}
      </section>
      {entries.length > 0 && <History entries={entries} onEdit={startEdit} onDelete={deleteEntry} />}
      <RangesEditor ranges={ranges} onChange={setRanges} />
      <DataTools entries={entries} onDeleteAll={() => { setEntries([]); setEditing(null); }} />
    </div>
  );
}
