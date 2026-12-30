import { TestBed } from '@angular/core/testing';
import { Subject, catchError, of, timeout } from 'rxjs';
import { Cards } from './cards';
import { CardsService } from './cards.service';

describe('CardsService', () => {
  let service: CardsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CardsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should prioritize original Firebase Storage URLs first', () => {
    const aroundUrl =
      'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/ARound.jpg?alt=media&token=abc';
    const cihsUrl =
      'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/cihsbandvcparade2011.jpg?alt=media&token=xyz';
    const fireflyUrl =
      'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/firefly(700x400).png?alt=media&token=abc';

    expect(service.resolveImageSrc(aroundUrl)).toBe(aroundUrl);
    expect(service.resolveImageSrc(cihsUrl)).toBe(cihsUrl);
    expect(service.resolveImageSrc(fireflyUrl)).toBe(fireflyUrl);
  });

  it('should provide bundled local WebP backup paths for Firebase Storage URLs', () => {
    expect(
      service.getFallbackImageSrc(
        'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/cihsbandvcparade2011.jpg?alt=media&token=xyz'
      )
    ).toBe('assets/images/cihsbandvcparade2011.webp');
    expect(
      service.getFallbackImageSrc(
        'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/firefly(700x400).png?alt=media&token=abc'
      )
    ).toBe('assets/images/firefly.webp');
    expect(
      service.getFallbackImageSrc(
        'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/2018718.jpeg?alt=media&token=abc'
      )
    ).toBe('assets/images/2018718.webp');
    expect(service.getFallbackImageSrc('https://example.com/photo.jpg')).toBe('');
    expect(service.getFallbackImageSrc(undefined)).toBe('');
  });

  it('should map dead or mixed-content third-party URLs to local WebP assets', () => {
    expect(
      service.resolveImageSrc(
        'https://raw.githubusercontent.com/ducdao/Cadence-Android/main/docs/screenshots/cadence-banner.png'
      )
    ).toBe('assets/images/CadenceBanner.webp');
    expect(
      service.resolveImageSrc(
        'https://bnetproduct-a.akamaihd.net//31/a0031372f617b683f02fe0ae163419ca-sc2-battlechest-product.jpg'
      )
    ).toBe('assets/images/starcraft2.webp');
    expect(
      service.resolveImageSrc(
        'http://media.blizzard.com/heroes/images/icons/heroes-facebook-preview-bcon.jpg'
      )
    ).toBe('assets/images/heroes.webp');
    expect(
      service.resolveImageSrc(
        'http://www.soarvc.org/wp-content/uploads/2014/09/Oxnard-image.jpg'
      )
    ).toBe('assets/images/oxnard.webp');
  });

  it('should return empty string when imgSrc is missing or empty', () => {
    expect(service.resolveImageSrc(undefined)).toBe('');
    expect(service.resolveImageSrc('')).toBe('');
  });

  it('should preserve unmapped external URLs', () => {
    const external = 'https://example.com/photo.jpg';
    expect(service.resolveImageSrc(external)).toBe(external);
  });

  it('should sort cards in descending order and handle equal or missing orders', () => {
    const cards: Cards[] = [
      { title: 'First', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 1 },
      { title: 'Missing', subtitle: '', content: '', imgSrc: '', imgAlt: '' },
      { title: 'Third', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 3 },
      { title: 'SecondA', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 },
      { title: 'SecondB', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 }
    ];
    service.sortCards(cards);
    expect(cards.map((c) => c.order ?? 0)).toEqual([3, 2, 2, 1, 0]);
  });

  it('should split odd orders to leftCards and even/missing orders to rightCards', () => {
    const allCards: Cards[] = [
      { title: 'Card 3', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 3 },
      { title: 'Card 2', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 },
      { title: 'Card 1', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 1 },
      { title: 'Card 0', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 0 },
      { title: 'No Order', subtitle: '', content: '', imgSrc: '', imgAlt: '' }
    ];
    const left: Cards[] = [];
    const right: Cards[] = [];

    service.splitCards(allCards, left, right);

    expect(left.map((c) => c.title)).toEqual(['Card 3', 'Card 1']);
    expect(right.map((c) => c.title)).toEqual(['Card 2', 'Card 0', 'No Order']);
  });

  it('should return the same cached Observable for repeated getCards calls on the same page', () => {
    const first$ = service.getCards('projects');
    const second$ = service.getCards('projects');
    const other$ = service.getCards('faq');

    expect(second$).toBe(first$);
    expect(other$).not.toBe(first$);
  });

  it('should not fall back after initial live emission succeeds (first-only timeout)', async () => {
    vi.useFakeTimers();
    try {
      const live$ = new Subject<Cards[]>();
      const fallbackSpy = vi.fn(() => of<Cards[]>([]));
      const emissions: Cards[][] = [];

      const stream$ = live$.pipe(
        timeout({ first: 4500 }),
        catchError(fallbackSpy)
      );

      stream$.subscribe((cards) => emissions.push(cards));

      live$.next([
        {
          title: 'Duc Dao',
          subtitle: 'iOS Developer with a Pixel',
          content: '<p>Live</p>',
          imgSrc: '',
          imgAlt: 'Duc'
        }
      ]);

      await vi.advanceTimersByTimeAsync(10000);

      expect(fallbackSpy).not.toHaveBeenCalled();
      expect(emissions.length).toBe(1);
      expect(emissions[0][0].subtitle).toBe('iOS Developer with a Pixel');
    } finally {
      vi.useRealTimers();
    }
  });

  it('should repair broken/hijacked/missing card button URLs and drop dead repo buttons', () => {
    const normalized = service.normalizeButtons([
      { text: 'GREETINGS, FRIEND', link: 'https://hearthstone.gamepedia.com/Thrall', color: 'orange' },
      { text: 'OXNARD CENSUS', link: 'http://censusviewer.com/city/CA/Oxnard', color: 'white' },
      { text: 'RAZER PHONE', link: 'https://www.razer.com/mobile/razer-phone', color: '#47e00b' },
      { text: 'HOME ALONE', link: '', color: '' },
      { text: 'SOURCE', link: 'https://github.com/ducdao/Dino', color: '#9C27B0' },
      { text: 'EMPTY', link: '', color: '' }
    ]);

    expect(normalized).toEqual([
      { text: 'GREETINGS, FRIEND', link: 'https://hearthstone.wiki.gg/wiki/Thrall', color: 'orange' },
      { text: 'OXNARD CENSUS', link: 'https://en.wikipedia.org/wiki/Oxnard,_California#Demographics', color: 'white' },
      { text: 'RAZER PHONE', link: 'https://en.wikipedia.org/wiki/Razer_Phone', color: '#47e00b' },
      { text: 'HOME ALONE', link: 'https://en.wikipedia.org/wiki/Home_Alone', color: '' }
    ]);
  });
});
