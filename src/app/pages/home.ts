import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AnimatedHeading } from '../shared/animated-heading';

@Component({
  selector: 'app-home',
  imports: [AnimatedHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="introduction page-content">
      <app-animated-heading text="Rakesh Shibu" [level]="1" />
      <p class="role-line">Full stack developer</p>
      <p>
        <span class="line">I build the whole app, from the screen </span>
        <span class="line">you touch to the data behind it.</span>
      </p>
    </div>
  `,
  styles: `
    /* Centred on the clear oval in the middle of the galaxy eye. */
    .introduction {
      top: 288px;
      left: 0;
      right: 0;
      width: max-content;
      margin: auto;
      font-size: 17px;
      text-align: center;
      transform: translateY(-50%) scale(var(--text-scale, 1));
    }

    app-animated-heading {
      font-size: 46px;
    }

    .role-line {
      margin: 8px 0 10px;
      font-size: 20px;
    }

    .line {
      display: block;
      white-space: nowrap;
    }

    @media (max-width: 560px) {
      .introduction {
        top: 336px;
        font-size: 16px;
      }

      app-animated-heading {
        --heading-word-display: block;
        font-size: 42px;
      }
    }
  `,
})
export class HomePage {}
