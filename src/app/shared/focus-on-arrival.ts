import { effect, inject } from '@angular/core';
import { Page } from '../scene/scene-types';
import { PortfolioStore } from '../state/portfolio-store';

const TRY_EVERY = 50;

/**
 * Moves the keyboard focus to `target` when `to` opens after a page that `from` accepts.
 * A page fades in and cannot take the focus while it is hidden, which lasts longer on a slow
 * computer. So this tries until it works, unless the visitor has moved on. Call it in a constructor.
 */
export function focusOnArrival(
  to: Page,
  from: (previous: Page) => boolean,
  target: () => HTMLElement,
): void {
  const store = inject(PortfolioStore);
  let previous: Page | undefined;

  effect((onCleanup) => {
    const page = store.page();
    const arrived = page === to && previous !== undefined && previous !== to && from(previous);
    previous = page;
    if (!arrived) return;

    const focusedBefore = document.activeElement;
    const timer = setInterval(() => {
      const focused = document.activeElement;
      const movedOn = focused && focused !== document.body && focused !== focusedBefore;
      if (!movedOn) target().focus({ preventScroll: true });
      if (movedOn || document.activeElement === target()) clearInterval(timer);
    }, TRY_EVERY);
    onCleanup(() => clearInterval(timer));
  });
}
