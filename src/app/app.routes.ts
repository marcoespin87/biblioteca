import { Routes } from '@angular/router';

const pendiente = () => import('./core/pendiente.page').then((m) => m.PendientePage);

export const routes: Routes = [
  { path: '', pathMatch: 'full', title: 'Inicio', loadComponent: pendiente },
  { path: 'libros', title: 'Libros', loadComponent: pendiente },
  { path: 'socios', title: 'Socios', loadComponent: pendiente },
  { path: 'prestamos', title: 'Préstamos', loadComponent: pendiente },
  { path: '**', redirectTo: '' },
];
