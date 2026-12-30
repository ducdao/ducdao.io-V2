import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { PersonalComponent } from './personal.component';

describe('PersonalComponent', () => {
  const mockCards: Cards[] = [
    { title: 'Card A', subtitle: 'Sub A', content: '<p>Story A</p>', imgSrc: '', imgAlt: '', order: 1 },
    {
      title: 'Card B',
      subtitle: 'Sub B',
      content: '<p>Story B</p>',
      imgSrc: 'assets/images/mustangband.webp',
      imgAlt: 'Band',
      tooltip: 'Cal Poly Band',
      order: 2
    }
  ];

  const makeMockService = (obs: unknown) => ({
    getCards: () => obs,
    sortCards: (cards: Cards[]) => cards.sort((a, b) => (b.order ?? 0) - (a.order ?? 0)),
    splitCards: (all: Cards[], left: Cards[], right: Cards[]) => {
      for (const c of all) {
        if ((c.order ?? 0) % 2 === 0) right.push(c);
        else left.push(c);
      }
    }
  });

  it('should show loading indicator, then sort, split, and render personal cards', async () => {
    const subject = new Subject<Cards[]>();

    await TestBed.configureTestingModule({
      imports: [PersonalComponent],
      providers: [{ provide: CardsService, useValue: makeMockService(subject.asObservable()) }]
    }).compileComponents();

    const fixture = TestBed.createComponent(PersonalComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(true);

    subject.next(mockCards);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.allCards().map((c) => c.title)).toEqual(['Card B', 'Card A']);
    expect(fixture.componentInstance.leftCards().length).toBe(1);
    expect(fixture.componentInstance.rightCards().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Cal Poly Band');
  });

  it('should stop loading on error', async () => {
    await TestBed.configureTestingModule({
      imports: [PersonalComponent],
      providers: [
        { provide: CardsService, useValue: makeMockService(throwError(() => new Error('Fail'))) }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(PersonalComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
