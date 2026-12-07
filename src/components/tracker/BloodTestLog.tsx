import { useEffect, useRef, useState } from "react";
import { RANGE_OPTIONS, withinRange, type Entry, type RangeKey } from "../../lib/tracker/entries";
import { MARKERS } from "../../lib/tracker/units";
import { DEFAULT_RANGES, type Ranges } from "../../lib/tracker/ranges";
import { fromCloud } from "../../lib/tracker/storage";
import { loadUserData, onUser, saveUserData, signIn, type User } from "../../lib/account";
import AddLogForm from "./AddLogForm";
import DataTools from "./DataTools";
import RangesEditor from "./RangesEditor";
import History from "./History";
import Summary from "./Summary";
import TrendChart from "./TrendChart";

const SITE_ID = "bloodtest";

/** Same height as the loaded form so the page does not jump when the data loads. */
function LogPlaceholder() {
  return <div aria-busy="true" className="min-h-[44rem] rounded-2xl border border-line bg-card" />;
}

export default function BloodTestLog() {
  // undefined while Firebase is still checking whether someone is signed in.
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ranges, setRanges] = useState<Ranges>(DEFAULT_RANGES);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [signInError, setSignInError] = useState(false);
  const [period, setPeriod] = useState<RangeKey>("90d");
  // Skips the save that would otherwise run right after loading, which would only write back the same data.
  const skipSave = useRef(true);

  useEffect(() => onUser(setUser), []);

  useEffect(() => {
    setReady(false);
    setLoadFailed(false);
    setEditing(null);
    setEntries([]);
    setRanges(DEFAULT_RANGES);
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const stored = fromCloud(await loadUserData(SITE_ID));
        if (cancelled) return;
        skipSave.current = true;
        setEntries(stored.entries);
        setRanges(stored.ranges);
        setReady(true);
      } catch {
        if (!cancelled) setLoadFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  useEffect(() => {
    if (!ready) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    // Saved right away, so nothing is lost when the tab closes just after a change.
    saveUserData(SITE_ID, { entries, ranges }).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }, [ready, entries, ranges]);

  async function handleSignIn() {
    setSignInError(false);
    try {
      await signIn();
    } catch (err) {
      // Closing the popup is not an error worth showing.
      if ((err as { code?: string }).code !== "auth/popup-closed-by-user") setSignInError(true);
    }
  }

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

  if (user === undefined) return <LogPlaceholder />;

  if (user === null) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-4 rounded-2xl border border-line bg-card p-6 md:p-8">
        <h2 className="text-2xl font-bold">Sign in to see your log</h2>
        <p className="text-muted">
          Sign in with Google to keep your logs in your account. Only you can see them, and they show up on any device you sign in on.
        </p>
        <button type="button" onClick={handleSignIn} className="btn btn-primary min-h-12">
          Sign in with Google
        </button>
        {signInError && (
          <p role="alert" className="text-base">
            Signing in did not work. Check your connection, allow popups for this site, and try again.
          </p>
        )}
      </div>
    );
  }

  if (loadFailed) {
    return (
      <p role="alert" className="max-w-3xl rounded-xl border border-line-strong bg-card p-4">
        Your logs could not be loaded. Check your connection and reload the page.
      </p>
    );
  }

  if (!ready) return <LogPlaceholder />;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <p className="text-base text-muted">
        Your logs are saved to your account, <span className="font-medium text-ink">{user.email}</span>.
      </p>
      {saveFailed && (
        <p role="alert" className="rounded-xl border border-line-strong bg-card p-4">
          Your last change could not be saved. Check your connection; it saves again with your next change.
        </p>
      )}
      <AddLogForm editing={editing} onSave={saveEntry} onCancel={() => setEditing(null)} />
      <section aria-labelledby="results-title" className="flex flex-col gap-4">
        <h2 id="results-title" className="text-2xl font-bold">
          Your results
        </h2>
        {entries.length === 0 && <p className="text-muted">Nothing to show yet. Add your first log above and the graphs fill in.</p>}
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
