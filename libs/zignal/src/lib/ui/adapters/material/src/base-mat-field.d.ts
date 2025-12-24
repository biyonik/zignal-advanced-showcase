import { FieldRenderContext, MaterialAdapterConfig, MaterialUIAdapter } from '@biyonik/zignal';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Material UI adaptörü için temel soyut sınıf.
 * EN: Base abstract class for Material UI adapter.
 */
export declare abstract class BaseMatField<T> {
    context: import("@angular/core").InputSignal<FieldRenderContext<T>>;
    get field(): import("@biyonik/zignal").IField<T>;
    get state(): import("@biyonik/zignal").FieldValue<T>;
    get adapter(): MaterialUIAdapter;
    get matConfig(): MaterialAdapterConfig;
    readonly error: import("@angular/core").Signal<string>;
    /**
     * TR: Alan odağını kaybettiğinde (blur) 'touched' durumunu günceller.
     * Bu sayede validasyon hataları görünür hale gelir.
     */
    onBlur(): void;
    onChange(value: T): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<BaseMatField<any>, never>;
    static ɵdir: i0.ɵɵDirectiveDeclaration<BaseMatField<any>, never, never, { "context": { "alias": "context"; "required": true; "isSignal": true; }; }, {}, never, never, false, never>;
}
