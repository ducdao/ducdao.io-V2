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
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatTooltipModule,
    IsDesktopDirective,
    IsMobileDirective
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  readonly cards = signal<Cards | undefined>(undefined);

  private readonly cardsService = inject(CardsService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.cardsService
      .getCards('home')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((cards) => {
        this.cards.set(cards[0]);
      });
  }
}
