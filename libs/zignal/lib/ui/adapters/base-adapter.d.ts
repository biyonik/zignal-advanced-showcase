import { Type } from '@angular/core';
import { IUIAdapter, UIAdapterConfig, FieldRenderContext, FieldComponentMap, UILibrary } from './ui-adapter.interface';
/**
 * @fileoverview
 * TR: Tüm UI adaptörleri için temel soyut sınıf.
 * EN: Base abstract class for all UI adapters.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: UI adaptörlerinin temel sınıfı.
 * EN: Base class for UI adapters.
 */
export declare abstract class BaseUIAdapter implements IUIAdapter {
    readonly config: UIAdapterConfig;
    abstract readonly name: UILibrary;
    protected componentMap: Partial<FieldComponentMap>;
    protected constructor(config: UIAdapterConfig);
    /**
     * TR: Field tipi için component döner.
     * EN: Returns component for field type.
     */
    getComponent(fieldType: string): Type<any> | null;
    /**
     * TR: Field için CSS class'larını döner.
     * EN: Returns CSS classes for field.
     */
    getFieldClasses(context: FieldRenderContext): string[];
    /**
     * TR: Wrapper için CSS class'larını döner.
     * EN: Returns CSS classes for wrapper.
     */
    getWrapperClasses(context: FieldRenderContext): string[];
    /**
     * TR: Hata için CSS class'larını döner.
     * EN: Returns CSS classes for error.
     */
    getErrorClasses(_context: FieldRenderContext): string[];
    /**
     * TR: Label için CSS class'larını döner.
     * EN: Returns CSS classes for label.
     */
    getLabelClasses(context: FieldRenderContext): string[];
    /**
     * TR: Field tipinin adını döner.
     * EN: Returns field type name.
     */
    protected getFieldTypeName(field: any): string;
    /**
     * TR: Adaptör'ü initialize eder.
     * EN: Initializes the adapter.
     */
    initialize(): void;
    /**
     * TR: Bağımlılıkları kontrol eder.
     * EN: Checks dependencies.
     */
    checkDependencies(): boolean;
}
