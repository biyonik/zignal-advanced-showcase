import { BaseMatField } from '../base-mat-field';
import { SelectOption } from '@biyonik/zignal';
import * as i0 from "@angular/core";
export declare class ZgMatSelectComponent extends BaseMatField<any> {
    /**
     * TR: Alan yapılandırmasından seçenekleri (options) güvenli şekilde çeker.
     */
    readonly options: import("@angular/core").Signal<SelectOption<any>[]>;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgMatSelectComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgMatSelectComponent, "zg-mat-select", never, {}, {}, never, never, true, never>;
}
