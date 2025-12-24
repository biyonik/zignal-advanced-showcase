import { BaseUIAdapter } from './base-adapter';
import { ZgAutoFieldComponent } from '../native/zg-auto-field.component';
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
export class NativeUIAdapter extends BaseUIAdapter {
    name = 'native';
    constructor(config = {}) {
        super({
            library: 'native',
            classPrefix: 'zg',
            labelPosition: 'top',
            errorDisplay: 'below',
            animations: true,
            ...config
        });
        // All field types use the same auto-field component
        this.componentMap = {
            string: ZgAutoFieldComponent,
            number: ZgAutoFieldComponent,
            boolean: ZgAutoFieldComponent,
            date: ZgAutoFieldComponent,
            select: ZgAutoFieldComponent,
            multiselect: ZgAutoFieldComponent,
            textarea: ZgAutoFieldComponent,
            password: ZgAutoFieldComponent,
            email: ZgAutoFieldComponent,
            url: ZgAutoFieldComponent,
            phone: ZgAutoFieldComponent,
            color: ZgAutoFieldComponent,
            file: ZgAutoFieldComponent
        };
    }
    /**
     * TR: Native adaptör her zaman kullanılabilir.
     * EN: Native adapter is always available.
     */
    checkDependencies() {
        return true;
    }
}
/**
 * TR: Varsayılan native adaptör instance'ı.
 * EN: Default native adapter instance.
 */
export const nativeAdapter = new NativeUIAdapter();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmF0aXZlLWFkYXB0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL25hdGl2ZS1hZGFwdGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxhQUFhLEVBQUUsTUFBTSxnQkFBZ0IsQ0FBQztBQUUvQyxPQUFPLEVBQUUsb0JBQW9CLEVBQUUsTUFBTSxtQ0FBbUMsQ0FBQztBQUV6RTs7Ozs7Ozs7OztHQVVHO0FBRUg7OztHQUdHO0FBQ0gsTUFBTSxPQUFPLGVBQWdCLFNBQVEsYUFBYTtJQUNyQyxJQUFJLEdBQWMsUUFBUSxDQUFDO0lBRXBDLFlBQVksU0FBbUMsRUFBRTtRQUM3QyxLQUFLLENBQUM7WUFDRixPQUFPLEVBQUUsUUFBUTtZQUNqQixXQUFXLEVBQUUsSUFBSTtZQUNqQixhQUFhLEVBQUUsS0FBSztZQUNwQixZQUFZLEVBQUUsT0FBTztZQUNyQixVQUFVLEVBQUUsSUFBSTtZQUNoQixHQUFHLE1BQU07U0FDWixDQUFDLENBQUM7UUFFSCxvREFBb0Q7UUFDcEQsSUFBSSxDQUFDLFlBQVksR0FBRztZQUNoQixNQUFNLEVBQUUsb0JBQW9CO1lBQzVCLE1BQU0sRUFBRSxvQkFBb0I7WUFDNUIsT0FBTyxFQUFFLG9CQUFvQjtZQUM3QixJQUFJLEVBQUUsb0JBQW9CO1lBQzFCLE1BQU0sRUFBRSxvQkFBb0I7WUFDNUIsV0FBVyxFQUFFLG9CQUFvQjtZQUNqQyxRQUFRLEVBQUUsb0JBQW9CO1lBQzlCLFFBQVEsRUFBRSxvQkFBb0I7WUFDOUIsS0FBSyxFQUFFLG9CQUFvQjtZQUMzQixHQUFHLEVBQUUsb0JBQW9CO1lBQ3pCLEtBQUssRUFBRSxvQkFBb0I7WUFDM0IsS0FBSyxFQUFFLG9CQUFvQjtZQUMzQixJQUFJLEVBQUUsb0JBQW9CO1NBQzdCLENBQUM7SUFDTixDQUFDO0lBRUQ7OztPQUdHO0lBQ00saUJBQWlCO1FBQ3RCLE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7Q0FDSjtBQUVEOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLGFBQWEsR0FBRyxJQUFJLGVBQWUsRUFBRSxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQmFzZVVJQWRhcHRlciB9IGZyb20gJy4vYmFzZS1hZGFwdGVyJztcbmltcG9ydCB7IFVJQWRhcHRlckNvbmZpZywgVUlMaWJyYXJ5IH0gZnJvbSAnLi91aS1hZGFwdGVyLmludGVyZmFjZSc7XG5pbXBvcnQgeyBaZ0F1dG9GaWVsZENvbXBvbmVudCB9IGZyb20gJy4uL25hdGl2ZS96Zy1hdXRvLWZpZWxkLmNvbXBvbmVudCc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IE5hdGl2ZSBIVE1MIGnDp2luIFVJIGFkYXB0w7Zyw7wuXG4gKiBIZXJoYW5naSBiaXIgVUkga8O8dMO8cGhhbmVzaSBnZXJla3Rpcm1lei5cbiAqXG4gKiBFTjogVUkgYWRhcHRlciBmb3IgbmF0aXZlIEhUTUwuXG4gKiBEb2VzIG5vdCByZXF1aXJlIGFueSBVSSBsaWJyYXJ5LlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBOYXRpdmUgSFRNTCBhZGFwdMO2csO8LlxuICogRU46IE5hdGl2ZSBIVE1MIGFkYXB0ZXIuXG4gKi9cbmV4cG9ydCBjbGFzcyBOYXRpdmVVSUFkYXB0ZXIgZXh0ZW5kcyBCYXNlVUlBZGFwdGVyIHtcbiAgICByZWFkb25seSBuYW1lOiBVSUxpYnJhcnkgPSAnbmF0aXZlJztcblxuICAgIGNvbnN0cnVjdG9yKGNvbmZpZzogUGFydGlhbDxVSUFkYXB0ZXJDb25maWc+ID0ge30pIHtcbiAgICAgICAgc3VwZXIoe1xuICAgICAgICAgICAgbGlicmFyeTogJ25hdGl2ZScsXG4gICAgICAgICAgICBjbGFzc1ByZWZpeDogJ3pnJyxcbiAgICAgICAgICAgIGxhYmVsUG9zaXRpb246ICd0b3AnLFxuICAgICAgICAgICAgZXJyb3JEaXNwbGF5OiAnYmVsb3cnLFxuICAgICAgICAgICAgYW5pbWF0aW9uczogdHJ1ZSxcbiAgICAgICAgICAgIC4uLmNvbmZpZ1xuICAgICAgICB9KTtcblxuICAgICAgICAvLyBBbGwgZmllbGQgdHlwZXMgdXNlIHRoZSBzYW1lIGF1dG8tZmllbGQgY29tcG9uZW50XG4gICAgICAgIHRoaXMuY29tcG9uZW50TWFwID0ge1xuICAgICAgICAgICAgc3RyaW5nOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIG51bWJlcjogWmdBdXRvRmllbGRDb21wb25lbnQsXG4gICAgICAgICAgICBib29sZWFuOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIGRhdGU6IFpnQXV0b0ZpZWxkQ29tcG9uZW50LFxuICAgICAgICAgICAgc2VsZWN0OiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIG11bHRpc2VsZWN0OiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIHRleHRhcmVhOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIHBhc3N3b3JkOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIGVtYWlsOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcbiAgICAgICAgICAgIHVybDogWmdBdXRvRmllbGRDb21wb25lbnQsXG4gICAgICAgICAgICBwaG9uZTogWmdBdXRvRmllbGRDb21wb25lbnQsXG4gICAgICAgICAgICBjb2xvcjogWmdBdXRvRmllbGRDb21wb25lbnQsXG4gICAgICAgICAgICBmaWxlOiBaZ0F1dG9GaWVsZENvbXBvbmVudFxuICAgICAgICB9O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBOYXRpdmUgYWRhcHTDtnIgaGVyIHphbWFuIGt1bGxhbsSxbGFiaWxpci5cbiAgICAgKiBFTjogTmF0aXZlIGFkYXB0ZXIgaXMgYWx3YXlzIGF2YWlsYWJsZS5cbiAgICAgKi9cbiAgICBvdmVycmlkZSBjaGVja0RlcGVuZGVuY2llcygpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxufVxuXG4vKipcbiAqIFRSOiBWYXJzYXnEsWxhbiBuYXRpdmUgYWRhcHTDtnIgaW5zdGFuY2UnxLEuXG4gKiBFTjogRGVmYXVsdCBuYXRpdmUgYWRhcHRlciBpbnN0YW5jZS5cbiAqL1xuZXhwb3J0IGNvbnN0IG5hdGl2ZUFkYXB0ZXIgPSBuZXcgTmF0aXZlVUlBZGFwdGVyKCk7XG4iXX0=