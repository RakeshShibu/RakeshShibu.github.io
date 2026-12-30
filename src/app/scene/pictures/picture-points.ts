/** A drawing turned into evenly spaced particles. Shuffled, so any first part of the list still shows the whole drawing. */
export interface PicturePoints {
  /** `x` and `y` are measured from the centre, in picture widths (-0.5 to 0.5 across). `colour` is a palette colour. */
  readonly points: readonly { readonly x: number; readonly y: number; readonly colour: string }[];
  /** Distance between two neighbouring points, in picture widths. */
  readonly spacing: number;
}
