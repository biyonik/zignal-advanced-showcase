import { Directive, ElementRef, Renderer2, inject, effect, input, DestroyRef, } from '@angular/core';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, } from '@angular/forms';
import * as i0 from "@angular/core";
/**
 * TR: Herhangi bir input elementine Zignal field bağlayan directive.
 * Signal-first yaklaşım ile Angular Forms entegrasyonu.
 */
export class ZgFieldDirective {
    el = inject(ElementRef);
    renderer = inject(Renderer2);
    destroyRef = inject(DestroyRef);
    /**
     * TR: Bağlanacak Zignal field.
     */
    field = input.required({ alias: 'zgField' });
    /**
     * TR: Field state'i. Opsiyonel - verilmezse otomatik oluşturulur.
     */
    fieldState = input();
    onChange = () => { };
    onTouched = () => { };
    internalState;
    effectRef;
    /**
     * TR: Aktif field state'ini döner.
     */
    get state() {
        return this.fieldState() ?? this.internalState;
    }
    ngOnInit() {
        // State yoksa oluştur
        if (!this.fieldState()) {
            this.internalState = this.field().createValue();
        }
        this.applyFieldAttributes();
        this.setupValueSync();
    }
    ngOnDestroy() {
        // this.effectRef?.destroy();
        this.destroyRef.onDestroy(() => this.effectRef?.destroy());
    }
    // ControlValueAccessor
    writeValue(value) {
        if (this.state) {
            this.state.value.set(value);
        }
        this.updateElementValue(value);
    }
    registerOnChange(fn) {
        this.onChange = fn;
    }
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled) {
        this.renderer.setProperty(this.el.nativeElement, 'disabled', isDisabled);
    }
    // Validator
    validate(control) {
        const f = this.field();
        if (!f)
            return null;
        const result = f.schema().safeParse(control.value);
        if (result.success)
            return null;
        const errors = {};
        for (const error of result.error.errors) {
            errors[error.code || 'zodError'] = {
                message: error.message,
                path: error.path,
            };
        }
        return errors;
    }
    applyFieldAttributes() {
        const el = this.el.nativeElement;
        const config = this.field().config;
        if (config.placeholder) {
            this.renderer.setAttribute(el, 'placeholder', config.placeholder);
        }
        if (config.required) {
            this.renderer.setAttribute(el, 'required', '');
        }
        if (config.disabled) {
            this.renderer.setProperty(el, 'disabled', true);
        }
        if (config.readonly) {
            this.renderer.setAttribute(el, 'readonly', '');
        }
        this.renderer.setAttribute(el, 'aria-label', this.field().label);
    }
    setupValueSync() {
        const el = this.el.nativeElement;
        // Input event
        this.renderer.listen(el, 'input', (event) => {
            const value = this.parseInputValue(event.target);
            this.state.value.set(value);
            this.onChange(value);
        });
        // Blur event
        this.renderer.listen(el, 'blur', () => {
            this.state.touched.set(true);
            this.onTouched();
        });
        // State → Element sync (effect)
        this.effectRef = effect(() => {
            const value = this.state.value();
            this.updateElementValue(value);
        });
    }
    parseInputValue(target) {
        switch (target.type) {
            case 'number':
            case 'range':
                return target.valueAsNumber;
            case 'checkbox':
                return target.checked;
            case 'date':
            case 'datetime-local':
                return target.valueAsDate;
            default:
                return target.value;
        }
    }
    updateElementValue(value) {
        const el = this.el.nativeElement;
        const type = el.type;
        if (type === 'checkbox') {
            this.renderer.setProperty(el, 'checked', !!value);
        }
        else if (type === 'date' && value instanceof Date) {
            this.renderer.setProperty(el, 'value', value.toISOString().split('T')[0]);
        }
        else {
            this.renderer.setProperty(el, 'value', value ?? '');
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFieldDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "17.3.12", type: ZgFieldDirective, isStandalone: true, selector: "[zgField]", inputs: { field: { classPropertyName: "field", publicName: "zgField", isSignal: true, isRequired: true, transformFunction: null }, fieldState: { classPropertyName: "fieldState", publicName: "fieldState", isSignal: true, isRequired: false, transformFunction: null } }, providers: [
            {
                provide: NG_VALUE_ACCESSOR,
                useExisting: ZgFieldDirective,
                multi: true,
            },
            {
                provide: NG_VALIDATORS,
                useExisting: ZgFieldDirective,
                multi: true,
            },
        ], ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFieldDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[zgField]',
                    standalone: true,
                    providers: [
                        {
                            provide: NG_VALUE_ACCESSOR,
                            useExisting: ZgFieldDirective,
                            multi: true,
                        },
                        {
                            provide: NG_VALIDATORS,
                            useExisting: ZgFieldDirective,
                            multi: true,
                        },
                    ],
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZmllbGQuZGlyZWN0aXZlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9mb3Jtcy96Zy1maWVsZC5kaXJlY3RpdmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUNILFNBQVMsRUFHVCxVQUFVLEVBQ1YsU0FBUyxFQUNULE1BQU0sRUFDTixNQUFNLEVBQ04sS0FBSyxFQUNMLFVBQVUsR0FDYixNQUFNLGVBQWUsQ0FBQztBQUN2QixPQUFPLEVBRUgsaUJBQWlCLEVBQ2pCLGFBQWEsR0FJaEIsTUFBTSxnQkFBZ0IsQ0FBQzs7QUFHeEI7OztHQUdHO0FBaUJILE1BQU0sT0FBTyxnQkFBZ0I7SUFHUixFQUFFLEdBQUcsTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDO0lBQ3hCLFFBQVEsR0FBRyxNQUFNLENBQUMsU0FBUyxDQUFDLENBQUM7SUFDN0IsVUFBVSxHQUFHLE1BQU0sQ0FBQyxVQUFVLENBQUMsQ0FBQztJQUVqRDs7T0FFRztJQUNNLEtBQUssR0FBRyxLQUFLLENBQUMsUUFBUSxDQUFZLEVBQUUsS0FBSyxFQUFFLFNBQVMsRUFBRSxDQUFDLENBQUM7SUFFakU7O09BRUc7SUFDTSxVQUFVLEdBQUcsS0FBSyxFQUFpQixDQUFDO0lBRXJDLFFBQVEsR0FBdUIsR0FBRyxFQUFFLEdBQUUsQ0FBQyxDQUFDO0lBQ3hDLFNBQVMsR0FBZSxHQUFHLEVBQUUsR0FBRSxDQUFDLENBQUM7SUFDakMsYUFBYSxDQUFpQjtJQUM5QixTQUFTLENBQTZCO0lBRTlDOztPQUVHO0lBQ0gsSUFBSSxLQUFLO1FBQ0wsT0FBTyxJQUFJLENBQUMsVUFBVSxFQUFFLElBQUksSUFBSSxDQUFDLGFBQWMsQ0FBQztJQUNwRCxDQUFDO0lBRUQsUUFBUTtRQUNKLHNCQUFzQjtRQUN0QixJQUFJLENBQUMsSUFBSSxDQUFDLFVBQVUsRUFBRSxFQUFFLENBQUM7WUFDckIsSUFBSSxDQUFDLGFBQWEsR0FBRyxJQUFJLENBQUMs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Z0JBQ3RCLFdBQVcsRUFBRSxnQkFBZ0I7Z0JBQzdCLEtBQUssRUFBRSxJQUFJO2FBQ2Q7U0FDSjs7NEZBRVEsZ0JBQWdCO2tCQWhCNUIsU0FBUzttQkFBQztvQkFDUCxRQUFRLEVBQUUsV0FBVztvQkFDckIsVUFBVSxFQUFFLElBQUk7b0JBQ2hCLFNBQVMsRUFBRTt3QkFDUDs0QkFDSSxPQUFPLEVBQUUsaUJBQWlCOzRCQUMxQixXQUFXLGtCQUFrQjs0QkFDN0IsS0FBSyxFQUFFLElBQUk7eUJBQ2Q7d0JBQ0Q7NEJBQ0ksT0FBTyxFQUFFLGFBQWE7NEJBQ3RCLFdBQVcsa0JBQWtCOzRCQUM3QixLQUFLLEVBQUUsSUFBSTt5QkFDZDtxQkFDSjtpQkFDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7XHJcbiAgICBEaXJlY3RpdmUsXHJcbiAgICBPbkluaXQsXHJcbiAgICBPbkRlc3Ryb3ksXHJcbiAgICBFbGVtZW50UmVmLFxyXG4gICAgUmVuZGVyZXIyLFxyXG4gICAgaW5qZWN0LFxyXG4gICAgZWZmZWN0LFxyXG4gICAgaW5wdXQsXHJcbiAgICBEZXN0cm95UmVmLFxyXG59IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge1xyXG4gICAgQ29udHJvbFZhbHVlQWNjZXNzb3IsXHJcbiAgICBOR19WQUxVRV9BQ0NFU1NPUixcclxuICAgIE5HX1ZBTElEQVRPUlMsXHJcbiAgICBWYWxpZGF0b3IsXHJcbiAgICBBYnN0cmFjdENvbnRyb2wsXHJcbiAgICBWYWxpZGF0aW9uRXJyb3JzLFxyXG59IGZyb20gJ0Bhbmd1bGFyL2Zvcm1zJztcclxuaW1wb3J0IHsgSUZpZWxkLCBGaWVsZFZhbHVlIH0gZnJvbSAnLi4vY29yZS9pbnRlcmZhY2VzJztcclxuXHJcbi8qKlxyXG4gKiBUUjogSGVyaGFuZ2kgYmlyIGlucHV0IGVsZW1lbnRpbmUgWmlnbmFsIGZpZWxkIGJhxJ9sYXlhbiBkaXJlY3RpdmUuXHJcbiAqIFNpZ25hbC1maXJzdCB5YWtsYcWfxLFtIGlsZSBBbmd1bGFyIEZvcm1zIGVudGVncmFzeW9udS5cclxuICovXHJcbkBEaXJlY3RpdmUoe1xyXG4gICAgc2VsZWN0b3I6ICdbemdGaWVsZF0nLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIHByb3ZpZGVyczogW1xyXG4gICAgICAgIHtcclxuICAgICAgICAgICAgcHJvdmlkZTogTkdfVkFMVUVfQUNDRVNTT1IsXHJcbiAgICAgICAgICAgIHVzZUV4aXN0aW5nOiBaZ0ZpZWxkRGlyZWN0aXZlLFxyXG4gICAgICAgICAgICBtdWx0aTogdHJ1ZSxcclxuICAgICAgICB9LFxyXG4gICAgICAgIHtcclxuICAgICAgICAgICAgcHJvdmlkZTogTkdfVkFMSURBVE9SUyxcclxuICAgICAgICAgICAgdXNlRXhpc3Rpbmc6IFpnRmllbGREaXJlY3RpdmUsXHJcbiAgICAgICAgICAgIG11bHRpOiB0cnVlLFxyXG4gICAgICAgIH0sXHJcbiAgICBdLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdGaWVsZERpcmVjdGl2ZTxUID0gdW5rbm93bj5cclxuICAgIGltcGxlbWVudHMgQ29udHJvbFZhbHVlQWNjZXNzb3IsIFZhbGlkYXRvciwgT25Jbml0LCBPbkRlc3Ryb3lcclxue1xyXG4gICAgcHJpdmF0ZSByZWFkb25seSBlbCA9IGluamVjdChFbGVtZW50UmVmKTtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgcmVuZGVyZXIgPSBpbmplY3QoUmVuZGVyZXIyKTtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgZGVzdHJveVJlZiA9IGluamVjdChEZXN0cm95UmVmKTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCYcSfbGFuYWNhayBaaWduYWwgZmllbGQuXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IGZpZWxkID0gaW5wdXQucmVxdWlyZWQ8SUZpZWxkPFQ+Pih7IGFsaWFzOiAnemdGaWVsZCcgfSk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRmllbGQgc3RhdGUnaS4gT3BzaXlvbmVsIC0gdmVyaWxtZXpzZSBvdG9tYXRpayBvbHXFn3R1cnVsdXIuXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IGZpZWxkU3RhdGUgPSBpbnB1dDxGaWVsZFZhbHVlPFQ+PigpO1xyXG5cclxuICAgIHByaXZhdGUgb25DaGFuZ2U6ICh2YWx1ZTogVCkgPT4gdm9pZCA9ICgpID0+IHt9O1xyXG4gICAgcHJpdmF0ZSBvblRvdWNoZWQ6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcclxuICAgIHByaXZhdGUgaW50ZXJuYWxTdGF0ZT86IEZpZWxkVmFsdWU8VD47XHJcbiAgICBwcml2YXRlIGVmZmVjdFJlZj86IFJldHVyblR5cGU8dHlwZW9mIGVmZmVjdD47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQWt0aWYgZmllbGQgc3RhdGUnaW5pIGTDtm5lci5cclxuICAgICAqL1xyXG4gICAgZ2V0IHN0YXRlKCk6IEZpZWxkVmFsdWU8VD4ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmZpZWxkU3RhdGUoKSA/PyB0aGlzLmludGVybmFsU3RhdGUhO1xyXG4gICAgfVxyXG5cclxuICAgIG5nT25Jbml0KCk6IHZvaWQge1xyXG4gICAgICAgIC8vIFN0YXRlIHlva3NhIG9sdcWfdHVyXHJcbiAgICAgICAgaWYgKCF0aGlzLmZpZWxkU3RhdGUoKSkge1xyXG4gICAgICAgICAgICB0aGlzLmludGVybmFsU3RhdGUgPSB0aGlzLmZpZWxkKCkuY3JlYXRlVmFsdWUoKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHRoaXMuYXBwbHlGaWVsZEF0dHJpYnV0ZXMoKTtcclxuICAgICAgICB0aGlzLnNldHVwVmFsdWVTeW5jKCk7XHJcbiAgICB9XHJcblxyXG4gICAgbmdPbkRlc3Ryb3koKTogdm9pZCB7XHJcbiAgICAgICAgLy8gdGhpcy5lZmZlY3RSZWY/LmRlc3Ryb3koKTtcclxuICAgICAgICB0aGlzLmRlc3Ryb3lSZWYub25EZXN0cm95KCgpID0+IHRoaXMuZWZmZWN0UmVmPy5kZXN0cm95KCkpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vIENvbnRyb2xWYWx1ZUFjY2Vzc29yXHJcbiAgICB3cml0ZVZhbHVlKHZhbHVlOiBUKTogdm9pZCB7XHJcbiAgICAgICAgaWYgKHRoaXMuc3RhdGUpIHtcclxuICAgICAgICAgICAgdGhpcy5zdGF0ZS52YWx1ZS5zZXQodmFsdWUpO1xyXG4gICAgICAgIH1cclxuICAgICAgICB0aGlzLnVwZGF0ZUVsZW1lbnRWYWx1ZSh2YWx1ZSk7XHJcbiAgICB9XHJcblxyXG4gICAgcmVnaXN0ZXJPbkNoYW5nZShmbjogKHZhbHVlOiBUKSA9PiB2b2lkKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5vbkNoYW5nZSA9IGZuO1xyXG4gICAgfVxyXG5cclxuICAgIHJlZ2lzdGVyT25Ub3VjaGVkKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5vblRvdWNoZWQgPSBmbjtcclxuICAgIH1cclxuXHJcbiAgICBzZXREaXNhYmxlZFN0YXRlKGlzRGlzYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcclxuICAgICAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KHRoaXMuZWwubmF0aXZlRWxlbWVudCwgJ2Rpc2FibGVkJywgaXNEaXNhYmxlZCk7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gVmFsaWRhdG9yXHJcbiAgICB2YWxpZGF0ZShjb250cm9sOiBBYnN0cmFjdENvbnRyb2wpOiBWYWxpZGF0aW9uRXJyb3JzIHwgbnVsbCB7XHJcbiAgICAgICAgY29uc3QgZiA9IHRoaXMuZmllbGQoKTtcclxuICAgICAgICBpZiAoIWYpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICBjb25zdCByZXN1bHQgPSBmLnNjaGVtYSgpLnNhZmVQYXJzZShjb250cm9sLnZhbHVlKTtcclxuICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICBjb25zdCBlcnJvcnM6IFZhbGlkYXRpb25FcnJvcnMgPSB7fTtcclxuICAgICAgICBmb3IgKGNvbnN0IGVycm9yIG9mIHJlc3VsdC5lcnJvci5lcnJvcnMpIHtcclxuICAgICAgICAgICAgZXJyb3JzW2Vycm9yLmNvZGUgfHwgJ3pvZEVycm9yJ10gPSB7XHJcbiAgICAgICAgICAgICAgICBtZXNzYWdlOiBlcnJvci5tZXNzYWdlLFxyXG4gICAgICAgICAgICAgICAgcGF0aDogZXJyb3IucGF0aCxcclxuICAgICAgICAgICAgfTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIGVycm9ycztcclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIGFwcGx5RmllbGRBdHRyaWJ1dGVzKCk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGVsID0gdGhpcy5lbC5uYXRpdmVFbGVtZW50O1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmllbGQoKS5jb25maWc7XHJcblxyXG4gICAgICAgIGlmIChjb25maWcucGxhY2Vob2xkZXIpIHtcclxuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRBdHRyaWJ1dGUoZWwsICdwbGFjZWhvbGRlcicsIGNvbmZpZy5wbGFjZWhvbGRlcik7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmIChjb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRBdHRyaWJ1dGUoZWwsICdyZXF1aXJlZCcsICcnKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKGNvbmZpZy5kaXNhYmxlZCkge1xyXG4gICAgICAgICAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KGVsLCAnZGlzYWJsZWQnLCB0cnVlKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKGNvbmZpZy5yZWFkb25seSkge1xyXG4gICAgICAgICAgICB0aGlzLnJlbmRlcmVyLnNldEF0dHJpYnV0ZShlbCwgJ3JlYWRvbmx5JywgJycpO1xyXG4gICAgICAgIH1cclxuICAgICAgICB0aGlzLnJlbmRlcmVyLnNldEF0dHJpYnV0ZShlbCwgJ2FyaWEtbGFiZWwnLCB0aGlzLmZpZWxkKCkubGFiZWwpO1xyXG4gICAgfVxyXG5cclxuICAgIHByaXZhdGUgc2V0dXBWYWx1ZVN5bmMoKTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgZWwgPSB0aGlzLmVsLm5hdGl2ZUVsZW1lbnQ7XHJcblxyXG4gICAgICAgIC8vIElucHV0IGV2ZW50XHJcbiAgICAgICAgdGhpcy5yZW5kZXJlci5saXN0ZW4oZWwsICdpbnB1dCcsIChldmVudDogRXZlbnQpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnBhcnNlSW5wdXRWYWx1ZShldmVudC50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCk7XHJcbiAgICAgICAgICAgIHRoaXMuc3RhdGUudmFsdWUuc2V0KHZhbHVlIGFzIFQpO1xyXG4gICAgICAgICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlIGFzIFQpO1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvLyBCbHVyIGV2ZW50XHJcbiAgICAgICAgdGhpcy5yZW5kZXJlci5saXN0ZW4oZWwsICdibHVyJywgKCkgPT4ge1xyXG4gICAgICAgICAgICB0aGlzLnN0YXRlLnRvdWNoZWQuc2V0KHRydWUpO1xyXG4gICAgICAgICAgICB0aGlzLm9uVG91Y2hlZCgpO1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvLyBTdGF0ZSDihpIgRWxlbWVudCBzeW5jIChlZmZlY3QpXHJcbiAgICAgICAgdGhpcy5lZmZlY3RSZWYgPSBlZmZlY3QoKCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuc3RhdGUudmFsdWUoKTtcclxuICAgICAgICAgICAgdGhpcy51cGRhdGVFbGVtZW50VmFsdWUodmFsdWUpO1xyXG4gICAgICAgIH0pO1xyXG4gICAgfVxyXG5cclxuICAgIHByaXZhdGUgcGFyc2VJbnB1dFZhbHVlKHRhcmdldDogSFRNTElucHV0RWxlbWVudCk6IHVua25vd24ge1xyXG4gICAgICAgIHN3aXRjaCAodGFyZ2V0LnR5cGUpIHtcclxuICAgICAgICAgICAgY2FzZSAnbnVtYmVyJzpcclxuICAgICAgICAgICAgY2FzZSAncmFuZ2UnOlxyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZUFzTnVtYmVyO1xyXG4gICAgICAgICAgICBjYXNlICdjaGVja2JveCc6XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gdGFyZ2V0LmNoZWNrZWQ7XHJcbiAgICAgICAgICAgIGNhc2UgJ2RhdGUnOlxyXG4gICAgICAgICAgICBjYXNlICdkYXRldGltZS1sb2NhbCc6XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gdGFyZ2V0LnZhbHVlQXNEYXRlO1xyXG4gICAgICAgICAgICBkZWZhdWx0OlxyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSB1cGRhdGVFbGVtZW50VmFsdWUodmFsdWU6IFQpOiB2b2lkIHtcclxuICAgICAgICBjb25zdCBlbCA9IHRoaXMuZWwubmF0aXZlRWxlbWVudDtcclxuICAgICAgICBjb25zdCB0eXBlID0gZWwudHlwZTtcclxuXHJcbiAgICAgICAgaWYgKHR5cGUgPT09ICdjaGVja2JveCcpIHtcclxuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRQcm9wZXJ0eShlbCwgJ2NoZWNrZWQnLCAhIXZhbHVlKTtcclxuICAgICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdkYXRlJyAmJiB2YWx1ZSBpbnN0YW5jZW9mIERhdGUpIHtcclxuICAgICAgICAgICAgdGhpcy5yZW5kZXJlci5zZXRQcm9wZXJ0eShlbCwgJ3ZhbHVlJywgdmFsdWUudG9JU09TdHJpbmcoKS5zcGxpdCgnVCcpWzBdKTtcclxuICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KGVsLCAndmFsdWUnLCB2YWx1ZSA/PyAnJyk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG59XHJcbiJdfQ==