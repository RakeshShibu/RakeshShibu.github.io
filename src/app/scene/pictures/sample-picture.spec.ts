import { PALETTE } from '../palette';
import { officePicture, pictureForProject } from './index';
import { samplePicture } from './sample-picture';
import { installFakeCanvas } from './testing/fake-canvas';

describe('samplePicture', () => {
  beforeAll(() => installFakeCanvas());

  const fullSheet = () =>
    samplePicture((layer) => layer('coral', (canvas) => canvas.fillRect(0, 0, 300, 200)));

  it('fills a drawing with close to 2500 points and never more', () => {
    const { points } = fullSheet();
    expect(points.length).toBeLessThanOrEqual(2500);
    expect(points.length).toBeGreaterThan(2300);
  });

  it('measures points from the centre, in picture widths', () => {
    for (const { x, y } of fullSheet().points) {
      expect(Math.abs(x)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(y)).toBeLessThanOrEqual(1 / 3);
    }
  });

  it('keeps neighbouring points one spacing apart', () => {
    const { points, spacing } = fullSheet();
    const [first, ...others] = points;
    const nearest = Math.min(...others.map(({ x, y }) => Math.hypot(x - first.x, y - first.y)));
    expect(nearest).toBeCloseTo(spacing, 4);
  });

  it('lets later layers cover earlier ones and erase cut a hole', () => {
    const { points } = samplePicture((layer) => {
      layer('coral', (canvas) => canvas.fillRect(0, 0, 300, 200));
      layer('blue', (canvas) => canvas.fillRect(0, 0, 100, 200));
      layer('erase', (canvas) => canvas.fillRect(200, 0, 100, 200));
    });
    const colourAt = (from: number, to: number) =>
      new Set(points.filter(({ x }) => x > from && x < to).map(({ colour }) => colour));
    expect([...colourAt(-0.5, -0.17)]).toEqual([PALETTE.blue]);
    expect([...colourAt(-0.16, 0.16)]).toEqual([PALETTE.coral]);
    expect(colourAt(0.17, 0.5).size).toBe(0);
  });

  it('gives no points for an empty drawing', () => {
    expect(samplePicture(() => undefined)).toEqual({ points: [], spacing: 0 });
  });

  it('samples each picture only once', () => {
    expect(pictureForProject(2)).toBe(pictureForProject(2));
    expect(officePicture()).toBe(officePicture());
    expect(pictureForProject(2)).not.toBe(officePicture());
  });
});
