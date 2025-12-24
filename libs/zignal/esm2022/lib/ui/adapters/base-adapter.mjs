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
export class BaseUIAdapter {
    config;
    componentMap = {};
    constructor(config) {
        this.config = config;
        // Merge custom components
        if (config.customComponents) {
            this.componentMap = {
                ...this.componentMap,
                ...config.customComponents
            };
        }
    }
    /**
     * TR: Field tipi için component döner.
     * EN: Returns component for field type.
     */
    getComponent(fieldType) {
        return this.componentMap[fieldType] ?? null;
    }
    /**
     * TR: Field için CSS class'larını döner.
     * EN: Returns CSS classes for field.
     */
    getFieldClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-field`,
            `${prefix}-field--${this.getFieldTypeName(context.field)}`
        ];
        if (context.state.error()) {
            classes.push(`${prefix}-field--error`);
        }
        if (context.state.valid()) {
            classes.push(`${prefix}-field--valid`);
        }
        if (context.disabled) {
            classes.push(`${prefix}-field--disabled`);
        }
        if (context.readonly) {
            classes.push(`${prefix}-field--readonly`);
        }
        if (context.cssClass) {
            classes.push(context.cssClass);
        }
        return classes;
    }
    /**
     * TR: Wrapper için CSS class'larını döner.
     * EN: Returns CSS classes for wrapper.
     */
    getWrapperClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-field-wrapper`,
            `${prefix}-label-${this.config.labelPosition ?? 'top'}`
        ];
        if (context.field.config.required) {
            classes.push(`${prefix}-field-wrapper--required`);
        }
        return classes;
    }
    /**
     * TR: Hata için CSS class'larını döner.
     * EN: Returns CSS classes for error.
     */
    getErrorClasses(_context) {
        const prefix = this.config.classPrefix ?? 'zg';
        return [
            `${prefix}-error`,
            `${prefix}-error--${this.config.errorDisplay ?? 'below'}`
        ];
    }
    /**
     * TR: Label için CSS class'larını döner.
     * EN: Returns CSS classes for label.
     */
    getLabelClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-label`
        ];
        if (context.field.config.required) {
            classes.push(`${prefix}-label--required`);
        }
        return classes;
    }
    /**
     * TR: Field tipinin adını döner.
     * EN: Returns field type name.
     */
    getFieldTypeName(field) {
        const className = field.constructor.name;
        return className.replace('Field', '').toLowerCase();
    }
    /**
     * TR: Adaptör'ü initialize eder.
     * EN: Initializes the adapter.
     */
    initialize() {
        // Override in subclasses if needed
    }
    /**
     * TR: Bağımlılıkları kontrol eder.
     * EN: Checks dependencies.
     */
    checkDependencies() {
        return true; // Override in subclasses
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmFzZS1hZGFwdGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2xpYi91aS9hZGFwdGVycy9iYXNlLWFkYXB0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBR0E7Ozs7Ozs7R0FPRztBQUVIOzs7R0FHRztBQUNILE1BQU0sT0FBZ0IsYUFBYTtJQUlPO0lBRjVCLFlBQVksR0FBK0IsRUFBRSxDQUFDO0lBRXhELFlBQXNDLE1BQXVCO1FBQXZCLFdBQU0sR0FBTixNQUFNLENBQWlCO1FBQ3pELDBCQUEwQjtRQUMxQixJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1lBQzFCLElBQUksQ0FBQyxZQUFZLEdBQUc7Z0JBQ2hCLEdBQUcsSUFBSSxDQUFDLFlBQVk7Z0JBQ3BCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQjthQUM3QixDQUFDO1FBQ04sQ0FBQztJQUNMLENBQUM7SUFFRDs7O09BR0c7SUFDSCxZQUFZLENBQUMsU0FBaUI7UUFDMUIsT0FBTyxJQUFJLENBQUMsWUFBWSxDQUFDLFNBQVMsQ0FBQyxJQUFJLElBQUksQ0FBQztJQUNoRCxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsZUFBZSxDQUFDLE9BQTJCO1FBQ3ZDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsV0FBVyxJQUFJLElBQUksQ0FBQztRQUMvQyxNQUFNLE9BQU8sR0FBYTtZQUN0QixHQUFHLE1BQU0sUUFBUTtZQUNqQixHQUFHLE1BQU0sV0FBVyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxFQUFFO1NBQzdELENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQztZQUN4QixPQUFPLENBQUMsSUFBSSxDQUFDLEdBQUcsTUFBTSxlQUFlLENBQUMsQ0FBQztRQUMzQyxDQUFDO1FBRUQsSUFBSSxPQUFPLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUM7WUFDeEIsT0FBTyxDQUFDLElBQUksQ0FBQyxHQUFHLE1BQU0sZUFBZSxDQUFDLENBQUM7UUFDM0MsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ25DLENBQUM7UUFFRCxPQUFPLE9BQU8sQ0FBQztJQUNuQixDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsaUJBQWlCLENBQUMsT0FBMkI7UUFDekMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE1BQU0sT0FBTyxHQUFhO1lBQ3RCLEdBQUcsTUFBTSxnQkFBZ0I7WUFDekIsR0FBRyxNQUFNLFVBQVUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxhQUFhLElBQUksS0FBSyxFQUFFO1NBQzFELENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLDBCQUEwQixDQUFDLENBQUM7UUFDdEQsQ0FBQztRQUVELE9BQU8sT0FBTyxDQUFDO0lBQ25CLENBQUM7SUFFRDs7O09BR0c7SUFDSCxlQUFlLENBQUMsUUFBNEI7UUFDeEMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE9BQU87WUFDSCxHQUFHLE1BQU0sUUFBUTtZQUNqQixHQUFHLE1BQU0sV0FBVyxJQUFJLENBQUMsTUFBTSxDQUFDLFlBQVksSUFBSSxPQUFPLEVBQUU7U0FDNUQsQ0FBQztJQUNOLENBQUM7SUFFRDs7O09BR0c7SUFDSCxlQUFlLENBQUMsT0FBMkI7UUFDdkMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE1BQU0sT0FBTyxHQUFhO1lBQ3RCLEdBQUcsTUFBTSxRQUFRO1NBQ3BCLENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELE9BQU8sT0FBTyxDQUFDO0lBQ25CLENBQUM7SUFFRDs7O09BR0c7SUFDTyxnQkFBZ0IsQ0FBQyxLQUFVO1FBQ2pDLE1BQU0sU0FBUyxHQUFHLEtBQUssQ0FBQyxXQUFXLENBQUMsSUFBSSxDQUFDO1FBQ3pDLE9BQU8sU0FBUyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsRUFBRSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUM7SUFDeEQsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVU7UUFDTixtQ0FBbUM7SUFDdkMsQ0FBQztJQUVEOzs7T0FHRztJQUNILGlCQUFpQjtRQUNiLE9BQU8sSUFBSSxDQUFDLENBQUMseUJBQXlCO0lBQzFDLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IFR5cGUgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7IElVSUFkYXB0ZXIsIFVJQWRhcHRlckNvbmZpZywgRmllbGRSZW5kZXJDb250ZXh0LCBGaWVsZENvbXBvbmVudE1hcCwgVUlMaWJyYXJ5IH0gZnJvbSAnLi91aS1hZGFwdGVyLmludGVyZmFjZSc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IFTDvG0gVUkgYWRhcHTDtnJsZXJpIGnDp2luIHRlbWVsIHNveXV0IHPEsW7EsWYuXG4gKiBFTjogQmFzZSBhYnN0cmFjdCBjbGFzcyBmb3IgYWxsIFVJIGFkYXB0ZXJzLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBVSSBhZGFwdMO2cmxlcmluaW4gdGVtZWwgc8SxbsSxZsSxLlxuICogRU46IEJhc2UgY2xhc3MgZm9yIFVJIGFkYXB0ZXJzLlxuICovXG5leHBvcnQgYWJzdHJhY3QgY2xhc3MgQmFzZVVJQWRhcHRlciBpbXBsZW1lbnRzIElVSUFkYXB0ZXIge1xuICAgIGFic3RyYWN0IHJlYWRvbmx5IG5hbWU6IFVJTGlicmFyeTtcbiAgICBwcm90ZWN0ZWQgY29tcG9uZW50TWFwOiBQYXJ0aWFsPEZpZWxkQ29tcG9uZW50TWFwPiA9IHt9O1xuXG4gICAgcHJvdGVjdGVkIGNvbnN0cnVjdG9yKHB1YmxpYyByZWFkb25seSBjb25maWc6IFVJQWRhcHRlckNvbmZpZykge1xuICAgICAgICAvLyBNZXJnZSBjdXN0b20gY29tcG9uZW50c1xuICAgICAgICBpZiAoY29uZmlnLmN1c3RvbUNvbXBvbmVudHMpIHtcbiAgICAgICAgICAgIHRoaXMuY29tcG9uZW50TWFwID0ge1xuICAgICAgICAgICAgICAgIC4uLnRoaXMuY29tcG9uZW50TWFwLFxuICAgICAgICAgICAgICAgIC4uLmNvbmZpZy5jdXN0b21Db21wb25lbnRzXG4gICAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEZpZWxkIHRpcGkgacOnaW4gY29tcG9uZW50IGTDtm5lci5cbiAgICAgKiBFTjogUmV0dXJucyBjb21wb25lbnQgZm9yIGZpZWxkIHR5cGUuXG4gICAgICovXG4gICAgZ2V0Q29tcG9uZW50KGZpZWxkVHlwZTogc3RyaW5nKTogVHlwZTxhbnk+IHwgbnVsbCB7XG4gICAgICAgIHJldHVybiB0aGlzLmNvbXBvbmVudE1hcFtmaWVsZFR5cGVdID8/IG51bGw7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEZpZWxkIGnDp2luIENTUyBjbGFzcydsYXLEsW7EsSBkw7ZuZXIuXG4gICAgICogRU46IFJldHVybnMgQ1NTIGNsYXNzZXMgZm9yIGZpZWxkLlxuICAgICAqL1xuICAgIGdldEZpZWxkQ2xhc3Nlcyhjb250ZXh0OiBGaWVsZFJlbmRlckNvbnRleHQpOiBzdHJpbmdbXSB7XG4gICAgICAgIGNvbnN0IHByZWZpeCA9IHRoaXMuY29uZmlnLmNsYXNzUHJlZml4ID8/ICd6Zyc7XG4gICAgICAgIGNvbnN0IGNsYXNzZXM6IHN0cmluZ1tdID0gW1xuICAgICAgICAgICAgYCR7cHJlZml4fS1maWVsZGAsXG4gICAgICAgICAgICBgJHtwcmVmaXh9LWZpZWxkLS0ke3RoaXMuZ2V0RmllbGRUeXBlTmFtZShjb250ZXh0LmZpZWxkKX1gXG4gICAgICAgIF07XG5cbiAgICAgICAgaWYgKGNvbnRleHQuc3RhdGUuZXJyb3IoKSkge1xuICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKGAke3ByZWZpeH0tZmllbGQtLWVycm9yYCk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoY29udGV4dC5zdGF0ZS52YWxpZCgpKSB7XG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goYCR7cHJlZml4fS1maWVsZC0tdmFsaWRgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjb250ZXh0LmRpc2FibGVkKSB7XG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goYCR7cHJlZml4fS1maWVsZC0tZGlzYWJsZWRgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjb250ZXh0LnJlYWRvbmx5KSB7XG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goYCR7cHJlZml4fS1maWVsZC0tcmVhZG9ubHlgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChjb250ZXh0LmNzc0NsYXNzKSB7XG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goY29udGV4dC5jc3NDbGFzcyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gY2xhc3NlcztcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogV3JhcHBlciBpw6dpbiBDU1MgY2xhc3MnbGFyxLFuxLEgZMO2bmVyLlxuICAgICAqIEVOOiBSZXR1cm5zIENTUyBjbGFzc2VzIGZvciB3cmFwcGVyLlxuICAgICAqL1xuICAgIGdldFdyYXBwZXJDbGFzc2VzKGNvbnRleHQ6IEZpZWxkUmVuZGVyQ29udGV4dCk6IHN0cmluZ1tdIHtcbiAgICAgICAgY29uc3QgcHJlZml4ID0gdGhpcy5jb25maWcuY2xhc3NQcmVmaXggPz8gJ3pnJztcbiAgICAgICAgY29uc3QgY2xhc3Nlczogc3RyaW5nW10gPSBbXG4gICAgICAgICAgICBgJHtwcmVmaXh9LWZpZWxkLXdyYXBwZXJgLFxuICAgICAgICAgICAgYCR7cHJlZml4fS1sYWJlbC0ke3RoaXMuY29uZmlnLmxhYmVsUG9zaXRpb24gPz8gJ3RvcCd9YFxuICAgICAgICBdO1xuXG4gICAgICAgIGlmIChjb250ZXh0LmZpZWxkLmNvbmZpZy5yZXF1aXJlZCkge1xuICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKGAke3ByZWZpeH0tZmllbGQtd3JhcHBlci0tcmVxdWlyZWRgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBjbGFzc2VzO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBIYXRhIGnDp2luIENTUyBjbGFzcydsYXLEsW7EsSBkw7ZuZXIuXG4gICAgICogRU46IFJldHVybnMgQ1NTIGNsYXNzZXMgZm9yIGVycm9yLlxuICAgICAqL1xuICAgIGdldEVycm9yQ2xhc3NlcyhfY29udGV4dDogRmllbGRSZW5kZXJDb250ZXh0KTogc3RyaW5nW10ge1xuICAgICAgICBjb25zdCBwcmVmaXggPSB0aGlzLmNvbmZpZy5jbGFzc1ByZWZpeCA/PyAnemcnO1xuICAgICAgICByZXR1cm4gW1xuICAgICAgICAgICAgYCR7cHJlZml4fS1lcnJvcmAsXG4gICAgICAgICAgICBgJHtwcmVmaXh9LWVycm9yLS0ke3RoaXMuY29uZmlnLmVycm9yRGlzcGxheSA/PyAnYmVsb3cnfWBcbiAgICAgICAgXTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogTGFiZWwgacOnaW4gQ1NTIGNsYXNzJ2xhcsSxbsSxIGTDtm5lci5cbiAgICAgKiBFTjogUmV0dXJucyBDU1MgY2xhc3NlcyBmb3IgbGFiZWwuXG4gICAgICovXG4gICAgZ2V0TGFiZWxDbGFzc2VzKGNvbnRleHQ6IEZpZWxkUmVuZGVyQ29udGV4dCk6IHN0cmluZ1tdIHtcbiAgICAgICAgY29uc3QgcHJlZml4ID0gdGhpcy5jb25maWcuY2xhc3NQcmVmaXggPz8gJ3pnJztcbiAgICAgICAgY29uc3QgY2xhc3Nlczogc3RyaW5nW10gPSBbXG4gICAgICAgICAgICBgJHtwcmVmaXh9LWxhYmVsYFxuICAgICAgICBdO1xuXG4gICAgICAgIGlmIChjb250ZXh0LmZpZWxkLmNvbmZpZy5yZXF1aXJlZCkge1xuICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKGAke3ByZWZpeH0tbGFiZWwtLXJlcXVpcmVkYCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gY2xhc3NlcztcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRmllbGQgdGlwaW5pbiBhZMSxbsSxIGTDtm5lci5cbiAgICAgKiBFTjogUmV0dXJucyBmaWVsZCB0eXBlIG5hbWUuXG4gICAgICovXG4gICAgcHJvdGVjdGVkIGdldEZpZWxkVHlwZU5hbWUoZmllbGQ6IGFueSk6IHN0cmluZyB7XG4gICAgICAgIGNvbnN0IGNsYXNzTmFtZSA9IGZpZWxkLmNvbnN0cnVjdG9yLm5hbWU7XG4gICAgICAgIHJldHVybiBjbGFzc05hbWUucmVwbGFjZSgnRmllbGQnLCAnJykudG9Mb3dlckNhc2UoKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQWRhcHTDtnInw7wgaW5pdGlhbGl6ZSBlZGVyLlxuICAgICAqIEVOOiBJbml0aWFsaXplcyB0aGUgYWRhcHRlci5cbiAgICAgKi9cbiAgICBpbml0aWFsaXplKCk6IHZvaWQge1xuICAgICAgICAvLyBPdmVycmlkZSBpbiBzdWJjbGFzc2VzIGlmIG5lZWRlZFxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBCYcSfxLFtbMSxbMSxa2xhcsSxIGtvbnRyb2wgZWRlci5cbiAgICAgKiBFTjogQ2hlY2tzIGRlcGVuZGVuY2llcy5cbiAgICAgKi9cbiAgICBjaGVja0RlcGVuZGVuY2llcygpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHRydWU7IC8vIE92ZXJyaWRlIGluIHN1YmNsYXNzZXNcbiAgICB9XG59XG4iXX0=