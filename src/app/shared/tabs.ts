import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Page } from '../scene/scene-types';
import { PortfolioStore } from '../state/portfolio-store';

interface Tab {
  readonly page: Exclude<Page, 'details'>;
  readonly label: string;
  readonly address: string;
}

const TABS: readonly Tab[] = [
  { page: 'home', label: 'Home', address: '/' },
  { page: 'experience', label: 'Experience', address: '/experience' },
  { page: 'projects', label: 'Projects', address: '/projects' },
  { page: 'skills', label: 'Skills', address: '/skills' },
  { page: 'contact', label: 'Contact', address: '/contact' },
];

/** The page links, with a gold star that slides to the current one. */
@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Pages">
      @for (tab of tabs; track tab.page) {
        <a
          [href]="tab.address"
          [attr.aria-current]="$index === currentIndex() ? 'page' : null"
          (click)="open($event, tab)"
          >{{ tab.label }}</a
        >
      }
      <span class="star" [style.--tab]="currentIndex()"></span>
    </nav>
  `,
  styles: `
    nav {
      position: absolute;
      z-index: 30;
      top: 6px;
      left: 0;
      right: 0;
      display: flex;
      width: min(100%, 640px);
      margin: auto;
    }

    a {
      flex: 1 1 0;
      min-width: 0;
      padding: 6px 0 18px;
      border-radius: 12px;
      color: var(--color-muted);
      font-size: 14px;
      line-height: 18px;
      text-align: center;
      transition: color 0.3s;
    }

    a:hover,
    a[aria-current] {
      color: var(--color-ink);
    }

    a[aria-current] {
      font-weight: 700;
    }

    a:focus-visible {
      outline-offset: -3px;
    }

    /* As wide as one tab, so moving by its own width moves it one tab along. */
    .star {
      position: absolute;
      top: 22px;
      left: 0;
      width: 20%;
      height: 20px;
      pointer-events: none;
      transform: translateX(calc(var(--tab) * 100%));
      transition: transform 0.65s cubic-bezier(0.3, 0.9, 0.3, 1);
    }

    .star::before,
    .star::after {
      position: absolute;
      top: 50%;
      left: 50%;
      content: '';
    }

    .star::before {
      width: 52px;
      height: 52px;
      margin: -26px;
      background: radial-gradient(closest-side, #ffc06266, #ffc06200);
    }

    .star::after {
      width: 15px;
      height: 15px;
      margin: -7.5px;
      background: var(--color-gold);
      clip-path: polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
    }

    @media (max-width: 560px) {
      a {
        font-size: 13px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .star {
        transition: none;
      }
    }
  `,
})
export class Tabs {
  protected readonly tabs = TABS;

  private readonly store = inject(PortfolioStore);

  /** A project's details belong to the Projects tab. */
  protected readonly currentIndex = computed(() => {
    const page = this.store.page();
    return TABS.findIndex((tab) => tab.page === (page === 'details' ? 'projects' : page));
  });

  /** Clicks that ask for a new tab or window are left to the browser. */
  protected open(event: MouseEvent, tab: Tab): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.store.openTab(tab.page);
  }
}
