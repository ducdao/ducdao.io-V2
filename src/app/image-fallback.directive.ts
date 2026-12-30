import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

@Directive({
  selector: 'img[appFallbackImg]',
  standalone: true
})
export class ImageFallbackDirective {
  readonly fallbackSrc = input<string | undefined>(undefined, { alias: 'appFallbackImg' });
  readonly hideSelector = input<string | undefined>(undefined, { alias: 'fallbackHideSelector' });

  private readonly elementRef = inject(ElementRef<HTMLImageElement>);
  private appliedFallback: string | null = null;

  @HostListener('error')
  onError(): void {
    const img = this.elementRef.nativeElement;
    const fallback = this.fallbackSrc();

    if (fallback && this.appliedFallback !== fallback && img.getAttribute('src') !== fallback) {
      this.appliedFallback = fallback;
      img.src = fallback;
      return;
    }

    const selector = this.hideSelector();
    const container = (selector ? img.closest(selector) : img.parentElement) as HTMLElement | null;
    if (container) {
      container.style.display = 'none';
    }
  }
}
