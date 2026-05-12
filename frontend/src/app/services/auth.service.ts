import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { User } from '../models/models';

const SEED_USERS: any[] = [
  { id: 1, name: 'Admin',       email: 'admin@pulse.com', password: 'admin123', role: 'admin',  age: 32, weight: 78, height: 180, gender: 'male',   fitnessGoal: 'maintain',     createdAt: new Date('2024-01-01') },
  { id: 2, name: 'Alex Carter', email: 'alex@pulse.com',  password: 'alex123',  role: 'user',   age: 27, weight: 84, height: 181, gender: 'male',   fitnessGoal: 'lose_weight',  createdAt: new Date('2024-03-10') },
  { id: 3, name: 'Sarah Mills', email: 'sarah@pulse.com', password: 'sarah123', role: 'user',   age: 24, weight: 61, height: 166, gender: 'female', fitnessGoal: 'build_muscle', createdAt: new Date('2024-04-05') }
];

function loadUsers(): any[] {
  try {
    const raw = localStorage.getItem('ft_users');
    if (!raw) { const s = JSON.parse(JSON.stringify(SEED_USERS)); localStorage.setItem('ft_users', JSON.stringify(s)); return s; }
    return JSON.parse(raw);
  } catch { return JSON.parse(JSON.stringify(SEED_USERS)); }
}
function saveUsers(u: any[]): void { localStorage.setItem('ft_users', JSON.stringify(u)); }
function nextId(arr: any[]): number { return arr.length ? Math.max(...arr.map((x: any) => x.id)) + 1 : 1; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private userSubject = new BehaviorSubject<User | null>(this.storedUser());
  currentUser$ = this.userSubject.asObservable();

  private storedUser(): User | null {
    try { return JSON.parse(localStorage.getItem('ft_user') || 'null'); } catch { return null; }
  }

  get currentUser(): User | null { return this.userSubject.value; }
  get isLoggedIn(): boolean { return !!this.currentUser; }
  get isAdmin(): boolean { return this.currentUser?.role === 'admin'; }

  login(email: string, password: string): Observable<any> {
    const users = loadUsers();
    const user = users.find((u: any) => u.email === email && u.password === password);
    if (!user) return throwError(() => ({ error: { message: 'Invalid email or password' } }));
    const { password: _, ...safe } = user;
    localStorage.setItem('ft_user', JSON.stringify(safe));
    localStorage.setItem('ft_token', `token_${user.id}`);
    this.userSubject.next(safe);
    return of({ user: safe, token: `token_${user.id}` });
  }

  register(data: any): Observable<any> {
    const users = loadUsers();
    if (!data.name || !data.email || !data.password)
      return throwError(() => ({ error: { message: 'Name, email and password are required' } }));
    if (users.find((u: any) => u.email === data.email))
      return throwError(() => ({ error: { message: 'Email already registered' } }));
    const newUser: any = {
      id: nextId(users), name: data.name, email: data.email, password: data.password,
      role: 'user', age: data.age || null, weight: data.weight || null,
      height: data.height || null, gender: data.gender || null,
      fitnessGoal: data.fitnessGoal || 'general_fitness', createdAt: new Date()
    };
    users.push(newUser);
    saveUsers(users);
    const { password: _, ...safe } = newUser;
    localStorage.setItem('ft_user', JSON.stringify(safe));
    localStorage.setItem('ft_token', `token_${newUser.id}`);
    this.userSubject.next(safe);
    return of({ user: safe, token: `token_${newUser.id}` });
  }

  logout(): void {
    localStorage.removeItem('ft_user');
    localStorage.removeItem('ft_token');
    this.userSubject.next(null);
  }
}
