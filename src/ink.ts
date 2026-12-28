// Each stroke occupies one interval on the replay timeline.
export function fraction(position: number, index: number) {
  "worklet";
  return Math.max(0, Math.min(1, position - index));
}
export function extend(strokes: string[], x: number, y: number) {
  const last = strokes.length - 1;
  if (last < 0 || !Number.isFinite(x) || !Number.isFinite(y)) return strokes;
  return [...strokes.slice(0, last), strokes[last] + " L" + x + " " + y];
}
