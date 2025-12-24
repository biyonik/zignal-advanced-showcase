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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmFzZS1hZGFwdGVyLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vc3JjL2xpYi91aS9hZGFwdGVycy9iYXNlLWFkYXB0ZXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBR0E7Ozs7Ozs7R0FPRztBQUVIOzs7R0FHRztBQUNILE1BQU0sT0FBZ0IsYUFBYTtJQUlPO0lBRjVCLFlBQVksR0FBK0IsRUFBRSxDQUFDO0lBRXhELFlBQXNDLE1BQXVCO1FBQXZCLFdBQU0sR0FBTixNQUFNLENBQWlCO1FBQ3pELDBCQUEwQjtRQUMxQixJQUFJLE1BQU0sQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDO1lBQzFCLElBQUksQ0FBQyxZQUFZLEdBQUc7Z0JBQ2hCLEdBQUcsSUFBSSxDQUFDLFlBQVk7Z0JBQ3BCLEdBQUcsTUFBTSxDQUFDLGdCQUFnQjthQUM3QixDQUFDO1FBQ04sQ0FBQztJQUNMLENBQUM7SUFFRDs7O09BR0c7SUFDSCxZQUFZLENBQUMsU0FBaUI7UUFDMUIsT0FBTyxJQUFJLENBQUMsWUFBWSxDQUFDLFNBQVMsQ0FBQyxJQUFJLElBQUksQ0FBQztJQUNoRCxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsZUFBZSxDQUFDLE9BQTJCO1FBQ3ZDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsV0FBVyxJQUFJLElBQUksQ0FBQztRQUMvQyxNQUFNLE9BQU8sR0FBYTtZQUN0QixHQUFHLE1BQU0sUUFBUTtZQUNqQixHQUFHLE1BQU0sV0FBVyxJQUFJLENBQUMsZ0JBQWdCLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxFQUFFO1NBQzdELENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQztZQUN4QixPQUFPLENBQUMsSUFBSSxDQUFDLEdBQUcsTUFBTSxlQUFlLENBQUMsQ0FBQztRQUMzQyxDQUFDO1FBRUQsSUFBSSxPQUFPLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUM7WUFDeEIsT0FBTyxDQUFDLElBQUksQ0FBQyxHQUFHLE1BQU0sZUFBZSxDQUFDLENBQUM7UUFDM0MsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELElBQUksT0FBTyxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ25CLE9BQU8sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxDQUFDO1FBQ25DLENBQUM7UUFFRCxPQUFPLE9BQU8sQ0FBQztJQUNuQixDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsaUJBQWlCLENBQUMsT0FBMkI7UUFDekMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE1BQU0sT0FBTyxHQUFhO1lBQ3RCLEdBQUcsTUFBTSxnQkFBZ0I7WUFDekIsR0FBRyxNQUFNLFVBQVUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxhQUFhLElBQUksS0FBSyxFQUFFO1NBQzFELENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLDBCQUEwQixDQUFDLENBQUM7UUFDdEQsQ0FBQztRQUVELE9BQU8sT0FBTyxDQUFDO0lBQ25CLENBQUM7SUFFRDs7O09BR0c7SUFDSCxlQUFlLENBQUMsUUFBNEI7UUFDeEMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE9BQU87WUFDSCxHQUFHLE1BQU0sUUFBUTtZQUNqQixHQUFHLE1BQU0sV0FBVyxJQUFJLENBQUMsTUFBTSxDQUFDLFlBQVksSUFBSSxPQUFPLEVBQUU7U0FDNUQsQ0FBQztJQUNOLENBQUM7SUFFRDs7O09BR0c7SUFDSCxlQUFlLENBQUMsT0FBMkI7UUFDdkMsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxXQUFXLElBQUksSUFBSSxDQUFDO1FBQy9DLE1BQU0sT0FBTyxHQUFhO1lBQ3RCLEdBQUcsTUFBTSxRQUFRO1NBQ3BCLENBQUM7UUFFRixJQUFJLE9BQU8sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ2hDLE9BQU8sQ0FBQyxJQUFJLENBQUMsR0FBRyxNQUFNLGtCQUFrQixDQUFDLENBQUM7UUFDOUMsQ0FBQztRQUVELE9BQU8sT0FBTyxDQUFDO0lBQ25CLENBQUM7SUFFRDs7O09BR0c7SUFDTyxnQkFBZ0IsQ0FBQyxLQUFVO1FBQ2pDLE1BQU0sU0FBUyxHQUFHLEtBQUssQ0FBQyxXQUFXLENBQUMsSUFBSSxDQUFDO1FBQ3pDLE9BQU8sU0FBUyxDQUFDLE9BQU8sQ0FBQyxPQUFPLEVBQUUsRUFBRSxDQUFDLENBQUMsV0FBVyxFQUFFLENBQUM7SUFDeEQsQ0FBQztJQUVEOzs7T0FHRztJQUNILFVBQVU7UUFDTixtQ0FBbUM7SUFDdkMsQ0FBQztJQUVEOzs7T0FHRztJQUNILGlCQUFpQjtRQUNiLE9BQU8sSUFBSSxDQUFDLENBQUMseUJBQXlCO0lBQzFDLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IFR5cGUgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgSVVJQWRhcHRlciwgVUlBZGFwdGVyQ29uZmlnLCBGaWVsZFJlbmRlckNvbnRleHQsIEZpZWxkQ29tcG9uZW50TWFwLCBVSUxpYnJhcnkgfSBmcm9tICcuL3VpLWFkYXB0ZXIuaW50ZXJmYWNlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBUw7xtIFVJIGFkYXB0w7ZybGVyaSBpw6dpbiB0ZW1lbCBzb3l1dCBzxLFuxLFmLlxyXG4gKiBFTjogQmFzZSBhYnN0cmFjdCBjbGFzcyBmb3IgYWxsIFVJIGFkYXB0ZXJzLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IFVJIGFkYXB0w7ZybGVyaW5pbiB0ZW1lbCBzxLFuxLFmxLEuXHJcbiAqIEVOOiBCYXNlIGNsYXNzIGZvciBVSSBhZGFwdGVycy5cclxuICovXHJcbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBCYXNlVUlBZGFwdGVyIGltcGxlbWVudHMgSVVJQWRhcHRlciB7XHJcbiAgICBhYnN0cmFjdCByZWFkb25seSBuYW1lOiBVSUxpYnJhcnk7XHJcbiAgICBwcm90ZWN0ZWQgY29tcG9uZW50TWFwOiBQYXJ0aWFsPEZpZWxkQ29tcG9uZW50TWFwPiA9IHt9O1xyXG5cclxuICAgIHByb3RlY3RlZCBjb25zdHJ1Y3RvcihwdWJsaWMgcmVhZG9ubHkgY29uZmlnOiBVSUFkYXB0ZXJDb25maWcpIHtcclxuICAgICAgICAvLyBNZXJnZSBjdXN0b20gY29tcG9uZW50c1xyXG4gICAgICAgIGlmIChjb25maWcuY3VzdG9tQ29tcG9uZW50cykge1xyXG4gICAgICAgICAgICB0aGlzLmNvbXBvbmVudE1hcCA9IHtcclxuICAgICAgICAgICAgICAgIC4uLnRoaXMuY29tcG9uZW50TWFwLFxyXG4gICAgICAgICAgICAgICAgLi4uY29uZmlnLmN1c3RvbUNvbXBvbmVudHNcclxuICAgICAgICAgICAgfTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRmllbGQgdGlwaSBpw6dpbiBjb21wb25lbnQgZMO2bmVyLlxyXG4gICAgICogRU46IFJldHVybnMgY29tcG9uZW50IGZvciBmaWVsZCB0eXBlLlxyXG4gICAgICovXHJcbiAgICBnZXRDb21wb25lbnQoZmllbGRUeXBlOiBzdHJpbmcpOiBUeXBlPGFueT4gfCBudWxsIHtcclxuICAgICAgICByZXR1cm4gdGhpcy5jb21wb25lbnRNYXBbZmllbGRUeXBlXSA/PyBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZpZWxkIGnDp2luIENTUyBjbGFzcydsYXLEsW7EsSBkw7ZuZXIuXHJcbiAgICAgKiBFTjogUmV0dXJucyBDU1MgY2xhc3NlcyBmb3IgZmllbGQuXHJcbiAgICAgKi9cclxuICAgIGdldEZpZWxkQ2xhc3Nlcyhjb250ZXh0OiBGaWVsZFJlbmRlckNvbnRleHQpOiBzdHJpbmdbXSB7XHJcbiAgICAgICAgY29uc3QgcHJlZml4ID0gdGhpcy5jb25maWcuY2xhc3NQcmVmaXggPz8gJ3pnJztcclxuICAgICAgICBjb25zdCBjbGFzc2VzOiBzdHJpbmdbXSA9IFtcclxuICAgICAgICAgICAgYCR7cHJlZml4fS1maWVsZGAsXHJcbiAgICAgICAgICAgIGAke3ByZWZpeH0tZmllbGQtLSR7dGhpcy5nZXRGaWVsZFR5cGVOYW1lKGNvbnRleHQuZmllbGQpfWBcclxuICAgICAgICBdO1xyXG5cclxuICAgICAgICBpZiAoY29udGV4dC5zdGF0ZS5lcnJvcigpKSB7XHJcbiAgICAgICAgICAgIGNsYXNzZXMucHVzaChgJHtwcmVmaXh9LWZpZWxkLS1lcnJvcmApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKGNvbnRleHQuc3RhdGUudmFsaWQoKSkge1xyXG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goYCR7cHJlZml4fS1maWVsZC0tdmFsaWRgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmIChjb250ZXh0LmRpc2FibGVkKSB7XHJcbiAgICAgICAgICAgIGNsYXNzZXMucHVzaChgJHtwcmVmaXh9LWZpZWxkLS1kaXNhYmxlZGApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKGNvbnRleHQucmVhZG9ubHkpIHtcclxuICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKGAke3ByZWZpeH0tZmllbGQtLXJlYWRvbmx5YCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAoY29udGV4dC5jc3NDbGFzcykge1xyXG4gICAgICAgICAgICBjbGFzc2VzLnB1c2goY29udGV4dC5jc3NDbGFzcyk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gY2xhc3NlcztcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBXcmFwcGVyIGnDp2luIENTUyBjbGFzcydsYXLEsW7EsSBkw7ZuZXIuXHJcbiAgICAgKiBFTjogUmV0dXJucyBDU1MgY2xhc3NlcyBmb3Igd3JhcHBlci5cclxuICAgICAqL1xyXG4gICAgZ2V0V3JhcHBlckNsYXNzZXMoY29udGV4dDogRmllbGRSZW5kZXJDb250ZXh0KTogc3RyaW5nW10ge1xyXG4gICAgICAgIGNvbnN0IHByZWZpeCA9IHRoaXMuY29uZmlnLmNsYXNzUHJlZml4ID8/ICd6Zyc7XHJcbiAgICAgICAgY29uc3QgY2xhc3Nlczogc3RyaW5nW10gPSBbXHJcbiAgICAgICAgICAgIGAke3ByZWZpeH0tZmllbGQtd3JhcHBlcmAsXHJcbiAgICAgICAgICAgIGAke3ByZWZpeH0tbGFiZWwtJHt0aGlzLmNvbmZpZy5sYWJlbFBvc2l0aW9uID8/ICd0b3AnfWBcclxuICAgICAgICBdO1xyXG5cclxuICAgICAgICBpZiAoY29udGV4dC5maWVsZC5jb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgY2xhc3Nlcy5wdXNoKGAke3ByZWZpeH0tZmllbGQtd3JhcHBlci0tcmVxdWlyZWRgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBjbGFzc2VzO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEhhdGEgacOnaW4gQ1NTIGNsYXNzJ2xhcsSxbsSxIGTDtm5lci5cclxuICAgICAqIEVOOiBSZXR1cm5zIENTUyBjbGFzc2VzIGZvciBlcnJvci5cclxuICAgICAqL1xyXG4gICAgZ2V0RXJyb3JDbGFzc2VzKF9jb250ZXh0OiBGaWVsZFJlbmRlckNvbnRleHQpOiBzdHJpbmdbXSB7XHJcbiAgICAgICAgY29uc3QgcHJlZml4ID0gdGhpcy5jb25maWcuY2xhc3NQcmVmaXggPz8gJ3pnJztcclxuICAgICAgICByZXR1cm4gW1xyXG4gICAgICAgICAgICBgJHtwcmVmaXh9LWVycm9yYCxcclxuICAgICAgICAgICAgYCR7cHJlZml4fS1lcnJvci0tJHt0aGlzLmNvbmZpZy5lcnJvckRpc3BsYXkgPz8gJ2JlbG93J31gXHJcbiAgICAgICAgXTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBMYWJlbCBpw6dpbiBDU1MgY2xhc3MnbGFyxLFuxLEgZMO2bmVyLlxyXG4gICAgICogRU46IFJldHVybnMgQ1NTIGNsYXNzZXMgZm9yIGxhYmVsLlxyXG4gICAgICovXHJcbiAgICBnZXRMYWJlbENsYXNzZXMoY29udGV4dDogRmllbGRSZW5kZXJDb250ZXh0KTogc3RyaW5nW10ge1xyXG4gICAgICAgIGNvbnN0IHByZWZpeCA9IHRoaXMuY29uZmlnLmNsYXNzUHJlZml4ID8/ICd6Zyc7XHJcbiAgICAgICAgY29uc3QgY2xhc3Nlczogc3RyaW5nW10gPSBbXHJcbiAgICAgICAgICAgIGAke3ByZWZpeH0tbGFiZWxgXHJcbiAgICAgICAgXTtcclxuXHJcbiAgICAgICAgaWYgKGNvbnRleHQuZmllbGQuY29uZmlnLnJlcXVpcmVkKSB7XHJcbiAgICAgICAgICAgIGNsYXNzZXMucHVzaChgJHtwcmVmaXh9LWxhYmVsLS1yZXF1aXJlZGApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIGNsYXNzZXM7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRmllbGQgdGlwaW5pbiBhZMSxbsSxIGTDtm5lci5cclxuICAgICAqIEVOOiBSZXR1cm5zIGZpZWxkIHR5cGUgbmFtZS5cclxuICAgICAqL1xyXG4gICAgcHJvdGVjdGVkIGdldEZpZWxkVHlwZU5hbWUoZmllbGQ6IGFueSk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgY2xhc3NOYW1lID0gZmllbGQuY29uc3RydWN0b3IubmFtZTtcclxuICAgICAgICByZXR1cm4gY2xhc3NOYW1lLnJlcGxhY2UoJ0ZpZWxkJywgJycpLnRvTG93ZXJDYXNlKCk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQWRhcHTDtnInw7wgaW5pdGlhbGl6ZSBlZGVyLlxyXG4gICAgICogRU46IEluaXRpYWxpemVzIHRoZSBhZGFwdGVyLlxyXG4gICAgICovXHJcbiAgICBpbml0aWFsaXplKCk6IHZvaWQge1xyXG4gICAgICAgIC8vIE92ZXJyaWRlIGluIHN1YmNsYXNzZXMgaWYgbmVlZGVkXHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmHEn8SxbWzEsWzEsWtsYXLEsSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIGRlcGVuZGVuY2llcy5cclxuICAgICAqL1xyXG4gICAgY2hlY2tEZXBlbmRlbmNpZXMoKTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIHRydWU7IC8vIE92ZXJyaWRlIGluIHN1YmNsYXNzZXNcclxuICAgIH1cclxufVxyXG4iXX0=