import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PageNotFoundComponent } from './page-not-found.component';

describe('PageNotFoundComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageNotFoundComponent],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should render 404 heading, message, and Back to Home link', () => {
    const fixture = TestBed.createComponent(PageNotFoundComponent);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent?.trim()).toBe('404');
    expect(el.textContent).toContain("You're in the wrong neighborhood...");

    const homeBtn = el.querySelector('a.home-pill') as HTMLAnchorElement;
    expect(homeBtn).toBeTruthy();
    expect(homeBtn.textContent?.trim()).toBe('Back to Home');
  });
});
