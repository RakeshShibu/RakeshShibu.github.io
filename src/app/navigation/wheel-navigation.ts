import { PortfolioStore } from '../state/portfolio-store';

/** A freshly opened page ignores the wheel, so one long scroll cannot run through several pages. */
const PAGE_LOCK_MS = 800;
/** After a list comes to rest, scrolling on does not leave the page straight away. */
const HOLD_AFTER_SETTLE_MS = 300;

const LINE_HEIGHT = 33;
const PAGE_HEIGHT = 600;

/** Scroll distance that opens the next page or project. */
const PAGE_DISTANCE = 140;
const DETAILS_DISTANCE = 90;

/** How each list follows the wheel. */
const LIST_FEEL = {
  projects: { distancePerItem: 200, largestMove: 0.5, settleMs: 220 },
  skills: { distancePerItem: 75, largestMove: Infinity, settleMs: 200 },
};

/** Turns wheel and trackpad scrolling into moves along a list, or from page to page. */
export class WheelNavigation {
  private pageOpenedAt = 0;
  private distance = 0;
  private holdUntil = 0;
  private settleTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly store: PortfolioStore) {}

  handle(event: WheelEvent): void {
    // Browsers report a trackpad pinch as ctrl and wheel: leave zooming alone.
    if (event.ctrlKey) return;
    event.preventDefault();

    const now = performance.now();
    this.forgetPreviousPage();
    const delta = pixelsOf(event);
    if (delta === 0 || now < this.store.openedAt + PAGE_LOCK_MS) return;

    if (this.canScrollList(delta)) this.scrollList(delta);
    else if (this.settleTimer === undefined && now >= this.holdUntil) this.scrollPage(delta);
  }

  stop(): void {
    clearTimeout(this.settleTimer);
    this.settleTimer = undefined;
  }

  /** Half a scroll on one page must not count on the next one. */
  private forgetPreviousPage(): void {
    if (this.pageOpenedAt === this.store.openedAt) return;
    this.pageOpenedAt = this.store.openedAt;
    this.distance = 0;
    this.stop();
  }

  private canScrollList(delta: number): boolean {
    const { target, lastStop } = this.store;
    return delta > 0 ? target < lastStop : target > 0;
  }

  private scrollList(delta: number): void {
    const { distancePerItem, largestMove, settleMs } =
      this.store.page() === 'projects' ? LIST_FEEL.projects : LIST_FEEL.skills;
    const move = Math.max(-largestMove, Math.min(largestMove, delta / distancePerItem));
    this.store.moveTo(this.store.target + move);
    this.distance = 0;

    this.stop();
    const openedAt = this.store.openedAt;
    this.settleTimer = setTimeout(() => {
      this.settleTimer = undefined;
      if (openedAt !== this.store.openedAt) return;
      this.store.settle(directionOf(delta));
      this.holdUntil = performance.now() + HOLD_AFTER_SETTLE_MS;
    }, settleMs);
  }

  private scrollPage(delta: number): void {
    const turnedAround = Math.sign(this.distance) !== Math.sign(delta);
    this.distance = turnedAround ? delta : this.distance + delta;

    const onDetails = this.store.page() === 'details';
    if (Math.abs(this.distance) <= (onDetails ? DETAILS_DISTANCE : PAGE_DISTANCE)) return;
    this.distance = 0;
    if (onDetails) this.store.step(directionOf(delta));
    else this.store.openNeighbour(directionOf(delta));
  }
}

/** Some browsers report lines or whole pages instead of pixels. */
function pixelsOf(event: WheelEvent): number {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * LINE_HEIGHT;
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * PAGE_HEIGHT;
  return event.deltaY;
}

function directionOf(delta: number): 1 | -1 {
  return delta > 0 ? 1 : -1;
}
