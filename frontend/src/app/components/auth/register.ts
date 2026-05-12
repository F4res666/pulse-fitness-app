import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card fade-up">
        <a routerLink="/" class="back-link"><i class="bi bi-arrow-left"></i> Back</a>
        <div class="auth-logo display">PULSE<span> FITNESS</span></div>
        <h2>Create your account</h2>
        <p class="auth-sub">Start your fitness journey today</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="row-2">
            <div class="field">
              <label class="ft-label">Full Name *</label>
              <input formControlName="name" class="ft-input" placeholder="John Doe">
              <span class="err" *ngIf="f['name'].invalid && f['name'].touched">Required</span>
            </div>
            <div class="field">
              <label class="ft-label">Email *</label>
              <input formControlName="email" type="email" class="ft-input" placeholder="you@example.com">
              <span class="err" *ngIf="f['email'].invalid && f['email'].touched">Valid email required</span>
            </div>
          </div>

          <div class="field">
            <label class="ft-label">Password *</label>
            <input formControlName="password" type="password" class="ft-input" placeholder="Min. 6 characters">
            <span class="err" *ngIf="f['password'].invalid && f['password'].touched">Min. 6 characters</span>
          </div>

          <div class="section-label">Physical Stats</div>
          <div class="row-3">
            <div class="field">
              <label class="ft-label">Age</label>
              <input formControlName="age" type="number" class="ft-input" placeholder="25">
            </div>
            <div class="field">
              <label class="ft-label">Weight (kg)</label>
              <input formControlName="weight" type="number" class="ft-input" placeholder="70">
            </div>
            <div class="field">
              <label class="ft-label">Height (cm)</label>
              <input formControlName="height" type="number" class="ft-input" placeholder="175">
            </div>
          </div>

          <div class="row-2">
            <div class="field">
              <label class="ft-label">Gender</label>
              <select formControlName="gender" class="ft-input">
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div class="field">
              <label class="ft-label">Fitness Goal</label>
              <select formControlName="fitnessGoal" class="ft-input">
                <option value="general_fitness">General Fitness</option>
                <option value="lose_weight">Lose Weight</option>
                <option value="build_muscle">Build Muscle</option>
                <option value="improve_endurance">Improve Endurance</option>
                <option value="maintain">Maintain</option>
              </select>
            </div>
          </div>

          <div *ngIf="error" class="ft-alert ft-alert-error"><i class="bi bi-exclamation-circle me-2"></i>{{ error }}</div>
          <button type="submit" class="btn-ft w-100" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-switch">Already a member? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--bg); padding:2rem; }
    .auth-card { background:var(--bg-2); border:1px solid var(--border); border-radius:16px; padding:2.5rem; width:100%; max-width:560px; }
    .back-link { color:var(--text-3); text-decoration:none; font-size:.82rem; display:inline-flex; align-items:center; gap:.35rem; margin-bottom:1.5rem; transition:color .15s; }
    .back-link:hover { color:var(--blue-light); }
    .auth-logo { font-size:1.6rem; color:var(--blue); margin-bottom:1.25rem; letter-spacing:3px; }
    .auth-logo span { color:var(--text-2); }
    h2 { font-size:1.5rem; margin-bottom:.25rem; }
    .auth-sub { color:var(--text-2); font-size:.875rem; margin-bottom:1.75rem; }
    .row-2 { display:grid; grid-template-columns:1fr 1fr; gap:.85rem; }
    .row-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:.85rem; }
    .field { margin-bottom:1rem; }
    .section-label { font-size:.72rem; font-weight:600; text-transform:uppercase; letter-spacing:.8px; color:var(--blue-light); margin:1.25rem 0 .75rem; border-top:1px solid var(--border); padding-top:1rem; }
    .err { font-size:.72rem; color:var(--danger); margin-top:.25rem; display:block; }
    .btn-ft { margin-top:.75rem; justify-content:center; }
    .w-100 { width:100%; }
    .auth-switch { text-align:center; margin-top:1.25rem; font-size:.875rem; color:var(--text-2); }
    .auth-switch a { color:var(--blue-light); text-decoration:none; }
    .auth-switch a:hover { text-decoration:underline; }
    .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .6s linear infinite; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @media(max-width:500px) { .row-2,.row-3 { grid-template-columns:1fr; } }
  `]
})
export class RegisterComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      age: [null], weight: [null], height: [null],
      gender: [''], fitnessGoal: ['general_fitness']
    });
  }

  get f() { return this.form.controls; }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading = true; this.error = '';
    this.auth.register(this.form.value).subscribe({
      next: () => { this.loading = false; this.router.navigate(['/dashboard']); },
      error: err => { this.error = err.error?.message || 'Registration failed'; this.loading = false; }
    });
  }
}
