import { useEffect, useState } from "react";
import type { Entry } from "../../lib/tracker/entries";
import { DEFAULT_RANGES, type Ranges } from "../../lib/tracker/ranges";
import { load, save } from "../../lib/tracker/storage";
import AddReadingForm from "./AddReadingForm";

export default function BloodTestLog() {
  const [ready, setReady] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ranges, setRanges] = useState<Ranges>(DEFAULT_RANGES);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);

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
      <p className="text-muted">
        {entries.length === 0 ? "No readings yet." : `${entries.length} reading${entries.length === 1 ? "" : "s"} saved in this browser.`}
      </p>
    </div>
  );
}
