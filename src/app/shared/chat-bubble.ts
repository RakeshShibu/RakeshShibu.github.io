import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { CONTACT_LINKS } from '../data/contact';
import { Glass } from '../scene/glass-light';
import { SceneService } from '../scene/scene.service';
import { PortfolioStore } from '../state/portfolio-store';

/** "Let's talk" in the corner of every page. It opens a small chat with the four ways to get in touch. */
@Component({
  selector: 'app-chat-bubble',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.away]': 'isAway()',
    '[class.on-details]': "store.page() === 'details'",
    '[attr.inert]': "isAway() ? '' : null",
    '(document:pointerdown)': 'closeFromOutside($event.target)',
    '(focusout)': 'closeFromOutside($event.relatedTarget)',
    '(keydown.escape)': 'closeByKey($event)',
  },
  template: `
    @if (isOpen()) {
      <div #panel class="panel glass" role="dialog" aria-label="Contact Rakesh" tabindex="-1">
        <button class="close" type="button" aria-label="Close" (click)="close()">
          <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" /></svg>
        </button>
        <p>How would you like to reach me?</p>
        <div class="answers">
          @for (link of links; track link.href) {
            <a
              [href]="link.href"
              [attr.target]="link.external ? '_blank' : null"
              [attr.rel]="link.external ? 'noopener' : null"
              >{{ link.answer }}</a
            >
          }
        </div>
      </div>
    }
    <button
      #bubble
      class="bubble glass"
      type="button"
      [attr.aria-expanded]="isOpen()"
      (click)="isOpen.set(!isOpen())"
    >
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="label">Let's talk</span>
    </button>
  `,
  styleUrl: './chat-bubble.css',
})
export class ChatBubble {
  protected readonly store = inject(PortfolioStore);
  private readonly scene = inject(SceneService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly bubble = viewChild.required<ElementRef<HTMLElement>>('bubble');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  protected readonly links = CONTACT_LINKS;
  /** The Contact page already shows the same links. */
  protected readonly isAway = computed(() => this.store.page() === 'contact');
  /** Moving to another page closes the chat. */
  protected readonly isOpen = linkedSignal({ source: this.store.page, computation: () => false });

  constructor() {
    // Lets the keyboard and screen readers continue inside the chat.
    effect(() => this.panel()?.nativeElement.focus({ preventScroll: true }));

    // The glass changes when it opens or closes, on another page and in another window size.
    afterRenderEffect(() => {
      const viewport = this.scene.viewport();
      const glass = this.isAway() ? [] : [this.bubble(), this.panel()];
      this.scene.setGlass(
        viewport
          ? glass.flatMap((part) =>
              part ? [this.measure(part.nativeElement, viewport.offsetY)] : [],
            )
          : [],
      );
    });
  }

  /** Offsets are in scene units, because the scaling of the stage does not change them. */
  private measure(part: HTMLElement, offsetY: number): Glass {
    return {
      x: this.host.offsetLeft + part.offsetLeft,
      y: this.host.offsetTop + part.offsetTop - offsetY,
      width: part.offsetWidth,
      height: part.offsetHeight,
      radius: Math.min(parseFloat(getComputedStyle(part).borderRadius) || 0, part.offsetHeight / 2),
    };
  }

  protected close(): void {
    this.isOpen.set(false);
    this.bubble().nativeElement.focus({ preventScroll: true });
  }

  /** `target` is null when the focus leaves for nowhere, for example when the window loses it. */
  protected closeFromOutside(target: EventTarget | null): void {
    if (target instanceof Node && !this.host.contains(target)) this.isOpen.set(false);
  }

  /** Stops here, because Escape would also leave the open project. */
  protected closeByKey(event: Event): void {
    if (!this.isOpen()) return;
    event.stopPropagation();
    this.close();
  }
}
