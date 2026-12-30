import { computed, Directive, inject, input } from '@angular/core';
import { Page } from '../scene/scene-types';
import { PortfolioStore } from '../state/portfolio-store';

/** Shows its page while it is the current one. Every other page stays in the DOM but cannot be reached. */
@Directive({
  selector: '[appPage]',
  host: {
    class: 'page',
    '[class.is-current]': 'isCurrent()',
    '[attr.inert]': "isCurrent() ? null : ''",
  },
})
export class PageFrame {
  readonly page = input.required<Page>({ alias: 'appPage' });

  private readonly store = inject(PortfolioStore);
  protected readonly isCurrent = computed(() => this.store.page() === this.page());
}
