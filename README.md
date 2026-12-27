# Pulse – Fitness Tracking App 🏋️

A full-stack fitness tracking app built with **Angular 17** and **Express.js**. Members log their workouts, meals and goals and follow their progress; an administrator manages the members and watches platform activity.

## Features

**Members**
- Sign up and log in
- **Dashboard** with a summary of your activity
- **Workouts**: log exercises with duration, sets, reps, weight and calories
- **Goals**: set targets (weight, cardio, strength) and track how close you are
- **Nutrition**: log meals and calories
- **Exercise library** to browse exercises
- **Progress**: statistics and top exercises over time

**Administrator**
- Separate admin login
- Admin panel: manage members (edit, delete) and see platform statistics
- Routes protected with Angular **auth and admin guards**

## Architecture

```
pulse-fitness-app/
├── backend/    Express.js REST API (port 3000)
└── frontend/   Angular 17 app with standalone components (port 4200)
```

The **REST API** (`backend/server.js`) exposes endpoints for authentication, users, workouts, goals, nutrition, exercises and admin statistics. The Angular front end can also run on its own: its services keep the data in the browser (localStorage), seeded with demo members.

## Run it

```bash
# Terminal 1 – API
cd backend
npm install
npm start          # http://localhost:3000

# Terminal 2 – Angular app
cd frontend
npm install
npx ng serve --open   # http://localhost:4200
```

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Member | alex@pulse.com | alex123 |
| Member | sarah@pulse.com | sarah123 |
| Admin | admin@pulse.com | admin123 |

Members log in with **Member Login**, the admin with the **Administrator** button. These are demo accounts with sample data only.

## Tech

Angular 17 · TypeScript · RxJS · Node.js · Express.js · REST API · HTML · CSS

---
Made by **Fares Ghazali**, Big Data student at EPI Sousse.
