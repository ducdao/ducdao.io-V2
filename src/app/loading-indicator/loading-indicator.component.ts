import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-indicator',
  standalone: true,
  template: `
    <div class="m3-loader-wrap" role="status" aria-live="polite">
      <div class="m3-loader-container">
        <div class="m3-morph-shape" aria-hidden="true"></div>
      </div>
      <span class="m3-loader-label">{{ label }}</span>
    </div>
  `,
  styles: [`
    .m3-loader-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 14px;
      padding: 48px 16px;
    }

    .m3-loader-container {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background-color: var(--mat-sys-primary-container);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: var(--mat-sys-level2);
    }

    .m3-morph-shape {
      width: 34px;
      height: 34px;
      background-color: var(--mat-sys-on-primary-container);
      -webkit-mask-image: var(--m3-cookie-mask);
      mask-image: var(--m3-cookie-mask);
      -webkit-mask-size: 100% 100%;
      mask-size: 100% 100%;
      -webkit-mask-repeat: no-repeat;
      mask-repeat: no-repeat;
      will-change: transform;
      animation: m3-expressive-morph 2.2s cubic-bezier(0.38, 1.21, 0.22, 1) infinite;
    }

    .m3-loader-label {
      font-size: 0.9rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: #fff;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
    }

    @keyframes m3-expressive-morph {
      0% {
        transform: rotate(0deg) scale(0.88);
      }
      25% {
        transform: rotate(90deg) scale(1.08);
      }
      50% {
        transform: rotate(180deg) scale(0.92);
      }
      75% {
        transform: rotate(270deg) scale(1.08);
      }
      100% {
        transform: rotate(360deg) scale(0.88);
      }
    }
  `]
})
export class LoadingIndicatorComponent {
  @Input() label = 'Loading...';
}
