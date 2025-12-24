import { Directive, computed, input } from '@angular/core';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Material UI adaptörü için temel soyut sınıf.
 * EN: Base abstract class for Material UI adapter.
 */
export class BaseMatField {
    context = input.required();
    get field() { return this.context().field; }
    get state() { return this.context().state; }
    get adapter() { return this.context().adapter; }
    get matConfig() { return this.adapter.config; }
    // Reaktif hata sinyali
    error = computed(() => this.state.error());
    /**
     * TR: Alan odağını kaybettiğinde (blur) 'touched' durumunu günceller.
     * Bu sayede validasyon hataları görünür hale gelir.
     */
    onBlur() {
        this.state.touched.set(true);
    }
    onChange(value) {
        this.state.value.set(value);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: BaseMatField, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "17.3.12", type: BaseMatField, inputs: { context: { classPropertyName: "context", publicName: "context", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: BaseMatField, decorators: [{
            type: Directive
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmFzZS1tYXQtZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL21hdGVyaWFsL3NyYy9iYXNlLW1hdC1maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUMsU0FBUyxFQUFFLFFBQVEsRUFBRSxLQUFLLEVBQUMsTUFBTSxlQUFlLENBQUM7O0FBR3pEOzs7O0dBSUc7QUFFSCxNQUFNLE9BQWdCLFlBQVk7SUFDOUIsT0FBTyxHQUFHLEtBQUssQ0FBQyxRQUFRLEVBQXlCLENBQUM7SUFFbEQsSUFBSSxLQUFLLEtBQUssT0FBTyxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQztJQUM1QyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDO0lBQzVDLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDLE9BQTRCLENBQUMsQ0FBQyxDQUFDO0lBQ3JFLElBQUksU0FBUyxLQUFLLE9BQU8sSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUErQixDQUFDLENBQUMsQ0FBQztJQUV4RSx1QkFBdUI7SUFDZCxLQUFLLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQztJQUVwRDs7O09BR0c7SUFDSCxNQUFNO1FBQ0YsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2pDLENBQUM7SUFFRCxRQUFRLENBQUMsS0FBUTtRQUNiLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUNoQyxDQUFDO3dHQXJCaUIsWUFBWTs0RkFBWixZQUFZOzs0RkFBWixZQUFZO2tCQURqQyxTQUFTIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHtEaXJlY3RpdmUsIGNvbXB1dGVkLCBpbnB1dH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQge0ZpZWxkUmVuZGVyQ29udGV4dCwgTWF0ZXJpYWxBZGFwdGVyQ29uZmlnLCBNYXRlcmlhbFVJQWRhcHRlcn0gZnJvbSAnQGJpeW9uaWsvemlnbmFsJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogTWF0ZXJpYWwgVUkgYWRhcHTDtnLDvCBpw6dpbiB0ZW1lbCBzb3l1dCBzxLFuxLFmLlxuICogRU46IEJhc2UgYWJzdHJhY3QgY2xhc3MgZm9yIE1hdGVyaWFsIFVJIGFkYXB0ZXIuXG4gKi9cbkBEaXJlY3RpdmUoKVxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEJhc2VNYXRGaWVsZDxUPiB7XG4gICAgY29udGV4dCA9IGlucHV0LnJlcXVpcmVkPEZpZWxkUmVuZGVyQ29udGV4dDxUPj4oKTtcblxuICAgIGdldCBmaWVsZCgpIHsgcmV0dXJuIHRoaXMuY29udGV4dCgpLmZpZWxkOyB9XG4gICAgZ2V0IHN0YXRlKCkgeyByZXR1cm4gdGhpcy5jb250ZXh0KCkuc3RhdGU7IH1cbiAgICBnZXQgYWRhcHRlcigpIHsgcmV0dXJuIHRoaXMuY29udGV4dCgpLmFkYXB0ZXIgYXMgTWF0ZXJpYWxVSUFkYXB0ZXI7IH1cbiAgICBnZXQgbWF0Q29uZmlnKCkgeyByZXR1cm4gdGhpcy5hZGFwdGVyLmNvbmZpZyBhcyBNYXRlcmlhbEFkYXB0ZXJDb25maWc7IH1cblxuICAgIC8vIFJlYWt0aWYgaGF0YSBzaW55YWxpXG4gICAgcmVhZG9ubHkgZXJyb3IgPSBjb21wdXRlZCgoKSA9PiB0aGlzLnN0YXRlLmVycm9yKCkpO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEFsYW4gb2RhxJ/EsW7EsSBrYXliZXR0acSfaW5kZSAoYmx1cikgJ3RvdWNoZWQnIGR1cnVtdW51IGfDvG5jZWxsZXIuXG4gICAgICogQnUgc2F5ZWRlIHZhbGlkYXN5b24gaGF0YWxhcsSxIGfDtnLDvG7DvHIgaGFsZSBnZWxpci5cbiAgICAgKi9cbiAgICBvbkJsdXIoKTogdm9pZCB7XG4gICAgICAgIHRoaXMuc3RhdGUudG91Y2hlZC5zZXQodHJ1ZSk7XG4gICAgfVxuXG4gICAgb25DaGFuZ2UodmFsdWU6IFQpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5zdGF0ZS52YWx1ZS5zZXQodmFsdWUpO1xuICAgIH1cblxufSJdfQ==