import { PortfolioStore } from '../state/portfolio-store';

const DIRECTION_OF_KEY: Readonly<Record<string, 1 | -1 | undefined>> = {
  ArrowDown: 1,
  ArrowRight: 1,
  PageDown: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
  PageUp: -1,
};

const TEXT_FIELDS = 'input, textarea, select, [contenteditable]';

/** Arrows and Page Up or Down move one step; Escape leaves a project. */
export function navigateByKey(event: KeyboardEvent, store: PortfolioStore): void {
  // Leave browser shortcuts such as Alt and Left alone, and never steal keys from someone typing.
  if (event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target)) return;

  if (event.key === 'Escape' && store.page() === 'details') {
    store.closeProject();
    return;
  }
  const direction = DIRECTION_OF_KEY[event.key];
  if (!direction) return;
  event.preventDefault();
  store.step(direction);
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(TEXT_FIELDS) !== null;
}
