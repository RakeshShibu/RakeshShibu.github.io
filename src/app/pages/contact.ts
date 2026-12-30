import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChildren,
} from '@angular/core';
import { CONTACT_LINKS } from '../data/contact';
import { FrameState } from '../scene/scene-types';
import { SceneService } from '../scene/scene.service';
import { AnimatedHeading } from '../shared/animated-heading';
import { PortfolioStore } from '../state/portfolio-store';

/** The scene places the middle of the icon; half of its 32 units puts the link's top edge there. */
const HALF_ICON = 16;

/** Four links that circle the heading like planets. They wait while one of them is picked. */
@Component({
  selector: 'app-contact',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-animated-heading class="title page-content" text="Let's build something" [level]="2" />
    @for (link of links; track link.href) {
      <a
        #planet
        class="planet page-content"
        [href]="link.href"
        [attr.target]="link.external ? '_blank' : null"
        [attr.rel]="link.external ? 'noopener' : null"
        (pointerenter)="store.hoveredLink.set($index)"
        (focus)="store.hoveredLink.set($index)"
        (pointerleave)="store.hoveredLink.set(-1)"
        (blur)="store.hoveredLink.set(-1)"
      >
        @switch ($index) {
          @case (0) {
            <svg class="icon" viewBox="0 0 26 26" aria-hidden="true">
              <rect x="1" y="4" width="24" height="18" rx="3" fill="#ff7a59" />
              <path d="M3 7l10 8 10-8" fill="none" stroke="#0b0f2e" stroke-width="2" />
            </svg>
          }
          @case (1) {
            <svg class="icon" viewBox="0 0 26 26" aria-hidden="true">
              <rect x="6" y="1" width="14" height="24" rx="3" fill="#45e0b0" />
              <path d="M8 5h10v14H8z" fill="#0b0f2e" />
            </svg>
          }
          @case (2) {
            <img class="icon" src="logos/linkedin.svg" alt="" width="32" height="32" />
          }
          @case (3) {
            <img class="icon" src="logos/github-contact.svg" alt="" width="32" height="32" />
          }
        }
        <span>{{ link.label }}</span>
      </a>
    }
  `,
  styleUrl: './contact.css',
})
export class ContactPage {
  protected readonly store = inject(PortfolioStore);
  private readonly scene = inject(SceneService);
  private readonly planets = viewChildren<ElementRef<HTMLElement>>('planet');

  protected readonly links = CONTACT_LINKS;
  /** Measured once per resize: reading a width every frame would force a layout. */
  private halfWidths: readonly number[] = [];

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      destroyRef.onDestroy(this.scene.onFrame((frame) => this.draw(frame)));
      // Reports the first size, every resize, and the change when the fonts arrive.
      const observer = new ResizeObserver(() => this.measure());
      for (const planet of this.planets()) observer.observe(planet.nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  private measure(): void {
    const sizes = this.planets().map(({ nativeElement }) => ({
      width: nativeElement.offsetWidth,
      height: nativeElement.offsetHeight,
    }));
    this.halfWidths = sizes.map(({ width }) => width / 2);
    this.scene.setContactLabels(sizes);
  }

  private draw(frame: FrameState): void {
    if (frame.page !== 'contact') return;
    this.planets().forEach(({ nativeElement }, index) => {
      const { x, y } = this.scene.contactPosition(index);
      const left = x - (this.halfWidths[index] ?? 0);
      nativeElement.style.transform = `translate(${left}px, ${y - HALF_ICON}px)`;
    });
  }
}
