import { Location } from '@angular/common';
import { DestroyRef, Injectable, effect, inject, signal, untracked } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { PortfolioStore } from '../state/portfolio-store';
import { addressOf, destinationAt, pathOf } from './addresses';

/** Marks the navigations that start in the store, so they are not sent back to it. */
const FROM_STORE = 'from-store';

/**
 * Keeps the address bar and the store in step, both ways.
 *
 * Every page stays in the DOM so the dots can fly from one to the next. The routes therefore
 * have no components and there is no router outlet: the router only looks after the address,
 * the history and the title, and the store decides which page is shown.
 */
@Injectable({ providedIn: 'root' })
export class AddressSync {
  private readonly store = inject(PortfolioStore);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  /** The first navigation only confirms the address the visitor arrived at. */
  private readonly routerReady = signal(false);

  constructor() {
    // Read the address before the first render, so no visitor sees the homepage flash by.
    this.showAddress(this.location.path());

    const subscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) this.onNavigationEnd(event.urlAfterRedirects);
    });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());

    effect(() => {
      const address = addressOf(this.store.page(), this.store.projectIndex());
      if (this.routerReady()) untracked(() => this.writeAddress(address));
    });
  }

  private onNavigationEnd(url: string): void {
    const fromStore = this.router.currentNavigation()?.extras.info === FROM_STORE;
    if (this.routerReady() && !fromStore) this.showAddress(url);
    this.routerReady.set(true);
  }

  private showAddress(url: string): void {
    const { page, projectIndex } = destinationAt(url);
    if (addressOf(page, projectIndex) === this.storeAddress()) return;
    this.store.openAddress(page, projectIndex);
  }

  private writeAddress(address: string): void {
    const current = pathOf(this.router.url);
    if (address === current) return;
    // Moving between projects keeps one history entry, so Back always leads to the wheel.
    const betweenProjects = isProjectAddress(current) && isProjectAddress(address);
    void this.router.navigateByUrl(address, { replaceUrl: betweenProjects, info: FROM_STORE });
  }

  private storeAddress(): string {
    return addressOf(this.store.page(), this.store.projectIndex());
  }
}

function isProjectAddress(path: string): boolean {
  return path.startsWith('/projects/');
}
