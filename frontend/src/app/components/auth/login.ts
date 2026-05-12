import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card fade-up">
        <a routerLink="/" class="back-link"><i class="bi bi-arrow-left"></i> Back</a>
        <div class="auth-logo display">PULSE<span> FITNESS</span></div>
        <h2>Welcome back</h2>
        <p class="auth-sub">Sign in to your member account</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label class="ft-label">Email</label>
            <input formControlName="email" type="email" class="ft-input" placeholder="you@example.com">
          </div>
          <div class="field">
            <label class="ft-label">Password</label>
            <input formControlName="password" type="password" class="ft-input" placeholder="••••••••">
          </div>
          <div *ngIf="error" class="ft-alert ft-alert-error"><i class="bi bi-exclamation-circle me-2"></i>{{ error }}</div>
          <button type="submit" class="btn-ft w-100" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="auth-hint">
          <span style="color:var(--text-3);font-size:.8rem">Demo: alex&#64;pulse.com / alex123</span>
        </div>

        <p class="auth-switch">Don't have an account? <a routerLink="/register">Sign up</a></p>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--bg); padding:2rem; }
    .auth-wrap::before { content:''; position:fixed; top:-200px; left:50%; transform:translateX(-50%); width:500px; height:500px; background:radial-gradient(circle,rgba(59,130,246,.06) 0%,transparent 70%); pointer-events:none; }
    .auth-card { background:var(--bg-2); border:1px solid var(--border); border-radius:16px; padding:2.5rem; width:100%; max-width:420px; position:relative; }
    .back-link { color:var(--text-3); text-decoration:none; font-size:.82rem; display:inline-flex; align-items:center; gap:.35rem; margin-bottom:1.5rem; transition:color .15s; }
    .back-link:hover { color:var(--blue-light); }
    .auth-logo { font-size:1.6rem; color:var(--blue); margin-bottom:1.25rem; letter-spacing:3px; }
    .auth-logo span { color:var(--text-2); }
    h2 { font-size:1.5rem; margin-bottom:.25rem; }
    .auth-sub { color:var(--text-2); font-size:.875rem; margin-bottom:1.75rem; }
    .field { margin-bottom:1.1rem; }
    .btn-ft { margin-top:.5rem; justify-content:center; }
    .w-100 { width:100%; }
    .auth-hint { margin-top:1rem; text-align:center; }
    .auth-switch { text-align:center; margin-top:1.25rem; font-size:.875rem; color:var(--text-2); }
    .auth-switch a { color:var(--blue-light); text-decoration:none; }
    .auth-switch a:hover { text-decoration:underline; }
    .spinner { width:14px; height:14px; border:2px solid rgba(255,255,255,.3); border-top-color:#fff; border-radius:50%; animation:spin .6s linear infinite; display:inline-block; }
    @keyframes spin { to { transform:rotate(360deg); } }
  `]
})
export class LoginComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({
      email:    ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true;
    this.error = '';
    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe({
      next: res => {
        this.loading = false;
        if (res.user.role === 'admin') {
          this.error = 'Admin accounts must use the Administrator login.';
          this.auth.logout();
          return;
        }
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.error = err.error?.message || 'Login failed. Check your credentials.';
        this.loading = false;
      }
    });
  }
}
