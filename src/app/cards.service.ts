import { Injectable, NgZone, inject } from '@angular/core';
import { Observable, catchError, from, map, of, shareReplay, timeout } from 'rxjs';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Database, getDatabase, onValue, ref } from 'firebase/database';

import { firebaseConfig } from '../environments/firebase.config';
import { Buttons } from './buttons';
import { Cards } from './cards';

const FIREBASE_STORAGE_BACKUP_MAP: Record<string, string> = {
  '2017cihsalumniband.jpg': 'assets/images/2017cihsalumniband.webp',
  '20181026.JPG': 'assets/images/20181026.webp',
  '20181110.JPG': 'assets/images/20181110.webp',
  '20181221.JPG': 'assets/images/20181221.webp',
  '20181229.png': 'assets/images/20181229.webp',
  '2018718.jpeg': 'assets/images/2018718.webp',
  '2018727.jpg': 'assets/images/2018727.webp',
  '2018810.jpg': 'assets/images/2018810.webp',
  '2018814.png': 'assets/images/2018814.webp',
  '2018818.jpg': 'assets/images/2018818.webp',
  '2018831.jpg': 'assets/images/2018831.webp',
  '2018928.jpg': 'assets/images/2018928.webp',
  '2019118.jpg': 'assets/images/2019118.webp',
  'ARound.jpg': 'assets/images/ARound.webp',
  'BPMDetectorBanner.jpg': 'assets/images/BPMDetectorBanner.webp',
  'Duh-kh.jpg': 'assets/images/Duh-kh.webp',
  'ELI5--.jpg': 'assets/images/ELI5--.webp',
  'LexureBanner.jpg': 'assets/images/LexureBanner.webp',
  'cihsbandvcparade2011.jpg': 'assets/images/cihsbandvcparade2011.webp',
  'cute-otter-pic-12.jpg': 'assets/images/cute-otter-pic-12.webp',
  'da.jpg': 'assets/images/da.webp',
  'dino.jpg': 'assets/images/dino.webp',
  'ducdao.png': 'assets/images/ducdao.webp',
  'ducdaoio.jpg': 'assets/images/ducdaoio.webp',
  'firefly(700x400).png': 'assets/images/firefly.webp',
  'gpu.png': 'assets/images/gpu.webp',
  'hair.jpg': 'assets/images/hair.webp',
  'helpinghand.png': 'assets/images/helpinghand.webp',
  'mustangband.jpg': 'assets/images/mustangband.webp',
  'no.jpg': 'assets/images/no.webp',
  'razer.jpeg': 'assets/images/razer.webp',
  'vietnamese.jpg': 'assets/images/vietnamese.webp'
};

const EXTERNAL_ASSET_MAP: Record<string, string> = {
  'https://raw.githubusercontent.com/ducdao/Cadence-Android/main/docs/screenshots/cadence-banner.png':
    'assets/images/CadenceBanner.webp',
  'http://www.soarvc.org/wp-content/uploads/2014/09/Oxnard-image.jpg':
    'assets/images/oxnard.webp',
  'http://media.blizzard.com/heroes/images/icons/heroes-facebook-preview-bcon.jpg':
    'assets/images/heroes.webp',
  'https://assets.bonappetit.com/photos/601185e9e0a941bb1291e9e2/4:3/w_1648,h_1236,c_limit/GoLive-Beef-Pho.jpg':
    'assets/images/pho.webp',
  'https://bnetproduct-a.akamaihd.net//31/a0031372f617b683f02fe0ae163419ca-sc2-battlechest-product.jpg':
    'assets/images/starcraft2.webp'
};

// Fix dead (404), hijacked, and outdated HTTP card button links; empty string omits permanently dead repo buttons
const BUTTON_LINK_OVERRIDES: Record<string, string> = {
  'https://hearthstone.gamepedia.com/Thrall': 'https://hearthstone.wiki.gg/wiki/Thrall',
  'https://www.haascnc.com/index.html': 'https://www.haascnc.com/',
  'https://github.com/GigaMatt/ARound-ARKit-Project':
    'https://github.com/LoudMouthMatthew/ARound_Me-ARKit-Project',
  'https://github.com/ducdao/Dino': '',
  'http://catalog.calpoly.edu/search/?P=CSC%20371':
    'https://catalog.calpoly.edu/search/?P=CSC%20371',
  'http://catalog.calpoly.edu/search/?P=CSC%20436':
    'https://catalog.calpoly.edu/search/?P=CSC%20436',
  'http://mallet.cs.umass.edu/': 'https://mimno.github.io/Mallet/index',
  'https://angular.io/': 'https://angular.dev/',
  'https://material.angular.io/': 'https://material.angular.dev/',
  'https://www.channelislandshigh.us/':
    'https://www.oxnardunion.org/channel-islands-high-school',
  'https://us.battle.net/heroes/en/': 'https://heroesofthestorm.blizzard.com/en-us/',
  'http://us.battle.net/sc2/en/': 'https://starcraft2.blizzard.com/en-us/',
  'http://citeseerx.ist.psu.edu/viewdoc/download;jsessionid=8FFF37DC3D181AFC526A523B50B264DB?doi=10.1.1.692.5124&rep=rep1&type=pdf':
    'https://en.wikipedia.org/wiki/Vietnamese_Americans',
  'http://censusviewer.com/city/CA/Oxnard':
    'https://en.wikipedia.org/wiki/Oxnard,_California#Demographics',
  'https://www.razer.com/mobile/razer-phone': 'https://en.wikipedia.org/wiki/Razer_Phone'
};

// Backfill known buttons whose link field is missing in Firebase RTDB
const MISSING_BUTTON_LINK_BY_TEXT: Record<string, string> = {
  'HOME ALONE': 'https://en.wikipedia.org/wiki/Home_Alone'
};

const FIREBASE_STORAGE_OBJECT_RE =
  /^https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/ducdaoio-cb867\.appspot\.com\/o\/([^?]+)/;

@Injectable({
  providedIn: 'root'
})
export class CardsService {
  private readonly ngZone = inject(NgZone);
  private db: Database | null = null;
  private readonly pageCache = new Map<string, Observable<Cards[]>>();

  private getDatabaseInstance(): Database {
    if (!this.db) {
      const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
      this.db = getDatabase(app);
    }
    return this.db;
  }

  // Prioritize original Firebase Storage URLs first; map dead/mixed-content third-party URLs to local WebP assets
  resolveImageSrc(imgSrc?: string): string {
    if (!imgSrc) {
      return '';
    }
    return EXTERNAL_ASSET_MAP[imgSrc] ?? imgSrc;
  }

  // Local WebP backup used automatically if a Firebase Storage image fails to load
  getFallbackImageSrc(imgSrc?: string): string {
    if (!imgSrc) {
      return '';
    }
    const match = FIREBASE_STORAGE_OBJECT_RE.exec(imgSrc);
    if (!match) {
      return '';
    }
    const filename = decodeURIComponent(match[1]);
    return FIREBASE_STORAGE_BACKUP_MAP[filename] ?? '';
  }

  // Repair broken/hijacked/missing card button URLs and drop unresolvable dead links
  normalizeButtons(buttons?: Buttons[]): Buttons[] | undefined {
    if (!buttons?.length) {
      return buttons;
    }
    const resolved: Buttons[] = [];
    for (const btn of buttons) {
      const rawLink = btn.link?.trim() ?? '';
      let link = rawLink;
      if (!link && btn.text && MISSING_BUTTON_LINK_BY_TEXT[btn.text]) {
        link = MISSING_BUTTON_LINK_BY_TEXT[btn.text];
      } else if (Object.prototype.hasOwnProperty.call(BUTTON_LINK_OVERRIDES, link)) {
        link = BUTTON_LINK_OVERRIDES[link];
      }
      if (link) {
        resolved.push({ ...btn, link });
      }
    }
    return resolved;
  }

  private mapRawCard(raw: Cards): Cards {
    return {
      ...raw,
      imgSrc: this.resolveImageSrc(raw.imgSrc),
      fallbackImgSrc: this.getFallbackImageSrc(raw.imgSrc),
      buttons: this.normalizeButtons(raw.buttons)
    };
  }

  // Get cached real-time cards for a page, with offline fallback to bundled JSON snapshot
  getCards(page: string): Observable<Cards[]> {
    const cached = this.pageCache.get(page);
    if (cached) {
      return cached;
    }

    const live$ = new Observable<Cards[]>((subscriber) => {
      const dbRef = ref(this.getDatabaseInstance(), page);
      const unsubscribe = onValue(
        dbRef,
        (snapshot) => {
          const items: Cards[] = [];
          snapshot.forEach((child) => {
            items.push(this.mapRawCard(child.val() as Cards));
          });
          this.ngZone.run(() => subscriber.next(items));
        },
        (error) => {
          this.ngZone.run(() => subscriber.error(error));
        }
      );

      return () => unsubscribe();
    }).pipe(
      timeout({ first: 4500 }),
      catchError(() => this.loadOfflineFallback(page)),
      shareReplay({ bufferSize: 1, refCount: false })
    );

    this.pageCache.set(page, live$);
    return live$;
  }

  private loadOfflineFallback(page: string): Observable<Cards[]> {
    if (typeof fetch !== 'function') {
      return of([]);
    }
    return from(
      fetch('assets/cards-fallback.json')
        .then((res) => (res.ok ? res.json() : {}))
        .catch(() => ({}))
    ).pipe(
      map((allData: Record<string, Record<string, Cards>>) => {
        const pageObj = allData[page];
        if (!pageObj) {
          return [];
        }
        return Object.values(pageObj).map((raw) => this.mapRawCard(raw));
      })
    );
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
