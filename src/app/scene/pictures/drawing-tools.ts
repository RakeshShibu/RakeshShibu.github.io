import { PALETTE } from '../palette';

/** What a layer is painted with. `erase` cuts its shape out of the layers below. */
export type Ink = keyof typeof PALETTE | 'erase';

type Canvas = CanvasRenderingContext2D;
type Corner = readonly [x: number, y: number];

/** Adds one layer in one ink. Later layers cover earlier ones. */
export type AddLayer = (ink: Ink, draw: (canvas: Canvas) => void) => void;

/** A picture is a list of layers on a sheet 300 units wide and 200 high. */
export type Picture = (layer: AddLayer) => void;

export function fillBox(
  canvas: Canvas,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  canvas.beginPath();
  canvas.roundRect(x, y, width, height, radius);
  canvas.fill();
}

export function fillCircle(canvas: Canvas, x: number, y: number, radius: number): void {
  canvas.beginPath();
  canvas.arc(x, y, radius, 0, Math.PI * 2);
  canvas.fill();
}

export function strokeCircle(
  canvas: Canvas,
  x: number,
  y: number,
  radius: number,
  lineWidth: number,
): void {
  canvas.lineWidth = lineWidth;
  canvas.beginPath();
  canvas.arc(x, y, radius, 0, Math.PI * 2);
  canvas.stroke();
}

export function fillPolygon(canvas: Canvas, ...corners: readonly Corner[]): void {
  canvas.beginPath();
  for (const [x, y] of corners) canvas.lineTo(x, y);
  canvas.closePath();
  canvas.fill();
}

/** `path` is written like the `d` attribute of an SVG path. */
export function fillPath(canvas: Canvas, path: string): void {
  canvas.fill(new Path2D(path));
}

export function strokePath(canvas: Canvas, path: string, lineWidth: number): void {
  canvas.lineWidth = lineWidth;
  canvas.lineCap = 'round';
  canvas.lineJoin = 'round';
  canvas.stroke(new Path2D(path));
}

/** Text centred on a point. */
export function fillLetters(
  canvas: Canvas,
  text: string,
  font: string,
  x: number,
  y: number,
): void {
  canvas.font = font;
  canvas.textAlign = 'center';
  canvas.textBaseline = 'middle';
  canvas.fillText(text, x, y);
}
