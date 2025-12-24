import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="nav-brand">
        <span class="brand-icon">⚡</span>
        <span class="brand-text">Zignal Advanced</span>
      </div>
      <div class="nav-links">
        <a routerLink="/home" routerLinkActive="active">Home</a>
        <a routerLink="/all-fields" routerLinkActive="active">All Fields</a>
        <a routerLink="/advanced" routerLinkActive="active">Advanced</a>
        <a routerLink="/tr-validators" routerLinkActive="active">TR Validators</a>
      </div>
    </nav>
    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    .navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }

    .nav-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .brand-icon { font-size: 1.5rem; }

    .nav-links {
      display: flex;
      gap: 1.5rem;

      a {
        color: rgba(255,255,255,0.85);
        text-decoration: none;
        font-weight: 500;
        padding: 0.5rem 1rem;
        border-radius: 6px;
        transition: all 0.2s;

        &:hover {
          color: white;
          background: rgba(255,255,255,0.1);
        }

        &.active {
          color: white;
          background: rgba(255,255,255,0.2);
        }
      }
    }

    .main-content {
      flex: 1;
      padding: 2rem;
      background: #f7fafc;
    }
  `]
})
export class AppComponent {}
