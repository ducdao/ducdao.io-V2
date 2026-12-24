import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  let component: ProjectsComponent;
  let fixture: ComponentFixture<ProjectsComponent>;

  const mockCards: Cards[] = [
    { title: 'Project 1', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 1 },
    { title: 'Project 2', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 }
  ];

  beforeEach(async () => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('min-width'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false
      })
    });

    const mockService = {
      getCards: () => of(mockCards),
      sortCards: (cards: Cards[]) => cards.sort((a, b) => (b.order ?? 0) - (a.order ?? 0)),
      splitCards: (all: Cards[], left: Cards[], right: Cards[]) => {
        for (const c of all) {
          if ((c.order ?? 0) % 2 === 0) right.push(c);
          else left.push(c);
        }
      }
    };

    await TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [{ provide: CardsService, useValue: mockService }]
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should organize project cards and render them in the DOM', () => {
    expect(component).toBeTruthy();
    expect(component.allCards().length).toBe(2);
    expect(component.leftCards().length).toBe(1);
    expect(component.rightCards().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Project 1');
    expect(fixture.nativeElement.textContent).toContain('Project 2');
  });
});
