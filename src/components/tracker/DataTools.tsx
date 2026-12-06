import { useState } from "react";
import type { Entry } from "../../lib/tracker/entries";
import { toCsv } from "../../lib/tracker/export";

interface Props {
  entries: Entry[];
  onDeleteAll: () => void;
}

export default function DataTools({ entries, onDeleteAll }: Props) {
  const [confirming, setConfirming] = useState(false);

  function download() {
    const blob = new Blob([toCsv(entries)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `blood-test-log-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="data-title" className="rounded-2xl border border-line bg-card p-5">
      <h2 id="data-title" className="text-xl font-bold">
        Your data
      </h2>
      <p className="mt-2 text-muted">
        Readings are saved only in this browser on this device. Clearing the browser data deletes them, so download a copy now and then.
      </p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={download} disabled={entries.length === 0} className="btn btn-primary min-h-12 flex-1 disabled:opacity-40">
          Download as CSV
        </button>
        <button
          type="button"
          disabled={entries.length === 0}
          onClick={() => {
            if (confirming) {
              onDeleteAll();
              setConfirming(false);
            } else setConfirming(true);
          }}
          onBlur={() => setConfirming(false)}
          className="btn btn-ghost min-h-12 flex-1 disabled:opacity-40"
        >
          {confirming ? "Tap again to delete everything" : "Delete all readings"}
        </button>
      </div>
    </section>
  );
}
