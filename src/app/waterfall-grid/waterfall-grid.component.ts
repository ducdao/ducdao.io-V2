import { BreakpointObserver } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Cards } from '../cards';
import { ImageFallbackDirective } from '../image-fallback.directive';

export interface WaterfallCardItem {
  card: Cards;
  index: number;
}

const FOLDABLE_BOOK_QUERY = '(horizontal-viewport-segments: 2)';
const WIDE_DESKTOP_QUERY = '(min-width: 1500px)';
const MEDIUM_UP_QUERY = '(min-width: 720px)';

@Component({
  selector: 'app-waterfall-grid',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatTooltipModule,
    ImageFallbackDirective
  ],
  templateUrl: './waterfall-grid.component.html',
  styleUrls: ['./waterfall-grid.component.css']
})
export class WaterfallGridComponent {
  readonly cards = input.required<Cards[]>();
  readonly columnCount = signal(1);

  readonly columns = computed<WaterfallCardItem[][]>(() =>
    WaterfallGridComponent.distributeCards(this.cards(), this.columnCount())
  );

  private readonly breakpointObserver = inject(BreakpointObserver);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.breakpointObserver
      .observe([FOLDABLE_BOOK_QUERY, WIDE_DESKTOP_QUERY, MEDIUM_UP_QUERY])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((state) => {
        if (state.breakpoints[FOLDABLE_BOOK_QUERY]) {
          this.columnCount.set(2);
        } else if (state.breakpoints[WIDE_DESKTOP_QUERY]) {
          this.columnCount.set(3);
        } else if (state.breakpoints[MEDIUM_UP_QUERY]) {
          this.columnCount.set(2);
        } else {
          this.columnCount.set(1);
        }
      });
  }

  static estimateCardWeight(card: Cards): number {
    const plainText = (card.content ?? '').replace(/<[^>]+>/g, '');
    return (
      180 +
      (card.imgSrc ? 240 : 0) +
      plainText.length * 0.45 +
      (card.buttons?.length ? 52 : 0)
    );
  }

  // Row-first top row, then pack each subsequent card into the shortest column for a balanced waterfall
  static distributeCards(cards: Cards[], requestedColumns: number): WaterfallCardItem[][] {
    const cols = Math.max(1, Math.min(requestedColumns, cards.length || 1));
    const buckets: WaterfallCardItem[][] = Array.from({ length: cols }, () => []);
    if (cols === 1) {
      buckets[0] = cards.map((card, index) => ({ card, index }));
      return buckets;
    }

    const weights = new Array<number>(cols).fill(0);
    cards.forEach((card, index) => {
      let targetCol = index;
      if (index >= cols) {
        targetCol = 0;
        for (let c = 1; c < cols; c++) {
          if (weights[c] < weights[targetCol]) {
            targetCol = c;
          }
        }
      }
      buckets[targetCol].push({ card, index });
      weights[targetCol] += WaterfallGridComponent.estimateCardWeight(card);
    });

    return buckets;
  }
}
