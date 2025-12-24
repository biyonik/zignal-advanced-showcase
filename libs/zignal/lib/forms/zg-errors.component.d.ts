import { AbstractControl } from '@angular/forms';
import { FieldValue } from '../core/interfaces';
import * as i0 from "@angular/core";
/**
 * TR: Field hatalarını gösteren bileşen.
 * Hem Angular Forms hem de Zignal FieldValue ile çalışır.
 */
export declare class ZgErrorsComponent {
    /**
     * TR: Zignal FieldValue state (Öncelikli)
     */
    readonly state: import("@angular/core").InputSignal<FieldValue<unknown>>;
    /**
     * TR: Angular Form control (Alternatif)
     */
    readonly control: import("@angular/core").InputSignal<AbstractControl<any, any>>;
    /**
     * TR: Hata gösterilsin mi?
     */
    readonly shouldShow: import("@angular/core").Signal<boolean>;
    /**
     * TR: Hata metni
     */
    readonly errorText: import("@angular/core").Signal<string>;
    private extractAngularError;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgErrorsComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgErrorsComponent, "zg-errors", never, { "state": { "alias": "state"; "required": false; "isSignal": true; }; "control": { "alias": "control"; "required": false; "isSignal": true; }; }, {}, never, never, true, never>;
}
