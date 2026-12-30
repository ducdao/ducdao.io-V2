import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AppComponent } from './app.component';
import { appRoutes } from './app.routes';

describe('AppComponent', () => {
  beforeEach(async () => {
    localStorage.removeItem('ducdao-theme');
    localStorage.removeItem('ducdao-design-system');
    document.documentElement.classList.remove('light-theme', 'm2-theme');

    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter(appRoutes)]
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.removeItem('ducdao-theme');
    localStorage.removeItem('ducdao-design-system');
    document.documentElement.classList.remove('light-theme', 'm2-theme');
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should expose all six navigation links including external Photography tab', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const app = fixture.componentInstance;

    expect(app.navLinks.map((l) => l.pageName)).toEqual([
      'HOME',
      'CV',
      'PROJECTS',
      'PHOTOGRAPHY',
      'PERSONAL',
      'FAQ'
    ]);

    const navPills = fixture.nativeElement.querySelectorAll('nav a.nav-pill');
    expect(navPills.length).toBe(6);

    const photoLink = fixture.nativeElement.querySelector('nav a.nav-pill-external') as HTMLAnchorElement;
    expect(photoLink?.getAttribute('href')).toBe('https://ducdao.carrd.co');
    expect(photoLink?.getAttribute('target')).toBe('_blank');
    expect(photoLink?.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should render an accessible skip link targeting #main-content', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const skipLink = fixture.nativeElement.querySelector('a.skip-link') as HTMLAnchorElement;
    const main = fixture.nativeElement.querySelector('main#main-content');
    expect(skipLink?.getAttribute('href')).toBe('#main-content');
    expect(main).toBeTruthy();
  });

  it('should toggle the M3 Expressive FAB menu, update aria-expanded, and close on Escape', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const app = fixture.componentInstance;
    const fabBtn = fixture.nativeElement.querySelector('button.m3-fab-trigger') as HTMLButtonElement;

    expect(app.fabOpen()).toBe(false);
    expect(fabBtn.getAttribute('aria-expanded')).toBe('false');

    app.toggleFabMenu();
    fixture.detectChanges();
    expect(app.fabOpen()).toBe(true);
    expect(fabBtn.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('.fab-scrim')).toBeTruthy();

    app.onEscape();
    fixture.detectChanges();
    expect(app.fabOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.fab-scrim')).toBeNull();
  });

  it('should mark all external FAB menu links with target="_blank" and rel="noopener noreferrer"', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('a.m3-fab-menu-pill')
    ) as HTMLAnchorElement[];
    expect(links.length).toBe(5);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    }
  });

  it('should toggle light and dark color schemes and persist preference', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.isLightTheme()).toBe(false);
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);

    app.toggleTheme();
    expect(app.isLightTheme()).toBe(true);
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);
    expect(localStorage.getItem('ducdao-theme')).toBe('light');

    app.toggleTheme();
    expect(app.isLightTheme()).toBe(false);
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);
    expect(localStorage.getItem('ducdao-theme')).toBe('dark');
  });

  it('should restore saved light theme preference from localStorage on startup', () => {
    localStorage.setItem('ducdao-theme', 'light');
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.isLightTheme()).toBe(true);
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);
  });

  it('should toggle between Material 3 Expressive and Material 2 Classic themes and persist preference', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;

    expect(app.isM2Theme()).toBe(false);
    expect(document.documentElement.classList.contains('m2-theme')).toBe(false);

    app.toggleDesignSystem();
    expect(app.isM2Theme()).toBe(true);
    expect(document.documentElement.classList.contains('m2-theme')).toBe(true);
    expect(localStorage.getItem('ducdao-design-system')).toBe('m2');

    app.toggleDesignSystem();
    expect(app.isM2Theme()).toBe(false);
    expect(document.documentElement.classList.contains('m2-theme')).toBe(false);
    expect(localStorage.getItem('ducdao-design-system')).toBe('m3');
  });

  it('should restore saved Material 2 theme preference from localStorage on startup', () => {
    localStorage.setItem('ducdao-design-system', 'm2');
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance.isM2Theme()).toBe(true);
    expect(document.documentElement.classList.contains('m2-theme')).toBe(true);
  });
});
