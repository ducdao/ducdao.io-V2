import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { TestBed } from '@angular/core/testing';
import { BehaviorSubject } from 'rxjs';

import { Cards } from '../cards';
import { WaterfallGridComponent } from './waterfall-grid.component';

describe('WaterfallGridComponent', () => {
  const sampleCards: Cards[] = [
    {
      title: 'Card 1 (Long)',
      subtitle: 'First',
      content: '<p>' + 'A'.repeat(600) + '</p>',
      imgSrc: 'https://example.com/1.jpg',
      imgAlt: '1',
      order: 5
    },
    {
      title: 'Card 2 (Short)',
      subtitle: 'Second',
      content: '<p>Short</p>',
      imgSrc: '',
      imgAlt: '',
      order: 4
    },
    {
      title: 'Card 3 (Medium)',
      subtitle: 'Third',
      content: '<p>' + 'B'.repeat(200) + '</p>',
      imgSrc: 'https://example.com/3.jpg',
      imgAlt: '3',
      order: 3
    },
    {
      title: 'Card 4',
      subtitle: 'Fourth',
      content: '<p>Fourth card</p>',
      imgSrc: '',
      imgAlt: '',
      order: 2
    },
    {
      title: 'Card 5',
      subtitle: 'Fifth',
      content: '<p>Fifth card</p>',
      imgSrc: '',
      imgAlt: '',
      order: 1
    }
  ];

  it('should distribute top row left-to-right and balance subsequent cards into the shortest column', () => {
    const cols = WaterfallGridComponent.distributeCards(sampleCards, 3);

    expect(cols.length).toBe(3);
    // Top row is strictly left-to-right: Card 1, Card 2, Card 3
    expect(cols[0][0].card.title).toBe('Card 1 (Long)');
    expect(cols[1][0].card.title).toBe('Card 2 (Short)');
    expect(cols[2][0].card.title).toBe('Card 3 (Medium)');

    // Card 4 goes into the shortest column (Column 1, which only has Card 2 Short)
    expect(cols[1][1].card.title).toBe('Card 4');
    // Global card indices are preserved for staggered animations
    expect(cols[1][1].index).toBe(3);
  });

  it('should render responsive waterfall columns as breakpoints change', async () => {
    const bp$ = new BehaviorSubject<BreakpointState>({
      matches: false,
      breakpoints: {
        '(horizontal-viewport-segments: 2)': false,
        '(min-width: 1500px)': false,
        '(min-width: 720px)': false
      }
    });

    await TestBed.configureTestingModule({
      imports: [WaterfallGridComponent],
      providers: [{ provide: BreakpointObserver, useValue: { observe: () => bp$.asObservable() } }]
    }).compileComponents();

    const fixture = TestBed.createComponent(WaterfallGridComponent);
    fixture.componentRef.setInput('cards', sampleCards);
    fixture.detectChanges();

    // Narrow mobile: 1 column
    expect(fixture.nativeElement.querySelectorAll('.waterfall-column').length).toBe(1);

    // Medium tablet/laptop: 2 columns
    bp$.next({
      matches: true,
      breakpoints: {
        '(horizontal-viewport-segments: 2)': false,
        '(min-width: 1500px)': false,
        '(min-width: 720px)': true
      }
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.waterfall-column').length).toBe(2);

    // Wide desktop: 3 columns
    bp$.next({
      matches: true,
      breakpoints: {
        '(horizontal-viewport-segments: 2)': false,
        '(min-width: 1500px)': true,
        '(min-width: 720px)': true
      }
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.waterfall-column').length).toBe(3);

    // Foldable Book Posture: 2 columns (one per display segment)
    bp$.next({
      matches: true,
      breakpoints: {
        '(horizontal-viewport-segments: 2)': true,
        '(min-width: 1500px)': true,
        '(min-width: 720px)': true
      }
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.waterfall-column').length).toBe(2);
  });
});
