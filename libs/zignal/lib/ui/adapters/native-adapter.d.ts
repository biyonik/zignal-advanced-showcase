import { BaseUIAdapter } from './base-adapter';
import { UIAdapterConfig, UILibrary } from './ui-adapter.interface';
/**
 * @fileoverview
 * TR: Native HTML için UI adaptörü.
 * Herhangi bir UI kütüphanesi gerektirmez.
 *
 * EN: UI adapter for native HTML.
 * Does not require any UI library.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Native HTML adaptörü.
 * EN: Native HTML adapter.
 */
export declare class NativeUIAdapter extends BaseUIAdapter {
    readonly name: UILibrary;
    constructor(config?: Partial<UIAdapterConfig>);
    /**
     * TR: Native adaptör her zaman kullanılabilir.
     * EN: Native adapter is always available.
     */
    checkDependencies(): boolean;
}
/**
 * TR: Varsayılan native adaptör instance'ı.
 * EN: Default native adapter instance.
 */
export declare const nativeAdapter: NativeUIAdapter;
