import { Component, ChangeDetectionStrategy, forwardRef, signal, computed, input } from '@angular/core';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, } from '@angular/forms';
import { StringField } from '../../fields/string.field';
import { NumberField } from '../../fields/number.field';
import { BooleanField } from '../../fields/boolean.field';
import { SelectField } from '../../fields/select.field';
import { MultiselectField } from '../../fields/multiselect.field';
import { TextareaField } from '../../fields/textarea.field';
import { PasswordField } from '../../fields/password.field';
import { EmailField } from '../../fields/email.field';
import { UrlField } from '../../fields/url.field';
import { PhoneField } from '../../fields/phone.field';
import { ColorField } from '../../fields/color.field';
import { DateField } from '../../fields/date.field';
import { FileField } from '../../fields/file.field';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Field tipine göre otomatik UI render eden bileşen.
 * EN: Component that automatically renders UI based on field type.
 */
export class ZgAutoFieldComponent {
    field = input.required();
    showLabel = input(true);
    showHint = input(true);
    showErrors = input(true);
    value = signal(null);
    isDisabled = signal(false);
    isTouched = signal(false);
    showPassword = signal(false);
    textareaCharCount = computed(() => {
        const val = this.value();
        if (typeof val === 'string') {
            return val.length;
        }
        return 0;
    });
    fieldType = computed(() => {
        const f = this.field();
        if (f instanceof PasswordField)
            return 'password';
        if (f instanceof EmailField)
            return 'email';
        if (f instanceof UrlField)
            return 'url';
        if (f instanceof PhoneField)
            return 'phone';
        if (f instanceof ColorField)
            return 'color';
        if (f instanceof DateField)
            return 'date';
        if (f instanceof FileField)
            return 'file';
        if (f instanceof MultiselectField)
            return 'multiselect';
        if (f instanceof StringField)
            return 'string';
        if (f instanceof NumberField)
            return 'number';
        if (f instanceof BooleanField)
            return 'boolean';
        if (f instanceof SelectField)
            return 'select';
        if (f instanceof TextareaField)
            return 'textarea';
        return 'unknown';
    });
    stringInputType = computed(() => {
        const config = this.field().config;
        if (config.email)
            return 'email';
        if (config.url)
            return 'url';
        return 'text';
    });
    numberConfig = computed(() => this.field() instanceof NumberField ? this.field().config : null);
    passwordConfig = computed(() => {
        const f = this.field();
        return f instanceof PasswordField ? f.config : null;
    });
    phoneConfig = computed(() => {
        const f = this.field();
        return f instanceof PhoneField ? f.config : null;
    });
    colorConfig = computed(() => {
        const f = this.field();
        return f instanceof ColorField ? f.config : null;
    });
    selectConfig = computed(() => {
        const f = this.field();
        if (f instanceof SelectField) {
            return f.config;
        }
        return null;
    });
    selectOptions = computed(() => {
        const f = this.field();
        if (f instanceof SelectField) {
            return f.config.options ?? [];
        }
        return [];
    });
    textareaConfig = computed(() => this.field() instanceof TextareaField ? this.field().config : null);
    multiselectConfig = computed(() => {
        const f = this.field();
        return f instanceof MultiselectField ? f.config : null;
    });
    fileConfig = computed(() => {
        const f = this.field();
        return f instanceof FileField ? f.config : null;
    });
    dateConfig = computed(() => {
        const f = this.field();
        return f instanceof DateField ? f.config : null;
    });
    passwordStrength = computed(() => {
        const f = this.field();
        if (f instanceof PasswordField) {
            return f.getStrengthPercentage(this.value());
        }
        return 0;
    });
    passwordStrengthText = computed(() => {
        const strength = this.passwordStrength();
        if (strength <= 25)
            return 'Zayıf';
        if (strength <= 50)
            return 'Orta';
        if (strength <= 75)
            return 'İyi';
        return 'Güçlü';
    });
    phonePlaceholder = computed(() => {
        const f = this.field();
        if (f instanceof PhoneField) {
            return f.getExample();
        }
        return '';
    });
    // Date helpers
    dateValue = computed(() => {
        const val = this.value();
        if (val instanceof Date) {
            return val.toISOString().split('T')[0];
        }
        return '';
    });
    dateMin = computed(() => {
        const config = this.dateConfig();
        if (config?.minToday) {
            return new Date().toISOString().split('T')[0];
        }
        if (config?.min) {
            return config.min.toISOString().split('T')[0];
        }
        return null;
    });
    dateMax = computed(() => {
        const config = this.dateConfig();
        if (config?.maxToday) {
            return new Date().toISOString().split('T')[0];
        }
        if (config?.max) {
            return config.max.toISOString().split('T')[0];
        }
        return null;
    });
    // Multiselect helpers
    multiselectValue = computed(() => {
        const val = this.value();
        return Array.isArray(val) ? val : [];
    });
    availableMultiselectOptions = computed(() => {
        const config = this.multiselectConfig();
        if (!config)
            return [];
        const selected = this.multiselectValue();
        return config.options.filter(opt => !selected.includes(opt.value) && !opt.disabled);
    });
    isMaxSelected = computed(() => {
        const config = this.multiselectConfig();
        if (!config?.maxSelections)
            return false;
        return this.multiselectValue().length >= config.maxSelections;
    });
    multiselectPlaceholder = computed(() => {
        if (this.isMaxSelected())
            return 'Maksimum seçim sayısına ulaşıldı';
        return 'Seçim ekle...';
    });
    // File helpers
    fileAccept = computed(() => {
        const f = this.field();
        if (f instanceof FileField) {
            return f.getAcceptAttribute();
        }
        return '';
    });
    fileValue = computed(() => {
        return this.value();
    });
    isFileArray = computed(() => {
        return Array.isArray(this.fileValue());
    });
    fileValueArray = computed(() => {
        const val = this.fileValue();
        return Array.isArray(val) ? val : [];
    });
    fileValueSingle = computed(() => {
        const val = this.fileValue();
        return Array.isArray(val) ? null : val;
    });
    validationResult = computed(() => this.field().schema().safeParse(this.value()));
    hasError = computed(() => this.isTouched() && !this.validationResult().success);
    errorMessage = computed(() => {
        if (!this.hasError())
            return null;
        const result = this.validationResult();
        return result.success
            ? null
            : result.error?.issues?.[0]?.message ?? 'Geçersiz değer';
    });
    onChange = () => { };
    onTouched = () => { };
    writeValue(val) {
        this.value.set(val);
    }
    registerOnChange(fn) {
        this.onChange = fn;
    }
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    setDisabledState(disabled) {
        this.isDisabled.set(disabled);
    }
    validate(control) {
        const result = this.field().schema().safeParse(control.value);
        if (result.success)
            return null;
        const errors = {};
        const zodIssues = result.error?.issues ?? [];
        for (const issue of zodIssues) {
            errors[issue.code || 'zodError'] = {
                message: issue.message,
                path: issue.path,
            };
        }
        return Object.keys(errors).length > 0 ? errors : null;
    }
    togglePassword() {
        this.showPassword.update(v => !v);
    }
    onInput(event) {
        const value = event.target.value;
        this.value.set(value);
        this.onChange(value);
    }
    onNumberInput(event) {
        const num = event.target.valueAsNumber;
        const value = (isNaN(num) ? null : num);
        this.value.set(value);
        this.onChange(value);
    }
    onCheckboxChange(event) {
        const value = event.target.checked;
        this.value.set(value);
        this.onChange(value);
    }
    onSelectChange(event) {
        const rawValue = event.target.value;
        // Handle empty string for clearable selects
        const value = rawValue === '' ? null : rawValue;
        this.value.set(value);
        this.onChange(value);
    }
    onDateInput(event) {
        const dateStr = event.target.value;
        if (!dateStr) {
            this.value.set(null);
            this.onChange(null);
            return;
        }
        const date = new Date(dateStr);
        this.value.set(date);
        this.onChange(date);
    }
    onColorInput(event) {
        const value = event.target.value;
        this.value.set(value);
        this.onChange(value);
    }
    onColorPresetClick(preset) {
        const value = preset;
        this.value.set(value);
        this.onChange(value);
    }
    // Multiselect methods
    getOptionLabel(value) {
        const config = this.multiselectConfig();
        if (!config)
            return String(value);
        const option = config.options.find(opt => opt.value === value);
        return option?.label ?? String(value);
    }
    onMultiselectAdd(event) {
        const select = event.target;
        const newValue = select.value;
        if (!newValue)
            return;
        const current = this.multiselectValue();
        // Type coercion based on existing values or config
        const config = this.multiselectConfig();
        const option = config?.options.find(opt => String(opt.value) === newValue);
        const typedValue = option?.value ?? newValue;
        if (!current.includes(typedValue)) {
            const updated = [...current, typedValue];
            this.value.set(updated);
            this.onChange(updated);
        }
        select.value = ''; // Reset select
    }
    removeMultiselectValue(valueToRemove) {
        const current = this.multiselectValue();
        const updated = current.filter(v => v !== valueToRemove);
        this.value.set(updated);
        this.onChange(updated);
    }
    selectAllMultiselect() {
        const config = this.multiselectConfig();
        if (!config)
            return;
        const allValues = config.options
            .filter(opt => !opt.disabled)
            .map(opt => opt.value);
        // Respect max if set
        const max = config.maxSelections;
        const limited = max ? allValues.slice(0, max) : allValues;
        this.value.set(limited);
        this.onChange(limited);
    }
    // File methods
    async onFileChange(event) {
        const input = event.target;
        const files = input.files;
        if (!files || files.length === 0)
            return;
        const f = this.field();
        if (!(f instanceof FileField))
            return;
        const config = this.fileConfig();
        const fileInfos = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const preview = await this.createFilePreview(file);
            fileInfos.push(f.createFileInfo(file, preview ?? undefined));
        }
        if (config?.multiple) {
            const current = this.fileValueArray();
            const updated = [...current, ...fileInfos];
            this.value.set(updated);
            this.onChange(updated);
        }
        else {
            const value = fileInfos[0];
            this.value.set(value);
            this.onChange(value);
        }
        // Reset input
        input.value = '';
    }
    createFilePreview(file) {
        return new Promise((resolve) => {
            if (!file.type.startsWith('image/')) {
                resolve(null);
                return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }
    removeFile(fileToRemove) {
        const current = this.fileValueArray();
        const updated = current.filter(f => f.name !== fileToRemove.name);
        this.value.set(updated);
        this.onChange(updated);
    }
    clearFile() {
        this.value.set(null);
        this.onChange(null);
    }
    isImageFile(file) {
        return file.type.startsWith('image/');
    }
    getFileIcon(file) {
        const f = this.field();
        if (f instanceof FileField) {
            const iconName = f.getFileIcon(file);
            const icons = {
                image: '🖼️',
                video: '🎬',
                audio: '🎵',
                pdf: '📄',
                document: '📝',
                spreadsheet: '📊',
                archive: '📦',
                file: '📁'
            };
            return icons[iconName] ?? '📁';
        }
        return '📁';
    }
    formatFileSize(bytes) {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    onBlur() {
        this.isTouched.set(true);
        this.onTouched();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgAutoFieldComponent, isStandalone: true, selector: "zg-auto-field", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, showLabel: { classPropertyName: "showLabel", publicName: "showLabel", isSignal: true, isRequired: false, transformFunction: null }, showHint: { classPropertyName: "showHint", publicName: "showHint", isSignal: true, isRequired: false, transformFunction: null }, showErrors: { classPropertyName: "showErrors", publicName: "showErrors", isSignal: true, isRequired: false, transformFunction: null } }, providers: [
            { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
            { provide: NG_VALIDATORS, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
        ], ngImport: i0, template: `
        @if (showLabel() && field() && fieldType() !== 'boolean') {
            <label [for]="field().name" class="zg-label">
                {{ field().label }}
                @if (field().config.required) {
                    <span class="zg-required">*</span>
                }
            </label>
        }

        @switch (fieldType()) {
            @case ('string') {
                <input
                    [id]="field().name"
                    [type]="stringInputType()"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('password') {
                <div class="zg-password-wrapper">
                    <input
                        [id]="field().name"
                        [type]="showPassword() ? 'text' : 'password'"
                        [value]="value() ?? ''"
                        [placeholder]="field().config.placeholder ?? ''"
                        [disabled]="isDisabled()"
                        [readonly]="field().config.readonly ?? false"
                        [required]="field().config.required ?? false"
                        [attr.minlength]="passwordConfig()?.minLength"
                        [attr.maxlength]="passwordConfig()?.maxLength"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input"
                        [class.zg-input--error]="hasError()"
                        autocomplete="new-password"
                    />
                    <button 
                        type="button" 
                        class="zg-password-toggle"
                        (click)="togglePassword()"
                        [disabled]="isDisabled()">
                        {{ showPassword() ? '🙈' : '👁️' }}
                    </button>
                </div>
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
                        <span class="zg-strength-text">{{ passwordStrengthText() }}</span>
                    </div>
                }
            }

            @case ('email') {
                <input
                    [id]="field().name"
                    type="email"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'ornek@email.com'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="email"
                />
            }

            @case ('url') {
                <input
                    [id]="field().name"
                    type="url"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'https://'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="url"
                />
            }

            @case ('phone') {
                <input
                    [id]="field().name"
                    type="tel"
                    [value]="value() ?? ''"
                    [placeholder]="phoneConfig()?.placeholder ?? phonePlaceholder()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="tel"
                />
            }

            @case ('color') {
                <div class="zg-color-field">
                    <input
                        [id]="field().name"
                        type="color"
                        [value]="value() ?? '#000000'"
                        [disabled]="isDisabled()"
                        (input)="onColorInput($event)"
                        (blur)="onBlur()"
                        class="zg-color-input"
                    />
                    <input
                        type="text"
                        [value]="value() ?? ''"
                        [placeholder]="'#RRGGBB'"
                        [disabled]="isDisabled()"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input zg-color-text"
                        [class.zg-input--error]="hasError()"
                    />
                    @if (colorConfig()?.presets?.length) {
                        <div class="zg-color-presets">
                            @for (preset of colorConfig()?.presets; track preset) {
                                <button
                                    type="button"
                                    class="zg-color-preset"
                                    [style.background-color]="preset"
                                    [class.zg-color-preset--selected]="value() === preset"
                                    (click)="onColorPresetClick(preset)"
                                    [disabled]="isDisabled()">
                                </button>
                            }
                        </div>
                    }
                </div>
            }

            @case ('number') {
                <input
                    [id]="field().name"
                    type="number"
                    [value]="value()"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [min]="numberConfig()?.min"
                    [max]="numberConfig()?.max"
                    [step]="numberConfig()?.integer ? 1 : 'any'"
                    (input)="onNumberInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('boolean') {
                <label class="zg-checkbox">
                    <input
                        [id]="field().name"
                        type="checkbox"
                        [checked]="!!value()"
                        [disabled]="isDisabled()"
                        (change)="onCheckboxChange($event)"
                        (blur)="onBlur()"
                    />
                    <span class="zg-checkbox-label">{{ field().label }}</span>
                    @if (field().config.required) {
                        <span class="zg-required">*</span>
                    }
                </label>
            }

            @case ('date') {
                <input
                    [id]="field().name"
                    type="date"
                    [value]="dateValue()"
                    [min]="dateMin()"
                    [max]="dateMax()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onDateInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('select') {
                <select
                    [id]="field().name"
                    [value]="value()"
                    [disabled]="isDisabled()"
                    [required]="field().config.required ?? false"
                    (change)="onSelectChange($event)"
                    (blur)="onBlur()"
                    class="zg-select"
                    [class.zg-select--error]="hasError()"
                >
                    @if (selectConfig()?.clearable !== false) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        @if (option.group) {
                            <!-- Grouped options handled separately -->
                        } @else {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    }
                </select>
            }

            @case ('multiselect') {
                <div class="zg-multiselect" [class.zg-multiselect--error]="hasError()">
                    <div class="zg-multiselect-selected">
                        @for (val of multiselectValue(); track val) {
                            <span class="zg-multiselect-chip">
                                {{ getOptionLabel(val) }}
                                <button type="button" 
                                        class="zg-multiselect-chip-remove"
                                        (click)="removeMultiselectValue(val)"
                                        [disabled]="isDisabled()">×</button>
                            </span>
                        }
                    </div>
                    <select
                        [id]="field().name"
                        [disabled]="isDisabled() || isMaxSelected()"
                        (change)="onMultiselectAdd($event)"
                        (blur)="onBlur()"
                        class="zg-select"
                    >
                        <option value="">{{ multiselectPlaceholder() }}</option>
                        @for (option of availableMultiselectOptions(); track option.value) {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    </select>
                    @if (multiselectConfig()?.showSelectAll && availableMultiselectOptions().length > 0) {
                        <button type="button" 
                                class="zg-multiselect-select-all"
                                (click)="selectAllMultiselect()"
                                [disabled]="isDisabled()">
                            Tümünü Seç
                        </button>
                    }
                </div>
            }

            @case ('textarea') {
                <textarea
                    [id]="field().name"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [rows]="textareaConfig()?.rows ?? 3"
                    [attr.maxlength]="textareaConfig()?.maxLength"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
                @if (textareaConfig()?.maxLength) {
                    <div class="zg-char-count">
                        {{ textareaCharCount() }} / {{ textareaConfig()?.maxLength }}
                    </div>
                }
            }

            @case ('file') {
                <div class="zg-file-field" [class.zg-file-field--error]="hasError()">
                    <input
                        #fileInput
                        [id]="field().name"
                        type="file"
                        [accept]="fileAccept()"
                        [multiple]="fileConfig()?.multiple ?? false"
                        [disabled]="isDisabled()"
                        (change)="onFileChange($event)"
                        class="zg-file-input"
                    />
                    <label [for]="field().name" class="zg-file-label">
                        <span class="zg-file-icon">📁</span>
                        <span class="zg-file-text">
                            {{ fileConfig()?.multiple ? 'Dosyaları seçin veya sürükleyin' : 'Dosya seçin veya sürükleyin' }}
                        </span>
                    </label>
                    
                    @if (fileValue()) {
                        <div class="zg-file-preview">
                            @if (isFileArray()) {
                                @for (file of fileValueArray(); track file.name) {
                                    <div class="zg-file-item">
                                        @if (isImageFile(file)) {
                                            <img [src]="file.preview" [alt]="file.name" class="zg-file-thumb" />
                                        } @else {
                                            <span class="zg-file-icon-small">{{ getFileIcon(file) }}</span>
                                        }
                                        <span class="zg-file-name">{{ file.name }}</span>
                                        <span class="zg-file-size">{{ formatFileSize(file.size) }}</span>
                                        <button type="button" 
                                                class="zg-file-remove"
                                                (click)="removeFile(file)"
                                                [disabled]="isDisabled()">×</button>
                                    </div>
                                }
                            } @else {
                                <div class="zg-file-item">
                                    @if (isImageFile(fileValueSingle()!)) {
                                        <img [src]="fileValueSingle()!.preview" [alt]="fileValueSingle()!.name" class="zg-file-thumb" />
                                    } @else {
                                        <span class="zg-file-icon-small">{{ getFileIcon(fileValueSingle()!) }}</span>
                                    }
                                    <span class="zg-file-name">{{ fileValueSingle()!.name }}</span>
                                    <span class="zg-file-size">{{ formatFileSize(fileValueSingle()!.size) }}</span>
                                    <button type="button" 
                                            class="zg-file-remove"
                                            (click)="clearFile()"
                                            [disabled]="isDisabled()">×</button>
                                </div>
                            }
                        </div>
                    }
                </div>
            }

            @default {
                <input
                    [id]="field().name"
                    type="text"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                />
            }
        }

        @if (showHint() && field().config.hint && !hasError()) {
            <div class="zg-hint">{{ field().config.hint }}</div>
        }

        @if (showErrors() && hasError() && errorMessage()) {
            <div class="zg-error" role="alert">{{ errorMessage() }}</div>
        }
    `, isInline: true, styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s;background-color:#fff}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem;cursor:pointer}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-char-count{color:#6b7280;font-size:.75rem;text-align:right;margin-top:.25rem}.zg-password-wrapper{position:relative;display:flex}.zg-password-wrapper .zg-input{padding-right:2.5rem}.zg-password-toggle{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.5rem;overflow:hidden;display:flex;align-items:center;gap:.5rem}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s;flex-shrink:0}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-strength-text{font-size:.7rem;color:#6b7280;white-space:nowrap}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}.zg-multiselect{display:flex;flex-direction:column;gap:.5rem}.zg-multiselect-selected{display:flex;flex-wrap:wrap;gap:.25rem;min-height:1.5rem}.zg-multiselect-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.125rem .5rem;background-color:#e5e7eb;border-radius:9999px;font-size:.875rem}.zg-multiselect-chip-remove{background:none;border:none;cursor:pointer;font-size:1rem;line-height:1;color:#6b7280;padding:0}.zg-multiselect-chip-remove:hover{color:#dc2626}.zg-multiselect-select-all{align-self:flex-start;padding:.25rem .5rem;font-size:.75rem;background:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;cursor:pointer}.zg-multiselect--error .zg-select{border-color:#dc2626}.zg-file-input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}.zg-file-label{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;border:2px dashed #d1d5db;border-radius:.5rem;cursor:pointer;transition:border-color .15s,background-color .15s}.zg-file-label:hover{border-color:#3b82f6;background-color:#f0f9ff}.zg-file-icon{font-size:2rem;margin-bottom:.5rem}.zg-file-text{color:#6b7280;font-size:.875rem}.zg-file-preview{margin-top:.5rem;display:flex;flex-direction:column;gap:.5rem}.zg-file-item{display:flex;align-items:center;gap:.5rem;padding:.5rem;background-color:#f9fafb;border-radius:.375rem}.zg-file-thumb{width:2.5rem;height:2.5rem;object-fit:cover;border-radius:.25rem}.zg-file-icon-small{font-size:1.5rem}.zg-file-name{flex:1;font-size:.875rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-file-size{font-size:.75rem;color:#6b7280}.zg-file-remove{background:none;border:none;cursor:pointer;font-size:1.25rem;color:#6b7280;padding:.25rem}.zg-file-remove:hover{color:#dc2626}.zg-file-field--error .zg-file-label{border-color:#dc2626}\n"], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-auto-field', standalone: true, imports: [], template: `
        @if (showLabel() && field() && fieldType() !== 'boolean') {
            <label [for]="field().name" class="zg-label">
                {{ field().label }}
                @if (field().config.required) {
                    <span class="zg-required">*</span>
                }
            </label>
        }

        @switch (fieldType()) {
            @case ('string') {
                <input
                    [id]="field().name"
                    [type]="stringInputType()"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('password') {
                <div class="zg-password-wrapper">
                    <input
                        [id]="field().name"
                        [type]="showPassword() ? 'text' : 'password'"
                        [value]="value() ?? ''"
                        [placeholder]="field().config.placeholder ?? ''"
                        [disabled]="isDisabled()"
                        [readonly]="field().config.readonly ?? false"
                        [required]="field().config.required ?? false"
                        [attr.minlength]="passwordConfig()?.minLength"
                        [attr.maxlength]="passwordConfig()?.maxLength"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input"
                        [class.zg-input--error]="hasError()"
                        autocomplete="new-password"
                    />
                    <button 
                        type="button" 
                        class="zg-password-toggle"
                        (click)="togglePassword()"
                        [disabled]="isDisabled()">
                        {{ showPassword() ? '🙈' : '👁️' }}
                    </button>
                </div>
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
                        <span class="zg-strength-text">{{ passwordStrengthText() }}</span>
                    </div>
                }
            }

            @case ('email') {
                <input
                    [id]="field().name"
                    type="email"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'ornek@email.com'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="email"
                />
            }

            @case ('url') {
                <input
                    [id]="field().name"
                    type="url"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'https://'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="url"
                />
            }

            @case ('phone') {
                <input
                    [id]="field().name"
                    type="tel"
                    [value]="value() ?? ''"
                    [placeholder]="phoneConfig()?.placeholder ?? phonePlaceholder()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="tel"
                />
            }

            @case ('color') {
                <div class="zg-color-field">
                    <input
                        [id]="field().name"
                        type="color"
                        [value]="value() ?? '#000000'"
                        [disabled]="isDisabled()"
                        (input)="onColorInput($event)"
                        (blur)="onBlur()"
                        class="zg-color-input"
                    />
                    <input
                        type="text"
                        [value]="value() ?? ''"
                        [placeholder]="'#RRGGBB'"
                        [disabled]="isDisabled()"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input zg-color-text"
                        [class.zg-input--error]="hasError()"
                    />
                    @if (colorConfig()?.presets?.length) {
                        <div class="zg-color-presets">
                            @for (preset of colorConfig()?.presets; track preset) {
                                <button
                                    type="button"
                                    class="zg-color-preset"
                                    [style.background-color]="preset"
                                    [class.zg-color-preset--selected]="value() === preset"
                                    (click)="onColorPresetClick(preset)"
                                    [disabled]="isDisabled()">
                                </button>
                            }
                        </div>
                    }
                </div>
            }

            @case ('number') {
                <input
                    [id]="field().name"
                    type="number"
                    [value]="value()"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [min]="numberConfig()?.min"
                    [max]="numberConfig()?.max"
                    [step]="numberConfig()?.integer ? 1 : 'any'"
                    (input)="onNumberInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('boolean') {
                <label class="zg-checkbox">
                    <input
                        [id]="field().name"
                        type="checkbox"
                        [checked]="!!value()"
                        [disabled]="isDisabled()"
                        (change)="onCheckboxChange($event)"
                        (blur)="onBlur()"
                    />
                    <span class="zg-checkbox-label">{{ field().label }}</span>
                    @if (field().config.required) {
                        <span class="zg-required">*</span>
                    }
                </label>
            }

            @case ('date') {
                <input
                    [id]="field().name"
                    type="date"
                    [value]="dateValue()"
                    [min]="dateMin()"
                    [max]="dateMax()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onDateInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('select') {
                <select
                    [id]="field().name"
                    [value]="value()"
                    [disabled]="isDisabled()"
                    [required]="field().config.required ?? false"
                    (change)="onSelectChange($event)"
                    (blur)="onBlur()"
                    class="zg-select"
                    [class.zg-select--error]="hasError()"
                >
                    @if (selectConfig()?.clearable !== false) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        @if (option.group) {
                            <!-- Grouped options handled separately -->
                        } @else {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    }
                </select>
            }

            @case ('multiselect') {
                <div class="zg-multiselect" [class.zg-multiselect--error]="hasError()">
                    <div class="zg-multiselect-selected">
                        @for (val of multiselectValue(); track val) {
                            <span class="zg-multiselect-chip">
                                {{ getOptionLabel(val) }}
                                <button type="button" 
                                        class="zg-multiselect-chip-remove"
                                        (click)="removeMultiselectValue(val)"
                                        [disabled]="isDisabled()">×</button>
                            </span>
                        }
                    </div>
                    <select
                        [id]="field().name"
                        [disabled]="isDisabled() || isMaxSelected()"
                        (change)="onMultiselectAdd($event)"
                        (blur)="onBlur()"
                        class="zg-select"
                    >
                        <option value="">{{ multiselectPlaceholder() }}</option>
                        @for (option of availableMultiselectOptions(); track option.value) {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    </select>
                    @if (multiselectConfig()?.showSelectAll && availableMultiselectOptions().length > 0) {
                        <button type="button" 
                                class="zg-multiselect-select-all"
                                (click)="selectAllMultiselect()"
                                [disabled]="isDisabled()">
                            Tümünü Seç
                        </button>
                    }
                </div>
            }

            @case ('textarea') {
                <textarea
                    [id]="field().name"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [rows]="textareaConfig()?.rows ?? 3"
                    [attr.maxlength]="textareaConfig()?.maxLength"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
                @if (textareaConfig()?.maxLength) {
                    <div class="zg-char-count">
                        {{ textareaCharCount() }} / {{ textareaConfig()?.maxLength }}
                    </div>
                }
            }

            @case ('file') {
                <div class="zg-file-field" [class.zg-file-field--error]="hasError()">
                    <input
                        #fileInput
                        [id]="field().name"
                        type="file"
                        [accept]="fileAccept()"
                        [multiple]="fileConfig()?.multiple ?? false"
                        [disabled]="isDisabled()"
                        (change)="onFileChange($event)"
                        class="zg-file-input"
                    />
                    <label [for]="field().name" class="zg-file-label">
                        <span class="zg-file-icon">📁</span>
                        <span class="zg-file-text">
                            {{ fileConfig()?.multiple ? 'Dosyaları seçin veya sürükleyin' : 'Dosya seçin veya sürükleyin' }}
                        </span>
                    </label>
                    
                    @if (fileValue()) {
                        <div class="zg-file-preview">
                            @if (isFileArray()) {
                                @for (file of fileValueArray(); track file.name) {
                                    <div class="zg-file-item">
                                        @if (isImageFile(file)) {
                                            <img [src]="file.preview" [alt]="file.name" class="zg-file-thumb" />
                                        } @else {
                                            <span class="zg-file-icon-small">{{ getFileIcon(file) }}</span>
                                        }
                                        <span class="zg-file-name">{{ file.name }}</span>
                                        <span class="zg-file-size">{{ formatFileSize(file.size) }}</span>
                                        <button type="button" 
                                                class="zg-file-remove"
                                                (click)="removeFile(file)"
                                                [disabled]="isDisabled()">×</button>
                                    </div>
                                }
                            } @else {
                                <div class="zg-file-item">
                                    @if (isImageFile(fileValueSingle()!)) {
                                        <img [src]="fileValueSingle()!.preview" [alt]="fileValueSingle()!.name" class="zg-file-thumb" />
                                    } @else {
                                        <span class="zg-file-icon-small">{{ getFileIcon(fileValueSingle()!) }}</span>
                                    }
                                    <span class="zg-file-name">{{ fileValueSingle()!.name }}</span>
                                    <span class="zg-file-size">{{ formatFileSize(fileValueSingle()!.size) }}</span>
                                    <button type="button" 
                                            class="zg-file-remove"
                                            (click)="clearFile()"
                                            [disabled]="isDisabled()">×</button>
                                </div>
                            }
                        </div>
                    }
                </div>
            }

            @default {
                <input
                    [id]="field().name"
                    type="text"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                />
            }
        }

        @if (showHint() && field().config.hint && !hasError()) {
            <div class="zg-hint">{{ field().config.hint }}</div>
        }

        @if (showErrors() && hasError() && errorMessage()) {
            <div class="zg-error" role="alert">{{ errorMessage() }}</div>
        }
    `, changeDetection: ChangeDetectionStrategy.OnPush, providers: [
                        { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
                        { provide: NG_VALIDATORS, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
                    ], styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s;background-color:#fff}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem;cursor:pointer}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-char-count{color:#6b7280;font-size:.75rem;text-align:right;margin-top:.25rem}.zg-password-wrapper{position:relative;display:flex}.zg-password-wrapper .zg-input{padding-right:2.5rem}.zg-password-toggle{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.5rem;overflow:hidden;display:flex;align-items:center;gap:.5rem}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s;flex-shrink:0}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-strength-text{font-size:.7rem;color:#6b7280;white-space:nowrap}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}.zg-multiselect{display:flex;flex-direction:column;gap:.5rem}.zg-multiselect-selected{display:flex;flex-wrap:wrap;gap:.25rem;min-height:1.5rem}.zg-multiselect-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.125rem .5rem;background-color:#e5e7eb;border-radius:9999px;font-size:.875rem}.zg-multiselect-chip-remove{background:none;border:none;cursor:pointer;font-size:1rem;line-height:1;color:#6b7280;padding:0}.zg-multiselect-chip-remove:hover{color:#dc2626}.zg-multiselect-select-all{align-self:flex-start;padding:.25rem .5rem;font-size:.75rem;background:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;cursor:pointer}.zg-multiselect--error .zg-select{border-color:#dc2626}.zg-file-input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}.zg-file-label{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;border:2px dashed #d1d5db;border-radius:.5rem;cursor:pointer;transition:border-color .15s,background-color .15s}.zg-file-label:hover{border-color:#3b82f6;background-color:#f0f9ff}.zg-file-icon{font-size:2rem;margin-bottom:.5rem}.zg-file-text{color:#6b7280;font-size:.875rem}.zg-file-preview{margin-top:.5rem;display:flex;flex-direction:column;gap:.5rem}.zg-file-item{display:flex;align-items:center;gap:.5rem;padding:.5rem;background-color:#f9fafb;border-radius:.375rem}.zg-file-thumb{width:2.5rem;height:2.5rem;object-fit:cover;border-radius:.25rem}.zg-file-icon-small{font-size:1.5rem}.zg-file-name{flex:1;font-size:.875rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-file-size{font-size:.75rem;color:#6b7280}.zg-file-remove{background:none;border:none;cursor:pointer;font-size:1.25rem;color:#6b7280;padding:.25rem}.zg-file-remove:hover{color:#dc2626}.zg-file-field--error .zg-file-label{border-color:#dc2626}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctYXV0by1maWVsZC5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL25hdGl2ZS96Zy1hdXRvLWZpZWxkLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQ0gsU0FBUyxFQUNULHVCQUF1QixFQUN2QixVQUFVLEVBQ1YsTUFBTSxFQUNOLFFBQVEsRUFDUixLQUFLLEVBQ1IsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxFQUVILGlCQUFpQixFQUNqQixhQUFhLEdBSWhCLE1BQU0sZ0JBQWdCLENBQUM7QUFFeEIsT0FBTyxFQUFFLFdBQVcsRUFBcUIsTUFBTSwyQkFBMkIsQ0FBQztBQUMzRSxPQUFPLEVBQUUsV0FBVyxFQUFxQixNQUFNLDJCQUEyQixDQUFDO0FBQzNFLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSw0QkFBNEIsQ0FBQztBQUMxRCxPQUFPLEVBQUUsV0FBVyxFQUFtQyxNQUFNLDJCQUEyQixDQUFDO0FBQ3pGLE9BQU8sRUFBRSxnQkFBZ0IsRUFBMEIsTUFBTSxnQ0FBZ0MsQ0FBQztBQUMxRixPQUFPLEVBQUUsYUFBYSxFQUF1QixNQUFNLDZCQUE2QixDQUFDO0FBQ2pGLE9BQU8sRUFBRSxhQUFhLEVBQXVCLE1BQU0sNkJBQTZCLENBQUM7QUFDakYsT0FBTyxFQUFFLFVBQVUsRUFBRSxNQUFNLDBCQUEwQixDQUFDO0FBQ3RELE9BQU8sRUFBRSxRQUFRLEVBQUUsTUFBTSx3QkFBd0IsQ0FBQztBQUNsRCxPQUFPLEVBQUUsVUFBVSxFQUFvQixNQUFNLDBCQUEwQixDQUFDO0FBQ3hFLE9BQU8sRUFBRSxVQUFVLEVBQW9CLE1BQU0sMEJBQTBCLENBQUM7QUFDeEUsT0FBTyxFQUFFLFNBQVMsRUFBbUIsTUFBTSx5QkFBeUIsQ0FBQztBQUNyRSxPQUFPLEVBQUUsU0FBUyxFQUE2QixNQUFNLHlCQUF5QixDQUFDOztBQUUvRTs7OztHQUlHO0FBdWpCSCxNQUFNLE9BQU8sb0JBQW9CO0lBR3BCLEtBQUssR0FBRyxLQUFLLENBQUMsUUFBUSxFQUFhLENBQUM7SUFDcEMsU0FBUyxHQUFHLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUN4QixRQUFRLEdBQUcsS0FBSyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ3ZCLFVBQVUsR0FBRyxLQUFLLENBQUMsSUFBSSxDQUFDLENBQUM7SUFFekIsS0FBSyxHQUFHLE1BQU0sQ0FBVyxJQUFJLENBQUMsQ0FBQztJQUMvQixVQUFVLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNCLFNBQVMsR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDMUIsWUFBWSxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUU3QixpQkFBaUIsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQy9DLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN6QixJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLE9BQU8sR0FBRyxDQUFDLE1BQU0sQ0FBQztRQUN0QixDQUFDO1FBQ0QsT0FBTyxDQUFDLENBQUM7SUFDYixDQUFDLENBQUMsQ0FBQztJQUVNLFNBQVMsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQy9CLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixJQUFJLENBQUMsWUFBWSxhQUFhO1lBQUUsT0FBTyxVQUFVLENBQUM7UUFDbEQsSUFBSSxDQUFDLFlBQVksVUFBVTtZQUFFLE9BQU8sT0FBTyxDQUFDO1FBQzVDLElBQUksQ0FBQyxZQUFZLFFBQVE7WUFBRSxPQUFPLEtBQUssQ0FBQztRQUN4QyxJQUFJLENBQUMsWUFBWSxVQUFVO1lBQUUsT0FBTyxPQUFPLENBQUM7UUFDNUMsSUFBSSxDQUFDLFlBQVksVUFBVTtZQUFFLE9BQU8sT0FBTyxDQUFDO1FBQzVDLElBQUksQ0FBQyxZQUFZLFNBQVM7WUFBRSxPQUFPLE1BQU0sQ0FBQztRQUMxQyxJQUFJLENBQUMsWUFBWSxTQUFTO1lBQUUsT0FBTyxNQUFNLENBQUM7UUFDMUMsSUFBSSxDQUFDLFlBQVksZ0JBQWdCO1lBQUUsT0FBTyxhQUFhLENBQUM7UUFDeEQsSUFBSSxDQUFDLFlBQVksV0FBVztZQUFFLE9BQU8sUUFBUSxDQUFDO1FBQzlDLElBQUksQ0FBQyxZQUFZLFdBQVc7WUFBRSxPQUFPLFFBQVEsQ0FBQztRQUM5QyxJQUFJLENBQUMsWUFBWSxZQUFZO1lBQUUsT0FBTyxTQUFTLENBQUM7UUFDaEQsSUFBSSxDQUFDLFlBQVksV0FBVztZQUFFLE9BQU8sUUFBUSxDQUFDO1FBQzlDLElBQUksQ0FBQyxZQUFZLGFBQWE7WUFBRSxPQUFPLFVBQVUsQ0FBQztRQUNsRCxPQUFPLFNBQVMsQ0FBQztJQUNyQixDQUFDLENBQUMsQ0FBQztJQUVNLGVBQWUsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ3JDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxNQUEyQixDQUFDO1FBQ3hELElBQUksTUFBTSxDQUFDLEtBQUs7WUFBRSxPQUFPLE9BQU8sQ0FBQztRQUNqQyxJQUFJLE1BQU0sQ0FBQyxHQUFHO1lBQUUsT0FBTyxLQUFLLENBQUM7UUFDN0IsT0FBTyxNQUFNLENBQUM7SUFDbEIsQ0FBQyxDQUFDLENBQUM7SUFFTSxZQUFZLEdBQUcsUUFBUSxDQUFDLEdBQTZCLEVBQUUsQ0FDNUQsSUFBSSxDQUFDLEtBQUssRUFBRSxZQUFZLFdBQVcsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUNuRSxDQUFDO0lBRU8sY0FBYyxHQUFHLFFBQVEsQ0FBQyxHQUErQixFQUFFO1FBQ2hFLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixPQUFPLENBQUMsWUFBWSxhQUFhLENBQUMsQ0FBQyxDQUFFLENBQW1CLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDM0UsQ0FBQyxDQUFDLENBQUM7SUFFTSxXQUFXLEdBQUcsUUFBUSxDQUFDLEdBQTRCLEVBQUU7UUFDMUQsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3ZCLE9BQU8sQ0FBQyxZQUFZLFVBQVUsQ0FBQyxDQUFDLENBQUUsQ0FBZ0IsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUNyRSxDQUFDLENBQUMsQ0FBQztJQUVNLFdBQVcsR0FBRyxRQUFRLENBQUMsR0FBNEIsRUFBRTtRQUMxRCxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDdkIsT0FBTyxDQUFDLFlBQVksVUFBVSxDQUFDLENBQUMsQ0FBRSxDQUFnQixDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO0lBQ3JFLENBQUMsQ0FBQyxDQUFDO0lBRU0sWUFBWSxHQUFHLFFBQVEsQ0FBQyxHQUFnQyxFQUFFO1FBQy9ELE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixJQUFJLENBQUMsWUFBWSxXQUFXLEVBQUUsQ0FBQztZQUMzQixPQUFPLENBQUMsQ0FBQyxNQUE4QixDQUFDO1FBQzVDLENBQUM7UUFDRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDLENBQUMsQ0FBQztJQUVNLGFBQWEsR0FBRyxRQUFRLENBQUMsR0FBc0IsRUFBRTtRQUN0RCxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDdkIsSUFBSSxDQUFDLFlBQVksV0FBVyxFQUFFLENBQUM7WUFDM0IsT0FBUSxDQUFDLENBQUMsTUFBK0IsQ0FBQyxPQUFPLElBQUksRUFBRSxDQUFDO1FBQzVELENBQUM7UUFDRCxPQUFPLEVBQUUsQ0FBQztJQUNkLENBQUMsQ0FBQyxDQUFDO0lBRU0sY0FBYyxHQUFHLFFBQVEsQ0FBQyxHQUErQixFQUFFLENBQ2hFLElBQUksQ0FBQyxLQUFLLEVBQUUsWUFBWSxhQUFhLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FDckUsQ0FBQztJQUVPLGlCQUFpQixHQUFHLFFBQVEsQ0FBQyxHQUEyQyxFQUFFO1FBQy9FLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixPQUFPLENBQUMsWUFBWSxnQkFBZ0IsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO0lBQzNELENBQUMsQ0FBQyxDQUFDO0lBRU0sVUFBVSxHQUFHLFFBQVEsQ0FBQyxHQUEyQixFQUFFO1FBQ3hELE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixPQUFPLENBQUMsWUFBWSxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUNwRCxDQUFDLENBQUMsQ0FBQztJQUVNLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBMkIsRUFBRTtRQUN4RCxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDdkIsT0FBTyxDQUFDLFlBQVksU0FBUyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDcEQsQ0FBQyxDQUFDLENBQUM7SUFFTSxnQkFBZ0IsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQzlDLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixJQUFJLENBQUMsWUFBWSxhQUFhLEVBQUUsQ0FBQztZQUM3QixPQUFPLENBQUMsQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsS0FBSyxFQUFtQixDQUFDLENBQUM7UUFDbEUsQ0FBQztRQUNELE9BQU8sQ0FBQyxDQUFDO0lBQ2IsQ0FBQyxDQUFDLENBQUM7SUFFTSxvQkFBb0IsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQ2xELE1BQU0sUUFBUSxHQUFHLElBQUksQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1FBQ3pDLElBQUksUUFBUSxJQUFJLEVBQUU7WUFBRSxPQUFPLE9BQU8sQ0FBQztRQUNuQyxJQUFJLFFBQVEsSUFBSSxFQUFFO1lBQUUsT0FBTyxNQUFNLENBQUM7UUFDbEMsSUFBSSxRQUFRLElBQUksRUFBRTtZQUFFLE9BQU8sS0FBSyxDQUFDO1FBQ2pDLE9BQU8sT0FBTyxDQUFDO0lBQ25CLENBQUMsQ0FBQyxDQUFDO0lBRU0sZ0JBQWdCLEdBQUcsUUFBUSxDQUFDLEdBQVcsRUFBRTtRQUM5QyxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDdkIsSUFBSSxDQUFDLFlBQVksVUFBVSxFQUFFLENBQUM7WUFDMUIsT0FBTyxDQUFDLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDMUIsQ0FBQztRQUNELE9BQU8sRUFBRSxDQUFDO0lBQ2QsQ0FBQyxDQUFDLENBQUM7SUFFSCxlQUFlO0lBQ04sU0FBUyxHQUFHLFFBQVEsQ0FBQyxHQUFXLEVBQUU7UUFDdkMsTUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3pCLElBQUksR0FBRyxZQUFZLElBQUksRUFBRSxDQUFDO1lBQ3RCLE9BQU8sR0FBRyxDQUFDLFdBQVcsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUMzQyxDQUFDO1FBQ0QsT0FBTyxFQUFFLENBQUM7SUFDZCxDQUFDLENBQUMsQ0FBQztJQUVNLE9BQU8sR0FBRyxRQUFRLENBQUMsR0FBa0IsRUFBRTtRQUM1QyxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakMsSUFBSSxNQUFNLEVBQUUsUUFBUSxFQUFFLENBQUM7WUFDbkIsT0FBTyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNsRCxDQUFDO1FBQ0QsSUFBSSxNQUFNLEVBQUUsR0FBRyxFQUFFLENBQUM7WUFDZCxPQUFPLE1BQU0sQ0FBQyxHQUFHLENBQUMsV0FBVyxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2xELENBQUM7UUFDRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDLENBQUMsQ0FBQztJQUVNLE9BQU8sR0FBRyxRQUFRLENBQUMsR0FBa0IsRUFBRTtRQUM1QyxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFDakMsSUFBSSxNQUFNLEVBQUUsUUFBUSxFQUFFLENBQUM7WUFDbkIsT0FBTyxJQUFJLElBQUksRUFBRSxDQUFDLFdBQVcsRUFBRSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUNsRCxDQUFDO1FBQ0QsSUFBSSxNQUFNLEVBQUUsR0FBRyxFQUFFLENBQUM7WUFDZCxPQUFPLE1BQU0sQ0FBQyxHQUFHLENBQUMsV0FBVyxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ2xELENBQUM7UUFDRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDLENBQUMsQ0FBQztJQUVILHNCQUFzQjtJQUNiLGdCQUFnQixHQUFHLFFBQVEsQ0FBQyxHQUFjLEVBQUU7UUFDakQsTUFBTSxHQUFHLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3pCLE9BQU8sS0FBSyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7SUFDekMsQ0FBQyxDQUFDLENBQUM7SUFFTSwyQkFBMkIsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ2pELE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1FBQ3hDLElBQUksQ0FBQyxNQUFNO1lBQUUsT0FBTyxFQUFFLENBQUM7UUFDdkIsTUFBTSxRQUFRLEdBQUcsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7UUFDekMsT0FBTyxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUMsUUFBUSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsUUFBUSxDQUFDLENBQUM7SUFDeEYsQ0FBQyxDQUFDLENBQUM7SUFFTSxhQUFhLEdBQUcsUUFBUSxDQUFDLEdBQVksRUFBRTtRQUM1QyxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztRQUN4QyxJQUFJLENBQUMsTUFBTSxFQUFFLGFBQWE7WUFBRSxPQUFPLEtBQUssQ0FBQztRQUN6QyxPQUFPLElBQUksQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDLE1BQU0sSUFBSSxNQUFNLENBQUMsYUFBYSxDQUFDO0lBQ2xFLENBQUMsQ0FBQyxDQUFDO0lBRU0sc0JBQXNCLEdBQUcsUUFBUSxDQUFDLEdBQVcsRUFBRTtRQUNwRCxJQUFJLElBQUksQ0FBQyxhQUFhLEVBQUU7WUFBRSxPQUFPLGtDQUFrQyxDQUFDO1FBQ3BFLE9BQU8sZUFBZSxDQUFDO0lBQzNCLENBQUMsQ0FBQyxDQUFDO0lBRUgsZUFBZTtJQUNOLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQ3hDLE1BQU0sQ0FBQyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUN2QixJQUFJLENBQUMsWUFBWSxTQUFTLEVBQUUsQ0FBQztZQUN6QixPQUFPLENBQUMsQ0FBQyxrQkFBa0IsRUFBRSxDQUFDO1FBQ2xDLENBQUM7UUFDRCxPQUFPLEVBQUUsQ0FBQztJQUNkLENBQUMsQ0FBQyxDQUFDO0lBRU0sU0FBUyxHQUFHLFFBQVEsQ0FBQyxHQUFpQyxFQUFFO1FBQzdELE9BQU8sSUFBSSxDQUFDLEtBQUssRUFBa0MsQ0FBQztJQUN4RCxDQUFDLENBQUMsQ0FBQztJQUVNLFdBQVcsR0FBRyxRQUFRLENBQUMsR0FBWSxFQUFFO1FBQzFDLE9BQU8sS0FBSyxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FBQztJQUMzQyxDQUFDLENBQUMsQ0FBQztJQUVNLGNBQWMsR0FBRyxRQUFRLENBQUMsR0FBZSxFQUFFO1FBQ2hELE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztRQUM3QixPQUFPLEtBQUssQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDO0lBQ3pDLENBQUMsQ0FBQyxDQUFDO0lBRU0sZUFBZSxHQUFHLFFBQVEsQ0FBQyxHQUFvQixFQUFFO1FBQ3RELE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztRQUM3QixPQUFPLEtBQUssQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDO0lBQzNDLENBQUMsQ0FBQyxDQUFDO0lBRWMsZ0JBQWdCLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRSxDQUM5QyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxDQUNoRCxDQUFDO0lBRU8sUUFBUSxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUUsQ0FDOUIsSUFBSSxDQUFDLFNBQVMsRUFBRSxJQUFJLENBQUMsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUMsT0FBTyxDQUN2RCxDQUFDO0lBRU8sWUFBWSxHQUFHLFFBQVEsQ0FBQyxHQUFrQixFQUFFO1FBQ2pELElBQUksQ0FBQyxJQUFJLENBQUMsUUFBUSxFQUFFO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFDbEMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7UUFDdkMsT0FBTyxNQUFNLENBQUMsT0FBTztZQUNqQixDQUFDLENBQUMsSUFBSTtZQUNOLENBQUMsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDLENBQUMsQ0FBQyxFQUFFLE9BQU8sSUFBSSxnQkFBZ0IsQ0FBQztJQUNqRSxDQUFDLENBQUMsQ0FBQztJQUVLLFFBQVEsR0FBOEIsR0FBRyxFQUFFLEdBQUUsQ0FBQyxDQUFDO0lBQy9DLFNBQVMsR0FBZSxHQUFHLEVBQUUsR0FBRSxDQUFDLENBQUM7SUFFekMsVUFBVSxDQUFDLEdBQWE7UUFDcEIsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsR0FBRyxDQUFDLENBQUM7SUFDeEIsQ0FBQztJQUVELGdCQUFnQixDQUFDLEVBQTZCO1FBQzFDLElBQUksQ0FBQyxRQUFRLEdBQUcsRUFBRSxDQUFDO0lBQ3ZCLENBQUM7SUFFRCxpQkFBaUIsQ0FBQyxFQUFjO1FBQzVCLElBQUksQ0FBQyxTQUFTLEdBQUcsRUFBRSxDQUFDO0lBQ3hCLENBQUM7SUFFRCxnQkFBZ0IsQ0FBQyxRQUFpQjtRQUM5QixJQUFJLENBQUMsVUFBVSxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUNsQyxDQUFDO0lBRUQsUUFBUSxDQUFDLE9BQXdCO1FBQzdCLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQzlELElBQUksTUFBTSxDQUFDLE9BQU87WUFBRSxPQUFPLElBQUksQ0FBQztRQUNoQyxNQUFNLE1BQU0sR0FBcUIsRUFBRSxDQUFDO1FBQ3BDLE1BQU0sU0FBUyxHQUFHLE1BQU0sQ0FBQyxLQUFLLEVBQUUsTUFBTSxJQUFJLEVBQUUsQ0FBQztRQUU3QyxLQUFLLE1BQU0sS0FBSyxJQUFJLFNBQVMsRUFBRSxDQUFDO1lBQzVCLE1BQU0sQ0FBQyxLQUFLLENBQUMsSUFBSSxJQUFJLFVBQVUsQ0FBQyxHQUFHO2dCQUMvQixPQUFPLEVBQUUsS0FBSyxDQUFDLE9BQU87Z0JBQ3RCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTthQUNuQixDQUFDO1FBQ04sQ0FBQztRQUVELE9BQU8sTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQyxNQUFNLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUMxRCxDQUFDO0lBRUQsY0FBYztRQUNWLElBQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUN0QyxDQUFDO0lBRUQsT0FBTyxDQUFDLEtBQVk7UUFDaEIsTUFBTSxLQUFLLEdBQUksS0FBSyxDQUFDLE1BQTJCLENBQUMsS0FBVSxDQUFDO1FBQzVELElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RCLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekIsQ0FBQztJQUVELGFBQWEsQ0FBQyxLQUFZO1FBQ3RCLE1BQU0sR0FBRyxHQUFJLEtBQUssQ0FBQyxNQUEyQixDQUFDLGFBQWEsQ0FBQztRQUM3RCxNQUFNLEtBQUssR0FBRyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQU0sQ0FBQztRQUM3QyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUN0QixJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pCLENBQUM7SUFFRCxnQkFBZ0IsQ0FBQyxLQUFZO1FBQ3pCLE1BQU0sS0FBSyxHQUFJLEtBQUssQ0FBQyxNQUEyQixDQUFDLE9BQVksQ0FBQztRQUM5RCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUN0QixJQUFJLENBQUMsUUFBUSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQ3pCLENBQUM7SUFFRCxjQUFjLENBQUMsS0FBWTtRQUN2QixNQUFNLFFBQVEsR0FBSSxLQUFLLENBQUMsTUFBNEIsQ0FBQyxLQUFLLENBQUM7UUFDM0QsNENBQTRDO1FBQzVDLE1BQU0sS0FBSyxHQUFHLFFBQVEsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsUUFBYSxDQUFDO1FBQ3JELElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RCLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekIsQ0FBQztJQUVELFdBQVcsQ0FBQyxLQUFZO1FBQ3BCLE1BQU0sT0FBTyxHQUFJLEtBQUssQ0FBQyxNQUEyQixDQUFDLEtBQUssQ0FBQztRQUN6RCxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDWCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNyQixJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxDQUFDO1lBQ3BCLE9BQU87UUFDWCxDQUFDO1FBQ0QsTUFBTSxJQUFJLEdBQUcsSUFBSSxJQUFJLENBQUMsT0FBTyxDQUFNLENBQUM7UUFDcEMsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDckIsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUN4QixDQUFDO0lBRUQsWUFBWSxDQUFDLEtBQVk7UUFDckIsTUFBTSxLQUFLLEdBQUksS0FBSyxDQUFDLE1BQTJCLENBQUMsS0FBVSxDQUFDO1FBQzVELElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RCLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekIsQ0FBQztJQUVELGtCQUFrQixDQUFDLE1BQWM7UUFDN0IsTUFBTSxLQUFLLEdBQUcsTUFBVyxDQUFDO1FBQzFCLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ3RCLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekIsQ0FBQztJQUVELHNCQUFzQjtJQUN0QixjQUFjLENBQUMsS0FBYztRQUN6QixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztRQUN4QyxJQUFJLENBQUMsTUFBTTtZQUFFLE9BQU8sTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQ2xDLE1BQU0sTUFBTSxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssS0FBSyxLQUFLLENBQUMsQ0FBQztRQUMvRCxPQUFPLE1BQU0sRUFBRSxLQUFLLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzFDLENBQUM7SUFFRCxnQkFBZ0IsQ0FBQyxLQUFZO1FBQ3pCLE1BQU0sTUFBTSxHQUFHLEtBQUssQ0FBQyxNQUEyQixDQUFDO1FBQ2pELE1BQU0sUUFBUSxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUM7UUFDOUIsSUFBSSxDQUFDLFFBQVE7WUFBRSxPQUFPO1FBRXRCLE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1FBQ3hDLG1EQUFtRDtRQUNuRCxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsaUJBQWlCLEVBQUUsQ0FBQztRQUN4QyxNQUFNLE1BQU0sR0FBRyxNQUFNLEVBQUUsT0FBTyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLEtBQUssUUFBUSxDQUFDLENBQUM7UUFDM0UsTUFBTSxVQUFVLEdBQUcsTUFBTSxFQUFFLEtBQUssSUFBSSxRQUFRLENBQUM7UUFFN0MsSUFBSSxDQUFDLE9BQU8sQ0FBQyxRQUFRLENBQUMsVUFBVSxDQUFDLEVBQUUsQ0FBQztZQUNoQyxNQUFNLE9BQU8sR0FBRyxDQUFDLEdBQUcsT0FBTyxFQUFFLFVBQVUsQ0FBTSxDQUFDO1lBQzlDLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDO1lBQ3hCLElBQUksQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDM0IsQ0FBQztRQUNELE1BQU0sQ0FBQyxLQUFLLEdBQUcsRUFBRSxDQUFDLENBQUMsZUFBZTtJQUN0QyxDQUFDO0lBRUQsc0JBQXNCLENBQUMsYUFBc0I7UUFDekMsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7UUFDeEMsTUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsS0FBSyxhQUFhLENBQU0sQ0FBQztRQUM5RCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUN4QixJQUFJLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDO0lBQzNCLENBQUM7SUFFRCxvQkFBb0I7UUFDaEIsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLGlCQUFpQixFQUFFLENBQUM7UUFDeEMsSUFBSSxDQUFDLE1BQU07WUFBRSxPQUFPO1FBQ3BCLE1BQU0sU0FBUyxHQUFHLE1BQU0sQ0FBQyxPQUFPO2FBQzNCLE1BQU0sQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQzthQUM1QixHQUFHLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFFM0IscUJBQXFCO1FBQ3JCLE1BQU0sR0FBRyxHQUFHLE1BQU0sQ0FBQyxhQUFhLENBQUM7UUFDakMsTUFBTSxPQUFPLEdBQUcsR0FBRyxDQUFDLENBQUMsQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsU0FBUyxDQUFDO1FBRTFELElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLE9BQVksQ0FBQyxDQUFDO1FBQzdCLElBQUksQ0FBQyxRQUFRLENBQUMsT0FBWSxDQUFDLENBQUM7SUFDaEMsQ0FBQztJQUVELGVBQWU7SUFDZixLQUFLLENBQUMsWUFBWSxDQUFDLEtBQVk7UUFDM0IsTUFBTSxLQUFLLEdBQUcsS0FBSyxDQUFDLE1BQTBCLENBQUM7UUFDL0MsTUFBTSxLQUFLLEdBQUcsS0FBSyxDQUFDLEtBQUssQ0FBQztRQUMxQixJQUFJLENBQUMsS0FBSyxJQUFJLEtBQUssQ0FBQyxNQUFNLEtBQUssQ0FBQztZQUFFLE9BQU87UUFFekMsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3ZCLElBQUksQ0FBQyxDQUFDLENBQUMsWUFBWSxTQUFTLENBQUM7WUFBRSxPQUFPO1FBRXRDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztRQUNqQyxNQUFNLFNBQVMsR0FBZSxFQUFFLENBQUM7UUFFakMsS0FBSyxJQUFJLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztZQUNwQyxNQUFNLElBQUksR0FBRyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDdEIsTUFBTSxPQUFPLEdBQUcsTUFBTSxJQUFJLENBQUMsaUJBQWlCLENBQUMsSUFBSSxDQUFDLENBQUM7WUFDbkQsU0FBUyxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLElBQUksRUFBRSxPQUFPLElBQUksU0FBUyxDQUFDLENBQUMsQ0FBQztRQUNqRSxDQUFDO1FBRUQsSUFBSSxNQUFNLEVBQUUsUUFBUSxFQUFFLENBQUM7WUFDbkIsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLGNBQWMsRUFBRSxDQUFDO1lBQ3RDLE1BQU0sT0FBTyxHQUFHLENBQUMsR0FBRyxPQUFPLEVBQUUsR0FBRyxTQUFTLENBQU0sQ0FBQztZQUNoRCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztZQUN4QixJQUFJLENBQUMsUUFBUSxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQzNCLENBQUM7YUFBTSxDQUFDO1lBQ0osTUFBTSxLQUFLLEdBQUcsU0FBUyxDQUFDLENBQUMsQ0FBTSxDQUFDO1lBQ2hDLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBQ3RCLElBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDekIsQ0FBQztRQUVELGNBQWM7UUFDZCxLQUFLLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztJQUNyQixDQUFDO0lBRU8saUJBQWlCLENBQUMsSUFBVTtRQUNoQyxPQUFPLElBQUksT0FBTyxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7WUFDM0IsSUFBSSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxFQUFFLENBQUM7Z0JBQ2xDLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDZCxPQUFPO1lBQ1gsQ0FBQztZQUNELE1BQU0sTUFBTSxHQUFHLElBQUksVUFBVSxFQUFFLENBQUM7WUFDaEMsTUFBTSxDQUFDLE1BQU0sR0FBRyxHQUFHLEVBQUUsQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLE1BQWdCLENBQUMsQ0FBQztZQUN2RCxNQUFNLENBQUMsT0FBTyxHQUFHLEdBQUcsRUFBRSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNyQyxNQUFNLENBQUMsYUFBYSxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQy9CLENBQUMsQ0FBQyxDQUFDO0lBQ1AsQ0FBQztJQUVELFVBQVUsQ0FBQyxZQUFzQjtRQUM3QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsY0FBYyxFQUFFLENBQUM7UUFDdEMsTUFBTSxPQUFPLEdBQUcsT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLEtBQUssWUFBWSxDQUFDLElBQUksQ0FBTSxDQUFDO1FBQ3ZFLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLE9BQU8sQ0FBQyxDQUFDO1FBQ3hCLElBQUksQ0FBQyxRQUFRLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDM0IsQ0FBQztJQUVELFNBQVM7UUFDTCxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztRQUNyQixJQUFJLENBQUMsUUFBUSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ3hCLENBQUM7SUFFRCxXQUFXLENBQUMsSUFBYztRQUN0QixPQUFPLElBQUksQ0FBQyxJQUFJLENBQUMsVUFBVSxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzFDLENBQUM7SUFFRCxXQUFXLENBQUMsSUFBYztRQUN0QixNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDdkIsSUFBSSxDQUFDLFlBQVksU0FBUyxFQUFFLENBQUM7WUFDekIsTUFBTSxRQUFRLEdBQUcsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxJQUFJLENBQUMsQ0FBQztZQUNyQyxNQUFNLEtBQUssR0FBMkI7Z0JBQ2xDLEtBQUssRUFBRSxLQUFLO2dCQUNaLEtBQUssRUFBRSxJQUFJO2dCQUNYLEtBQUssRUFBRSxJQUFJO2dCQUNYLEdBQUcsRUFBRSxJQUFJO2dCQUNULFFBQVEsRUFBRSxJQUFJO2dCQUNkLFdBQVcsRUFBRSxJQUFJO2dCQUNqQixPQUFPLEVBQUUsSUFBSTtnQkFDYixJQUFJLEVBQUUsSUFBSTthQUNiLENBQUM7WUFDRixPQUFPLEtBQUssQ0FBQyxRQUFRLENBQUMsSUFBSSxJQUFJLENBQUM7UUFDbkMsQ0FBQztRQUNELE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7SUFFRCxjQUFjLENBQUMsS0FBYTtRQUN4QixJQUFJLEtBQUssS0FBSyxDQUFDO1lBQUUsT0FBTyxLQUFLLENBQUM7UUFDOUIsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDO1FBQ2YsTUFBTSxLQUFLLEdBQUcsQ0FBQyxHQUFHLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxJQUFJLENBQUMsQ0FBQztRQUN0QyxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3BELE9BQU8sVUFBVSxDQUFDLENBQUMsS0FBSyxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxDQUFDLEdBQUcsR0FBRyxHQUFHLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQztJQUM1RSxDQUFDO0lBRUQsTUFBTTtRQUNGLElBQUksQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFDO1FBQ3pCLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQztJQUNyQixDQUFDO3dHQXJjUSxvQkFBb0I7NEZBQXBCLG9CQUFvQiwya0JBTGxCO1lBQ1AsRUFBRSxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsV0FBVyxFQUFFLFVBQVUsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxvQkFBb0IsQ0FBQyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUU7WUFDaEcsRUFBRSxPQUFPLEVBQUUsYUFBYSxFQUFFLFdBQVcsRUFBRSxVQUFVLENBQUMsR0FBRyxFQUFFLENBQUMsb0JBQW9CLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFO1NBQy9GLDBCQWhqQlM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7S0FxWFQ7OzRGQTZMUSxvQkFBb0I7a0JBdGpCaEMsU0FBUzsrQkFDSSxlQUFlLGNBQ2IsSUFBSSxXQUNQLEVBQUUsWUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztLQXFYVCxtQkF1TGdCLHVCQUF1QixDQUFDLE1BQU0sYUFDcEM7d0JBQ1AsRUFBRSxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsV0FBVyxFQUFFLFVBQVUsQ0FBQyxHQUFHLEVBQUUscUJBQXFCLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFO3dCQUNoRyxFQUFFLE9BQU8sRUFBRSxhQUFhLEVBQUUsV0FBVyxFQUFFLFVBQVUsQ0FBQyxHQUFHLEVBQUUscUJBQXFCLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFO3FCQUMvRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7XHJcbiAgICBDb21wb25lbnQsXHJcbiAgICBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneSxcclxuICAgIGZvcndhcmRSZWYsXHJcbiAgICBzaWduYWwsXHJcbiAgICBjb21wdXRlZCxcclxuICAgIGlucHV0XHJcbn0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7XHJcbiAgICBDb250cm9sVmFsdWVBY2Nlc3NvcixcclxuICAgIE5HX1ZBTFVFX0FDQ0VTU09SLFxyXG4gICAgTkdfVkFMSURBVE9SUyxcclxuICAgIFZhbGlkYXRvcixcclxuICAgIEFic3RyYWN0Q29udHJvbCxcclxuICAgIFZhbGlkYXRpb25FcnJvcnMsXHJcbn0gZnJvbSAnQGFuZ3VsYXIvZm9ybXMnO1xyXG5pbXBvcnQgeyBJRmllbGQgfSBmcm9tICcuLi8uLi9jb3JlL2ludGVyZmFjZXMnO1xyXG5pbXBvcnQgeyBTdHJpbmdGaWVsZCwgU3RyaW5nRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvc3RyaW5nLmZpZWxkJztcclxuaW1wb3J0IHsgTnVtYmVyRmllbGQsIE51bWJlckZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL251bWJlci5maWVsZCc7XHJcbmltcG9ydCB7IEJvb2xlYW5GaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy9ib29sZWFuLmZpZWxkJztcclxuaW1wb3J0IHsgU2VsZWN0RmllbGQsIFNlbGVjdEZpZWxkQ29uZmlnLCBTZWxlY3RPcHRpb24gfSBmcm9tICcuLi8uLi9maWVsZHMvc2VsZWN0LmZpZWxkJztcclxuaW1wb3J0IHsgTXVsdGlzZWxlY3RGaWVsZCwgTXVsdGlzZWxlY3RGaWVsZENvbmZpZyB9IGZyb20gJy4uLy4uL2ZpZWxkcy9tdWx0aXNlbGVjdC5maWVsZCc7XHJcbmltcG9ydCB7IFRleHRhcmVhRmllbGQsIFRleHRhcmVhRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvdGV4dGFyZWEuZmllbGQnO1xyXG5pbXBvcnQgeyBQYXNzd29yZEZpZWxkLCBQYXNzd29yZEZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL3Bhc3N3b3JkLmZpZWxkJztcclxuaW1wb3J0IHsgRW1haWxGaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy9lbWFpbC5maWVsZCc7XHJcbmltcG9ydCB7IFVybEZpZWxkIH0gZnJvbSAnLi4vLi4vZmllbGRzL3VybC5maWVsZCc7XHJcbmltcG9ydCB7IFBob25lRmllbGQsIFBob25lRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvcGhvbmUuZmllbGQnO1xyXG5pbXBvcnQgeyBDb2xvckZpZWxkLCBDb2xvckZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL2NvbG9yLmZpZWxkJztcclxuaW1wb3J0IHsgRGF0ZUZpZWxkLCBEYXRlRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvZGF0ZS5maWVsZCc7XHJcbmltcG9ydCB7IEZpbGVGaWVsZCwgRmlsZUZpZWxkQ29uZmlnLCBGaWxlSW5mbyB9IGZyb20gJy4uLy4uL2ZpZWxkcy9maWxlLmZpZWxkJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBGaWVsZCB0aXBpbmUgZ8O2cmUgb3RvbWF0aWsgVUkgcmVuZGVyIGVkZW4gYmlsZcWfZW4uXHJcbiAqIEVOOiBDb21wb25lbnQgdGhhdCBhdXRvbWF0aWNhbGx5IHJlbmRlcnMgVUkgYmFzZWQgb24gZmllbGQgdHlwZS5cclxuICovXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1hdXRvLWZpZWxkJyxcclxuICAgIHN0YW5kYWxvbmU6IHRydWUsXHJcbiAgICBpbXBvcnRzOiBbXSxcclxuICAgIHRlbXBsYXRlOiBgXHJcbiAgICAgICAgQGlmIChzaG93TGFiZWwoKSAmJiBmaWVsZCgpICYmIGZpZWxkVHlwZSgpICE9PSAnYm9vbGVhbicpIHtcclxuICAgICAgICAgICAgPGxhYmVsIFtmb3JdPVwiZmllbGQoKS5uYW1lXCIgY2xhc3M9XCJ6Zy1sYWJlbFwiPlxyXG4gICAgICAgICAgICAgICAge3sgZmllbGQoKS5sYWJlbCB9fVxyXG4gICAgICAgICAgICAgICAgQGlmIChmaWVsZCgpLmNvbmZpZy5yZXF1aXJlZCkge1xyXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiemctcmVxdWlyZWRcIj4qPC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICA8L2xhYmVsPlxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgQHN3aXRjaCAoZmllbGRUeXBlKCkpIHtcclxuICAgICAgICAgICAgQGNhc2UgKCdzdHJpbmcnKSB7XHJcbiAgICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcclxuICAgICAgICAgICAgICAgICAgICBbdHlwZV09XCJzdHJpbmdJbnB1dFR5cGUoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbklucHV0KCRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcclxuICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctaW5wdXQtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgQGNhc2UgKCdwYXNzd29yZCcpIHtcclxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1wYXNzd29yZC13cmFwcGVyXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgPGlucHV0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbdHlwZV09XCJzaG93UGFzc3dvcmQoKSA/ICd0ZXh0JyA6ICdwYXNzd29yZCdcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQoKS5jb25maWcucmVhZG9ubHkgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbYXR0ci5taW5sZW5ndGhdPVwicGFzc3dvcmRDb25maWcoKT8ubWluTGVuZ3RoXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2F0dHIubWF4bGVuZ3RoXT1cInBhc3N3b3JkQ29uZmlnKCk/Lm1heExlbmd0aFwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbklucHV0KCRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctaW5wdXRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctaW5wdXQtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBhdXRvY29tcGxldGU9XCJuZXctcGFzc3dvcmRcIlxyXG4gICAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBcclxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLXBhc3N3b3JkLXRvZ2dsZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChjbGljayk9XCJ0b2dnbGVQYXNzd29yZCgpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICB7eyBzaG93UGFzc3dvcmQoKSA/ICfwn5mIJyA6ICfwn5GB77iPJyB9fVxyXG4gICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICBAaWYgKHBhc3N3b3JkQ29uZmlnKCk/LnNob3dTdHJlbmd0aCAhPT0gZmFsc2UgJiYgdmFsdWUoKSkge1xyXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1wYXNzd29yZC1zdHJlbmd0aFwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctcGFzc3dvcmQtc3RyZW5ndGgtYmFyXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3R5bGUud2lkdGguJV09XCJwYXNzd29yZFN0cmVuZ3RoKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC13ZWFrXT1cInBhc3N3b3JkU3RyZW5ndGgoKSA8PSAyNVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLXN0cmVuZ3RoLWZhaXJdPVwicGFzc3dvcmRTdHJlbmd0aCgpID4gMjUgJiYgcGFzc3dvcmRTdHJlbmd0aCgpIDw9IDUwXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbY2xhc3Muemctc3RyZW5ndGgtZ29vZF09XCJwYXNzd29yZFN0cmVuZ3RoKCkgPiA1MCAmJiBwYXNzd29yZFN0cmVuZ3RoKCkgPD0gNzVcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC1zdHJvbmddPVwicGFzc3dvcmRTdHJlbmd0aCgpID4gNzVcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiemctc3RyZW5ndGgtdGV4dFwiPnt7IHBhc3N3b3JkU3RyZW5ndGhUZXh0KCkgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIEBjYXNlICgnZW1haWwnKSB7XHJcbiAgICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcclxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiZW1haWxcIlxyXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJ2YWx1ZSgpID8/ICcnXCJcclxuICAgICAgICAgICAgICAgICAgICBbcGxhY2Vob2xkZXJdPVwiZmllbGQoKS5jb25maWcucGxhY2Vob2xkZXIgPz8gJ29ybmVrQGVtYWlsLmNvbSdcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyZWFkb25seV09XCJmaWVsZCgpLmNvbmZpZy5yZWFkb25seSA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dFwiXHJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcclxuICAgICAgICAgICAgICAgICAgICBhdXRvY29tcGxldGU9XCJlbWFpbFwiXHJcbiAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAY2FzZSAoJ3VybCcpIHtcclxuICAgICAgICAgICAgICAgIDxpbnB1dFxyXG4gICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ1cmxcIlxyXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJ2YWx1ZSgpID8/ICcnXCJcclxuICAgICAgICAgICAgICAgICAgICBbcGxhY2Vob2xkZXJdPVwiZmllbGQoKS5jb25maWcucGxhY2Vob2xkZXIgPz8gJ2h0dHBzOi8vJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbklucHV0KCRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcclxuICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctaW5wdXQtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIGF1dG9jb21wbGV0ZT1cInVybFwiXHJcbiAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAY2FzZSAoJ3Bob25lJykge1xyXG4gICAgICAgICAgICAgICAgPGlucHV0XHJcbiAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRlbFwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJwaG9uZUNvbmZpZygpPy5wbGFjZWhvbGRlciA/PyBwaG9uZVBsYWNlaG9sZGVyKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyZWFkb25seV09XCJmaWVsZCgpLmNvbmZpZy5yZWFkb25seSA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dFwiXHJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcclxuICAgICAgICAgICAgICAgICAgICBhdXRvY29tcGxldGU9XCJ0ZWxcIlxyXG4gICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgQGNhc2UgKCdjb2xvcicpIHtcclxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1jb2xvci1maWVsZFwiPlxyXG4gICAgICAgICAgICAgICAgICAgIDxpbnB1dFxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImNvbG9yXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJyMwMDAwMDAnXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbkNvbG9ySW5wdXQoJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1jb2xvci1pbnB1dFwiXHJcbiAgICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRleHRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCInI1JSR0dCQidcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uSW5wdXQoJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dCB6Zy1jb2xvci10ZXh0XCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcclxuICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoY29sb3JDb25maWcoKT8ucHJlc2V0cz8ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1jb2xvci1wcmVzZXRzXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBAZm9yIChwcmVzZXQgb2YgY29sb3JDb25maWcoKT8ucHJlc2V0czsgdHJhY2sgcHJlc2V0KSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1jb2xvci1wcmVzZXRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3R5bGUuYmFja2dyb3VuZC1jb2xvcl09XCJwcmVzZXRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctY29sb3ItcHJlc2V0LS1zZWxlY3RlZF09XCJ2YWx1ZSgpID09PSBwcmVzZXRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAoY2xpY2spPVwib25Db2xvclByZXNldENsaWNrKHByZXNldClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAY2FzZSAoJ251bWJlcicpIHtcclxuICAgICAgICAgICAgICAgIDxpbnB1dFxyXG4gICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxyXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJudW1iZXJcIlxyXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJ2YWx1ZSgpXCJcclxuICAgICAgICAgICAgICAgICAgICBbcGxhY2Vob2xkZXJdPVwiZmllbGQoKS5jb25maWcucGxhY2Vob2xkZXIgPz8gJydcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyZWFkb25seV09XCJmaWVsZCgpLmNvbmZpZy5yZWFkb25seSA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICBbbWluXT1cIm51bWJlckNvbmZpZygpPy5taW5cIlxyXG4gICAgICAgICAgICAgICAgICAgIFttYXhdPVwibnVtYmVyQ29uZmlnKCk/Lm1heFwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3N0ZXBdPVwibnVtYmVyQ29uZmlnKCk/LmludGVnZXIgPyAxIDogJ2FueSdcIlxyXG4gICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbk51bWJlcklucHV0KCRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcclxuICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctaW5wdXQtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgQGNhc2UgKCdib29sZWFuJykge1xyXG4gICAgICAgICAgICAgICAgPGxhYmVsIGNsYXNzPVwiemctY2hlY2tib3hcIj5cclxuICAgICAgICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJjaGVja2JveFwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtjaGVja2VkXT1cIiEhdmFsdWUoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAoY2hhbmdlKT1cIm9uQ2hlY2tib3hDaGFuZ2UoJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiemctY2hlY2tib3gtbGFiZWxcIj57eyBmaWVsZCgpLmxhYmVsIH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoZmllbGQoKS5jb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1yZXF1aXJlZFwiPio8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgPC9sYWJlbD5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgQGNhc2UgKCdkYXRlJykge1xyXG4gICAgICAgICAgICAgICAgPGlucHV0XHJcbiAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cImRhdGVcIlxyXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJkYXRlVmFsdWUoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW21pbl09XCJkYXRlTWluKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFttYXhdPVwiZGF0ZU1heCgpXCJcclxuICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcclxuICAgICAgICAgICAgICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQoKS5jb25maWcucmVhZG9ubHkgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyZXF1aXJlZF09XCJmaWVsZCgpLmNvbmZpZy5yZXF1aXJlZCA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uRGF0ZUlucHV0KCRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcclxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcclxuICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctaW5wdXQtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgQGNhc2UgKCdzZWxlY3QnKSB7XHJcbiAgICAgICAgICAgICAgICA8c2VsZWN0XHJcbiAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyZXF1aXJlZF09XCJmaWVsZCgpLmNvbmZpZy5yZXF1aXJlZCA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGNoYW5nZSk9XCJvblNlbGVjdENoYW5nZSgkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1zZWxlY3RcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zZWxlY3QtLWVycm9yXT1cImhhc0Vycm9yKClcIlxyXG4gICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoc2VsZWN0Q29uZmlnKCk/LmNsZWFyYWJsZSAhPT0gZmFsc2UpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiB2YWx1ZT1cIlwiPnt7IHNlbGVjdENvbmZpZygpPy5wbGFjZWhvbGRlciA/PyAnU2XDp2luaXouLi4nIH19PC9vcHRpb24+XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgIEBmb3IgKG9wdGlvbiBvZiBzZWxlY3RPcHRpb25zKCk7IHRyYWNrIG9wdGlvbi52YWx1ZSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBAaWYgKG9wdGlvbi5ncm91cCkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPCEtLSBHcm91cGVkIG9wdGlvbnMgaGFuZGxlZCBzZXBhcmF0ZWx5IC0tPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICB9IEBlbHNlIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gW3ZhbHVlXT1cIm9wdGlvbi52YWx1ZVwiIFtkaXNhYmxlZF09XCJvcHRpb24uZGlzYWJsZWRcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7eyBvcHRpb24ubGFiZWwgfX1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvb3B0aW9uPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgPC9zZWxlY3Q+XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIEBjYXNlICgnbXVsdGlzZWxlY3QnKSB7XHJcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctbXVsdGlzZWxlY3RcIiBbY2xhc3MuemctbXVsdGlzZWxlY3QtLWVycm9yXT1cImhhc0Vycm9yKClcIj5cclxuICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctbXVsdGlzZWxlY3Qtc2VsZWN0ZWRcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgQGZvciAodmFsIG9mIG11bHRpc2VsZWN0VmFsdWUoKTsgdHJhY2sgdmFsKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLW11bHRpc2VsZWN0LWNoaXBcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB7eyBnZXRPcHRpb25MYWJlbCh2YWwpIH19XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLW11bHRpc2VsZWN0LWNoaXAtcmVtb3ZlXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChjbGljayk9XCJyZW1vdmVNdWx0aXNlbGVjdFZhbHVlKHZhbClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiPsOXPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICA8c2VsZWN0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpIHx8IGlzTWF4U2VsZWN0ZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIChjaGFuZ2UpPVwib25NdWx0aXNlbGVjdEFkZCgkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLXNlbGVjdFwiXHJcbiAgICAgICAgICAgICAgICAgICAgPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIHZhbHVlPVwiXCI+e3sgbXVsdGlzZWxlY3RQbGFjZWhvbGRlcigpIH19PC9vcHRpb24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIEBmb3IgKG9wdGlvbiBvZiBhdmFpbGFibGVNdWx0aXNlbGVjdE9wdGlvbnMoKTsgdHJhY2sgb3B0aW9uLnZhbHVlKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8b3B0aW9uIFt2YWx1ZV09XCJvcHRpb24udmFsdWVcIiBbZGlzYWJsZWRdPVwib3B0aW9uLmRpc2FibGVkXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge3sgb3B0aW9uLmxhYmVsIH19XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8L29wdGlvbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgIDwvc2VsZWN0PlxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAobXVsdGlzZWxlY3RDb25maWcoKT8uc2hvd1NlbGVjdEFsbCAmJiBhdmFpbGFibGVNdWx0aXNlbGVjdE9wdGlvbnMoKS5sZW5ndGggPiAwKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctbXVsdGlzZWxlY3Qtc2VsZWN0LWFsbFwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgKGNsaWNrKT1cInNlbGVjdEFsbE11bHRpc2VsZWN0KClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFTDvG3DvG7DvCBTZcOnXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxyXG4gICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAY2FzZSAoJ3RleHRhcmVhJykge1xyXG4gICAgICAgICAgICAgICAgPHRleHRhcmVhXHJcbiAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcclxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtyb3dzXT1cInRleHRhcmVhQ29uZmlnKCk/LnJvd3MgPz8gM1wiXHJcbiAgICAgICAgICAgICAgICAgICAgW2F0dHIubWF4bGVuZ3RoXT1cInRleHRhcmVhQ29uZmlnKCk/Lm1heExlbmd0aFwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uSW5wdXQoJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctdGV4dGFyZWFcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy10ZXh0YXJlYS0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXHJcbiAgICAgICAgICAgICAgICA+PC90ZXh0YXJlYT5cclxuICAgICAgICAgICAgICAgIEBpZiAodGV4dGFyZWFDb25maWcoKT8ubWF4TGVuZ3RoKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWNoYXItY291bnRcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAge3sgdGV4dGFyZWFDaGFyQ291bnQoKSB9fSAvIHt7IHRleHRhcmVhQ29uZmlnKCk/Lm1heExlbmd0aCB9fVxyXG4gICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAY2FzZSAoJ2ZpbGUnKSB7XHJcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctZmlsZS1maWVsZFwiIFtjbGFzcy56Zy1maWxlLWZpZWxkLS1lcnJvcl09XCJoYXNFcnJvcigpXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgPGlucHV0XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICNmaWxlSW5wdXRcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2FjY2VwdF09XCJmaWxlQWNjZXB0KClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbbXVsdGlwbGVdPVwiZmlsZUNvbmZpZygpPy5tdWx0aXBsZSA/PyBmYWxzZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAoY2hhbmdlKT1cIm9uRmlsZUNoYW5nZSgkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1maWxlLWlucHV0XCJcclxuICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgIDxsYWJlbCBbZm9yXT1cImZpZWxkKCkubmFtZVwiIGNsYXNzPVwiemctZmlsZS1sYWJlbFwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWZpbGUtaWNvblwiPvCfk4E8L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiemctZmlsZS10ZXh0XCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7eyBmaWxlQ29uZmlnKCk/Lm11bHRpcGxlID8gJ0Rvc3lhbGFyxLEgc2XDp2luIHZleWEgc8O8csO8a2xleWluJyA6ICdEb3N5YSBzZcOnaW4gdmV5YSBzw7xyw7xrbGV5aW4nIH19XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICA8L2xhYmVsPlxyXG4gICAgICAgICAgICAgICAgICAgIFxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoZmlsZVZhbHVlKCkpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWZpbGUtcHJldmlld1wiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgQGlmIChpc0ZpbGVBcnJheSgpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgQGZvciAoZmlsZSBvZiBmaWxlVmFsdWVBcnJheSgpOyB0cmFjayBmaWxlLm5hbWUpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWZpbGUtaXRlbVwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgQGlmIChpc0ltYWdlRmlsZShmaWxlKSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxpbWcgW3NyY109XCJmaWxlLnByZXZpZXdcIiBbYWx0XT1cImZpbGUubmFtZVwiIGNsYXNzPVwiemctZmlsZS10aHVtYlwiIC8+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB9IEBlbHNlIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWZpbGUtaWNvbi1zbWFsbFwiPnt7IGdldEZpbGVJY29uKGZpbGUpIH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1maWxlLW5hbWVcIj57eyBmaWxlLm5hbWUgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWZpbGUtc2l6ZVwiPnt7IGZvcm1hdEZpbGVTaXplKGZpbGUuc2l6ZSkgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1maWxlLXJlbW92ZVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChjbGljayk9XCJyZW1vdmVGaWxlKGZpbGUpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiPsOXPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH0gQGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1maWxlLWl0ZW1cIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgQGlmIChpc0ltYWdlRmlsZShmaWxlVmFsdWVTaW5nbGUoKSEpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8aW1nIFtzcmNdPVwiZmlsZVZhbHVlU2luZ2xlKCkhLnByZXZpZXdcIiBbYWx0XT1cImZpbGVWYWx1ZVNpbmdsZSgpIS5uYW1lXCIgY2xhc3M9XCJ6Zy1maWxlLXRodW1iXCIgLz5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfSBAZWxzZSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWZpbGUtaWNvbi1zbWFsbFwiPnt7IGdldEZpbGVJY29uKGZpbGVWYWx1ZVNpbmdsZSgpISkgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1maWxlLW5hbWVcIj57eyBmaWxlVmFsdWVTaW5nbGUoKSEubmFtZSB9fTwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1maWxlLXNpemVcIj57eyBmb3JtYXRGaWxlU2l6ZShmaWxlVmFsdWVTaW5nbGUoKSEuc2l6ZSkgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctZmlsZS1yZW1vdmVcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChjbGljayk9XCJjbGVhckZpbGUoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiPsOXPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBAZGVmYXVsdCB7XHJcbiAgICAgICAgICAgICAgICA8aW5wdXRcclxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcclxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwidGV4dFwiXHJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxyXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uSW5wdXQoJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxyXG4gICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctaW5wdXRcIlxyXG4gICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgQGlmIChzaG93SGludCgpICYmIGZpZWxkKCkuY29uZmlnLmhpbnQgJiYgIWhhc0Vycm9yKCkpIHtcclxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWhpbnRcIj57eyBmaWVsZCgpLmNvbmZpZy5oaW50IH19PC9kaXY+XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBAaWYgKHNob3dFcnJvcnMoKSAmJiBoYXNFcnJvcigpICYmIGVycm9yTWVzc2FnZSgpKSB7XHJcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1lcnJvclwiIHJvbGU9XCJhbGVydFwiPnt7IGVycm9yTWVzc2FnZSgpIH19PC9kaXY+XHJcbiAgICAgICAgfVxyXG4gICAgYCxcclxuICAgIHN0eWxlczogW2BcclxuICAgICAgICA6aG9zdCB7IGRpc3BsYXk6IGJsb2NrOyBtYXJnaW4tYm90dG9tOiAxcmVtOyB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLyogTGFiZWxzICovXHJcbiAgICAgICAgLnpnLWxhYmVsIHsgZGlzcGxheTogYmxvY2s7IG1hcmdpbi1ib3R0b206IDAuMjVyZW07IGZvbnQtd2VpZ2h0OiA1MDA7IGZvbnQtc2l6ZTogMC44NzVyZW07IH1cclxuICAgICAgICAuemctcmVxdWlyZWQgeyBjb2xvcjogI2RjMjYyNjsgbWFyZ2luLWxlZnQ6IDAuMTI1cmVtOyB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLyogSW5wdXRzICovXHJcbiAgICAgICAgLnpnLWlucHV0LCAuemctc2VsZWN0LCAuemctdGV4dGFyZWEge1xyXG4gICAgICAgICAgICB3aWR0aDogMTAwJTtcclxuICAgICAgICAgICAgcGFkZGluZzogMC41cmVtIDAuNzVyZW07XHJcbiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNkMWQ1ZGI7XHJcbiAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDFyZW07XHJcbiAgICAgICAgICAgIHRyYW5zaXRpb246IGJvcmRlci1jb2xvciAwLjE1cywgYm94LXNoYWRvdyAwLjE1cztcclxuICAgICAgICAgICAgYmFja2dyb3VuZC1jb2xvcjogd2hpdGU7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1pbnB1dDpmb2N1cywgLnpnLXNlbGVjdDpmb2N1cywgLnpnLXRleHRhcmVhOmZvY3VzIHtcclxuICAgICAgICAgICAgb3V0bGluZTogbm9uZTtcclxuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjM2I4MmY2O1xyXG4gICAgICAgICAgICBib3gtc2hhZG93OiAwIDAgMCAzcHggcmdiYSg1OSwgMTMwLCAyNDYsIDAuMSk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1pbnB1dC0tZXJyb3IsIC56Zy1zZWxlY3QtLWVycm9yLCAuemctdGV4dGFyZWEtLWVycm9yIHsgYm9yZGVyLWNvbG9yOiAjZGMyNjI2OyB9XHJcbiAgICAgICAgLnpnLWlucHV0OmRpc2FibGVkLCAuemctc2VsZWN0OmRpc2FibGVkLCAuemctdGV4dGFyZWE6ZGlzYWJsZWQge1xyXG4gICAgICAgICAgICBiYWNrZ3JvdW5kLWNvbG9yOiAjZjNmNGY2O1xyXG4gICAgICAgICAgICBjdXJzb3I6IG5vdC1hbGxvd2VkO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAvKiBDaGVja2JveCAqL1xyXG4gICAgICAgIC56Zy1jaGVja2JveCB7IGRpc3BsYXk6IGZsZXg7IGFsaWduLWl0ZW1zOiBjZW50ZXI7IGdhcDogMC41cmVtOyBjdXJzb3I6IHBvaW50ZXI7IH1cclxuICAgICAgICAuemctY2hlY2tib3ggaW5wdXQgeyB3aWR0aDogMXJlbTsgaGVpZ2h0OiAxcmVtOyBjdXJzb3I6IHBvaW50ZXI7IH1cclxuICAgICAgICBcclxuICAgICAgICAvKiBIaW50ICYgRXJyb3IgKi9cclxuICAgICAgICAuemctaGludCB7IGNvbG9yOiAjNmI3MjgwOyBmb250LXNpemU6IDAuNzVyZW07IG1hcmdpbi10b3A6IDAuMjVyZW07IH1cclxuICAgICAgICAuemctZXJyb3IgeyBjb2xvcjogI2RjMjYyNjsgZm9udC1zaXplOiAwLjc1cmVtOyBtYXJnaW4tdG9wOiAwLjI1cmVtOyB9XHJcbiAgICAgICAgLnpnLWNoYXItY291bnQgeyBjb2xvcjogIzZiNzI4MDsgZm9udC1zaXplOiAwLjc1cmVtOyB0ZXh0LWFsaWduOiByaWdodDsgbWFyZ2luLXRvcDogMC4yNXJlbTsgfVxyXG5cclxuICAgICAgICAvKiBQYXNzd29yZCAqL1xyXG4gICAgICAgIC56Zy1wYXNzd29yZC13cmFwcGVyIHsgcG9zaXRpb246IHJlbGF0aXZlOyBkaXNwbGF5OiBmbGV4OyB9XHJcbiAgICAgICAgLnpnLXBhc3N3b3JkLXdyYXBwZXIgLnpnLWlucHV0IHsgcGFkZGluZy1yaWdodDogMi41cmVtOyB9XHJcbiAgICAgICAgLnpnLXBhc3N3b3JkLXRvZ2dsZSB7XHJcbiAgICAgICAgICAgIHBvc2l0aW9uOiBhYnNvbHV0ZTtcclxuICAgICAgICAgICAgcmlnaHQ6IDAuNXJlbTtcclxuICAgICAgICAgICAgdG9wOiA1MCU7XHJcbiAgICAgICAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSgtNTAlKTtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogbm9uZTtcclxuICAgICAgICAgICAgYm9yZGVyOiBub25lO1xyXG4gICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMXJlbTtcclxuICAgICAgICAgICAgcGFkZGluZzogMC4yNXJlbTtcclxuICAgICAgICB9XHJcbiAgICAgICAgLnpnLXBhc3N3b3JkLXN0cmVuZ3RoIHtcclxuICAgICAgICAgICAgaGVpZ2h0OiA0cHg7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICNlNWU3ZWI7XHJcbiAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDJweDtcclxuICAgICAgICAgICAgbWFyZ2luLXRvcDogMC41cmVtO1xyXG4gICAgICAgICAgICBvdmVyZmxvdzogaGlkZGVuO1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICAgICAgICBnYXA6IDAuNXJlbTtcclxuICAgICAgICB9XHJcbiAgICAgICAgLnpnLXBhc3N3b3JkLXN0cmVuZ3RoLWJhciB7XHJcbiAgICAgICAgICAgIGhlaWdodDogMTAwJTtcclxuICAgICAgICAgICAgdHJhbnNpdGlvbjogd2lkdGggMC4zcywgYmFja2dyb3VuZC1jb2xvciAwLjNzO1xyXG4gICAgICAgICAgICBmbGV4LXNocmluazogMDtcclxuICAgICAgICB9XHJcbiAgICAgICAgLnpnLXN0cmVuZ3RoLXdlYWsgeyBiYWNrZ3JvdW5kLWNvbG9yOiAjZGMyNjI2OyB9XHJcbiAgICAgICAgLnpnLXN0cmVuZ3RoLWZhaXIgeyBiYWNrZ3JvdW5kLWNvbG9yOiAjZjU5ZTBiOyB9XHJcbiAgICAgICAgLnpnLXN0cmVuZ3RoLWdvb2QgeyBiYWNrZ3JvdW5kLWNvbG9yOiAjMTBiOTgxOyB9XHJcbiAgICAgICAgLnpnLXN0cmVuZ3RoLXN0cm9uZyB7IGJhY2tncm91bmQtY29sb3I6ICMwNTk2Njk7IH1cclxuICAgICAgICAuemctc3RyZW5ndGgtdGV4dCB7IGZvbnQtc2l6ZTogMC43cmVtOyBjb2xvcjogIzZiNzI4MDsgd2hpdGUtc3BhY2U6IG5vd3JhcDsgfVxyXG5cclxuICAgICAgICAvKiBDb2xvciAqL1xyXG4gICAgICAgIC56Zy1jb2xvci1maWVsZCB7IGRpc3BsYXk6IGZsZXg7IGdhcDogMC41cmVtOyBmbGV4LXdyYXA6IHdyYXA7IGFsaWduLWl0ZW1zOiBjZW50ZXI7IH1cclxuICAgICAgICAuemctY29sb3ItaW5wdXQge1xyXG4gICAgICAgICAgICB3aWR0aDogM3JlbTtcclxuICAgICAgICAgICAgaGVpZ2h0OiAyLjVyZW07XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuMjVyZW07XHJcbiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNkMWQ1ZGI7XHJcbiAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xyXG4gICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1jb2xvci10ZXh0IHsgZmxleDogMTsgbWluLXdpZHRoOiAxMDBweDsgfVxyXG4gICAgICAgIC56Zy1jb2xvci1wcmVzZXRzIHsgZGlzcGxheTogZmxleDsgZ2FwOiAwLjI1cmVtOyBmbGV4LXdyYXA6IHdyYXA7IH1cclxuICAgICAgICAuemctY29sb3ItcHJlc2V0IHtcclxuICAgICAgICAgICAgd2lkdGg6IDEuNXJlbTtcclxuICAgICAgICAgICAgaGVpZ2h0OiAxLjVyZW07XHJcbiAgICAgICAgICAgIGJvcmRlcjogMnB4IHNvbGlkIHRyYW5zcGFyZW50O1xyXG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjI1cmVtO1xyXG4gICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDA7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1jb2xvci1wcmVzZXQ6aG92ZXIgeyBib3JkZXItY29sb3I6ICM5Y2EzYWY7IH1cclxuICAgICAgICAuemctY29sb3ItcHJlc2V0LS1zZWxlY3RlZCB7IGJvcmRlci1jb2xvcjogIzNiODJmNjsgfVxyXG4gICAgICAgIC56Zy1jb2xvci1wcmVzZXQ6ZGlzYWJsZWQgeyBvcGFjaXR5OiAwLjU7IGN1cnNvcjogbm90LWFsbG93ZWQ7IH1cclxuXHJcbiAgICAgICAgLyogTXVsdGlzZWxlY3QgKi9cclxuICAgICAgICAuemctbXVsdGlzZWxlY3QgeyBkaXNwbGF5OiBmbGV4OyBmbGV4LWRpcmVjdGlvbjogY29sdW1uOyBnYXA6IDAuNXJlbTsgfVxyXG4gICAgICAgIC56Zy1tdWx0aXNlbGVjdC1zZWxlY3RlZCB7IGRpc3BsYXk6IGZsZXg7IGZsZXgtd3JhcDogd3JhcDsgZ2FwOiAwLjI1cmVtOyBtaW4taGVpZ2h0OiAxLjVyZW07IH1cclxuICAgICAgICAuemctbXVsdGlzZWxlY3QtY2hpcCB7XHJcbiAgICAgICAgICAgIGRpc3BsYXk6IGlubGluZS1mbGV4O1xyXG4gICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICAgICAgICBnYXA6IDAuMjVyZW07XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuMTI1cmVtIDAuNXJlbTtcclxuICAgICAgICAgICAgYmFja2dyb3VuZC1jb2xvcjogI2U1ZTdlYjtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogOTk5OXB4O1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDAuODc1cmVtO1xyXG4gICAgICAgIH1cclxuICAgICAgICAuemctbXVsdGlzZWxlY3QtY2hpcC1yZW1vdmUge1xyXG4gICAgICAgICAgICBiYWNrZ3JvdW5kOiBub25lO1xyXG4gICAgICAgICAgICBib3JkZXI6IG5vbmU7XHJcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAxcmVtO1xyXG4gICAgICAgICAgICBsaW5lLWhlaWdodDogMTtcclxuICAgICAgICAgICAgY29sb3I6ICM2YjcyODA7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDA7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1tdWx0aXNlbGVjdC1jaGlwLXJlbW92ZTpob3ZlciB7IGNvbG9yOiAjZGMyNjI2OyB9XHJcbiAgICAgICAgLnpnLW11bHRpc2VsZWN0LXNlbGVjdC1hbGwge1xyXG4gICAgICAgICAgICBhbGlnbi1zZWxmOiBmbGV4LXN0YXJ0O1xyXG4gICAgICAgICAgICBwYWRkaW5nOiAwLjI1cmVtIDAuNXJlbTtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAwLjc1cmVtO1xyXG4gICAgICAgICAgICBiYWNrZ3JvdW5kOiAjZjNmNGY2O1xyXG4gICAgICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjZDFkNWRiO1xyXG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjI1cmVtO1xyXG4gICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1tdWx0aXNlbGVjdC0tZXJyb3IgLnpnLXNlbGVjdCB7IGJvcmRlci1jb2xvcjogI2RjMjYyNjsgfVxyXG5cclxuICAgICAgICAvKiBGaWxlICovXHJcbiAgICAgICAgLnpnLWZpbGUtZmllbGQgeyB9XHJcbiAgICAgICAgLnpnLWZpbGUtaW5wdXQgeyBcclxuICAgICAgICAgICAgcG9zaXRpb246IGFic29sdXRlO1xyXG4gICAgICAgICAgICB3aWR0aDogMXB4O1xyXG4gICAgICAgICAgICBoZWlnaHQ6IDFweDtcclxuICAgICAgICAgICAgcGFkZGluZzogMDtcclxuICAgICAgICAgICAgbWFyZ2luOiAtMXB4O1xyXG4gICAgICAgICAgICBvdmVyZmxvdzogaGlkZGVuO1xyXG4gICAgICAgICAgICBjbGlwOiByZWN0KDAsIDAsIDAsIDApO1xyXG4gICAgICAgICAgICBib3JkZXI6IDA7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1maWxlLWxhYmVsIHtcclxuICAgICAgICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICAgICAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDJyZW07XHJcbiAgICAgICAgICAgIGJvcmRlcjogMnB4IGRhc2hlZCAjZDFkNWRiO1xyXG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjVyZW07XHJcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgICAgICAgdHJhbnNpdGlvbjogYm9yZGVyLWNvbG9yIDAuMTVzLCBiYWNrZ3JvdW5kLWNvbG9yIDAuMTVzO1xyXG4gICAgICAgIH1cclxuICAgICAgICAuemctZmlsZS1sYWJlbDpob3ZlciB7XHJcbiAgICAgICAgICAgIGJvcmRlci1jb2xvcjogIzNiODJmNjtcclxuICAgICAgICAgICAgYmFja2dyb3VuZC1jb2xvcjogI2YwZjlmZjtcclxuICAgICAgICB9XHJcbiAgICAgICAgLnpnLWZpbGUtaWNvbiB7IGZvbnQtc2l6ZTogMnJlbTsgbWFyZ2luLWJvdHRvbTogMC41cmVtOyB9XHJcbiAgICAgICAgLnpnLWZpbGUtdGV4dCB7IGNvbG9yOiAjNmI3MjgwOyBmb250LXNpemU6IDAuODc1cmVtOyB9XHJcbiAgICAgICAgLnpnLWZpbGUtcHJldmlldyB7IG1hcmdpbi10b3A6IDAuNXJlbTsgZGlzcGxheTogZmxleDsgZmxleC1kaXJlY3Rpb246IGNvbHVtbjsgZ2FwOiAwLjVyZW07IH1cclxuICAgICAgICAuemctZmlsZS1pdGVtIHtcclxuICAgICAgICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAgICAgICAgZ2FwOiAwLjVyZW07XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuNXJlbTtcclxuICAgICAgICAgICAgYmFja2dyb3VuZC1jb2xvcjogI2Y5ZmFmYjtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC4zNzVyZW07XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC56Zy1maWxlLXRodW1iIHsgd2lkdGg6IDIuNXJlbTsgaGVpZ2h0OiAyLjVyZW07IG9iamVjdC1maXQ6IGNvdmVyOyBib3JkZXItcmFkaXVzOiAwLjI1cmVtOyB9XHJcbiAgICAgICAgLnpnLWZpbGUtaWNvbi1zbWFsbCB7IGZvbnQtc2l6ZTogMS41cmVtOyB9XHJcbiAgICAgICAgLnpnLWZpbGUtbmFtZSB7IGZsZXg6IDE7IGZvbnQtc2l6ZTogMC44NzVyZW07IG92ZXJmbG93OiBoaWRkZW47IHRleHQtb3ZlcmZsb3c6IGVsbGlwc2lzOyB3aGl0ZS1zcGFjZTogbm93cmFwOyB9XHJcbiAgICAgICAgLnpnLWZpbGUtc2l6ZSB7IGZvbnQtc2l6ZTogMC43NXJlbTsgY29sb3I6ICM2YjcyODA7IH1cclxuICAgICAgICAuemctZmlsZS1yZW1vdmUge1xyXG4gICAgICAgICAgICBiYWNrZ3JvdW5kOiBub25lO1xyXG4gICAgICAgICAgICBib3JkZXI6IG5vbmU7XHJcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAxLjI1cmVtO1xyXG4gICAgICAgICAgICBjb2xvcjogIzZiNzI4MDtcclxuICAgICAgICAgICAgcGFkZGluZzogMC4yNXJlbTtcclxuICAgICAgICB9XHJcbiAgICAgICAgLnpnLWZpbGUtcmVtb3ZlOmhvdmVyIHsgY29sb3I6ICNkYzI2MjY7IH1cclxuICAgICAgICAuemctZmlsZS1maWVsZC0tZXJyb3IgLnpnLWZpbGUtbGFiZWwgeyBib3JkZXItY29sb3I6ICNkYzI2MjY7IH1cclxuICAgIGBdLFxyXG4gICAgY2hhbmdlRGV0ZWN0aW9uOiBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneS5PblB1c2gsXHJcbiAgICBwcm92aWRlcnM6IFtcclxuICAgICAgICB7IHByb3ZpZGU6IE5HX1ZBTFVFX0FDQ0VTU09SLCB1c2VFeGlzdGluZzogZm9yd2FyZFJlZigoKSA9PiBaZ0F1dG9GaWVsZENvbXBvbmVudCksIG11bHRpOiB0cnVlIH0sXHJcbiAgICAgICAgeyBwcm92aWRlOiBOR19WQUxJREFUT1JTLCB1c2VFeGlzdGluZzogZm9yd2FyZFJlZigoKSA9PiBaZ0F1dG9GaWVsZENvbXBvbmVudCksIG11bHRpOiB0cnVlIH0sXHJcbiAgICBdLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdBdXRvRmllbGRDb21wb25lbnQ8VCA9IHVua25vd24+XHJcbiAgICBpbXBsZW1lbnRzIENvbnRyb2xWYWx1ZUFjY2Vzc29yLCBWYWxpZGF0b3Ige1xyXG5cclxuICAgIHJlYWRvbmx5IGZpZWxkID0gaW5wdXQucmVxdWlyZWQ8SUZpZWxkPFQ+PigpO1xyXG4gICAgcmVhZG9ubHkgc2hvd0xhYmVsID0gaW5wdXQodHJ1ZSk7XHJcbiAgICByZWFkb25seSBzaG93SGludCA9IGlucHV0KHRydWUpO1xyXG4gICAgcmVhZG9ubHkgc2hvd0Vycm9ycyA9IGlucHV0KHRydWUpO1xyXG5cclxuICAgIHJlYWRvbmx5IHZhbHVlID0gc2lnbmFsPFQgfCBudWxsPihudWxsKTtcclxuICAgIHJlYWRvbmx5IGlzRGlzYWJsZWQgPSBzaWduYWwoZmFsc2UpO1xyXG4gICAgcmVhZG9ubHkgaXNUb3VjaGVkID0gc2lnbmFsKGZhbHNlKTtcclxuICAgIHJlYWRvbmx5IHNob3dQYXNzd29yZCA9IHNpZ25hbChmYWxzZSk7XHJcblxyXG4gICAgcmVhZG9ubHkgdGV4dGFyZWFDaGFyQ291bnQgPSBjb21wdXRlZCgoKTogbnVtYmVyID0+IHtcclxuICAgICAgICBjb25zdCB2YWwgPSB0aGlzLnZhbHVlKCk7XHJcbiAgICAgICAgaWYgKHR5cGVvZiB2YWwgPT09ICdzdHJpbmcnKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB2YWwubGVuZ3RoO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gMDtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IGZpZWxkVHlwZSA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgUGFzc3dvcmRGaWVsZCkgcmV0dXJuICdwYXNzd29yZCc7XHJcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBFbWFpbEZpZWxkKSByZXR1cm4gJ2VtYWlsJztcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFVybEZpZWxkKSByZXR1cm4gJ3VybCc7XHJcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBQaG9uZUZpZWxkKSByZXR1cm4gJ3Bob25lJztcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIENvbG9yRmllbGQpIHJldHVybiAnY29sb3InO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgRGF0ZUZpZWxkKSByZXR1cm4gJ2RhdGUnO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgRmlsZUZpZWxkKSByZXR1cm4gJ2ZpbGUnO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgTXVsdGlzZWxlY3RGaWVsZCkgcmV0dXJuICdtdWx0aXNlbGVjdCc7XHJcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBTdHJpbmdGaWVsZCkgcmV0dXJuICdzdHJpbmcnO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgTnVtYmVyRmllbGQpIHJldHVybiAnbnVtYmVyJztcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIEJvb2xlYW5GaWVsZCkgcmV0dXJuICdib29sZWFuJztcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFNlbGVjdEZpZWxkKSByZXR1cm4gJ3NlbGVjdCc7XHJcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBUZXh0YXJlYUZpZWxkKSByZXR1cm4gJ3RleHRhcmVhJztcclxuICAgICAgICByZXR1cm4gJ3Vua25vd24nO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgc3RyaW5nSW5wdXRUeXBlID0gY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmllbGQoKS5jb25maWcgYXMgU3RyaW5nRmllbGRDb25maWc7XHJcbiAgICAgICAgaWYgKGNvbmZpZy5lbWFpbCkgcmV0dXJuICdlbWFpbCc7XHJcbiAgICAgICAgaWYgKGNvbmZpZy51cmwpIHJldHVybiAndXJsJztcclxuICAgICAgICByZXR1cm4gJ3RleHQnO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgbnVtYmVyQ29uZmlnID0gY29tcHV0ZWQoKCk6IE51bWJlckZpZWxkQ29uZmlnIHwgbnVsbCA9PlxyXG4gICAgICAgIHRoaXMuZmllbGQoKSBpbnN0YW5jZW9mIE51bWJlckZpZWxkID8gdGhpcy5maWVsZCgpLmNvbmZpZyA6IG51bGwsXHJcbiAgICApO1xyXG5cclxuICAgIHJlYWRvbmx5IHBhc3N3b3JkQ29uZmlnID0gY29tcHV0ZWQoKCk6IFBhc3N3b3JkRmllbGRDb25maWcgfCBudWxsID0+IHtcclxuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xyXG4gICAgICAgIHJldHVybiBmIGluc3RhbmNlb2YgUGFzc3dvcmRGaWVsZCA/IChmIGFzIFBhc3N3b3JkRmllbGQpLmNvbmZpZyA6IG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBwaG9uZUNvbmZpZyA9IGNvbXB1dGVkKCgpOiBQaG9uZUZpZWxkQ29uZmlnIHwgbnVsbCA9PiB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICByZXR1cm4gZiBpbnN0YW5jZW9mIFBob25lRmllbGQgPyAoZiBhcyBQaG9uZUZpZWxkKS5jb25maWcgOiBudWxsO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgY29sb3JDb25maWcgPSBjb21wdXRlZCgoKTogQ29sb3JGaWVsZENvbmZpZyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XHJcbiAgICAgICAgcmV0dXJuIGYgaW5zdGFuY2VvZiBDb2xvckZpZWxkID8gKGYgYXMgQ29sb3JGaWVsZCkuY29uZmlnIDogbnVsbDtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IHNlbGVjdENvbmZpZyA9IGNvbXB1dGVkKCgpOiBTZWxlY3RGaWVsZENvbmZpZzxUPiB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XHJcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBTZWxlY3RGaWVsZCkge1xyXG4gICAgICAgICAgICByZXR1cm4gZi5jb25maWcgYXMgU2VsZWN0RmllbGRDb25maWc8VD47XHJcbiAgICAgICAgfVxyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgc2VsZWN0T3B0aW9ucyA9IGNvbXB1dGVkKCgpOiBTZWxlY3RPcHRpb248VD5bXSA9PiB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFNlbGVjdEZpZWxkKSB7XHJcbiAgICAgICAgICAgIHJldHVybiAoZi5jb25maWcgYXMgU2VsZWN0RmllbGRDb25maWc8VD4pLm9wdGlvbnMgPz8gW107XHJcbiAgICAgICAgfVxyXG4gICAgICAgIHJldHVybiBbXTtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IHRleHRhcmVhQ29uZmlnID0gY29tcHV0ZWQoKCk6IFRleHRhcmVhRmllbGRDb25maWcgfCBudWxsID0+XHJcbiAgICAgICAgdGhpcy5maWVsZCgpIGluc3RhbmNlb2YgVGV4dGFyZWFGaWVsZCA/IHRoaXMuZmllbGQoKS5jb25maWcgOiBudWxsLFxyXG4gICAgKTtcclxuXHJcbiAgICByZWFkb25seSBtdWx0aXNlbGVjdENvbmZpZyA9IGNvbXB1dGVkKCgpOiBNdWx0aXNlbGVjdEZpZWxkQ29uZmlnPHVua25vd24+IHwgbnVsbCA9PiB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICByZXR1cm4gZiBpbnN0YW5jZW9mIE11bHRpc2VsZWN0RmllbGQgPyBmLmNvbmZpZyA6IG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBmaWxlQ29uZmlnID0gY29tcHV0ZWQoKCk6IEZpbGVGaWVsZENvbmZpZyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XHJcbiAgICAgICAgcmV0dXJuIGYgaW5zdGFuY2VvZiBGaWxlRmllbGQgPyBmLmNvbmZpZyA6IG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBkYXRlQ29uZmlnID0gY29tcHV0ZWQoKCk6IERhdGVGaWVsZENvbmZpZyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XHJcbiAgICAgICAgcmV0dXJuIGYgaW5zdGFuY2VvZiBEYXRlRmllbGQgPyBmLmNvbmZpZyA6IG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBwYXNzd29yZFN0cmVuZ3RoID0gY29tcHV0ZWQoKCk6IG51bWJlciA9PiB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFBhc3N3b3JkRmllbGQpIHtcclxuICAgICAgICAgICAgcmV0dXJuIGYuZ2V0U3RyZW5ndGhQZXJjZW50YWdlKHRoaXMudmFsdWUoKSBhcyBzdHJpbmcgfCBudWxsKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIDA7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBwYXNzd29yZFN0cmVuZ3RoVGV4dCA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgPT4ge1xyXG4gICAgICAgIGNvbnN0IHN0cmVuZ3RoID0gdGhpcy5wYXNzd29yZFN0cmVuZ3RoKCk7XHJcbiAgICAgICAgaWYgKHN0cmVuZ3RoIDw9IDI1KSByZXR1cm4gJ1phecSxZic7XHJcbiAgICAgICAgaWYgKHN0cmVuZ3RoIDw9IDUwKSByZXR1cm4gJ09ydGEnO1xyXG4gICAgICAgIGlmIChzdHJlbmd0aCA8PSA3NSkgcmV0dXJuICfEsHlpJztcclxuICAgICAgICByZXR1cm4gJ0fDvMOnbMO8JztcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IHBob25lUGxhY2Vob2xkZXIgPSBjb21wdXRlZCgoKTogc3RyaW5nID0+IHtcclxuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgUGhvbmVGaWVsZCkge1xyXG4gICAgICAgICAgICByZXR1cm4gZi5nZXRFeGFtcGxlKCk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIHJldHVybiAnJztcclxuICAgIH0pO1xyXG5cclxuICAgIC8vIERhdGUgaGVscGVyc1xyXG4gICAgcmVhZG9ubHkgZGF0ZVZhbHVlID0gY29tcHV0ZWQoKCk6IHN0cmluZyA9PiB7XHJcbiAgICAgICAgY29uc3QgdmFsID0gdGhpcy52YWx1ZSgpO1xyXG4gICAgICAgIGlmICh2YWwgaW5zdGFuY2VvZiBEYXRlKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB2YWwudG9JU09TdHJpbmcoKS5zcGxpdCgnVCcpWzBdO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gJyc7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBkYXRlTWluID0gY29tcHV0ZWQoKCk6IHN0cmluZyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZGF0ZUNvbmZpZygpO1xyXG4gICAgICAgIGlmIChjb25maWc/Lm1pblRvZGF5KSB7XHJcbiAgICAgICAgICAgIHJldHVybiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCkuc3BsaXQoJ1QnKVswXTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKGNvbmZpZz8ubWluKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBjb25maWcubWluLnRvSVNPU3RyaW5nKCkuc3BsaXQoJ1QnKVswXTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBkYXRlTWF4ID0gY29tcHV0ZWQoKCk6IHN0cmluZyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZGF0ZUNvbmZpZygpO1xyXG4gICAgICAgIGlmIChjb25maWc/Lm1heFRvZGF5KSB7XHJcbiAgICAgICAgICAgIHJldHVybiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCkuc3BsaXQoJ1QnKVswXTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKGNvbmZpZz8ubWF4KSB7XHJcbiAgICAgICAgICAgIHJldHVybiBjb25maWcubWF4LnRvSVNPU3RyaW5nKCkuc3BsaXQoJ1QnKVswXTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvLyBNdWx0aXNlbGVjdCBoZWxwZXJzXHJcbiAgICByZWFkb25seSBtdWx0aXNlbGVjdFZhbHVlID0gY29tcHV0ZWQoKCk6IHVua25vd25bXSA9PiB7XHJcbiAgICAgICAgY29uc3QgdmFsID0gdGhpcy52YWx1ZSgpO1xyXG4gICAgICAgIHJldHVybiBBcnJheS5pc0FycmF5KHZhbCkgPyB2YWwgOiBbXTtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IGF2YWlsYWJsZU11bHRpc2VsZWN0T3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLm11bHRpc2VsZWN0Q29uZmlnKCk7XHJcbiAgICAgICAgaWYgKCFjb25maWcpIHJldHVybiBbXTtcclxuICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMubXVsdGlzZWxlY3RWYWx1ZSgpO1xyXG4gICAgICAgIHJldHVybiBjb25maWcub3B0aW9ucy5maWx0ZXIob3B0ID0+ICFzZWxlY3RlZC5pbmNsdWRlcyhvcHQudmFsdWUpICYmICFvcHQuZGlzYWJsZWQpO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgaXNNYXhTZWxlY3RlZCA9IGNvbXB1dGVkKCgpOiBib29sZWFuID0+IHtcclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLm11bHRpc2VsZWN0Q29uZmlnKCk7XHJcbiAgICAgICAgaWYgKCFjb25maWc/Lm1heFNlbGVjdGlvbnMpIHJldHVybiBmYWxzZTtcclxuICAgICAgICByZXR1cm4gdGhpcy5tdWx0aXNlbGVjdFZhbHVlKCkubGVuZ3RoID49IGNvbmZpZy5tYXhTZWxlY3Rpb25zO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgbXVsdGlzZWxlY3RQbGFjZWhvbGRlciA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgPT4ge1xyXG4gICAgICAgIGlmICh0aGlzLmlzTWF4U2VsZWN0ZWQoKSkgcmV0dXJuICdNYWtzaW11bSBzZcOnaW0gc2F5xLFzxLFuYSB1bGHFn8SxbGTEsSc7XHJcbiAgICAgICAgcmV0dXJuICdTZcOnaW0gZWtsZS4uLic7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvLyBGaWxlIGhlbHBlcnNcclxuICAgIHJlYWRvbmx5IGZpbGVBY2NlcHQgPSBjb21wdXRlZCgoKTogc3RyaW5nID0+IHtcclxuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xyXG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgRmlsZUZpZWxkKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBmLmdldEFjY2VwdEF0dHJpYnV0ZSgpO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gJyc7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBmaWxlVmFsdWUgPSBjb21wdXRlZCgoKTogRmlsZUluZm8gfCBGaWxlSW5mb1tdIHwgbnVsbCA9PiB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMudmFsdWUoKSBhcyBGaWxlSW5mbyB8IEZpbGVJbmZvW10gfCBudWxsO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgaXNGaWxlQXJyYXkgPSBjb21wdXRlZCgoKTogYm9vbGVhbiA9PiB7XHJcbiAgICAgICAgcmV0dXJuIEFycmF5LmlzQXJyYXkodGhpcy5maWxlVmFsdWUoKSk7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBmaWxlVmFsdWVBcnJheSA9IGNvbXB1dGVkKCgpOiBGaWxlSW5mb1tdID0+IHtcclxuICAgICAgICBjb25zdCB2YWwgPSB0aGlzLmZpbGVWYWx1ZSgpO1xyXG4gICAgICAgIHJldHVybiBBcnJheS5pc0FycmF5KHZhbCkgPyB2YWwgOiBbXTtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IGZpbGVWYWx1ZVNpbmdsZSA9IGNvbXB1dGVkKCgpOiBGaWxlSW5mbyB8IG51bGwgPT4ge1xyXG4gICAgICAgIGNvbnN0IHZhbCA9IHRoaXMuZmlsZVZhbHVlKCk7XHJcbiAgICAgICAgcmV0dXJuIEFycmF5LmlzQXJyYXkodmFsKSA/IG51bGwgOiB2YWw7XHJcbiAgICB9KTtcclxuXHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IHZhbGlkYXRpb25SZXN1bHQgPSBjb21wdXRlZCgoKSA9PlxyXG4gICAgICAgIHRoaXMuZmllbGQoKS5zY2hlbWEoKS5zYWZlUGFyc2UodGhpcy52YWx1ZSgpKSxcclxuICAgICk7XHJcblxyXG4gICAgcmVhZG9ubHkgaGFzRXJyb3IgPSBjb21wdXRlZCgoKSA9PlxyXG4gICAgICAgIHRoaXMuaXNUb3VjaGVkKCkgJiYgIXRoaXMudmFsaWRhdGlvblJlc3VsdCgpLnN1Y2Nlc3MsXHJcbiAgICApO1xyXG5cclxuICAgIHJlYWRvbmx5IGVycm9yTWVzc2FnZSA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgfCBudWxsID0+IHtcclxuICAgICAgICBpZiAoIXRoaXMuaGFzRXJyb3IoKSkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy52YWxpZGF0aW9uUmVzdWx0KCk7XHJcbiAgICAgICAgcmV0dXJuIHJlc3VsdC5zdWNjZXNzXHJcbiAgICAgICAgICAgID8gbnVsbFxyXG4gICAgICAgICAgICA6IHJlc3VsdC5lcnJvcj8uaXNzdWVzPy5bMF0/Lm1lc3NhZ2UgPz8gJ0dlw6dlcnNpeiBkZcSfZXInO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcHJpdmF0ZSBvbkNoYW5nZTogKHZhbHVlOiBUIHwgbnVsbCkgPT4gdm9pZCA9ICgpID0+IHt9O1xyXG4gICAgcHJpdmF0ZSBvblRvdWNoZWQ6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcclxuXHJcbiAgICB3cml0ZVZhbHVlKHZhbDogVCB8IG51bGwpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLnZhbHVlLnNldCh2YWwpO1xyXG4gICAgfVxyXG5cclxuICAgIHJlZ2lzdGVyT25DaGFuZ2UoZm46ICh2YWx1ZTogVCB8IG51bGwpID0+IHZvaWQpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLm9uQ2hhbmdlID0gZm47XHJcbiAgICB9XHJcblxyXG4gICAgcmVnaXN0ZXJPblRvdWNoZWQoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLm9uVG91Y2hlZCA9IGZuO1xyXG4gICAgfVxyXG5cclxuICAgIHNldERpc2FibGVkU3RhdGUoZGlzYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcclxuICAgICAgICB0aGlzLmlzRGlzYWJsZWQuc2V0KGRpc2FibGVkKTtcclxuICAgIH1cclxuXHJcbiAgICB2YWxpZGF0ZShjb250cm9sOiBBYnN0cmFjdENvbnRyb2wpOiBWYWxpZGF0aW9uRXJyb3JzIHwgbnVsbCB7XHJcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5maWVsZCgpLnNjaGVtYSgpLnNhZmVQYXJzZShjb250cm9sLnZhbHVlKTtcclxuICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHJldHVybiBudWxsO1xyXG4gICAgICAgIGNvbnN0IGVycm9yczogVmFsaWRhdGlvbkVycm9ycyA9IHt9O1xyXG4gICAgICAgIGNvbnN0IHpvZElzc3VlcyA9IHJlc3VsdC5lcnJvcj8uaXNzdWVzID8/IFtdO1xyXG5cclxuICAgICAgICBmb3IgKGNvbnN0IGlzc3VlIG9mIHpvZElzc3Vlcykge1xyXG4gICAgICAgICAgICBlcnJvcnNbaXNzdWUuY29kZSB8fCAnem9kRXJyb3InXSA9IHtcclxuICAgICAgICAgICAgICAgIG1lc3NhZ2U6IGlzc3VlLm1lc3NhZ2UsXHJcbiAgICAgICAgICAgICAgICBwYXRoOiBpc3N1ZS5wYXRoLFxyXG4gICAgICAgICAgICB9O1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIE9iamVjdC5rZXlzKGVycm9ycykubGVuZ3RoID4gMCA/IGVycm9ycyA6IG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgdG9nZ2xlUGFzc3dvcmQoKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5zaG93UGFzc3dvcmQudXBkYXRlKHYgPT4gIXYpO1xyXG4gICAgfVxyXG5cclxuICAgIG9uSW5wdXQoZXZlbnQ6IEV2ZW50KTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoZXZlbnQudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlIGFzIFQ7XHJcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIG9uTnVtYmVySW5wdXQoZXZlbnQ6IEV2ZW50KTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgbnVtID0gKGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZUFzTnVtYmVyO1xyXG4gICAgICAgIGNvbnN0IHZhbHVlID0gKGlzTmFOKG51bSkgPyBudWxsIDogbnVtKSBhcyBUO1xyXG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHZhbHVlKTtcclxuICAgICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICBvbkNoZWNrYm94Q2hhbmdlKGV2ZW50OiBFdmVudCk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IHZhbHVlID0gKGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS5jaGVja2VkIGFzIFQ7XHJcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIG9uU2VsZWN0Q2hhbmdlKGV2ZW50OiBFdmVudCk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IHJhd1ZhbHVlID0gKGV2ZW50LnRhcmdldCBhcyBIVE1MU2VsZWN0RWxlbWVudCkudmFsdWU7XHJcbiAgICAgICAgLy8gSGFuZGxlIGVtcHR5IHN0cmluZyBmb3IgY2xlYXJhYmxlIHNlbGVjdHNcclxuICAgICAgICBjb25zdCB2YWx1ZSA9IHJhd1ZhbHVlID09PSAnJyA/IG51bGwgOiByYXdWYWx1ZSBhcyBUO1xyXG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHZhbHVlKTtcclxuICAgICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICBvbkRhdGVJbnB1dChldmVudDogRXZlbnQpOiB2b2lkIHtcclxuICAgICAgICBjb25zdCBkYXRlU3RyID0gKGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZTtcclxuICAgICAgICBpZiAoIWRhdGVTdHIpIHtcclxuICAgICAgICAgICAgdGhpcy52YWx1ZS5zZXQobnVsbCk7XHJcbiAgICAgICAgICAgIHRoaXMub25DaGFuZ2UobnVsbCk7XHJcbiAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICB9XHJcbiAgICAgICAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGRhdGVTdHIpIGFzIFQ7XHJcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQoZGF0ZSk7XHJcbiAgICAgICAgdGhpcy5vbkNoYW5nZShkYXRlKTtcclxuICAgIH1cclxuXHJcbiAgICBvbkNvbG9ySW5wdXQoZXZlbnQ6IEV2ZW50KTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoZXZlbnQudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlIGFzIFQ7XHJcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIG9uQ29sb3JQcmVzZXRDbGljayhwcmVzZXQ6IHN0cmluZyk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IHZhbHVlID0gcHJlc2V0IGFzIFQ7XHJcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIE11bHRpc2VsZWN0IG1ldGhvZHNcclxuICAgIGdldE9wdGlvbkxhYmVsKHZhbHVlOiB1bmtub3duKTogc3RyaW5nIHtcclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLm11bHRpc2VsZWN0Q29uZmlnKCk7XHJcbiAgICAgICAgaWYgKCFjb25maWcpIHJldHVybiBTdHJpbmcodmFsdWUpO1xyXG4gICAgICAgIGNvbnN0IG9wdGlvbiA9IGNvbmZpZy5vcHRpb25zLmZpbmQob3B0ID0+IG9wdC52YWx1ZSA9PT0gdmFsdWUpO1xyXG4gICAgICAgIHJldHVybiBvcHRpb24/LmxhYmVsID8/IFN0cmluZyh2YWx1ZSk7XHJcbiAgICB9XHJcblxyXG4gICAgb25NdWx0aXNlbGVjdEFkZChldmVudDogRXZlbnQpOiB2b2lkIHtcclxuICAgICAgICBjb25zdCBzZWxlY3QgPSBldmVudC50YXJnZXQgYXMgSFRNTFNlbGVjdEVsZW1lbnQ7XHJcbiAgICAgICAgY29uc3QgbmV3VmFsdWUgPSBzZWxlY3QudmFsdWU7XHJcbiAgICAgICAgaWYgKCFuZXdWYWx1ZSkgcmV0dXJuO1xyXG5cclxuICAgICAgICBjb25zdCBjdXJyZW50ID0gdGhpcy5tdWx0aXNlbGVjdFZhbHVlKCk7XHJcbiAgICAgICAgLy8gVHlwZSBjb2VyY2lvbiBiYXNlZCBvbiBleGlzdGluZyB2YWx1ZXMgb3IgY29uZmlnXHJcbiAgICAgICAgY29uc3QgY29uZmlnID0gdGhpcy5tdWx0aXNlbGVjdENvbmZpZygpO1xyXG4gICAgICAgIGNvbnN0IG9wdGlvbiA9IGNvbmZpZz8ub3B0aW9ucy5maW5kKG9wdCA9PiBTdHJpbmcob3B0LnZhbHVlKSA9PT0gbmV3VmFsdWUpO1xyXG4gICAgICAgIGNvbnN0IHR5cGVkVmFsdWUgPSBvcHRpb24/LnZhbHVlID8/IG5ld1ZhbHVlO1xyXG5cclxuICAgICAgICBpZiAoIWN1cnJlbnQuaW5jbHVkZXModHlwZWRWYWx1ZSkpIHtcclxuICAgICAgICAgICAgY29uc3QgdXBkYXRlZCA9IFsuLi5jdXJyZW50LCB0eXBlZFZhbHVlXSBhcyBUO1xyXG4gICAgICAgICAgICB0aGlzLnZhbHVlLnNldCh1cGRhdGVkKTtcclxuICAgICAgICAgICAgdGhpcy5vbkNoYW5nZSh1cGRhdGVkKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgc2VsZWN0LnZhbHVlID0gJyc7IC8vIFJlc2V0IHNlbGVjdFxyXG4gICAgfVxyXG5cclxuICAgIHJlbW92ZU11bHRpc2VsZWN0VmFsdWUodmFsdWVUb1JlbW92ZTogdW5rbm93bik6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLm11bHRpc2VsZWN0VmFsdWUoKTtcclxuICAgICAgICBjb25zdCB1cGRhdGVkID0gY3VycmVudC5maWx0ZXIodiA9PiB2ICE9PSB2YWx1ZVRvUmVtb3ZlKSBhcyBUO1xyXG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHVwZGF0ZWQpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UodXBkYXRlZCk7XHJcbiAgICB9XHJcblxyXG4gICAgc2VsZWN0QWxsTXVsdGlzZWxlY3QoKTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgY29uZmlnID0gdGhpcy5tdWx0aXNlbGVjdENvbmZpZygpO1xyXG4gICAgICAgIGlmICghY29uZmlnKSByZXR1cm47XHJcbiAgICAgICAgY29uc3QgYWxsVmFsdWVzID0gY29uZmlnLm9wdGlvbnNcclxuICAgICAgICAgICAgLmZpbHRlcihvcHQgPT4gIW9wdC5kaXNhYmxlZClcclxuICAgICAgICAgICAgLm1hcChvcHQgPT4gb3B0LnZhbHVlKTtcclxuXHJcbiAgICAgICAgLy8gUmVzcGVjdCBtYXggaWYgc2V0XHJcbiAgICAgICAgY29uc3QgbWF4ID0gY29uZmlnLm1heFNlbGVjdGlvbnM7XHJcbiAgICAgICAgY29uc3QgbGltaXRlZCA9IG1heCA/IGFsbFZhbHVlcy5zbGljZSgwLCBtYXgpIDogYWxsVmFsdWVzO1xyXG5cclxuICAgICAgICB0aGlzLnZhbHVlLnNldChsaW1pdGVkIGFzIFQpO1xyXG4gICAgICAgIHRoaXMub25DaGFuZ2UobGltaXRlZCBhcyBUKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyBGaWxlIG1ldGhvZHNcclxuICAgIGFzeW5jIG9uRmlsZUNoYW5nZShldmVudDogRXZlbnQpOiBQcm9taXNlPHZvaWQ+IHtcclxuICAgICAgICBjb25zdCBpbnB1dCA9IGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50O1xyXG4gICAgICAgIGNvbnN0IGZpbGVzID0gaW5wdXQuZmlsZXM7XHJcbiAgICAgICAgaWYgKCFmaWxlcyB8fCBmaWxlcy5sZW5ndGggPT09IDApIHJldHVybjtcclxuXHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICBpZiAoIShmIGluc3RhbmNlb2YgRmlsZUZpZWxkKSkgcmV0dXJuO1xyXG5cclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLmZpbGVDb25maWcoKTtcclxuICAgICAgICBjb25zdCBmaWxlSW5mb3M6IEZpbGVJbmZvW10gPSBbXTtcclxuXHJcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmaWxlcy5sZW5ndGg7IGkrKykge1xyXG4gICAgICAgICAgICBjb25zdCBmaWxlID0gZmlsZXNbaV07XHJcbiAgICAgICAgICAgIGNvbnN0IHByZXZpZXcgPSBhd2FpdCB0aGlzLmNyZWF0ZUZpbGVQcmV2aWV3KGZpbGUpO1xyXG4gICAgICAgICAgICBmaWxlSW5mb3MucHVzaChmLmNyZWF0ZUZpbGVJbmZvKGZpbGUsIHByZXZpZXcgPz8gdW5kZWZpbmVkKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAoY29uZmlnPy5tdWx0aXBsZSkge1xyXG4gICAgICAgICAgICBjb25zdCBjdXJyZW50ID0gdGhpcy5maWxlVmFsdWVBcnJheSgpO1xyXG4gICAgICAgICAgICBjb25zdCB1cGRhdGVkID0gWy4uLmN1cnJlbnQsIC4uLmZpbGVJbmZvc10gYXMgVDtcclxuICAgICAgICAgICAgdGhpcy52YWx1ZS5zZXQodXBkYXRlZCk7XHJcbiAgICAgICAgICAgIHRoaXMub25DaGFuZ2UodXBkYXRlZCk7XHJcbiAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgY29uc3QgdmFsdWUgPSBmaWxlSW5mb3NbMF0gYXMgVDtcclxuICAgICAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFJlc2V0IGlucHV0XHJcbiAgICAgICAgaW5wdXQudmFsdWUgPSAnJztcclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIGNyZWF0ZUZpbGVQcmV2aWV3KGZpbGU6IEZpbGUpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcclxuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcclxuICAgICAgICAgICAgaWYgKCFmaWxlLnR5cGUuc3RhcnRzV2l0aCgnaW1hZ2UvJykpIHtcclxuICAgICAgICAgICAgICAgIHJlc29sdmUobnVsbCk7XHJcbiAgICAgICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgY29uc3QgcmVhZGVyID0gbmV3IEZpbGVSZWFkZXIoKTtcclxuICAgICAgICAgICAgcmVhZGVyLm9ubG9hZCA9ICgpID0+IHJlc29sdmUocmVhZGVyLnJlc3VsdCBhcyBzdHJpbmcpO1xyXG4gICAgICAgICAgICByZWFkZXIub25lcnJvciA9ICgpID0+IHJlc29sdmUobnVsbCk7XHJcbiAgICAgICAgICAgIHJlYWRlci5yZWFkQXNEYXRhVVJMKGZpbGUpO1xyXG4gICAgICAgIH0pO1xyXG4gICAgfVxyXG5cclxuICAgIHJlbW92ZUZpbGUoZmlsZVRvUmVtb3ZlOiBGaWxlSW5mbyk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmZpbGVWYWx1ZUFycmF5KCk7XHJcbiAgICAgICAgY29uc3QgdXBkYXRlZCA9IGN1cnJlbnQuZmlsdGVyKGYgPT4gZi5uYW1lICE9PSBmaWxlVG9SZW1vdmUubmFtZSkgYXMgVDtcclxuICAgICAgICB0aGlzLnZhbHVlLnNldCh1cGRhdGVkKTtcclxuICAgICAgICB0aGlzLm9uQ2hhbmdlKHVwZGF0ZWQpO1xyXG4gICAgfVxyXG5cclxuICAgIGNsZWFyRmlsZSgpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLnZhbHVlLnNldChudWxsKTtcclxuICAgICAgICB0aGlzLm9uQ2hhbmdlKG51bGwpO1xyXG4gICAgfVxyXG5cclxuICAgIGlzSW1hZ2VGaWxlKGZpbGU6IEZpbGVJbmZvKTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIGZpbGUudHlwZS5zdGFydHNXaXRoKCdpbWFnZS8nKTtcclxuICAgIH1cclxuXHJcbiAgICBnZXRGaWxlSWNvbihmaWxlOiBGaWxlSW5mbyk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIEZpbGVGaWVsZCkge1xyXG4gICAgICAgICAgICBjb25zdCBpY29uTmFtZSA9IGYuZ2V0RmlsZUljb24oZmlsZSk7XHJcbiAgICAgICAgICAgIGNvbnN0IGljb25zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xyXG4gICAgICAgICAgICAgICAgaW1hZ2U6ICfwn5a877iPJyxcclxuICAgICAgICAgICAgICAgIHZpZGVvOiAn8J+OrCcsXHJcbiAgICAgICAgICAgICAgICBhdWRpbzogJ/CfjrUnLFxyXG4gICAgICAgICAgICAgICAgcGRmOiAn8J+ThCcsXHJcbiAgICAgICAgICAgICAgICBkb2N1bWVudDogJ/Cfk50nLFxyXG4gICAgICAgICAgICAgICAgc3ByZWFkc2hlZXQ6ICfwn5OKJyxcclxuICAgICAgICAgICAgICAgIGFyY2hpdmU6ICfwn5OmJyxcclxuICAgICAgICAgICAgICAgIGZpbGU6ICfwn5OBJ1xyXG4gICAgICAgICAgICB9O1xyXG4gICAgICAgICAgICByZXR1cm4gaWNvbnNbaWNvbk5hbWVdID8/ICfwn5OBJztcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuICfwn5OBJztcclxuICAgIH1cclxuXHJcbiAgICBmb3JtYXRGaWxlU2l6ZShieXRlczogbnVtYmVyKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAoYnl0ZXMgPT09IDApIHJldHVybiAnMCBCJztcclxuICAgICAgICBjb25zdCBrID0gMTAyNDtcclxuICAgICAgICBjb25zdCBzaXplcyA9IFsnQicsICdLQicsICdNQicsICdHQiddO1xyXG4gICAgICAgIGNvbnN0IGkgPSBNYXRoLmZsb29yKE1hdGgubG9nKGJ5dGVzKSAvIE1hdGgubG9nKGspKTtcclxuICAgICAgICByZXR1cm4gcGFyc2VGbG9hdCgoYnl0ZXMgLyBNYXRoLnBvdyhrLCBpKSkudG9GaXhlZCgxKSkgKyAnICcgKyBzaXplc1tpXTtcclxuICAgIH1cclxuXHJcbiAgICBvbkJsdXIoKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5pc1RvdWNoZWQuc2V0KHRydWUpO1xyXG4gICAgICAgIHRoaXMub25Ub3VjaGVkKCk7XHJcbiAgICB9XHJcbn1cclxuIl19