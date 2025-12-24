import { OnInit, OnDestroy } from '@angular/core';
import { ControlValueAccessor, Validator, AbstractControl, ValidationErrors } from '@angular/forms';
import { IField, FieldValue } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * TR: Herhangi bir input elementine Zignal field bağlayan directive.
 * Signal-first yaklaşım ile Angular Forms entegrasyonu.
 */
export declare class ZgFieldDirective<T = unknown> implements ControlValueAccessor, Validator, OnInit, OnDestroy {
    private readonly el;
    private readonly renderer;
    private readonly destroyRef;
    /**
     * TR: Bağlanacak Zignal field.
     */
    readonly field: import("@angular/core").InputSignal<IField<T>>;
    /**
     * TR: Field state'i. Opsiyonel - verilmezse otomatik oluşturulur.
     */
    readonly fieldState: import("@angular/core").InputSignal<FieldValue<T>>;
    private onChange;
    private onTouched;
    private internalState?;
    private effectRef?;
    /**
     * TR: Aktif field state'ini döner.
     */
    get state(): FieldValue<T>;
    ngOnInit(): void;
    ngOnDestroy(): void;
    writeValue(value: T): void;
    registerOnChange(fn: (value: T) => void): void;
    registerOnTouched(fn: () => void): void;
    setDisabledState(isDisabled: boolean): void;
    validate(control: AbstractControl): ValidationErrors | null;
    private applyFieldAttributes;
    private setupValueSync;
    private parseInputValue;
    private updateElementValue;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgFieldDirective<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ZgFieldDirective<any>, "[zgField]", never, { "field": { "alias": "zgField"; "required": true; "isSignal": true; }; "fieldState": { "alias": "fieldState"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}
