import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import {
  // Field Types
  StringField,
  PhoneField,
  // Core
  createFormSchema,
  createFormGroup,
  // Turkish Validators
  isValidTCKN,
  isValidVKN,
  isValidTurkishIBAN,
  isValidTurkishPhone,
  isValidTurkishPlate,
  isValidTurkishPostalCode,
  normalizeTurkishPhone,
  // UI
  ZgAutoFieldComponent,
} from '@biyonik/zignal';

@Component({
  selector: 'app-tr-validators',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ZgAutoFieldComponent],
  template: `
    <h1>Turkish Validators</h1>
    <p>Validate Turkish-specific identifiers: TCKN, VKN, IBAN, Phone, Plate, Postal Code</p>

    <div class="grid">
      <!-- TCKN -->
      <section class="card">
        <h2>🆔 TCKN (T.C. Kimlik No)</h2>
        <p class="desc">11-digit Turkish National ID Number with checksum validation</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="tcknValue"
            placeholder="10000000146"
            maxlength="11"
            class="input"
          />
          <button class="btn" (click)="validateTCKN()">Validate</button>
        </div>

        @if (tcknResult() !== null) {
          <div class="result" [class.valid]="tcknResult()" [class.invalid]="!tcknResult()">
            {{ tcknResult() ? '✓ Valid TCKN' : '✗ Invalid TCKN' }}
          </div>
        }

        <div class="code">
          <code>isValidTCKN('{{ tcknValue }}')</code>
        </div>
      </section>

      <!-- VKN -->
      <section class="card">
        <h2>🏢 VKN (Vergi Kimlik No)</h2>
        <p class="desc">10-digit Tax Identification Number</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="vknValue"
            placeholder="1234567890"
            maxlength="10"
            class="input"
          />
          <button class="btn" (click)="validateVKN()">Validate</button>
        </div>

        @if (vknResult() !== null) {
          <div class="result" [class.valid]="vknResult()" [class.invalid]="!vknResult()">
            {{ vknResult() ? '✓ Valid VKN' : '✗ Invalid VKN' }}
          </div>
        }

        <div class="code">
          <code>isValidVKN('{{ vknValue }}')</code>
        </div>
      </section>

      <!-- IBAN -->
      <section class="card">
        <h2>🏦 Turkish IBAN</h2>
        <p class="desc">26-character Turkish IBAN with mod-97 validation</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="ibanValue"
            placeholder="TR330006100519786457841326"
            maxlength="26"
            class="input"
          />
          <button class="btn" (click)="validateIBAN()">Validate</button>
        </div>

        @if (ibanResult() !== null) {
          <div class="result" [class.valid]="ibanResult()" [class.invalid]="!ibanResult()">
            {{ ibanResult() ? '✓ Valid IBAN' : '✗ Invalid IBAN' }}
          </div>
        }

        <div class="code">
          <code>isValidTurkishIBAN('{{ ibanValue }}')</code>
        </div>
      </section>

      <!-- Phone -->
      <section class="card">
        <h2>📱 Turkish Phone</h2>
        <p class="desc">Validates and normalizes Turkish phone numbers</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="phoneValue"
            placeholder="5321234567"
            class="input"
          />
          <button class="btn" (click)="validatePhone()">Validate</button>
        </div>

        @if (phoneResult() !== null) {
          <div class="result" [class.valid]="phoneResult()" [class.invalid]="!phoneResult()">
            {{ phoneResult() ? '✓ Valid Phone' : '✗ Invalid Phone' }}
          </div>
        }

        @if (phoneResult() && phoneNormalized()) {
          <div class="normalized">
            Normalized: <strong>{{ phoneNormalized() }}</strong>
          </div>
        }

        <div class="code">
          <code>isValidTurkishPhone('{{ phoneValue }}')</code>
        </div>
      </section>

      <!-- Plate -->
      <section class="card">
        <h2>🚗 Turkish Plate</h2>
        <p class="desc">Vehicle registration plate (IL KODU + HARF + RAKAM)</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="plateValue"
            placeholder="34ABC1234"
            class="input"
          />
          <button class="btn" (click)="validatePlate()">Validate</button>
        </div>

        @if (plateResult() !== null) {
          <div class="result" [class.valid]="plateResult()" [class.invalid]="!plateResult()">
            {{ plateResult() ? '✓ Valid Plate' : '✗ Invalid Plate' }}
          </div>
        }

        <div class="code">
          <code>isValidTurkishPlate('{{ plateValue }}')</code>
        </div>
      </section>

      <!-- Postal Code -->
      <section class="card">
        <h2>📮 Postal Code</h2>
        <p class="desc">5-digit postal code with province validation</p>

        <div class="input-group">
          <input
            type="text"
            [(ngModel)]="postalValue"
            placeholder="34000"
            maxlength="5"
            class="input"
          />
          <button class="btn" (click)="validatePostal()">Validate</button>
        </div>

        @if (postalResult() !== null) {
          <div class="result" [class.valid]="postalResult()" [class.invalid]="!postalResult()">
            {{ postalResult() ? '✓ Valid Postal Code' : '✗ Invalid Postal Code' }}
          </div>
        }

        <div class="code">
          <code>isValidTurkishPostalCode('{{ postalValue }}')</code>
        </div>
      </section>
    </div>

    <!-- Form Integration Example -->
    <section class="card form-example">
      <h2>Form Integration Example</h2>
      <p>Using PhoneField with Turkish validation</p>

      <form [formGroup]="form">
        <div class="field-row">
          <zg-auto-field [field]="phoneField" formControlName="phone" />
        </div>
        <div class="field-row">
          <zg-auto-field [field]="tcknField" formControlName="tckn" />
        </div>
      </form>

      <div class="form-debug">
        <pre>{{ form.value | json }}</pre>
        <pre>Valid: {{ form.valid }}</pre>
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
        margin: 0 0 0.5rem;
        font-size: 1.1rem;
        color: #2d3748;
      }

      .desc {
        color: #718096;
        font-size: 0.85rem;
        margin-bottom: 1rem;
      }
    }

    .input-group {
      display: flex;
      gap: 0.5rem;
    }

    .input {
      flex: 1;
      padding: 0.6rem 0.75rem;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      font-size: 0.95rem;
      font-family: monospace;

      &:focus {
        outline: none;
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      }
    }

    .btn {
      padding: 0.6rem 1rem;
      background: #667eea;
      color: white;
      border: none;
      border-radius: 6px;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s;

      &:hover { background: #5a67d8; }
    }

    .result {
      margin-top: 0.75rem;
      padding: 0.5rem 0.75rem;
      border-radius: 6px;
      font-size: 0.9rem;
      font-weight: 500;

      &.valid {
        background: #c6f6d5;
        color: #276749;
      }

      &.invalid {
        background: #fed7d7;
        color: #c53030;
      }
    }

    .normalized {
      margin-top: 0.5rem;
      padding: 0.5rem 0.75rem;
      background: #e9d8fd;
      color: #553c9a;
      border-radius: 6px;
      font-size: 0.85rem;
    }

    .code {
      margin-top: 0.75rem;
      padding: 0.5rem 0.75rem;
      background: #1a202c;
      border-radius: 6px;

      code {
        color: #a0aec0;
        font-size: 0.8rem;
      }
    }

    .form-example {
      margin-top: 2rem;

      h2 { color: #667eea; margin-bottom: 0.25rem; }
      p { color: #718096; font-size: 0.9rem; margin-bottom: 1.5rem; }

      .field-row { margin-bottom: 1rem; }

      .form-debug {
        display: flex;
        gap: 1rem;
        margin-top: 1rem;

        pre {
          flex: 1;
          margin: 0;
          padding: 0.75rem;
          background: #1a202c;
          color: #a0aec0;
          border-radius: 6px;
          font-size: 0.8rem;
        }
      }
    }

    @media (max-width: 1024px) {
      .grid { grid-template-columns: repeat(2, 1fr); }
    }

    @media (max-width: 768px) {
      .grid { grid-template-columns: 1fr; }
    }
  `]
})
export class TrValidatorsComponent {
  // TCKN
  tcknValue = '';
  tcknResult = signal<boolean | null>(null);

  // VKN
  vknValue = '';
  vknResult = signal<boolean | null>(null);

  // IBAN
  ibanValue = '';
  ibanResult = signal<boolean | null>(null);

  // Phone
  phoneValue = '';
  phoneResult = signal<boolean | null>(null);
  phoneNormalized = signal<string | null>(null);

  // Plate
  plateValue = '';
  plateResult = signal<boolean | null>(null);

  // Postal
  postalValue = '';
  postalResult = signal<boolean | null>(null);

  // Form integration
  phoneField = new PhoneField('phone', 'Phone Number', {
    required: true,
    country: 'TR'
  });

  tcknField = new StringField('tckn', 'TCKN', {
    required: true,
    minLength: 11,
    maxLength: 11,
    pattern: /^\d{11}$/,
    patternMessage: 'TCKN must be 11 digits'
  });

  schema = createFormSchema([this.phoneField, this.tcknField]);
  form = createFormGroup(this.schema);

  validateTCKN() {
    this.tcknResult.set(isValidTCKN(this.tcknValue));
  }

  validateVKN() {
    this.vknResult.set(isValidVKN(this.vknValue));
  }

  validateIBAN() {
    this.ibanResult.set(isValidTurkishIBAN(this.ibanValue));
  }

  validatePhone() {
    const isValid = isValidTurkishPhone(this.phoneValue);
    this.phoneResult.set(isValid);
    if (isValid) {
      this.phoneNormalized.set(normalizeTurkishPhone(this.phoneValue));
    } else {
      this.phoneNormalized.set(null);
    }
  }

  validatePlate() {
    this.plateResult.set(isValidTurkishPlate(this.plateValue));
  }

  validatePostal() {
    this.postalResult.set(isValidTurkishPostalCode(this.postalValue));
  }
}
