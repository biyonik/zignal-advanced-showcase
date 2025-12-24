import { Component, Type, computed } from '@angular/core';
import { CommonModule, NgComponentOutlet } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import {
  StringField,
  NumberField,
  BooleanField,
  SelectField,
  MultiselectField,
  DateField,
  EmailField,
  PasswordField,
  PhoneField,
  UrlField,
  TextareaField,
  FormSchema,
  FormState,
  MaterialUIAdapter,
  injectUIAdapter,
  FieldRenderContext,
  IField
} from '@biyonik/zignal';

type MaterialFormData = Record<string, unknown>;

interface FieldItem {
  name: string;
  field: IField<unknown>;
  component: Type<unknown> | null;
  context: FieldRenderContext<unknown>;
}

@Component({
  selector: 'app-material',
  standalone: true,
  imports: [
    CommonModule,
    NgComponentOutlet,
    MatCardModule,
    MatButtonModule,
    MatDividerModule
  ],
  template: `
    <div class="container">
      <h1>Material UI Adapter Demo</h1>
      <p class="subtitle">Zignal Material component'leri ile dinamik form render</p>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Kullanici Kayit Formu</mat-card-title>
          <mat-card-subtitle>Tum Material component tipleri - Dinamik Render</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="form-grid">
            @for (item of fieldItems(); track item.name) {
              <div class="form-field" [class.full-width]="isFullWidth(item.field.type)">
                @if (item.component) {
                  <ng-container *ngComponentOutlet="item.component; inputs: { context: item.context }" />
                } @else {
                  <div class="unsupported">
                    {{ item.field.label }} ({{ item.field.type }}) - Component bulunamadi
                  </div>
                }
              </div>
            }
          </div>
        </mat-card-content>

        <mat-card-actions>
          <button mat-raised-button color="primary" (click)="onSubmit()">
            Kaydet
          </button>
          <button mat-button (click)="onReset()">
            Sifirla
          </button>
        </mat-card-actions>
      </mat-card>

      <!-- Form State Debug -->
      <mat-card class="debug-card">
        <mat-card-header>
          <mat-card-title>Form State</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="debug-grid">
            <div>
              <strong>Valid:</strong> {{ form.valid() }}
            </div>
            <div>
              <strong>Dirty:</strong> {{ form.dirty() }}
            </div>
            <div>
              <strong>Pristine:</strong> {{ form.pristine() }}
            </div>
          </div>
          <pre>{{ form.values() | json }}</pre>
        </mat-card-content>
      </mat-card>

      <!-- Component Mapping Info -->
      <mat-card class="info-card">
        <mat-card-header>
          <mat-card-title>Material Component Mapping</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <table class="mapping-table">
            <thead>
              <tr>
                <th>Field Type</th>
                <th>Material Component</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>string, email, url, phone, password, number, textarea</td><td>ZgMatInputComponent</td></tr>
              <tr><td>boolean</td><td>ZgMatCheckboxComponent</td></tr>
              <tr><td>select</td><td>ZgMatSelectComponent</td></tr>
              <tr><td>multiselect</td><td>ZgMatChipsComponent</td></tr>
              <tr><td>date</td><td>ZgMatDatepickerComponent</td></tr>
            </tbody>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container {
      max-width: 900px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    h1 {
      margin-bottom: 0.5rem;
    }

    .subtitle {
      color: #666;
      margin-bottom: 2rem;
    }

    mat-card {
      margin-bottom: 2rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      padding: 1rem 0;
    }

    .form-field {
      min-width: 0;
    }

    .form-field.full-width {
      grid-column: 1 / -1;
    }

    .unsupported {
      padding: 1rem;
      background: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 4px;
      color: #856404;
    }

    mat-card-actions {
      padding: 1rem;
      display: flex;
      gap: 1rem;
    }

    .debug-card {
      background: #f5f5f5;
    }

    .debug-grid {
      display: flex;
      gap: 2rem;
      margin-bottom: 1rem;
    }

    pre {
      background: #fff;
      padding: 1rem;
      border-radius: 4px;
      overflow-x: auto;
      font-size: 12px;
    }

    .info-card {
      background: #e3f2fd;
    }

    .mapping-table {
      width: 100%;
      border-collapse: collapse;
    }

    .mapping-table th,
    .mapping-table td {
      padding: 0.75rem;
      text-align: left;
      border-bottom: 1px solid #ddd;
    }

    .mapping-table th {
      background: #bbdefb;
      font-weight: 600;
    }

    @media (max-width: 600px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MaterialComponent {
  private adapter = injectUIAdapter() as MaterialUIAdapter;

  // Define all fields
  private fields = [
    new StringField('firstName', 'Ad', {
      required: true,
      minLength: 2,
      placeholder: 'Adinizi girin',
      hint: 'En az 2 karakter'
    }),
    new StringField('lastName', 'Soyad', {
      required: true,
      minLength: 2,
      placeholder: 'Soyadinizi girin'
    }),
    new EmailField('email', 'E-posta', {
      required: true,
      placeholder: 'ornek@email.com',
      hint: 'Gecerli bir e-posta adresi girin'
    }),
    new PasswordField('password', 'Sifre', {
      required: true,
      minLength: 8,
      hint: 'En az 8 karakter'
    }),
    new PhoneField('phone', 'Telefon', {
      required: false,
      placeholder: '5XX XXX XX XX',
      hint: 'Opsiyonel'
    }),
    new UrlField('website', 'Website', {
      required: false,
      placeholder: 'https://example.com',
      hint: 'Opsiyonel'
    }),
    new NumberField('age', 'Yas', {
      required: true,
      min: 18,
      max: 100,
      integer: true,
      hint: '18-100 arasi'
    }),
    new DateField('birthDate', 'Dogum Tarihi', {
      required: true,
      hint: 'Takvimden secin'
    }),
    new SelectField('country', 'Ulke', {
      required: true,
      placeholder: 'Ulke secin',
      options: [
        { label: 'Turkiye', value: 'TR' },
        { label: 'Amerika', value: 'US' },
        { label: 'Almanya', value: 'DE' },
        { label: 'Ingiltere', value: 'GB' },
        { label: 'Fransa', value: 'FR' }
      ]
    }),
    new MultiselectField('skills', 'Yetenekler', {
      required: true,
      placeholder: 'Yetenek ekleyin',
      hint: 'En az bir yetenek secin',
      options: [
        { label: 'JavaScript', value: 'js' },
        { label: 'TypeScript', value: 'ts' },
        { label: 'Angular', value: 'angular' },
        { label: 'React', value: 'react' },
        { label: 'Vue', value: 'vue' },
        { label: 'Node.js', value: 'nodejs' },
        { label: 'Python', value: 'python' },
        { label: 'Java', value: 'java' }
      ]
    }),
    new TextareaField('bio', 'Hakkinda', {
      required: false,
      placeholder: 'Kendinizi kisaca tanitiniz...',
      hint: 'Maksimum 500 karakter',
      maxLength: 500
    }),
    new BooleanField('acceptTerms', 'Kullanim kosullarini kabul ediyorum', {
      required: true,
      hint: 'Devam etmek icin kabul etmelisiniz'
    }),
    new BooleanField('newsletter', 'Bulten aboneligi', {
      required: false,
      hint: 'Yeniliklerden haberdar olun'
    })
  ];

  // Create schema and form
  schema = new FormSchema<MaterialFormData>(this.fields);
  form: FormState<MaterialFormData> = this.schema.createForm({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    website: '',
    age: null,
    birthDate: null,
    country: '',
    skills: [],
    bio: '',
    acceptTerms: false,
    newsletter: true
  });

  // Create field items with dynamic components
  fieldItems = computed<FieldItem[]>(() => {
    return this.fields.map(field => {
      const component = this.adapter.getComponent(field.type);
      return {
        name: field.name,
        field,
        component,
        context: {
          field,
          state: this.form.fields[field.name],
          adapter: this.adapter
        }
      };
    });
  });

  isFullWidth(fieldType: string): boolean {
    return ['textarea', 'multiselect'].includes(fieldType);
  }

  onSubmit(): void {
    this.form.touchAll();

    if (this.form.valid()) {
      console.log('Form Data:', this.form.getValues());
      alert('Form basariyla gonderildi! Konsolu kontrol edin.');
    } else {
      console.log('Form Errors:', this.form.errors());
      alert('Lutfen tum alanlari dogru doldurun.');
    }
  }

  onReset(): void {
    this.form.reset();
  }
}
