import { AbstractControl } from '@angular/forms';
import { IField } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Field hatalarını gösteren bileşen.
 * Hem Angular Forms hem de Zignal FieldValue ile çalışır.
 *
 * EN: Component that displays field errors.
 * Works with both Angular Forms and Zignal FieldValue.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Field hatalarını gösteren bileşen.
 *
 * EN: Component that displays field errors.
 *
 * @example
 * ```html
 * <!-- Angular Forms ile -->
 * <input formControlName="email" />
 * <zg-errors [control]="form.get('email')" />
 *
 * <!-- Field ile -->
 * <input [zgField]="emailField" />
 * <zg-errors [field]="emailField" [state]="emailState" />
 * ```
 */
export declare class ZgErrorsComponent {
    /**
     * TR: Angular Form control.
     *
     * EN: Angular Form control.
     */
    control?: AbstractControl | null;
    /**
     * TR: Zignal field.
     *
     * EN: Zignal field.
     */
    field?: IField<unknown>;
    /**
     * TR: Hata mesajını hesaplar.
     *
     * EN: Calculates error message.
     */
    get errorMessage(): string | null;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgErrorsComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgErrorsComponent, "zg-errors", never, { "control": { "alias": "control"; "required": false; }; "field": { "alias": "field"; "required": false; }; }, {}, never, never, true, never>;
}
