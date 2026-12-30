import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { LovesSarahHopkinsComponent } from './lovessarahhopkins.component';

describe('LovesSarahHopkinsComponent', () => {
  const mockMemories: Cards[] = [
    { title: 'Memory 1', subtitle: 'July', content: '<p>Concert</p>', imgSrc: '', imgAlt: '', order: 1 },
    { title: 'Memory 2', subtitle: 'Aug', content: '<p>Fair</p>', imgSrc: '', imgAlt: '', order: 6 }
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

  it('should load and sort memory cards in descending order', async () => {
    await TestBed.configureTestingModule({
      imports: [LovesSarahHopkinsComponent],
      providers: [{ provide: CardsService, useValue: makeMockService(of(mockMemories)) }]
    }).compileComponents();

    const fixture = TestBed.createComponent(LovesSarahHopkinsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.allCards().map((c) => c.title)).toEqual([
      'Memory 2',
      'Memory 1'
    ]);
  });

  it('should clear loading state on error', async () => {
    await TestBed.configureTestingModule({
      imports: [LovesSarahHopkinsComponent],
      providers: [
        { provide: CardsService, useValue: makeMockService(throwError(() => new Error('Err'))) }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LovesSarahHopkinsComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(false);
  });
});
