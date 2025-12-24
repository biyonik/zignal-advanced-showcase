import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent) },
  { path: 'all-fields', loadComponent: () => import('./pages/all-fields.component').then(m => m.AllFieldsComponent) },
  { path: 'advanced', loadComponent: () => import('./pages/advanced.component').then(m => m.AdvancedComponent) },
  { path: 'tr-validators', loadComponent: () => import('./pages/tr-validators.component').then(m => m.TrValidatorsComponent) },
  { path: 'material', loadComponent: () => import('./pages/material.component').then(m => m.MaterialComponent) },
];
