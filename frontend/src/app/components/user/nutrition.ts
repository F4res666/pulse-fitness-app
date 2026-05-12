import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-nutrition',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div>
      <div class="page-header">
        <h1>NUTRITION</h1>
        <p>Track your daily food intake and macros</p>
      </div>

      <div class="macro-grid" *ngIf="logs.length > 0">
        <div class="macro-card">
          <div class="macro-val">{{ todayTotals.calories }}</div>
          <div class="macro-label">Calories Today</div>
        </div>
        <div class="macro-card" style="--mc:#3b82f6">
          <div class="macro-val">{{ todayTotals.protein }}g</div>
          <div class="macro-label">Protein</div>
        </div>
        <div class="macro-card" style="--mc:#f59e0b">
          <div class="macro-val">{{ todayTotals.carbs }}g</div>
          <div class="macro-label">Carbs</div>
        </div>
        <div class="macro-card" style="--mc:#a78bfa">
          <div class="macro-val">{{ todayTotals.fat }}g</div>
          <div class="macro-label">Fat</div>
        </div>
      </div>

      <div class="layout">
        <div class="ft-card p-4">
          <h5 style="margin-bottom:1.25rem;font-size:.95rem;font-weight:600">
            <i class="bi bi-plus-circle" style="color:var(--blue-light);margin-right:.4rem"></i>Log Meal
          </h5>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label class="ft-label">Meal Type</label>
              <select formControlName="meal" class="ft-input">
                <option value="Breakfast">Breakfast</option>
                <option value="Lunch">Lunch</option>
                <option value="Dinner">Dinner</option>
                <option value="Snack">Snack</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div class="field">
              <label class="ft-label">Food Description *</label>
              <input formControlName="food" class="ft-input" placeholder="e.g. Grilled chicken + salad">
              <span *ngIf="form.get('food')?.invalid && form.get('food')?.touched" style="color:var(--danger);font-size:.75rem">Food description required</span>
            </div>
            <div class="field">
              <label class="ft-label">Calories</label>
              <input formControlName="calories" type="number" class="ft-input" placeholder="400">
            </div>
            <div class="row-3">
              <div class="field">
                <label class="ft-label">Protein (g)</label>
                <input formControlName="protein" type="number" class="ft-input" placeholder="30">
              </div>
              <div class="field">
                <label class="ft-label">Carbs (g)</label>
                <input formControlName="carbs" type="number" class="ft-input" placeholder="40">
              </div>
              <div class="field">
                <label class="ft-label">Fat (g)</label>
                <input formControlName="fat" type="number" class="ft-input" placeholder="10">
              </div>
            </div>
            <div *ngIf="success" class="ft-alert ft-alert-success"><i class="bi bi-check-circle"></i> Meal logged!</div>
            <div *ngIf="errorMsg" class="ft-alert ft-alert-error"><i class="bi bi-exclamation-circle"></i> {{ errorMsg }}</div>
            <button type="submit" class="btn-ft w-100" [disabled]="loading">
              <span *ngIf="loading" class="spinner"></span>
              <i *ngIf="!loading" class="bi bi-egg-fried"></i>
              {{ loading ? 'Saving...' : 'Log Meal' }}
            </button>
          </form>
        </div>

        <div class="ft-card">
          <div style="padding:1.25rem 1.5rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.5rem">
            <span style="font-weight:600;font-size:.95rem">Food Log</span>
            <span class="badge-blue">{{ logs.length }}</span>
          </div>
          <div *ngIf="logs.length === 0" class="empty-state">
            <i class="bi bi-egg-fried"></i><p>No meals logged yet</p>
          </div>
          <table class="ft-table" *ngIf="logs.length > 0">
            <thead>
              <tr><th>Meal</th><th>Food</th><th>Calories</th><th>Protein</th><th>Carbs</th><th>Fat</th><th>Date</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let n of logs">
                <td><span class="badge-blue">{{ n.meal }}</span></td>
                <td style="color:var(--text);font-weight:500">{{ n.food }}</td>
                <td><span class="badge-yellow">{{ n.calories }}</span></td>
                <td style="color:#60a5fa">{{ n.protein }}g</td>
                <td style="color:#fbbf24">{{ n.carbs }}g</td>
                <td style="color:#c084fc">{{ n.fat }}g</td>
                <td>{{ n.date | date:'MMM d' }}</td>
                <td><button class="btn-ft-danger" (click)="delete(n.id)"><i class="bi bi-trash"></i></button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .macro-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; margin-bottom:1.75rem; }
    .macro-card { --mc:#22c55e; background:var(--bg-2); border:1px solid var(--border); border-radius:12px; padding:1.25rem; border-top:2px solid var(--mc); }
    .macro-val { font-family:'Bebas Neue',sans-serif; font-size:2rem; color:#fff; letter-spacing:1px; }
    .macro-label { font-size:.72rem; text-transform:uppercase; letter-spacing:.8px; color:var(--text-3); margin-top:.2rem; }
    .layout { display:grid; grid-template-columns:300px 1fr; gap:1.25rem; }
    .row-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:.75rem; }
    .field { margin-bottom:.9rem; }
    .w-100 { width:100%; justify-content:center; }
    .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .6s linear infinite; display:inline-block; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @media(max-width:900px) { .macro-grid { grid-template-columns:1fr 1fr; } .layout { grid-template-columns:1fr; } }
  `]
})
export class NutritionComponent implements OnInit {
  form: FormGroup;
  logs: any[] = [];
  loading = false;
  success = false;
  errorMsg = '';
  userId = 0;

  get todayTotals() {
    const today = new Date().toDateString();
    const todayLogs = this.logs.filter(n => new Date(n.date).toDateString() === today);
    return {
      calories: todayLogs.reduce((s, n) => s + (n.calories || 0), 0),
      protein:  todayLogs.reduce((s, n) => s + (n.protein  || 0), 0),
      carbs:    todayLogs.reduce((s, n) => s + (n.carbs    || 0), 0),
      fat:      todayLogs.reduce((s, n) => s + (n.fat      || 0), 0)
    };
  }

  constructor(private fb: FormBuilder, private auth: AuthService, private fitness: FitnessService) {
    this.form = this.fb.group({
      meal:     ['Breakfast'],
      food:     ['', Validators.required],
      calories: [null],
      protein:  [null],
      carbs:    [null],
      fat:      [null]
    });
  }

  ngOnInit(): void {
    this.userId = this.auth.currentUser!.id;
    this.load();
  }

  load(): void {
    this.fitness.getNutrition(this.userId).subscribe({
      next: n => this.logs = [...n].reverse(),
      error: () => this.errorMsg = 'Could not load meals. Is the backend running?'
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.success = false;
    const payload = {
      userId:   this.userId,
      meal:     this.form.value.meal || 'Other',
      food:     this.form.value.food,
      calories: Number(this.form.value.calories) || 0,
      protein:  Number(this.form.value.protein)  || 0,
      carbs:    Number(this.form.value.carbs)    || 0,
      fat:      Number(this.form.value.fat)      || 0
    };
    this.fitness.addNutrition(payload).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.form.reset({ meal: 'Breakfast' });
        this.load();
        setTimeout(() => this.success = false, 3000);
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to save. Make sure backend is running on port 3000.';
      }
    });
  }

  delete(id: number): void {
    if (confirm('Delete this entry?')) {
      this.fitness.deleteNutrition(id).subscribe({
        next: () => this.load(),
        error: () => alert('Could not delete. Try again.')
      });
    }
  }
}
