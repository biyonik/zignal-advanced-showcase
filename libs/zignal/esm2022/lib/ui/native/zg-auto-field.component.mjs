import { Component, ChangeDetectionStrategy, forwardRef, signal, computed, input, } from '@angular/core';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, } from '@angular/forms';
import { StringField } from '../../fields/string.field';
import { NumberField } from '../../fields/number.field';
import { BooleanField } from '../../fields/boolean.field';
import { SelectField } from '../../fields/select.field';
import { TextareaField } from '../../fields/textarea.field';
import { PasswordField } from '../../fields/password.field';
import { EmailField } from '../../fields/email.field';
import { UrlField } from '../../fields/url.field';
import { PhoneField } from '../../fields/phone.field';
import { ColorField } from '../../fields/color.field';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Field tipine göre otomatik UI render eden bileşen.
 * Vanilla HTML elementleri kullanır, herhangi bir UI framework gerektirmez.
 * Signal-first yaklaşım ile reaktif state yönetimi.
 *
 * EN: Component that automatically renders UI based on field type.
 * Uses vanilla HTML elements, doesn't require any UI framework.
 * Signal-first approach for reactive state management.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Field tipine göre otomatik olarak doğru input'u render eden bileşen.
 *
 * Desteklenen tipler:
 * - StringField → input[type="text"]
 * - PasswordField → input[type="password"]
 * - EmailField → input[type="email"]
 * - UrlField → input[type="url"]
 * - PhoneField → input[type="tel"]
 * - NumberField → input[type="number"]
 * - BooleanField → input[type="checkbox"]
 * - SelectField → select
 * - TextareaField → textarea
 * - ColorField → input[type="color"]
 *
 * EN: Component that automatically renders the correct input based on field type.
 *
 * @example
 * ```html
 * <zg-auto-field
 *   [field]="emailField"
 *   formControlName="email"
 *   [showLabel]="true"
 *   [showErrors]="true"
 * />
 * ```
 */
export class ZgAutoFieldComponent {
    field = input.required();
    showLabel = input(true);
    showHint = input(true);
    showErrors = input(true);
    value = signal(null);
    isDisabled = signal(false);
    isTouched = signal(false);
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
    passwordStrength = computed(() => {
        const f = this.field();
        if (f instanceof PasswordField) {
            return f.getStrengthPercentage(this.value());
        }
        return 0;
    });
    phonePlaceholder = computed(() => {
        const f = this.field();
        if (f instanceof PhoneField) {
            return f.getExample();
        }
        return '';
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
        for (const issue of result.error?.issues ?? []) {
            errors[issue.code || 'zodError'] = { message: issue.message };
        }
        return errors;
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
        const value = event.target.value;
        this.value.set(value);
        this.onChange(value);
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
    onBlur() {
        this.isTouched.set(true);
        this.onTouched();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgAutoFieldComponent, isStandalone: true, selector: "zg-auto-field", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, showLabel: { classPropertyName: "showLabel", publicName: "showLabel", isSignal: true, isRequired: false, transformFunction: null }, showHint: { classPropertyName: "showHint", publicName: "showHint", isSignal: true, isRequired: false, transformFunction: null }, showErrors: { classPropertyName: "showErrors", publicName: "showErrors", isSignal: true, isRequired: false, transformFunction: null } }, providers: [
            { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
            { provide: NG_VALIDATORS, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
        ], ngImport: i0, template: `
        @if (showLabel() && field()) {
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
                <input
                    [id]="field().name"
                    type="password"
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
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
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
                </label>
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
                    @if (selectConfig()?.clearable) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        <option [value]="option.value" [disabled]="option.disabled">{{ option.label }}</option>
                    }
                </select>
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
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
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
    `, isInline: true, styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.25rem;overflow:hidden}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}\n"], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-auto-field', standalone: true, imports: [], template: `
        @if (showLabel() && field()) {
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
                <input
                    [id]="field().name"
                    type="password"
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
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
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
                </label>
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
                    @if (selectConfig()?.clearable) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        <option [value]="option.value" [disabled]="option.disabled">{{ option.label }}</option>
                    }
                </select>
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
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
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
                    ], styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.25rem;overflow:hidden}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctYXV0by1maWVsZC5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL25hdGl2ZS96Zy1hdXRvLWZpZWxkLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQ0gsU0FBUyxFQUNULHVCQUF1QixFQUN2QixVQUFVLEVBQ1YsTUFBTSxFQUNOLFFBQVEsRUFDUixLQUFLLEdBQ1IsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxFQUVILGlCQUFpQixFQUNqQixhQUFhLEdBSWhCLE1BQU0sZ0JBQWdCLENBQUM7QUFFeEIsT0FBTyxFQUFFLFdBQVcsRUFBcUIsTUFBTSwyQkFBMkIsQ0FBQztBQUMzRSxPQUFPLEVBQUUsV0FBVyxFQUFxQixNQUFNLDJCQUEyQixDQUFDO0FBQzNFLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSw0QkFBNEIsQ0FBQztBQUMxRCxPQUFPLEVBQUUsV0FBVyxFQUFtQyxNQUFNLDJCQUEyQixDQUFDO0FBQ3pGLE9BQU8sRUFBRSxhQUFhLEVBQXVCLE1BQU0sNkJBQTZCLENBQUM7QUFDakYsT0FBTyxFQUFFLGFBQWEsRUFBdUIsTUFBTSw2QkFBNkIsQ0FBQztBQUNqRixPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sMEJBQTBCLENBQUM7QUFDdEQsT0FBTyxFQUFFLFFBQVEsRUFBRSxNQUFNLHdCQUF3QixDQUFDO0FBQ2xELE9BQU8sRUFBRSxVQUFVLEVBQW9CLE1BQU0sMEJBQTBCLENBQUM7QUFDeEUsT0FBTyxFQUFFLFVBQVUsRUFBb0IsTUFBTSwwQkFBMEIsQ0FBQzs7QUFFeEU7Ozs7Ozs7Ozs7OztHQVlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBMEJHO0FBNFRILE1BQU0sT0FBTyxvQkFBb0I7SUFHcEIsS0FBSyxHQUFHLEtBQUssQ0FBQyxRQUFRLEVBQWEsQ0FBQztJQUNwQyxTQUFTLEdBQUcsS0FBSyxDQUFDLElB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QUFDLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRTtxQkFDL0YiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xuICAgIENvbXBvbmVudCxcbiAgICBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneSxcbiAgICBmb3J3YXJkUmVmLFxuICAgIHNpZ25hbCxcbiAgICBjb21wdXRlZCxcbiAgICBpbnB1dCxcbn0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQge1xuICAgIENvbnRyb2xWYWx1ZUFjY2Vzc29yLFxuICAgIE5HX1ZBTFVFX0FDQ0VTU09SLFxuICAgIE5HX1ZBTElEQVRPUlMsXG4gICAgVmFsaWRhdG9yLFxuICAgIEFic3RyYWN0Q29udHJvbCxcbiAgICBWYWxpZGF0aW9uRXJyb3JzLFxufSBmcm9tICdAYW5ndWxhci9mb3Jtcyc7XG5pbXBvcnQgeyBJRmllbGQgfSBmcm9tICcuLi8uLi9jb3JlL2ludGVyZmFjZXMnO1xuaW1wb3J0IHsgU3RyaW5nRmllbGQsIFN0cmluZ0ZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL3N0cmluZy5maWVsZCc7XG5pbXBvcnQgeyBOdW1iZXJGaWVsZCwgTnVtYmVyRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvbnVtYmVyLmZpZWxkJztcbmltcG9ydCB7IEJvb2xlYW5GaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy9ib29sZWFuLmZpZWxkJztcbmltcG9ydCB7IFNlbGVjdEZpZWxkLCBTZWxlY3RGaWVsZENvbmZpZywgU2VsZWN0T3B0aW9uIH0gZnJvbSAnLi4vLi4vZmllbGRzL3NlbGVjdC5maWVsZCc7XG5pbXBvcnQgeyBUZXh0YXJlYUZpZWxkLCBUZXh0YXJlYUZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL3RleHRhcmVhLmZpZWxkJztcbmltcG9ydCB7IFBhc3N3b3JkRmllbGQsIFBhc3N3b3JkRmllbGRDb25maWcgfSBmcm9tICcuLi8uLi9maWVsZHMvcGFzc3dvcmQuZmllbGQnO1xuaW1wb3J0IHsgRW1haWxGaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy9lbWFpbC5maWVsZCc7XG5pbXBvcnQgeyBVcmxGaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy91cmwuZmllbGQnO1xuaW1wb3J0IHsgUGhvbmVGaWVsZCwgUGhvbmVGaWVsZENvbmZpZyB9IGZyb20gJy4uLy4uL2ZpZWxkcy9waG9uZS5maWVsZCc7XG5pbXBvcnQgeyBDb2xvckZpZWxkLCBDb2xvckZpZWxkQ29uZmlnIH0gZnJvbSAnLi4vLi4vZmllbGRzL2NvbG9yLmZpZWxkJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogRmllbGQgdGlwaW5lIGfDtnJlIG90b21hdGlrIFVJIHJlbmRlciBlZGVuIGJpbGXFn2VuLlxuICogVmFuaWxsYSBIVE1MIGVsZW1lbnRsZXJpIGt1bGxhbsSxciwgaGVyaGFuZ2kgYmlyIFVJIGZyYW1ld29yayBnZXJla3Rpcm1lei5cbiAqIFNpZ25hbC1maXJzdCB5YWtsYcWfxLFtIGlsZSByZWFrdGlmIHN0YXRlIHnDtm5ldGltaS5cbiAqXG4gKiBFTjogQ29tcG9uZW50IHRoYXQgYXV0b21hdGljYWxseSByZW5kZXJzIFVJIGJhc2VkIG9uIGZpZWxkIHR5cGUuXG4gKiBVc2VzIHZhbmlsbGEgSFRNTCBlbGVtZW50cywgZG9lc24ndCByZXF1aXJlIGFueSBVSSBmcmFtZXdvcmsuXG4gKiBTaWduYWwtZmlyc3QgYXBwcm9hY2ggZm9yIHJlYWN0aXZlIHN0YXRlIG1hbmFnZW1lbnQuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEZpZWxkIHRpcGluZSBnw7ZyZSBvdG9tYXRpayBvbGFyYWsgZG/En3J1IGlucHV0J3UgcmVuZGVyIGVkZW4gYmlsZcWfZW4uXG4gKlxuICogRGVzdGVrbGVuZW4gdGlwbGVyOlxuICogLSBTdHJpbmdGaWVsZCDihpIgaW5wdXRbdHlwZT1cInRleHRcIl1cbiAqIC0gUGFzc3dvcmRGaWVsZCDihpIgaW5wdXRbdHlwZT1cInBhc3N3b3JkXCJdXG4gKiAtIEVtYWlsRmllbGQg4oaSIGlucHV0W3R5cGU9XCJlbWFpbFwiXVxuICogLSBVcmxGaWVsZCDihpIgaW5wdXRbdHlwZT1cInVybFwiXVxuICogLSBQaG9uZUZpZWxkIOKGkiBpbnB1dFt0eXBlPVwidGVsXCJdXG4gKiAtIE51bWJlckZpZWxkIOKGkiBpbnB1dFt0eXBlPVwibnVtYmVyXCJdXG4gKiAtIEJvb2xlYW5GaWVsZCDihpIgaW5wdXRbdHlwZT1cImNoZWNrYm94XCJdXG4gKiAtIFNlbGVjdEZpZWxkIOKGkiBzZWxlY3RcbiAqIC0gVGV4dGFyZWFGaWVsZCDihpIgdGV4dGFyZWFcbiAqIC0gQ29sb3JGaWVsZCDihpIgaW5wdXRbdHlwZT1cImNvbG9yXCJdXG4gKlxuICogRU46IENvbXBvbmVudCB0aGF0IGF1dG9tYXRpY2FsbHkgcmVuZGVycyB0aGUgY29ycmVjdCBpbnB1dCBiYXNlZCBvbiBmaWVsZCB0eXBlLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGBodG1sXG4gKiA8emctYXV0by1maWVsZFxuICogICBbZmllbGRdPVwiZW1haWxGaWVsZFwiXG4gKiAgIGZvcm1Db250cm9sTmFtZT1cImVtYWlsXCJcbiAqICAgW3Nob3dMYWJlbF09XCJ0cnVlXCJcbiAqICAgW3Nob3dFcnJvcnNdPVwidHJ1ZVwiXG4gKiAvPlxuICogYGBgXG4gKi9cbkBDb21wb25lbnQoe1xuICAgIHNlbGVjdG9yOiAnemctYXV0by1maWVsZCcsXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcbiAgICBpbXBvcnRzOiBbXSxcbiAgICB0ZW1wbGF0ZTogYFxuICAgICAgICBAaWYgKHNob3dMYWJlbCgpICYmIGZpZWxkKCkpIHtcbiAgICAgICAgICAgIDxsYWJlbCBbZm9yXT1cImZpZWxkKCkubmFtZVwiIGNsYXNzPVwiemctbGFiZWxcIj5cbiAgICAgICAgICAgICAgICB7eyBmaWVsZCgpLmxhYmVsIH19XG4gICAgICAgICAgICAgICAgQGlmIChmaWVsZCgpLmNvbmZpZy5yZXF1aXJlZCkge1xuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLXJlcXVpcmVkXCI+Kjwvc3Bhbj5cbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICA8L2xhYmVsPlxuICAgICAgICB9XG5cbiAgICAgICAgQHN3aXRjaCAoZmllbGRUeXBlKCkpIHtcbiAgICAgICAgICAgIEBjYXNlICgnc3RyaW5nJykge1xuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgW3R5cGVdPVwic3RyaW5nSW5wdXRUeXBlKClcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQoKS5jb25maWcucmVhZG9ubHkgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBAY2FzZSAoJ3Bhc3N3b3JkJykge1xuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cInBhc3N3b3JkXCJcbiAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxuICAgICAgICAgICAgICAgICAgICBbcGxhY2Vob2xkZXJdPVwiZmllbGQoKS5jb25maWcucGxhY2Vob2xkZXIgPz8gJydcIlxuICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgW2F0dHIubWlubGVuZ3RoXT1cInBhc3N3b3JkQ29uZmlnKCk/Lm1pbkxlbmd0aFwiXG4gICAgICAgICAgICAgICAgICAgIFthdHRyLm1heGxlbmd0aF09XCJwYXNzd29yZENvbmZpZygpPy5tYXhMZW5ndGhcIlxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcbiAgICAgICAgICAgICAgICAgICAgYXV0b2NvbXBsZXRlPVwibmV3LXBhc3N3b3JkXCJcbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgIEBpZiAocGFzc3dvcmRDb25maWcoKT8uc2hvd1N0cmVuZ3RoICE9PSBmYWxzZSAmJiB2YWx1ZSgpKSB7XG4gICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1wYXNzd29yZC1zdHJlbmd0aFwiPlxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLXBhc3N3b3JkLXN0cmVuZ3RoLWJhclwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtzdHlsZS53aWR0aC4lXT1cInBhc3N3b3JkU3RyZW5ndGgoKVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC13ZWFrXT1cInBhc3N3b3JkU3RyZW5ndGgoKSA8PSAyNVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC1mYWlyXT1cInBhc3N3b3JkU3RyZW5ndGgoKSA+IDI1ICYmIHBhc3N3b3JkU3RyZW5ndGgoKSA8PSA1MFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC1nb29kXT1cInBhc3N3b3JkU3RyZW5ndGgoKSA+IDUwICYmIHBhc3N3b3JkU3RyZW5ndGgoKSA8PSA3NVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1zdHJlbmd0aC1zdHJvbmddPVwicGFzc3dvcmRTdHJlbmd0aCgpID4gNzVcIj5cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIEBjYXNlICgnZW1haWwnKSB7XG4gICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiZW1haWxcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnb3JuZWtAZW1haWwuY29tJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQoKS5jb25maWcucmVhZG9ubHkgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWlucHV0LS1lcnJvcl09XCJoYXNFcnJvcigpXCJcbiAgICAgICAgICAgICAgICAgICAgYXV0b2NvbXBsZXRlPVwiZW1haWxcIlxuICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIEBjYXNlICgndXJsJykge1xuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cInVybFwiXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJ2YWx1ZSgpID8/ICcnXCJcbiAgICAgICAgICAgICAgICAgICAgW3BsYWNlaG9sZGVyXT1cImZpZWxkKCkuY29uZmlnLnBsYWNlaG9sZGVyID8/ICdodHRwczovLydcIlxuICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uSW5wdXQoJGV2ZW50KVwiXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1pbnB1dC0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXG4gICAgICAgICAgICAgICAgICAgIGF1dG9jb21wbGV0ZT1cInVybFwiXG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgQGNhc2UgKCdwaG9uZScpIHtcbiAgICAgICAgICAgICAgICA8aW5wdXRcbiAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXG4gICAgICAgICAgICAgICAgICAgIHR5cGU9XCJ0ZWxcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJwaG9uZUNvbmZpZygpPy5wbGFjZWhvbGRlciA/PyBwaG9uZVBsYWNlaG9sZGVyKClcIlxuICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlYWRvbmx5XT1cImZpZWxkKCkuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgW3JlcXVpcmVkXT1cImZpZWxkKCkuY29uZmlnLnJlcXVpcmVkID8/IGZhbHNlXCJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uSW5wdXQoJGV2ZW50KVwiXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1pbnB1dC0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXG4gICAgICAgICAgICAgICAgICAgIGF1dG9jb21wbGV0ZT1cInRlbFwiXG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgQGNhc2UgKCdjb2xvcicpIHtcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctY29sb3ItZmllbGRcIj5cbiAgICAgICAgICAgICAgICAgICAgPGlucHV0XG4gICAgICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIHR5cGU9XCJjb2xvclwiXG4gICAgICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnIzAwMDAwMCdcIlxuICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25Db2xvcklucHV0KCRldmVudClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1jb2xvci1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRleHRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgW3ZhbHVlXT1cInZhbHVlKCkgPz8gJydcIlxuICAgICAgICAgICAgICAgICAgICAgICAgW3BsYWNlaG9sZGVyXT1cIicjUlJHR0JCJ1wiXG4gICAgICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIChpbnB1dCk9XCJvbklucHV0KCRldmVudClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dCB6Zy1jb2xvci10ZXh0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1pbnB1dC0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXG4gICAgICAgICAgICAgICAgICAgIC8+XG4gICAgICAgICAgICAgICAgICAgIEBpZiAoY29sb3JDb25maWcoKT8ucHJlc2V0cz8ubGVuZ3RoKSB7XG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctY29sb3ItcHJlc2V0c1wiPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIEBmb3IgKHByZXNldCBvZiBjb2xvckNvbmZpZygpPy5wcmVzZXRzOyB0cmFjayBwcmVzZXQpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvblxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWNvbG9yLXByZXNldFwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3R5bGUuYmFja2dyb3VuZC1jb2xvcl09XCJwcmVzZXRcIlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWNvbG9yLXByZXNldC0tc2VsZWN0ZWRdPVwidmFsdWUoKSA9PT0gcHJlc2V0XCJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChjbGljayk9XCJvbkNvbG9yUHJlc2V0Q2xpY2socHJlc2V0KVwiXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbZGlzYWJsZWRdPVwiaXNEaXNhYmxlZCgpXCI+XG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIEBjYXNlICgnbnVtYmVyJykge1xuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cIm51bWJlclwiXG4gICAgICAgICAgICAgICAgICAgIFt2YWx1ZV09XCJ2YWx1ZSgpXCJcbiAgICAgICAgICAgICAgICAgICAgW3BsYWNlaG9sZGVyXT1cImZpZWxkKCkuY29uZmlnLnBsYWNlaG9sZGVyID8/ICcnXCJcbiAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImlzRGlzYWJsZWQoKVwiXG4gICAgICAgICAgICAgICAgICAgIFtyZWFkb25seV09XCJmaWVsZCgpLmNvbmZpZy5yZWFkb25seSA/PyBmYWxzZVwiXG4gICAgICAgICAgICAgICAgICAgIFtyZXF1aXJlZF09XCJmaWVsZCgpLmNvbmZpZy5yZXF1aXJlZCA/PyBmYWxzZVwiXG4gICAgICAgICAgICAgICAgICAgIFttaW5dPVwibnVtYmVyQ29uZmlnKCk/Lm1pblwiXG4gICAgICAgICAgICAgICAgICAgIFttYXhdPVwibnVtYmVyQ29uZmlnKCk/Lm1heFwiXG4gICAgICAgICAgICAgICAgICAgIFtzdGVwXT1cIm51bWJlckNvbmZpZygpPy5pbnRlZ2VyID8gMSA6ICdhbnknXCJcbiAgICAgICAgICAgICAgICAgICAgKGlucHV0KT1cIm9uTnVtYmVySW5wdXQoJGV2ZW50KVwiXG4gICAgICAgICAgICAgICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcbiAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1pbnB1dFwiXG4gICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1pbnB1dC0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXG4gICAgICAgICAgICAgICAgLz5cbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgQGNhc2UgKCdib29sZWFuJykge1xuICAgICAgICAgICAgICAgIDxsYWJlbCBjbGFzcz1cInpnLWNoZWNrYm94XCI+XG4gICAgICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICAgICAgW2lkXT1cImZpZWxkKCkubmFtZVwiXG4gICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiY2hlY2tib3hcIlxuICAgICAgICAgICAgICAgICAgICAgICAgW2NoZWNrZWRdPVwiISF2YWx1ZSgpXCJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgKGNoYW5nZSk9XCJvbkNoZWNrYm94Q2hhbmdlKCRldmVudClcIlxuICAgICAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWNoZWNrYm94LWxhYmVsXCI+e3sgZmllbGQoKS5sYWJlbCB9fTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8L2xhYmVsPlxuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBAY2FzZSAoJ3NlbGVjdCcpIHtcbiAgICAgICAgICAgICAgICA8c2VsZWN0XG4gICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKVwiXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICAoY2hhbmdlKT1cIm9uU2VsZWN0Q2hhbmdlKCRldmVudClcIlxuICAgICAgICAgICAgICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXG4gICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctc2VsZWN0XCJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLXNlbGVjdC0tZXJyb3JdPVwiaGFzRXJyb3IoKVwiXG4gICAgICAgICAgICAgICAgPlxuICAgICAgICAgICAgICAgICAgICBAaWYgKHNlbGVjdENvbmZpZygpPy5jbGVhcmFibGUpIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIDxvcHRpb24gdmFsdWU9XCJcIj57eyBzZWxlY3RDb25maWcoKT8ucGxhY2Vob2xkZXIgPz8gJ1Nlw6dpbml6Li4uJyB9fTwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgICAgIEBmb3IgKG9wdGlvbiBvZiBzZWxlY3RPcHRpb25zKCk7IHRyYWNrIG9wdGlvbi52YWx1ZSkge1xuICAgICAgICAgICAgICAgICAgICAgICAgPG9wdGlvbiBbdmFsdWVdPVwib3B0aW9uLnZhbHVlXCIgW2Rpc2FibGVkXT1cIm9wdGlvbi5kaXNhYmxlZFwiPnt7IG9wdGlvbi5sYWJlbCB9fTwvb3B0aW9uPlxuICAgICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgPC9zZWxlY3Q+XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIEBjYXNlICgndGV4dGFyZWEnKSB7XG4gICAgICAgICAgICAgICAgPHRleHRhcmVhXG4gICAgICAgICAgICAgICAgICAgIFtpZF09XCJmaWVsZCgpLm5hbWVcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQoKS5jb25maWcucmVhZG9ubHkgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICBbcmVxdWlyZWRdPVwiZmllbGQoKS5jb25maWcucmVxdWlyZWQgPz8gZmFsc2VcIlxuICAgICAgICAgICAgICAgICAgICBbcm93c109XCJ0ZXh0YXJlYUNvbmZpZygpPy5yb3dzID8/IDNcIlxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLXRleHRhcmVhXCJcbiAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLXRleHRhcmVhLS1lcnJvcl09XCJoYXNFcnJvcigpXCJcbiAgICAgICAgICAgICAgICA+PC90ZXh0YXJlYT5cbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgQGRlZmF1bHQge1xuICAgICAgICAgICAgICAgIDxpbnB1dFxuICAgICAgICAgICAgICAgICAgICBbaWRdPVwiZmllbGQoKS5uYW1lXCJcbiAgICAgICAgICAgICAgICAgICAgdHlwZT1cInRleHRcIlxuICAgICAgICAgICAgICAgICAgICBbdmFsdWVdPVwidmFsdWUoKSA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZCgpLmNvbmZpZy5wbGFjZWhvbGRlciA/PyAnJ1wiXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCJpc0Rpc2FibGVkKClcIlxuICAgICAgICAgICAgICAgICAgICAoaW5wdXQpPVwib25JbnB1dCgkZXZlbnQpXCJcbiAgICAgICAgICAgICAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIlxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWlucHV0XCJcbiAgICAgICAgICAgICAgICAvPlxuICAgICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgQGlmIChzaG93SGludCgpICYmIGZpZWxkKCkuY29uZmlnLmhpbnQgJiYgIWhhc0Vycm9yKCkpIHtcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1oaW50XCI+e3sgZmllbGQoKS5jb25maWcuaGludCB9fTwvZGl2PlxuICAgICAgICB9XG5cbiAgICAgICAgQGlmIChzaG93RXJyb3JzKCkgJiYgaGFzRXJyb3IoKSAmJiBlcnJvck1lc3NhZ2UoKSkge1xuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWVycm9yXCIgcm9sZT1cImFsZXJ0XCI+e3sgZXJyb3JNZXNzYWdlKCkgfX08L2Rpdj5cbiAgICAgICAgfVxuICAgIGAsXG4gICAgc3R5bGVzOiBbYFxuICAgICAgICA6aG9zdCB7IGRpc3BsYXk6IGJsb2NrOyBtYXJnaW4tYm90dG9tOiAxcmVtOyB9XG4gICAgICAgIC56Zy1sYWJlbCB7IGRpc3BsYXk6IGJsb2NrOyBtYXJnaW4tYm90dG9tOiAwLjI1cmVtOyBmb250LXdlaWdodDogNTAwOyBmb250LXNpemU6IDAuODc1cmVtOyB9XG4gICAgICAgIC56Zy1yZXF1aXJlZCB7IGNvbG9yOiAjZGMyNjI2OyBtYXJnaW4tbGVmdDogMC4xMjVyZW07IH1cbiAgICAgICAgLnpnLWlucHV0LCAuemctc2VsZWN0LCAuemctdGV4dGFyZWEge1xuICAgICAgICAgICAgd2lkdGg6IDEwMCU7XG4gICAgICAgICAgICBwYWRkaW5nOiAwLjVyZW0gMC43NXJlbTtcbiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNkMWQ1ZGI7XG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjM3NXJlbTtcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMXJlbTtcbiAgICAgICAgICAgIHRyYW5zaXRpb246IGJvcmRlci1jb2xvciAwLjE1cywgYm94LXNoYWRvdyAwLjE1cztcbiAgICAgICAgfVxuICAgICAgICAuemctaW5wdXQ6Zm9jdXMsIC56Zy1zZWxlY3Q6Zm9jdXMsIC56Zy10ZXh0YXJlYTpmb2N1cyB7XG4gICAgICAgICAgICBvdXRsaW5lOiBub25lO1xuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjM2I4MmY2O1xuICAgICAgICAgICAgYm94LXNoYWRvdzogMCAwIDAgM3B4IHJnYmEoNTksIDEzMCwgMjQ2LCAwLjEpO1xuICAgICAgICB9XG4gICAgICAgIC56Zy1pbnB1dC0tZXJyb3IsIC56Zy1zZWxlY3QtLWVycm9yLCAuemctdGV4dGFyZWEtLWVycm9yIHsgYm9yZGVyLWNvbG9yOiAjZGMyNjI2OyB9XG4gICAgICAgIC56Zy1pbnB1dDpkaXNhYmxlZCwgLnpnLXNlbGVjdDpkaXNhYmxlZCwgLnpnLXRleHRhcmVhOmRpc2FibGVkIHtcbiAgICAgICAgICAgIGJhY2tncm91bmQtY29sb3I6ICNmM2Y0ZjY7XG4gICAgICAgICAgICBjdXJzb3I6IG5vdC1hbGxvd2VkO1xuICAgICAgICB9XG4gICAgICAgIC56Zy1jaGVja2JveCB7IGRpc3BsYXk6IGZsZXg7IGFsaWduLWl0ZW1zOiBjZW50ZXI7IGdhcDogMC41cmVtOyBjdXJzb3I6IHBvaW50ZXI7IH1cbiAgICAgICAgLnpnLWNoZWNrYm94IGlucHV0IHsgd2lkdGg6IDFyZW07IGhlaWdodDogMXJlbTsgfVxuICAgICAgICAuemctaGludCB7IGNvbG9yOiAjNmI3MjgwOyBmb250LXNpemU6IDAuNzVyZW07IG1hcmdpbi10b3A6IDAuMjVyZW07IH1cbiAgICAgICAgLnpnLWVycm9yIHsgY29sb3I6ICNkYzI2MjY7IGZvbnQtc2l6ZTogMC43NXJlbTsgbWFyZ2luLXRvcDogMC4yNXJlbTsgfVxuXG4gICAgICAgIC8qIFBhc3N3b3JkIHN0cmVuZ3RoIGluZGljYXRvciAqL1xuICAgICAgICAuemctcGFzc3dvcmQtc3RyZW5ndGgge1xuICAgICAgICAgICAgaGVpZ2h0OiA0cHg7XG4gICAgICAgICAgICBiYWNrZ3JvdW5kOiAjZTVlN2ViO1xuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMnB4O1xuICAgICAgICAgICAgbWFyZ2luLXRvcDogMC4yNXJlbTtcbiAgICAgICAgICAgIG92ZXJmbG93OiBoaWRkZW47XG4gICAgICAgIH1cbiAgICAgICAgLnpnLXBhc3N3b3JkLXN0cmVuZ3RoLWJhciB7XG4gICAgICAgICAgICBoZWlnaHQ6IDEwMCU7XG4gICAgICAgICAgICB0cmFuc2l0aW9uOiB3aWR0aCAwLjNzLCBiYWNrZ3JvdW5kLWNvbG9yIDAuM3M7XG4gICAgICAgIH1cbiAgICAgICAgLnpnLXN0cmVuZ3RoLXdlYWsgeyBiYWNrZ3JvdW5kLWNvbG9yOiAjZGMyNjI2OyB9XG4gICAgICAgIC56Zy1zdHJlbmd0aC1mYWlyIHsgYmFja2dyb3VuZC1jb2xvcjogI2Y1OWUwYjsgfVxuICAgICAgICAuemctc3RyZW5ndGgtZ29vZCB7IGJhY2tncm91bmQtY29sb3I6ICMxMGI5ODE7IH1cbiAgICAgICAgLnpnLXN0cmVuZ3RoLXN0cm9uZyB7IGJhY2tncm91bmQtY29sb3I6ICMwNTk2Njk7IH1cblxuICAgICAgICAvKiBDb2xvciBmaWVsZCAqL1xuICAgICAgICAuemctY29sb3ItZmllbGQgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDAuNXJlbTsgZmxleC13cmFwOiB3cmFwOyBhbGlnbi1pdGVtczogY2VudGVyOyB9XG4gICAgICAgIC56Zy1jb2xvci1pbnB1dCB7XG4gICAgICAgICAgICB3aWR0aDogM3JlbTtcbiAgICAgICAgICAgIGhlaWdodDogMi41cmVtO1xuICAgICAgICAgICAgcGFkZGluZzogMC4yNXJlbTtcbiAgICAgICAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNkMWQ1ZGI7XG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjM3NXJlbTtcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICAgICAgfVxuICAgICAgICAuemctY29sb3ItdGV4dCB7IGZsZXg6IDE7IG1pbi13aWR0aDogMTAwcHg7IH1cbiAgICAgICAgLnpnLWNvbG9yLXByZXNldHMgeyBkaXNwbGF5OiBmbGV4OyBnYXA6IDAuMjVyZW07IGZsZXgtd3JhcDogd3JhcDsgfVxuICAgICAgICAuemctY29sb3ItcHJlc2V0IHtcbiAgICAgICAgICAgIHdpZHRoOiAxLjVyZW07XG4gICAgICAgICAgICBoZWlnaHQ6IDEuNXJlbTtcbiAgICAgICAgICAgIGJvcmRlcjogMnB4IHNvbGlkIHRyYW5zcGFyZW50O1xuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC4yNXJlbTtcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICAgICAgICAgIHBhZGRpbmc6IDA7XG4gICAgICAgIH1cbiAgICAgICAgLnpnLWNvbG9yLXByZXNldDpob3ZlciB7IGJvcmRlci1jb2xvcjogIzljYTNhZjsgfVxuICAgICAgICAuemctY29sb3ItcHJlc2V0LS1zZWxlY3RlZCB7IGJvcmRlci1jb2xvcjogIzNiODJmNjsgfVxuICAgICAgICAuemctY29sb3ItcHJlc2V0OmRpc2FibGVkIHsgb3BhY2l0eTogMC41OyBjdXJzb3I6IG5vdC1hbGxvd2VkOyB9XG4gICAgYF0sXG4gICAgY2hhbmdlRGV0ZWN0aW9uOiBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneS5PblB1c2gsXG4gICAgcHJvdmlkZXJzOiBbXG4gICAgICAgIHsgcHJvdmlkZTogTkdfVkFMVUVfQUNDRVNTT1IsIHVzZUV4aXN0aW5nOiBmb3J3YXJkUmVmKCgpID0+IFpnQXV0b0ZpZWxkQ29tcG9uZW50KSwgbXVsdGk6IHRydWUgfSxcbiAgICAgICAgeyBwcm92aWRlOiBOR19WQUxJREFUT1JTLCB1c2VFeGlzdGluZzogZm9yd2FyZFJlZigoKSA9PiBaZ0F1dG9GaWVsZENvbXBvbmVudCksIG11bHRpOiB0cnVlIH0sXG4gICAgXSxcbn0pXG5leHBvcnQgY2xhc3MgWmdBdXRvRmllbGRDb21wb25lbnQ8VCA9IHVua25vd24+XG4gICAgaW1wbGVtZW50cyBDb250cm9sVmFsdWVBY2Nlc3NvciwgVmFsaWRhdG9yIHtcblxuICAgIHJlYWRvbmx5IGZpZWxkID0gaW5wdXQucmVxdWlyZWQ8SUZpZWxkPFQ+PigpO1xuICAgIHJlYWRvbmx5IHNob3dMYWJlbCA9IGlucHV0KHRydWUpO1xuICAgIHJlYWRvbmx5IHNob3dIaW50ID0gaW5wdXQodHJ1ZSk7XG4gICAgcmVhZG9ubHkgc2hvd0Vycm9ycyA9IGlucHV0KHRydWUpO1xuXG4gICAgcmVhZG9ubHkgdmFsdWUgPSBzaWduYWw8VCB8IG51bGw+KG51bGwpO1xuICAgIHJlYWRvbmx5IGlzRGlzYWJsZWQgPSBzaWduYWwoZmFsc2UpO1xuICAgIHJlYWRvbmx5IGlzVG91Y2hlZCA9IHNpZ25hbChmYWxzZSk7XG5cbiAgICByZWFkb25seSBmaWVsZFR5cGUgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgUGFzc3dvcmRGaWVsZCkgcmV0dXJuICdwYXNzd29yZCc7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgRW1haWxGaWVsZCkgcmV0dXJuICdlbWFpbCc7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgVXJsRmllbGQpIHJldHVybiAndXJsJztcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBQaG9uZUZpZWxkKSByZXR1cm4gJ3Bob25lJztcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBDb2xvckZpZWxkKSByZXR1cm4gJ2NvbG9yJztcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBTdHJpbmdGaWVsZCkgcmV0dXJuICdzdHJpbmcnO1xuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIE51bWJlckZpZWxkKSByZXR1cm4gJ251bWJlcic7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgQm9vbGVhbkZpZWxkKSByZXR1cm4gJ2Jvb2xlYW4nO1xuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFNlbGVjdEZpZWxkKSByZXR1cm4gJ3NlbGVjdCc7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgVGV4dGFyZWFGaWVsZCkgcmV0dXJuICd0ZXh0YXJlYSc7XG4gICAgICAgIHJldHVybiAndW5rbm93bic7XG4gICAgfSk7XG5cbiAgICByZWFkb25seSBzdHJpbmdJbnB1dFR5cGUgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmllbGQoKS5jb25maWcgYXMgU3RyaW5nRmllbGRDb25maWc7XG4gICAgICAgIGlmIChjb25maWcuZW1haWwpIHJldHVybiAnZW1haWwnO1xuICAgICAgICBpZiAoY29uZmlnLnVybCkgcmV0dXJuICd1cmwnO1xuICAgICAgICByZXR1cm4gJ3RleHQnO1xuICAgIH0pO1xuXG4gICAgcmVhZG9ubHkgbnVtYmVyQ29uZmlnID0gY29tcHV0ZWQoKCk6IE51bWJlckZpZWxkQ29uZmlnIHwgbnVsbCA9PlxuICAgICAgICB0aGlzLmZpZWxkKCkgaW5zdGFuY2VvZiBOdW1iZXJGaWVsZCA/IHRoaXMuZmllbGQoKS5jb25maWcgOiBudWxsLFxuICAgICk7XG5cbiAgICByZWFkb25seSBwYXNzd29yZENvbmZpZyA9IGNvbXB1dGVkKCgpOiBQYXNzd29yZEZpZWxkQ29uZmlnIHwgbnVsbCA9PiB7XG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XG4gICAgICAgIHJldHVybiBmIGluc3RhbmNlb2YgUGFzc3dvcmRGaWVsZCA/IChmIGFzIHVua25vd24gYXMgUGFzc3dvcmRGaWVsZCkuY29uZmlnIDogbnVsbDtcbiAgICB9KTtcblxuICAgIHJlYWRvbmx5IHBob25lQ29uZmlnID0gY29tcHV0ZWQoKCk6IFBob25lRmllbGRDb25maWcgfCBudWxsID0+IHtcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcbiAgICAgICAgcmV0dXJuIGYgaW5zdGFuY2VvZiBQaG9uZUZpZWxkID8gKGYgYXMgdW5rbm93biBhcyBQaG9uZUZpZWxkKS5jb25maWcgOiBudWxsO1xuICAgIH0pO1xuXG4gICAgcmVhZG9ubHkgY29sb3JDb25maWcgPSBjb21wdXRlZCgoKTogQ29sb3JGaWVsZENvbmZpZyB8IG51bGwgPT4ge1xuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xuICAgICAgICByZXR1cm4gZiBpbnN0YW5jZW9mIENvbG9yRmllbGQgPyAoZiBhcyB1bmtub3duIGFzIENvbG9yRmllbGQpLmNvbmZpZyA6IG51bGw7XG4gICAgfSk7XG5cbiAgICByZWFkb25seSBzZWxlY3RDb25maWcgPSBjb21wdXRlZCgoKTogU2VsZWN0RmllbGRDb25maWc8VD4gfCBudWxsID0+IHtcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcbiAgICAgICAgaWYgKGYgaW5zdGFuY2VvZiBTZWxlY3RGaWVsZCkge1xuICAgICAgICAgICAgcmV0dXJuIGYuY29uZmlnO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgIH0pO1xuXG4gICAgcmVhZG9ubHkgc2VsZWN0T3B0aW9ucyA9IGNvbXB1dGVkKCgpOiBTZWxlY3RPcHRpb248VD5bXSA9PiB7XG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgU2VsZWN0RmllbGQpIHtcbiAgICAgICAgICAgIHJldHVybiBmLmNvbmZpZy5vcHRpb25zID8/IFtdO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBbXTtcbiAgICB9KTtcblxuICAgIHJlYWRvbmx5IHRleHRhcmVhQ29uZmlnID0gY29tcHV0ZWQoKCk6IFRleHRhcmVhRmllbGRDb25maWcgfCBudWxsID0+XG4gICAgICAgIHRoaXMuZmllbGQoKSBpbnN0YW5jZW9mIFRleHRhcmVhRmllbGQgPyB0aGlzLmZpZWxkKCkuY29uZmlnIDogbnVsbCxcbiAgICApO1xuXG4gICAgcmVhZG9ubHkgcGFzc3dvcmRTdHJlbmd0aCA9IGNvbXB1dGVkKCgpOiBudW1iZXIgPT4ge1xuICAgICAgICBjb25zdCBmID0gdGhpcy5maWVsZCgpO1xuICAgICAgICBpZiAoZiBpbnN0YW5jZW9mIFBhc3N3b3JkRmllbGQpIHtcbiAgICAgICAgICAgIHJldHVybiBmLmdldFN0cmVuZ3RoUGVyY2VudGFnZSh0aGlzLnZhbHVlKCkgYXMgc3RyaW5nIHwgbnVsbCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIDA7XG4gICAgfSk7XG5cbiAgICByZWFkb25seSBwaG9uZVBsYWNlaG9sZGVyID0gY29tcHV0ZWQoKCk6IHN0cmluZyA9PiB7XG4gICAgICAgIGNvbnN0IGYgPSB0aGlzLmZpZWxkKCk7XG4gICAgICAgIGlmIChmIGluc3RhbmNlb2YgUGhvbmVGaWVsZCkge1xuICAgICAgICAgICAgcmV0dXJuIGYuZ2V0RXhhbXBsZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiAnJztcbiAgICB9KTtcblxuICAgIHByaXZhdGUgcmVhZG9ubHkgdmFsaWRhdGlvblJlc3VsdCA9IGNvbXB1dGVkKCgpID0+XG4gICAgICAgIHRoaXMuZmllbGQoKS5zY2hlbWEoKS5zYWZlUGFyc2UodGhpcy52YWx1ZSgpKSxcbiAgICApO1xuXG4gICAgcmVhZG9ubHkgaGFzRXJyb3IgPSBjb21wdXRlZCgoKSA9PlxuICAgICAgICB0aGlzLmlzVG91Y2hlZCgpICYmICF0aGlzLnZhbGlkYXRpb25SZXN1bHQoKS5zdWNjZXNzLFxuICAgICk7XG5cbiAgICByZWFkb25seSBlcnJvck1lc3NhZ2UgPSBjb21wdXRlZCgoKTogc3RyaW5nIHwgbnVsbCA9PiB7XG4gICAgICAgIGlmICghdGhpcy5oYXNFcnJvcigpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy52YWxpZGF0aW9uUmVzdWx0KCk7XG4gICAgICAgIHJldHVybiByZXN1bHQuc3VjY2Vzc1xuICAgICAgICAgICAgPyBudWxsXG4gICAgICAgICAgICA6IHJlc3VsdC5lcnJvcj8uaXNzdWVzPy5bMF0/Lm1lc3NhZ2UgPz8gJ0dlw6dlcnNpeiBkZcSfZXInO1xuICAgIH0pO1xuXG4gICAgcHJpdmF0ZSBvbkNoYW5nZTogKHZhbHVlOiBUIHwgbnVsbCkgPT4gdm9pZCA9ICgpID0+IHt9O1xuICAgIHByaXZhdGUgb25Ub3VjaGVkOiAoKSA9PiB2b2lkID0gKCkgPT4ge307XG5cbiAgICB3cml0ZVZhbHVlKHZhbDogVCB8IG51bGwpOiB2b2lkIHtcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsKTtcbiAgICB9XG5cbiAgICByZWdpc3Rlck9uQ2hhbmdlKGZuOiAodmFsdWU6IFQgfCBudWxsKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgICAgIHRoaXMub25DaGFuZ2UgPSBmbjtcbiAgICB9XG5cbiAgICByZWdpc3Rlck9uVG91Y2hlZChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgICAgICB0aGlzLm9uVG91Y2hlZCA9IGZuO1xuICAgIH1cblxuICAgIHNldERpc2FibGVkU3RhdGUoZGlzYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgdGhpcy5pc0Rpc2FibGVkLnNldChkaXNhYmxlZCk7XG4gICAgfVxuXG4gICAgdmFsaWRhdGUoY29udHJvbDogQWJzdHJhY3RDb250cm9sKTogVmFsaWRhdGlvbkVycm9ycyB8IG51bGwge1xuICAgICAgICBjb25zdCByZXN1bHQgPSB0aGlzLmZpZWxkKCkuc2NoZW1hKCkuc2FmZVBhcnNlKGNvbnRyb2wudmFsdWUpO1xuICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHJldHVybiBudWxsO1xuICAgICAgICBjb25zdCBlcnJvcnM6IFZhbGlkYXRpb25FcnJvcnMgPSB7fTtcbiAgICAgICAgZm9yIChjb25zdCBpc3N1ZSBvZiByZXN1bHQuZXJyb3I/Lmlzc3VlcyA/PyBbXSkge1xuICAgICAgICAgICAgZXJyb3JzW2lzc3VlLmNvZGUgfHwgJ3pvZEVycm9yJ10gPSB7IG1lc3NhZ2U6IGlzc3VlLm1lc3NhZ2UgfTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZXJyb3JzO1xuICAgIH1cblxuICAgIG9uSW5wdXQoZXZlbnQ6IEV2ZW50KTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gKGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZSBhcyBUO1xuICAgICAgICB0aGlzLnZhbHVlLnNldCh2YWx1ZSk7XG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xuICAgIH1cblxuICAgIG9uTnVtYmVySW5wdXQoZXZlbnQ6IEV2ZW50KTogdm9pZCB7XG4gICAgICAgIGNvbnN0IG51bSA9IChldmVudC50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkudmFsdWVBc051bWJlcjtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoaXNOYU4obnVtKSA/IG51bGwgOiBudW0pIGFzIFQ7XG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHZhbHVlKTtcbiAgICAgICAgdGhpcy5vbkNoYW5nZSh2YWx1ZSk7XG4gICAgfVxuXG4gICAgb25DaGVja2JveENoYW5nZShldmVudDogRXZlbnQpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoZXZlbnQudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLmNoZWNrZWQgYXMgVDtcbiAgICAgICAgdGhpcy52YWx1ZS5zZXQodmFsdWUpO1xuICAgICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlKTtcbiAgICB9XG5cbiAgICBvblNlbGVjdENoYW5nZShldmVudDogRXZlbnQpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoZXZlbnQudGFyZ2V0IGFzIEhUTUxTZWxlY3RFbGVtZW50KS52YWx1ZSBhcyBUO1xuICAgICAgICB0aGlzLnZhbHVlLnNldCh2YWx1ZSk7XG4gICAgICAgIHRoaXMub25DaGFuZ2UodmFsdWUpO1xuICAgIH1cblxuICAgIG9uQ29sb3JJbnB1dChldmVudDogRXZlbnQpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAoZXZlbnQudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQpLnZhbHVlIGFzIFQ7XG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHZhbHVlKTtcbiAgICAgICAgdGhpcy5vbkNoYW5nZSh2YWx1ZSk7XG4gICAgfVxuXG4gICAgb25Db2xvclByZXNldENsaWNrKHByZXNldDogc3RyaW5nKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gcHJlc2V0IGFzIFQ7XG4gICAgICAgIHRoaXMudmFsdWUuc2V0KHZhbHVlKTtcbiAgICAgICAgdGhpcy5vbkNoYW5nZSh2YWx1ZSk7XG4gICAgfVxuXG4gICAgb25CbHVyKCk6IHZvaWQge1xuICAgICAgICB0aGlzLmlzVG91Y2hlZC5zZXQodHJ1ZSk7XG4gICAgICAgIHRoaXMub25Ub3VjaGVkKCk7XG4gICAgfVxufVxuIl19