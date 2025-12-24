import { InjectionToken } from '@angular/core';
import { IUIAdapter, UILibrary } from './ui-adapter.interface';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: UI adaptör registry ve dependency injection token'ları.
 * EN: UI adapter registry and dependency injection tokens.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: UI adaptör injection token.
 * EN: UI adapter injection token.
 *
 * @example
 * ```typescript
 * // app.config.ts
 * import { provideUIAdapter, MaterialUIAdapter } from '@biyonik/zignal';
 *
 * export const appConfig = {
 *   providers: [
 *     provideUIAdapter(new MaterialUIAdapter({ appearance: 'outline' }))
 *   ]
 * };
 * ```
 */
export declare const UI_ADAPTER: InjectionToken<IUIAdapter>;
/**
 * TR: UI adaptör provider fonksiyonu.
 * EN: UI adapter provider function.
 */
export declare function provideUIAdapter(adapter: IUIAdapter): {
    provide: InjectionToken<IUIAdapter>;
    useValue: IUIAdapter;
};
/**
 * TR: UI adaptör factory fonksiyonu.
 * EN: UI adapter factory function.
 */
export declare function provideUIAdapterFactory(factory: () => IUIAdapter): {
    provide: InjectionToken<IUIAdapter>;
    useFactory: () => IUIAdapter;
};
/**
 * TR: UI adaptör registry servisi.
 * EN: UI adapter registry service.
 */
export declare class UIAdapterRegistry {
    private readonly adapters;
    private currentAdapter;
    constructor();
    /**
     * TR: Adaptör kaydet.
     * EN: Register adapter.
     */
    registerAdapter(adapter: IUIAdapter): void;
    /**
     * TR: Aktif adaptörü değiştir.
     * EN: Change active adapter.
     */
    useAdapter(library: UILibrary): boolean;
    /**
     * TR: Aktif adaptörü döner.
     * EN: Returns active adapter.
     */
    getAdapter(): IUIAdapter;
    /**
     * TR: Belirli bir adaptörü döner.
     * EN: Returns specific adapter.
     */
    getAdapterByName(library: UILibrary): IUIAdapter | undefined;
    /**
     * TR: Kayıtlı tüm adaptörleri döner.
     * EN: Returns all registered adapters.
     */
    getRegisteredAdapters(): UILibrary[];
    /**
     * TR: Adaptörün kullanılabilir olup olmadığını kontrol eder.
     * EN: Checks if adapter is available.
     */
    isAdapterAvailable(library: UILibrary): boolean;
    static ɵfac: i0.ɵɵFactoryDeclaration<UIAdapterRegistry, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<UIAdapterRegistry>;
}
/**
 * TR: Aktif UI adaptörünü inject eder.
 * EN: Injects active UI adapter.
 *
 * @example
 * ```typescript
 * @Component({...})
 * class MyComponent {
 *   private adapter = injectUIAdapter();
 *
 *   getClasses(field: IField, state: FieldValue) {
 *     return this.adapter.getFieldClasses({ field, state });
 *   }
 * }
 * ```
 */
export declare function injectUIAdapter(): IUIAdapter;
