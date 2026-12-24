import { TestBed } from '@angular/core/testing';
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

  it('should map known Firebase Storage URLs to bundled local assets', () => {
    expect(
      service.resolveImageSrc(
        'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/ARound.jpg?alt=media&token=abc'
      )
    ).toBe('assets/images/ARound.jpg');
    expect(
      service.resolveImageSrc(
        'https://firebasestorage.googleapis.com/v0/b/ducdaoio-cb867.appspot.com/o/ducdao.png?alt=media&token=abc'
      )
    ).toBe('assets/images/ducdao.png');
  });

  it('should preserve external URLs and unknown Firebase Storage URLs', () => {
    const external = 'https://example.com/photo.jpg';
    expect(service.resolveImageSrc(external)).toBe(external);
  });

  it('should sort cards in descending order', () => {
    const cards: Cards[] = [
      { title: 'First', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 1 },
      { title: 'Third', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 3 },
      { title: 'Second', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 }
    ];
    service.sortCards(cards);
    expect(cards.map((c) => c.order)).toEqual([3, 2, 1]);
  });

  it('should split odd orders to leftCards and even orders to rightCards', () => {
    const allCards: Cards[] = [
      { title: 'Card 3', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 3 },
      { title: 'Card 2', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 2 },
      { title: 'Card 1', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 1 },
      { title: 'Card 0', subtitle: '', content: '', imgSrc: '', imgAlt: '', order: 0 }
    ];
    const left: Cards[] = [];
    const right: Cards[] = [];

    service.splitCards(allCards, left, right);

    expect(left.map((c) => c.order)).toEqual([3, 1]);
    expect(right.map((c) => c.order)).toEqual([2, 0]);
  });
});
