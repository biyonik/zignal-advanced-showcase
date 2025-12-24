import { Directive, Input, Output, EventEmitter, effect, inject, DestroyRef, } from '@angular/core';
import { FormGroup, FormControl, } from '@angular/forms';
import * as i0 from "@angular/core";
/**
 * TR: Zod schema'yı Angular validator fonksiyonuna dönüştürür.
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
 * TR: FormSchema'dan Angular FormGroup oluşturur.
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
 * TR: FormSchema ile çalışan ve senkronizasyon sağlayan directive.
 *
 * @example
 * ```html
 * <!-- Zignal-first (önerilen) -->
 * <form [zgForm]="schema" [formState]="formState" (zgSubmit)="onSubmit($event)">
 *
 * <!-- Angular Forms ile birlikte -->
 * <form [zgForm]="schema" [formGroup]="myFormGroup" syncMode="bidirectional">
 * ```
 */
export class ZgFormDirective {
    destroyRef = inject(DestroyRef);
    /**
     * TR: Bağlanacak FormSchema.
     */
    schema;
    /**
     * TR: Zignal FormState (dışarıdan verilebilir veya otomatik oluşturulur).
     */
    formState;
    /**
     * TR: Angular FormGroup (opsiyonel - Angular Forms entegrasyonu için).
     */
    formGroup;
    /**
     * TR: Başlangıç değerleri.
     */
    initialValues;
    /**
     * TR: Senkronizasyon modu.
     * - 'zignal': Zignal → Angular (tek yön)
     * - 'angular': Angular → Zignal (tek yön)
     * - 'bidirectional': İki yönlü
     */
    syncMode = 'zignal';
    /**
     * TR: FormState hazır olduğunda emit edilir.
     */
    stateReady = new EventEmitter();
    /**
     * TR: FormGroup hazır olduğunda emit edilir.
     */
    formReady = new EventEmitter();
    /**
     * TR: Form submit edildiğinde emit edilir (valid ise).
     */
    zgSubmit = new EventEmitter();
    syncEffectCleanup;
    ngOnInit() {
        this.initializeStates();
        this.setupSync();
    }
    ngOnDestroy() {
        this.syncEffectCleanup?.();
    }
    initializeStates() {
        // Zignal FormState yoksa oluştur
        if (!this.formState) {
            this.formState = this.schema.createForm(this.initialValues);
        }
        this.stateReady.emit(this.formState);
        // Angular FormGroup yoksa ve gerekiyorsa oluştur
        if (!this.formGroup && this.syncMode !== 'zignal') {
            this.formGroup = createFormGroup(this.schema, this.initialValues);
        }
        if (this.formGroup) {
            this.formReady.emit(this.formGroup);
        }
    }
    setupSync() {
        if (!this.formGroup || this.syncMode === 'zignal') {
            return; // Sync gerekmiyor
        }
        // Zignal → Angular sync
        // @ts-ignore
        if (this.syncMode === 'zignal' || this.syncMode === 'bidirectional') {
            const effectRef = effect(() => {
                if (!this.formState || !this.formGroup)
                    return;
                const values = this.formState.values();
                Object.entries(values).forEach(([key, value]) => {
                    const control = this.formGroup.get(key);
                    if (control && control.value !== value) {
                        control.setValue(value, { emitEvent: false });
                    }
                });
            });
            this.destroyRef.onDestroy(() => effectRef.destroy());
        }
        // Angular → Zignal sync
        if (this.syncMode === 'angular' || this.syncMode === 'bidirectional') {
            const subscription = this.formGroup.valueChanges.subscribe(values => {
                if (!this.formState)
                    return;
                Object.entries(values).forEach(([key, value]) => {
                    const fieldValue = this.formState.fields[key];
                    if (fieldValue && fieldValue.value() !== value) {
                        fieldValue.value.set(value);
                    }
                });
            });
            this.destroyRef.onDestroy(() => subscription.unsubscribe());
        }
    }
    /**
     * TR: Form'u submit eder.
     */
    async submit() {
        if (!this.formState)
            return;
        const isValid = await this.formState.validateAll();
        if (isValid) {
            try {
                const values = this.formState.getValues();
                this.zgSubmit.emit(values);
            }
            catch (error) {
                console.error('Form validation failed:', error);
            }
        }
    }
    /**
     * TR: Tüm alanları touched olarak işaretler.
     */
    touchAll() {
        this.formState?.touchAll();
        if (this.formGroup) {
            Object.values(this.formGroup.controls).forEach(control => {
                control.markAsTouched();
            });
        }
    }
    /**
     * TR: Form'u sıfırlar.
     */
    reset(values) {
        this.formState?.reset(values);
        this.formGroup?.reset(values ?? this.initialValues);
    }
    /**
     * TR: Form'un valid olup olmadığını döner.
     */
    get isValid() {
        return this.formState?.valid() ?? false;
    }
    /**
     * TR: Form değerlerini döner.
     */
    get values() {
        try {
            return this.formState?.getValues() ?? null;
        }
        catch {
            return null;
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "17.3.12", type: ZgFormDirective, isStandalone: true, selector: "[zgForm]", inputs: { schema: ["zgForm", "schema"], formState: "formState", formGroup: "formGroup", initialValues: "initialValues", syncMode: "syncMode" }, outputs: { stateReady: "stateReady", formReady: "formReady", zgSubmit: "zgSubmit" }, exportAs: ["zgForm"], ngImport: i0 });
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
            }], formState: [{
                type: Input
            }], formGroup: [{
                type: Input
            }], initialValues: [{
                type: Input
            }], syncMode: [{
                type: Input
            }], stateReady: [{
                type: Output
            }], formReady: [{
                type: Output
            }], zgSubmit: [{
                type: Output
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZm9ybS5kaXJlY3RpdmUuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2Zvcm1zL3pnLWZvcm0uZGlyZWN0aXZlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFDSCxTQUFTLEVBQ1QsS0FBSyxFQUNMLE1BQU0sRUFDTixZQUFZLEVBR1osTUFBTSxFQUNOLE1BQU0sRUFDTixVQUFVLEdBQ2IsTUFBTSxlQUFlLENBQUM7QUFDdkIsT0FBTyxFQUNILFNBQVMsRUFDVCxXQUFXLEdBR2QsTUFBTSxnQkFBZ0IsQ0FBQzs7QUFJeEI7O0dBRUc7QUFDSCxNQUFNLFVBQVUsWUFBWSxDQUFJLEtBQWdCO0lBQzVDLE9BQU8sQ0FBQyxPQUF3QixFQUEyQixFQUFFO1FBQ3pELE1BQU0sTUFBTSxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO1FBRXZELElBQUksTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQ2pCLE9BQU8sSUFBSSxDQUFDO1FBQ2hCLENBQUM7UUFFRCxNQUFNLE1BQU0sR0FBcUIsRUFBRSxDQUFDO1FBQ3BDLHlEQUF5RDtRQUN6RCxrREFBa0Q7UUFDbEQsTUFBTSxTQUFTLEdBQUcsTUFBTSxDQUFDLEtBQUssRUFBRSxNQUFNLElBQUksRUFBRSxDQUFDO1FBRTdDLEtBQUssTUFBTSxLQUFLLElBQUksU0FBUyxFQUFFLENBQUM7WUFDNUIsTUFBTSxDQUFDLEtBQUssQ0FBQyxJQUFJLElBQUksVUFBVSxDQUFDLEdBQUc7Z0JBQy9CLE9BQU8sRUFBRSxLQUFLLENBQUMsT0FBTztnQkFDdEIsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO2FBQ25CLENBQUM7UUFDTixDQUFDO1FBRUQsT0FBTyxNQUFNLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLE1BQU0sQ0FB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QUNQLENBQUM7SUFDTCxDQUFDO0lBRUQ7O09BRUc7SUFDSCxLQUFLLENBQUMsTUFBbUI7UUFDckIsSUFBSSxDQUFDLFNBQVMsRUFBRSxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUM7UUFDOUIsSUFBSSxDQUFDLFNBQVMsRUFBRSxLQUFLLENBQUMsTUFBTSxJQUFJLElBQUksQ0FBQyxhQUFhLENBQUMsQ0FBQztJQUN4RCxDQUFDO0lBRUQ7O09BRUc7SUFDSCxJQUFJLE9BQU87UUFDUCxPQUFPLElBQUksQ0FBQyxTQUFTLEVBQUUsS0FBSyxFQUFFLElBQUksS0FBSyxDQUFDO0lBQzVDLENBQUM7SUFFRDs7T0FFRztJQUNILElBQUksTUFBTTtRQUNOLElBQUksQ0FBQztZQUNELE9BQU8sSUFBSSxDQUFDLFNBQVMsRUFBRSxTQUFTLEVBQUUsSUFBSSxJQUFJLENBQUM7UUFDL0MsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLE9BQU8sSUFBSSxDQUFDO1FBQ2hCLENBQUM7SUFDTCxDQUFDO3dHQXhLUSxlQUFlOzRGQUFmLGVBQWU7OzRGQUFmLGVBQWU7a0JBTDNCLFNBQVM7bUJBQUM7b0JBQ1AsUUFBUSxFQUFFLFVBQVU7b0JBQ3BCLFVBQVUsRUFBRSxJQUFJO29CQUNoQixRQUFRLEVBQUUsUUFBUTtpQkFDckI7OEJBTytDLE1BQU07c0JBQWpELEtBQUs7dUJBQUMsRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSxRQUFRLEVBQUU7Z0JBS2pDLFNBQVM7c0JBQWpCLEtBQUs7Z0JBS0csU0FBUztzQkFBakIsS0FBSztnQkFLRyxhQUFhO3NCQUFyQixLQUFLO2dCQVFHLFFBQVE7c0JBQWhCLEtBQUs7Z0JBS0ksVUFBVTtzQkFBbkIsTUFBTTtnQkFLRyxTQUFTO3NCQUFsQixNQUFNO2dCQUtHLFFBQVE7c0JBQWpCLE1BQU0iLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xyXG4gICAgRGlyZWN0aXZlLFxyXG4gICAgSW5wdXQsXHJcbiAgICBPdXRwdXQsXHJcbiAgICBFdmVudEVtaXR0ZXIsXHJcbiAgICBPbkluaXQsXHJcbiAgICBPbkRlc3Ryb3ksXHJcbiAgICBlZmZlY3QsXHJcbiAgICBpbmplY3QsXHJcbiAgICBEZXN0cm95UmVmLFxyXG59IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge1xyXG4gICAgRm9ybUdyb3VwLFxyXG4gICAgRm9ybUNvbnRyb2wsXHJcbiAgICBBYnN0cmFjdENvbnRyb2wsXHJcbiAgICBWYWxpZGF0aW9uRXJyb3JzLFxyXG59IGZyb20gJ0Bhbmd1bGFyL2Zvcm1zJztcclxuaW1wb3J0IHsgRm9ybVNjaGVtYSwgRm9ybVN0YXRlLCBGb3JtRGF0YVR5cGUgfSBmcm9tICcuLi9jb3JlL2Zvcm0tc3RhdGUnO1xyXG5pbXBvcnQgeyBJRmllbGQgfSBmcm9tICcuLi9jb3JlL2ludGVyZmFjZXMnO1xyXG5cclxuLyoqXHJcbiAqIFRSOiBab2Qgc2NoZW1hJ3nEsSBBbmd1bGFyIHZhbGlkYXRvciBmb25rc2l5b251bmEgZMO2bsO8xZ90w7xyw7xyLlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHpvZFZhbGlkYXRvcjxUPihmaWVsZDogSUZpZWxkPFQ+KSB7XHJcbiAgICByZXR1cm4gKGNvbnRyb2w6IEFic3RyYWN0Q29udHJvbCk6IFZhbGlkYXRpb25FcnJvcnMgfCBudWxsID0+IHtcclxuICAgICAgICBjb25zdCByZXN1bHQgPSBmaWVsZC5zY2hlbWEoKS5zYWZlUGFyc2UoY29udHJvbC52YWx1ZSk7XHJcblxyXG4gICAgICAgIGlmIChyZXN1bHQuc3VjY2Vzcykge1xyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGNvbnN0IGVycm9yczogVmFsaWRhdGlvbkVycm9ycyA9IHt9O1xyXG4gICAgICAgIC8vIFRSOiBab2QnZGEgaGF0YSBkaXppc2kgJ2lzc3VlcycgcHJvcGVydHknc2luZGUgYnVsdW51clxyXG4gICAgICAgIC8vIEVOOiBJbiBab2QsIGVycm9yIGFycmF5IGlzIGluICdpc3N1ZXMnIHByb3BlcnR5XHJcbiAgICAgICAgY29uc3Qgem9kSXNzdWVzID0gcmVzdWx0LmVycm9yPy5pc3N1ZXMgPz8gW107XHJcblxyXG4gICAgICAgIGZvciAoY29uc3QgaXNzdWUgb2Ygem9kSXNzdWVzKSB7XHJcbiAgICAgICAgICAgIGVycm9yc1tpc3N1ZS5jb2RlIHx8ICd6b2RFcnJvciddID0ge1xyXG4gICAgICAgICAgICAgICAgbWVzc2FnZTogaXNzdWUubWVzc2FnZSxcclxuICAgICAgICAgICAgICAgIHBhdGg6IGlzc3VlLnBhdGgsXHJcbiAgICAgICAgICAgIH07XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gT2JqZWN0LmtleXMoZXJyb3JzKS5sZW5ndGggPiAwID8gZXJyb3JzIDogbnVsbDtcclxuICAgIH07XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogRm9ybVNjaGVtYSdkYW4gQW5ndWxhciBGb3JtR3JvdXAgb2x1xZ90dXJ1ci5cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGb3JtR3JvdXA8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICBzY2hlbWE6IEZvcm1TY2hlbWE8VD4sXHJcbiAgICBpbml0aWFsVmFsdWVzPzogUGFydGlhbDxUPlxyXG4pOiBGb3JtR3JvdXAge1xyXG4gICAgY29uc3QgY29udHJvbHM6IFJlY29yZDxzdHJpbmcsIEZvcm1Db250cm9sPiA9IHt9O1xyXG5cclxuICAgIGZvciAoY29uc3QgZmllbGQgb2Ygc2NoZW1hLmdldEZpZWxkcygpKSB7XHJcbiAgICAgICAgY29uc3QgaW5pdGlhbFZhbHVlID0gaW5pdGlhbFZhbHVlcz8uW2ZpZWxkLm5hbWUgYXMga2V5b2YgVF0gPz8gbnVsbDtcclxuICAgICAgICBjb250cm9sc1tmaWVsZC5uYW1lXSA9IG5ldyBGb3JtQ29udHJvbChpbml0aWFsVmFsdWUsIHtcclxuICAgICAgICAgICAgdmFsaWRhdG9yczogW3pvZFZhbGlkYXRvcihmaWVsZCldLFxyXG4gICAgICAgICAgICB1cGRhdGVPbjogJ2NoYW5nZScsXHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgcmV0dXJuIG5ldyBGb3JtR3JvdXAoY29udHJvbHMpO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFNlbmtyb25pemFzeW9uIG1vZHUuXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBTeW5jTW9kZSA9ICd6aWduYWwnIHwgJ2FuZ3VsYXInIHwgJ2JpZGlyZWN0aW9uYWwnO1xyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtU2NoZW1hIGlsZSDDp2FsxLHFn2FuIHZlIHNlbmtyb25pemFzeW9uIHNhxJ9sYXlhbiBkaXJlY3RpdmUuXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYGh0bWxcclxuICogPCEtLSBaaWduYWwtZmlyc3QgKMO2bmVyaWxlbikgLS0+XHJcbiAqIDxmb3JtIFt6Z0Zvcm1dPVwic2NoZW1hXCIgW2Zvcm1TdGF0ZV09XCJmb3JtU3RhdGVcIiAoemdTdWJtaXQpPVwib25TdWJtaXQoJGV2ZW50KVwiPlxyXG4gKlxyXG4gKiA8IS0tIEFuZ3VsYXIgRm9ybXMgaWxlIGJpcmxpa3RlIC0tPlxyXG4gKiA8Zm9ybSBbemdGb3JtXT1cInNjaGVtYVwiIFtmb3JtR3JvdXBdPVwibXlGb3JtR3JvdXBcIiBzeW5jTW9kZT1cImJpZGlyZWN0aW9uYWxcIj5cclxuICogYGBgXHJcbiAqL1xyXG5ARGlyZWN0aXZlKHtcclxuICAgIHNlbGVjdG9yOiAnW3pnRm9ybV0nLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIGV4cG9ydEFzOiAnemdGb3JtJyxcclxufSlcclxuZXhwb3J0IGNsYXNzIFpnRm9ybURpcmVjdGl2ZTxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiBpbXBsZW1lbnRzIE9uSW5pdCwgT25EZXN0cm95IHtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgZGVzdHJveVJlZiA9IGluamVjdChEZXN0cm95UmVmKTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCYcSfbGFuYWNhayBGb3JtU2NoZW1hLlxyXG4gICAgICovXHJcbiAgICBASW5wdXQoeyByZXF1aXJlZDogdHJ1ZSwgYWxpYXM6ICd6Z0Zvcm0nIH0pIHNjaGVtYSE6IEZvcm1TY2hlbWE8VD47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogWmlnbmFsIEZvcm1TdGF0ZSAoZMSxxZ9hcsSxZGFuIHZlcmlsZWJpbGlyIHZleWEgb3RvbWF0aWsgb2x1xZ90dXJ1bHVyKS5cclxuICAgICAqL1xyXG4gICAgQElucHV0KCkgZm9ybVN0YXRlPzogRm9ybVN0YXRlPFQ+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFuZ3VsYXIgRm9ybUdyb3VwIChvcHNpeW9uZWwgLSBBbmd1bGFyIEZvcm1zIGVudGVncmFzeW9udSBpw6dpbikuXHJcbiAgICAgKi9cclxuICAgIEBJbnB1dCgpIGZvcm1Hcm91cD86IEZvcm1Hcm91cDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCYcWfbGFuZ8Sxw6cgZGXEn2VybGVyaS5cclxuICAgICAqL1xyXG4gICAgQElucHV0KCkgaW5pdGlhbFZhbHVlcz86IFBhcnRpYWw8VD47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2Vua3Jvbml6YXN5b24gbW9kdS5cclxuICAgICAqIC0gJ3ppZ25hbCc6IFppZ25hbCDihpIgQW5ndWxhciAodGVrIHnDtm4pXHJcbiAgICAgKiAtICdhbmd1bGFyJzogQW5ndWxhciDihpIgWmlnbmFsICh0ZWsgecO2bilcclxuICAgICAqIC0gJ2JpZGlyZWN0aW9uYWwnOiDEsGtpIHnDtm5sw7xcclxuICAgICAqL1xyXG4gICAgQElucHV0KCkgc3luY01vZGU6IFN5bmNNb2RlID0gJ3ppZ25hbCc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRm9ybVN0YXRlIGhhesSxciBvbGR1xJ91bmRhIGVtaXQgZWRpbGlyLlxyXG4gICAgICovXHJcbiAgICBAT3V0cHV0KCkgc3RhdGVSZWFkeSA9IG5ldyBFdmVudEVtaXR0ZXI8Rm9ybVN0YXRlPFQ+PigpO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZvcm1Hcm91cCBoYXrEsXIgb2xkdcSfdW5kYSBlbWl0IGVkaWxpci5cclxuICAgICAqL1xyXG4gICAgQE91dHB1dCgpIGZvcm1SZWFkeSA9IG5ldyBFdmVudEVtaXR0ZXI8Rm9ybUdyb3VwPigpO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZvcm0gc3VibWl0IGVkaWxkacSfaW5kZSBlbWl0IGVkaWxpciAodmFsaWQgaXNlKS5cclxuICAgICAqL1xyXG4gICAgQE91dHB1dCgpIHpnU3VibWl0ID0gbmV3IEV2ZW50RW1pdHRlcjxUPigpO1xyXG5cclxuICAgIHByaXZhdGUgc3luY0VmZmVjdENsZWFudXA/OiAoKSA9PiB2b2lkO1xyXG5cclxuICAgIG5nT25Jbml0KCk6IHZvaWQge1xyXG4gICAgICAgIHRoaXMuaW5pdGlhbGl6ZVN0YXRlcygpO1xyXG4gICAgICAgIHRoaXMuc2V0dXBTeW5jKCk7XHJcbiAgICB9XHJcblxyXG4gICAgbmdPbkRlc3Ryb3koKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5zeW5jRWZmZWN0Q2xlYW51cD8uKCk7XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBpbml0aWFsaXplU3RhdGVzKCk6IHZvaWQge1xyXG4gICAgICAgIC8vIFppZ25hbCBGb3JtU3RhdGUgeW9rc2Egb2x1xZ90dXJcclxuICAgICAgICBpZiAoIXRoaXMuZm9ybVN0YXRlKSB7XHJcbiAgICAgICAgICAgIHRoaXMuZm9ybVN0YXRlID0gdGhpcy5zY2hlbWEuY3JlYXRlRm9ybSh0aGlzLmluaXRpYWxWYWx1ZXMpO1xyXG4gICAgICAgIH1cclxuICAgICAgICB0aGlzLnN0YXRlUmVhZHkuZW1pdCh0aGlzLmZvcm1TdGF0ZSk7XHJcblxyXG4gICAgICAgIC8vIEFuZ3VsYXIgRm9ybUdyb3VwIHlva3NhIHZlIGdlcmVraXlvcnNhIG9sdcWfdHVyXHJcbiAgICAgICAgaWYgKCF0aGlzLmZvcm1Hcm91cCAmJiB0aGlzLnN5bmNNb2RlICE9PSAnemlnbmFsJykge1xyXG4gICAgICAgICAgICB0aGlzLmZvcm1Hcm91cCA9IGNyZWF0ZUZvcm1Hcm91cCh0aGlzLnNjaGVtYSwgdGhpcy5pbml0aWFsVmFsdWVzKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKHRoaXMuZm9ybUdyb3VwKSB7XHJcbiAgICAgICAgICAgIHRoaXMuZm9ybVJlYWR5LmVtaXQodGhpcy5mb3JtR3JvdXApO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIHNldHVwU3luYygpOiB2b2lkIHtcclxuICAgICAgICBpZiAoIXRoaXMuZm9ybUdyb3VwIHx8IHRoaXMuc3luY01vZGUgPT09ICd6aWduYWwnKSB7XHJcbiAgICAgICAgICAgIHJldHVybjsgLy8gU3luYyBnZXJla21peW9yXHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBaaWduYWwg4oaSIEFuZ3VsYXIgc3luY1xyXG4gICAgICAgIC8vIEB0cy1pZ25vcmVcclxuICAgICAgICBpZiAodGhpcy5zeW5jTW9kZSA9PT0gJ3ppZ25hbCcgfHwgdGhpcy5zeW5jTW9kZSA9PT0gJ2JpZGlyZWN0aW9uYWwnKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGVmZmVjdFJlZiA9IGVmZmVjdCgoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBpZiAoIXRoaXMuZm9ybVN0YXRlIHx8ICF0aGlzLmZvcm1Hcm91cCkgcmV0dXJuO1xyXG5cclxuICAgICAgICAgICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZm9ybVN0YXRlLnZhbHVlcygpO1xyXG4gICAgICAgICAgICAgICAgT2JqZWN0LmVudHJpZXModmFsdWVzKS5mb3JFYWNoKChba2V5LCB2YWx1ZV0pID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBjb250cm9sID0gdGhpcy5mb3JtR3JvdXAhLmdldChrZXkpO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChjb250cm9sICYmIGNvbnRyb2wudmFsdWUgIT09IHZhbHVlKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnRyb2wuc2V0VmFsdWUodmFsdWUsIHsgZW1pdEV2ZW50OiBmYWxzZSB9KTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgfSk7XHJcblxyXG4gICAgICAgICAgICB0aGlzLmRlc3Ryb3lSZWYub25EZXN0cm95KCgpID0+IGVmZmVjdFJlZi5kZXN0cm95KCkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gQW5ndWxhciDihpIgWmlnbmFsIHN5bmNcclxuICAgICAgICBpZiAodGhpcy5zeW5jTW9kZSA9PT0gJ2FuZ3VsYXInIHx8IHRoaXMuc3luY01vZGUgPT09ICdiaWRpcmVjdGlvbmFsJykge1xyXG4gICAgICAgICAgICBjb25zdCBzdWJzY3JpcHRpb24gPSB0aGlzLmZvcm1Hcm91cC52YWx1ZUNoYW5nZXMuc3Vic2NyaWJlKHZhbHVlcyA9PiB7XHJcbiAgICAgICAgICAgICAgICBpZiAoIXRoaXMuZm9ybVN0YXRlKSByZXR1cm47XHJcblxyXG4gICAgICAgICAgICAgICAgT2JqZWN0LmVudHJpZXModmFsdWVzKS5mb3JFYWNoKChba2V5LCB2YWx1ZV0pID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBmaWVsZFZhbHVlID0gdGhpcy5mb3JtU3RhdGUhLmZpZWxkc1trZXkgYXMga2V5b2YgVF07XHJcbiAgICAgICAgICAgICAgICAgICAgaWYgKGZpZWxkVmFsdWUgJiYgZmllbGRWYWx1ZS52YWx1ZSgpICE9PSB2YWx1ZSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICBmaWVsZFZhbHVlLnZhbHVlLnNldCh2YWx1ZSBhcyBUW2tleW9mIFRdKTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9KTtcclxuICAgICAgICAgICAgfSk7XHJcblxyXG4gICAgICAgICAgICB0aGlzLmRlc3Ryb3lSZWYub25EZXN0cm95KCgpID0+IHN1YnNjcmlwdGlvbi51bnN1YnNjcmliZSgpKTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRm9ybSd1IHN1Ym1pdCBlZGVyLlxyXG4gICAgICovXHJcbiAgICBhc3luYyBzdWJtaXQoKTogUHJvbWlzZTx2b2lkPiB7XHJcbiAgICAgICAgaWYgKCF0aGlzLmZvcm1TdGF0ZSkgcmV0dXJuO1xyXG5cclxuICAgICAgICBjb25zdCBpc1ZhbGlkID0gYXdhaXQgdGhpcy5mb3JtU3RhdGUudmFsaWRhdGVBbGwoKTtcclxuXHJcbiAgICAgICAgaWYgKGlzVmFsaWQpIHtcclxuICAgICAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZm9ybVN0YXRlLmdldFZhbHVlcygpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy56Z1N1Ym1pdC5lbWl0KHZhbHVlcyk7XHJcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zb2xlLmVycm9yKCdGb3JtIHZhbGlkYXRpb24gZmFpbGVkOicsIGVycm9yKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUw7xtIGFsYW5sYXLEsSB0b3VjaGVkIG9sYXJhayBpxZ9hcmV0bGVyLlxyXG4gICAgICovXHJcbiAgICB0b3VjaEFsbCgpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLmZvcm1TdGF0ZT8udG91Y2hBbGwoKTtcclxuXHJcbiAgICAgICAgaWYgKHRoaXMuZm9ybUdyb3VwKSB7XHJcbiAgICAgICAgICAgIE9iamVjdC52YWx1ZXModGhpcy5mb3JtR3JvdXAuY29udHJvbHMpLmZvckVhY2goY29udHJvbCA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb250cm9sLm1hcmtBc1RvdWNoZWQoKTtcclxuICAgICAgICAgICAgfSk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZvcm0ndSBzxLFmxLFybGFyLlxyXG4gICAgICovXHJcbiAgICByZXNldCh2YWx1ZXM/OiBQYXJ0aWFsPFQ+KTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5mb3JtU3RhdGU/LnJlc2V0KHZhbHVlcyk7XHJcbiAgICAgICAgdGhpcy5mb3JtR3JvdXA/LnJlc2V0KHZhbHVlcyA/PyB0aGlzLmluaXRpYWxWYWx1ZXMpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZvcm0ndW4gdmFsaWQgb2x1cCBvbG1hZMSxxJ/EsW7EsSBkw7ZuZXIuXHJcbiAgICAgKi9cclxuICAgIGdldCBpc1ZhbGlkKCk6IGJvb2xlYW4ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmZvcm1TdGF0ZT8udmFsaWQoKSA/PyBmYWxzZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBGb3JtIGRlxJ9lcmxlcmluaSBkw7ZuZXIuXHJcbiAgICAgKi9cclxuICAgIGdldCB2YWx1ZXMoKTogVCB8IG51bGwge1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmZvcm1TdGF0ZT8uZ2V0VmFsdWVzKCkgPz8gbnVsbDtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG59XHJcbiJdfQ==