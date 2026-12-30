import { clamp01, mix, smooth } from '../math';

/** Where screen, service and database stand, as parts of the scene width. */
export const FLOW_STOPS = [0.18, 0.5, 0.82] as const;
/** Height of the three logos in the request flow. */
export const FLOW_Y = 184;

const [SCREEN, SERVICE, DATABASE] = FLOW_STOPS;

const travel = (from: number, to: number, progress: number): number =>
  mix(from, to, smooth(clamp01(progress)));

/** 0 to 4 for a time inside the flow: click, Python, PostgreSQL, answer, result. */
export function flowStepAt(flowTime: number): number {
  if (flowTime < 0.22) return 0;
  // Still Python's turn while the request travels on to the database.
  if (flowTime < 0.5) return 1;
  if (flowTime < 0.64) return 2;
  if (flowTime < 0.86) return 3;
  return 4;
}

/** Place of the travelling request, as a part of the scene width. It rests at each stop. */
export function flowPulseAt(flowTime: number): number {
  if (flowTime < 0.22) return travel(SCREEN, SERVICE, flowTime / 0.22);
  if (flowTime < 0.34) return SERVICE;
  if (flowTime < 0.5) return travel(SERVICE, DATABASE, (flowTime - 0.34) / 0.16);
  if (flowTime < 0.64) return DATABASE;
  if (flowTime < 0.86) return travel(DATABASE, SCREEN, (flowTime - 0.64) / 0.22);
  return SCREEN;
}
