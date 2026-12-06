import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home').then((m) => m.Home), title: 'Spread Studio · Make Shorts, screen recordings and pretty screenshots — free' },
  { path: 'short', loadComponent: () => import('./pages/short').then((m) => m.Short), title: 'Make a Short · Spread Studio' },
  { path: 'record', loadComponent: () => import('./pages/record').then((m) => m.Record), title: 'Record your screen · Spread Studio' },
  { path: 'screenshot', loadComponent: () => import('./pages/screenshot').then((m) => m.Screenshot), title: 'Pretty screenshot · Spread Studio' },
  { path: 'privacy', loadComponent: () => import('./pages/privacy').then((m) => m.Privacy), title: 'Privacy · Spread Studio' },
  { path: '**', redirectTo: '' },
];
