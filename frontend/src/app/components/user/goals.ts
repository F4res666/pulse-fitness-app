import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-goals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <h1>GOALS</h1>
        <p>Set targets, track progress, celebrate wins</p>
      </div>
      <div class="layout">
        <div class="ft-card p-4">
          <h5 style="margin-bottom:1.25rem;font-size:.95rem;font-weight:600">
            <i class="bi bi-plus-circle" style="color:var(--blue-light);margin-right:.4rem"></i>New Goal
          </h5>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label class="ft-label">Goal Title *</label>
              <input formControlName="title" class="ft-input" placeholder="e.g. Lose 5kg, Run 10K">
              <span *ngIf="form.get('title')?.invalid && form.get('title')?.touched" style="color:var(--danger);font-size:.75rem">Title is required</span>
            </div>
            <div class="field">
              <label class="ft-label">Type</label>
              <select formControlName="type" class="ft-input">
                <option value="weight">Weight</option>
                <option value="cardio">Cardio</option>
                <option value="strength">Strength</option>
                <option value="nutrition">Nutrition</option>
                <option value="general">General</option>
              </select>
            </div>
            <div class="row-2">
              <div class="field">
                <label class="ft-label">Target *</label>
                <input formControlName="target" type="number" class="ft-input" placeholder="10">
              </div>
              <div class="field">
                <label class="ft-label">Current value</label>
                <input formControlName="current" type="number" class="ft-input" placeholder="0">
              </div>
            </div>
            <div class="row-2">
              <div class="field">
                <label class="ft-label">Unit</label>
                <input formControlName="unit" class="ft-input" placeholder="kg / km / reps">
              </div>
              <div class="field">
                <label class="ft-label">Deadline</label>
                <input formControlName="deadline" type="date" class="ft-input">
              </div>
            </div>
            <div *ngIf="success" class="ft-alert ft-alert-success"><i class="bi bi-check-circle"></i> Goal added!</div>
            <div *ngIf="errorMsg" class="ft-alert ft-alert-error"><i class="bi bi-exclamation-circle"></i> {{ errorMsg }}</div>
            <button type="submit" class="btn-ft w-100" [disabled]="loading">
              <span *ngIf="loading" class="spinner"></span>
              <i *ngIf="!loading" class="bi bi-flag"></i>
              {{ loading ? 'Saving...' : 'Add Goal' }}
            </button>
          </form>
        </div>
        <div>
          <div *ngIf="goals.length === 0" class="ft-card empty-state">
            <i class="bi bi-trophy"></i><p>No goals yet. Set your first one!</p>
          </div>
          <div *ngFor="let g of goals" class="ft-card goal-card p-4">
            <div class="goal-header">
              <div>
                <span class="goal-title">{{ g.title }}</span>
                <span class="badge-blue" style="margin-left:.5rem;font-size:.7rem">{{ g.type }}</span>
              </div>
              <div class="goal-actions">
                <span *ngIf="g.achieved" class="badge-green"><i class="bi bi-check-lg"></i> Achieved!</span>
                <button class="btn-ft-danger" (click)="delete(g.id)"><i class="bi bi-trash"></i></button>
              </div>
            </div>
            <div class="goal-progress-info">
              <span style="font-size:.8rem;color:var(--text-2)">{{ g.current }} / {{ g.target }} {{ g.unit }}</span>
              <span style="font-size:.8rem;color:var(--text-3)">{{ getProgress(g) }}%</span>
            </div>
            <div class="ft-progress" style="height:10px;margin:.5rem 0">
              <div class="ft-progress-bar" [style.width.%]="getProgress(g)"
                [style.background]="g.achieved ? 'var(--success)' : 'linear-gradient(90deg,var(--blue),var(--blue-light))'">
              </div>
            </div>
            <div *ngIf="g.deadline" style="font-size:.75rem;color:var(--text-3);margin-top:.35rem">
              <i class="bi bi-calendar3"></i> Due {{ g.deadline | date:'MMM d, y' }}
            </div>
            <div class="update-row" *ngIf="!g.achieved">
              <input type="number" [(ngModel)]="g._newVal" class="ft-input" style="height:34px;font-size:.8rem" placeholder="Update current value">
              <button class="btn-ft" style="padding:.4rem .9rem;font-size:.8rem;white-space:nowrap" (click)="update(g)">
                <i class="bi bi-arrow-up-circle"></i> Update
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout { display:grid; grid-template-columns:300px 1fr; gap:1.25rem; }
    .row-2 { display:grid; grid-template-columns:1fr 1fr; gap:.75rem; }
    .field { margin-bottom:.9rem; }
    .w-100 { width:100%; justify-content:center; }
    .goal-card { margin-bottom:1rem; }
    .goal-header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:.75rem; }
    .goal-title { font-weight:600; font-size:.95rem; color:var(--text); }
    .goal-actions { display:flex; align-items:center; gap:.5rem; }
    .goal-progress-info { display:flex; justify-content:space-between; }
    .update-row { display:flex; gap:.5rem; margin-top:.85rem; }
    .update-row .ft-input { flex:1; }
    .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .6s linear infinite; display:inline-block; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @media(max-width:768px) { .layout { grid-template-columns:1fr; } }
  `]
})
export class GoalsComponent implements OnInit {
  form: FormGroup;
  goals: any[] = [];
  loading = false;
  success = false;
  errorMsg = '';
  userId = 0;

  constructor(private fb: FormBuilder, private auth: AuthService, private fitness: FitnessService) {
    this.form = this.fb.group({
      title:    ['', Validators.required],
      type:     ['general'],
      target:   [null, Validators.required],
      current:  [0],
      unit:     [''],
      deadline: ['']
    });
  }

  ngOnInit(): void {
    this.userId = this.auth.currentUser!.id;
    this.load();
  }

  load(): void {
    this.fitness.getGoals(this.userId).subscribe({
      next: g => this.goals = g,
      error: () => this.errorMsg = 'Could not load goals. Is the backend running?'
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.success = false;
    const payload = {
      userId:   this.userId,
      title:    this.form.value.title,
      type:     this.form.value.type || 'general',
      target:   Number(this.form.value.target),
      current:  Number(this.form.value.current) || 0,
      unit:     this.form.value.unit || '',
      deadline: this.form.value.deadline || null
    };
    this.fitness.addGoal(payload).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.form.reset({ type: 'general', current: 0 });
        this.load();
        setTimeout(() => this.success = false, 3000);
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to save. Make sure backend is running on port 3000.';
      }
    });
  }

  update(g: any): void {
    if (g._newVal == null || g._newVal === '') return;
    this.fitness.updateGoal(g.id, { current: Number(g._newVal) }).subscribe({
      next: () => { g._newVal = null; this.load(); },
      error: () => alert('Could not update goal. Try again.')
    });
  }

  delete(id: number): void {
    if (confirm('Delete this goal?')) {
      this.fitness.deleteGoal(id).subscribe({
        next: () => this.load(),
        error: () => alert('Could not delete. Try again.')
      });
    }
  }

  getProgress(g: any): number {
    if (!g.target) return 0;
    return Math.min(100, Math.round((g.current / g.target) * 100));
  }
}
