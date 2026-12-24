import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  const mockCard: Cards = {
    title: 'Welcome',
    subtitle: 'Intro',
    content: '<p>Hello</p>',
    imgSrc: '',
    imgAlt: 'Welcome image'
  };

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

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        {
          provide: CardsService,
          useValue: { getCards: () => of([mockCard]) }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created, load the landing card, and render its title in the DOM', () => {
    expect(component).toBeTruthy();
    expect(component.cards()?.title).toBe('Welcome');
    expect(fixture.nativeElement.textContent).toContain('Welcome');
  });
});
