import { OnInit, OnDestroy } from '@angular/core';
import { ControlValueAccessor, Validator, AbstractControl, ValidationErrors } from '@angular/forms';
import { IField, FieldValue } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Herhangi bir input elementine Zignal field bağlayan directive.
 * ControlValueAccessor implementasyonu ile Angular Forms entegrasyonu sağlar.
 * Field'ın Zod validasyonunu Angular validator olarak kullanır.
 *
 * EN: Directive that binds a Zignal field to any input element.
 * Provides Angular Forms integration with ControlValueAccessor implementation.
 * Uses the field's Zod validation as an Angular validator.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Zignal field'ını herhangi bir input elementine bağlayan directive.
 *
 * Bu directive şunları sağlar:
 * - Angular Reactive Forms ile tam entegrasyon
 * - Zod validasyonunun Angular validator olarak kullanımı
 * - Field config'den otomatik attribute'lar (placeholder, required, disabled)
 * - Signal-based reaktif state yönetimi
 *
 * EN: Directive that binds a Zignal field to any input element.
 *
 * This directive provides:
 * - Full integration with Angular Reactive Forms
 * - Use of Zod validation as Angular validator
 * - Automatic attributes from field config (placeholder, required, disabled)
 * - Signal-based reactive state management
 *
 * @example
 * ```html
 * <!-- Basit kullanım -->
 * <input zgField [field]="emailField" formControlName="email" />
 *
 * <!-- Tüm özelliklerle -->
 * <input
 *   zgField
 *   [field]="emailField"
 *   formControlName="email"
 *   [showErrors]="true"
 * />
 * ```
 */
export declare class ZgFieldDirective<T = unknown> implements ControlValueAccessor, Validator, OnInit, OnDestroy {
    private el;
    private renderer;
    /**
     * TR: Bağlanacak Zignal field instance'ı.
   *
   * EN: Zignal field instance to bind.
   */
    field: IField<T>;
    /**
     * TR: Field state'i. Opsiyonel - verilmezse otomatik oluşturulur.
     *
     * EN: Field state. Optional - created automatically if not provided.
     */
    fieldState?: FieldValue<T>;
    /**
     * TR: Hata mesajlarını otomatik göster.
     *
     * EN: Automatically show error messages.
     */
    showErrors: boolean;
    private onChange;
    private onTouched;
    private internalState?;
    /**
     * TR: Aktif field state'ini döner.
     *
     * EN: Returns active field state.
     */
    get state(): FieldValue<T>;
    ngOnInit(): void;
    ngOnDestroy(): void;
    /**
     * TR: Angular Forms'tan gelen değeri field state'e yazar.
     *
     * EN: Writes value from Angular Forms to field state.
     */
    writeValue(value: T): void;
    /**
     * TR: Değer değişikliği callback'ini kaydeder.
     *
     * EN: Registers value change callback.
     */
    registerOnChange(fn: (value: T) => void): void;
    /**
     * TR: Touched callback'ini kaydeder.
     *
     * EN: Registers touched callback.
     */
    registerOnTouched(fn: () => void): void;
    /**
     * TR: Disabled durumunu ayarlar.
     *
     * EN: Sets disabled state.
     */
    setDisabledState(isDisabled: boolean): void;
    /**
     * TR: Zod schema'yı Angular validator olarak çalıştırır.
     *
     * EN: Runs Zod schema as Angular validator.
     */
    validate(control: AbstractControl): ValidationErrors | null;
    /**
     * TR: Field config'den HTML attribute'larını uygular.
     *
     * EN: Applies HTML attributes from field config.
     */
    private applyFieldAttributes;
    /**
     * TR: Input event'lerini dinleyerek value sync sağlar.
     *
     * EN: Sets up value sync by listening to input events.
     */
    private setupValueSync;
    /**
     * TR: Input değerini tipine göre parse eder.
     *
     * EN: Parses input value according to its type.
     */
    private parseInputValue;
    /**
     * TR: Element değerini günceller.
     *
     * EN: Updates element value.
     */
    private updateElementValue;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgFieldDirective<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ZgFieldDirective<any>, "[zgField]", never, { "field": { "alias": "field"; "required": true; }; "fieldState": { "alias": "fieldState"; "required": false; }; "showErrors": { "alias": "showErrors"; "required": false; }; }, {}, never, never, true, never>;
}
