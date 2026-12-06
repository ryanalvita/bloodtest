/** Round tick values (for example 80, 100, 120) whose first is at or below `lo` and last at or above `hi`. */
export function niceTicks(lo: number, hi: number): number[] {
  const raw = (hi - lo) / 3 || 1;
  const steps = [0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200];
  const step = steps.find((s) => s >= raw) ?? 200;
  const out: number[] = [];
  let v = Math.floor(lo / step + 1e-9) * step;
  for (let i = 0; i < 50; i++) {
    out.push(Math.round(v * 100) / 100);
    if (v >= hi - 1e-9) break;
    v += step;
  }
  return out;
}
