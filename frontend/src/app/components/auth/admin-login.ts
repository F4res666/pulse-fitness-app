import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-wrap">
      <div class="auth-card fade-up">
        <a routerLink="/" class="back-link"><i class="bi bi-arrow-left"></i> Back</a>
        <div class="shield-icon"><i class="bi bi-shield-lock-fill"></i></div>
        <h2>Admin Access</h2>
        <p class="auth-sub">Restricted to platform administrators only</p>

        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label class="ft-label">Admin Email</label>
            <input formControlName="email" type="email" class="ft-input" placeholder="admin@fittrack.com">
          </div>
          <div class="field">
            <label class="ft-label">Password</label>
            <input formControlName="password" type="password" class="ft-input" placeholder="••••••••">
          </div>
          <div *ngIf="error" class="ft-alert ft-alert-error"><i class="bi bi-exclamation-circle me-2"></i>{{ error }}</div>
          <button type="submit" class="btn-admin w-100" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Verifying...' : 'Access Admin Panel' }}
          </button>
        </form>
        <div class="auth-hint">
          <span style="color:var(--text-3);font-size:.8rem">Demo: admin&#64;pulse.com / admin123</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height:100vh; display:flex; align-items:center; justify-content:center; background:var(--bg); padding:2rem; }
    .auth-card { background:var(--bg-2); border:1px solid rgba(245,158,11,.2); border-radius:16px; padding:2.5rem; width:100%; max-width:420px; }
    .back-link { color:var(--text-3); text-decoration:none; font-size:.82rem; display:inline-flex; align-items:center; gap:.35rem; margin-bottom:1.5rem; transition:color .15s; }
    .back-link:hover { color:var(--blue-light); }
    .shield-icon { font-size:2.5rem; color:#fbbf24; margin-bottom:1rem; }
    h2 { font-size:1.5rem; margin-bottom:.25rem; }
    .auth-sub { color:var(--text-2); font-size:.875rem; margin-bottom:1.75rem; }
    .field { margin-bottom:1.1rem; }
    .btn-admin { background:rgba(245,158,11,.85); color:#000; border:none; border-radius:8px; padding:.6rem 1.4rem; font-weight:700; font-size:.875rem; cursor:pointer; transition:all .15s; display:flex; align-items:center; justify-content:center; gap:.4rem; }
    .btn-admin:hover { background:#fbbf24; }
    .w-100 { width:100%; }
    .auth-hint { margin-top:1rem; text-align:center; }
    .spinner { width:14px; height:14px; border:2px solid rgba(0,0,0,.3); border-top-color:#000; border-radius:50%; animation:spin .6s linear infinite; }
    @keyframes spin { to { transform:rotate(360deg); } }
  `]
})
export class AdminLoginComponent {
  form: FormGroup;
  loading = false;
  error = '';

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.form = this.fb.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading = true; this.error = '';
    const { email, password } = this.form.value;
    this.auth.login(email, password).subscribe({
      next: res => {
        this.loading = false;
        if (res.user.role !== 'admin') { this.error = 'This account does not have admin privileges.'; this.auth.logout(); return; }
        this.router.navigate(['/admin']);
      },
      error: err => { this.error = err.error?.message || 'Login failed'; this.loading = false; }
    });
  }
}
