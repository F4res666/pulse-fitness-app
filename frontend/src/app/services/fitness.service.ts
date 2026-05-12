import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { WorkoutLog, Goal, NutritionLog, Exercise, User } from '../models/models';

// ── Seed data ────────────────────────────────────────────────────────────────
const ago = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const now = new Date();

const SEED_WORKOUTS: any[] = [
  { id:1,  userId:2, exercise:'Running',       duration:35, sets:null, reps:null, weight:null, calories:310, date:ago(6), notes:'Morning run, felt great' },
  { id:2,  userId:2, exercise:'Bench Press',   duration:50, sets:4,    reps:10,   weight:75,   calories:220, date:ago(5), notes:'New personal best' },
  { id:3,  userId:2, exercise:'HIIT Sprints',  duration:25, sets:null, reps:null, weight:null, calories:380, date:ago(4), notes:'Brutal but worth it' },
  { id:4,  userId:2, exercise:'Deadlift',      duration:55, sets:5,    reps:5,    weight:100,  calories:290, date:ago(3), notes:'Focused on form' },
  { id:5,  userId:2, exercise:'Running',       duration:40, sets:null, reps:null, weight:null, calories:350, date:ago(2), notes:'6km steady pace' },
  { id:6,  userId:2, exercise:'Pull-up',       duration:30, sets:4,    reps:8,    weight:null, calories:180, date:ago(1), notes:'Getting easier' },
  { id:7,  userId:2, exercise:'Barbell Squat', duration:50, sets:4,    reps:8,    weight:90,   calories:270, date:now,    notes:'Leg day done!' },
  { id:8,  userId:3, exercise:'Yoga Flow',     duration:60, sets:null, reps:null, weight:null, calories:160, date:ago(5), notes:'Great for recovery' },
  { id:9,  userId:3, exercise:'Dumbbell Curl', duration:40, sets:4,    reps:12,   weight:14,   calories:190, date:ago(3), notes:'Arms burning!' },
  { id:10, userId:3, exercise:'Plank',         duration:20, sets:3,    reps:null, weight:null, calories:100, date:ago(1), notes:'90s each set' }
];

const SEED_GOALS: any[] = [
  { id:1, userId:2, title:'Lose 5kg',          type:'weight',   target:65,  current:53,  unit:'kg',       deadline:'2025-09-01', achieved:false },
  { id:2, userId:2, title:'Run 10K',            type:'cardio',   target:10,  current:6.5, unit:'km',       deadline:'2025-08-01', achieved:false },
  { id:3, userId:2, title:'Bench Press 100kg',  type:'strength', target:100, current:75,  unit:'kg',       deadline:'2025-10-01', achieved:false },
  { id:4, userId:2, title:'30 Workouts',        type:'general',  target:30,  current:18,  unit:'sessions', deadline:'2025-07-01', achieved:false },
  { id:5, userId:3, title:'Bench 60kg',         type:'strength', target:60,  current:45,  unit:'kg',       deadline:'2025-09-01', achieved:false },
  { id:6, userId:3, title:'Run 5K',             type:'cardio',   target:5,   current:5,   unit:'km',       deadline:'2025-06-01', achieved:true  }
];

const SEED_NUTRITION: any[] = [
  { id:1, userId:2, date:now,    meal:'Breakfast', food:'Oatmeal with banana & almonds',    calories:420, protein:14, carbs:68, fat:10 },
  { id:2, userId:2, date:now,    meal:'Lunch',     food:'Grilled chicken breast + salad',   calories:510, protein:48, carbs:22, fat:16 },
  { id:3, userId:2, date:now,    meal:'Snack',     food:'Protein shake + banana',           calories:280, protein:30, carbs:32, fat:4  },
  { id:4, userId:2, date:ago(1), meal:'Breakfast', food:'Scrambled eggs + toast',           calories:380, protein:22, carbs:38, fat:14 },
  { id:5, userId:2, date:ago(1), meal:'Lunch',     food:'Tuna pasta salad',                 calories:490, protein:40, carbs:52, fat:10 },
  { id:6, userId:2, date:ago(1), meal:'Dinner',    food:'Salmon fillet + sweet potato',     calories:560, protein:44, carbs:48, fat:18 },
  { id:7, userId:3, date:now,    meal:'Breakfast', food:'Greek yogurt + berries + granola', calories:340, protein:18, carbs:44, fat:8  },
  { id:8, userId:3, date:now,    meal:'Lunch',     food:'Quinoa bowl with avocado',         calories:460, protein:16, carbs:54, fat:18 },
  { id:9, userId:3, date:now,    meal:'Dinner',    food:'Beef stir-fry + brown rice',       calories:520, protein:36, carbs:58, fat:14 }
];

const EXERCISES: Exercise[] = [
  { id:1,  name:'Barbell Squat',   category:'Legs',        muscle:'Quadriceps',               equipment:'Barbell',    difficulty:'Intermediate', instructions:'Stand feet shoulder-width. Lower as if sitting. Drive through heels to stand.' },
  { id:2,  name:'Bench Press',     category:'Chest',       muscle:'Pectorals',                equipment:'Barbell',    difficulty:'Intermediate', instructions:'Lie on bench. Lower bar to chest, press up. Keep shoulder blades retracted.' },
  { id:3,  name:'Deadlift',        category:'Back',        muscle:'Hamstrings, Glutes, Back', equipment:'Barbell',    difficulty:'Advanced',     instructions:'Hinge at hips, grip bar. Drive through floor, lock out hips at top.' },
  { id:4,  name:'Pull-up',         category:'Back',        muscle:'Latissimus Dorsi',         equipment:'Bodyweight', difficulty:'Intermediate', instructions:'Hang from bar. Pull until chin clears bar. Lower with control.' },
  { id:5,  name:'Overhead Press',  category:'Shoulders',   muscle:'Deltoids',                 equipment:'Barbell',    difficulty:'Intermediate', instructions:'Press bar overhead until arms lock out. Lower with control.' },
  { id:6,  name:'Running',         category:'Cardio',      muscle:'Full Body',                equipment:'None',       difficulty:'Beginner',     instructions:'Upright posture, land midfoot. Breathe rhythmically.' },
  { id:7,  name:'Plank',           category:'Core',        muscle:'Abdominals',               equipment:'Bodyweight', difficulty:'Beginner',     instructions:'Forearms on ground, body straight. Brace core throughout.' },
  { id:8,  name:'Dumbbell Curl',   category:'Arms',        muscle:'Biceps',                   equipment:'Dumbbell',   difficulty:'Beginner',     instructions:'Curl weights toward shoulders. Squeeze at top. Lower slowly.' },
  { id:9,  name:'Lunges',          category:'Legs',        muscle:'Quadriceps, Glutes',        equipment:'Bodyweight', difficulty:'Beginner',     instructions:'Step forward, lower back knee to floor. Alternate legs.' },
  { id:10, name:'Yoga Flow',       category:'Flexibility', muscle:'Full Body',                equipment:'Mat',        difficulty:'Beginner',     instructions:'Move through poses with breath. Hold each pose 30-60 seconds.' },
  { id:11, name:'HIIT Sprints',    category:'Cardio',      muscle:'Full Body',                equipment:'None',       difficulty:'Advanced',     instructions:'20s max effort, 10s rest, 8 rounds. Commit to each sprint.' },
  { id:12, name:'Tricep Dips',     category:'Arms',        muscle:'Triceps',                  equipment:'Bodyweight', difficulty:'Beginner',     instructions:'Hands on bench behind you. Lower body bending elbows, push back up.' }
];

// ── Storage helpers ──────────────────────────────────────────────────────────
function load<T>(key: string, seed: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) { const s = JSON.parse(JSON.stringify(seed)); localStorage.setItem(key, JSON.stringify(s)); return s; }
    return JSON.parse(raw);
  } catch { return JSON.parse(JSON.stringify(seed)); }
}
function save(key: string, data: any[]): void { localStorage.setItem(key, JSON.stringify(data)); }
function nextId(arr: any[]): number { return arr.length ? Math.max(...arr.map((x: any) => x.id)) + 1 : 1; }

// ── Service ──────────────────────────────────────────────────────────────────
@Injectable({ providedIn: 'root' })
export class FitnessService {

  // Workouts
  getWorkouts(userId: number): Observable<WorkoutLog[]> {
    const all = load('ft_workouts', SEED_WORKOUTS);
    return of(all.filter((w: any) => w.userId === userId) as WorkoutLog[]);
  }

  addWorkout(data: any): Observable<WorkoutLog> {
    const all = load('ft_workouts', SEED_WORKOUTS);
    if (!data.userId || !data.exercise)
      return throwError(() => ({ error: { message: 'userId and exercise required' } }));
    const entry = {
      id: nextId(all), userId: +data.userId, exercise: data.exercise,
      duration: +data.duration || 0, sets: data.sets ? +data.sets : null,
      reps: data.reps ? +data.reps : null, weight: data.weight ? +data.weight : null,
      calories: +data.calories || 0, date: new Date(), notes: data.notes || ''
    };
    all.push(entry); save('ft_workouts', all);
    return of(entry as WorkoutLog);
  }

  deleteWorkout(id: number): Observable<void> {
    const all = load('ft_workouts', SEED_WORKOUTS);
    const idx = all.findIndex((w: any) => w.id === id);
    if (idx === -1) return throwError(() => ({ error: { message: 'Not found' } }));
    all.splice(idx, 1); save('ft_workouts', all); return of(undefined);
  }

  // Goals
  getGoals(userId: number): Observable<Goal[]> {
    const all = load('ft_goals', SEED_GOALS);
    return of(all.filter((g: any) => g.userId === userId) as Goal[]);
  }

  addGoal(data: any): Observable<Goal> {
    const all = load('ft_goals', SEED_GOALS);
    if (!data.userId || !data.title)
      return throwError(() => ({ error: { message: 'userId and title required' } }));
    const entry: any = {
      id: nextId(all), userId: +data.userId, title: data.title,
      type: data.type || 'general', target: +data.target || 0,
      current: +data.current || 0, unit: data.unit || '',
      deadline: data.deadline || null, achieved: false
    };
    if (entry.current >= entry.target && entry.target > 0) entry.achieved = true;
    all.push(entry); save('ft_goals', all);
    return of(entry as Goal);
  }

  updateGoal(id: number, data: any): Observable<Goal> {
    const all = load('ft_goals', SEED_GOALS);
    const goal: any = all.find((g: any) => g.id === id);
    if (!goal) return throwError(() => ({ error: { message: 'Not found' } }));
    if (data.current  !== undefined) goal.current  = +data.current;
    if (data.title    !== undefined) goal.title    = data.title;
    if (data.target   !== undefined) goal.target   = +data.target;
    if (data.unit     !== undefined) goal.unit     = data.unit;
    if (data.deadline !== undefined) goal.deadline = data.deadline;
    if (goal.current >= goal.target && goal.target > 0) goal.achieved = true;
    save('ft_goals', all); return of(goal as Goal);
  }

  deleteGoal(id: number): Observable<void> {
    const all = load('ft_goals', SEED_GOALS);
    const idx = all.findIndex((g: any) => g.id === id);
    if (idx === -1) return throwError(() => ({ error: { message: 'Not found' } }));
    all.splice(idx, 1); save('ft_goals', all); return of(undefined);
  }

  // Nutrition
  getNutrition(userId: number): Observable<NutritionLog[]> {
    const all = load('ft_nutrition', SEED_NUTRITION);
    return of(all.filter((n: any) => n.userId === userId) as NutritionLog[]);
  }

  addNutrition(data: any): Observable<NutritionLog> {
    const all = load('ft_nutrition', SEED_NUTRITION);
    if (!data.userId || !data.food)
      return throwError(() => ({ error: { message: 'userId and food required' } }));
    const entry = {
      id: nextId(all), userId: +data.userId, date: new Date(),
      meal: data.meal || 'Other', food: data.food,
      calories: +data.calories || 0, protein: +data.protein || 0,
      carbs: +data.carbs || 0, fat: +data.fat || 0
    };
    all.push(entry); save('ft_nutrition', all);
    return of(entry as NutritionLog);
  }

  deleteNutrition(id: number): Observable<void> {
    const all = load('ft_nutrition', SEED_NUTRITION);
    const idx = all.findIndex((n: any) => n.id === id);
    if (idx === -1) return throwError(() => ({ error: { message: 'Not found' } }));
    all.splice(idx, 1); save('ft_nutrition', all); return of(undefined);
  }

  // Exercises (static library)
  getExercises(filters?: any): Observable<Exercise[]> {
    let result = [...EXERCISES];
    if (filters?.category)   result = result.filter(e => e.category   === filters.category);
    if (filters?.difficulty) result = result.filter(e => e.difficulty === filters.difficulty);
    return of(result);
  }

  // Admin
  getAllUsers(): Observable<User[]> {
    const all = load('ft_users', []);
    return of(all.map(({ password: _, ...u }: any) => u) as User[]);
  }

  updateUser(id: number, data: any): Observable<User> {
    const all = load('ft_users', []);
    const user: any = all.find((u: any) => u.id === id);
    if (!user) return throwError(() => ({ error: { message: 'Not found' } }));
    const { password: _, role: __, ...updates } = data;
    Object.assign(user, updates);
    save('ft_users', all);
    const { password: _p, ...safe } = user;
    return of(safe as User);
  }

  deleteUser(id: number): Observable<void> {
    const all = load('ft_users', []);
    const idx = all.findIndex((u: any) => u.id === id);
    if (idx === -1) return throwError(() => ({ error: { message: 'Not found' } }));
    all.splice(idx, 1); save('ft_users', all); return of(undefined);
  }

  getAdminStats(): Observable<any> {
    const users    = load('ft_users',     []);
    const workouts = load('ft_workouts',  SEED_WORKOUTS);
    const goals    = load('ft_goals',     SEED_GOALS);
    const nutrition= load('ft_nutrition', SEED_NUTRITION);
    return of({
      totalUsers:        users.filter((u: any) => u.role === 'user').length,
      totalWorkouts:     workouts.length,
      totalGoals:        goals.length,
      totalNutritionLogs: nutrition.length
    });
  }

  updateProfile(id: number, data: any): Observable<User> {
    return this.updateUser(id, data);
  }
}
