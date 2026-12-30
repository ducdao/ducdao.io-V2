import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ImageFallbackDirective } from './image-fallback.directive';

@Component({
  standalone: true,
  imports: [ImageFallbackDirective],
  template: `
    <div class="outer-col">
      <div class="frame">
        <img
          [src]="primary"
          [appFallbackImg]="backup"
          [fallbackHideSelector]="hideSelector"
          alt="Test image">
      </div>
    </div>
  `
})
class TestHostComponent {
  primary = 'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/da.jpg?alt=media&token=1';
  backup: string | undefined = 'assets/images/da.webp';
  hideSelector: string | undefined = undefined;
}

describe('ImageFallbackDirective', () => {
  it('should keep the primary Firebase Storage src when no error occurs', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('src')).toContain('firebasestorage.googleapis.com');
  });

  it('should switch to the local WebP backup on primary image error', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    const frame = fixture.nativeElement.querySelector('.frame') as HTMLElement;

    img.dispatchEvent(new Event('error'));

    expect(img.getAttribute('src')).toBe('assets/images/da.webp');
    expect(frame.style.display).not.toBe('none');
  });

  it('should hide the parent frame if both primary and backup fail to load', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    const frame = fixture.nativeElement.querySelector('.frame') as HTMLElement;

    img.dispatchEvent(new Event('error'));
    expect(img.getAttribute('src')).toBe('assets/images/da.webp');

    img.dispatchEvent(new Event('error'));
    expect(frame.style.display).toBe('none');
  });

  it('should hide the custom fallbackHideSelector ancestor when no backup succeeds', () => {
    TestBed.configureTestingModule({ imports: [TestHostComponent] });
    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.componentInstance.backup = undefined;
    fixture.componentInstance.hideSelector = '.outer-col';
    fixture.detectChanges();

    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    const outer = fixture.nativeElement.querySelector('.outer-col') as HTMLElement;

    img.dispatchEvent(new Event('error'));
    expect(outer.style.display).toBe('none');
  });
});
