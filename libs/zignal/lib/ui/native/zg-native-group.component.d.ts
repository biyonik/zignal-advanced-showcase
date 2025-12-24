import { GroupField, GroupFieldState } from '../../fields/group.field';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: GroupField için Native UI render bileşeni.
 * İç içe (nested) form alanlarını gruplar.
 *
 * EN: Native UI render component for GroupField.
 * Groups nested form fields.
 */
export declare class ZgNativeGroupComponent {
    readonly field: import("@angular/core").InputSignal<GroupField>;
    readonly state: import("@angular/core").InputSignal<GroupFieldState>;
    readonly showErrors: import("@angular/core").InputSignal<boolean>;
    readonly isCollapsed: import("@angular/core").WritableSignal<boolean>;
    constructor();
    readonly groupError: import("@angular/core").Signal<string>;
    toggleCollapse(): void;
    getFieldValue(name: string): unknown;
    setFieldValue(name: string, value: unknown): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgNativeGroupComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgNativeGroupComponent, "zg-native-group", never, { "field": { "alias": "field"; "required": true; "isSignal": true; }; "state": { "alias": "state"; "required": true; "isSignal": true; }; "showErrors": { "alias": "showErrors"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}
