import { useEffect, useRef, useState } from "react";
import type { Entry } from "../../lib/tracker/entries";
import { formatDateTime, formatShortDate } from "../../lib/tracker/format";
import { STATUS_TEXT, describeRange, statusFor, type Range, type Ranges } from "../../lib/tracker/ranges";
import { MARKER_INFO, UNIT, formatValue, type Marker } from "../../lib/tracker/units";

/** Round tick values (for example 80, 100, 120) that cover lo to hi. */
function niceTicks(lo: number, hi: number): number[] {
  const raw = (hi - lo) / 3;
  const steps = [0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100];
  const step = steps.find((s) => s >= raw) ?? 100;
  const out: number[] = [];
  for (let v = Math.floor(lo / step) * step; v <= hi + step * 0.001; v += step) out.push(Math.round(v * 100) / 100);
  return out;
}

const M = { l: 48, r: 14, t: 14, b: 30 };

interface Props {
  marker: Marker;
  /** Entries in the chosen period, oldest first. */
  entries: Entry[];
  ranges: Ranges;
}

export default function TrendChart({ marker, entries, ranges }: Props) {
  const info = MARKER_INFO[marker];
  const points = entries.filter((e) => e[marker] !== undefined);
  const [picked, setPicked] = useState<string | null>(null);
  // Draw at the real pixel width so the axis text stays readable on a phone.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const update = () => setW(Math.max(260, Math.floor(el.getBoundingClientRect().width)));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [points.length > 0]);
  const H = W < 480 ? 200 : 240;

  if (points.length === 0) {
    return (
      <section className="rounded-2xl border border-line bg-card p-5">
        <h3 className="text-lg font-bold">{info.label}</h3>
        <p className="mt-2 text-muted">No {info.label.toLowerCase()} readings in this period.</p>
      </section>
    );
  }

  const range: Range = ranges[marker];
  const vals = points.map((e) => e[marker]!);
  let lo = Math.min(...vals, range.min ?? Infinity);
  let hi = Math.max(...vals, range.max ?? -Infinity);
  const pad = (hi - lo || hi * 0.2 || 1) * 0.15;
  const ticks = niceTicks(Math.max(0, lo - pad), hi + pad);
  lo = ticks[0];
  hi = ticks[ticks.length - 1];
  const t0 = points[0].ts;
  const t1 = points[points.length - 1].ts;
  const x = (ts: number) => (t1 === t0 ? (M.l + W - M.r) / 2 : M.l + ((ts - t0) / (t1 - t0)) * (W - M.l - M.r));
  const y = (v: number) => M.t + (1 - (v - lo) / (hi - lo)) * (H - M.t - M.b);

  const selected = points.find((e) => e.id === picked) ?? points[points.length - 1];
  const selValue = selected[marker]!;
  const selStatus = statusFor(marker, selValue, ranges, selected.context);

  const bandTop = range.max !== undefined ? y(range.max) : M.t;
  const bandBottom = range.min !== undefined ? y(range.min) : H - M.b;

  const label = `${info.label} trend, ${points.length} reading${points.length === 1 ? "" : "s"}, latest ${formatValue(marker, vals[vals.length - 1])} ${UNIT}`;

  return (
    <section className="rounded-2xl border border-line bg-card p-5">
      <h3 className="text-lg font-bold">{info.label}</h3>
      <p className="mb-2 text-sm text-muted">
        Your range{marker === "glucose" ? " (fasting)" : ""}: {describeRange(range)} {UNIT} (green area)
      </p>
      <div ref={box} className="w-full">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block">
        {(range.max !== undefined || range.min !== undefined) && (
          <rect x={M.l} y={bandTop} width={W - M.l - M.r} height={Math.max(0, bandBottom - bandTop)} fill="#16a34a" opacity="0.14" />
        )}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={M.l - 8} y={y(t) + 4} textAnchor="end" fontSize="13" fill="var(--muted)">
              {formatValue(marker, t)}
            </text>
          </g>
        ))}
        <text x={M.l} y={H - 8} fontSize="13" fill="var(--muted)">
          {formatShortDate(t0)}
        </text>
        {t1 !== t0 && (
          <text x={W - M.r} y={H - 8} textAnchor="end" fontSize="13" fill="var(--muted)">
            {formatShortDate(t1)}
          </text>
        )}
        {points.length > 1 && (
          <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" points={points.map((e) => `${x(e.ts)},${y(e[marker]!)}`).join(" ")} />
        )}
        {points.map((e) => {
          const hollow = marker === "glucose" && e.context !== "fasting";
          const on = e.id === selected.id;
          return (
            <g key={e.id}>
              <circle cx={x(e.ts)} cy={y(e[marker]!)} r={on ? 7 : 5} fill={hollow ? "var(--card)" : "var(--accent)"} stroke="var(--accent)" strokeWidth="2.5" />
              <circle
                cx={x(e.ts)}
                cy={y(e[marker]!)}
                r="18"
                fill="transparent"
                style={{ cursor: "pointer" }}
                onClick={() => setPicked(e.id)}
              />
            </g>
          );
        })}
      </svg>
      </div>
      <p aria-live="polite" className="mt-2">
        <span className="font-semibold">
          {formatValue(marker, selValue)} {UNIT}
        </span>{" "}
        <span className="text-muted">
          on {formatDateTime(selected.ts)}
          {marker === "glucose" && selected.context ? `, ${selected.context.replace("-", " ")}` : ""}
          {selStatus ? `. ${STATUS_TEXT[selStatus]}.` : ""}
        </span>
      </p>
      {marker === "glucose" && <p className="mt-1 text-sm text-muted">Filled dots are fasting readings. Hollow dots are other readings and are not compared with the range.</p>}
      {points.length > 1 && <p className="mt-1 text-sm text-muted">Tap a dot to see that reading.</p>}
    </section>
  );
}
