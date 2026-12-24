import { Injectable, NgZone, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Database, getDatabase, onValue, ref } from 'firebase/database';

import { firebaseConfig } from '../environments/firebase.config';
import { Cards } from './cards';

const LOCAL_ASSET_IMAGES = new Set<string>([
  'ARound.jpg',
  'BPMDetectorBanner.jpg',
  'Duh-kh.jpg',
  'ELI5--.jpg',
  'LexureBanner.jpg',
  'ducdao.png',
  'ducdaoio.jpg',
  'gpu.png',
  'hair.jpg',
  'mustangband.jpg',
  'no.jpg',
  'vietnamese.jpg'
]);

const FIREBASE_STORAGE_OBJECT_RE =
  /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/ducdaoio-cb867\.appspot\.com\/o\/([^?]+)/;

@Injectable({
  providedIn: 'root'
})
export class CardsService {
  private readonly ngZone = inject(NgZone);
  private db: Database | null = null;

  private getDatabaseInstance(): Database {
    if (!this.db) {
      const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
      this.db = getDatabase(app);
    }
    return this.db;
  }

  // Map broken legacy Firebase Storage URLs to bundled local repo assets when available
  resolveImageSrc(imgSrc?: string): string {
    if (!imgSrc) {
      return '';
    }
    const match = FIREBASE_STORAGE_OBJECT_RE.exec(imgSrc);
    if (match) {
      const filename = decodeURIComponent(match[1]);
      if (LOCAL_ASSET_IMAGES.has(filename)) {
        return `assets/images/${filename}`;
      }
    }
    return imgSrc;
  }

  // Get all cards for a certain page from Firebase Realtime Database
  getCards(page: string): Observable<Cards[]> {
    return new Observable<Cards[]>((subscriber) => {
      const dbRef = ref(this.getDatabaseInstance(), page);
      const unsubscribe = onValue(
        dbRef,
        (snapshot) => {
          const items: Cards[] = [];
          snapshot.forEach((child) => {
            const raw = child.val() as Cards;
            items.push({
              ...raw,
              imgSrc: this.resolveImageSrc(raw.imgSrc)
            });
          });
          this.ngZone.run(() => subscriber.next(items));
        },
        (error) => {
          this.ngZone.run(() => subscriber.error(error));
        }
      );

      return () => unsubscribe();
    });
  }

  // Sort cards descending by order attribute in Firebase
  sortCards(cards: Cards[]): void {
    cards.sort((cardA, cardB) => {
      const orderA = cardA.order ?? 0;
      const orderB = cardB.order ?? 0;
      if (orderA > orderB) {
        return -1;
      }
      if (orderA < orderB) {
        return 1;
      }
      return 0;
    });
  }

  // Organize cards into two groups, leftCards (odd order) and rightCards (even order)
  splitCards(allCards: Cards[], leftCards: Cards[], rightCards: Cards[]): void {
    for (const card of allCards) {
      if ((card.order ?? 0) % 2 === 0) {
        rightCards.push(card);
      } else {
        leftCards.push(card);
      }
    }
  }
}
