import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { LoadingIndicatorComponent } from '../loading-indicator/loading-indicator.component';
import { WaterfallGridComponent } from '../waterfall-grid/waterfall-grid.component';

@Component({
  selector: 'app-personal',
  standalone: true,
  imports: [CommonModule, LoadingIndicatorComponent, WaterfallGridComponent],
  templateUrl: './personal.component.html',
  styleUrls: ['./personal.component.css']
})
export class PersonalComponent implements OnInit {
  readonly allCards = signal<Cards[]>([]);
  readonly leftCards = signal<Cards[]>([]);
  readonly rightCards = signal<Cards[]>([]);
  readonly loading = signal(true);

  private readonly cardsService = inject(CardsService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.cardsService
      .getCards('personal')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cards) => {
          const sorted = [...cards];
          const left: Cards[] = [];
          const right: Cards[] = [];
          this.cardsService.sortCards(sorted);
          this.cardsService.splitCards(sorted, left, right);
          this.allCards.set(sorted);
          this.leftCards.set(left);
          this.rightCards.set(right);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        }
      });
  }
}
