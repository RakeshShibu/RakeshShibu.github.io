export const TAU = Math.PI * 2;
export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
export const mix = (from: number, to: number, amount: number): number =>
  from + (to - from) * amount;
/** Slow start, slow end. */
export const smooth = (value: number): number => value * value * (3 - 2 * value);
