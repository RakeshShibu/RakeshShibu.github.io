import { PALETTE } from '../palette';
import { Ink, Picture } from './drawing-tools';
import { PicturePoints } from './picture-points';

type Point = PicturePoints['points'][number];

/** The 300 by 200 sheet is drawn half as large again, so thin lines keep their edges. */
const SHEET_SCALE = 1.5;
const WIDTH = 300 * SHEET_SCALE;
const HEIGHT = 200 * SHEET_SCALE;
const MAX_POINTS = 2500;
/** Rows of a honeycomb pattern are this much closer together than its columns. */
const ROW_RATIO = 0.866;
const EMPTY = -1;

const INKS = Object.keys(PALETTE) as (keyof typeof PALETTE)[];
const COLOURS = INKS.map((ink) => PALETTE[ink]);

/** Turns a drawing into evenly spaced points. */
export function samplePicture(picture: Picture): PicturePoints {
  const inkMap = paintInkMap(picture);
  const covered = inkMap.reduce((count, ink) => (ink === EMPTY ? count : count + 1), 0);

  // Some privacy settings make a canvas read back empty; without this the search below never ends.
  if (covered === 0) return { points: [], spacing: 0 };

  // Start from the spacing that should fit, then widen it until the points really do.
  let spacing = Math.sqrt(covered / MAX_POINTS / ROW_RATIO);
  let points = collectPoints(inkMap, spacing);
  while (points.length > MAX_POINTS) {
    spacing *= 1.008;
    points = collectPoints(inkMap, spacing);
  }
  shuffle(points);
  return { points, spacing: spacing / WIDTH };
}

/** For every pixel, the palette position of the ink that ends up on top, or EMPTY. */
function paintInkMap(picture: Picture): Int8Array {
  const inkMap = new Int8Array(WIDTH * HEIGHT).fill(EMPTY);
  const canvas = createSheet();
  const addLayer = (ink: Ink, draw: (canvas: CanvasRenderingContext2D) => void): void => {
    const inkIndex = ink === 'erase' ? EMPTY : INKS.indexOf(ink);
    canvas.clearRect(0, 0, WIDTH, HEIGHT);
    draw(canvas);
    const { data } = canvas.getImageData(0, 0, WIDTH, HEIGHT);
    for (let pixel = 0; pixel < inkMap.length; pixel++) {
      const alpha = data[pixel * 4 + 3];
      if (alpha > 128) inkMap[pixel] = inkIndex;
    }
  };
  picture(addLayer);
  return inkMap;
}

function createSheet(): CanvasRenderingContext2D {
  const element = document.createElement('canvas');
  element.width = WIDTH;
  element.height = HEIGHT;
  const canvas = element.getContext('2d', { willReadFrequently: true });
  if (!canvas) throw new Error('This browser cannot draw on a canvas');
  canvas.scale(SHEET_SCALE, SHEET_SCALE);
  return canvas;
}

/** Walks over the picture in a honeycomb pattern and keeps the points that land on ink. */
function collectPoints(inkMap: Int8Array, spacing: number): Point[] {
  const points: Point[] = [];
  let isOddRow = false;
  for (let y = spacing / 2; y < HEIGHT; y += spacing * ROW_RATIO) {
    for (let x = isOddRow ? spacing : spacing / 2; x < WIDTH; x += spacing) {
      const ink = inkMap[Math.floor(y) * WIDTH + Math.floor(x)];
      if (ink !== EMPTY) {
        points.push({ x: x / WIDTH - 0.5, y: (y - HEIGHT / 2) / WIDTH, colour: COLOURS[ink] });
      }
    }
    isOddRow = !isOddRow;
  }
  return points;
}

function shuffle(points: Point[]): void {
  for (let last = points.length - 1; last > 0; last--) {
    const other = Math.floor(Math.random() * (last + 1));
    [points[last], points[other]] = [points[other], points[last]];
  }
}
