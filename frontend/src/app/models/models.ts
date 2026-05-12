export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'admin';
  age?: number;
  weight?: number;
  height?: number;
  gender?: string;
  fitnessGoal?: string;
  createdAt?: Date;
}

export interface WorkoutLog {
  id: number;
  userId: number;
  exercise: string;
  duration: number;
  sets?: number;
  reps?: number;
  weight?: number;
  calories: number;
  date: Date;
  notes?: string;
}

export interface Goal {
  id: number;
  userId: number;
  title: string;
  type: string;
  target: number;
  current: number;
  unit: string;
  deadline?: Date;
  achieved: boolean;
}

export interface NutritionLog {
  id: number;
  userId: number;
  date: Date;
  meal: string;
  food: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Exercise {
  id: number;
  name: string;
  category: string;
  muscle: string;
  equipment: string;
  difficulty: string;
  instructions: string;
}
