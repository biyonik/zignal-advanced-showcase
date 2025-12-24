import { Type } from '@angular/core';
import { BaseUIAdapter } from './base-adapter';
import { UIAdapterConfig, UILibrary, FieldRenderContext } from './ui-adapter.interface';
/**
 * @fileoverview
 * TR: PrimeNG için UI adaptörü.
 * primeng kurulumu gerektirir.
 *
 * EN: UI adapter for PrimeNG.
 * Requires primeng installation.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: PrimeNG adaptör yapılandırması.
 * EN: PrimeNG adapter configuration.
 */
export interface PrimeNGAdapterConfig extends UIAdapterConfig {
    /**
     * TR: PrimeNG float label kullanılsın mı?
     * EN: Use PrimeNG float label?
     */
    floatLabel?: boolean;
    /**
     * TR: Input boyutu.
     * EN: Input size.
     */
    size?: 'small' | 'large';
    /**
     * TR: Filled style kullanılsın mı?
     * EN: Use filled style?
     */
    filled?: boolean;
}
/**
 * TR: PrimeNG adaptörü.
 * EN: PrimeNG adapter.
 *
 * @example
 * ```typescript
 * const primeAdapter = new PrimeNGUIAdapter({
 *   floatLabel: true,
 *   size: 'large'
 * });
 * ```
 */
export declare class PrimeNGUIAdapter extends BaseUIAdapter {
    readonly name: UILibrary;
    constructor(config?: Partial<PrimeNGAdapterConfig>);
    /**
     * TR: PrimeNG için field class'ları.
     * EN: Field classes for PrimeNG.
     */
    getFieldClasses(context: FieldRenderContext): string[];
    /**
     * TR: PrimeNG wrapper class'ları.
     * EN: PrimeNG wrapper classes.
     */
    getWrapperClasses(context: FieldRenderContext): string[];
    /**
     * TR: PrimeNG bağımlılıklarını kontrol eder.
     * EN: Checks PrimeNG dependencies.
     */
    checkDependencies(): boolean;
}
/**
 * TR: PrimeNG component'leri.
 * EN: PrimeNG components.
 */
export interface PrimeNGFieldComponents {
    inputText: Type<any>;
    inputNumber: Type<any>;
    inputTextarea: Type<any>;
    dropdown: Type<any>;
    multiSelect: Type<any>;
    checkbox: Type<any>;
    calendar: Type<any>;
    password: Type<any>;
    colorPicker: Type<any>;
    fileUpload: Type<any>;
}
/**
 * TR: PrimeNG component'leri register eder.
 * EN: Registers PrimeNG components.
 */
export declare function registerPrimeNGComponents(adapter: PrimeNGUIAdapter, components: Partial<PrimeNGFieldComponents>): void;
