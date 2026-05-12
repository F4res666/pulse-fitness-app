// server.js — FitTrack Backend API
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ─── DATA STORE ───────────────────────────────────────────────────────────────

let users = [
  {
    id: 1,
    name: 'Admin',
    email: 'admin@pulse.com',
    password: 'admin123',
    role: 'admin',
    age: 32, weight: 78, height: 180, gender: 'male', fitnessGoal: 'maintain',
    createdAt: new Date('2024-01-01')
  },
  {
    id: 2,
    name: 'Alex Carter',
    email: 'alex@pulse.com',
    password: 'alex123',
    role: 'user',
    age: 27, weight: 84, height: 181, gender: 'male', fitnessGoal: 'lose_weight',
    createdAt: new Date('2024-03-10')
  },
  {
    id: 3,
    name: 'Sarah Mills',
    email: 'sarah@pulse.com',
    password: 'sarah123',
    role: 'user',
    age: 24, weight: 61, height: 166, gender: 'female', fitnessGoal: 'build_muscle',
    createdAt: new Date('2024-04-05')
  }
];

const today = new Date();
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };

let workoutLogs = [
  { id: 1,  userId: 2, exercise: 'Running',        duration: 35, sets: null, reps: null, weight: null, calories: 310, date: daysAgo(6), notes: 'Morning run, felt great' },
  { id: 2,  userId: 2, exercise: 'Bench Press',     duration: 50, sets: 4,    reps: 10,   weight: 75,   calories: 220, date: daysAgo(5), notes: 'New personal best on last set' },
  { id: 3,  userId: 2, exercise: 'HIIT Sprints',    duration: 25, sets: null, reps: null, weight: null, calories: 380, date: daysAgo(4), notes: 'Brutal but worth it' },
  { id: 4,  userId: 2, exercise: 'Deadlift',        duration: 55, sets: 5,    reps: 5,    weight: 100,  calories: 290, date: daysAgo(3), notes: 'Focused on form today' },
  { id: 5,  userId: 2, exercise: 'Running',         duration: 40, sets: null, reps: null, weight: null, calories: 350, date: daysAgo(2), notes: '6km steady pace' },
  { id: 6,  userId: 2, exercise: 'Pull-up',         duration: 30, sets: 4,    reps: 8,    weight: null, calories: 180, date: daysAgo(1), notes: 'Getting easier each week' },
  { id: 7,  userId: 2, exercise: 'Barbell Squat',   duration: 50, sets: 4,    reps: 8,    weight: 90,   calories: 270, date: today,      notes: 'Leg day done!' },
  { id: 8,  userId: 3, exercise: 'Yoga Flow',       duration: 60, sets: null, reps: null, weight: null, calories: 160, date: daysAgo(5), notes: 'Great for recovery' },
  { id: 9,  userId: 3, exercise: 'Dumbbell Curl',   duration: 40, sets: 4,    reps: 12,   weight: 14,   calories: 190, date: daysAgo(3), notes: 'Arms burning!' },
  { id: 10, userId: 3, exercise: 'Plank',           duration: 20, sets: 3,    reps: null, weight: null, calories: 100, date: daysAgo(1), notes: '90 seconds each set' }
];

let goals = [
  { id: 1, userId: 2, title: 'Lose 5kg',        type: 'weight',   target: 65, current: 53,  unit: 'kg',      deadline: new Date('2025-09-01'), achieved: false },
  { id: 2, userId: 2, title: 'Run 10K',          type: 'cardio',   target: 10, current: 6.5, unit: 'km',      deadline: new Date('2025-08-01'), achieved: false },
  { id: 3, userId: 2, title: 'Bench Press 100kg',type: 'strength', target: 100,current: 75,  unit: 'kg',      deadline: new Date('2025-10-01'), achieved: false },
  { id: 4, userId: 2, title: '30 Workouts',      type: 'general',  target: 30, current: 18,  unit: 'sessions',deadline: new Date('2025-07-01'), achieved: false },
  { id: 5, userId: 3, title: 'Bench 60kg',       type: 'strength', target: 60, current: 45,  unit: 'kg',      deadline: new Date('2025-09-01'), achieved: false },
  { id: 6, userId: 3, title: 'Run 5K',           type: 'cardio',   target: 5,  current: 5,   unit: 'km',      deadline: new Date('2025-06-01'), achieved: true  }
];

let nutritionLogs = [
  // Alex - today
  { id: 1, userId: 2, date: today, meal: 'Breakfast', food: 'Oatmeal with banana & almonds',  calories: 420, protein: 14, carbs: 68, fat: 10 },
  { id: 2, userId: 2, date: today, meal: 'Lunch',     food: 'Grilled chicken breast + salad', calories: 510, protein: 48, carbs: 22, fat: 16 },
  { id: 3, userId: 2, date: today, meal: 'Snack',     food: 'Protein shake + banana',          calories: 280, protein: 30, carbs: 32, fat:  4 },
  // Alex - yesterday
  { id: 4, userId: 2, date: daysAgo(1), meal: 'Breakfast', food: 'Scrambled eggs + toast',        calories: 380, protein: 22, carbs: 38, fat: 14 },
  { id: 5, userId: 2, date: daysAgo(1), meal: 'Lunch',     food: 'Tuna pasta salad',              calories: 490, protein: 40, carbs: 52, fat: 10 },
  { id: 6, userId: 2, date: daysAgo(1), meal: 'Dinner',    food: 'Salmon fillet + sweet potato', calories: 560, protein: 44, carbs: 48, fat: 18 },
  // Sarah - today
  { id: 7, userId: 3, date: today, meal: 'Breakfast', food: 'Greek yogurt + berries + granola', calories: 340, protein: 18, carbs: 44, fat:  8 },
  { id: 8, userId: 3, date: today, meal: 'Lunch',     food: 'Quinoa bowl with avocado',          calories: 460, protein: 16, carbs: 54, fat: 18 },
  { id: 9, userId: 3, date: today, meal: 'Dinner',    food: 'Beef stir-fry + brown rice',        calories: 520, protein: 36, carbs: 58, fat: 14 }
];

const exercises = [
  { id: 1, name: 'Barbell Squat', category: 'Legs', muscle: 'Quadriceps', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Stand with feet shoulder-width apart. Lower your body as if sitting back into a chair. Keep chest up and knees tracking over toes. Drive through heels to stand.' },
  { id: 2, name: 'Bench Press', category: 'Chest', muscle: 'Pectorals', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Lie on bench. Grip bar slightly wider than shoulder-width. Lower to chest, press up explosively. Keep shoulder blades retracted.' },
  { id: 3, name: 'Deadlift', category: 'Back', muscle: 'Hamstrings, Glutes, Back', equipment: 'Barbell', difficulty: 'Advanced', instructions: 'Stand over bar. Hinge at hips, grip bar. Drive through floor, keeping bar close to body. Lock out hips at top.' },
  { id: 4, name: 'Pull-up', category: 'Back', muscle: 'Latissimus Dorsi', equipment: 'Bodyweight', difficulty: 'Intermediate', instructions: 'Hang from bar, arms fully extended. Pull body up until chin clears bar. Lower with control.' },
  { id: 5, name: 'Overhead Press', category: 'Shoulders', muscle: 'Deltoids', equipment: 'Barbell', difficulty: 'Intermediate', instructions: 'Stand with bar at shoulder height. Press overhead until arms lock out. Lower with control.' },
  { id: 6, name: 'Running', category: 'Cardio', muscle: 'Full Body', equipment: 'None', difficulty: 'Beginner', instructions: 'Maintain an upright posture. Land midfoot. Keep a comfortable pace. Breathe rhythmically.' },
  { id: 7, name: 'Plank', category: 'Core', muscle: 'Abdominals', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Hold a push-up position with forearms on ground. Keep body in a straight line. Brace core throughout.' },
  { id: 8, name: 'Dumbbell Curl', category: 'Arms', muscle: 'Biceps', equipment: 'Dumbbell', difficulty: 'Beginner', instructions: 'Stand holding dumbbells at sides. Curl weights toward shoulders. Squeeze biceps at top. Lower slowly.' },
  { id: 9, name: 'Lunges', category: 'Legs', muscle: 'Quadriceps, Glutes', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Step forward, lowering back knee toward floor. Keep front knee over ankle. Return to start, alternate legs.' },
  { id: 10, name: 'Yoga Flow', category: 'Flexibility', muscle: 'Full Body', equipment: 'Mat', difficulty: 'Beginner', instructions: 'Move through poses with breath. Focus on flexibility and mind-body connection. Hold each pose 30-60 seconds.' },
  { id: 11, name: 'HIIT Sprints', category: 'Cardio', muscle: 'Full Body', equipment: 'None', difficulty: 'Advanced', instructions: '20 seconds max effort, 10 seconds rest. Repeat 8 rounds. Fully commit to each sprint interval.' },
  { id: 12, name: 'Tricep Dips', category: 'Arms', muscle: 'Triceps', equipment: 'Bodyweight', difficulty: 'Beginner', instructions: 'Place hands on bench behind you. Lower body by bending elbows. Push back up to start position.' }
];

let nextId = { users: 4, workouts: 11, goals: 7, nutrition: 10 };

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const { password: _, ...safeUser } = user;
  res.json({ user: safeUser, token: `token_${user.id}_${Date.now()}` });
});

// Register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, age, weight, height, gender, fitnessGoal } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  if (users.find(u => u.email === email)) return res.status(409).json({ message: 'Email already registered' });
  const newUser = {
    id: nextId.users++, name, email, password,
    role: 'user',
    age: age || null, weight: weight || null, height: height || null,
    gender: gender || null, fitnessGoal: fitnessGoal || 'general_fitness',
    createdAt: new Date()
  };
  users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  res.status(201).json({ user: safeUser, token: `token_${newUser.id}_${Date.now()}` });
});

// ─── USER ROUTES ──────────────────────────────────────────────────────────────

// Get user by ID
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// Update user
app.put('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password: _, role: __, ...updates } = req.body;
  Object.assign(user, updates);
  const { password: _p, ...safeUser } = user;
  res.json(safeUser);
});

// ─── ADMIN ROUTES ─────────────────────────────────────────────────────────────

// Get all users
app.get('/api/admin/users', (req, res) => {
  const safeUsers = users.map(({ password: _, ...u }) => u);
  res.json(safeUsers);
});

// Update any user (admin)
app.put('/api/admin/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ message: 'User not found' });
  Object.assign(user, req.body);
  const { password: _, ...safeUser } = user;
  res.json(safeUser);
});

// Delete user
app.delete('/api/admin/users/:id', (req, res) => {
  const idx = users.findIndex(u => u.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  users.splice(idx, 1);
  res.status(204).send();
});

// Admin stats
app.get('/api/admin/stats', (req, res) => {
  res.json({
    totalUsers: users.filter(u => u.role === 'user').length,
    totalWorkouts: workoutLogs.length,
    totalGoals: goals.length,
    totalNutritionLogs: nutritionLogs.length
  });
});

// ─── WORKOUT ROUTES ───────────────────────────────────────────────────────────

app.get('/api/workouts/:userId', (req, res) => {
  const logs = workoutLogs.filter(w => w.userId === parseInt(req.params.userId));
  res.json(logs);
});

app.post('/api/workouts', (req, res) => {
  const { userId, exercise, duration, sets, reps, weight, calories, notes } = req.body;
  if (!userId || !exercise) return res.status(400).json({ message: 'userId and exercise required' });
  const log = {
    id: nextId.workouts++, userId: parseInt(userId), exercise, duration: duration || 0,
    sets: sets || null, reps: reps || null, weight: weight || null,
    calories: calories || 0, date: new Date(), notes: notes || ''
  };
  workoutLogs.push(log);
  res.status(201).json(log);
});

app.delete('/api/workouts/:id', (req, res) => {
  const idx = workoutLogs.findIndex(w => w.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Workout not found' });
  workoutLogs.splice(idx, 1);
  res.status(204).send();
});

// ─── GOALS ROUTES ─────────────────────────────────────────────────────────────

app.get('/api/goals/:userId', (req, res) => {
  res.json(goals.filter(g => g.userId === parseInt(req.params.userId)));
});

app.post('/api/goals', (req, res) => {
  const { userId, title, type, target, current, unit, deadline } = req.body;
  if (!userId || !title) return res.status(400).json({ message: 'userId and title required' });
  const goal = {
    id: nextId.goals++, userId: parseInt(userId), title, type: type || 'general',
    target: parseFloat(target) || 0, current: parseFloat(current) || 0,
    unit: unit || '', deadline: deadline ? new Date(deadline) : null, achieved: false
  };
  goals.push(goal);
  res.status(201).json(goal);
});

app.put('/api/goals/:id', (req, res) => {
  const goal = goals.find(g => g.id === parseInt(req.params.id));
  if (!goal) return res.status(404).json({ message: 'Goal not found' });
  Object.assign(goal, req.body);
  if (goal.current >= goal.target) goal.achieved = true;
  res.json(goal);
});

app.delete('/api/goals/:id', (req, res) => {
  const idx = goals.findIndex(g => g.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Goal not found' });
  goals.splice(idx, 1);
  res.status(204).send();
});

// ─── NUTRITION ROUTES ─────────────────────────────────────────────────────────

app.get('/api/nutrition/:userId', (req, res) => {
  res.json(nutritionLogs.filter(n => n.userId === parseInt(req.params.userId)));
});

app.post('/api/nutrition', (req, res) => {
  const { userId, meal, food, calories, protein, carbs, fat } = req.body;
  if (!userId || !food) return res.status(400).json({ message: 'userId and food required' });
  const log = {
    id: nextId.nutrition++, userId: parseInt(userId), date: new Date(),
    meal: meal || 'Other', food, calories: parseInt(calories) || 0,
    protein: parseFloat(protein) || 0, carbs: parseFloat(carbs) || 0, fat: parseFloat(fat) || 0
  };
  nutritionLogs.push(log);
  res.status(201).json(log);
});

app.delete('/api/nutrition/:id', (req, res) => {
  const idx = nutritionLogs.findIndex(n => n.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ message: 'Log not found' });
  nutritionLogs.splice(idx, 1);
  res.status(204).send();
});

// ─── EXERCISES LIBRARY ────────────────────────────────────────────────────────

app.get('/api/exercises', (req, res) => {
  const { category, difficulty } = req.query;
  let result = [...exercises];
  if (category) result = result.filter(e => e.category === category);
  if (difficulty) result = result.filter(e => e.difficulty === difficulty);
  res.json(result);
});

app.get('/api/exercises/:id', (req, res) => {
  const exercise = exercises.find(e => e.id === parseInt(req.params.id));
  if (!exercise) return res.status(404).json({ message: 'Exercise not found' });
  res.json(exercise);
});

// ─── START ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🏋️  PULSE API running on http://localhost:${PORT}`);
  console.log(`   Admin:  admin@pulse.com  / admin123`);
  console.log(`   User:   alex@pulse.com   / alex123`);
  console.log(`   User:   sarah@pulse.com  / sarah123\n`);
});
