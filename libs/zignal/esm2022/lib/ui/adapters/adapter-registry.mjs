import { InjectionToken, inject, Injectable } from '@angular/core';
import { nativeAdapter } from './native-adapter';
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
export const UI_ADAPTER = new InjectionToken('ZIGNAL_UI_ADAPTER', {
    providedIn: 'root',
    factory: () => nativeAdapter
});
/**
 * TR: UI adaptör provider fonksiyonu.
 * EN: UI adapter provider function.
 */
export function provideUIAdapter(adapter) {
    return {
        provide: UI_ADAPTER,
        useValue: adapter
    };
}
/**
 * TR: UI adaptör factory fonksiyonu.
 * EN: UI adapter factory function.
 */
export function provideUIAdapterFactory(factory) {
    return {
        provide: UI_ADAPTER,
        useFactory: factory
    };
}
/**
 * TR: UI adaptör registry servisi.
 * EN: UI adapter registry service.
 */
export class UIAdapterRegistry {
    adapters = new Map();
    currentAdapter;
    constructor() {
        // Register native adapter by default
        this.registerAdapter(nativeAdapter);
        this.currentAdapter = nativeAdapter;
    }
    /**
     * TR: Adaptör kaydet.
     * EN: Register adapter.
     */
    registerAdapter(adapter) {
        this.adapters.set(adapter.name, adapter);
    }
    /**
     * TR: Aktif adaptörü değiştir.
     * EN: Change active adapter.
     */
    useAdapter(library) {
        const adapter = this.adapters.get(library);
        if (adapter) {
            if (adapter.checkDependencies?.() ?? true) {
                this.currentAdapter = adapter;
                adapter.initialize?.();
                return true;
            }
        }
        return false;
    }
    /**
     * TR: Aktif adaptörü döner.
     * EN: Returns active adapter.
     */
    getAdapter() {
        return this.currentAdapter;
    }
    /**
     * TR: Belirli bir adaptörü döner.
     * EN: Returns specific adapter.
     */
    getAdapterByName(library) {
        return this.adapters.get(library);
    }
    /**
     * TR: Kayıtlı tüm adaptörleri döner.
     * EN: Returns all registered adapters.
     */
    getRegisteredAdapters() {
        return Array.from(this.adapters.keys());
    }
    /**
     * TR: Adaptörün kullanılabilir olup olmadığını kontrol eder.
     * EN: Checks if adapter is available.
     */
    isAdapterAvailable(library) {
        const adapter = this.adapters.get(library);
        return adapter ? (adapter.checkDependencies?.() ?? true) : false;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }], ctorParameters: () => [] });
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
export function injectUIAdapter() {
    return inject(UI_ADAPTER);
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWRhcHRlci1yZWdpc3RyeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvYWRhcHRlci1yZWdpc3RyeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsY0FBYyxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUUsTUFBTSxlQUFlLENBQUM7QUFFbkUsT0FBTyxFQUFFLGFBQWEsRUFBRSxNQUFNLGtCQUFrQixDQUFDOztBQUVqRDs7Ozs7OztHQU9HO0FBRUg7Ozs7Ozs7Ozs7Ozs7OztHQWVHO0FBQ0gsTUFBTSxDQUFDLE1BQU0sVUFBVSxHQUFHLElBQUksY0FBYyxDQUFhLG1CQUFtQixFQUFFO0lBQzFFLFVBQVUsRUFBRSxNQUFNO0lBQ2xCLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxhQUFhO0NBQy9CLENBQUMsQ0FBQztBQUVIOzs7R0FHRztBQUNILE1BQU0sVUFBVSxnQkFBZ0IsQ0FBQyxPQUFtQjtJQUNoRCxPQUFPO1FBQ0gsT0FBTyxFQUFFLFVBQVU7UUFDbkIsUUFBUSxFQUFFLE9BQU87S0FDcEIsQ0FBQztBQUNOLENBQUM7QUFFRDs7O0dBR0c7QUFDSCxNQUFNLFVBQVUsdUJBQXVCLENBQUMsT0FBeUI7SUFDN0QsT0FBTztRQUNILE9BQU8sRUFBRSxVQUFVO1FBQ25CLFVBQVUsRUFBRSxPQUFPO0tBQ3RCLENBQUM7QUFDTixDQUFDO0FBRUQ7OztHQUdHO0FBRUgsTUFBTSxPQUFPLGlCQUFpQjtJQUNULFFBQVEsR0FBRyxJQUFJLEdBQUcsRUFBeUIsQ0FBQztJQUNyRCxjQUFjLENBQWE7SUFFbkM7UUFDSSxxQ0FBcUM7UUFDckMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUNwQyxJQUFJLENBQUMsY0FBYyxHQUFHLGFBQWEsQ0FBQztJQUN4QyxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsZUFBZSxDQUFDLE9BQW1CO1FBQy9CLElBQUksQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLE9BQU8sQ0FBQyxJQUFJLEVBQUUsT0FBTyxDQUFDLENBQUM7SUFDN0MsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVUsQ0FBQyxPQUFrQjtRQUN6QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMzQyxJQUFJLE9BQU8sRUFBRSxDQUFDO1lBQ1YsSUFBSSxPQUFPLENBQUMsaUJBQWlCLEVBQUUsRUFBRSxJQUFJLElBQUksRUFBRSxDQUFDO2dCQUN4QyxJQUFJLENBQUMsY0FBYyxHQUFHLE9BQU8sQ0FBQztnQkFDOUIsT0FBTyxDQUFDLFVBQVUsRUFBRSxFQUFFLENBQUM7Z0JBQ3ZCLE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7UUFDTCxDQUFDO1FBQ0QsT0FBTyxLQUFLLENBQUM7SUFDakIsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVU7UUFDTixPQUFPLElBQUksQ0FBQyxjQUFjLENBQUM7SUFDL0IsQ0FBQztJQUVEOzs7T0FHRztJQUNILGdCQUFnQixDQUFDLE9BQWtCO1FBQy9CLE9BQU8sSUFBSSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDdEMsQ0FBQztJQUVEOzs7T0FHRztJQUNILHFCQUFxQjtRQUNqQixPQUFPLEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO0lBQzVDLENBQUM7SUFFRDs7O09BR0c7SUFDSCxrQkFBa0IsQ0FBQyxPQUFrQjtRQUNqQyxNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMzQyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsaUJBQWlCLEVBQUUsRUFBRSxJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUM7SUFDckUsQ0FBQzt3R0FqRVEsaUJBQWlCOzRHQUFqQixpQkFBaUIsY0FESixNQUFNOzs0RkFDbkIsaUJBQWlCO2tCQUQ3QixVQUFVO21CQUFDLEVBQUUsVUFBVSxFQUFFLE1BQU0sRUFBRTs7QUFxRWxDOzs7Ozs7Ozs7Ozs7Ozs7R0FlRztBQUNILE1BQU0sVUFBVSxlQUFlO0lBQzNCLE9BQU8sTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBQzlCLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBJbmplY3Rpb25Ub2tlbiwgaW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQgeyBJVUlBZGFwdGVyLCBVSUxpYnJhcnkgfSBmcm9tICcuL3VpLWFkYXB0ZXIuaW50ZXJmYWNlJztcbmltcG9ydCB7IG5hdGl2ZUFkYXB0ZXIgfSBmcm9tICcuL25hdGl2ZS1hZGFwdGVyJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogVUkgYWRhcHTDtnIgcmVnaXN0cnkgdmUgZGVwZW5kZW5jeSBpbmplY3Rpb24gdG9rZW4nbGFyxLEuXG4gKiBFTjogVUkgYWRhcHRlciByZWdpc3RyeSBhbmQgZGVwZW5kZW5jeSBpbmplY3Rpb24gdG9rZW5zLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBVSSBhZGFwdMO2ciBpbmplY3Rpb24gdG9rZW4uXG4gKiBFTjogVUkgYWRhcHRlciBpbmplY3Rpb24gdG9rZW4uXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIGFwcC5jb25maWcudHNcbiAqIGltcG9ydCB7IHByb3ZpZGVVSUFkYXB0ZXIsIE1hdGVyaWFsVUlBZGFwdGVyIH0gZnJvbSAnQGJpeW9uaWsvemlnbmFsJztcbiAqXG4gKiBleHBvcnQgY29uc3QgYXBwQ29uZmlnID0ge1xuICogICBwcm92aWRlcnM6IFtcbiAqICAgICBwcm92aWRlVUlBZGFwdGVyKG5ldyBNYXRlcmlhbFVJQWRhcHRlcih7IGFwcGVhcmFuY2U6ICdvdXRsaW5lJyB9KSlcbiAqICAgXVxuICogfTtcbiAqIGBgYFxuICovXG5leHBvcnQgY29uc3QgVUlfQURBUFRFUiA9IG5ldyBJbmplY3Rpb25Ub2tlbjxJVUlBZGFwdGVyPignWklHTkFMX1VJX0FEQVBURVInLCB7XG4gICAgcHJvdmlkZWRJbjogJ3Jvb3QnLFxuICAgIGZhY3Rvcnk6ICgpID0+IG5hdGl2ZUFkYXB0ZXJcbn0pO1xuXG4vKipcbiAqIFRSOiBVSSBhZGFwdMO2ciBwcm92aWRlciBmb25rc2l5b251LlxuICogRU46IFVJIGFkYXB0ZXIgcHJvdmlkZXIgZnVuY3Rpb24uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcm92aWRlVUlBZGFwdGVyKGFkYXB0ZXI6IElVSUFkYXB0ZXIpIHtcbiAgICByZXR1cm4ge1xuICAgICAgICBwcm92aWRlOiBVSV9BREFQVEVSLFxuICAgICAgICB1c2VWYWx1ZTogYWRhcHRlclxuICAgIH07XG59XG5cbi8qKlxuICogVFI6IFVJIGFkYXB0w7ZyIGZhY3RvcnkgZm9ua3NpeW9udS5cbiAqIEVOOiBVSSBhZGFwdGVyIGZhY3RvcnkgZnVuY3Rpb24uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBwcm92aWRlVUlBZGFwdGVyRmFjdG9yeShmYWN0b3J5OiAoKSA9PiBJVUlBZGFwdGVyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgICAgcHJvdmlkZTogVUlfQURBUFRFUixcbiAgICAgICAgdXNlRmFjdG9yeTogZmFjdG9yeVxuICAgIH07XG59XG5cbi8qKlxuICogVFI6IFVJIGFkYXB0w7ZyIHJlZ2lzdHJ5IHNlcnZpc2kuXG4gKiBFTjogVUkgYWRhcHRlciByZWdpc3RyeSBzZXJ2aWNlLlxuICovXG5ASW5qZWN0YWJsZSh7IHByb3ZpZGVkSW46ICdyb290JyB9KVxuZXhwb3J0IGNsYXNzIFVJQWRhcHRlclJlZ2lzdHJ5IHtcbiAgICBwcml2YXRlIHJlYWRvbmx5IGFkYXB0ZXJzID0gbmV3IE1hcDxVSUxpYnJhcnksIElVSUFkYXB0ZXI+KCk7XG4gICAgcHJpdmF0ZSBjdXJyZW50QWRhcHRlcjogSVVJQWRhcHRlcjtcblxuICAgIGNvbnN0cnVjdG9yKCkge1xuICAgICAgICAvLyBSZWdpc3RlciBuYXRpdmUgYWRhcHRlciBieSBkZWZhdWx0XG4gICAgICAgIHRoaXMucmVnaXN0ZXJBZGFwdGVyKG5hdGl2ZUFkYXB0ZXIpO1xuICAgICAgICB0aGlzLmN1cnJlbnRBZGFwdGVyID0gbmF0aXZlQWRhcHRlcjtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQWRhcHTDtnIga2F5ZGV0LlxuICAgICAqIEVOOiBSZWdpc3RlciBhZGFwdGVyLlxuICAgICAqL1xuICAgIHJlZ2lzdGVyQWRhcHRlcihhZGFwdGVyOiBJVUlBZGFwdGVyKTogdm9pZCB7XG4gICAgICAgIHRoaXMuYWRhcHRlcnMuc2V0KGFkYXB0ZXIubmFtZSwgYWRhcHRlcik7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEFrdGlmIGFkYXB0w7Zyw7wgZGXEn2nFn3Rpci5cbiAgICAgKiBFTjogQ2hhbmdlIGFjdGl2ZSBhZGFwdGVyLlxuICAgICAqL1xuICAgIHVzZUFkYXB0ZXIobGlicmFyeTogVUlMaWJyYXJ5KTogYm9vbGVhbiB7XG4gICAgICAgIGNvbnN0IGFkYXB0ZXIgPSB0aGlzLmFkYXB0ZXJzLmdldChsaWJyYXJ5KTtcbiAgICAgICAgaWYgKGFkYXB0ZXIpIHtcbiAgICAgICAgICAgIGlmIChhZGFwdGVyLmNoZWNrRGVwZW5kZW5jaWVzPy4oKSA/PyB0cnVlKSB7XG4gICAgICAgICAgICAgICAgdGhpcy5jdXJyZW50QWRhcHRlciA9IGFkYXB0ZXI7XG4gICAgICAgICAgICAgICAgYWRhcHRlci5pbml0aWFsaXplPy4oKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEFrdGlmIGFkYXB0w7Zyw7wgZMO2bmVyLlxuICAgICAqIEVOOiBSZXR1cm5zIGFjdGl2ZSBhZGFwdGVyLlxuICAgICAqL1xuICAgIGdldEFkYXB0ZXIoKTogSVVJQWRhcHRlciB7XG4gICAgICAgIHJldHVybiB0aGlzLmN1cnJlbnRBZGFwdGVyO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBCZWxpcmxpIGJpciBhZGFwdMO2csO8IGTDtm5lci5cbiAgICAgKiBFTjogUmV0dXJucyBzcGVjaWZpYyBhZGFwdGVyLlxuICAgICAqL1xuICAgIGdldEFkYXB0ZXJCeU5hbWUobGlicmFyeTogVUlMaWJyYXJ5KTogSVVJQWRhcHRlciB8IHVuZGVmaW5lZCB7XG4gICAgICAgIHJldHVybiB0aGlzLmFkYXB0ZXJzLmdldChsaWJyYXJ5KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogS2F5xLF0bMSxIHTDvG0gYWRhcHTDtnJsZXJpIGTDtm5lci5cbiAgICAgKiBFTjogUmV0dXJucyBhbGwgcmVnaXN0ZXJlZCBhZGFwdGVycy5cbiAgICAgKi9cbiAgICBnZXRSZWdpc3RlcmVkQWRhcHRlcnMoKTogVUlMaWJyYXJ5W10ge1xuICAgICAgICByZXR1cm4gQXJyYXkuZnJvbSh0aGlzLmFkYXB0ZXJzLmtleXMoKSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEFkYXB0w7Zyw7xuIGt1bGxhbsSxbGFiaWxpciBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cbiAgICAgKiBFTjogQ2hlY2tzIGlmIGFkYXB0ZXIgaXMgYXZhaWxhYmxlLlxuICAgICAqL1xuICAgIGlzQWRhcHRlckF2YWlsYWJsZShsaWJyYXJ5OiBVSUxpYnJhcnkpOiBib29sZWFuIHtcbiAgICAgICAgY29uc3QgYWRhcHRlciA9IHRoaXMuYWRhcHRlcnMuZ2V0KGxpYnJhcnkpO1xuICAgICAgICByZXR1cm4gYWRhcHRlciA/IChhZGFwdGVyLmNoZWNrRGVwZW5kZW5jaWVzPy4oKSA/PyB0cnVlKSA6IGZhbHNlO1xuICAgIH1cbn1cblxuLyoqXG4gKiBUUjogQWt0aWYgVUkgYWRhcHTDtnLDvG7DvCBpbmplY3QgZWRlci5cbiAqIEVOOiBJbmplY3RzIGFjdGl2ZSBVSSBhZGFwdGVyLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBAQ29tcG9uZW50KHsuLi59KVxuICogY2xhc3MgTXlDb21wb25lbnQge1xuICogICBwcml2YXRlIGFkYXB0ZXIgPSBpbmplY3RVSUFkYXB0ZXIoKTtcbiAqXG4gKiAgIGdldENsYXNzZXMoZmllbGQ6IElGaWVsZCwgc3RhdGU6IEZpZWxkVmFsdWUpIHtcbiAqICAgICByZXR1cm4gdGhpcy5hZGFwdGVyLmdldEZpZWxkQ2xhc3Nlcyh7IGZpZWxkLCBzdGF0ZSB9KTtcbiAqICAgfVxuICogfVxuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpbmplY3RVSUFkYXB0ZXIoKTogSVVJQWRhcHRlciB7XG4gICAgcmV0dXJuIGluamVjdChVSV9BREFQVEVSKTtcbn1cbiJdfQ==