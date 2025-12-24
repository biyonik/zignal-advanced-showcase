import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="hero">
      <h1>Zignal</h1>
      <p class="tagline">Signal-first, schema-driven form library for Angular 17+</p>
      <p class="desc">Advanced showcase demonstrating all features</p>
    </div>

    <div class="features">
      @for (feature of features; track feature.title) {
        <div class="feature-card">
          <span class="icon">{{ feature.icon }}</span>
          <h3>{{ feature.title }}</h3>
          <p>{{ feature.desc }}</p>
        </div>
      }
    </div>

    <div class="demos">
      <h2>Explore</h2>
      <div class="demo-grid">
        <a routerLink="/all-fields" class="demo-card">
          <span class="icon">📋</span>
          <h3>All Field Types</h3>
          <p>String, Number, Date, Select, File, Color, Password, Phone, Email, URL, Textarea, Multiselect, Group, Array</p>
        </a>
        <a routerLink="/advanced" class="demo-card">
          <span class="icon">🔧</span>
          <h3>Advanced Features</h3>
          <p>Conditional fields, Form persistence, Async validation, Cross-field validation</p>
        </a>
        <a routerLink="/tr-validators" class="demo-card">
          <span class="icon">🇹🇷</span>
          <h3>Turkish Validators</h3>
          <p>TCKN, VKN, IBAN, Phone, Plate, Postal Code</p>
        </a>
        <a routerLink="/material" class="demo-card material">
          <span class="icon">🎨</span>
          <h3>Material UI Adapter</h3>
          <p>Angular Material components: Input, Select, Chips, Datepicker, Checkbox</p>
        </a>
      </div>
    </div>
  `,
  styles: [`
    .hero {
      text-align: center;
      padding: 2rem 0 3rem;

      h1 {
        font-size: 3.5rem;
        font-weight: 800;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin: 0;
      }

      .tagline { font-size: 1.25rem; color: #4a5568; margin: 1rem 0 0.5rem; }
      .desc { color: #718096; }
    }

    .features {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
      margin: 2rem 0;
    }

    .feature-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      text-align: center;

      .icon { font-size: 2rem; }
      h3 { margin: 0.75rem 0 0.5rem; font-size: 1rem; }
      p { margin: 0; color: #718096; font-size: 0.85rem; }
    }

    .demos {
      margin-top: 3rem;
      h2 { text-align: center; margin-bottom: 1.5rem; }
    }

    .demo-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 1.5rem;
    }

    .demo-card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      text-decoration: none;
      color: inherit;
      transition: all 0.2s;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 8px 24px rgba(0,0,0,0.12);
      }

      .icon { font-size: 2rem; display: block; margin-bottom: 0.5rem; }
      h3 { margin: 0 0 0.5rem; color: #2d3748; }
      p { margin: 0; color: #718096; font-size: 0.85rem; line-height: 1.5; }
    }

    @media (max-width: 1024px) {
      .features { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 1024px) {
      .demo-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .features, .demo-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class HomeComponent {
  features = [
    { icon: '⚡', title: 'Signal-First', desc: 'Angular Signals for reactive state' },
    { icon: '🔒', title: 'Zod Validation', desc: 'Type-safe schema validation' },
    { icon: '📦', title: '15+ Field Types', desc: 'All common input types' },
    { icon: '🎨', title: 'UI Adapters', desc: 'Native & Material support' },
    { icon: '🔄', title: 'Conditional', desc: 'Dynamic show/hide logic' },
    { icon: '💾', title: 'Persistence', desc: 'Auto-save to storage' },
    { icon: '⏳', title: 'Async Validation', desc: 'API-based checks' },
    { icon: '🇹🇷', title: 'TR Validators', desc: 'TCKN, VKN, IBAN, etc.' },
  ];
}
