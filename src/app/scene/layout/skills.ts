import { REQUEST_FLOW } from '../../data/request-flow';
import { SKILLS } from '../../data/skills';
import { clamp01, mix, smooth } from '../math';
import { FrameState, Placement } from '../scene-types';
import { FLOW_STOPS, FLOW_Y, flowStepAt } from './skill-flow';
import { measureSkillRing, SkillRing } from './skill-ring';

export { flowStepAt } from './skill-flow';

/** Room the spiral keeps free round a logo that waits on the ring. */
export interface LogoGap {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

const LAST_SKILL = SKILLS.length - 1;
const LOGO_RADIUS = 75;
/** Seconds the dots need to form a page; the logos appear in the second half of it. */
const PAGE_ENTER_SECONDS = 1.2;
const CURRENT_LOGO_SCALE = 0.7;
const TOP_ZINDEX = 24;
/** The step at which the request is at the screen, the service or the database. */
const FLOW_STEPS_OF_STOP: readonly (readonly number[])[] = [[0, 4], [1, 3], [2]];

/** 0 (skills) to 1 (request flow). */
export function flowAmount(frame: FrameState): number {
  return smooth(clamp01((frame.skillPosition - LAST_SKILL - 0.15) / 0.8));
}

/** The centre of skill logo `index`. Logo size is 150 by 150 units before scale. Includes the three logos of the request flow. */
export function placeSkillLogo(index: number, frame: FrameState, out: Placement): void {
  poseLogo(index, frame, measureSkillRing(frame.viewport), out);
  out.opacity *= pageEnterOpacity(frame);
}

/** Opacity of the name and description: hidden halfway between two skills, and while the request flow forms. */
export function skillTextOpacity(frame: FrameState): number {
  // Other pages: the whole section fades out, so its text keeps its opacity.
  if (frame.page !== 'skills') return 1;
  const flow = flowAmount(frame);
  if (flow > 0 && flow < 1) return clamp01(Math.abs(flow * 2 - 1) * 2.5 - 0.3);
  if (frame.skillPosition > LAST_SKILL) return 1;
  const distance = Math.abs(frame.skillPosition - Math.round(frame.skillPosition));
  return clamp01((0.5 - distance) * 3.4);
}

/** Gaps for the logos still waiting on the ring. None once the request flow starts to form. */
export function waitingLogoGaps(frame: FrameState): readonly LogoGap[] {
  if (flowAmount(frame) > 0) return [];
  const ring = measureSkillRing(frame.viewport);
  const pose: Placement = { x: 0, y: 0, scale: 0, rotation: 0, opacity: 0, zIndex: 0 };
  const gaps: LogoGap[] = [];
  for (let index = 0; index < SKILLS.length; index++) {
    if (index <= frame.skillPosition + 0.4) continue;
    poseLogo(index, frame, ring, pose);
    if (pose.opacity <= 0.03) continue;
    gaps.push({ x: pose.x, y: pose.y, radius: LOGO_RADIUS * pose.scale * pose.opacity });
  }
  return gaps;
}

function pageEnterOpacity({ page, age, reducedMotion }: FrameState): number {
  if (page !== 'skills') return 0;
  const progress = reducedMotion ? 1 : Math.min(1, age / PAGE_ENTER_SECONDS);
  return clamp01(progress * 2 - 0.5);
}

function poseLogo(index: number, frame: FrameState, ring: SkillRing, out: Placement): void {
  const distance = index - frame.skillPosition;
  if (distance >= 0) poseWaitingLogo(distance, frame, ring, out);
  else posePassedLogo(distance, frame, ring, out);
  out.rotation = 0;
  out.zIndex = TOP_ZINDEX - Math.round(Math.max(0, distance));

  const flow = flowAmount(frame);
  if (flow === 0) return;
  const stop = REQUEST_FLOW.skillIndexes.findIndex((skill) => skill === index);
  if (stop < 0) out.opacity *= clamp01(1 - flow * 2);
  else poseFlowLogo(stop, flow, frame, out);
}

/** Angle along the ring. The current logo is at the top, the next ones follow clockwise. */
const ringAngle = (distance: number): number => distance * 1.9 - Math.PI / 2 + 0.25;

function poseWaitingLogo(
  distance: number,
  { viewport }: FrameState,
  ring: SkillRing,
  out: Placement,
): void {
  const angle = ringAngle(distance);
  const reach = Math.pow(distance, 0.7);
  // Keeps small logos from leaving a narrow screen.
  const limit = viewport.width / 2 - 26;
  const offset = Math.cos(angle) * reach * ring.radiusX * 1.2;
  out.x = ring.centreX + Math.max(-limit, Math.min(limit, offset));
  out.y =
    mix(ring.logoY, ring.centreY, Math.min(1, distance)) +
    Math.sin(angle) * Math.min(reach, 1.62) * ring.radiusY;
  out.scale = CURRENT_LOGO_SCALE * Math.exp(-distance * 0.72);
  out.opacity = clamp01(3 - distance);
}

/** A logo that had its turn grows and flies out past the visitor. `distance` is negative. */
function posePassedLogo(
  distance: number,
  { viewport }: FrameState,
  ring: SkillRing,
  out: Placement,
): void {
  const angle = ringAngle(distance);
  out.x = ring.centreX - Math.cos(angle) * distance * viewport.width * 0.62;
  out.y = ring.logoY - Math.sin(angle) * distance * 150;
  out.scale = CURRENT_LOGO_SCALE - distance * 0.88;
  out.opacity = clamp01(1 + distance * 1.5);
}

function poseFlowLogo(stop: number, flow: number, frame: FrameState, out: Placement): void {
  const { width, small } = frame.viewport;
  // The logo that holds the request is a little larger.
  const active = flow > 0.95 && FLOW_STEPS_OF_STOP[stop].includes(flowStepAt(frame.flowTime));
  const size = (small ? 0.368 : 0.48) + (active ? 0.072 : 0);
  out.x = width * FLOW_STOPS[stop];
  out.y = FLOW_Y;
  out.scale = mix(0.12, size, flow);
  out.opacity = clamp01(flow * 2.5 - 1);
}
