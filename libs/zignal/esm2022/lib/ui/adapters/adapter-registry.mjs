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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYWRhcHRlci1yZWdpc3RyeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvYWRhcHRlci1yZWdpc3RyeS50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsY0FBYyxFQUFFLE1BQU0sRUFBRSxVQUFVLEVBQUUsTUFBTSxlQUFlLENBQUM7QUFFbkUsT0FBTyxFQUFFLGFBQWEsRUFBRSxNQUFNLGtCQUFrQixDQUFDOztBQUVqRDs7Ozs7OztHQU9HO0FBRUg7Ozs7Ozs7Ozs7Ozs7OztHQWVHO0FBQ0gsTUFBTSxDQUFDLE1BQU0sVUFBVSxHQUFHLElBQUksY0FBYyxDQUFhLG1CQUFtQixFQUFFO0lBQzFFLFVBQVUsRUFBRSxNQUFNO0lBQ2xCLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxhQUFhO0NBQy9CLENBQUMsQ0FBQztBQUVIOzs7R0FHRztBQUNILE1BQU0sVUFBVSxnQkFBZ0IsQ0FBQyxPQUFtQjtJQUNoRCxPQUFPO1FBQ0gsT0FBTyxFQUFFLFVBQVU7UUFDbkIsUUFBUSxFQUFFLE9BQU87S0FDcEIsQ0FBQztBQUNOLENBQUM7QUFFRDs7O0dBR0c7QUFDSCxNQUFNLFVBQVUsdUJBQXVCLENBQUMsT0FBeUI7SUFDN0QsT0FBTztRQUNILE9BQU8sRUFBRSxVQUFVO1FBQ25CLFVBQVUsRUFBRSxPQUFPO0tBQ3RCLENBQUM7QUFDTixDQUFDO0FBRUQ7OztHQUdHO0FBRUgsTUFBTSxPQUFPLGlCQUFpQjtJQUNULFFBQVEsR0FBRyxJQUFJLEdBQUcsRUFBeUIsQ0FBQztJQUNyRCxjQUFjLENBQWE7SUFFbkM7UUFDSSxxQ0FBcUM7UUFDckMsSUFBSSxDQUFDLGVBQWUsQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUNwQyxJQUFJLENBQUMsY0FBYyxHQUFHLGFBQWEsQ0FBQztJQUN4QyxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsZUFBZSxDQUFDLE9BQW1CO1FBQy9CLElBQUksQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLE9BQU8sQ0FBQyxJQUFJLEVBQUUsT0FBTyxDQUFDLENBQUM7SUFDN0MsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVUsQ0FBQyxPQUFrQjtRQUN6QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMzQyxJQUFJLE9BQU8sRUFBRSxDQUFDO1lBQ1YsSUFBSSxPQUFPLENBQUMsaUJBQWlCLEVBQUUsRUFBRSxJQUFJLElBQUksRUFBRSxDQUFDO2dCQUN4QyxJQUFJLENBQUMsY0FBYyxHQUFHLE9BQU8sQ0FBQztnQkFDOUIsT0FBTyxDQUFDLFVBQVUsRUFBRSxFQUFFLENBQUM7Z0JBQ3ZCLE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7UUFDTCxDQUFDO1FBQ0QsT0FBTyxLQUFLLENBQUM7SUFDakIsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVU7UUFDTixPQUFPLElBQUksQ0FBQyxjQUFjLENBQUM7SUFDL0IsQ0FBQztJQUVEOzs7T0FHRztJQUNILGdCQUFnQixDQUFDLE9BQWtCO1FBQy9CLE9BQU8sSUFBSSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsT0FBTyxDQUFDLENBQUM7SUFDdEMsQ0FBQztJQUVEOzs7T0FHRztJQUNILHFCQUFxQjtRQUNqQixPQUFPLEtBQUssQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFFBQVEsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO0lBQzVDLENBQUM7SUFFRDs7O09BR0c7SUFDSCxrQkFBa0IsQ0FBQyxPQUFrQjtRQUNqQyxNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUMzQyxPQUFPLE9BQU8sQ0FBQyxDQUFDLENBQUMsQ0FBQyxPQUFPLENBQUMsaUJBQWlCLEVBQUUsRUFBRSxJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUM7SUFDckUsQ0FBQzt3R0FqRVEsaUJBQWlCOzRHQUFqQixpQkFBaUIsY0FESixNQUFNOzs0RkFDbkIsaUJBQWlCO2tCQUQ3QixVQUFVO21CQUFDLEVBQUUsVUFBVSxFQUFFLE1BQU0sRUFBRTs7QUFxRWxDOzs7Ozs7Ozs7Ozs7Ozs7R0FlRztBQUNILE1BQU0sVUFBVSxlQUFlO0lBQzNCLE9BQU8sTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDO0FBQzlCLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBJbmplY3Rpb25Ub2tlbiwgaW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7IElVSUFkYXB0ZXIsIFVJTGlicmFyeSB9IGZyb20gJy4vdWktYWRhcHRlci5pbnRlcmZhY2UnO1xyXG5pbXBvcnQgeyBuYXRpdmVBZGFwdGVyIH0gZnJvbSAnLi9uYXRpdmUtYWRhcHRlcic7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogVUkgYWRhcHTDtnIgcmVnaXN0cnkgdmUgZGVwZW5kZW5jeSBpbmplY3Rpb24gdG9rZW4nbGFyxLEuXHJcbiAqIEVOOiBVSSBhZGFwdGVyIHJlZ2lzdHJ5IGFuZCBkZXBlbmRlbmN5IGluamVjdGlvbiB0b2tlbnMuXHJcbiAqXHJcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxyXG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiBUUjogVUkgYWRhcHTDtnIgaW5qZWN0aW9uIHRva2VuLlxyXG4gKiBFTjogVUkgYWRhcHRlciBpbmplY3Rpb24gdG9rZW4uXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gYXBwLmNvbmZpZy50c1xyXG4gKiBpbXBvcnQgeyBwcm92aWRlVUlBZGFwdGVyLCBNYXRlcmlhbFVJQWRhcHRlciB9IGZyb20gJ0BiaXlvbmlrL3ppZ25hbCc7XHJcbiAqXHJcbiAqIGV4cG9ydCBjb25zdCBhcHBDb25maWcgPSB7XHJcbiAqICAgcHJvdmlkZXJzOiBbXHJcbiAqICAgICBwcm92aWRlVUlBZGFwdGVyKG5ldyBNYXRlcmlhbFVJQWRhcHRlcih7IGFwcGVhcmFuY2U6ICdvdXRsaW5lJyB9KSlcclxuICogICBdXHJcbiAqIH07XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNvbnN0IFVJX0FEQVBURVIgPSBuZXcgSW5qZWN0aW9uVG9rZW48SVVJQWRhcHRlcj4oJ1pJR05BTF9VSV9BREFQVEVSJywge1xyXG4gICAgcHJvdmlkZWRJbjogJ3Jvb3QnLFxyXG4gICAgZmFjdG9yeTogKCkgPT4gbmF0aXZlQWRhcHRlclxyXG59KTtcclxuXHJcbi8qKlxyXG4gKiBUUjogVUkgYWRhcHTDtnIgcHJvdmlkZXIgZm9ua3NpeW9udS5cclxuICogRU46IFVJIGFkYXB0ZXIgcHJvdmlkZXIgZnVuY3Rpb24uXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gcHJvdmlkZVVJQWRhcHRlcihhZGFwdGVyOiBJVUlBZGFwdGVyKSB7XHJcbiAgICByZXR1cm4ge1xyXG4gICAgICAgIHByb3ZpZGU6IFVJX0FEQVBURVIsXHJcbiAgICAgICAgdXNlVmFsdWU6IGFkYXB0ZXJcclxuICAgIH07XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogVUkgYWRhcHTDtnIgZmFjdG9yeSBmb25rc2l5b251LlxyXG4gKiBFTjogVUkgYWRhcHRlciBmYWN0b3J5IGZ1bmN0aW9uLlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHByb3ZpZGVVSUFkYXB0ZXJGYWN0b3J5KGZhY3Rvcnk6ICgpID0+IElVSUFkYXB0ZXIpIHtcclxuICAgIHJldHVybiB7XHJcbiAgICAgICAgcHJvdmlkZTogVUlfQURBUFRFUixcclxuICAgICAgICB1c2VGYWN0b3J5OiBmYWN0b3J5XHJcbiAgICB9O1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFVJIGFkYXB0w7ZyIHJlZ2lzdHJ5IHNlcnZpc2kuXHJcbiAqIEVOOiBVSSBhZGFwdGVyIHJlZ2lzdHJ5IHNlcnZpY2UuXHJcbiAqL1xyXG5ASW5qZWN0YWJsZSh7IHByb3ZpZGVkSW46ICdyb290JyB9KVxyXG5leHBvcnQgY2xhc3MgVUlBZGFwdGVyUmVnaXN0cnkge1xyXG4gICAgcHJpdmF0ZSByZWFkb25seSBhZGFwdGVycyA9IG5ldyBNYXA8VUlMaWJyYXJ5LCBJVUlBZGFwdGVyPigpO1xyXG4gICAgcHJpdmF0ZSBjdXJyZW50QWRhcHRlcjogSVVJQWRhcHRlcjtcclxuXHJcbiAgICBjb25zdHJ1Y3RvcigpIHtcclxuICAgICAgICAvLyBSZWdpc3RlciBuYXRpdmUgYWRhcHRlciBieSBkZWZhdWx0XHJcbiAgICAgICAgdGhpcy5yZWdpc3RlckFkYXB0ZXIobmF0aXZlQWRhcHRlcik7XHJcbiAgICAgICAgdGhpcy5jdXJyZW50QWRhcHRlciA9IG5hdGl2ZUFkYXB0ZXI7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQWRhcHTDtnIga2F5ZGV0LlxyXG4gICAgICogRU46IFJlZ2lzdGVyIGFkYXB0ZXIuXHJcbiAgICAgKi9cclxuICAgIHJlZ2lzdGVyQWRhcHRlcihhZGFwdGVyOiBJVUlBZGFwdGVyKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5hZGFwdGVycy5zZXQoYWRhcHRlci5uYW1lLCBhZGFwdGVyKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBa3RpZiBhZGFwdMO2csO8IGRlxJ9pxZ90aXIuXHJcbiAgICAgKiBFTjogQ2hhbmdlIGFjdGl2ZSBhZGFwdGVyLlxyXG4gICAgICovXHJcbiAgICB1c2VBZGFwdGVyKGxpYnJhcnk6IFVJTGlicmFyeSk6IGJvb2xlYW4ge1xyXG4gICAgICAgIGNvbnN0IGFkYXB0ZXIgPSB0aGlzLmFkYXB0ZXJzLmdldChsaWJyYXJ5KTtcclxuICAgICAgICBpZiAoYWRhcHRlcikge1xyXG4gICAgICAgICAgICBpZiAoYWRhcHRlci5jaGVja0RlcGVuZGVuY2llcz8uKCkgPz8gdHJ1ZSkge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5jdXJyZW50QWRhcHRlciA9IGFkYXB0ZXI7XHJcbiAgICAgICAgICAgICAgICBhZGFwdGVyLmluaXRpYWxpemU/LigpO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRydWU7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFrdGlmIGFkYXB0w7Zyw7wgZMO2bmVyLlxyXG4gICAgICogRU46IFJldHVybnMgYWN0aXZlIGFkYXB0ZXIuXHJcbiAgICAgKi9cclxuICAgIGdldEFkYXB0ZXIoKTogSVVJQWRhcHRlciB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuY3VycmVudEFkYXB0ZXI7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYWRhcHTDtnLDvCBkw7ZuZXIuXHJcbiAgICAgKiBFTjogUmV0dXJucyBzcGVjaWZpYyBhZGFwdGVyLlxyXG4gICAgICovXHJcbiAgICBnZXRBZGFwdGVyQnlOYW1lKGxpYnJhcnk6IFVJTGlicmFyeSk6IElVSUFkYXB0ZXIgfCB1bmRlZmluZWQge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmFkYXB0ZXJzLmdldChsaWJyYXJ5KTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXnEsXRsxLEgdMO8bSBhZGFwdMO2cmxlcmkgZMO2bmVyLlxyXG4gICAgICogRU46IFJldHVybnMgYWxsIHJlZ2lzdGVyZWQgYWRhcHRlcnMuXHJcbiAgICAgKi9cclxuICAgIGdldFJlZ2lzdGVyZWRBZGFwdGVycygpOiBVSUxpYnJhcnlbXSB7XHJcbiAgICAgICAgcmV0dXJuIEFycmF5LmZyb20odGhpcy5hZGFwdGVycy5rZXlzKCkpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFkYXB0w7Zyw7xuIGt1bGxhbsSxbGFiaWxpciBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cclxuICAgICAqIEVOOiBDaGVja3MgaWYgYWRhcHRlciBpcyBhdmFpbGFibGUuXHJcbiAgICAgKi9cclxuICAgIGlzQWRhcHRlckF2YWlsYWJsZShsaWJyYXJ5OiBVSUxpYnJhcnkpOiBib29sZWFuIHtcclxuICAgICAgICBjb25zdCBhZGFwdGVyID0gdGhpcy5hZGFwdGVycy5nZXQobGlicmFyeSk7XHJcbiAgICAgICAgcmV0dXJuIGFkYXB0ZXIgPyAoYWRhcHRlci5jaGVja0RlcGVuZGVuY2llcz8uKCkgPz8gdHJ1ZSkgOiBmYWxzZTtcclxuICAgIH1cclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBBa3RpZiBVSSBhZGFwdMO2csO8bsO8IGluamVjdCBlZGVyLlxyXG4gKiBFTjogSW5qZWN0cyBhY3RpdmUgVUkgYWRhcHRlci5cclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiBAQ29tcG9uZW50KHsuLi59KVxyXG4gKiBjbGFzcyBNeUNvbXBvbmVudCB7XHJcbiAqICAgcHJpdmF0ZSBhZGFwdGVyID0gaW5qZWN0VUlBZGFwdGVyKCk7XHJcbiAqXHJcbiAqICAgZ2V0Q2xhc3NlcyhmaWVsZDogSUZpZWxkLCBzdGF0ZTogRmllbGRWYWx1ZSkge1xyXG4gKiAgICAgcmV0dXJuIHRoaXMuYWRhcHRlci5nZXRGaWVsZENsYXNzZXMoeyBmaWVsZCwgc3RhdGUgfSk7XHJcbiAqICAgfVxyXG4gKiB9XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGluamVjdFVJQWRhcHRlcigpOiBJVUlBZGFwdGVyIHtcclxuICAgIHJldHVybiBpbmplY3QoVUlfQURBUFRFUik7XHJcbn1cclxuIl19