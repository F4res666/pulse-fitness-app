import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { FitnessService } from '../../services/fitness.service';

@Component({
  selector: 'app-exercises',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div>
      <div class="page-header">
        <h1>EXERCISES</h1>
        <p>Browse the exercise library — {{ filtered.length }} exercises</p>
      </div>

      <!-- Filters -->
      <div class="ft-card p-4 mb-4">
        <form [formGroup]="filterForm" class="filter-row">
          <div class="field">
            <label class="ft-label">Category</label>
            <select formControlName="category" class="ft-input" (change)="applyFilter()">
              <option value="">All Categories</option>
              <option value="Legs">Legs</option>
              <option value="Chest">Chest</option>
              <option value="Back">Back</option>
              <option value="Shoulders">Shoulders</option>
              <option value="Arms">Arms</option>
              <option value="Core">Core</option>
              <option value="Cardio">Cardio</option>
              <option value="Flexibility">Flexibility</option>
            </select>
          </div>
          <div class="field">
            <label class="ft-label">Difficulty</label>
            <select formControlName="difficulty" class="ft-input" (change)="applyFilter()">
              <option value="">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div class="field" style="flex:2">
            <label class="ft-label">Search</label>
            <input formControlName="search" class="ft-input" placeholder="Search exercises..." (input)="applyFilter()">
          </div>
        </form>
      </div>

      <!-- Grid -->
      <div class="ex-grid">
        <div *ngFor="let e of filtered" class="ft-card ex-card" [class.expanded]="selected?.id === e.id" (click)="toggle(e)">
          <div class="ex-header">
            <div class="ex-icon" [style.background]="catColor(e.category) + '18'" [style.color]="catColor(e.category)">
              <i [class]="catIcon(e.category)"></i>
            </div>
            <div class="ex-info">
              <div class="ex-name">{{ e.name }}</div>
              <div class="ex-meta">{{ e.muscle }}</div>
            </div>
            <div class="ex-badges">
              <span class="badge-{{ diffColor(e.difficulty) }}">{{ e.difficulty }}</span>
            </div>
          </div>
          <div class="ex-tags">
            <span class="ex-tag">{{ e.category }}</span>
            <span class="ex-tag">{{ e.equipment }}</span>
          </div>
          <!-- Expanded instructions -->
          <div class="ex-instructions" *ngIf="selected?.id === e.id">
            <div class="instr-label">How to perform</div>
            <p>{{ e.instructions }}</p>
          </div>
        </div>
      </div>

      <div *ngIf="filtered.length === 0" class="ft-card empty-state">
        <i class="bi bi-search"></i><p>No exercises match your filters</p>
      </div>
    </div>
  `,
  styles: [`
    .filter-row { display:flex; gap:.85rem; align-items:flex-end; }
    .field { flex:1; }
    .ex-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:1rem; }
    .ex-card { padding:1.25rem; cursor:pointer; transition:all .2s; }
    .ex-card.expanded { border-color:var(--blue); background:var(--bg-3); }
    .ex-header { display:flex; align-items:center; gap:.85rem; margin-bottom:.75rem; }
    .ex-icon { width:40px; height:40px; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:1.1rem; flex-shrink:0; }
    .ex-name { font-weight:600; font-size:.9rem; color:var(--text); }
    .ex-meta { font-size:.75rem; color:var(--text-3); margin-top:.1rem; }
    .ex-badges { margin-left:auto; }
    .ex-tags { display:flex; gap:.4rem; flex-wrap:wrap; }
    .ex-tag { font-size:.7rem; background:var(--bg-4); color:var(--text-3); padding:.15rem .55rem; border-radius:4px; }
    .ex-instructions { margin-top:1rem; padding-top:1rem; border-top:1px solid var(--border); }
    .instr-label { font-size:.72rem; font-weight:600; text-transform:uppercase; letter-spacing:.8px; color:var(--blue-light); margin-bottom:.5rem; }
    .ex-instructions p { font-size:.85rem; color:var(--text-2); line-height:1.6; }
    @media(max-width:600px) { .filter-row { flex-direction:column; } }
  `]
})
export class ExercisesComponent implements OnInit {
  exercises: any[] = [];
  filtered: any[] = [];
  selected: any = null;
  filterForm: FormGroup;

  constructor(private fitness: FitnessService, private fb: FormBuilder) {
    this.filterForm = this.fb.group({ category: [''], difficulty: [''], search: [''] });
  }

  ngOnInit(): void {
    this.fitness.getExercises().subscribe(e => { this.exercises = e; this.filtered = e; });
  }

  applyFilter(): void {
    const { category, difficulty, search } = this.filterForm.value;
    this.filtered = this.exercises.filter(e => {
      const okCat = !category || e.category === category;
      const okDiff = !difficulty || e.difficulty === difficulty;
      const okSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.muscle.toLowerCase().includes(search.toLowerCase());
      return okCat && okDiff && okSearch;
    });
  }

  toggle(e: any): void { this.selected = this.selected?.id === e.id ? null : e; }

  catColor(c: string): string {
    const m: Record<string,string> = { Legs:'#3b82f6', Chest:'#ef4444', Back:'#f59e0b', Shoulders:'#8b5cf6', Arms:'#06b6d4', Core:'#10b981', Cardio:'#f97316', Flexibility:'#ec4899' };
    return m[c] || '#3b82f6';
  }

  catIcon(c: string): string {
    const m: Record<string,string> = { Legs:'bi bi-person-standing', Chest:'bi bi-heart-pulse', Back:'bi bi-arrows-expand', Shoulders:'bi bi-person-arms-up', Arms:'bi bi-trophy', Core:'bi bi-bullseye', Cardio:'bi bi-lightning', Flexibility:'bi bi-flower1' };
    return m[c] || 'bi bi-lightning';
  }

  diffColor(d: string): string {
    return { Beginner:'green', Intermediate:'yellow', Advanced:'red' }[d] || 'blue';
  }
}
