import { Component, Input, ChangeDetectionStrategy, } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Field hatalarını gösteren bileşen.
 * Hem Angular Forms hem de Zignal FieldValue ile çalışır.
 *
 * EN: Component that displays field errors.
 * Works with both Angular Forms and Zignal FieldValue.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Field hatalarını gösteren bileşen.
 *
 * EN: Component that displays field errors.
 *
 * @example
 * ```html
 * <!-- Angular Forms ile -->
 * <input formControlName="email" />
 * <zg-errors [control]="form.get('email')" />
 *
 * <!-- Field ile -->
 * <input [zgField]="emailField" />
 * <zg-errors [field]="emailField" [state]="emailState" />
 * ```
 */
export class ZgErrorsComponent {
    /**
     * TR: Angular Form control.
     *
     * EN: Angular Form control.
     */
    control;
    /**
     * TR: Zignal field.
     *
     * EN: Zignal field.
     */
    field;
    /**
     * TR: Hata mesajını hesaplar.
     *
     * EN: Calculates error message.
     */
    get errorMessage() {
        // TR: Angular control varsa ondan al
        // EN: Get from Angular control if exists
        if (this.control) {
            if (!this.control.touched || !this.control.errors) {
                return null;
            }
            const firstError = Object.values(this.control.errors)[0];
            if (typeof firstError === 'object' && 'message' in firstError) {
                return firstError.message;
            }
            // TR: Standart Angular hataları
            // EN: Standard Angular errors
            if (this.control.errors['required']) {
                return 'Bu alan zorunludur';
            }
            if (this.control.errors['email']) {
                return 'Geçerli bir e-posta adresi giriniz';
            }
            if (this.control.errors['minlength']) {
                const { requiredLength } = this.control.errors['minlength'];
                return `En az ${requiredLength} karakter olmalıdır`;
            }
            if (this.control.errors['maxlength']) {
                const { requiredLength } = this.control.errors['maxlength'];
                return `En fazla ${requiredLength} karakter olmalıdır`;
            }
            if (this.control.errors['min']) {
                const { min } = this.control.errors['min'];
                return `En az ${min} olmalıdır`;
            }
            if (this.control.errors['max']) {
                const { max } = this.control.errors['max'];
                return `En fazla ${max} olmalıdır`;
            }
            return 'Geçersiz değer';
        }
        return null;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgErrorsComponent, isStandalone: true, selector: "zg-errors", inputs: { control: "control", field: "field" }, ngImport: i0, template: `
    @if (errorMessage) {
      <div class="zg-error" role="alert">
        {{ errorMessage }}
      </div>
    }
  `, isInline: true, styles: [".zg-error{color:#dc2626;font-size:.875rem;margin-top:.25rem}\n"], dependencies: [{ kind: "ngmodule", type: CommonModule }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-errors', standalone: true, imports: [CommonModule], template: `
    @if (errorMessage) {
      <div class="zg-error" role="alert">
        {{ errorMessage }}
      </div>
    }
  `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [".zg-error{color:#dc2626;font-size:.875rem;margin-top:.25rem}\n"] }]
        }], propDecorators: { control: [{
                type: Input
            }], field: [{
                type: Input
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZXJyb3JzLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZm9ybXMvemctZXJyb3JzLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQ0wsU0FBUyxFQUNULEtBQUssRUFDTCx1QkFBdUIsR0FFeEIsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLGlCQUFpQixDQUFDOztBQUkvQzs7Ozs7Ozs7OztHQVVHO0FBRUg7Ozs7Ozs7Ozs7Ozs7OztHQWVHO0FBcUJILE1BQU0sT0FBTyxpQkFBaUI7SUFDNUI7Ozs7T0FJRztJQUNNLE9BQU8sQ0FBMEI7SUFFMUM7Ozs7T0FJRztJQUNNLEtBQUssQ0FBbUI7SUFFakM7Ozs7T0FJRztJQUNILElBQUksWUFBWTtRQUNkLHFDQUFxQztRQUNyQyx5Q0FBeUM7UUFDekMsSUFBSSxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDakIsSUFBSSxDQUFDLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxJQUFJLENBQUMsSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLEVBQUUsQ0FBQztnQkFDbEQsT0FBTyxJQUFJLENBQUM7WUFDZCxDQUFDO1lBRUQsTUFBTSxVQUFVLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1lBQ3pELElBQUksT0FBTyxVQUFVLEtBQUssUUFBUSxJQUFJLFNBQVMsSUFBSSxVQUFVLEVBQUUsQ0FBQztnQkFDOUQsT0FBTyxVQUFVLENBQUMsT0FBaUIsQ0FBQztZQUN0QyxDQUFDO1lBRUQsZ0NBQWdDO1lBQ2hDLDhCQUE4QjtZQUM5QixJQUFJLElBQUksQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLFVBQVUsQ0FBQyxFQUFFLENBQUM7Z0JBQ3BDLE9BQU8sb0JBQW9CLENBQUM7WUFDOUIsQ0FBQztZQUNELElBQUksSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLEVBQUUsQ0FBQztnQkFDakMsT0FBTyxvQ0FBb0MsQ0FBQztZQUM5QyxDQUFDO1lBQ0QsSUFBSSxJQUFJLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxXQUFXLENBQUMsRUFBRSxDQUFDO2dCQUNyQyxNQUFNLEVBQUUsY0FBYyxFQUFFLEdBQUcsSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsV0FBVyxDQUFDLENBQUM7Z0JBQzVELE9BQU8sU0FBUyxjQUFjLHFCQUFxQixDQUFDO1lBQ3RELENBQUM7WUFDRCxJQUFJLElBQUksQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7Z0JBQ3JDLE1BQU0sRUFBRSxjQUFjLEVBQUUsR0FBRyxJQUFJLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxXQUFXLENBQUMsQ0FBQztnQkFDNUQsT0FBTyxZQUFZLGNBQWMscUJBQXFCLENBQUM7WUFDekQsQ0FBQztZQUNELElBQUksSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDL0IsTUFBTSxFQUFFLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUMzQyxPQUFPLFNBQVMsR0FBRyxZQUFZLENBQUM7WUFDbEMsQ0FBQztZQUNELElBQUksSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQztnQkFDL0IsTUFBTSxFQUFFLEdBQUcsRUFBRSxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUMzQyxPQUFPLFlBQVksR0FBRyxZQUFZLENBQUM7WUFDckMsQ0FBQztZQUVELE9BQU8sZ0JBQWdCLENBQUM7UUFDMUIsQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2QsQ0FBQzt3R0E5RFUsaUJBQWlCOzRGQUFqQixpQkFBaUIscUhBaEJsQjs7Ozs7O0dBTVQsdUlBUFMsWUFBWTs7NEZBaUJYLGlCQUFpQjtrQkFwQjdCLFNBQVM7K0JBQ0UsV0FBVyxjQUNULElBQUksV0FDUCxDQUFDLFlBQVksQ0FBQyxZQUNiOzs7Ozs7R0FNVCxtQkFRZ0IsdUJBQXVCLENBQUMsTUFBTTs4QkFRdEMsT0FBTztzQkFBZixLQUFLO2dCQU9HLEtBQUs7c0JBQWIsS0FBSyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7XG4gIENvbXBvbmVudCxcbiAgSW5wdXQsXG4gIENoYW5nZURldGVjdGlvblN0cmF0ZWd5LFxuXG59IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHsgQ29tbW9uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvY29tbW9uJztcbmltcG9ydCB7IEFic3RyYWN0Q29udHJvbCB9IGZyb20gJ0Bhbmd1bGFyL2Zvcm1zJztcbmltcG9ydCB7IElGaWVsZCB9IGZyb20gJy4uL2NvcmUvaW50ZXJmYWNlcyc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IEZpZWxkIGhhdGFsYXLEsW7EsSBnw7ZzdGVyZW4gYmlsZcWfZW4uXG4gKiBIZW0gQW5ndWxhciBGb3JtcyBoZW0gZGUgWmlnbmFsIEZpZWxkVmFsdWUgaWxlIMOnYWzEscWfxLFyLlxuICpcbiAqIEVOOiBDb21wb25lbnQgdGhhdCBkaXNwbGF5cyBmaWVsZCBlcnJvcnMuXG4gKiBXb3JrcyB3aXRoIGJvdGggQW5ndWxhciBGb3JtcyBhbmQgWmlnbmFsIEZpZWxkVmFsdWUuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEZpZWxkIGhhdGFsYXLEsW7EsSBnw7ZzdGVyZW4gYmlsZcWfZW4uXG4gKlxuICogRU46IENvbXBvbmVudCB0aGF0IGRpc3BsYXlzIGZpZWxkIGVycm9ycy5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgaHRtbFxuICogPCEtLSBBbmd1bGFyIEZvcm1zIGlsZSAtLT5cbiAqIDxpbnB1dCBmb3JtQ29udHJvbE5hbWU9XCJlbWFpbFwiIC8+XG4gKiA8emctZXJyb3JzIFtjb250cm9sXT1cImZvcm0uZ2V0KCdlbWFpbCcpXCIgLz5cbiAqXG4gKiA8IS0tIEZpZWxkIGlsZSAtLT5cbiAqIDxpbnB1dCBbemdGaWVsZF09XCJlbWFpbEZpZWxkXCIgLz5cbiAqIDx6Zy1lcnJvcnMgW2ZpZWxkXT1cImVtYWlsRmllbGRcIiBbc3RhdGVdPVwiZW1haWxTdGF0ZVwiIC8+XG4gKiBgYGBcbiAqL1xuQENvbXBvbmVudCh7XG4gIHNlbGVjdG9yOiAnemctZXJyb3JzJyxcbiAgc3RhbmRhbG9uZTogdHJ1ZSxcbiAgaW1wb3J0czogW0NvbW1vbk1vZHVsZV0sXG4gIHRlbXBsYXRlOiBgXG4gICAgQGlmIChlcnJvck1lc3NhZ2UpIHtcbiAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1lcnJvclwiIHJvbGU9XCJhbGVydFwiPlxuICAgICAgICB7eyBlcnJvck1lc3NhZ2UgfX1cbiAgICAgIDwvZGl2PlxuICAgIH1cbiAgYCxcbiAgc3R5bGVzOiBbYFxuICAgIC56Zy1lcnJvciB7XG4gICAgICBjb2xvcjogI2RjMjYyNjtcbiAgICAgIGZvbnQtc2l6ZTogMC44NzVyZW07XG4gICAgICBtYXJnaW4tdG9wOiAwLjI1cmVtO1xuICAgIH1cbiAgYF0sXG4gIGNoYW5nZURldGVjdGlvbjogQ2hhbmdlRGV0ZWN0aW9uU3RyYXRlZ3kuT25QdXNoLFxufSlcbmV4cG9ydCBjbGFzcyBaZ0Vycm9yc0NvbXBvbmVudCB7XG4gIC8qKlxuICAgKiBUUjogQW5ndWxhciBGb3JtIGNvbnRyb2wuXG4gICAqXG4gICAqIEVOOiBBbmd1bGFyIEZvcm0gY29udHJvbC5cbiAgICovXG4gIEBJbnB1dCgpIGNvbnRyb2w/OiBBYnN0cmFjdENvbnRyb2wgfCBudWxsO1xuXG4gIC8qKlxuICAgKiBUUjogWmlnbmFsIGZpZWxkLlxuICAgKlxuICAgKiBFTjogWmlnbmFsIGZpZWxkLlxuICAgKi9cbiAgQElucHV0KCkgZmllbGQ/OiBJRmllbGQ8dW5rbm93bj47XG5cbiAgLyoqXG4gICAqIFRSOiBIYXRhIG1lc2FqxLFuxLEgaGVzYXBsYXIuXG4gICAqXG4gICAqIEVOOiBDYWxjdWxhdGVzIGVycm9yIG1lc3NhZ2UuXG4gICAqL1xuICBnZXQgZXJyb3JNZXNzYWdlKCk6IHN0cmluZyB8IG51bGwge1xuICAgIC8vIFRSOiBBbmd1bGFyIGNvbnRyb2wgdmFyc2Egb25kYW4gYWxcbiAgICAvLyBFTjogR2V0IGZyb20gQW5ndWxhciBjb250cm9sIGlmIGV4aXN0c1xuICAgIGlmICh0aGlzLmNvbnRyb2wpIHtcbiAgICAgIGlmICghdGhpcy5jb250cm9sLnRvdWNoZWQgfHwgIXRoaXMuY29udHJvbC5lcnJvcnMpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGZpcnN0RXJyb3IgPSBPYmplY3QudmFsdWVzKHRoaXMuY29udHJvbC5lcnJvcnMpWzBdO1xuICAgICAgaWYgKHR5cGVvZiBmaXJzdEVycm9yID09PSAnb2JqZWN0JyAmJiAnbWVzc2FnZScgaW4gZmlyc3RFcnJvcikge1xuICAgICAgICByZXR1cm4gZmlyc3RFcnJvci5tZXNzYWdlIGFzIHN0cmluZztcbiAgICAgIH1cblxuICAgICAgLy8gVFI6IFN0YW5kYXJ0IEFuZ3VsYXIgaGF0YWxhcsSxXG4gICAgICAvLyBFTjogU3RhbmRhcmQgQW5ndWxhciBlcnJvcnNcbiAgICAgIGlmICh0aGlzLmNvbnRyb2wuZXJyb3JzWydyZXF1aXJlZCddKSB7XG4gICAgICAgIHJldHVybiAnQnUgYWxhbiB6b3J1bmx1ZHVyJztcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbnRyb2wuZXJyb3JzWydlbWFpbCddKSB7XG4gICAgICAgIHJldHVybiAnR2XDp2VybGkgYmlyIGUtcG9zdGEgYWRyZXNpIGdpcmluaXonO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY29udHJvbC5lcnJvcnNbJ21pbmxlbmd0aCddKSB7XG4gICAgICAgIGNvbnN0IHsgcmVxdWlyZWRMZW5ndGggfSA9IHRoaXMuY29udHJvbC5lcnJvcnNbJ21pbmxlbmd0aCddO1xuICAgICAgICByZXR1cm4gYEVuIGF6ICR7cmVxdWlyZWRMZW5ndGh9IGthcmFrdGVyIG9sbWFsxLFkxLFyYDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbnRyb2wuZXJyb3JzWydtYXhsZW5ndGgnXSkge1xuICAgICAgICBjb25zdCB7IHJlcXVpcmVkTGVuZ3RoIH0gPSB0aGlzLmNvbnRyb2wuZXJyb3JzWydtYXhsZW5ndGgnXTtcbiAgICAgICAgcmV0dXJuIGBFbiBmYXpsYSAke3JlcXVpcmVkTGVuZ3RofSBrYXJha3RlciBvbG1hbMSxZMSxcmA7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jb250cm9sLmVycm9yc1snbWluJ10pIHtcbiAgICAgICAgY29uc3QgeyBtaW4gfSA9IHRoaXMuY29udHJvbC5lcnJvcnNbJ21pbiddO1xuICAgICAgICByZXR1cm4gYEVuIGF6ICR7bWlufSBvbG1hbMSxZMSxcmA7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jb250cm9sLmVycm9yc1snbWF4J10pIHtcbiAgICAgICAgY29uc3QgeyBtYXggfSA9IHRoaXMuY29udHJvbC5lcnJvcnNbJ21heCddO1xuICAgICAgICByZXR1cm4gYEVuIGZhemxhICR7bWF4fSBvbG1hbMSxZMSxcmA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiAnR2XDp2Vyc2l6IGRlxJ9lcic7XG4gICAgfVxuXG4gICAgcmV0dXJuIG51bGw7XG4gIH1cbn1cbiJdfQ==