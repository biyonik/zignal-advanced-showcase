import { ControlValueAccessor, Validator, AbstractControl, ValidationErrors } from '@angular/forms';
import { IField } from '../../core/interfaces';
import { NumberFieldConfig } from '../../fields/number.field';
import { SelectFieldConfig, SelectOption } from '../../fields/select.field';
import { TextareaFieldConfig } from '../../fields/textarea.field';
import { PasswordFieldConfig } from '../../fields/password.field';
import { PhoneFieldConfig } from '../../fields/phone.field';
import { ColorFieldConfig } from '../../fields/color.field';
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
export declare class ZgAutoFieldComponent<T = unknown> implements ControlValueAccessor, Validator {
    readonly field: import("@angular/core").InputSignal<IField<T>>;
    readonly showLabel: import("@angular/core").InputSignal<boolean>;
    readonly showHint: import("@angular/core").InputSignal<boolean>;
    readonly showErrors: import("@angular/core").InputSignal<boolean>;
    readonly value: import("@angular/core").WritableSignal<T>;
    readonly isDisabled: import("@angular/core").WritableSignal<boolean>;
    readonly isTouched: import("@angular/core").WritableSignal<boolean>;
    readonly fieldType: import("@angular/core").Signal<"password" | "email" | "url" | "phone" | "color" | "string" | "number" | "boolean" | "select" | "textarea" | "unknown">;
    readonly stringInputType: import("@angular/core").Signal<"email" | "url" | "text">;
    readonly numberConfig: import("@angular/core").Signal<NumberFieldConfig>;
    readonly passwordConfig: import("@angular/core").Signal<PasswordFieldConfig>;
    readonly phoneConfig: import("@angular/core").Signal<PhoneFieldConfig>;
    readonly colorConfig: import("@angular/core").Signal<ColorFieldConfig>;
    readonly selectConfig: import("@angular/core").Signal<SelectFieldConfig<T>>;
    readonly selectOptions: import("@angular/core").Signal<SelectOption<T>[]>;
    readonly textareaConfig: import("@angular/core").Signal<TextareaFieldConfig>;
    readonly passwordStrength: import("@angular/core").Signal<number>;
    readonly phonePlaceholder: import("@angular/core").Signal<string>;
    private readonly validationResult;
    readonly hasError: import("@angular/core").Signal<boolean>;
    readonly errorMessage: import("@angular/core").Signal<string>;
    private onChange;
    private onTouched;
    writeValue(val: T | null): void;
    registerOnChange(fn: (value: T | null) => void): void;
    registerOnTouched(fn: () => void): void;
    setDisabledState(disabled: boolean): void;
    validate(control: AbstractControl): ValidationErrors | null;
    onInput(event: Event): void;
    onNumberInput(event: Event): void;
    onCheckboxChange(event: Event): void;
    onSelectChange(event: Event): void;
    onColorInput(event: Event): void;
    onColorPresetClick(preset: string): void;
    onBlur(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgAutoFieldComponent<any>, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgAutoFieldComponent<any>, "zg-auto-field", never, { "field": { "alias": "field"; "required": true; "isSignal": true; }; "showLabel": { "alias": "showLabel"; "required": false; "isSignal": true; }; "showHint": { "alias": "showHint"; "required": false; "isSignal": true; }; "showErrors": { "alias": "showErrors"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}
