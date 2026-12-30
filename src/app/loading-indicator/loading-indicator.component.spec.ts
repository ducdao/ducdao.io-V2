import { TestBed } from '@angular/core/testing';
import { LoadingIndicatorComponent } from './loading-indicator.component';

describe('LoadingIndicatorComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingIndicatorComponent]
    }).compileComponents();
  });

  it('should render accessible status region with default label', () => {
    const fixture = TestBed.createComponent(LoadingIndicatorComponent);
    fixture.detectChanges();

    const status = fixture.nativeElement.querySelector('[role="status"]');
    expect(status).toBeTruthy();
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(fixture.nativeElement.textContent).toContain('Loading...');
  });

  it('should display a custom label input', () => {
    const fixture = TestBed.createComponent(LoadingIndicatorComponent);
    fixture.componentInstance.label = 'Loading projects...';
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Loading projects...');
  });
});
