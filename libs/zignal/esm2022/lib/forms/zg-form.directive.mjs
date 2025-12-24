import { Directive, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl, } from '@angular/forms';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: FormSchema'dan otomatik Angular FormGroup oluşturan directive.
 * Zod validasyonlarını Angular validators'a dönüştürür.
 *
 * EN: Directive that automatically creates Angular FormGroup from FormSchema.
 * Converts Zod validations to Angular validators.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Zod schema'yı Angular validator fonksiyonuna dönüştürür.
 *
 * EN: Converts Zod schema to Angular validator function.
 *
 * @param field - TR: Zignal field / EN: Zignal field
 * @returns TR: Angular validator fonksiyonu / EN: Angular validator function
 */
export function zodValidator(field) {
    return (control) => {
        const result = field.schema().safeParse(control.value);
        if (result.success) {
            return null;
        }
        const errors = {};
        // TR: Zod'da hata dizisi 'issues' property'sinde bulunur
        // EN: In Zod, error array is in 'issues' property
        const zodIssues = result.error?.issues ?? [];
        for (const issue of zodIssues) {
            errors[issue.code || 'zodError'] = {
                message: issue.message,
                path: issue.path,
            };
        }
        return Object.keys(errors).length > 0 ? errors : null;
    };
}
/**
 * TR: FormSchema'dan Angular FormGroup oluşturan yardımcı fonksiyon.
 *
 * EN: Helper function to create Angular FormGroup from FormSchema.
 *
 * @param schema - TR: Zignal FormSchema / EN: Zignal FormSchema
 * @param initialValues - TR: Başlangıç değerleri / EN: Initial values
 * @returns TR: Angular FormGroup / EN: Angular FormGroup
 *
 * @example
 * ```typescript
 * const userSchema = new FormSchema<UserForm>([
 *   new StringField('email', 'E-posta', { required: true, email: true }),
 *   new NumberField('age', 'Yaş', { min: 18 })
 * ]);
 *
 * const form = createFormGroup(userSchema, { email: '', age: null });
 * ```
 */
export function createFormGroup(schema, initialValues) {
    const controls = {};
    for (const field of schema.getFields()) {
        const initialValue = initialValues?.[field.name] ?? null;
        controls[field.name] = new FormControl(initialValue, {
            validators: [zodValidator(field)],
            updateOn: 'change',
        });
    }
    return new FormGroup(controls);
}
/**
 * TR: FormGroup'u FormSchema ile senkronize tutan directive.
 *
 * EN: Directive that keeps FormGroup synchronized with FormSchema.
 *
 * @example
 * ```html
 * <form [zgForm]="userSchema" (formReady)="onFormReady($event)">
 *   <input formControlName="email" />
 *   <input formControlName="age" type="number" />
 *   <button type="submit">Kaydet</button>
 * </form>
 * ```
 */
export class ZgFormDirective {
    /**
     * TR: Bağlanacak FormSchema.
   *
   * EN: FormSchema to bind.
   */
    schema;
    /**
     * TR: Başlangıç değerleri.
     *
     * EN: Initial values.
     */
    initialValues;
    /**
     * TR: FormGroup hazır olduğunda emit edilir.
     *
     * EN: Emitted when FormGroup is ready.
     */
    formReady = new EventEmitter();
    /**
     * TR: Form submit edildiğinde emit edilir (valid ise).
     *
     * EN: Emitted when form is submitted (if valid).
     */
    formSubmit = new EventEmitter();
    /**
     * TR: Oluşturulan FormGroup.
     *
     * EN: Created FormGroup.
     */
    formGroup;
    /**
     * TR: Zignal FormState.
     *
     * EN: Zignal FormState.
     */
    formState;
    ngOnInit() {
        this.initializeForm();
    }
    /**
     * TR: Form'u initialize eder.
     *
     * EN: Initializes the form.
     */
    initializeForm() {
        // TR: Angular FormGroup oluştur
        // EN: Create Angular FormGroup
        this.formGroup = createFormGroup(this.schema, this.initialValues);
        // TR: Zignal FormState oluştur
        // EN: Create Zignal FormState
        this.formState = this.schema.createForm(this.initialValues);
        // TR: FormGroup'u emit et
        // EN: Emit FormGroup
        this.formReady.emit(this.formGroup);
    }
    /**
     * TR: Form'u submit eder.
     *
     * EN: Submits the form.
     */
    submit() {
        if (this.formGroup.valid) {
            this.formSubmit.emit(this.formGroup.value);
        }
        else {
            this.markAllAsTouched();
        }
    }
    /**
     * TR: Tüm alanları touched olarak işaretler.
     *
     * EN: Marks all fields as touched.
     */
    markAllAsTouched() {
        Object.values(this.formGroup.controls).forEach((control) => {
            control.markAsTouched();
        });
    }
    /**
     * TR: Form'u sıfırlar.
     *
     * EN: Resets the form.
     */
    reset(values) {
        this.formGroup.reset(values ?? this.initialValues);
    }
    /**
     * TR: Belirli bir alanın hata mesajını döner.
     *
     * EN: Returns error message for a specific field.
     */
    getErrorMessage(fieldName) {
        const control = this.formGroup.get(fieldName);
        if (!control || !control.errors || !control.touched) {
            return null;
        }
        const firstError = Object.values(control.errors)[0];
        if (typeof firstError === 'object' && 'message' in firstError) {
            return firstError.message;
        }
        return 'Geçersiz değer';
    }
    /**
     * TR: Form'un valid olup olmadığını döner.
     *
     * EN: Returns whether form is valid.
     */
    get isValid() {
        return this.formGroup.valid;
    }
    /**
     * TR: Form değerlerini döner.
     *
     * EN: Returns form values.
     */
    get values() {
        return this.formGroup.value;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "17.3.12", type: ZgFormDirective, isStandalone: true, selector: "[zgForm]", inputs: { schema: ["zgForm", "schema"], initialValues: "initialValues" }, outputs: { formReady: "formReady", formSubmit: "formSubmit" }, exportAs: ["zgForm"], ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[zgForm]',
                    standalone: true,
                    exportAs: 'zgForm',
                }]
        }], propDecorators: { schema: [{
                type: Input,
                args: [{ required: true, alias: 'zgForm' }]
            }], initialValues: [{
                type: Input
            }], formReady: [{
                type: Output
            }], formSubmit: [{
                type: Output
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZm9ybS5kaXJlY3RpdmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2Zvcm1zL3pnLWZvcm0uZGlyZWN0aXZlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFDTCxTQUFTLEVBQ1QsS0FBSyxFQUNMLE1BQU0sRUFDTixZQUFZLEVBRWIsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxFQUNMLFNBQVMsRUFDVCxXQUFXLEdBR1osTUFBTSxnQkFBZ0IsQ0FBQzs7QUFJeEI7Ozs7Ozs7Ozs7R0FVRztBQUVIOzs7Ozs7O0dBT0c7QUFDSCxNQUFNLFVBQVUsWUFBWSxDQUFJLEtBQWdCO0lBQzlDLE9BQU8sQ0FBQyxPQUF3QixFQUEyQixFQUFFO1FBQzNELE1BQU0sTUFBTSxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBRXZELElBQUksTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQ25CLE9BQU8sSUFBSSxDQUFDO1FBQ2QsQ0FBQztRQUVELE1BQU0sTUFBTSxHQUFxQixFQUFFLENBQUM7UUFDcEMseURBQXlEO1FBQ3pELGtEQUFrRDtRQUNsRCxNQUFNLFNBQVMsR0FBRyxNQUFNLENBQUMsS0FBSyxFQUFFLE1BQU0sSUFBSSxFQUFFLENBQUM7UUFFN0MsS0FBSyxNQUFNLEtBQUssSUFBSSxTQUFTLEVBQUUsQ0FBQztZQUM5QixNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksSUFBSSxVQUFVLENBQUMsR0FBRztnQkFDakMsT0FBTyxFQUFFLEtBQUssQ0FBQyxPQUFPO2dCQUN0QixJQUFJLEVBQUUsS0FBSyxDQUFDLElBQUk7YUFDakIsQ0FBQztRQUNKLENBQUM7UUFFRCxPQUFPLE1BQU0sQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDeEQsQ0FBQyxDQUFDO0FBQ0osQ0FBQztBQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FrQkc7QUFDSCxNQUFNLFVBQVUsZUFBZSxDQUM3QixNQUFxQixFQUNyQixhQUEwQjtJQUUxQixNQUFNLFFBQVEsR0FBZ0MsRUFBRSxDQUFDO0lBRWpELEtBQUssTUFBTSxLQUFLLElBQUksTUFBTSxDQUFDLFNBQVMsRUFBRSxFQUFFLENBQUM7UUFDdkMsTUFBTSxZQUFZLEdBQUcsYUFBYSxFQUFFLENBQUMsS0FBSyxDQUFDLElBQWUsQ0FBQyxJQUFJLElBQUksQ0FBQztRQUVwRSxRQUFRLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLElBQUksV0FBVyxDQUFDLFlBQVksRUFBRTtZQUNuRCxVQUFVLEVBQUUsQ0FBQyxZQUFZLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDakMsUUFBUSxFQUFFLFFBQVE7U0FDbkIsQ0FBQyxDQUFDO0lBQ0wsQ0FBQztJQUVELE9BQU8sSUFBSSxTQUFTLENBQUMsUUFBUSxDQUFDLENBQUM7QUFDakMsQ0FBQztBQUVEOzs7Ozs7Ozs7Ozs7O0dBYUc7QUFNSCxNQUFNLE9BQU8sZUFBZTtJQUN4Qjs7OztLQUlDO0lBQ3lDLE1BQU0sQ0FBaUI7SUFFbkU7Ozs7T0FJRztJQUNNLGFBQWEsQ0FBYztJQUVwQzs7OztPQUlHO0lBQ08sU0FBUyxHQUFHLElBQUksWUFBWSxFQUFhLENBQUM7SUFFcEQ7Ozs7T0FJRztJQUNPLFVBQVUsR0FBRyxJQUFJLFlBQVksRUFBSyxDQUFDO0lBRTdDOzs7O09BSUc7SUFDSCxTQUFTLENBQWE7SUFFdEI7Ozs7T0FJRztJQUNILFNBQVMsQ0FBZ0I7SUFFekIsUUFBUTtRQUNOLElBQUksQ0FBQyxjQUFjLEVBQUUsQ0FBQztJQUN4QixDQUFDO0lBRUQ7Ozs7T0FJRztJQUNLLGNBQWM7UUFDcEIsZ0NBQWdDO1FBQ2hDLCtCQUErQjtRQUMvQixJQUFJLENBQUMsU0FBUyxHQUFHLGVBQWUsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztRQUVsRSwrQkFBK0I7UUFDL0IsOEJBQThCO1FBQzlCLElBQUksQ0FBQyxTQUFTLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLGFBQWEsQ0FBQyxDQUFDO1FBRTVELDBCQUEwQjtRQUMxQixxQkFBcUI7UUFDckIsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxDQUFDO0lBQ3RDLENBQUM7SUFFRDs7OztPQUlHO0lBQ0gsTUFBTTtRQUNKLElBQUksSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUN6QixJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEtBQVUsQ0FBQyxDQUFDO1FBQ2xELENBQUM7YUFBTSxDQUFDO1lBQ04sSUFBSSxDQUFDLGdCQUFnQixFQUFFLENBQUM7UUFDMUIsQ0FBQztJQUNILENBQUM7SUFFRDs7OztPQUlHO0lBQ0gsZ0JBQWdCO1FBQ2QsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLFFBQVEsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxFQUFFO1lBQ3pELE9BQU8sQ0FBQyxhQUFhLEVBQUUsQ0FBQztRQUMxQixDQUFDLENBQUMsQ0FBQztJQUNMLENBQUM7SUFFRDs7OztPQUlHO0lBQ0gsS0FBSyxDQUFDLE1BQW1CO1FBQ3ZCLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLE1BQU0sSUFBSSxJQUFJLENBQUMsYUFBYSxDQUFDLENBQUM7SUFDckQsQ0FBQztJQUVEOzs7O09BSUc7SUFDSCxlQUFlLENBQUMsU0FBaUI7UUFDL0IsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsU0FBUyxDQUFDLENBQUM7UUFDOUMsSUFBSSxDQUFDLE9BQU8sSUFBSSxDQUFDLE9BQU8sQ0FBQyxNQUFNLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxFQUFFLENBQUM7WUFDcEQsT0FBTyxJQUFJLENBQUM7UUFDZCxDQUFDO1FBRUQsTUFBTSxVQUFVLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDcEQsSUFBSSxPQUFPLFVBQVUsS0FBSyxRQUFRLElBQUksU0FBUyxJQUFJLFVBQVUsRUFBRSxDQUFDO1lBQzlELE9BQU8sVUFBVSxDQUFDLE9BQU8sQ0FBQztRQUM1QixDQUFDO1FBRUQsT0FBTyxnQkFBZ0IsQ0FBQztJQUMxQixDQUFDO0lBRUQ7Ozs7T0FJRztJQUNILElBQUksT0FBTztRQUNULE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUM7SUFDOUIsQ0FBQztJQUVEOzs7O09BSUc7SUFDSCxJQUFJLE1BQU07UUFDUixPQUFPLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBVSxDQUFDO0lBQ25DLENBQUM7d0dBdElVLGVBQWU7NEZBQWYsZUFBZTs7NEZBQWYsZUFBZTtrQkFMM0IsU0FBUzttQkFBQztvQkFDVCxRQUFRLEVBQUUsVUFBVTtvQkFDcEIsVUFBVSxFQUFFLElBQUk7b0JBQ2hCLFFBQVEsRUFBRSxRQUFRO2lCQUNuQjs4QkFPNkMsTUFBTTtzQkFBakQsS0FBSzt1QkFBQyxFQUFFLFFBQVEsRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRTtnQkFPakMsYUFBYTtzQkFBckIsS0FBSztnQkFPSSxTQUFTO3NCQUFsQixNQUFNO2dCQU9HLFVBQVU7c0JBQW5CLE1BQU0iLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xuICBEaXJlY3RpdmUsXG4gIElucHV0LFxuICBPdXRwdXQsXG4gIEV2ZW50RW1pdHRlcixcbiAgT25Jbml0XG59IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHtcbiAgRm9ybUdyb3VwLFxuICBGb3JtQ29udHJvbCxcbiAgQWJzdHJhY3RDb250cm9sLFxuICBWYWxpZGF0aW9uRXJyb3JzLFxufSBmcm9tICdAYW5ndWxhci9mb3Jtcyc7XG5pbXBvcnQgeyBGb3JtU2NoZW1hLCBGb3JtU3RhdGUgfSBmcm9tICcuLi9jb3JlL2Zvcm0tc3RhdGUnO1xuaW1wb3J0IHsgSUZpZWxkIH0gZnJvbSAnLi4vY29yZS9pbnRlcmZhY2VzJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogRm9ybVNjaGVtYSdkYW4gb3RvbWF0aWsgQW5ndWxhciBGb3JtR3JvdXAgb2x1xZ90dXJhbiBkaXJlY3RpdmUuXG4gKiBab2QgdmFsaWRhc3lvbmxhcsSxbsSxIEFuZ3VsYXIgdmFsaWRhdG9ycydhIGTDtm7DvMWfdMO8csO8ci5cbiAqXG4gKiBFTjogRGlyZWN0aXZlIHRoYXQgYXV0b21hdGljYWxseSBjcmVhdGVzIEFuZ3VsYXIgRm9ybUdyb3VwIGZyb20gRm9ybVNjaGVtYS5cbiAqIENvbnZlcnRzIFpvZCB2YWxpZGF0aW9ucyB0byBBbmd1bGFyIHZhbGlkYXRvcnMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IFpvZCBzY2hlbWEnecSxIEFuZ3VsYXIgdmFsaWRhdG9yIGZvbmtzaXlvbnVuYSBkw7Zuw7zFn3TDvHLDvHIuXG4gKlxuICogRU46IENvbnZlcnRzIFpvZCBzY2hlbWEgdG8gQW5ndWxhciB2YWxpZGF0b3IgZnVuY3Rpb24uXG4gKlxuICogQHBhcmFtIGZpZWxkIC0gVFI6IFppZ25hbCBmaWVsZCAvIEVOOiBaaWduYWwgZmllbGRcbiAqIEByZXR1cm5zIFRSOiBBbmd1bGFyIHZhbGlkYXRvciBmb25rc2l5b251IC8gRU46IEFuZ3VsYXIgdmFsaWRhdG9yIGZ1bmN0aW9uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB6b2RWYWxpZGF0b3I8VD4oZmllbGQ6IElGaWVsZDxUPikge1xuICByZXR1cm4gKGNvbnRyb2w6IEFic3RyYWN0Q29udHJvbCk6IFZhbGlkYXRpb25FcnJvcnMgfCBudWxsID0+IHtcbiAgICBjb25zdCByZXN1bHQgPSBmaWVsZC5zY2hlbWEoKS5zYWZlUGFyc2UoY29udHJvbC52YWx1ZSk7XG5cbiAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IGVycm9yczogVmFsaWRhdGlvbkVycm9ycyA9IHt9O1xuICAgIC8vIFRSOiBab2QnZGEgaGF0YSBkaXppc2kgJ2lzc3VlcycgcHJvcGVydHknc2luZGUgYnVsdW51clxuICAgIC8vIEVOOiBJbiBab2QsIGVycm9yIGFycmF5IGlzIGluICdpc3N1ZXMnIHByb3BlcnR5XG4gICAgY29uc3Qgem9kSXNzdWVzID0gcmVzdWx0LmVycm9yPy5pc3N1ZXMgPz8gW107XG5cbiAgICBmb3IgKGNvbnN0IGlzc3VlIG9mIHpvZElzc3Vlcykge1xuICAgICAgZXJyb3JzW2lzc3VlLmNvZGUgfHwgJ3pvZEVycm9yJ10gPSB7XG4gICAgICAgIG1lc3NhZ2U6IGlzc3VlLm1lc3NhZ2UsXG4gICAgICAgIHBhdGg6IGlzc3VlLnBhdGgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiBPYmplY3Qua2V5cyhlcnJvcnMpLmxlbmd0aCA+IDAgPyBlcnJvcnMgOiBudWxsO1xuICB9O1xufVxuXG4vKipcbiAqIFRSOiBGb3JtU2NoZW1hJ2RhbiBBbmd1bGFyIEZvcm1Hcm91cCBvbHXFn3R1cmFuIHlhcmTEsW1jxLEgZm9ua3NpeW9uLlxuICpcbiAqIEVOOiBIZWxwZXIgZnVuY3Rpb24gdG8gY3JlYXRlIEFuZ3VsYXIgRm9ybUdyb3VwIGZyb20gRm9ybVNjaGVtYS5cbiAqXG4gKiBAcGFyYW0gc2NoZW1hIC0gVFI6IFppZ25hbCBGb3JtU2NoZW1hIC8gRU46IFppZ25hbCBGb3JtU2NoZW1hXG4gKiBAcGFyYW0gaW5pdGlhbFZhbHVlcyAtIFRSOiBCYcWfbGFuZ8Sxw6cgZGXEn2VybGVyaSAvIEVOOiBJbml0aWFsIHZhbHVlc1xuICogQHJldHVybnMgVFI6IEFuZ3VsYXIgRm9ybUdyb3VwIC8gRU46IEFuZ3VsYXIgRm9ybUdyb3VwXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IHVzZXJTY2hlbWEgPSBuZXcgRm9ybVNjaGVtYTxVc2VyRm9ybT4oW1xuICogICBuZXcgU3RyaW5nRmllbGQoJ2VtYWlsJywgJ0UtcG9zdGEnLCB7IHJlcXVpcmVkOiB0cnVlLCBlbWFpbDogdHJ1ZSB9KSxcbiAqICAgbmV3IE51bWJlckZpZWxkKCdhZ2UnLCAnWWHFnycsIHsgbWluOiAxOCB9KVxuICogXSk7XG4gKlxuICogY29uc3QgZm9ybSA9IGNyZWF0ZUZvcm1Hcm91cCh1c2VyU2NoZW1hLCB7IGVtYWlsOiAnJywgYWdlOiBudWxsIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGb3JtR3JvdXA8VCBleHRlbmRzIFJlY29yZDxzdHJpbmcsIHVua25vd24+PihcbiAgc2NoZW1hOiBGb3JtU2NoZW1hPFQ+LFxuICBpbml0aWFsVmFsdWVzPzogUGFydGlhbDxUPlxuKTogRm9ybUdyb3VwIHtcbiAgY29uc3QgY29udHJvbHM6IFJlY29yZDxzdHJpbmcsIEZvcm1Db250cm9sPiA9IHt9O1xuXG4gIGZvciAoY29uc3QgZmllbGQgb2Ygc2NoZW1hLmdldEZpZWxkcygpKSB7XG4gICAgY29uc3QgaW5pdGlhbFZhbHVlID0gaW5pdGlhbFZhbHVlcz8uW2ZpZWxkLm5hbWUgYXMga2V5b2YgVF0gPz8gbnVsbDtcblxuICAgIGNvbnRyb2xzW2ZpZWxkLm5hbWVdID0gbmV3IEZvcm1Db250cm9sKGluaXRpYWxWYWx1ZSwge1xuICAgICAgdmFsaWRhdG9yczogW3pvZFZhbGlkYXRvcihmaWVsZCldLFxuICAgICAgdXBkYXRlT246ICdjaGFuZ2UnLFxuICAgIH0pO1xuICB9XG5cbiAgcmV0dXJuIG5ldyBGb3JtR3JvdXAoY29udHJvbHMpO1xufVxuXG4vKipcbiAqIFRSOiBGb3JtR3JvdXAndSBGb3JtU2NoZW1hIGlsZSBzZW5rcm9uaXplIHR1dGFuIGRpcmVjdGl2ZS5cbiAqXG4gKiBFTjogRGlyZWN0aXZlIHRoYXQga2VlcHMgRm9ybUdyb3VwIHN5bmNocm9uaXplZCB3aXRoIEZvcm1TY2hlbWEuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYGh0bWxcbiAqIDxmb3JtIFt6Z0Zvcm1dPVwidXNlclNjaGVtYVwiIChmb3JtUmVhZHkpPVwib25Gb3JtUmVhZHkoJGV2ZW50KVwiPlxuICogICA8aW5wdXQgZm9ybUNvbnRyb2xOYW1lPVwiZW1haWxcIiAvPlxuICogICA8aW5wdXQgZm9ybUNvbnRyb2xOYW1lPVwiYWdlXCIgdHlwZT1cIm51bWJlclwiIC8+XG4gKiAgIDxidXR0b24gdHlwZT1cInN1Ym1pdFwiPktheWRldDwvYnV0dG9uPlxuICogPC9mb3JtPlxuICogYGBgXG4gKi9cbkBEaXJlY3RpdmUoe1xuICBzZWxlY3RvcjogJ1t6Z0Zvcm1dJyxcbiAgc3RhbmRhbG9uZTogdHJ1ZSxcbiAgZXhwb3J0QXM6ICd6Z0Zvcm0nLFxufSlcbmV4cG9ydCBjbGFzcyBaZ0Zvcm1EaXJlY3RpdmU8VCBleHRlbmRzIFJlY29yZDxzdHJpbmcsIHVua25vd24+PiBpbXBsZW1lbnRzIE9uSW5pdCB7XG4gICAgLyoqXG4gICAgICogVFI6IEJhxJ9sYW5hY2FrIEZvcm1TY2hlbWEuXG4gICAqXG4gICAqIEVOOiBGb3JtU2NoZW1hIHRvIGJpbmQuXG4gICAqL1xuICBASW5wdXQoeyByZXF1aXJlZDogdHJ1ZSwgYWxpYXM6ICd6Z0Zvcm0nIH0pIHNjaGVtYSE6IEZvcm1TY2hlbWE8VD47XG5cbiAgLyoqXG4gICAqIFRSOiBCYcWfbGFuZ8Sxw6cgZGXEn2VybGVyaS5cbiAgICpcbiAgICogRU46IEluaXRpYWwgdmFsdWVzLlxuICAgKi9cbiAgQElucHV0KCkgaW5pdGlhbFZhbHVlcz86IFBhcnRpYWw8VD47XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtR3JvdXAgaGF6xLFyIG9sZHXEn3VuZGEgZW1pdCBlZGlsaXIuXG4gICAqXG4gICAqIEVOOiBFbWl0dGVkIHdoZW4gRm9ybUdyb3VwIGlzIHJlYWR5LlxuICAgKi9cbiAgQE91dHB1dCgpIGZvcm1SZWFkeSA9IG5ldyBFdmVudEVtaXR0ZXI8Rm9ybUdyb3VwPigpO1xuXG4gIC8qKlxuICAgKiBUUjogRm9ybSBzdWJtaXQgZWRpbGRpxJ9pbmRlIGVtaXQgZWRpbGlyICh2YWxpZCBpc2UpLlxuICAgKlxuICAgKiBFTjogRW1pdHRlZCB3aGVuIGZvcm0gaXMgc3VibWl0dGVkIChpZiB2YWxpZCkuXG4gICAqL1xuICBAT3V0cHV0KCkgZm9ybVN1Ym1pdCA9IG5ldyBFdmVudEVtaXR0ZXI8VD4oKTtcblxuICAvKipcbiAgICogVFI6IE9sdcWfdHVydWxhbiBGb3JtR3JvdXAuXG4gICAqXG4gICAqIEVOOiBDcmVhdGVkIEZvcm1Hcm91cC5cbiAgICovXG4gIGZvcm1Hcm91cCE6IEZvcm1Hcm91cDtcblxuICAvKipcbiAgICogVFI6IFppZ25hbCBGb3JtU3RhdGUuXG4gICAqXG4gICAqIEVOOiBaaWduYWwgRm9ybVN0YXRlLlxuICAgKi9cbiAgZm9ybVN0YXRlITogRm9ybVN0YXRlPFQ+O1xuXG4gIG5nT25Jbml0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5pdGlhbGl6ZUZvcm0oKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogRm9ybSd1IGluaXRpYWxpemUgZWRlci5cbiAgICpcbiAgICogRU46IEluaXRpYWxpemVzIHRoZSBmb3JtLlxuICAgKi9cbiAgcHJpdmF0ZSBpbml0aWFsaXplRm9ybSgpOiB2b2lkIHtcbiAgICAvLyBUUjogQW5ndWxhciBGb3JtR3JvdXAgb2x1xZ90dXJcbiAgICAvLyBFTjogQ3JlYXRlIEFuZ3VsYXIgRm9ybUdyb3VwXG4gICAgdGhpcy5mb3JtR3JvdXAgPSBjcmVhdGVGb3JtR3JvdXAodGhpcy5zY2hlbWEsIHRoaXMuaW5pdGlhbFZhbHVlcyk7XG5cbiAgICAvLyBUUjogWmlnbmFsIEZvcm1TdGF0ZSBvbHXFn3R1clxuICAgIC8vIEVOOiBDcmVhdGUgWmlnbmFsIEZvcm1TdGF0ZVxuICAgIHRoaXMuZm9ybVN0YXRlID0gdGhpcy5zY2hlbWEuY3JlYXRlRm9ybSh0aGlzLmluaXRpYWxWYWx1ZXMpO1xuXG4gICAgLy8gVFI6IEZvcm1Hcm91cCd1IGVtaXQgZXRcbiAgICAvLyBFTjogRW1pdCBGb3JtR3JvdXBcbiAgICB0aGlzLmZvcm1SZWFkeS5lbWl0KHRoaXMuZm9ybUdyb3VwKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogRm9ybSd1IHN1Ym1pdCBlZGVyLlxuICAgKlxuICAgKiBFTjogU3VibWl0cyB0aGUgZm9ybS5cbiAgICovXG4gIHN1Ym1pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mb3JtR3JvdXAudmFsaWQpIHtcbiAgICAgIHRoaXMuZm9ybVN1Ym1pdC5lbWl0KHRoaXMuZm9ybUdyb3VwLnZhbHVlIGFzIFQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1hcmtBbGxBc1RvdWNoZWQoKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogVFI6IFTDvG0gYWxhbmxhcsSxIHRvdWNoZWQgb2xhcmFrIGnFn2FyZXRsZXIuXG4gICAqXG4gICAqIEVOOiBNYXJrcyBhbGwgZmllbGRzIGFzIHRvdWNoZWQuXG4gICAqL1xuICBtYXJrQWxsQXNUb3VjaGVkKCk6IHZvaWQge1xuICAgIE9iamVjdC52YWx1ZXModGhpcy5mb3JtR3JvdXAuY29udHJvbHMpLmZvckVhY2goKGNvbnRyb2wpID0+IHtcbiAgICAgIGNvbnRyb2wubWFya0FzVG91Y2hlZCgpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtJ3Ugc8SxZsSxcmxhci5cbiAgICpcbiAgICogRU46IFJlc2V0cyB0aGUgZm9ybS5cbiAgICovXG4gIHJlc2V0KHZhbHVlcz86IFBhcnRpYWw8VD4pOiB2b2lkIHtcbiAgICB0aGlzLmZvcm1Hcm91cC5yZXNldCh2YWx1ZXMgPz8gdGhpcy5pbml0aWFsVmFsdWVzKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogQmVsaXJsaSBiaXIgYWxhbsSxbiBoYXRhIG1lc2FqxLFuxLEgZMO2bmVyLlxuICAgKlxuICAgKiBFTjogUmV0dXJucyBlcnJvciBtZXNzYWdlIGZvciBhIHNwZWNpZmljIGZpZWxkLlxuICAgKi9cbiAgZ2V0RXJyb3JNZXNzYWdlKGZpZWxkTmFtZTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgY29uc3QgY29udHJvbCA9IHRoaXMuZm9ybUdyb3VwLmdldChmaWVsZE5hbWUpO1xuICAgIGlmICghY29udHJvbCB8fCAhY29udHJvbC5lcnJvcnMgfHwgIWNvbnRyb2wudG91Y2hlZCkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgZmlyc3RFcnJvciA9IE9iamVjdC52YWx1ZXMoY29udHJvbC5lcnJvcnMpWzBdO1xuICAgIGlmICh0eXBlb2YgZmlyc3RFcnJvciA9PT0gJ29iamVjdCcgJiYgJ21lc3NhZ2UnIGluIGZpcnN0RXJyb3IpIHtcbiAgICAgIHJldHVybiBmaXJzdEVycm9yLm1lc3NhZ2U7XG4gICAgfVxuXG4gICAgcmV0dXJuICdHZcOnZXJzaXogZGXEn2VyJztcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogRm9ybSd1biB2YWxpZCBvbHVwIG9sbWFkxLHEn8SxbsSxIGTDtm5lci5cbiAgICpcbiAgICogRU46IFJldHVybnMgd2hldGhlciBmb3JtIGlzIHZhbGlkLlxuICAgKi9cbiAgZ2V0IGlzVmFsaWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZm9ybUdyb3VwLnZhbGlkO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtIGRlxJ9lcmxlcmluaSBkw7ZuZXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGZvcm0gdmFsdWVzLlxuICAgKi9cbiAgZ2V0IHZhbHVlcygpOiBUIHtcbiAgICByZXR1cm4gdGhpcy5mb3JtR3JvdXAudmFsdWUgYXMgVDtcbiAgfVxufVxuIl19