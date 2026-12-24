import { BreakpointObserver } from '@angular/cdk/layout';
import {
  ChangeDetectorRef,
  DestroyRef,
  Directive,
  TemplateRef,
  ViewContainerRef,
  inject
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';
const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

@Directive({
  selector: '[isDesktop]',
  standalone: true
})
export class IsDesktopDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private hasView = false;

  constructor() {
    this.breakpointObserver
      .observe(DESKTOP_MEDIA_QUERY)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result.matches && !this.hasView) {
          this.viewContainer.createEmbeddedView(this.templateRef);
          this.hasView = true;
          this.cdr.markForCheck();
        } else if (!result.matches && this.hasView) {
          this.viewContainer.clear();
          this.hasView = false;
          this.cdr.markForCheck();
        }
      });
  }
}

@Directive({
  selector: '[isMobile]',
  standalone: true
})
export class IsMobileDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);
  private hasView = false;

  constructor() {
    this.breakpointObserver
      .observe(MOBILE_MEDIA_QUERY)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result.matches && !this.hasView) {
          this.viewContainer.createEmbeddedView(this.templateRef);
          this.hasView = true;
          this.cdr.markForCheck();
        } else if (!result.matches && this.hasView) {
          this.viewContainer.clear();
          this.hasView = false;
          this.cdr.markForCheck();
        }
      });
  }
}
