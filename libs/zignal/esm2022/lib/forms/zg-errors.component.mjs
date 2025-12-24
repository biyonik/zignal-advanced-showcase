import { Component, ChangeDetectionStrategy, input, computed, } from '@angular/core';
import * as i0 from "@angular/core";
/**
 * TR: Field hatalarını gösteren bileşen.
 * Hem Angular Forms hem de Zignal FieldValue ile çalışır.
 */
export class ZgErrorsComponent {
    /**
     * TR: Zignal FieldValue state (Öncelikli)
     */
    state = input();
    /**
     * TR: Angular Form control (Alternatif)
     */
    control = input();
    /**
     * TR: Hata gösterilsin mi?
     */
    shouldShow = computed(() => {
        // Zignal state varsa
        const state = this.state();
        if (state) {
            return state.touched() && !state.valid();
        }
        // Angular control varsa
        const control = this.control();
        if (control) {
            return control.touched && control.invalid;
        }
        return false;
    });
    /**
     * TR: Hata metni
     */
    errorText = computed(() => {
        // Zignal state'den al (öncelikli)
        const state = this.state();
        if (state) {
            return state.error();
        }
        // Angular control'den al
        const control = this.control();
        if (control?.errors) {
            return this.extractAngularError(control.errors);
        }
        return null;
    });
    extractAngularError(errors) {
        const firstError = Object.values(errors)[0];
        if (typeof firstError === 'object' && firstError && 'message' in firstError) {
            return firstError.message;
        }
        // Standart Angular hata mesajları
        if (errors['required'])
            return 'Bu alan zorunludur';
        if (errors['email'])
            return 'Geçerli bir e-posta adresi giriniz';
        if (errors['minlength']) {
            const { requiredLength } = errors['minlength'];
            return `En az ${requiredLength} karakter olmalıdır`;
        }
        if (errors['maxlength']) {
            const { requiredLength } = errors['maxlength'];
            return `En fazla ${requiredLength} karakter olmalıdır`;
        }
        if (errors['min']) {
            const { min } = errors['min'];
            return `En az ${min} olmalıdır`;
        }
        if (errors['max']) {
            const { max } = errors['max'];
            return `En fazla ${max} olmalıdır`;
        }
        return 'Geçersiz değer';
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgErrorsComponent, isStandalone: true, selector: "zg-errors", inputs: { state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: false, transformFunction: null }, control: { classPropertyName: "control", publicName: "control", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `
        @if (shouldShow() && errorText()) {
            <div class="zg-error" role="alert">
                {{ errorText() }}
            </div>
        }
    `, isInline: true, styles: [".zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}\n"], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-errors', standalone: true, imports: [], template: `
        @if (shouldShow() && errorText()) {
            <div class="zg-error" role="alert">
                {{ errorText() }}
            </div>
        }
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [".zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZXJyb3JzLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZm9ybXMvemctZXJyb3JzLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQ0gsU0FBUyxFQUNULHVCQUF1QixFQUN2QixLQUFLLEVBQ0wsUUFBUSxHQUNYLE1BQU0sZUFBZSxDQUFDOztBQUl2Qjs7O0dBR0c7QUFxQkgsTUFBTSxPQUFPLGlCQUFpQjtJQUMxQjs7T0FFRztJQUNNLEtBQUssR0FBRyxLQUFLLEVBQXVCLENBQUM7SUFFOUM7O09BRUc7SUFDTSxPQUFPLEdBQUcsS0FBSyxFQUEwQixDQUFDO0lBRW5EOztPQUVHO0lBQ00sVUFBVSxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUU7UUFDaEMscUJBQXFCO1FBQ3JCLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUMzQixJQUFJLEtBQUssRUFBRSxDQUFDO1lBQ1IsT0FBTyxLQUFLLENBQUMsT0FBTyxFQUFFLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDN0MsQ0FBQztRQUVELHdCQUF3QjtRQUN4QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7UUFDL0IsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNWLE9BQU8sT0FBTyxDQUFDLE9BQU8sSUFBSSxPQUFPLENBQUMsT0FBTyxDQUFDO1FBQzlDLENBQUM7UUFFRCxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDLENBQUMsQ0FBQztJQUVIOztPQUVHO0lBQ00sU0FBUyxHQUFHLFFBQVEsQ0FBQyxHQUFrQixFQUFFO1FBQzlDLGtDQUFrQztRQUNsQyxNQUFNLEtBQUssR0FBRyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUM7UUFDM0IsSUFBSSxLQUFLLEVBQUUsQ0FBQztZQUNSLE9BQU8sS0FBSyxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3pCLENBQUM7UUFFRCx5QkFBeUI7UUFDekIsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLE9BQU8sRUFBRSxDQUFDO1FBQy9CLElBQUksT0FBTyxFQUFFLE1BQU0sRUFBRSxDQUFDO1lBQ2xCLE9BQU8sSUFBSSxDQUFDLG1CQUFtQixDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUNwRCxDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDaEIsQ0FBQyxDQUFDLENBQUM7SUFFSyxtQkFBbUIsQ0FBQyxNQUErQjtRQUN2RCxNQUFNLFVBQVUsR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBRTVDLElBQUksT0FBTyxVQUFVLEtBQUssUUFBUSxJQUFJLFVBQVUsSUFBSSxTQUFTLElBQUksVUFBVSxFQUFFLENBQUM7WUFDMUUsT0FBUSxVQUFrQyxDQUFDLE9BQU8sQ0FBQztRQUN2RCxDQUFDO1FBRUQsa0NBQWtDO1FBQ2xDLElBQUksTUFBTSxDQUFDLFVBQVUsQ0FBQztZQUFFLE9BQU8sb0JBQW9CLENBQUM7UUFDcEQsSUFBSSxNQUFNLENBQUMsT0FBTyxDQUFDO1lBQUUsT0FBTyxvQ0FBb0MsQ0FBQztRQUNqRSxJQUFJLE1BQU0sQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO1lBQ3RCLE1BQU0sRUFBRSxjQUFjLEVBQUUsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUErQixDQUFDO1lBQzdFLE9BQU8sU0FBUyxjQUFjLHFCQUFxQixDQUFDO1FBQ3hELENBQUM7UUFDRCxJQUFJLE1BQU0sQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO1lBQ3RCLE1BQU0sRUFBRSxjQUFjLEVBQUUsR0FBRyxNQUFNLENBQUMsV0FBVyxDQUErQixDQUFDO1lBQzdFLE9BQU8sWUFBWSxjQUFjLHFCQUFxQixDQUFDO1FBQzNELENBQUM7UUFDRCxJQUFJLE1BQU0sQ0FBQyxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ2hCLE1BQU0sRUFBRSxHQUFHLEVBQUUsR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFvQixDQUFDO1lBQ2pELE9BQU8sU0FBUyxHQUFHLFlBQVksQ0FBQztRQUNwQyxDQUFDO1FBQ0QsSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztZQUNoQixNQUFNLEVBQUUsR0FBRyxFQUFFLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBb0IsQ0FBQztZQUNqRCxPQUFPLFlBQVksR0FBRyxZQUFZLENBQUM7UUFDdkMsQ0FBQztRQUVELE9BQU8sZ0JBQWdCLENBQUM7SUFDNUIsQ0FBQzt3R0E3RVEsaUJBQWlCOzRGQUFqQixpQkFBaUIsdVVBaEJoQjs7Ozs7O0tBTVQ7OzRGQVVRLGlCQUFpQjtrQkFwQjdCLFNBQVM7K0JBQ0ksV0FBVyxjQUNULElBQUksV0FDUCxFQUFFLFlBQ0Q7Ozs7OztLQU1ULG1CQVFnQix1QkFBdUIsQ0FBQyxNQUFNIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHtcclxuICAgIENvbXBvbmVudCxcclxuICAgIENoYW5nZURldGVjdGlvblN0cmF0ZWd5LFxyXG4gICAgaW5wdXQsXHJcbiAgICBjb21wdXRlZCxcclxufSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgQWJzdHJhY3RDb250cm9sIH0gZnJvbSAnQGFuZ3VsYXIvZm9ybXMnO1xyXG5pbXBvcnQgeyBGaWVsZFZhbHVlIH0gZnJvbSAnLi4vY29yZS9pbnRlcmZhY2VzJztcclxuXHJcbi8qKlxyXG4gKiBUUjogRmllbGQgaGF0YWxhcsSxbsSxIGfDtnN0ZXJlbiBiaWxlxZ9lbi5cclxuICogSGVtIEFuZ3VsYXIgRm9ybXMgaGVtIGRlIFppZ25hbCBGaWVsZFZhbHVlIGlsZSDDp2FsxLHFn8Sxci5cclxuICovXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1lcnJvcnMnLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIGltcG9ydHM6IFtdLFxyXG4gICAgdGVtcGxhdGU6IGBcclxuICAgICAgICBAaWYgKHNob3VsZFNob3coKSAmJiBlcnJvclRleHQoKSkge1xyXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctZXJyb3JcIiByb2xlPVwiYWxlcnRcIj5cclxuICAgICAgICAgICAgICAgIHt7IGVycm9yVGV4dCgpIH19XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIH1cclxuICAgIGAsXHJcbiAgICBzdHlsZXM6IFtgXHJcbiAgICAgICAgLnpnLWVycm9yIHtcclxuICAgICAgICAgICAgY29sb3I6ICNkYzI2MjY7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcclxuICAgICAgICAgICAgbWFyZ2luLXRvcDogMC4yNXJlbTtcclxuICAgICAgICB9XHJcbiAgICBgXSxcclxuICAgIGNoYW5nZURldGVjdGlvbjogQ2hhbmdlRGV0ZWN0aW9uU3RyYXRlZ3kuT25QdXNoLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdFcnJvcnNDb21wb25lbnQge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogWmlnbmFsIEZpZWxkVmFsdWUgc3RhdGUgKMOWbmNlbGlrbGkpXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IHN0YXRlID0gaW5wdXQ8RmllbGRWYWx1ZTx1bmtub3duPj4oKTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBbmd1bGFyIEZvcm0gY29udHJvbCAoQWx0ZXJuYXRpZilcclxuICAgICAqL1xyXG4gICAgcmVhZG9ubHkgY29udHJvbCA9IGlucHV0PEFic3RyYWN0Q29udHJvbCB8IG51bGw+KCk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogSGF0YSBnw7ZzdGVyaWxzaW4gbWk/XHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IHNob3VsZFNob3cgPSBjb21wdXRlZCgoKSA9PiB7XHJcbiAgICAgICAgLy8gWmlnbmFsIHN0YXRlIHZhcnNhXHJcbiAgICAgICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlKCk7XHJcbiAgICAgICAgaWYgKHN0YXRlKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBzdGF0ZS50b3VjaGVkKCkgJiYgIXN0YXRlLnZhbGlkKCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBBbmd1bGFyIGNvbnRyb2wgdmFyc2FcclxuICAgICAgICBjb25zdCBjb250cm9sID0gdGhpcy5jb250cm9sKCk7XHJcbiAgICAgICAgaWYgKGNvbnRyb2wpIHtcclxuICAgICAgICAgICAgcmV0dXJuIGNvbnRyb2wudG91Y2hlZCAmJiBjb250cm9sLmludmFsaWQ7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gZmFsc2U7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBIYXRhIG1ldG5pXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IGVycm9yVGV4dCA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgfCBudWxsID0+IHtcclxuICAgICAgICAvLyBaaWduYWwgc3RhdGUnZGVuIGFsICjDtm5jZWxpa2xpKVxyXG4gICAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5zdGF0ZSgpO1xyXG4gICAgICAgIGlmIChzdGF0ZSkge1xyXG4gICAgICAgICAgICByZXR1cm4gc3RhdGUuZXJyb3IoKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIEFuZ3VsYXIgY29udHJvbCdkZW4gYWxcclxuICAgICAgICBjb25zdCBjb250cm9sID0gdGhpcy5jb250cm9sKCk7XHJcbiAgICAgICAgaWYgKGNvbnRyb2w/LmVycm9ycykge1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5leHRyYWN0QW5ndWxhckVycm9yKGNvbnRyb2wuZXJyb3JzKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcHJpdmF0ZSBleHRyYWN0QW5ndWxhckVycm9yKGVycm9yczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiBzdHJpbmcge1xyXG4gICAgICAgIGNvbnN0IGZpcnN0RXJyb3IgPSBPYmplY3QudmFsdWVzKGVycm9ycylbMF07XHJcblxyXG4gICAgICAgIGlmICh0eXBlb2YgZmlyc3RFcnJvciA9PT0gJ29iamVjdCcgJiYgZmlyc3RFcnJvciAmJiAnbWVzc2FnZScgaW4gZmlyc3RFcnJvcikge1xyXG4gICAgICAgICAgICByZXR1cm4gKGZpcnN0RXJyb3IgYXMgeyBtZXNzYWdlOiBzdHJpbmcgfSkubWVzc2FnZTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFN0YW5kYXJ0IEFuZ3VsYXIgaGF0YSBtZXNhamxhcsSxXHJcbiAgICAgICAgaWYgKGVycm9yc1sncmVxdWlyZWQnXSkgcmV0dXJuICdCdSBhbGFuIHpvcnVubHVkdXInO1xyXG4gICAgICAgIGlmIChlcnJvcnNbJ2VtYWlsJ10pIHJldHVybiAnR2XDp2VybGkgYmlyIGUtcG9zdGEgYWRyZXNpIGdpcmluaXonO1xyXG4gICAgICAgIGlmIChlcnJvcnNbJ21pbmxlbmd0aCddKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHsgcmVxdWlyZWRMZW5ndGggfSA9IGVycm9yc1snbWlubGVuZ3RoJ10gYXMgeyByZXF1aXJlZExlbmd0aDogbnVtYmVyIH07XHJcbiAgICAgICAgICAgIHJldHVybiBgRW4gYXogJHtyZXF1aXJlZExlbmd0aH0ga2FyYWt0ZXIgb2xtYWzEsWTEsXJgO1xyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoZXJyb3JzWydtYXhsZW5ndGgnXSkge1xyXG4gICAgICAgICAgICBjb25zdCB7IHJlcXVpcmVkTGVuZ3RoIH0gPSBlcnJvcnNbJ21heGxlbmd0aCddIGFzIHsgcmVxdWlyZWRMZW5ndGg6IG51bWJlciB9O1xyXG4gICAgICAgICAgICByZXR1cm4gYEVuIGZhemxhICR7cmVxdWlyZWRMZW5ndGh9IGthcmFrdGVyIG9sbWFsxLFkxLFyYDtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKGVycm9yc1snbWluJ10pIHtcclxuICAgICAgICAgICAgY29uc3QgeyBtaW4gfSA9IGVycm9yc1snbWluJ10gYXMgeyBtaW46IG51bWJlciB9O1xyXG4gICAgICAgICAgICByZXR1cm4gYEVuIGF6ICR7bWlufSBvbG1hbMSxZMSxcmA7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmIChlcnJvcnNbJ21heCddKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHsgbWF4IH0gPSBlcnJvcnNbJ21heCddIGFzIHsgbWF4OiBudW1iZXIgfTtcclxuICAgICAgICAgICAgcmV0dXJuIGBFbiBmYXpsYSAke21heH0gb2xtYWzEsWTEsXJgO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuICdHZcOnZXJzaXogZGXEn2VyJztcclxuICAgIH1cclxufVxyXG4iXX0=