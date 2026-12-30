import { DOCUMENT, CommonModule } from '@angular/common';
import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

interface NavLink {
  pageName: string;
  link: string;
  icon: string;
  external?: boolean;
}

interface FabAction {
  label: string;
  href: string;
  icon: string;
  colorClass: string;
  isFontAwesome?: boolean;
}

export interface FontSizeOption {
  id: 'xs' | 'sm' | 'normal' | 'lg' | 'xl';
  label: string;
  shortLabel: string;
  className: string | null;
}

export const FONT_SIZE_OPTIONS: readonly FontSizeOption[] = [
  { id: 'xs', label: 'Extra Small (85%)', shortLabel: 'A--', className: 'font-size-xs' },
  { id: 'sm', label: 'Small (92%)', shortLabel: 'A-', className: 'font-size-sm' },
  { id: 'normal', label: 'Normal (Default)', shortLabel: 'Aa', className: null },
  { id: 'lg', label: 'Large (112%)', shortLabel: 'A+', className: 'font-size-lg' },
  { id: 'xl', label: 'Extra Large (125%)', shortLabel: 'A++', className: 'font-size-xl' }
];

const DEFAULT_FONT_SIZE_INDEX = 2;

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);

  readonly fabOpen = signal(false);
  readonly isLightTheme = signal(false);
  readonly isM2Theme = signal(false);
  readonly fontSizeIndex = signal(DEFAULT_FONT_SIZE_INDEX);
  readonly currentFontSize = computed(() => FONT_SIZE_OPTIONS[this.fontSizeIndex()]);

  readonly navLinks: NavLink[] = [
    { pageName: 'HOME', link: '/', icon: 'home' },
    { pageName: 'CV', link: '/cv', icon: 'description' },
    { pageName: 'PROJECTS', link: '/projects', icon: 'code' },
    {
      pageName: 'PHOTOGRAPHY',
      link: 'https://ducdao.carrd.co',
      icon: 'photo_camera',
      external: true
    },
    { pageName: 'PERSONAL', link: '/personal', icon: 'person' },
    { pageName: 'FAQ', link: '/faq', icon: 'help' }
  ];

  readonly fabActions: FabAction[] = [
    {
      label: 'Curriculum Vitae',
      href: 'https://drive.google.com/file/d/0B8nCs6tSnt3YdkhJMjBkV0NXdGc/view?usp=sharing',
      icon: 'description',
      colorClass: 'cv-color'
    },
    {
      label: 'Gmail',
      href: 'https://mail.google.com/mail/u/0/?view=cm&fs=1&to=dldao@calpoly.edu&su=Hello Duc!&tf=1',
      icon: 'mail',
      colorClass: 'gmail-color'
    },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/duclongdao/',
      icon: 'fa fa-linkedin-square',
      colorClass: 'linkedin-color',
      isFontAwesome: true
    },
    {
      label: 'GitHub',
      href: 'https://github.com/ducdao',
      icon: 'fa fa-github',
      colorClass: 'github-color',
      isFontAwesome: true
    },
    {
      label: 'Wallpaper Source',
      href: 'https://slurpaza.deviantart.com/art/Elegance-366204376',
      icon: 'image',
      colorClass: 'wallpaper-color'
    }
  ];

  constructor() {
    try {
      const storage = this.document.defaultView?.localStorage;
      if (storage?.getItem('ducdao-theme') === 'light') {
        this.applyTheme(true);
      }
      if (storage?.getItem('ducdao-design-system') === 'm2') {
        this.applyDesignSystem(true);
      }
      const savedFont = storage?.getItem('ducdao-font-size');
      if (savedFont) {
        const idx = FONT_SIZE_OPTIONS.findIndex((o) => o.id === savedFont);
        if (idx >= 0) {
          this.applyFontSize(idx);
        }
      }
    } catch {
      // Ignore storage access errors in restricted environments
    }
  }

  toggleFabMenu(): void {
    this.fabOpen.update((open) => !open);
  }

  closeFabMenu(): void {
    this.fabOpen.set(false);
  }

  toggleTheme(): void {
    const nextLight = !this.isLightTheme();
    this.applyTheme(nextLight);
    try {
      this.document.defaultView?.localStorage?.setItem('ducdao-theme', nextLight ? 'light' : 'dark');
    } catch {
      // Ignore storage access errors
    }
  }

  toggleDesignSystem(): void {
    const nextM2 = !this.isM2Theme();
    this.applyDesignSystem(nextM2);
    try {
      this.document.defaultView?.localStorage?.setItem(
        'ducdao-design-system',
        nextM2 ? 'm2' : 'm3'
      );
    } catch {
      // Ignore storage access errors
    }
  }

  cycleFontSize(): void {
    const nextIdx = (this.fontSizeIndex() + 1) % FONT_SIZE_OPTIONS.length;
    this.applyFontSize(nextIdx);
    try {
      this.document.defaultView?.localStorage?.setItem(
        'ducdao-font-size',
        FONT_SIZE_OPTIONS[nextIdx].id
      );
    } catch {
      // Ignore storage access errors
    }
  }

  private applyTheme(light: boolean): void {
    this.isLightTheme.set(light);
    this.document.documentElement.classList.toggle('light-theme', light);
  }

  private applyDesignSystem(m2: boolean): void {
    this.isM2Theme.set(m2);
    this.document.documentElement.classList.toggle('m2-theme', m2);
  }

  private applyFontSize(index: number): void {
    this.fontSizeIndex.set(index);
    const classList = this.document.documentElement.classList;
    for (const option of FONT_SIZE_OPTIONS) {
      if (option.className) {
        classList.remove(option.className);
      }
    }
    const target = FONT_SIZE_OPTIONS[index].className;
    if (target) {
      classList.add(target);
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.fabOpen()) {
      this.closeFabMenu();
    }
  }
}
