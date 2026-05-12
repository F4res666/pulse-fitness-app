import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  template: `
    <div>
      <div class="page-header">
        <h1>ADMIN PANEL</h1>
        <p>Manage users and monitor platform activity</p>
      </div>

      <!-- Stats -->
      <div class="stats-grid" *ngIf="stats">
        <div class="stat-card">
          <div class="value">{{ stats.totalUsers }}</div>
          <div class="label">Total Members</div>
          <div class="icon"><i class="bi bi-people"></i></div>
        </div>
        <div class="stat-card" style="--accent:#22c55e">
          <div class="value">{{ stats.totalWorkouts }}</div>
          <div class="label">Workouts Logged</div>
          <div class="icon"><i class="bi bi-lightning-charge"></i></div>
        </div>
        <div class="stat-card" style="--accent:#f59e0b">
          <div class="value">{{ stats.totalGoals }}</div>
          <div class="label">Goals Set</div>
          <div class="icon"><i class="bi bi-trophy"></i></div>
        </div>
        <div class="stat-card" style="--accent:#a78bfa">
          <div class="value">{{ stats.totalNutritionLogs }}</div>
          <div class="label">Nutrition Entries</div>
          <div class="icon"><i class="bi bi-egg-fried"></i></div>
        </div>
      </div>

      <!-- Users table -->
      <div class="ft-card">
        <div style="padding:1.25rem 1.5rem;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">
          <div>
            <span style="font-weight:600;font-size:.95rem">All Members</span>
            <span class="badge-blue" style="margin-left:.5rem">{{ users.length }}</span>
          </div>
          <input [(ngModel)]="search" class="ft-input" style="width:220px;height:34px;font-size:.82rem" placeholder="Search users...">
        </div>

        <div *ngIf="users.length === 0" class="empty-state">
          <i class="bi bi-people"></i><p>No users found</p>
        </div>

        <table class="ft-table" *ngIf="filtered.length > 0">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Goal</th><th>Age</th><th>Weight</th><th>Joined</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let u of filtered">
              <td>
                <div class="user-name-cell">
                  <div class="mini-avatar">{{ u.name.charAt(0).toUpperCase() }}</div>
                  <span style="color:var(--text);font-weight:500">{{ u.name }}</span>
                </div>
              </td>
              <td>{{ u.email }}</td>
              <td><span class="badge-blue">{{ formatGoal(u.fitnessGoal) }}</span></td>
              <td>{{ u.age ?? '—' }}</td>
              <td>{{ u.weight ? u.weight + ' kg' : '—' }}</td>
              <td>{{ u.createdAt | date:'MMM d, y' }}</td>
              <td>
                <div class="action-btns">
                  <button class="btn-ft" style="padding:.35rem .75rem;font-size:.78rem" (click)="openEdit(u)">
                    <i class="bi bi-pencil"></i> Edit
                  </button>
                  <button class="btn-ft-danger" (click)="deleteUser(u.id)" *ngIf="u.role !== 'admin'">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Edit modal overlay -->
    <div class="modal-overlay" *ngIf="editingUser" (click)="closeEdit()">
      <div class="modal-box ft-card p-4" (click)="$event.stopPropagation()">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem">
          <h5 style="margin:0;font-size:.95rem;font-weight:600">Edit User — {{ editingUser.name }}</h5>
          <button style="background:none;border:none;color:var(--text-3);cursor:pointer;font-size:1.2rem" (click)="closeEdit()">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>
        <form [formGroup]="editForm" (ngSubmit)="saveEdit()">
          <div class="row-2">
            <div class="field"><label class="ft-label">Name</label><input formControlName="name" class="ft-input"></div>
            <div class="field"><label class="ft-label">Age</label><input formControlName="age" type="number" class="ft-input"></div>
          </div>
          <div class="row-2">
            <div class="field"><label class="ft-label">Weight (kg)</label><input formControlName="weight" type="number" class="ft-input"></div>
            <div class="field"><label class="ft-label">Height (cm)</label><input formControlName="height" type="number" class="ft-input"></div>
          </div>
          <div class="row-2">
            <div class="field">
              <label class="ft-label">Gender</label>
              <select formControlName="gender" class="ft-input">
                <option value="">—</option>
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
          <div *ngIf="editSuccess" class="ft-alert ft-alert-success"><i class="bi bi-check-circle me-2"></i>User updated!</div>
          <div style="display:flex;gap:.5rem;margin-top:.5rem">
            <button type="submit" class="btn-ft" style="flex:1;justify-content:center">Save Changes</button>
            <button type="button" class="btn-ft-ghost" (click)="closeEdit()">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; margin-bottom:1.75rem; }
    .stat-card { --accent:var(--blue); }
    .stat-card::before { background:var(--accent); }
    .user-name-cell { display:flex; align-items:center; gap:.6rem; }
    .mini-avatar { width:28px; height:28px; background:var(--blue); border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:.75rem; font-weight:700; flex-shrink:0; }
    .action-btns { display:flex; gap:.4rem; }
    .row-2 { display:grid; grid-template-columns:1fr 1fr; gap:.75rem; }
    .field { margin-bottom:.9rem; }
    .modal-overlay { position:fixed; inset:0; background:rgba(0,0,0,.65); display:flex; align-items:center; justify-content:center; z-index:1000; padding:1rem; }
    .modal-box { width:100%; max-width:520px; }
    @media(max-width:900px) { .stats-grid { grid-template-columns:1fr 1fr; } }
  `]
})
export class AdminComponent implements OnInit {
  users: any[] = [];
  stats: any = null;
  search = '';
  editingUser: any = null;
  editForm: FormGroup;
  editSuccess = false;

  get filtered(): any[] {
    if (!this.search) return this.users;
    const s = this.search.toLowerCase();
    return this.users.filter(u => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
  }

  constructor(private fitness: FitnessService, private fb: FormBuilder) {
    this.editForm = this.fb.group({ name: [''], age: [null], weight: [null], height: [null], gender: [''], fitnessGoal: [''] });
  }

  ngOnInit(): void {
    this.fitness.getAllUsers().subscribe(u => this.users = u.filter(x => x.role !== 'admin'));
    this.fitness.getAdminStats().subscribe(s => this.stats = s);
  }

  formatGoal(g: string): string {
    const m: Record<string,string> = { general_fitness:'General', lose_weight:'Lose Weight', build_muscle:'Build Muscle', improve_endurance:'Endurance', maintain:'Maintain' };
    return m[g] || g || '—';
  }

  openEdit(u: any): void {
    this.editingUser = u;
    this.editForm.patchValue({ name: u.name, age: u.age, weight: u.weight, height: u.height, gender: u.gender, fitnessGoal: u.fitnessGoal });
  }

  saveEdit(): void {
    this.fitness.updateUser(this.editingUser.id, this.editForm.value).subscribe(updated => {
      Object.assign(this.editingUser, updated);
      this.editSuccess = true;
      setTimeout(() => { this.editSuccess = false; this.closeEdit(); }, 1500);
    });
  }

  closeEdit(): void { this.editingUser = null; this.editSuccess = false; }

  deleteUser(id: number): void {
    if (confirm('Permanently delete this user?')) {
      this.fitness.deleteUser(id).subscribe(() => {
        this.users = this.users.filter(u => u.id !== id);
        this.stats.totalUsers--;
      });
    }
  }
}
