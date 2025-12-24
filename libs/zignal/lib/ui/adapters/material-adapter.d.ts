import { Type } from '@angular/core';
import { BaseUIAdapter } from './base-adapter';
import { UIAdapterConfig, UILibrary, FieldRenderContext } from './ui-adapter.interface';
/**
 * @fileoverview
 * TR: Angular Material için UI adaptörü.
 * @angular/material kurulumu gerektirir.
 *
 * EN: UI adapter for Angular Material.
 * Requires @angular/material installation.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Angular Material tema renkleri.
 * EN: Angular Material theme colors.
 */
export type MaterialColor = 'primary' | 'accent' | 'warn';
/**
 * TR: Material input appearance.
 * EN: Material input appearance.
 */
export type MaterialAppearance = 'fill' | 'outline';
/**
 * TR: Material adaptör yapılandırması.
 * EN: Material adapter configuration.
 */
export interface MaterialAdapterConfig extends UIAdapterConfig {
    appearance?: MaterialAppearance;
    color?: MaterialColor;
    floatLabel?: 'always' | 'auto' | 'never';
    subscriptSizing?: 'fixed' | 'dynamic';
}
/**
 * TR: Angular Material adaptörü.
 * EN: Angular Material adapter.
 *
 * @example
 * ```typescript
 * // Material adaptör oluştur
 * const materialAdapter = new MaterialUIAdapter({
 *   appearance: 'outline',
 *   color: 'primary',
 *   floatLabel: 'auto'
 * });
 *
 * // Provider olarak kullan
 * providers: [
 *   { provide: UI_ADAPTER, useValue: materialAdapter }
 * ]
 * ```
 */
export declare class MaterialUIAdapter extends BaseUIAdapter {
    readonly name: UILibrary;
    constructor(config?: Partial<MaterialAdapterConfig>);
    /**
     * TR: Material için field class'ları.
     * EN: Field classes for Material.
     */
    getFieldClasses(context: FieldRenderContext): string[];
    /**
     * TR: Material bağımlılıklarını kontrol eder.
     * EN: Checks Material dependencies.
     */
    checkDependencies(): boolean;
    /**
     * TR: Material-specific wrapper classes.
     * EN: Material-specific wrapper classes.
     */
    getWrapperClasses(context: FieldRenderContext): string[];
}
/**
 * TR: Material adaptör placeholder component.
 * Gerçek Material component'ler lazy-loaded olacak.
 * EN: Material adapter placeholder component.
 * Real Material components will be lazy-loaded.
 */
export interface MaterialFieldComponents {
    matInput: Type<any>;
    matSelect: Type<any>;
    matCheckbox: Type<any>;
    matDatepicker: Type<any>;
    matSlideToggle: Type<any>;
    matChips: Type<any>;
}
/**
 * TR: Material component'leri register eder.
 * EN: Registers Material components.
 *
 * @example
 * ```typescript
 * import { MatInputModule } from '@angular/material/input';
 * import { MatSelectModule } from '@angular/material/select';
 *
 * registerMaterialComponents({
 *   matInput: MatInputComponent,
 *   matSelect: MatSelectComponent,
 *   // ...
 * });
 * ```
 */
export declare function registerMaterialComponents(adapter: MaterialUIAdapter, components: Partial<MaterialFieldComponents>): void;
