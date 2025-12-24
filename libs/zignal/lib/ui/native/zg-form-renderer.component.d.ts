import { FormSchema, FormState, FormDataType } from '../../core/form-state';
import { IField } from '../../core/interfaces';
import { GroupField } from '../../fields/group.field';
import { ArrayField } from '../../fields/array.field';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Form şemasına göre tüm alanları otomatik render eden bileşen.
 * Adapter sistemini kullanarak farklı UI kütüphaneleri destekler.
 *
 * EN: Component that automatically renders all fields based on form schema.
 * Supports different UI libraries using the adapter system.
 */
export interface FormRendererConfig {
    layout?: 'vertical' | 'horizontal' | 'grid';
    columns?: number;
    showSubmitButton?: boolean;
    showResetButton?: boolean;
    submitText?: string;
    resetText?: string;
    submitDisabledWhenInvalid?: boolean;
}
export declare class ZgFormRendererComponent<T extends FormDataType> {
    readonly schema: import("@angular/core").InputSignal<FormSchema<T>>;
    readonly formState: import("@angular/core").InputSignal<FormState<T>>;
    readonly config: import("@angular/core").InputSignal<FormRendererConfig>;
    readonly submitted: import("@angular/core").OutputEmitterRef<T>;
    readonly resetted: import("@angular/core").OutputEmitterRef<void>;
    readonly fields: import("@angular/core").Signal<IField<unknown>[]>;
    isGroupField(field: IField<unknown>): boolean;
    isArrayField(field: IField<unknown>): boolean;
    asGroupField(field: IField<unknown>): GroupField;
    asArrayField(field: IField<unknown>): ArrayField;
    getFieldValue(name: string): unknown;
    setFieldValue(name: string, value: unknown): void;
    getGroupState(field: IField<unknown>): any;
    getArrayState(field: IField<unknown>): any;
    handleSubmit(event: Event): Promise<void>;
    handleReset(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgFormRendererComponent<any>, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgFormRendererComponent<any>, "zg-form-renderer", never, { "schema": { "alias": "schema"; "required": true; "isSignal": true; }; "formState": { "alias": "formState"; "required": true; "isSignal": true; }; "config": { "alias": "config"; "required": false; "isSignal": true; }; }, { "submitted": "submitted"; "resetted": "resetted"; }, never, never, true, never>;
}
