import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FitnessService } from '../../services/fitness.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-progress',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div>
      <div class="page-header">
        <h1>PROGRESS</h1>
        <p>Your fitness journey at a glance</p>
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="value">{{ stats.totalWorkouts }}</div>
          <div class="label">Total Workouts</div>
          <div class="icon"><i class="bi bi-lightning-charge"></i></div>
        </div>
        <div class="stat-card" style="--accent:#22c55e">
          <div class="value">{{ stats.totalCaloriesBurned }}</div>
          <div class="label">Total Kcal Burned</div>
          <div class="icon"><i class="bi bi-fire"></i></div>
        </div>
        <div class="stat-card" style="--accent:#f59e0b">
          <div class="value">{{ stats.totalMinutes }}</div>
          <div class="label">Total Minutes</div>
          <div class="icon"><i class="bi bi-clock"></i></div>
        </div>
        <div class="stat-card" style="--accent:#a78bfa">
          <div class="value">{{ stats.goalsAchieved }}</div>
          <div class="label">Goals Achieved</div>
          <div class="icon"><i class="bi bi-trophy"></i></div>
        </div>
      </div>

      <div class="progress-grid">
        <div class="ft-card p-4">
          <h5 class="section-title">Top Exercises</h5>
          <div *ngIf="topExercises.length === 0" class="empty-state"><i class="bi bi-bar-chart"></i><p>Log workouts to see your top exercises</p></div>
          <div *ngFor="let ex of topExercises" class="ex-row">
            <div class="ex-row-label">{{ ex.name }}</div>
            <div class="ex-row-bar">
              <div class="ft-progress">
                <div class="ft-progress-bar" [style.width.%]="(ex.count / topExercises[0].count) * 100"></div>
              </div>
            </div>
            <div class="ex-row-count">{{ ex.count }}x</div>
          </div>
        </div>

        <div class="ft-card p-4">
          <h5 class="section-title">Workouts This Week</h5>
          <div *ngIf="stats.totalWorkouts === 0" class="empty-state"><i class="bi bi-calendar-week"></i><p>No workouts logged yet</p></div>
          <div class="week-grid" *ngIf="stats.totalWorkouts > 0">
            <div *ngFor="let day of weekDays" class="day-col">
              <div class="day-bar-wrap">
                <div class="day-bar" [style.height.%]="day.pct" [class.has-workout]="day.count > 0"></div>
              </div>
              <div class="day-label">{{ day.label }}</div>
              <div class="day-count" *ngIf="day.count > 0">{{ day.count }}</div>
            </div>
          </div>
        </div>

        <div class="ft-card p-4">
          <h5 class="section-title">Goals Overview</h5>
          <div *ngIf="goals.length === 0" class="empty-state"><i class="bi bi-trophy"></i><p>No goals set</p></div>
          <div *ngFor="let g of goals" class="goal-summary">
            <div class="goal-summary-top">
              <span class="goal-name">{{ g.title }}</span>
              <span [class]="g.achieved ? 'badge-green' : 'badge-blue'">
                {{ g.achieved ? 'Done ✓' : getProgress(g) + '%' }}
              </span>
            </div>
            <div style="font-size:.72rem;color:var(--text-3);margin:.2rem 0">{{ g.current }} / {{ g.target }} {{ g.unit }}</div>
            <div class="ft-progress" style="height:6px;margin-top:.3rem">
              <div class="ft-progress-bar" [style.width.%]="getProgress(g)"
                [style.background]="g.achieved ? 'var(--success)' : 'linear-gradient(90deg,var(--blue),var(--blue-light))'"></div>
            </div>
          </div>
        </div>

        <div class="ft-card p-4">
          <h5 class="section-title">Nutrition This Week</h5>
          <div *ngIf="nutritionStats.totalEntries === 0" class="empty-state"><i class="bi bi-egg-fried"></i><p>No meals logged yet</p></div>
          <div *ngIf="nutritionStats.totalEntries > 0">
            <div class="nutrition-stat"><span>Meals Logged</span><strong>{{ nutritionStats.totalEntries }}</strong></div>
            <div class="nutrition-stat"><span>Avg. Daily Calories</span><strong>{{ nutritionStats.avgCalories }} kcal</strong></div>
            <div class="nutrition-stat"><span>Total Protein</span><strong style="color:#60a5fa">{{ nutritionStats.totalProtein }}g</strong></div>
            <div class="nutrition-stat"><span>Total Carbs</span><strong style="color:#fbbf24">{{ nutritionStats.totalCarbs }}g</strong></div>
            <div class="nutrition-stat"><span>Total Fat</span><strong style="color:#c084fc">{{ nutritionStats.totalFat }}g</strong></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; margin-bottom:1.75rem; }
    .stat-card { --accent:var(--blue); }
    .stat-card::before { background:var(--accent); }
    .progress-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.25rem; }
    .section-title { font-size:.95rem; font-weight:600; margin-bottom:1.25rem; }
    .ex-row { display:grid; grid-template-columns:130px 1fr 40px; align-items:center; gap:.75rem; margin-bottom:.75rem; }
    .ex-row-label { font-size:.82rem; color:var(--text-2); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .ex-row-count { font-size:.8rem; font-weight:600; color:var(--text); text-align:right; }
    .week-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:.5rem; height:140px; align-items:end; }
    .day-col { display:flex; flex-direction:column; align-items:center; height:100%; }
    .day-bar-wrap { flex:1; width:100%; display:flex; align-items:flex-end; }
    .day-bar { width:100%; border-radius:4px 4px 0 0; background:var(--bg-4); min-height:4px; transition:height .4s; }
    .day-bar.has-workout { background:linear-gradient(180deg,var(--blue-light),var(--blue)); }
    .day-label { font-size:.65rem; color:var(--text-3); margin-top:.35rem; text-transform:uppercase; }
    .day-count { font-size:.65rem; color:var(--blue-light); font-weight:700; }
    .goal-summary { margin-bottom:1rem; padding-bottom:1rem; border-bottom:1px solid var(--border); }
    .goal-summary:last-child { border-bottom:none; margin-bottom:0; padding-bottom:0; }
    .goal-summary-top { display:flex; justify-content:space-between; align-items:center; }
    .goal-name { font-size:.875rem; color:var(--text); font-weight:500; }
    .nutrition-stat { display:flex; justify-content:space-between; padding:.65rem 0; border-bottom:1px solid var(--border); font-size:.875rem; }
    .nutrition-stat:last-child { border-bottom:none; }
    .nutrition-stat span { color:var(--text-2); }
    .nutrition-stat strong { color:var(--text); }
    @media(max-width:900px) { .stats-grid { grid-template-columns:1fr 1fr; } .progress-grid { grid-template-columns:1fr; } }
  `]
})
export class ProgressComponent implements OnInit, OnDestroy {
  workouts: any[] = [];
  goals: any[] = [];
  stats = { totalWorkouts: 0, totalCaloriesBurned: 0, totalMinutes: 0, goalsAchieved: 0 };
  topExercises: { name: string; count: number }[] = [];
  weekDays: { label: string; count: number; pct: number }[] = [];
  nutritionStats = { totalEntries: 0, avgCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 };
  private routerSub!: Subscription;
  private userId = 0;

  constructor(private auth: AuthService, private fitness: FitnessService, private router: Router) {}

  ngOnInit(): void {
    this.userId = this.auth.currentUser!.id;
    this.loadAll();
    this.routerSub = this.router.events.pipe(
      filter(e => e instanceof NavigationEnd && (e as NavigationEnd).urlAfterRedirects === '/progress')
    ).subscribe(() => this.loadAll());
  }

  ngOnDestroy(): void { this.routerSub?.unsubscribe(); }

  loadAll(): void {
    this.fitness.getWorkouts(this.userId).subscribe({
      next: w => {
        this.workouts = w;
        this.stats.totalWorkouts = w.length;
        this.stats.totalCaloriesBurned = w.reduce((s, x) => s + (x.calories || 0), 0);
        this.stats.totalMinutes = w.reduce((s, x) => s + (x.duration || 0), 0);
        this.buildTopExercises();
        this.buildWeekDays();
      }
    });
    this.fitness.getGoals(this.userId).subscribe({
      next: g => {
        this.goals = g;
        this.stats.goalsAchieved = g.filter(x => x.achieved).length;
      }
    });
    this.fitness.getNutrition(this.userId).subscribe({
      next: n => {
        const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7);
        const week = n.filter(x => new Date(x.date) >= cutoff);
        this.nutritionStats = {
          totalEntries: week.length,
          avgCalories: week.length ? Math.round(week.reduce((s, x) => s + (x.calories || 0), 0) / 7) : 0,
          totalProtein: week.reduce((s, x) => s + (x.protein || 0), 0),
          totalCarbs: week.reduce((s, x) => s + (x.carbs || 0), 0),
          totalFat: week.reduce((s, x) => s + (x.fat || 0), 0)
        };
      }
    });
  }

  buildTopExercises(): void {
    const counts: Record<string, number> = {};
    this.workouts.forEach(w => counts[w.exercise] = (counts[w.exercise] || 0) + 1);
    this.topExercises = Object.entries(counts).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);
  }

  buildWeekDays(): void {
    const labels = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const today = new Date();
    const counts: number[] = new Array(7).fill(0);
    this.workouts.forEach(w => {
      const diff = Math.floor((today.getTime() - new Date(w.date).getTime()) / 86400000);
      if (diff >= 0 && diff < 7) counts[6 - diff]++;
    });
    const max = Math.max(...counts, 1);
    this.weekDays = counts.map((count, i) => {
      const d = new Date(today); d.setDate(today.getDate() - (6 - i));
      return { label: labels[d.getDay()], count, pct: (count / max) * 100 };
    });
  }

  getProgress(g: any): number {
    if (!g.target) return 0;
    return Math.min(100, Math.round((g.current / g.target) * 100));
  }
}
