import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FitnessService } from '../../services/fitness.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div>
      <div class="page-header">
        <h1>{{ greeting }}, {{ firstName }}</h1>
        <p>{{ today | date:'EEEE, MMMM d, y' }} — Keep pushing forward.</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="value">{{ totalWorkouts }}</div>
          <div class="label">Workouts Logged</div>
          <div class="icon"><i class="bi bi-lightning-charge"></i></div>
        </div>
        <div class="stat-card" style="--accent:#22c55e">
          <div class="value">{{ totalCalories }}</div>
          <div class="label">Calories Burned</div>
          <div class="icon"><i class="bi bi-fire"></i></div>
        </div>
        <div class="stat-card" style="--accent:#f59e0b">
          <div class="value">{{ activeGoals }}</div>
          <div class="label">Active Goals</div>
          <div class="icon"><i class="bi bi-trophy"></i></div>
        </div>
        <div class="stat-card" style="--accent:#a78bfa">
          <div class="value">{{ todayCalories }}</div>
          <div class="label">Calories Today</div>
          <div class="icon"><i class="bi bi-egg-fried"></i></div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="ft-card p-4">
          <div class="section-head">
            <span>Recent Workouts</span>
            <a routerLink="/workouts" class="see-all">View all <i class="bi bi-arrow-right"></i></a>
          </div>
          <div *ngIf="recentWorkouts.length === 0" class="empty-state">
            <i class="bi bi-lightning"></i>
            <p>No workouts yet. <a routerLink="/workouts" style="color:var(--blue-light)">Log your first!</a></p>
          </div>
          <div *ngFor="let w of recentWorkouts" class="workout-row">
            <div class="workout-icon"><i class="bi bi-lightning-charge-fill"></i></div>
            <div class="workout-info">
              <div class="workout-name">{{ w.exercise }}</div>
              <div class="workout-meta">{{ w.duration }} min · {{ w.calories }} kcal · {{ w.date | date:'MMM d' }}</div>
            </div>
          </div>
        </div>

        <div class="ft-card p-4">
          <div class="section-head">
            <span>Goals Progress</span>
            <a routerLink="/goals" class="see-all">Manage <i class="bi bi-arrow-right"></i></a>
          </div>
          <div *ngIf="goals.length === 0" class="empty-state">
            <i class="bi bi-trophy"></i>
            <p>No goals set. <a routerLink="/goals" style="color:var(--blue-light)">Set your first goal!</a></p>
          </div>
          <div *ngFor="let g of goals.slice(0,4)" class="goal-row">
            <div class="goal-info">
              <span class="goal-title">{{ g.title }}</span>
              <span class="goal-vals">{{ g.current }} / {{ g.target }} {{ g.unit }}</span>
            </div>
            <div class="ft-progress">
              <div class="ft-progress-bar" [style.width.%]="getProgress(g)"
                [style.background]="g.achieved ? 'var(--success)' : 'linear-gradient(90deg,var(--blue),var(--blue-light))'">
              </div>
            </div>
            <div class="goal-pct">
              <span [class.achieved]="g.achieved">{{ g.achieved ? '✓ Done' : getProgress(g) + '%' }}</span>
            </div>
          </div>
        </div>

        <div class="ft-card p-4">
          <div class="section-head"><span>Quick Actions</span></div>
          <div class="quick-actions">
            <a routerLink="/workouts" class="qa-btn"><i class="bi bi-plus-lg"></i> Log Workout</a>
            <a routerLink="/nutrition" class="qa-btn"><i class="bi bi-egg-fried"></i> Add Meal</a>
            <a routerLink="/goals" class="qa-btn"><i class="bi bi-flag"></i> New Goal</a>
            <a routerLink="/exercises" class="qa-btn"><i class="bi bi-book"></i> Exercises</a>
            <a routerLink="/progress" class="qa-btn"><i class="bi bi-bar-chart"></i> Progress</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; margin-bottom:1.75rem; }
    .stat-card { --accent: var(--blue); }
    .stat-card::before { background: var(--accent); }
    .dash-grid { display:grid; grid-template-columns:1fr 1fr 260px; gap:1.25rem; }
    .section-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:1.25rem; font-weight:600; font-size:.95rem; }
    .see-all { color:var(--blue-light); text-decoration:none; font-size:.8rem; display:flex; align-items:center; gap:.3rem; }
    .see-all:hover { text-decoration:underline; }
    .workout-row { display:flex; align-items:center; gap:.85rem; padding:.7rem 0; border-bottom:1px solid var(--border); }
    .workout-row:last-child { border-bottom:none; }
    .workout-icon { width:36px; height:36px; background:var(--blue-dim); border-radius:8px; display:flex; align-items:center; justify-content:center; color:var(--blue-light); font-size:.9rem; flex-shrink:0; }
    .workout-name { font-size:.875rem; font-weight:600; color:var(--text); }
    .workout-meta { font-size:.75rem; color:var(--text-3); margin-top:.1rem; }
    .goal-row { margin-bottom:1rem; }
    .goal-row:last-child { margin-bottom:0; }
    .goal-info { display:flex; justify-content:space-between; margin-bottom:.4rem; }
    .goal-title { font-size:.85rem; font-weight:500; color:var(--text); }
    .goal-vals { font-size:.75rem; color:var(--text-3); }
    .goal-pct { text-align:right; margin-top:.3rem; font-size:.72rem; color:var(--text-3); }
    .goal-pct .achieved { color:var(--success); font-weight:700; }
    .quick-actions { display:flex; flex-direction:column; gap:.6rem; }
    .qa-btn { display:flex; align-items:center; gap:.6rem; padding:.7rem 1rem; background:var(--bg-3); border:1px solid var(--border); border-radius:8px; color:var(--text-2); text-decoration:none; font-size:.875rem; transition:all .15s; }
    .qa-btn:hover { background:var(--blue-dim); color:var(--blue-light); border-color:var(--blue); }
    @media(max-width:900px) { .stats-grid { grid-template-columns:1fr 1fr; } .dash-grid { grid-template-columns:1fr; } }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  firstName = '';
  today = new Date();
  totalWorkouts = 0;
  totalCalories = 0;
  activeGoals = 0;
  todayCalories = 0;
  recentWorkouts: any[] = [];
  goals: any[] = [];
  private routerSub!: Subscription;
  private userId = 0;

  get greeting(): string {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }

  constructor(private auth: AuthService, private fitness: FitnessService, private router: Router) {}

  ngOnInit(): void {
    this.userId = this.auth.currentUser!.id;
    this.firstName = this.auth.currentUser!.name.split(' ')[0];
    this.loadAll();
    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd && (e as NavigationEnd).urlAfterRedirects === '/dashboard')
    ).subscribe(() => this.loadAll());
  }

  ngOnDestroy(): void { this.routerSub?.unsubscribe(); }

  loadAll(): void {
    const todayStr = new Date().toDateString();
    this.fitness.getWorkouts(this.userId).subscribe({
      next: w => {
        this.totalWorkouts = w.length;
        this.totalCalories = w.reduce((s, x) => s + (x.calories || 0), 0);
        this.recentWorkouts = [...w].reverse().slice(0, 4);
      }
    });
    this.fitness.getGoals(this.userId).subscribe({
      next: g => {
        this.goals = g;
        this.activeGoals = g.filter(x => !x.achieved).length;
      }
    });
    this.fitness.getNutrition(this.userId).subscribe({
      next: n => {
        this.todayCalories = n
          .filter(x => new Date(x.date).toDateString() === todayStr)
          .reduce((s, x) => s + (x.calories || 0), 0);
      }
    });
  }

  getProgress(g: any): number {
    if (!g.target) return 0;
    return Math.min(100, Math.round((g.current / g.target) * 100));
  }
}
