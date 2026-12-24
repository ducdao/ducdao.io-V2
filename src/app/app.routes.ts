import { Routes } from '@angular/router';

import { HomeComponent } from './home/home.component';
import { CVComponent } from './cv/cv.component';
import { ProjectsComponent } from './projects/projects.component';
import { PersonalComponent } from './personal/personal.component';
import { FAQComponent } from './faq/faq.component';
import { LovesSarahHopkinsComponent } from './lovessarahhopkins/lovessarahhopkins.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';

export const appRoutes: Routes = [
  { path: '', component: HomeComponent, title: 'Duc Dao - Home' },
  { path: 'cv', component: CVComponent, title: 'Duc Dao - Curriculum Vitae' },
  { path: 'projects', component: ProjectsComponent, title: 'Duc Dao - Projects' },
  { path: 'personal', component: PersonalComponent, title: 'Duc Dao - Personal' },
  { path: 'faq', component: FAQComponent, title: 'Duc Dao - Frequently Asked Questions' },
  { path: 'lovessarahhopkins', component: LovesSarahHopkinsComponent, title: 'Duc <4 Sarah' },
  { path: 'notFound', component: PageNotFoundComponent, title: 'Duc Dao - 404' },
  { path: '**', redirectTo: '/notFound' }
];
