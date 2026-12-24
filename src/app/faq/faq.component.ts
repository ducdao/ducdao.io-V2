import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { IsDesktopDirective, IsMobileDirective } from '../responsive.directives';

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatTooltipModule,
    IsDesktopDirective,
    IsMobileDirective
  ],
  templateUrl: './faq.component.html',
  styleUrls: ['./faq.component.css']
})
export class FAQComponent implements OnInit {
  readonly allCards = signal<Cards[]>([]);
  readonly leftCards = signal<Cards[]>([]);
  readonly rightCards = signal<Cards[]>([]);

  private readonly cardsService = inject(CardsService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.cardsService
      .getCards('faq')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((cards) => {
        const sorted = [...cards];
        const left: Cards[] = [];
        const right: Cards[] = [];
        this.cardsService.sortCards(sorted);
        this.cardsService.splitCards(sorted, left, right);
        this.allCards.set(sorted);
        this.leftCards.set(left);
        this.rightCards.set(right);
      });
  }
}
