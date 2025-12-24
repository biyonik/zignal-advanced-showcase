import { Component, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import {
  // Field Types
  StringField,
  NumberField,
  BooleanField,
  SelectField,
  EmailField,
  PasswordField,
  // Core
  createFormSchema,
  createFormGroup,
  // Persistence
  FormPersistence,
  // Cross-Field Validation
  CrossValidators,
  CrossValidationRunner,
  CrossFieldValidatorDef,
  // UI
  ZgAutoFieldComponent,
} from '@biyonik/zignal';

// Use Record type for compatibility
type SignupFormData = Record<string, unknown>;

@Component({
  selector: 'app-advanced',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ZgAutoFieldComponent],
  template: `
    <h1>Advanced Features</h1>
    <p>Conditional fields, persistence, async validation, cross-field validation</p>

    <div class="layout">
      <!-- Main Form -->
      <section class="card main-form">
        <h2>Registration with Advanced Features</h2>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <!-- Email -->
          <div class="field-row">
            <zg-auto-field [field]="emailField" formControlName="email" />
            @if (emailChecking()) {
              <span class="async-status checking">Checking availability...</span>
            }
            @if (emailError()) {
              <span class="async-status error">{{ emailError() }}</span>
            }
            @if (emailValid()) {
              <span class="async-status valid">Email is available!</span>
            }
          </div>

          <!-- Password -->
          <div class="field-row">
            <zg-auto-field [field]="passwordField" formControlName="password" />
          </div>

          <!-- Confirm Password -->
          <div class="field-row">
            <zg-auto-field [field]="confirmPasswordField" formControlName="confirmPassword" />
            @if (crossErrors()['password_confirmPassword_match']) {
              <span class="cross-error">{{ crossErrors()['password_confirmPassword_match'] }}</span>
            }
          </div>

          <!-- Account Type -->
          <div class="field-row">
            <zg-auto-field [field]="accountTypeField" formControlName="accountType" />
          </div>

          <!-- Conditional: Company Name (only for business) -->
          @if (showCompanyFields()) {
            <div class="field-row conditional">
              <span class="conditional-badge">Conditional</span>
              <zg-auto-field [field]="companyNameField" formControlName="companyName" />
            </div>

            <!-- Conditional: Employee Count (only for business) -->
            <div class="field-row conditional">
              <zg-auto-field [field]="employeeCountField" formControlName="employeeCount" />
            </div>
          }

          <!-- Referral Code -->
          <div class="field-row">
            <zg-auto-field [field]="referralCodeField" formControlName="referralCode" />
          </div>

          <!-- Newsletter -->
          <div class="field-row">
            <zg-auto-field [field]="newsletterField" formControlName="newsletter" />
          </div>

          <div class="actions">
            <button type="button" class="btn btn-secondary" (click)="clearStorage()">
              Clear Saved Data
            </button>
            <button type="submit" class="btn btn-primary" [disabled]="!isFormValid()">
              Register
            </button>
          </div>
        </form>
      </section>

      <!-- Sidebar -->
      <aside class="sidebar">
        <!-- Persistence Info -->
        <div class="card info-card">
          <h3>Form Persistence</h3>
          <p>Form data is auto-saved to localStorage. Refresh the page to see it restored!</p>
          <div class="status">
            <span class="label">Status:</span>
            <span class="value">{{ persistence.exists() ? 'Data saved' : 'No saved data' }}</span>
          </div>
        </div>

        <!-- Conditional Fields Info -->
        <div class="card info-card">
          <h3>Conditional Fields</h3>
          <p>Select "Business" account type to see company fields appear.</p>
          <div class="status">
            <span class="label">Account Type:</span>
            <span class="value">{{ form.get('accountType')?.value || 'Not selected' }}</span>
          </div>
        </div>

        <!-- Cross Validation Info -->
        <div class="card info-card">
          <h3>Cross-Field Validation</h3>
          <p>Password and Confirm Password must match.</p>
          <div class="status">
            <span class="label">Match Status:</span>
            <span class="value" [class.error]="crossErrors()['password_confirmPassword_match']">
              {{ crossErrors()['password_confirmPassword_match'] ? 'Not matching' : 'OK' }}
            </span>
          </div>
        </div>

        <!-- Debug -->
        <div class="card info-card debug">
          <h3>Form State</h3>
          <pre>{{ form.value | json }}</pre>
        </div>
      </aside>
    </div>
  `,
  styles: [`
    h1 { margin: 0 0 0.5rem; }
    h1 + p { color: #718096; margin-bottom: 2rem; }

    .layout {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 2rem;
      align-items: start;
    }

    .card {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);

      h2, h3 {
        margin: 0 0 1rem;
        font-size: 1.1rem;
        color: #667eea;
      }
    }

    .field-row {
      margin-bottom: 1.25rem;
      position: relative;

      &.conditional {
        background: #f0f9ff;
        padding: 1rem;
        border-radius: 8px;
        border-left: 3px solid #667eea;
      }
    }

    .conditional-badge {
      position: absolute;
      top: -8px;
      right: 10px;
      background: #667eea;
      color: white;
      font-size: 0.7rem;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
    }

    .async-status {
      display: block;
      font-size: 0.8rem;
      margin-top: 0.25rem;

      &.checking { color: #4299e1; }
      &.error { color: #e53e3e; }
      &.valid { color: #38a169; }
    }

    .cross-error {
      display: block;
      font-size: 0.8rem;
      color: #e53e3e;
      margin-top: 0.25rem;
    }

    .actions {
      display: flex;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 6px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;

      &.btn-primary {
        background: #667eea;
        color: white;
        &:hover:not(:disabled) { background: #5a67d8; }
        &:disabled { opacity: 0.5; cursor: not-allowed; }
      }

      &.btn-secondary {
        background: #e2e8f0;
        color: #4a5568;
        &:hover { background: #cbd5e0; }
      }
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .info-card {
      h3 { font-size: 1rem; }
      p { color: #718096; font-size: 0.9rem; margin-bottom: 1rem; }

      .status {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem;
        background: #f7fafc;
        border-radius: 6px;
        font-size: 0.85rem;

        .label { color: #718096; }
        .value { font-weight: 500; color: #2d3748; }
        .value.error { color: #e53e3e; }
      }

      &.debug {
        h3 { color: #2d3748; }
        pre {
          margin: 0;
          padding: 0.75rem;
          background: #1a202c;
          color: #a0aec0;
          border-radius: 6px;
          font-size: 0.75rem;
          overflow-x: auto;
        }
      }
    }

    @media (max-width: 1024px) {
      .layout { grid-template-columns: 1fr; }
    }
  `]
})
export class AdvancedComponent implements OnInit, OnDestroy {
  // Field Definitions
  emailField = new EmailField('email', 'Email', {
    required: true,
    placeholder: 'john@example.com'
  });

  passwordField = new PasswordField('password', 'Password', {
    required: true,
    minLength: 8,
    requireUppercase: true,
    requireNumber: true
  });

  confirmPasswordField = new PasswordField('confirmPassword', 'Confirm Password', {
    required: true,
    minLength: 8
  });

  accountTypeField = new SelectField('accountType', 'Account Type', {
    required: true,
    options: [
      { value: 'personal', label: 'Personal' },
      { value: 'business', label: 'Business' },
    ]
  });

  companyNameField = new StringField('companyName', 'Company Name', {
    minLength: 2
  });

  employeeCountField = new NumberField('employeeCount', 'Employee Count', {
    min: 1,
    integer: true
  });

  referralCodeField = new StringField('referralCode', 'Referral Code', {
    placeholder: 'Optional'
  });

  newsletterField = new BooleanField('newsletter', 'Subscribe to newsletter', {});

  // Schema - use without generic type for compatibility
  schema = createFormSchema([
    this.emailField,
    this.passwordField,
    this.confirmPasswordField,
    this.accountTypeField,
    this.companyNameField,
    this.employeeCountField,
    this.referralCodeField,
    this.newsletterField,
  ]);

  form = createFormGroup(this.schema);

  // Persistence
  persistence = new FormPersistence({
    key: 'advanced-demo-form',
    debounce: 500,
    exclude: ['password', 'confirmPassword']
  });

  // Cross-field validation - pass validators to constructor
  crossValidators: CrossFieldValidatorDef<SignupFormData>[] = [
    CrossValidators.passwordMatch('password', 'confirmPassword'),
  ];

  crossRunner = new CrossValidationRunner<SignupFormData>(this.crossValidators);
  crossErrors = signal<Record<string, string | null>>({});

  // Async email validation (simulated)
  emailChecking = signal(false);
  emailError = signal<string | null>(null);
  emailValid = signal(false);
  private emailCheckTimeout: any;

  // Conditional fields
  showCompanyFields = computed(() => {
    return this.form.get('accountType')?.value === 'business';
  });

  ngOnInit() {
    // Load saved form data
    const saved = this.persistence.load();
    if (saved) {
      this.form.patchValue(saved);
    }

    // Auto-save on changes
    this.form.valueChanges.subscribe(values => {
      this.persistence.save(values);
      this.validateCrossFields();
    });

    // Simulate async email validation
    this.form.get('email')?.valueChanges.subscribe(email => {
      this.checkEmailAsync(email);
    });
  }

  ngOnDestroy() {
    if (this.emailCheckTimeout) {
      clearTimeout(this.emailCheckTimeout);
    }
  }

  validateCrossFields() {
    const result = this.crossRunner.validate(this.form.value as SignupFormData);
    this.crossErrors.set(result.errors);
  }

  checkEmailAsync(email: string) {
    // Clear previous timeout
    if (this.emailCheckTimeout) {
      clearTimeout(this.emailCheckTimeout);
    }

    // Reset states
    this.emailChecking.set(false);
    this.emailError.set(null);
    this.emailValid.set(false);

    if (!email || email.length < 5) return;

    // Simulate API check with debounce
    this.emailChecking.set(true);

    this.emailCheckTimeout = setTimeout(() => {
      // Simulate: emails with "taken" are already registered
      if (email.includes('taken')) {
        this.emailError.set('This email is already registered');
        this.emailValid.set(false);
      } else {
        this.emailError.set(null);
        this.emailValid.set(true);
      }
      this.emailChecking.set(false);
    }, 1000);
  }

  isFormValid(): boolean {
    const crossResult = this.crossRunner.validate(this.form.value as SignupFormData);
    return this.form.valid && crossResult.valid && !this.emailError();
  }

  clearStorage() {
    this.persistence.clear();
    this.form.reset();
  }

  onSubmit() {
    if (this.isFormValid()) {
      console.log('Form submitted:', this.form.value);
      alert('Registration successful!');
    }
  }
}
