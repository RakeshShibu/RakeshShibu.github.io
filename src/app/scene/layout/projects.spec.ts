import { FrameState, Placement } from '../scene-types';
import { placeProjectCard, projectCardNameOpacity, projectTextOpacity } from './projects';

/** A 1440 by 800 window. */
const DESKTOP: FrameState = {
  time: 0,
  delta: 0,
  age: 2,
  reducedMotion: false,
  viewport: {
    width: 1008,
    height: 560,
    scale: 1440 / 1008,
    offsetY: 0,
    small: false,
    textScale: 1.25,
  },
  page: 'projects',
  projectPosition: 0,
  skillPosition: 0,
  flowTime: 0,
  projectIndex: 0,
  hoveredLink: -1,
};
const PHONE: FrameState = {
  ...DESKTOP,
  viewport: { width: 356, height: 770, scale: 1.1, offsetY: 55, small: true, textScale: 1 },
};

function card(index: number, frame: FrameState): Placement {
  const placement: Placement = { x: 0, y: 0, scale: 0, rotation: 0, opacity: 0, zIndex: 0 };
  placeProjectCard(index, frame, placement);
  return placement;
}

describe('placeProjectCard', () => {
  it('puts the current project in the middle, straight, full size and on top', () => {
    expect(card(3, { ...DESKTOP, projectPosition: 3 })).toEqual({
      x: 504,
      y: 178,
      scale: 1,
      rotation: 0,
      opacity: 1,
      zIndex: 1,
    });
  });

  it('puts the next card to the right: lower, smaller and turned', () => {
    const next = card(1, DESKTOP);
    expect(next.x).toBeCloseTo(804.5122, 3);
    expect(next.y).toBeCloseTo(193.6408, 3);
    expect(next.scale).toBeCloseTo(0.81299, 4);
    expect(next.rotation).toBeCloseTo(0.09);
    expect(next.opacity).toBe(1);
    expect(next.zIndex).toBe(0);
  });

  it('mirrors the card before it', () => {
    const previous = card(0, { ...DESKTOP, projectPosition: 1 });
    expect(previous.x).toBeCloseTo(203.4878, 3);
    expect(previous.rotation).toBeCloseTo(-0.09);
  });

  it('keeps far cards at the edge of the wheel while they fade out', () => {
    const second = card(2, DESKTOP);
    expect(second.x).toBeCloseTo(903.6093, 3);
    expect(second.y).toBeCloseTo(226.0327, 3);
    expect(second.scale).toBeCloseTo(0.4257, 4);
    expect(second.opacity).toBeCloseTo(0.2);
    expect(card(3, DESKTOP)).toMatchObject({ x: second.x, opacity: 0 });
  });

  it('uses a smaller wheel on phones', () => {
    const next = card(1, PHONE);
    expect(next.x).toBeCloseTo(317.077, 3);
    expect(next.scale).toBeCloseTo(0.69917, 4);
    expect(next.opacity).toBeCloseTo(0.8);
  });

  it('hides the cards on other pages', () => {
    expect(card(0, { ...DESKTOP, page: 'details' }).opacity).toBe(0);
  });

  it('fades the cards in after the page opens, or shows them at once with reduced motion', () => {
    expect(card(0, { ...DESKTOP, age: 0.3 }).opacity).toBe(0);
    expect(card(0, { ...DESKTOP, age: 0.6 }).opacity).toBeCloseTo(0.4);
    expect(card(0, { ...DESKTOP, age: 0, reducedMotion: true }).opacity).toBe(1);
  });
});

describe('project text', () => {
  it('shows a card name only away from the middle', () => {
    expect(projectCardNameOpacity(0, DESKTOP)).toBe(0);
    expect(projectCardNameOpacity(0, { ...DESKTOP, projectPosition: 0.5 })).toBeCloseTo(0.3);
    expect(projectCardNameOpacity(1, DESKTOP)).toBe(1);
  });

  it('fades the project text out halfway between two projects', () => {
    expect(projectTextOpacity({ ...DESKTOP, projectPosition: 4 })).toBe(1);
    expect(projectTextOpacity({ ...DESKTOP, projectPosition: 4.4 })).toBeCloseTo(0.34);
    expect(projectTextOpacity({ ...DESKTOP, projectPosition: 4.5 })).toBe(0);
    expect(projectTextOpacity({ ...DESKTOP, projectPosition: 4.6 })).toBeCloseTo(0.34);
  });
});
