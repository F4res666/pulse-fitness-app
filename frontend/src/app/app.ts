import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <!-- Authenticated layout with sidebar -->
    <ng-container *ngIf="isLoggedIn; else noSidebar">
      <aside class="sidebar">
        <div class="sidebar-logo">
        <div class="display">PULSE<span> FITNESS</span></div>
        </div>

        <nav class="sidebar-nav">
          <ng-container *ngIf="!isAdmin">
            <a routerLink="/dashboard" routerLinkActive="active">
              <i class="bi bi-grid-1x2"></i> Dashboard
            </a>
            <a routerLink="/workouts" routerLinkActive="active">
              <i class="bi bi-lightning-charge"></i> Workouts
            </a>
            <a routerLink="/goals" routerLinkActive="active">
              <i class="bi bi-trophy"></i> Goals
            </a>
            <a routerLink="/nutrition" routerLinkActive="active">
              <i class="bi bi-egg-fried"></i> Nutrition
            </a>
            <a routerLink="/exercises" routerLinkActive="active">
              <i class="bi bi-book"></i> Exercises
            </a>
            <a routerLink="/progress" routerLinkActive="active">
              <i class="bi bi-bar-chart-line"></i> Progress
            </a>
          </ng-container>
          <ng-container *ngIf="isAdmin">
            <a routerLink="/admin" routerLinkActive="active">
              <i class="bi bi-shield-check"></i> Admin Panel
            </a>
          </ng-container>
        </nav>

        <div class="sidebar-user">
          <div class="avatar">{{ userInitial }}</div>
          <div class="user-info">
            <div class="name">{{ userName }}</div>
            <div class="role">{{ isAdmin ? 'Administrator' : 'Member' }}</div>
          </div>
        </div>
        <div style="padding:.75rem 1.5rem;border-top:1px solid var(--border)">
          <button class="btn-ft-ghost w-100" style="justify-content:center;font-size:.8rem" (click)="logout()">
            <i class="bi bi-box-arrow-left"></i> Sign Out
          </button>
        </div>
      </aside>
      <main class="main-content fade-up">
        <router-outlet></router-outlet>
      </main>
    </ng-container>

    <!-- No sidebar for landing/auth pages -->
    <ng-template #noSidebar>
      <router-outlet></router-outlet>
    </ng-template>
  `
})
export class AppComponent implements OnInit {
  isLoggedIn = false;
  isAdmin = false;
  userName = '';
  userInitial = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.isAdmin = user?.role === 'admin';
      this.userName = user?.name || '';
      this.userInitial = user?.name?.charAt(0).toUpperCase() || '?';
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
