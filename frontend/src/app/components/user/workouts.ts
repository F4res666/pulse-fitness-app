import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-workouts',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div>
      <div class="page-header">
        <h1>WORKOUTS</h1>
        <p>Log and track your training sessions</p>
      </div>

      <div class="layout">
        <!-- Log form -->
        <div class="ft-card p-4">
          <h5 style="margin-bottom:1.25rem;font-size:.95rem;font-weight:600">
            <i class="bi bi-plus-circle" style="color:var(--blue-light);margin-right:.4rem"></i>Log Workout
          </h5>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label class="ft-label">Exercise *</label>
              <input formControlName="exercise" class="ft-input" placeholder="e.g. Running, Bench Press">
              <span *ngIf="form.get('exercise')?.invalid && form.get('exercise')?.touched"
                style="color:var(--danger);font-size:.75rem">Exercise name is required</span>
            </div>
            <div class="row-2">
              <div class="field">
                <label class="ft-label">Duration (min)</label>
                <input formControlName="duration" type="number" class="ft-input" placeholder="30">
              </div>
              <div class="field">
                <label class="ft-label">Calories burned</label>
                <input formControlName="calories" type="number" class="ft-input" placeholder="200">
              </div>
            </div>
            <div class="row-3">
              <div class="field">
                <label class="ft-label">Sets</label>
                <input formControlName="sets" type="number" class="ft-input" placeholder="4">
              </div>
              <div class="field">
                <label class="ft-label">Reps</label>
                <input formControlName="reps" type="number" class="ft-input" placeholder="10">
              </div>
              <div class="field">
                <label class="ft-label">Weight (kg)</label>
                <input formControlName="weight" type="number" class="ft-input" placeholder="80">
              </div>
            </div>
            <div class="field">
              <label class="ft-label">Notes</label>
              <input formControlName="notes" class="ft-input" placeholder="How did it feel?">
            </div>

            <div *ngIf="success" class="ft-alert ft-alert-success">
              <i class="bi bi-check-circle"></i> Workout saved successfully!
            </div>
            <div *ngIf="errorMsg" class="ft-alert ft-alert-error">
              <i class="bi bi-exclamation-circle"></i> {{ errorMsg }}
            </div>

            <button type="submit" class="btn-ft w-100" [disabled]="loading">
              <span *ngIf="loading" class="spinner"></span>
              <i *ngIf="!loading" class="bi bi-check-lg"></i>
              {{ loading ? 'Saving...' : 'Save Workout' }}
            </button>
          </form>
        </div>

        <!-- Workout history -->
        <div class="ft-card">
          <div style="padding:1.25rem 1.5rem;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:.5rem">
            <span style="font-weight:600;font-size:.95rem">Workout History</span>
            <span class="badge-blue">{{ logs.length }}</span>
          </div>
          <div *ngIf="logs.length === 0" class="empty-state">
            <i class="bi bi-lightning"></i>
            <p>No workouts logged yet. Add your first one!</p>
          </div>
          <table class="ft-table" *ngIf="logs.length > 0">
            <thead>
              <tr><th>Exercise</th><th>Duration</th><th>Calories</th><th>Sets×Reps</th><th>Date</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let w of logs">
                <td style="color:var(--text);font-weight:500">{{ w.exercise }}</td>
                <td>{{ w.duration }} min</td>
                <td><span class="badge-yellow">{{ w.calories }} kcal</span></td>
                <td>{{ w.sets ? w.sets + '×' + w.reps : '—' }}</td>
                <td>{{ w.date | date:'MMM d, y' }}</td>
                <td>
                  <button class="btn-ft-danger" (click)="delete(w.id)">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .layout { display:grid; grid-template-columns:340px 1fr; gap:1.25rem; }
    .row-2 { display:grid; grid-template-columns:1fr 1fr; gap:.75rem; }
    .row-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:.75rem; }
    .field { margin-bottom:.9rem; }
    .w-100 { width:100%; justify-content:center; }
    .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .6s linear infinite; display:inline-block; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @media(max-width:768px) { .layout { grid-template-columns:1fr; } }
  `]
})
export class WorkoutsComponent implements OnInit {
  form: FormGroup;
  logs: any[] = [];
  loading = false;
  success = false;
  errorMsg = '';
  userId = 0;

  constructor(private fb: FormBuilder, private auth: AuthService, private fitness: FitnessService) {
    this.form = this.fb.group({
      exercise: ['', Validators.required],
      duration: [null], calories: [null],
      sets: [null], reps: [null], weight: [null], notes: ['']
    });
  }

  ngOnInit(): void {
    this.userId = this.auth.currentUser!.id;
    this.load();
  }

  load(): void {
    this.fitness.getWorkouts(this.userId).subscribe({
      next: w => this.logs = [...w].reverse(),
      error: () => this.errorMsg = 'Could not load workouts. Is the backend running?'
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true;
    this.errorMsg = '';
    this.success = false;
    const payload = {
      userId: this.userId,
      exercise: this.form.value.exercise,
      duration: Number(this.form.value.duration) || 0,
      calories: Number(this.form.value.calories) || 0,
      sets: this.form.value.sets ? Number(this.form.value.sets) : null,
      reps: this.form.value.reps ? Number(this.form.value.reps) : null,
      weight: this.form.value.weight ? Number(this.form.value.weight) : null,
      notes: this.form.value.notes || ''
    };
    this.fitness.addWorkout(payload).subscribe({
      next: () => {
        this.loading = false;
        this.success = true;
        this.form.reset();
        this.load();
        setTimeout(() => this.success = false, 3000);
      },
      error: err => {
        this.loading = false;
        this.errorMsg = err.error?.message || 'Failed to save workout. Make sure the backend is running on port 3000.';
      }
    });
  }

  delete(id: number): void {
    if (confirm('Delete this workout?')) {
      this.fitness.deleteWorkout(id).subscribe({
        next: () => this.load(),
        error: () => alert('Could not delete. Try again.')
      });
    }
  }
}

