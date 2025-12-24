import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import {
  // Field Types
  StringField,
  NumberField,
  BooleanField,
  DateField,
  SelectField,
  TextareaField,
  MultiselectField,
  EmailField,
  PhoneField,
  PasswordField,
  UrlField,
  ColorField,
  // Core
  createFormSchema,
  createFormGroup,
  FormSchema,
  // UI
  ZgAutoFieldComponent,
  ZgFormDirective,
} from '@biyonik/zignal';

@Component({
  selector: 'app-all-fields',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ZgAutoFieldComponent, ZgFormDirective],
  template: `
    <h1>All Field Types</h1>
    <p>Comprehensive demonstration of all Zignal field types</p>

    <div class="grid">
      <!-- Text Fields -->
      <section class="card">
        <h2>Text Fields</h2>
        <form [formGroup]="textForm">
          @for (field of textSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>

      <!-- Number & Boolean -->
      <section class="card">
        <h2>Number & Boolean</h2>
        <form [formGroup]="numberForm">
          @for (field of numberSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>

      <!-- Date & Select -->
      <section class="card">
        <h2>Date & Select</h2>
        <form [formGroup]="selectForm">
          @for (field of selectSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>

      <!-- Special Fields -->
      <section class="card">
        <h2>Special Fields</h2>
        <form [formGroup]="specialForm">
          @for (field of specialSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>

      <!-- Contact Fields -->
      <section class="card">
        <h2>Contact Fields</h2>
        <form [formGroup]="contactForm">
          @for (field of contactSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>

      <!-- Multiselect & Textarea -->
      <section class="card">
        <h2>Multi & Text</h2>
        <form [formGroup]="multiForm">
          @for (field of multiSchema.getFields(); track field.name) {
            <div class="field-row">
              <zg-auto-field [field]="field" [formControlName]="field.name" />
            </div>
          }
        </form>
      </section>
    </div>

    <!-- Form Values Debug -->
    <section class="card debug">
      <h2>Form Values (Debug)</h2>
      <div class="debug-grid">
        <div>
          <h4>Text Form</h4>
          <pre>{{ textForm.value | json }}</pre>
        </div>
        <div>
          <h4>Number Form</h4>
          <pre>{{ numberForm.value | json }}</pre>
        </div>
        <div>
          <h4>Select Form</h4>
          <pre>{{ selectForm.value | json }}</pre>
        </div>
        <div>
          <h4>Special Form</h4>
          <pre>{{ specialForm.value | json }}</pre>
        </div>
        <div>
          <h4>Contact Form</h4>
          <pre>{{ contactForm.value | json }}</pre>
        </div>
        <div>
          <h4>Multi Form</h4>
          <pre>{{ multiForm.value | json }}</pre>
        </div>
      </div>
    </section>
  `,
  styles: [`
    h1 { margin: 0 0 0.5rem; }
    h1 + p { color: #718096; margin-bottom: 2rem; }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);

      h2 {
        margin: 0 0 1rem;
        font-size: 1.1rem;
        color: #667eea;
        border-bottom: 2px solid #667eea;
        padding-bottom: 0.5rem;
      }
    }

    .field-row { margin-bottom: 1rem; }

    .debug {
      margin-top: 2rem;
      h2 { color: #2d3748; border-color: #e2e8f0; }
    }

    .debug-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1rem;

      h4 { margin: 0 0 0.5rem; font-size: 0.85rem; color: #667eea; }
      pre {
        margin: 0;
        padding: 0.75rem;
        background: #f7fafc;
        border-radius: 6px;
        font-size: 0.75rem;
        overflow-x: auto;
      }
    }

    @media (max-width: 1024px) {
      .grid { grid-template-columns: repeat(2, 1fr); }
      .debug-grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .grid, .debug-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class AllFieldsComponent {
  // Text Fields Schema
  textSchema = createFormSchema([
    new StringField('name', 'Full Name', {
      required: true,
      minLength: 2,
      maxLength: 50,
      placeholder: 'Enter your name'
    }),
    new StringField('username', 'Username', {
      required: true,
      minLength: 3,
      maxLength: 20,
      pattern: /^[a-z0-9_]+$/,
      patternMessage: 'Only lowercase, numbers, underscore',
      placeholder: 'john_doe'
    }),
  ]);
  textForm = createFormGroup(this.textSchema);

  // Number & Boolean Schema
  numberSchema = createFormSchema([
    new NumberField('age', 'Age', {
      required: true,
      min: 0,
      max: 120,
      integer: true,
      placeholder: '25'
    }),
    new NumberField('salary', 'Salary', {
      min: 0,
      positive: true,
      decimals: 2,
      placeholder: '50000.00'
    }),
    new BooleanField('isActive', 'Active Status', {}),
    new BooleanField('newsletter', 'Subscribe to newsletter', {}),
  ]);
  numberForm = createFormGroup(this.numberSchema);

  // Select & Date Schema
  selectSchema = createFormSchema([
    new DateField('birthDate', 'Birth Date', {
      required: true,
      maxToday: true
    }),
    new DateField('startDate', 'Start Date', {
      minToday: true
    }),
    new SelectField('country', 'Country', {
      required: true,
      options: [
        { value: 'TR', label: 'Turkey' },
        { value: 'US', label: 'United States' },
        { value: 'DE', label: 'Germany' },
        { value: 'GB', label: 'United Kingdom' },
        { value: 'FR', label: 'France' },
      ]
    }),
    new SelectField('status', 'Status', {
      options: [
        { value: 'active', label: 'Active' },
        { value: 'pending', label: 'Pending' },
        { value: 'inactive', label: 'Inactive', disabled: true },
      ]
    }),
  ]);
  selectForm = createFormGroup(this.selectSchema);

  // Special Fields Schema (Color, Password)
  specialSchema = createFormSchema([
    new PasswordField('password', 'Password', {
      required: true,
      minLength: 8,
      requireUppercase: true,
      requireNumber: true,
      requireSpecial: true
    }),
    new ColorField('brandColor', 'Brand Color', {
      format: 'hex',
      presets: ['#667eea', '#764ba2', '#f56565', '#48bb78', '#4299e1']
    }),
  ]);
  specialForm = createFormGroup(this.specialSchema);

  // Contact Fields Schema (Email, Phone, URL)
  contactSchema = createFormSchema([
    new EmailField('email', 'Email', {
      required: true,
      placeholder: 'john@example.com'
    }),
    new PhoneField('phone', 'Phone', {
      required: true,
      country: 'TR'
    }),
    new UrlField('website', 'Website', {
      placeholder: 'https://example.com'
    }),
  ]);
  contactForm = createFormGroup(this.contactSchema);

  // Multiselect & Textarea Schema
  multiSchema = createFormSchema([
    new MultiselectField('skills', 'Skills', {
      required: true,
      minSelections: 1,
      maxSelections: 5,
      options: [
        { value: 'js', label: 'JavaScript' },
        { value: 'ts', label: 'TypeScript' },
        { value: 'angular', label: 'Angular' },
        { value: 'react', label: 'React' },
        { value: 'vue', label: 'Vue' },
        { value: 'node', label: 'Node.js' },
      ]
    }),
    new TextareaField('bio', 'Biography', {
      maxLength: 500,
      rows: 4,
      placeholder: 'Tell us about yourself...'
    }),
  ]);
  multiForm = createFormGroup(this.multiSchema);
}
