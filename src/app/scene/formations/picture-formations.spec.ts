import { mix } from '../math';
import { officePicture, pictureForProject } from '../pictures';
import { installFakeCanvas } from '../pictures/testing/fake-canvas';
import { Dot, Formation, FrameState, Random3 } from '../scene-types';
import { Office } from './office';
import { ProjectDetails } from './project-details';
import { ProjectWheel } from './project-wheel';

const DESKTOP: FrameState = {
  time: 0,
  delta: 0,
  age: 2,
  reducedMotion: false,
  viewport: { width: 800, height: 560, scale: 1, offsetY: 0, small: false, textScale: 1 },
  page: 'projects',
  projectPosition: 0,
  skillPosition: 0,
  flowTime: 0,
  projectIndex: 0,
  hoveredLink: -1,
};
const PHONE: FrameState = {
  ...DESKTOP,
  viewport: { width: 356, height: 660, scale: 1, offsetY: 0, small: true, textScale: 1 },
};
const MIDDLE: Random3 = [0.5, 0.5, 0.5];
/** No picture has more than 2500 points, so this particle is always unused. */
const UNUSED = 7199;

function dotAt(formation: Formation, frame: FrameState, index: number, random = MIDDLE): Dot {
  const dot: Dot = { x: 0, y: 0, colour: '', size: -1 };
  formation.update?.(frame);
  formation.place(index, random, frame, dot);
  return dot;
}

describe('formations made of pictures', () => {
  beforeAll(() => installFakeCanvas());

  it('hides the particles a picture does not need', () => {
    for (const formation of [new Office(), new ProjectDetails(), new ProjectWheel()]) {
      expect(dotAt(formation, DESKTOP, UNUSED).size).toBe(0);
    }
  });

  it('puts the office beside the text, or above it on phones', () => {
    // With the middle random numbers an unused particle waits exactly in the picture's centre.
    expect(dotAt(new Office(), DESKTOP, UNUSED)).toMatchObject({ x: 200, y: 285 });
    expect(dotAt(new Office(), PHONE, UNUSED)).toMatchObject({ x: 178, y: 140 });

    const { points, spacing } = officePicture();
    const dot = dotAt(new Office(), DESKTOP, 0);
    expect(dot.x).toBeCloseTo(200 + points[0].x * 320);
    expect(dot.y).toBeCloseTo(285 + points[0].y * 320);
    expect(dot.size).toBeCloseTo(spacing * 160);
    expect(dot.colour).toBe(points[0].colour);
  });

  it('swaps the side of the details picture for every second project', () => {
    const details = new ProjectDetails();
    expect(dotAt(details, DESKTOP, UNUSED)).toMatchObject({ x: 200, y: 262 });
    expect(dotAt(details, { ...DESKTOP, projectIndex: 1 }, UNUSED).x).toBe(600);
    expect(dotAt(details, { ...PHONE, projectIndex: 1 }, UNUSED)).toMatchObject({ x: 178, y: 142 });
  });

  it('shows the picture of the project the wheel has stopped at, the last one included', () => {
    const wheel = new ProjectWheel();
    for (const project of [0, 6, 14]) {
      const { points, spacing } = pictureForProject(project);
      const dot = dotAt(wheel, { ...DESKTOP, projectPosition: project }, 0);
      expect(dot.x).toBeCloseTo(400 + points[0].x * 186);
      expect(dot.y).toBeCloseTo(178 + points[0].y * 186);
      expect(dot.size).toBeCloseTo(spacing * 93);
      expect(dot.colour).toBe(points[0].colour);
    }
  });

  it('is halfway between two pictures when the wheel is halfway', () => {
    const radius = 800 * 0.42;
    const side = Math.sin(0.425) * radius;
    // Both cards are equally far from the middle here, so unused dots meet in the centre.
    expect(dotAt(new ProjectWheel(), { ...DESKTOP, projectPosition: 0.5 }, UNUSED).x).toBeCloseTo(
      mix(400 - side, 400 + side, 0.5),
    );
    // A particle with other random numbers is pushed 70 units further out at its widest.
    const scattered = dotAt(
      new ProjectWheel(),
      { ...DESKTOP, projectPosition: 0.5 },
      UNUSED,
      [1, 0.5, 0.5],
    );
    const pictureWidth = 186 * (0.45 + 0.55 * Math.cos(0.425));
    expect(scattered.x).toBeCloseTo(400 + pictureWidth / 2 + 35);
  });
});
