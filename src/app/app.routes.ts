import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./home/home.component').then((m) => m.HomeComponent),
    title: 'Duc Dao - Home'
  },
  {
    path: 'cv',
    loadComponent: () => import('./cv/cv.component').then((m) => m.CVComponent),
    title: 'Duc Dao - Curriculum Vitae'
  },
  {
    path: 'projects',
    loadComponent: () => import('./projects/projects.component').then((m) => m.ProjectsComponent),
    title: 'Duc Dao - Projects'
  },
  {
    path: 'personal',
    loadComponent: () => import('./personal/personal.component').then((m) => m.PersonalComponent),
    title: 'Duc Dao - Personal'
  },
  {
    path: 'faq',
    loadComponent: () => import('./faq/faq.component').then((m) => m.FAQComponent),
    title: 'Duc Dao - Frequently Asked Questions'
  },
  {
    path: 'lovessarahhopkins',
    loadComponent: () =>
      import('./lovessarahhopkins/lovessarahhopkins.component').then(
        (m) => m.LovesSarahHopkinsComponent
      ),
    title: 'Duc <4 Sarah'
  },
  {
    path: 'notFound',
    loadComponent: () =>
      import('./page-not-found/page-not-found.component').then((m) => m.PageNotFoundComponent),
    title: 'Duc Dao - 404'
  },
  { path: '**', redirectTo: '/notFound' }
];
