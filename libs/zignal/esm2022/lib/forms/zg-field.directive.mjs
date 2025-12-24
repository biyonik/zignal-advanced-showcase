import { Directive, Input, ElementRef, Renderer2, inject, effect } from '@angular/core';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS } from '@angular/forms';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: Herhangi bir input elementine Zignal field bağlayan directive.
 * ControlValueAccessor implementasyonu ile Angular Forms entegrasyonu sağlar.
 * Field'ın Zod validasyonunu Angular validator olarak kullanır.
 *
 * EN: Directive that binds a Zignal field to any input element.
 * Provides Angular Forms integration with ControlValueAccessor implementation.
 * Uses the field's Zod validation as an Angular validator.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Zignal field'ını herhangi bir input elementine bağlayan directive.
 *
 * Bu directive şunları sağlar:
 * - Angular Reactive Forms ile tam entegrasyon
 * - Zod validasyonunun Angular validator olarak kullanımı
 * - Field config'den otomatik attribute'lar (placeholder, required, disabled)
 * - Signal-based reaktif state yönetimi
 *
 * EN: Directive that binds a Zignal field to any input element.
 *
 * This directive provides:
 * - Full integration with Angular Reactive Forms
 * - Use of Zod validation as Angular validator
 * - Automatic attributes from field config (placeholder, required, disabled)
 * - Signal-based reactive state management
 *
 * @example
 * ```html
 * <!-- Basit kullanım -->
 * <input zgField [field]="emailField" formControlName="email" />
 *
 * <!-- Tüm özelliklerle -->
 * <input
 *   zgField
 *   [field]="emailField"
 *   formControlName="email"
 *   [showErrors]="true"
 * />
 * ```
 */
export class ZgFieldDirective {
    el = inject(ElementRef);
    renderer = inject(Renderer2);
    /**
     * TR: Bağlanacak Zignal field instance'ı.
   *
   * EN: Zignal field instance to bind.
   */
    field;
    /**
     * TR: Field state'i. Opsiyonel - verilmezse otomatik oluşturulur.
     *
     * EN: Field state. Optional - created automatically if not provided.
     */
    fieldState;
    /**
     * TR: Hata mesajlarını otomatik göster.
     *
     * EN: Automatically show error messages.
     */
    showErrors = false;
    onChange = () => { };
    onTouched = () => { };
    internalState;
    /**
     * TR: Aktif field state'ini döner.
     *
     * EN: Returns active field state.
     */
    get state() {
        return this.fieldState ?? this.internalState;
    }
    ngOnInit() {
        // TR: State yoksa oluştur
        // EN: Create state if not provided
        if (!this.fieldState) {
            this.internalState = this.field.createValue();
        }
        this.applyFieldAttributes();
        this.setupValueSync();
    }
    ngOnDestroy() {
        // TR: Cleanup effect tarafından otomatik yapılır
        // EN: Cleanup is done automatically by effect
    }
    // ===========================================================================
    // TR: ControlValueAccessor Implementation
    // EN: ControlValueAccessor Implementation
    // ===========================================================================
    /**
     * TR: Angular Forms'tan gelen değeri field state'e yazar.
     *
     * EN: Writes value from Angular Forms to field state.
     */
    writeValue(value) {
        if (this.state) {
            this.state.value.set(value);
        }
        this.updateElementValue(value);
    }
    /**
     * TR: Değer değişikliği callback'ini kaydeder.
     *
     * EN: Registers value change callback.
     */
    registerOnChange(fn) {
        this.onChange = fn;
    }
    /**
     * TR: Touched callback'ini kaydeder.
     *
     * EN: Registers touched callback.
     */
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    /**
     * TR: Disabled durumunu ayarlar.
     *
     * EN: Sets disabled state.
     */
    setDisabledState(isDisabled) {
        this.renderer.setProperty(this.el.nativeElement, 'disabled', isDisabled);
    }
    // ===========================================================================
    // TR: Validator Implementation
    // EN: Validator Implementation
    // ===========================================================================
    /**
     * TR: Zod schema'yı Angular validator olarak çalıştırır.
     *
     * EN: Runs Zod schema as Angular validator.
     */
    validate(control) {
        if (!this.field)
            return null;
        const result = this.field.schema().safeParse(control.value);
        if (result.success) {
            return null;
        }
        // TR: Zod hatalarını Angular ValidationErrors formatına çevir
        // EN: Convert Zod errors to Angular ValidationErrors format
        const errors = {};
        for (const error of result.error.errors) {
            const key = error.code || 'zodError';
            errors[key] = {
                message: error.message,
                path: error.path,
            };
        }
        return errors;
    }
    // ===========================================================================
    // TR: Private Methods
    // EN: Private Methods
    // ===========================================================================
    /**
     * TR: Field config'den HTML attribute'larını uygular.
     *
     * EN: Applies HTML attributes from field config.
     */
    applyFieldAttributes() {
        const el = this.el.nativeElement;
        const config = this.field.config;
        // Placeholder
        if (config.placeholder) {
            this.renderer.setAttribute(el, 'placeholder', config.placeholder);
        }
        // Required
        if (config.required) {
            this.renderer.setAttribute(el, 'required', '');
        }
        // Disabled
        if (config.disabled) {
            this.renderer.setProperty(el, 'disabled', true);
        }
        // Readonly
        if (config.readonly) {
            this.renderer.setAttribute(el, 'readonly', '');
        }
        // Aria-label
        this.renderer.setAttribute(el, 'aria-label', this.field.label);
    }
    /**
     * TR: Input event'lerini dinleyerek value sync sağlar.
     *
     * EN: Sets up value sync by listening to input events.
     */
    setupValueSync() {
        const el = this.el.nativeElement;
        // TR: Input event - değer değiştiğinde
        // EN: Input event - when value changes
        this.renderer.listen(el, 'input', (event) => {
            const target = event.target;
            const value = this.parseInputValue(target);
            this.state.value.set(value);
            this.onChange(value);
        });
        // TR: Blur event - touched olduğunda
        // EN: Blur event - when touched
        this.renderer.listen(el, 'blur', () => {
            this.state.touched.set(true);
            this.onTouched();
        });
        // TR: State değişikliklerini izle (effect ile)
        // EN: Watch state changes (with effect)
        effect(() => {
            const value = this.state.value();
            this.updateElementValue(value);
        }, { allowSignalWrites: true });
    }
    /**
     * TR: Input değerini tipine göre parse eder.
     *
     * EN: Parses input value according to its type.
     */
    parseInputValue(target) {
        const type = target.type;
        switch (type) {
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
    /**
     * TR: Element değerini günceller.
     *
     * EN: Updates element value.
     */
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
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "17.3.12", type: ZgFieldDirective, isStandalone: true, selector: "[zgField]", inputs: { field: "field", fieldState: "fieldState", showErrors: "showErrors" }, providers: [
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
        }], propDecorators: { field: [{
                type: Input,
                args: [{ required: true }]
            }], fieldState: [{
                type: Input
            }], showErrors: [{
                type: Input
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZmllbGQuZGlyZWN0aXZlLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9mb3Jtcy96Zy1maWVsZC5kaXJlY3RpdmUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUNMLFNBQVMsRUFDVCxLQUFLLEVBR0wsVUFBVSxFQUNWLFNBQVMsRUFDVCxNQUFNLEVBQ04sTUFBTSxFQUNQLE1BQU0sZUFBZSxDQUFDO0FBQ3ZCLE9BQU8sRUFFTCxpQkFBaUIsRUFDakIsYUFBYSxFQUlkLE1BQU0sZ0JBQWdCLENBQUM7O0FBR3hCOzs7Ozs7Ozs7Ozs7R0FZRztBQUVIOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0E4Qkc7QUFpQkgsTUFBTSxPQUFPLGdCQUFnQjtJQUduQixFQUFFLEdBQUcsTUFBTSxDQUFDLFVBQVUsQ0FBQyxDQUFDO0lBQ3hCLFFBQVEsR0FBRyxNQUFNLENBQUMsU0FBUyxDQUFDLENBQUM7SUFDbkM7Ozs7S0FJQztJQUN3QixLQUFLLENBQWE7SUFFN0M7Ozs7T0FJRztJQUNNLFVBQVUsQ0FBaUI7SUFFcEM7Ozs7T0FJRztJQUNNLFVBQVUsR0FBRyxLQUFLLENBQUM7SUFFcEIsUUFBUSxHQUF1QixHQUFHLEVBQUUsR0FBRSxDQUFDLENBQUM7SUFDeEMsU0FBUyxHQUFlLEdBQUcsRUFBRSxHQUFFLENBQUMsQ0FBQztJQUNqQyxhQUFhLENBQWlCO0lBRXRDOzs7O09BSUc7SUFDSCxJQUFJLEtBQUs7UUFDUCxPQUFPLElBQUksQ0FBQyxVQUFVLElBQUksSUFBSSxDQUFDLGFBQWMsQ0FBQztJQUNoRCxDQUFDO0lBRUQsUUFBUTtRQUNOLDBCQUEwQjtRQUMxQixtQ0FBbUM7UUFDbkMsSUFBSSxDQUFDLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNyQixJQUFJLENBQUMsYUFBYSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsV0FBVyxFQUFFLENBQUM7UUFDaEQsQ0FBQztRQUVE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RUFBRSxLQUFLLENBQUMsV0FBVyxFQUFFLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDNUUsQ0FBQzthQUFNLENBQUM7WUFDTixJQUFJLENBQUMsUUFBUSxDQUFDLFdBQVcsQ0FBQyxFQUFFLEVBQUUsT0FBTyxFQUFFLEtBQUssSUFBSSxFQUFFLENBQUMsQ0FBQztRQUN0RCxDQUFDO0lBQ0gsQ0FBQzt3R0FoUFUsZ0JBQWdCOzRGQUFoQixnQkFBZ0Isd0lBYmhCO1lBQ1Q7Z0JBQ0UsT0FBTyxFQUFFLGlCQUFpQjtnQkFDMUIsV0FBVyxFQUFFLGdCQUFnQjtnQkFDN0IsS0FBSyxFQUFFLElBQUk7YUFDWjtZQUNEO2dCQUNFLE9BQU8sRUFBRSxhQUFhO2dCQUN0QixXQUFXLEVBQUUsZ0JBQWdCO2dCQUM3QixLQUFLLEVBQUUsSUFBSTthQUNaO1NBQ0Y7OzRGQUVVLGdCQUFnQjtrQkFoQjVCLFNBQVM7bUJBQUM7b0JBQ1QsUUFBUSxFQUFFLFdBQVc7b0JBQ3JCLFVBQVUsRUFBRSxJQUFJO29CQUNoQixTQUFTLEVBQUU7d0JBQ1Q7NEJBQ0UsT0FBTyxFQUFFLGlCQUFpQjs0QkFDMUIsV0FBVyxrQkFBa0I7NEJBQzdCLEtBQUssRUFBRSxJQUFJO3lCQUNaO3dCQUNEOzRCQUNFLE9BQU8sRUFBRSxhQUFhOzRCQUN0QixXQUFXLGtCQUFrQjs0QkFDN0IsS0FBSyxFQUFFLElBQUk7eUJBQ1o7cUJBQ0Y7aUJBQ0Y7OEJBVzRCLEtBQUs7c0JBQS9CLEtBQUs7dUJBQUMsRUFBRSxRQUFRLEVBQUUsSUFBSSxFQUFFO2dCQU9oQixVQUFVO3NCQUFsQixLQUFLO2dCQU9HLFVBQVU7c0JBQWxCLEtBQUsiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xuICBEaXJlY3RpdmUsXG4gIElucHV0LFxuICBPbkluaXQsXG4gIE9uRGVzdHJveSxcbiAgRWxlbWVudFJlZixcbiAgUmVuZGVyZXIyLFxuICBpbmplY3QsXG4gIGVmZmVjdFxufSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7XG4gIENvbnRyb2xWYWx1ZUFjY2Vzc29yLFxuICBOR19WQUxVRV9BQ0NFU1NPUixcbiAgTkdfVkFMSURBVE9SUyxcbiAgVmFsaWRhdG9yLFxuICBBYnN0cmFjdENvbnRyb2wsXG4gIFZhbGlkYXRpb25FcnJvcnNcbn0gZnJvbSAnQGFuZ3VsYXIvZm9ybXMnO1xuaW1wb3J0IHsgSUZpZWxkLCBGaWVsZFZhbHVlIH0gZnJvbSAnLi4vY29yZS9pbnRlcmZhY2VzJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogSGVyaGFuZ2kgYmlyIGlucHV0IGVsZW1lbnRpbmUgWmlnbmFsIGZpZWxkIGJhxJ9sYXlhbiBkaXJlY3RpdmUuXG4gKiBDb250cm9sVmFsdWVBY2Nlc3NvciBpbXBsZW1lbnRhc3lvbnUgaWxlIEFuZ3VsYXIgRm9ybXMgZW50ZWdyYXN5b251IHNhxJ9sYXIuXG4gKiBGaWVsZCfEsW4gWm9kIHZhbGlkYXN5b251bnUgQW5ndWxhciB2YWxpZGF0b3Igb2xhcmFrIGt1bGxhbsSxci5cbiAqXG4gKiBFTjogRGlyZWN0aXZlIHRoYXQgYmluZHMgYSBaaWduYWwgZmllbGQgdG8gYW55IGlucHV0IGVsZW1lbnQuXG4gKiBQcm92aWRlcyBBbmd1bGFyIEZvcm1zIGludGVncmF0aW9uIHdpdGggQ29udHJvbFZhbHVlQWNjZXNzb3IgaW1wbGVtZW50YXRpb24uXG4gKiBVc2VzIHRoZSBmaWVsZCdzIFpvZCB2YWxpZGF0aW9uIGFzIGFuIEFuZ3VsYXIgdmFsaWRhdG9yLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBaaWduYWwgZmllbGQnxLFuxLEgaGVyaGFuZ2kgYmlyIGlucHV0IGVsZW1lbnRpbmUgYmHEn2xheWFuIGRpcmVjdGl2ZS5cbiAqXG4gKiBCdSBkaXJlY3RpdmUgxZ91bmxhcsSxIHNhxJ9sYXI6XG4gKiAtIEFuZ3VsYXIgUmVhY3RpdmUgRm9ybXMgaWxlIHRhbSBlbnRlZ3Jhc3lvblxuICogLSBab2QgdmFsaWRhc3lvbnVudW4gQW5ndWxhciB2YWxpZGF0b3Igb2xhcmFrIGt1bGxhbsSxbcSxXG4gKiAtIEZpZWxkIGNvbmZpZydkZW4gb3RvbWF0aWsgYXR0cmlidXRlJ2xhciAocGxhY2Vob2xkZXIsIHJlcXVpcmVkLCBkaXNhYmxlZClcbiAqIC0gU2lnbmFsLWJhc2VkIHJlYWt0aWYgc3RhdGUgecO2bmV0aW1pXG4gKlxuICogRU46IERpcmVjdGl2ZSB0aGF0IGJpbmRzIGEgWmlnbmFsIGZpZWxkIHRvIGFueSBpbnB1dCBlbGVtZW50LlxuICpcbiAqIFRoaXMgZGlyZWN0aXZlIHByb3ZpZGVzOlxuICogLSBGdWxsIGludGVncmF0aW9uIHdpdGggQW5ndWxhciBSZWFjdGl2ZSBGb3Jtc1xuICogLSBVc2Ugb2YgWm9kIHZhbGlkYXRpb24gYXMgQW5ndWxhciB2YWxpZGF0b3JcbiAqIC0gQXV0b21hdGljIGF0dHJpYnV0ZXMgZnJvbSBmaWVsZCBjb25maWcgKHBsYWNlaG9sZGVyLCByZXF1aXJlZCwgZGlzYWJsZWQpXG4gKiAtIFNpZ25hbC1iYXNlZCByZWFjdGl2ZSBzdGF0ZSBtYW5hZ2VtZW50XG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYGh0bWxcbiAqIDwhLS0gQmFzaXQga3VsbGFuxLFtIC0tPlxuICogPGlucHV0IHpnRmllbGQgW2ZpZWxkXT1cImVtYWlsRmllbGRcIiBmb3JtQ29udHJvbE5hbWU9XCJlbWFpbFwiIC8+XG4gKlxuICogPCEtLSBUw7xtIMO2emVsbGlrbGVybGUgLS0+XG4gKiA8aW5wdXRcbiAqICAgemdGaWVsZFxuICogICBbZmllbGRdPVwiZW1haWxGaWVsZFwiXG4gKiAgIGZvcm1Db250cm9sTmFtZT1cImVtYWlsXCJcbiAqICAgW3Nob3dFcnJvcnNdPVwidHJ1ZVwiXG4gKiAvPlxuICogYGBgXG4gKi9cbkBEaXJlY3RpdmUoe1xuICBzZWxlY3RvcjogJ1t6Z0ZpZWxkXScsXG4gIHN0YW5kYWxvbmU6IHRydWUsXG4gIHByb3ZpZGVyczogW1xuICAgIHtcbiAgICAgIHByb3ZpZGU6IE5HX1ZBTFVFX0FDQ0VTU09SLFxuICAgICAgdXNlRXhpc3Rpbmc6IFpnRmllbGREaXJlY3RpdmUsXG4gICAgICBtdWx0aTogdHJ1ZSxcbiAgICB9LFxuICAgIHtcbiAgICAgIHByb3ZpZGU6IE5HX1ZBTElEQVRPUlMsXG4gICAgICB1c2VFeGlzdGluZzogWmdGaWVsZERpcmVjdGl2ZSxcbiAgICAgIG11bHRpOiB0cnVlLFxuICAgIH0sXG4gIF0sXG59KVxuZXhwb3J0IGNsYXNzIFpnRmllbGREaXJlY3RpdmU8VCA9IHVua25vd24+XG4gIGltcGxlbWVudHMgQ29udHJvbFZhbHVlQWNjZXNzb3IsIFZhbGlkYXRvciwgT25Jbml0LCBPbkRlc3Ryb3lcbntcbiAgcHJpdmF0ZSBlbCA9IGluamVjdChFbGVtZW50UmVmKTtcbiAgcHJpdmF0ZSByZW5kZXJlciA9IGluamVjdChSZW5kZXJlcjIpO1xuICAgIC8qKlxuICAgICAqIFRSOiBCYcSfbGFuYWNhayBaaWduYWwgZmllbGQgaW5zdGFuY2UnxLEuXG4gICAqXG4gICAqIEVOOiBaaWduYWwgZmllbGQgaW5zdGFuY2UgdG8gYmluZC5cbiAgICovXG4gIEBJbnB1dCh7IHJlcXVpcmVkOiB0cnVlIH0pIGZpZWxkITogSUZpZWxkPFQ+O1xuXG4gIC8qKlxuICAgKiBUUjogRmllbGQgc3RhdGUnaS4gT3BzaXlvbmVsIC0gdmVyaWxtZXpzZSBvdG9tYXRpayBvbHXFn3R1cnVsdXIuXG4gICAqXG4gICAqIEVOOiBGaWVsZCBzdGF0ZS4gT3B0aW9uYWwgLSBjcmVhdGVkIGF1dG9tYXRpY2FsbHkgaWYgbm90IHByb3ZpZGVkLlxuICAgKi9cbiAgQElucHV0KCkgZmllbGRTdGF0ZT86IEZpZWxkVmFsdWU8VD47XG5cbiAgLyoqXG4gICAqIFRSOiBIYXRhIG1lc2FqbGFyxLFuxLEgb3RvbWF0aWsgZ8O2c3Rlci5cbiAgICpcbiAgICogRU46IEF1dG9tYXRpY2FsbHkgc2hvdyBlcnJvciBtZXNzYWdlcy5cbiAgICovXG4gIEBJbnB1dCgpIHNob3dFcnJvcnMgPSBmYWxzZTtcblxuICBwcml2YXRlIG9uQ2hhbmdlOiAodmFsdWU6IFQpID0+IHZvaWQgPSAoKSA9PiB7fTtcbiAgcHJpdmF0ZSBvblRvdWNoZWQ6ICgpID0+IHZvaWQgPSAoKSA9PiB7fTtcbiAgcHJpdmF0ZSBpbnRlcm5hbFN0YXRlPzogRmllbGRWYWx1ZTxUPjtcblxuICAvKipcbiAgICogVFI6IEFrdGlmIGZpZWxkIHN0YXRlJ2luaSBkw7ZuZXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGFjdGl2ZSBmaWVsZCBzdGF0ZS5cbiAgICovXG4gIGdldCBzdGF0ZSgpOiBGaWVsZFZhbHVlPFQ+IHtcbiAgICByZXR1cm4gdGhpcy5maWVsZFN0YXRlID8/IHRoaXMuaW50ZXJuYWxTdGF0ZSE7XG4gIH1cblxuICBuZ09uSW5pdCgpOiB2b2lkIHtcbiAgICAvLyBUUjogU3RhdGUgeW9rc2Egb2x1xZ90dXJcbiAgICAvLyBFTjogQ3JlYXRlIHN0YXRlIGlmIG5vdCBwcm92aWRlZFxuICAgIGlmICghdGhpcy5maWVsZFN0YXRlKSB7XG4gICAgICB0aGlzLmludGVybmFsU3RhdGUgPSB0aGlzLmZpZWxkLmNyZWF0ZVZhbHVlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5hcHBseUZpZWxkQXR0cmlidXRlcygpO1xuICAgIHRoaXMuc2V0dXBWYWx1ZVN5bmMoKTtcbiAgfVxuXG4gIG5nT25EZXN0cm95KCk6IHZvaWQge1xuICAgIC8vIFRSOiBDbGVhbnVwIGVmZmVjdCB0YXJhZsSxbmRhbiBvdG9tYXRpayB5YXDEsWzEsXJcbiAgICAvLyBFTjogQ2xlYW51cCBpcyBkb25lIGF1dG9tYXRpY2FsbHkgYnkgZWZmZWN0XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVFI6IENvbnRyb2xWYWx1ZUFjY2Vzc29yIEltcGxlbWVudGF0aW9uXG4gIC8vIEVOOiBDb250cm9sVmFsdWVBY2Nlc3NvciBJbXBsZW1lbnRhdGlvblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAvKipcbiAgICogVFI6IEFuZ3VsYXIgRm9ybXMndGFuIGdlbGVuIGRlxJ9lcmkgZmllbGQgc3RhdGUnZSB5YXphci5cbiAgICpcbiAgICogRU46IFdyaXRlcyB2YWx1ZSBmcm9tIEFuZ3VsYXIgRm9ybXMgdG8gZmllbGQgc3RhdGUuXG4gICAqL1xuICB3cml0ZVZhbHVlKHZhbHVlOiBUKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUpIHtcbiAgICAgIHRoaXMuc3RhdGUudmFsdWUuc2V0KHZhbHVlKTtcbiAgICB9XG4gICAgdGhpcy51cGRhdGVFbGVtZW50VmFsdWUodmFsdWUpO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBEZcSfZXIgZGXEn2nFn2lrbGnEn2kgY2FsbGJhY2snaW5pIGtheWRlZGVyLlxuICAgKlxuICAgKiBFTjogUmVnaXN0ZXJzIHZhbHVlIGNoYW5nZSBjYWxsYmFjay5cbiAgICovXG4gIHJlZ2lzdGVyT25DaGFuZ2UoZm46ICh2YWx1ZTogVCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25DaGFuZ2UgPSBmbjtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogVG91Y2hlZCBjYWxsYmFjaydpbmkga2F5ZGVkZXIuXG4gICAqXG4gICAqIEVOOiBSZWdpc3RlcnMgdG91Y2hlZCBjYWxsYmFjay5cbiAgICovXG4gIHJlZ2lzdGVyT25Ub3VjaGVkKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblRvdWNoZWQgPSBmbjtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogRGlzYWJsZWQgZHVydW11bnUgYXlhcmxhci5cbiAgICpcbiAgICogRU46IFNldHMgZGlzYWJsZWQgc3RhdGUuXG4gICAqL1xuICBzZXREaXNhYmxlZFN0YXRlKGlzRGlzYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KHRoaXMuZWwubmF0aXZlRWxlbWVudCwgJ2Rpc2FibGVkJywgaXNEaXNhYmxlZCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVFI6IFZhbGlkYXRvciBJbXBsZW1lbnRhdGlvblxuICAvLyBFTjogVmFsaWRhdG9yIEltcGxlbWVudGF0aW9uXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIC8qKlxuICAgKiBUUjogWm9kIHNjaGVtYSd5xLEgQW5ndWxhciB2YWxpZGF0b3Igb2xhcmFrIMOnYWzEscWfdMSxcsSxci5cbiAgICpcbiAgICogRU46IFJ1bnMgWm9kIHNjaGVtYSBhcyBBbmd1bGFyIHZhbGlkYXRvci5cbiAgICovXG4gIHZhbGlkYXRlKGNvbnRyb2w6IEFic3RyYWN0Q29udHJvbCk6IFZhbGlkYXRpb25FcnJvcnMgfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuZmllbGQpIHJldHVybiBudWxsO1xuXG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5maWVsZC5zY2hlbWEoKS5zYWZlUGFyc2UoY29udHJvbC52YWx1ZSk7XG5cbiAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8vIFRSOiBab2QgaGF0YWxhcsSxbsSxIEFuZ3VsYXIgVmFsaWRhdGlvbkVycm9ycyBmb3JtYXTEsW5hIMOnZXZpclxuICAgIC8vIEVOOiBDb252ZXJ0IFpvZCBlcnJvcnMgdG8gQW5ndWxhciBWYWxpZGF0aW9uRXJyb3JzIGZvcm1hdFxuICAgIGNvbnN0IGVycm9yczogVmFsaWRhdGlvbkVycm9ycyA9IHt9O1xuICAgIGZvciAoY29uc3QgZXJyb3Igb2YgcmVzdWx0LmVycm9yLmVycm9ycykge1xuICAgICAgY29uc3Qga2V5ID0gZXJyb3IuY29kZSB8fCAnem9kRXJyb3InO1xuICAgICAgZXJyb3JzW2tleV0gPSB7XG4gICAgICAgIG1lc3NhZ2U6IGVycm9yLm1lc3NhZ2UsXG4gICAgICAgIHBhdGg6IGVycm9yLnBhdGgsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiBlcnJvcnM7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVFI6IFByaXZhdGUgTWV0aG9kc1xuICAvLyBFTjogUHJpdmF0ZSBNZXRob2RzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIC8qKlxuICAgKiBUUjogRmllbGQgY29uZmlnJ2RlbiBIVE1MIGF0dHJpYnV0ZSdsYXLEsW7EsSB1eWd1bGFyLlxuICAgKlxuICAgKiBFTjogQXBwbGllcyBIVE1MIGF0dHJpYnV0ZXMgZnJvbSBmaWVsZCBjb25maWcuXG4gICAqL1xuICBwcml2YXRlIGFwcGx5RmllbGRBdHRyaWJ1dGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5lbC5uYXRpdmVFbGVtZW50O1xuICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmllbGQuY29uZmlnO1xuXG4gICAgLy8gUGxhY2Vob2xkZXJcbiAgICBpZiAoY29uZmlnLnBsYWNlaG9sZGVyKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldEF0dHJpYnV0ZShlbCwgJ3BsYWNlaG9sZGVyJywgY29uZmlnLnBsYWNlaG9sZGVyKTtcbiAgICB9XG5cbiAgICAvLyBSZXF1aXJlZFxuICAgIGlmIChjb25maWcucmVxdWlyZWQpIHtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0QXR0cmlidXRlKGVsLCAncmVxdWlyZWQnLCAnJyk7XG4gICAgfVxuXG4gICAgLy8gRGlzYWJsZWRcbiAgICBpZiAoY29uZmlnLmRpc2FibGVkKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KGVsLCAnZGlzYWJsZWQnLCB0cnVlKTtcbiAgICB9XG5cbiAgICAvLyBSZWFkb25seVxuICAgIGlmIChjb25maWcucmVhZG9ubHkpIHtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0QXR0cmlidXRlKGVsLCAncmVhZG9ubHknLCAnJyk7XG4gICAgfVxuXG4gICAgLy8gQXJpYS1sYWJlbFxuICAgIHRoaXMucmVuZGVyZXIuc2V0QXR0cmlidXRlKGVsLCAnYXJpYS1sYWJlbCcsIHRoaXMuZmllbGQubGFiZWwpO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBJbnB1dCBldmVudCdsZXJpbmkgZGlubGV5ZXJlayB2YWx1ZSBzeW5jIHNhxJ9sYXIuXG4gICAqXG4gICAqIEVOOiBTZXRzIHVwIHZhbHVlIHN5bmMgYnkgbGlzdGVuaW5nIHRvIGlucHV0IGV2ZW50cy5cbiAgICovXG4gIHByaXZhdGUgc2V0dXBWYWx1ZVN5bmMoKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSB0aGlzLmVsLm5hdGl2ZUVsZW1lbnQ7XG5cbiAgICAvLyBUUjogSW5wdXQgZXZlbnQgLSBkZcSfZXIgZGXEn2nFn3RpxJ9pbmRlXG4gICAgLy8gRU46IElucHV0IGV2ZW50IC0gd2hlbiB2YWx1ZSBjaGFuZ2VzXG4gICAgdGhpcy5yZW5kZXJlci5saXN0ZW4oZWwsICdpbnB1dCcsIChldmVudDogRXZlbnQpID0+IHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGV2ZW50LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnBhcnNlSW5wdXRWYWx1ZSh0YXJnZXQpO1xuICAgICAgdGhpcy5zdGF0ZS52YWx1ZS5zZXQodmFsdWUgYXMgVCk7XG4gICAgICB0aGlzLm9uQ2hhbmdlKHZhbHVlIGFzIFQpO1xuICAgIH0pO1xuXG4gICAgLy8gVFI6IEJsdXIgZXZlbnQgLSB0b3VjaGVkIG9sZHXEn3VuZGFcbiAgICAvLyBFTjogQmx1ciBldmVudCAtIHdoZW4gdG91Y2hlZFxuICAgIHRoaXMucmVuZGVyZXIubGlzdGVuKGVsLCAnYmx1cicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUudG91Y2hlZC5zZXQodHJ1ZSk7XG4gICAgICB0aGlzLm9uVG91Y2hlZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gVFI6IFN0YXRlIGRlxJ9pxZ9pa2xpa2xlcmluaSBpemxlIChlZmZlY3QgaWxlKVxuICAgIC8vIEVOOiBXYXRjaCBzdGF0ZSBjaGFuZ2VzICh3aXRoIGVmZmVjdClcbiAgICBlZmZlY3QoKCkgPT4ge1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnN0YXRlLnZhbHVlKCk7XG4gICAgICB0aGlzLnVwZGF0ZUVsZW1lbnRWYWx1ZSh2YWx1ZSk7XG4gICAgfSwgeyBhbGxvd1NpZ25hbFdyaXRlczogdHJ1ZSB9KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogSW5wdXQgZGXEn2VyaW5pIHRpcGluZSBnw7ZyZSBwYXJzZSBlZGVyLlxuICAgKlxuICAgKiBFTjogUGFyc2VzIGlucHV0IHZhbHVlIGFjY29yZGluZyB0byBpdHMgdHlwZS5cbiAgICovXG4gIHByaXZhdGUgcGFyc2VJbnB1dFZhbHVlKHRhcmdldDogSFRNTElucHV0RWxlbWVudCk6IHVua25vd24ge1xuICAgIGNvbnN0IHR5cGUgPSB0YXJnZXQudHlwZTtcblxuICAgIHN3aXRjaCAodHlwZSkge1xuICAgICAgY2FzZSAnbnVtYmVyJzpcbiAgICAgIGNhc2UgJ3JhbmdlJzpcbiAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZUFzTnVtYmVyO1xuICAgICAgY2FzZSAnY2hlY2tib3gnOlxuICAgICAgICByZXR1cm4gdGFyZ2V0LmNoZWNrZWQ7XG4gICAgICBjYXNlICdkYXRlJzpcbiAgICAgIGNhc2UgJ2RhdGV0aW1lLWxvY2FsJzpcbiAgICAgICAgcmV0dXJuIHRhcmdldC52YWx1ZUFzRGF0ZTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHJldHVybiB0YXJnZXQudmFsdWU7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBFbGVtZW50IGRlxJ9lcmluaSBnw7xuY2VsbGVyLlxuICAgKlxuICAgKiBFTjogVXBkYXRlcyBlbGVtZW50IHZhbHVlLlxuICAgKi9cbiAgcHJpdmF0ZSB1cGRhdGVFbGVtZW50VmFsdWUodmFsdWU6IFQpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IHRoaXMuZWwubmF0aXZlRWxlbWVudDtcbiAgICBjb25zdCB0eXBlID0gZWwudHlwZTtcblxuICAgIGlmICh0eXBlID09PSAnY2hlY2tib3gnKSB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnNldFByb3BlcnR5KGVsLCAnY2hlY2tlZCcsICEhdmFsdWUpO1xuICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gJ2RhdGUnICYmIHZhbHVlIGluc3RhbmNlb2YgRGF0ZSkge1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRQcm9wZXJ0eShlbCwgJ3ZhbHVlJywgdmFsdWUudG9JU09TdHJpbmcoKS5zcGxpdCgnVCcpWzBdKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZW5kZXJlci5zZXRQcm9wZXJ0eShlbCwgJ3ZhbHVlJywgdmFsdWUgPz8gJycpO1xuICAgIH1cbiAgfVxufVxuIl19