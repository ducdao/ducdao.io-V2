import { TestBed } from '@angular/core/testing';
import { Subject, of, throwError } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  const mockCard: Cards = {
    title: 'Duc Dao',
    subtitle: 'Software Engineer',
    content: '<p>Greetings, friend!</p>',
    imgSrc: 'assets/images/ducdao.webp',
    imgAlt: 'Duc portrait',
    tooltip: 'Taken in California',
    buttons: [
      { text: 'GITHUB', link: 'https://github.com/ducdao', color: '#913399' },
      { text: 'YOUTUBE', link: 'https://youtube.com', color: 'red' }
    ]
  };

  it('should show loading indicator until Firebase emits, then render hero, card, and buttons', async () => {
    const subject = new Subject<Cards[]>();

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{ provide: CardsService, useValue: { getCards: () => subject.asObservable() } }]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-loading-indicator')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Hello!');
    expect(fixture.nativeElement.textContent).toContain("The name's Duc.");

    subject.next([mockCard]);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.nativeElement.querySelector('app-loading-indicator')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Duc Dao');
    expect(fixture.nativeElement.textContent).toContain('Software Engineer');

    const buttons = fixture.nativeElement.querySelectorAll('a.m3-action-btn');
    expect(buttons.length).toBe(2);
    expect(buttons[0].getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('should render full bio without Read more clamp and toggle photo caption cleanly', async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [{ provide: CardsService, useValue: { getCards: () => of([mockCard]) } }]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const cmp = fixture.componentInstance;

    expect(fixture.nativeElement.querySelector('.bio-toggle-btn')).toBeNull();
    expect(fixture.nativeElement.querySelector('.bio-clamped')).toBeNull();
    expect(fixture.nativeElement.querySelector('.bio-text')?.textContent).toContain('Greetings, friend!');

    expect(cmp.captionOpen()).toBe(false);
    expect(fixture.nativeElement.querySelector('.home-caption-chip')).toBeNull();
    cmp.toggleCaption();
    fixture.detectChanges();
    expect(cmp.captionOpen()).toBe(true);
    expect(fixture.nativeElement.querySelector('.home-caption-chip')?.textContent).toContain(
      'Taken in California'
    );
  });

  it('should stop loading gracefully if CardsService errors', async () => {
    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        { provide: CardsService, useValue: { getCards: () => throwError(() => new Error('Offline')) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.cards()).toBeUndefined();
  });
});
