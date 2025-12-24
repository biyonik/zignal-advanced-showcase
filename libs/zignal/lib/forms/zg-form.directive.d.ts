import { EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, AbstractControl, ValidationErrors } from '@angular/forms';
import { FormSchema, FormState, FormDataType } from '../core/form-state';
import { IField } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * TR: Zod schema'yı Angular validator fonksiyonuna dönüştürür.
 */
export declare function zodValidator<T>(field: IField<T>): (control: AbstractControl) => ValidationErrors | null;
/**
 * TR: FormSchema'dan Angular FormGroup oluşturur.
 */
export declare function createFormGroup<T extends FormDataType>(schema: FormSchema<T>, initialValues?: Partial<T>): FormGroup;
/**
 * TR: Senkronizasyon modu.
 */
export type SyncMode = 'zignal' | 'angular' | 'bidirectional';
/**
 * TR: FormSchema ile çalışan ve senkronizasyon sağlayan directive.
 *
 * @example
 * ```html
 * <!-- Zignal-first (önerilen) -->
 * <form [zgForm]="schema" [formState]="formState" (zgSubmit)="onSubmit($event)">
 *
 * <!-- Angular Forms ile birlikte -->
 * <form [zgForm]="schema" [formGroup]="myFormGroup" syncMode="bidirectional">
 * ```
 */
export declare class ZgFormDirective<T extends FormDataType> implements OnInit, OnDestroy {
    private readonly destroyRef;
    /**
     * TR: Bağlanacak FormSchema.
     */
    schema: FormSchema<T>;
    /**
     * TR: Zignal FormState (dışarıdan verilebilir veya otomatik oluşturulur).
     */
    formState?: FormState<T>;
    /**
     * TR: Angular FormGroup (opsiyonel - Angular Forms entegrasyonu için).
     */
    formGroup?: FormGroup;
    /**
     * TR: Başlangıç değerleri.
     */
    initialValues?: Partial<T>;
    /**
     * TR: Senkronizasyon modu.
     * - 'zignal': Zignal → Angular (tek yön)
     * - 'angular': Angular → Zignal (tek yön)
     * - 'bidirectional': İki yönlü
     */
    syncMode: SyncMode;
    /**
     * TR: FormState hazır olduğunda emit edilir.
     */
    stateReady: EventEmitter<FormState<T>>;
    /**
     * TR: FormGroup hazır olduğunda emit edilir.
     */
    formReady: EventEmitter<FormGroup<any>>;
    /**
     * TR: Form submit edildiğinde emit edilir (valid ise).
     */
    zgSubmit: EventEmitter<T>;
    private syncEffectCleanup?;
    ngOnInit(): void;
    ngOnDestroy(): void;
    private initializeStates;
    private setupSync;
    /**
     * TR: Form'u submit eder.
     */
    submit(): Promise<void>;
    /**
     * TR: Tüm alanları touched olarak işaretler.
     */
    touchAll(): void;
    /**
     * TR: Form'u sıfırlar.
     */
    reset(values?: Partial<T>): void;
    /**
     * TR: Form'un valid olup olmadığını döner.
     */
    get isValid(): boolean;
    /**
     * TR: Form değerlerini döner.
     */
    get values(): T | null;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgFormDirective<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<ZgFormDirective<any>, "[zgForm]", ["zgForm"], { "schema": { "alias": "zgForm"; "required": true; }; "formState": { "alias": "formState"; "required": false; }; "formGroup": { "alias": "formGroup"; "required": false; }; "initialValues": { "alias": "initialValues"; "required": false; }; "syncMode": { "alias": "syncMode"; "required": false; }; }, { "stateReady": "stateReady"; "formReady": "formReady"; "zgSubmit": "zgSubmit"; }, never, never, true, never>;
}
