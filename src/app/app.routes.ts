import { Routes } from '@angular/router';
import { LotConsultation } from './pages/lot-consultation/lot-consultation';

export const routes: Routes = [
  {
    path: 'other-credits-debits',
    component: LotConsultation,
  },
  {
    path: '',
    redirectTo: 'other-credits-debits',
    pathMatch: 'full',
  },
];
