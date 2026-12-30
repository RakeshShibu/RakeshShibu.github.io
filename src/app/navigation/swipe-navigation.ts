import { Page } from '../scene/scene-types';
import { PortfolioStore } from '../state/portfolio-store';

/** Shorter moves are taps or slips: the list goes back to where it was. */
const SWIPE_DISTANCE = 40;
/** How far a finger moves to pass one item. */
const PROJECT_DISTANCE = 130;
const SKILL_DISTANCE = 80;

interface Swipe {
  readonly page: Page;
  readonly startX: number;
  readonly startY: number;
  readonly startPosition: number;
  /** Positive when the finger moves up or left, which means forward. */
  distance: number;
}

/** Turns one-finger swipes, in any direction, into moves along a list or from page to page. */
export class SwipeNavigation {
  private swipe: Swipe | null = null;

  constructor(private readonly store: PortfolioStore) {}

  start(event: TouchEvent): void {
    // A second finger means the visitor is zooming.
    if (event.touches.length > 1) {
      this.cancel();
      return;
    }
    const { clientX, clientY } = event.touches[0];
    this.swipe = {
      page: this.store.page(),
      startX: clientX,
      startY: clientY,
      startPosition: this.store.target,
      distance: 0,
    };
  }

  move(event: TouchEvent): void {
    const swipe = this.currentSwipe();
    if (!swipe || event.touches.length > 1) return;

    const { clientX, clientY } = event.touches[0];
    const up = swipe.startY - clientY;
    const left = swipe.startX - clientX;
    swipe.distance = Math.abs(up) > Math.abs(left) ? up : left;

    const itemDistance = swipe.page === 'projects' ? PROJECT_DISTANCE : SKILL_DISTANCE;
    this.store.moveTo(swipe.startPosition + swipe.distance / itemDistance);
  }

  end(): void {
    const swipe = this.currentSwipe();
    this.swipe = null;
    if (!swipe) return;

    const direction = swipe.distance > 0 ? 1 : -1;
    const startStop = Math.round(swipe.startPosition);
    if (Math.abs(swipe.distance) < SWIPE_DISTANCE) this.store.moveTo(startStop);
    else if (swipe.page === 'details') this.store.step(direction);
    else if (this.startedAtEnd(swipe, direction)) this.store.openNeighbour(direction);
    else this.settle(startStop + direction, direction);
  }

  /** Rests on the nearest item, so an interrupted swipe never stops between two. */
  cancel(): void {
    const swipe = this.currentSwipe();
    this.swipe = null;
    if (swipe) this.store.moveTo(Math.round(this.store.target));
  }

  /** Null when there is no swipe, or when the page changed under the finger. */
  private currentSwipe(): Swipe | null {
    return this.swipe?.page === this.store.page() ? this.swipe : null;
  }

  private startedAtEnd(swipe: Swipe, direction: 1 | -1): boolean {
    return direction > 0 ? swipe.startPosition >= this.store.lastStop : swipe.startPosition <= 0;
  }

  /** A swipe always moves at least one item, however short it was. */
  private settle(nearestStop: number, direction: 1 | -1): void {
    const reached = Math.round(this.store.target);
    this.store.moveTo(
      direction > 0 ? Math.max(reached, nearestStop) : Math.min(reached, nearestStop),
    );
  }
}
