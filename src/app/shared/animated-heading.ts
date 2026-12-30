import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

interface Letter {
  readonly character: string;
  /** Position in the whole text, so the letters rise one after another. */
  readonly order: number;
}

function splitIntoWords(text: string): Letter[][] {
  let order = 0;
  return text
    .split(' ')
    .map((word) => Array.from(word, (character) => ({ character, order: order++ })));
}

/** A heading whose letters rise in one by one. Screen readers get the plain text. */
@Component({
  selector: 'app-animated-heading',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'heading' },
  template: `
    @if (level() === 1) {
      <h1 [attr.aria-label]="text()"><ng-container [ngTemplateOutlet]="letters" /></h1>
    } @else {
      <h2 [attr.aria-label]="text()"><ng-container [ngTemplateOutlet]="letters" /></h2>
    }

    <ng-template #letters>
      <!-- Tracking the text itself makes new elements for a new text, which replays the animation. -->
      @for (current of [text()]; track current) {
        @for (word of words(); track $index) {
          <span class="word" aria-hidden="true">
            @for (letter of word; track letter.order) {
              <span class="letter" [style.--order]="letter.order">{{ letter.character }}</span>
            }
          </span>
          {{ ' ' }}
        }
      }
    </ng-template>
  `,
  styles: `
    :host {
      display: block;
    }

    h1,
    h2 {
      font: inherit;
      letter-spacing: inherit;
    }

    /* A page can set --heading-word-display to block to put every word on its own line. */
    .word {
      display: var(--heading-word-display, inline-block);
      white-space: nowrap;
    }

    .letter {
      display: inline-block;
    }

    :host-context(.is-current) .letter {
      animation: rise 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.1) both;
      animation-delay: calc(0.3s + var(--order) * 26ms);
    }

    @keyframes rise {
      from {
        opacity: 0;
        transform: translateY(0.7em) rotate(9deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      :host-context(.is-current) .letter {
        animation: none;
      }
    }
  `,
})
export class AnimatedHeading {
  readonly text = input.required<string>();
  readonly level = input<1 | 2>(2);

  protected readonly words = computed(() => splitIntoWords(this.text()));
}
