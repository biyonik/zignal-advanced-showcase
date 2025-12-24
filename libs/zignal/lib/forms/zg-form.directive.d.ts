import { EventEmitter, OnInit } from '@angular/core';
import { FormGroup, AbstractControl, ValidationErrors } from '@angular/forms';
import { FormSchema, FormState } from '../core/form-state';
import { IField } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: FormSchema'dan otomatik Angular FormGroup oluşturan directive.
 * Zod validasyonlarını Angular validators'a dönüştürür.
 *
 * EN: Directive that automatically creates Angular FormGroup from FormSchema.
 * Converts Zod validations to Angular validators.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Zod schema'yı Angular validator fonksiyonuna dönüştürür.
 *
 * EN: Converts Zod schema to Angular validator function.
 *
 * @param field - TR: Zignal field / EN: Zignal field
 * @returns TR: Angular validator fonksiyonu / EN: Angular validator function
 */
export declare function zodValidator<T>(field: IField<T>): (control: AbstractControl) => ValidationErrors | null;
/**
 * TR: FormSchema'dan Angular FormGroup oluşturan yardımcı fonksiyon.
 *
 * EN: Helper function to create Angular FormGroup from FormSchema.
 *
 * @param schema - TR: Zignal FormSchema / EN: Zignal FormSchema
 * @param initialValues - TR: Başlangıç değerleri / EN: Initial values
 * @returns TR: Angular FormGroup / EN: Angular FormGroup
 *
 * @example
 * ```typescript
 * const userSchema = new FormSchema<UserForm>([
 *   new StringField('email', 'E-posta', { required: true, email: true }),
 *   new NumberField('age', 'Yaş', { min: 18 })
 * ]);
 *
 * const form = createFormGroup(userSchema, { email: '', age: null });
 * ```
 */
export declare function createFormGroup<T extends Record<string, unknown>>(schema: FormSchema<T>, initialValues?: Partial<T>): FormGroup;
/**
 * TR: FormGroup'u FormSchema ile senkronize tutan directive.
 *
 * EN: Directive that keeps FormGroup synchronized with FormSchema.
 *
 * @example
 * ```html
 * <form [zgForm]="userSchema" (formReady)="onFormReady($event)">
 *   <input formControlName="email" />
 *   <input formControlName="age" type="number" />
 *   <button type="submit">Kaydet</button>
 * </form>
 * ```
 */
export declare class ZgFormDirective<T extends Record<string, unknown>> implements OnInit {
    /**
     * TR: Bağlanacak FormSchema.
   *
   * EN: FormSchema to bind.
   */
    schema: FormSchema<T>;
    /**
     * TR: Başlangıç değerleri.
     *
     * EN: Initial values.
     */
    initialValues?: Partial<T>;
    /**
     * TR: FormGroup hazır olduğunda emit edilir.
     *
     * EN: Emitted when FormGroup is ready.
     */
    formReady: EventEmitter<FormGroup<any>>;
    /**
     * TR: Form submit edildiğinde emit edilir (valid ise).
     *
     * EN: Emitted when form is submitted (if valid).
     */
    formSubmit: EventEmitter<T>;
    /**
     * TR: Oluşturulan FormGroup.
     *
     * EN: Created FormGroup.
     */
    formGroup: FormGroup;
    /**
     * TR: Zignal FormState.
     *
     * EN: Zignal FormState.
     */
    formState: FormState<T>;
    ngOnInit(): void;
    /**
     * TR: Form'u initialize eder.
     *
     * EN: Initializes the form.
     */
    private initializeForm;
    /**
     * TR: Form'u submit eder.
     *
     * EN: Submits the form.
     */
    submit(): void;
    /**
     * TR: Tüm alanları touched olarak işaretler.
     *
     * EN: Marks all fields as touched.
     */
    markAllAsTouched(): void;
    /**
     * TR: Form'u sıfırlar.
     *
     * EN: Resets the form.
     */
    reset(values?: Partial<T>): void;
    /**
     * TR: Belirli bir alanın hata mesajını döner.
     *
     * EN: Returns error message for a specific field.
     */
    getErrorMessage(fieldName: string): string | null;
    /**
     * TR: Form'un valid olup olmadığını döner.
     *
     * EN: Returns whether form is valid.
     */
    get isValid(): boolean;
    /**
     * TR: Form değerlerini döner.
     *
     * EN: Returns form values.
     */
    get values(): T;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgFormDirective<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ZgFormDirective<any>, "[zgForm]", ["zgForm"], { "schema": { "alias": "zgForm"; "required": true; }; "initialValues": { "alias": "initialValues"; "required": false; }; }, { "formReady": "formReady"; "formSubmit": "formSubmit"; }, never, never, true, never>;
}
