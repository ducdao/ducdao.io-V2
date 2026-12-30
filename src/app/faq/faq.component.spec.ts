import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { FAQComponent } from './faq.component';

describe('FAQComponent', () => {
  const mockFaqs: Cards[] = [
    { title: 'Gray hair?', subtitle: 'Hair', content: '<p>Genetics</p>', imgSrc: '', imgAlt: '', order: 1 },
    {
      title: 'How do you say your name?',
      subtitle: 'Name',
      content: '<p>Duh-kh</p>',
      imgSrc: 'assets/images/Duh-kh.webp',
      imgAlt: 'Pronunciation',
      tooltip: 'Like duck',
      order: 4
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

  it('should show loading indicator then render FAQ cards sorted descending', async () => {
    const subject = new Subject<Cards[]>();

    await TestBed.configureTestingModule({
      imports: [FAQComponent],
      providers: [{ provide: CardsService, useValue: makeMockService(subject.asObservable()) }]
    }).compileComponents();

    const fixture = TestBed.createComponent(FAQComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(true);

    subject.next(mockFaqs);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    const titles = Array.from(
      fixture.nativeElement.querySelectorAll('mat-card-title')
    ).map((el: any) => el.textContent.trim());
    expect(titles).toEqual(['How do you say your name?', 'Gray hair?']);
    expect(fixture.nativeElement.querySelector('.cards-shell .waterfall-grid')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Like duck');
  });

  it('should handle errors gracefully', async () => {
    await TestBed.configureTestingModule({
      imports: [FAQComponent],
      providers: [
        { provide: CardsService, useValue: makeMockService(throwError(() => new Error('Offline'))) }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(FAQComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.allCards()).toEqual([]);
  });
});
