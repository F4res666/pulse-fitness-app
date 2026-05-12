import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/landing/landing').then(m => m.LandingComponent) },
  { path: 'login', loadComponent: () => import('./components/auth/login').then(m => m.LoginComponent) },
  { path: 'admin-login', loadComponent: () => import('./components/auth/admin-login').then(m => m.AdminLoginComponent) },
  { path: 'register', loadComponent: () => import('./components/auth/register').then(m => m.RegisterComponent) },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/dashboard').then(m => m.DashboardComponent)
  },
  {
    path: 'workouts',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/workouts').then(m => m.WorkoutsComponent)
  },
  {
    path: 'goals',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/goals').then(m => m.GoalsComponent)
  },
  {
    path: 'nutrition',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/nutrition').then(m => m.NutritionComponent)
  },
  {
    path: 'exercises',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/exercises').then(m => m.ExercisesComponent)
  },
  {
    path: 'progress',
    canActivate: [authGuard],
    loadComponent: () => import('./components/user/progress').then(m => m.ProgressComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () => import('./components/admin/admin').then(m => m.AdminComponent)
  },
  { path: '**', redirectTo: '' }
];
