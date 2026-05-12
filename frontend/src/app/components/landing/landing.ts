import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="landing">
      <!-- Background grid -->
      <div class="grid-bg"></div>

      <div class="landing-content">
        <!-- Logo -->
        <div class="landing-logo fade-up">
          <div class="logo-text display">PULSE<span> FITNESS</span></div>
          <p class="tagline">Train smarter. Track everything. Reach your limit.</p>
        </div>

        <!-- 3 Choices -->
        <div class="choices fade-up" style="animation-delay:.15s">

          <a routerLink="/login" class="choice-card">
            <div class="choice-icon"><i class="bi bi-person-circle"></i></div>
            <div class="choice-body">
              <div class="choice-title">Member Login</div>
              <div class="choice-desc">Log workouts, track goals, monitor nutrition and view your progress</div>
            </div>
            <div class="choice-arrow"><i class="bi bi-arrow-right"></i></div>
          </a>

          <a routerLink="/admin-login" class="choice-card choice-admin">
            <div class="choice-icon"><i class="bi bi-shield-lock"></i></div>
            <div class="choice-body">
              <div class="choice-title">Administrator</div>
              <div class="choice-desc">Manage users, view platform data and monitor all member activity</div>
            </div>
            <div class="choice-arrow"><i class="bi bi-arrow-right"></i></div>
          </a>

          <a routerLink="/register" class="choice-card choice-register">
            <div class="choice-icon"><i class="bi bi-person-plus"></i></div>
            <div class="choice-body">
              <div class="choice-title">Create Account</div>
              <div class="choice-desc">New to FitTrack? Sign up and start your fitness journey today</div>
            </div>
            <div class="choice-arrow"><i class="bi bi-arrow-right"></i></div>
          </a>
        </div>

        <p class="landing-footer fade-up" style="animation-delay:.3s">
          Track · Improve · Achieve
        </p>
      </div>
    </div>
  `,
  styles: [`
    .landing {
      min-height: 100vh;
      background: var(--bg);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
    }

    .grid-bg {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px);
      background-size: 60px 60px;
      mask-image: radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%);
    }

    .landing::before {
      content: '';
      position: absolute;
      top: -200px; left: 50%;
      transform: translateX(-50%);
      width: 600px; height: 600px;
      background: radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%);
      pointer-events: none;
    }

    .landing-content {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3rem;
      padding: 2rem;
      width: 100%;
      max-width: 680px;
    }

    .landing-logo { text-align: center; }

    .logo-text {
      font-size: 5rem;
      letter-spacing: 8px;
      color: #fff;
      line-height: 1;
    }
    .logo-text span { color: var(--blue); }

    .tagline {
      color: var(--text-2);
      font-size: .95rem;
      margin-top: .5rem;
      letter-spacing: .5px;
    }

    .choices {
      display: flex;
      flex-direction: column;
      gap: .85rem;
      width: 100%;
    }

    .choice-card {
      display: flex;
      align-items: center;
      gap: 1.25rem;
      padding: 1.5rem 1.75rem;
      background: var(--bg-2);
      border: 1px solid var(--border);
      border-radius: 14px;
      text-decoration: none;
      transition: all .2s;
      cursor: pointer;
    }
    .choice-card:hover {
      border-color: var(--blue);
      background: var(--bg-3);
      transform: translateX(4px);
      box-shadow: 0 4px 30px rgba(59,130,246,0.15);
    }

    .choice-icon {
      width: 50px; height: 50px;
      background: var(--blue-dim);
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 1.4rem;
      color: var(--blue-light);
      flex-shrink: 0;
    }
    .choice-admin .choice-icon { background: rgba(245,158,11,.1); color: #fbbf24; }
    .choice-register .choice-icon { background: rgba(34,197,94,.1); color: #4ade80; }

    .choice-body { flex: 1; }
    .choice-title {
      font-weight: 600;
      font-size: 1rem;
      color: var(--text);
      margin-bottom: .2rem;
    }
    .choice-desc { font-size: .82rem; color: var(--text-2); line-height: 1.4; }

    .choice-arrow { color: var(--text-3); font-size: 1rem; transition: color .2s; }
    .choice-card:hover .choice-arrow { color: var(--blue); }

    .landing-footer {
      color: var(--text-3);
      font-size: .75rem;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
  `]
})
export class LandingComponent {}
