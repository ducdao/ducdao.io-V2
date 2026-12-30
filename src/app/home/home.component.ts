import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Cards } from '../cards';
import { CardsService } from '../cards.service';
import { ImageFallbackDirective } from '../image-fallback.directive';
import { LoadingIndicatorComponent } from '../loading-indicator/loading-indicator.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatTooltipModule,
    ImageFallbackDirective,
    LoadingIndicatorComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent implements OnInit {
  readonly cards = signal<Cards | undefined>(undefined);
  readonly loading = signal(true);
  readonly bioExpanded = signal(false);
  readonly captionOpen = signal(false);

  private readonly cardsService = inject(CardsService);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.cardsService
      .getCards('home')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (cards) => {
          this.cards.set(cards[0]);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        }
      });
  }

  toggleBio(): void {
    this.bioExpanded.update((v) => !v);
  }

  toggleCaption(): void {
    this.captionOpen.update((v) => !v);
  }
}
