import { Placement } from '../scene/scene-types';

/** Below this an element cannot be seen, so it is taken out of the way of the pointer as well. */
const VISIBLE_FROM = 0.03;

export function createPlacement(): Placement {
  return { x: 0, y: 0, scale: 1, rotation: 0, opacity: 0, zIndex: 0 };
}

/** Moves an element so its centre is at the placement. The size is in scene units, before scale. */
export function applyPlacement(
  element: HTMLElement,
  { x, y, scale, rotation, opacity, zIndex }: Placement,
  width: number,
  height: number,
): void {
  const { style } = element;
  if (opacity <= VISIBLE_FROM) {
    hideElement(element);
    return;
  }
  style.visibility = 'visible';
  style.opacity = `${opacity}`;
  style.zIndex = `${zIndex}`;
  style.transform = `translate(${x - width / 2}px, ${y - height / 2}px) rotate(${rotation}rad) scale(${scale})`;
}

export function hideElement({ style }: HTMLElement): void {
  if (style.visibility !== 'hidden') style.visibility = 'hidden';
}
