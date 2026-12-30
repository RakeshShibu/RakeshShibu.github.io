import { SKILLS } from '../../data/skills';
import { FLOW_STOPS, FLOW_Y, flowPulseAt, flowStepAt } from '../layout/skill-flow';
import { measureSkillRing, SkillRing } from '../layout/skill-ring';
import { flowAmount, LogoGap, waitingLogoGaps } from '../layout/skills';
import { clamp01, mix, smooth, TAU } from '../math';
import { PALETTE } from '../palette';
import { Dot, Formation, FrameState, Random3, Viewport } from '../scene-types';
import { tabFade } from './tab-fade';

const ARM_COUNT = 6;
/** In the request flow, dots below this index draw the streams and the rest stay as arms around them. */
const STREAM_DOTS = 4200;
/** Distance of the two streams from the middle line: requests run above it, answers below. */
const LANE_OFFSET = 17;
const PULSE_RADIUS = 11;

interface DotColours {
  readonly main: string;
  readonly accent: string;
}

/** One dot in twenty stays pure white between the two logo colours. */
const SPARKLE = '#ffffff';

/**
 * Skills page: spiral arms turn round a calm oval that holds the logo and its text, in the colours
 * of the current skill. At the last stop the inner dots become the streams of the request flow.
 */
export class SkillSpiral implements Formation {
  private ring!: SkillRing;
  private gaps: readonly LogoGap[] = [];
  private current: DotColours = { main: '', accent: '' };
  private next: DotColours = this.current;
  /** Dots closer to the centre than this already wear the next skill's colours. */
  private colourFront = 0;
  private flow = 0;
  private pulseX = 0;
  private pulseY = 0;

  update(frame: FrameState): void {
    this.ring = measureSkillRing(frame.viewport);
    this.gaps = waitingLogoGaps(frame);
    this.flow = flowAmount(frame);

    const from = Math.min(SKILLS.length - 2, Math.floor(frame.skillPosition));
    this.current = coloursOf(from);
    this.next = coloursOf(from + 1);
    this.colourFront = (frame.skillPosition - from) * 1.3 - 0.15;

    const answering = flowStepAt(frame.flowTime) > 2;
    this.pulseX = frame.viewport.width * flowPulseAt(frame.flowTime);
    this.pulseY = FLOW_Y + (answering ? LANE_OFFSET : -LANE_OFFSET);
  }

  place(index: number, random: Random3, frame: FrameState, out: Dot): void {
    this.placeOnArm(index, random, frame, out);
    if (this.flow === 0) return;

    // Each dot leaves for the flow at its own moment.
    const progress = smooth(clamp01(this.flow * 1.4 - random[2] * 0.4));
    if (index < STREAM_DOTS) this.moveToStream(index, random, frame, progress, out);
    else this.quietenArm(index, frame.viewport, progress, out);
  }

  private placeOnArm(index: number, random: Random3, frame: FrameState, out: Dot): void {
    const { time, skillPosition, viewport } = frame;
    const { ring } = this;
    // Dots flow outwards all the time, and faster while the visitor scrolls.
    const travel = (random[0] + time * 0.05 + skillPosition * 0.22) % 1;
    const arm = (Math.floor(random[1] * ARM_COUNT) / ARM_COUNT) * TAU;
    const spread = (random[2] - 0.5) * (index % 7 < 2 ? 1.15 : 0.5);
    const angle = arm + travel * 5 + spread - time * 0.3 - skillPosition * 0.5;
    const reach = Math.pow(travel, 1.25);

    out.x = ring.centreX + Math.cos(angle) * mix(ring.radiusX, ring.outerRadiusX, reach);
    out.y = ring.centreY + Math.sin(angle) * mix(ring.radiusY, ring.outerRadiusY, reach);
    out.colour = this.armColour(index, travel);
    out.size =
      (0.75 + Math.min(0.6, travel)) *
      (1 + random[1] * 0.4) *
      clamp01(travel * 14) *
      tabFade(out.x, out.y, viewport);
    for (const gap of this.gaps) {
      out.size *= clamp01((Math.hypot(out.x - gap.x, out.y - gap.y) - gap.radius) / 7);
    }
  }

  private armColour(index: number, travel: number): string {
    if (index % 20 === 0) return SPARKLE;
    const colours = this.colourFront > travel ? this.next : this.current;
    return index % 3 === 0 ? colours.accent : colours.main;
  }

  /** The arms stay outside a rounded frame, so logos, labels and captions have a quiet background. */
  private quietenArm(index: number, viewport: Viewport, progress: number, out: Dot): void {
    const { width, small } = viewport;
    const across = Math.abs(out.x - width / 2) / (width * (small ? 0.6 : 0.4));
    const down = Math.abs(out.y - (small ? 312 : 310)) / (small ? 200 : 186);
    const edge = Math.pow(Math.pow(across, 4) + Math.pow(down, 4), 0.25);
    out.size *= mix(1, 1.05 * clamp01((edge - 0.94) / 0.18), progress);
    if (progress > 0.5) {
      out.colour =
        index % 20 === 0 ? PALETTE.white : index % 3 === 0 ? PALETTE.blue : PALETTE.violet;
    }
  }

  private moveToStream(
    index: number,
    random: Random3,
    { time, viewport }: FrameState,
    progress: number,
    out: Dot,
  ): void {
    let x: number;
    let y: number;
    let colour: string;
    let size: number;
    if (index % 5 === 0) {
      const angle = random[0] * TAU;
      const distance = Math.sqrt(random[1]) * PULSE_RADIUS;
      x = this.pulseX + Math.cos(angle) * distance;
      y = this.pulseY + Math.sin(angle) * distance;
      colour = PALETTE.gold;
      size = 1.6;
    } else {
      const isRequest = index % 2 === 1;
      // The + 99 keeps the remainder positive for dots that travel left.
      const along = (random[0] + time * 0.05 * (isRequest ? 1 : -1) + 99) % 1;
      x = viewport.width * mix(FLOW_STOPS[0], FLOW_STOPS[2], along);
      y = FLOW_Y + (isRequest ? -LANE_OFFSET : LANE_OFFSET) + (random[1] - 0.5) * 6;
      colour = isRequest ? PALETTE.blue : PALETTE.green;
      size = 1.3;
    }
    out.x = mix(out.x, x, progress);
    out.y = mix(out.y, y, progress);
    out.size = mix(out.size, size, progress);
    if (progress > 0.5) out.colour = colour;

    // Streams stop short of the logos instead of running across them.
    const clearance = viewport.small ? 30 : 40;
    for (const stop of FLOW_STOPS) {
      const distance = Math.hypot(out.x - viewport.width * stop, out.y - FLOW_Y);
      out.size *= mix(1, clamp01((distance - clearance) / 8), this.flow);
    }
  }
}

function coloursOf(skill: number): DotColours {
  return { main: SKILLS[skill].colour, accent: SKILLS[skill].accent };
}
