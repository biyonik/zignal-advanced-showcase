import { ArrayField, ArrayFieldState, ArrayItemState } from '../../fields/array.field';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: ArrayField için Native UI render bileşeni.
 * Tekrarlayan (repeater) form satırlarını yönetir.
 *
 * EN: Native UI render component for ArrayField.
 * Manages repeating form rows.
 */
export declare class ZgNativeArrayComponent {
    readonly field: import("@angular/core").InputSignal<ArrayField>;
    readonly state: import("@angular/core").InputSignal<ArrayFieldState>;
    addItem(): void;
    removeItem(id: string): void;
    onDrop(event: CdkDragDrop<ArrayItemState[]>): void;
    getItemFieldValue(item: ArrayItemState, fieldName: string): unknown;
    setItemFieldValue(item: ArrayItemState, fieldName: string, value: unknown): void;
    getItemErrors(item: ArrayItemState): {
        field: string;
        message: string;
    }[];
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgNativeArrayComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgNativeArrayComponent, "zg-native-array", never, { "field": { "alias": "field"; "required": true; "isSignal": true; }; "state": { "alias": "state"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
