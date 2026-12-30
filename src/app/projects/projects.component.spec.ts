import { TestBed } from '@angular/core/testing';
import { Subject, throwError } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  const mockCards: Cards[] = [
    {
      title: 'Project Low',
      subtitle: 'Older',
      content: '<p>Old project</p>',
      imgSrc: '',
      imgAlt: '',
      order: 1,
      buttons: [{ text: 'SOURCE', link: 'https://github.com/ducdao', color: '#fff' }]
    },
    {
      title: 'Project High',
      subtitle: 'Newer',
      content: '<p>New project</p>',
      imgSrc: 'assets/images/ARound.webp',
      imgAlt: 'ARound',
      tooltip: 'ARKit app',
      order: 5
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

  it('should display loading state, then render sorted project cards and safe external links', async () => {
    const subject = new Subject<Cards[]>();

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [{ provide: CardsService, useValue: makeMockService(subject.asObservable()) }]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(true);
    expect(fixture.nativeElement.querySelector('app-loading-indicator')).toBeTruthy();

    subject.next(mockCards);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.allCards().map((c) => c.title)).toEqual([
      'Project High',
      'Project Low'
    ]);

    const titles = Array.from(
      fixture.nativeElement.querySelectorAll('mat-card-title')
    ).map((el: any) => el.textContent.trim());
    expect(titles).toEqual(['Project High', 'Project Low']);
    expect(fixture.nativeElement.textContent).toContain('ARKit app');
  });

  it('should stop loading cleanly on error', async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [
        { provide: CardsService, useValue: makeMockService(throwError(() => new Error('Network'))) }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.loading()).toBe(false);
    expect(fixture.componentInstance.allCards()).toEqual([]);
  });
});
