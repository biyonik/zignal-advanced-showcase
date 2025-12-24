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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibmF0aXZlLWFkYXB0ZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL25hdGl2ZS1hZGFwdGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxhQUFhLEVBQUUsTUFBTSxnQkFBZ0IsQ0FBQztBQUUvQyxPQUFPLEVBQUUsb0JBQW9CLEVBQUUsTUFBTSxtQ0FBbUMsQ0FBQztBQUV6RTs7Ozs7Ozs7OztHQVVHO0FBRUg7OztHQUdHO0FBQ0gsTUFBTSxPQUFPLGVBQWdCLFNBQVEsYUFBYTtJQUNyQyxJQUFJLEdBQWMsUUFBUSxDQUFDO0lBRXBDLFlBQVksU0FBbUMsRUFBRTtRQUM3QyxLQUFLLENBQUM7WUFDRixPQUFPLEVBQUUsUUFBUTtZQUNqQixXQUFXLEVBQUUsSUFBSTtZQUNqQixhQUFhLEVBQUUsS0FBSztZQUNwQixZQUFZLEVBQUUsT0FBTztZQUNyQixVQUFVLEVBQUUsSUFBSTtZQUNoQixHQUFHLE1BQU07U0FDWixDQUFDLENBQUM7UUFFSCxvREFBb0Q7UUFDcEQsSUFBSSxDQUFDLFlBQVksR0FBRztZQUNoQixNQUFNLEVBQUUsb0JBQW9CO1lBQzVCLE1BQU0sRUFBRSxvQkFBb0I7WUFDNUIsT0FBTyxFQUFFLG9CQUFvQjtZQUM3QixJQUFJLEVBQUUsb0JBQW9CO1lBQzFCLE1BQU0sRUFBRSxvQkFBb0I7WUFDNUIsV0FBVyxFQUFFLG9CQUFvQjtZQUNqQyxRQUFRLEVBQUUsb0JBQW9CO1lBQzlCLFFBQVEsRUFBRSxvQkFBb0I7WUFDOUIsS0FBSyxFQUFFLG9CQUFvQjtZQUMzQixHQUFHLEVBQUUsb0JBQW9CO1lBQ3pCLEtBQUssRUFBRSxvQkFBb0I7WUFDM0IsS0FBSyxFQUFFLG9CQUFvQjtZQUMzQixJQUFJLEVBQUUsb0JBQW9CO1NBQzdCLENBQUM7SUFDTixDQUFDO0lBRUQ7OztPQUdHO0lBQ00saUJBQWlCO1FBQ3RCLE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7Q0FDSjtBQUVEOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLGFBQWEsR0FBRyxJQUFJLGVBQWUsRUFBRSxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQmFzZVVJQWRhcHRlciB9IGZyb20gJy4vYmFzZS1hZGFwdGVyJztcclxuaW1wb3J0IHsgVUlBZGFwdGVyQ29uZmlnLCBVSUxpYnJhcnkgfSBmcm9tICcuL3VpLWFkYXB0ZXIuaW50ZXJmYWNlJztcclxuaW1wb3J0IHsgWmdBdXRvRmllbGRDb21wb25lbnQgfSBmcm9tICcuLi9uYXRpdmUvemctYXV0by1maWVsZC5jb21wb25lbnQnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IE5hdGl2ZSBIVE1MIGnDp2luIFVJIGFkYXB0w7Zyw7wuXHJcbiAqIEhlcmhhbmdpIGJpciBVSSBrw7x0w7xwaGFuZXNpIGdlcmVrdGlybWV6LlxyXG4gKlxyXG4gKiBFTjogVUkgYWRhcHRlciBmb3IgbmF0aXZlIEhUTUwuXHJcbiAqIERvZXMgbm90IHJlcXVpcmUgYW55IFVJIGxpYnJhcnkuXHJcbiAqXHJcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxyXG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiBUUjogTmF0aXZlIEhUTUwgYWRhcHTDtnLDvC5cclxuICogRU46IE5hdGl2ZSBIVE1MIGFkYXB0ZXIuXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgTmF0aXZlVUlBZGFwdGVyIGV4dGVuZHMgQmFzZVVJQWRhcHRlciB7XHJcbiAgICByZWFkb25seSBuYW1lOiBVSUxpYnJhcnkgPSAnbmF0aXZlJztcclxuXHJcbiAgICBjb25zdHJ1Y3Rvcihjb25maWc6IFBhcnRpYWw8VUlBZGFwdGVyQ29uZmlnPiA9IHt9KSB7XHJcbiAgICAgICAgc3VwZXIoe1xyXG4gICAgICAgICAgICBsaWJyYXJ5OiAnbmF0aXZlJyxcclxuICAgICAgICAgICAgY2xhc3NQcmVmaXg6ICd6ZycsXHJcbiAgICAgICAgICAgIGxhYmVsUG9zaXRpb246ICd0b3AnLFxyXG4gICAgICAgICAgICBlcnJvckRpc3BsYXk6ICdiZWxvdycsXHJcbiAgICAgICAgICAgIGFuaW1hdGlvbnM6IHRydWUsXHJcbiAgICAgICAgICAgIC4uLmNvbmZpZ1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvLyBBbGwgZmllbGQgdHlwZXMgdXNlIHRoZSBzYW1lIGF1dG8tZmllbGQgY29tcG9uZW50XHJcbiAgICAgICAgdGhpcy5jb21wb25lbnRNYXAgPSB7XHJcbiAgICAgICAgICAgIHN0cmluZzogWmdBdXRvRmllbGRDb21wb25lbnQsXHJcbiAgICAgICAgICAgIG51bWJlcjogWmdBdXRvRmllbGRDb21wb25lbnQsXHJcbiAgICAgICAgICAgIGJvb2xlYW46IFpnQXV0b0ZpZWxkQ29tcG9uZW50LFxyXG4gICAgICAgICAgICBkYXRlOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcclxuICAgICAgICAgICAgc2VsZWN0OiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcclxuICAgICAgICAgICAgbXVsdGlzZWxlY3Q6IFpnQXV0b0ZpZWxkQ29tcG9uZW50LFxyXG4gICAgICAgICAgICB0ZXh0YXJlYTogWmdBdXRvRmllbGRDb21wb25lbnQsXHJcbiAgICAgICAgICAgIHBhc3N3b3JkOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcclxuICAgICAgICAgICAgZW1haWw6IFpnQXV0b0ZpZWxkQ29tcG9uZW50LFxyXG4gICAgICAgICAgICB1cmw6IFpnQXV0b0ZpZWxkQ29tcG9uZW50LFxyXG4gICAgICAgICAgICBwaG9uZTogWmdBdXRvRmllbGRDb21wb25lbnQsXHJcbiAgICAgICAgICAgIGNvbG9yOiBaZ0F1dG9GaWVsZENvbXBvbmVudCxcclxuICAgICAgICAgICAgZmlsZTogWmdBdXRvRmllbGRDb21wb25lbnRcclxuICAgICAgICB9O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE5hdGl2ZSBhZGFwdMO2ciBoZXIgemFtYW4ga3VsbGFuxLFsYWJpbGlyLlxyXG4gICAgICogRU46IE5hdGl2ZSBhZGFwdGVyIGlzIGFsd2F5cyBhdmFpbGFibGUuXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIGNoZWNrRGVwZW5kZW5jaWVzKCk6IGJvb2xlYW4ge1xyXG4gICAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgfVxyXG59XHJcblxyXG4vKipcclxuICogVFI6IFZhcnNhecSxbGFuIG5hdGl2ZSBhZGFwdMO2ciBpbnN0YW5jZSfEsS5cclxuICogRU46IERlZmF1bHQgbmF0aXZlIGFkYXB0ZXIgaW5zdGFuY2UuXHJcbiAqL1xyXG5leHBvcnQgY29uc3QgbmF0aXZlQWRhcHRlciA9IG5ldyBOYXRpdmVVSUFkYXB0ZXIoKTtcclxuIl19