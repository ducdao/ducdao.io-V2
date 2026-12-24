import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';

interface NavLink {
  pageName: string;
  link: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatTabsModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  navLinks: NavLink[] = [
    { pageName: 'HOME', link: '/' },
    { pageName: 'CV', link: '/cv' },
    { pageName: 'PROJECTS', link: '/projects' },
    { pageName: 'PERSONAL', link: '/personal' },
    { pageName: 'FAQ', link: '/faq' }
  ];
}
