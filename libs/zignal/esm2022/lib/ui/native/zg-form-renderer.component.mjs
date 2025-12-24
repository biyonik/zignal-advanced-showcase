import { Component, ChangeDetectionStrategy, input, computed, output } from '@angular/core';
import { GroupField } from '../../fields/group.field';
import { ArrayField } from '../../fields/array.field';
import { ZgAutoFieldComponent } from './zg-auto-field.component';
import { ZgNativeGroupComponent } from './zg-native-group.component';
import { ZgNativeArrayComponent } from './zg-native-array.component';
import { FormsModule } from "@angular/forms";
import { NgStyle } from "@angular/common";
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
export class ZgFormRendererComponent {
    schema = input.required();
    formState = input.required();
    config = input();
    submitted = output();
    resetted = output();
    fields = computed(() => this.schema().getFields());
    isGroupField(field) {
        return field instanceof GroupField;
    }
    isArrayField(field) {
        return field instanceof ArrayField;
    }
    asGroupField(field) {
        return field;
    }
    asArrayField(field) {
        return field;
    }
    getFieldValue(name) {
        const fields = this.formState().fields;
        return fields[name]?.value() ?? null;
    }
    setFieldValue(name, value) {
        this.formState().setValue(name, value);
    }
    getGroupState(field) {
        // GroupField için özel state yönetimi
        const groupField = field;
        const currentValue = this.getFieldValue(field.name);
        return groupField.createGroupState(currentValue ?? {});
    }
    getArrayState(field) {
        // ArrayField için özel state yönetimi
        const arrayField = field;
        const currentValue = this.getFieldValue(field.name);
        return arrayField.createArrayState(currentValue ?? []);
    }
    async handleSubmit(event) {
        event.preventDefault();
        const isValid = await this.formState().validateAll();
        if (isValid) {
            try {
                const values = this.formState().getValues();
                this.submitted.emit(values);
            }
            catch (error) {
                console.error('Form validation failed:', error);
            }
        }
    }
    handleReset() {
        this.formState().reset();
        this.resetted.emit();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormRendererComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgFormRendererComponent, isStandalone: true, selector: "zg-form-renderer", inputs: { schema: { classPropertyName: "schema", publicName: "schema", isSignal: true, isRequired: true, transformFunction: null }, formState: { classPropertyName: "formState", publicName: "formState", isSignal: true, isRequired: true, transformFunction: null }, config: { classPropertyName: "config", publicName: "config", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { submitted: "submitted", resetted: "resetted" }, ngImport: i0, template: `
        <form
                class="zg-form"
                [class.zg-form--vertical]="config()?.layout === 'vertical' || !config()?.layout"
                [class.zg-form--horizontal]="config()?.layout === 'horizontal'"
                [class.zg-form--grid]="config()?.layout === 'grid'"
                [ngStyle]="{'--zg-form-columns': config()?.columns ?? 1}"
                (submit)="handleSubmit($event)">


        @for (field of fields(); track field.name) {
                <div class="zg-form-field">
                    @if (isGroupField(field)) {
                        <zg-native-group
                            [field]="asGroupField(field)"
                            [state]="getGroupState(field)"
                        />
                    } @else if (isArrayField(field)) {
                        <zg-native-array
                            [field]="asArrayField(field)"
                            [state]="getArrayState(field)"
                        />
                    } @else {
                        <zg-auto-field
                            [field]="field"
                            [ngModel]="getFieldValue(field.name)"
                            (ngModelChange)="setFieldValue(field.name, $event)"
                        />
                    }
                </div>
            }
            
            @if (config()?.showSubmitButton !== false || config()?.showResetButton) {
                <div class="zg-form-actions">
                    @if (config()?.showResetButton) {
                        <button 
                            type="button" 
                            class="zg-btn zg-btn--secondary"
                            (click)="handleReset()">
                            {{ config()?.resetText ?? 'Sıfırla' }}
                        </button>
                    }
                    @if (config()?.showSubmitButton !== false) {
                        <button 
                            type="submit" 
                            class="zg-btn zg-btn--primary"
                            [disabled]="config()?.submitDisabledWhenInvalid && !formState().valid()">
                            {{ config()?.submitText ?? 'Kaydet' }}
                        </button>
                    }
                </div>
            }
        </form>
    `, isInline: true, styles: [":host{display:block;--zg-form-columns: 1}.zg-form{display:flex;flex-direction:column;gap:0}.zg-form--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-form--horizontal .zg-form-field{flex:1;min-width:250px}.zg-form--grid{display:grid;grid-template-columns:repeat(var(--zg-form-columns),1fr);gap:1rem}.zg-form-actions{display:flex;gap:.75rem;justify-content:flex-end;margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e5e7eb}.zg-btn{padding:.625rem 1.25rem;border-radius:.375rem;font-size:.875rem;font-weight:500;cursor:pointer;transition:all .15s;border:1px solid transparent}.zg-btn--primary{background:#3b82f6;color:#fff;border-color:#3b82f6}.zg-btn--primary:hover:not(:disabled){background:#2563eb;border-color:#2563eb}.zg-btn--primary:disabled{background:#93c5fd;border-color:#93c5fd;cursor:not-allowed}.zg-btn--secondary{background:#fff;color:#374151;border-color:#d1d5db}.zg-btn--secondary:hover:not(:disabled){background:#f9fafb;border-color:#9ca3af}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "component", type: ZgNativeGroupComponent, selector: "zg-native-group", inputs: ["field", "state", "showErrors"] }, { kind: "component", type: ZgNativeArrayComponent, selector: "zg-native-array", inputs: ["field", "state"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.ɵNgNoValidate, selector: "form:not([ngNoForm]):not([ngNativeValidate])" }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgControlStatusGroup, selector: "[formGroupName],[formArrayName],[ngModelGroup],[formGroup],form:not([ngNoForm]),[ngForm]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "directive", type: i1.NgForm, selector: "form:not([ngNoForm]):not([formGroup]),ng-form,[ngForm]", inputs: ["ngFormOptions"], outputs: ["ngSubmit"], exportAs: ["ngForm"] }, { kind: "directive", type: NgStyle, selector: "[ngStyle]", inputs: ["ngStyle"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormRendererComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-form-renderer', standalone: true, imports: [ZgAutoFieldComponent, ZgNativeGroupComponent, ZgNativeArrayComponent, FormsModule, NgStyle], template: `
        <form
                class="zg-form"
                [class.zg-form--vertical]="config()?.layout === 'vertical' || !config()?.layout"
                [class.zg-form--horizontal]="config()?.layout === 'horizontal'"
                [class.zg-form--grid]="config()?.layout === 'grid'"
                [ngStyle]="{'--zg-form-columns': config()?.columns ?? 1}"
                (submit)="handleSubmit($event)">


        @for (field of fields(); track field.name) {
                <div class="zg-form-field">
                    @if (isGroupField(field)) {
                        <zg-native-group
                            [field]="asGroupField(field)"
                            [state]="getGroupState(field)"
                        />
                    } @else if (isArrayField(field)) {
                        <zg-native-array
                            [field]="asArrayField(field)"
                            [state]="getArrayState(field)"
                        />
                    } @else {
                        <zg-auto-field
                            [field]="field"
                            [ngModel]="getFieldValue(field.name)"
                            (ngModelChange)="setFieldValue(field.name, $event)"
                        />
                    }
                </div>
            }
            
            @if (config()?.showSubmitButton !== false || config()?.showResetButton) {
                <div class="zg-form-actions">
                    @if (config()?.showResetButton) {
                        <button 
                            type="button" 
                            class="zg-btn zg-btn--secondary"
                            (click)="handleReset()">
                            {{ config()?.resetText ?? 'Sıfırla' }}
                        </button>
                    }
                    @if (config()?.showSubmitButton !== false) {
                        <button 
                            type="submit" 
                            class="zg-btn zg-btn--primary"
                            [disabled]="config()?.submitDisabledWhenInvalid && !formState().valid()">
                            {{ config()?.submitText ?? 'Kaydet' }}
                        </button>
                    }
                </div>
            }
        </form>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [":host{display:block;--zg-form-columns: 1}.zg-form{display:flex;flex-direction:column;gap:0}.zg-form--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-form--horizontal .zg-form-field{flex:1;min-width:250px}.zg-form--grid{display:grid;grid-template-columns:repeat(var(--zg-form-columns),1fr);gap:1rem}.zg-form-actions{display:flex;gap:.75rem;justify-content:flex-end;margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e5e7eb}.zg-btn{padding:.625rem 1.25rem;border-radius:.375rem;font-size:.875rem;font-weight:500;cursor:pointer;transition:all .15s;border:1px solid transparent}.zg-btn--primary{background:#3b82f6;color:#fff;border-color:#3b82f6}.zg-btn--primary:hover:not(:disabled){background:#2563eb;border-color:#2563eb}.zg-btn--primary:disabled{background:#93c5fd;border-color:#93c5fd;cursor:not-allowed}.zg-btn--secondary{background:#fff;color:#374151;border-color:#d1d5db}.zg-btn--secondary:hover:not(:disabled){background:#f9fafb;border-color:#9ca3af}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctZm9ybS1yZW5kZXJlci5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL25hdGl2ZS96Zy1mb3JtLXJlbmRlcmVyLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQ0gsU0FBUyxFQUNULHVCQUF1QixFQUN2QixLQUFLLEVBQ0wsUUFBUSxFQUNSLE1BQU0sRUFDVCxNQUFNLGVBQWUsQ0FBQztBQUd2QixPQUFPLEVBQUUsVUFBVSxFQUFFLE1BQU0sMEJBQTBCLENBQUM7QUFDdEQsT0FBTyxFQUFFLFVBQVUsRUFBRSxNQUFNLDBCQUEwQixDQUFDO0FBQ3RELE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLDJCQUEyQixDQUFDO0FBQ2pFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxNQUFNLDZCQUE2QixDQUFDO0FBQ3JFLE9BQU8sRUFBRSxzQkFBc0IsRUFBRSxNQUFNLDZCQUE2QixDQUFDO0FBQ3JFLE9BQU8sRUFBQyxXQUFXLEVBQUMsTUFBTSxnQkFBZ0IsQ0FBQztBQUMzQyxPQUFPLEVBQUMsT0FBTyxFQUFDLE1BQU0saUJBQWlCLENBQUM7OztBQTZKeEMsTUFBTSxPQUFPLHVCQUF1QjtJQUN2QixNQUFNLEdBQUcsS0FBSyxDQUFDLFFBQVEsRUFBaUIsQ0FBQztJQUN6QyxTQUFTLEdBQUcsS0FBSyxDQUFDLFFBQVEsRUFBZ0IsQ0FBQztJQUMzQyxNQUFNLEdBQUcsS0FBSyxFQUFzQixDQUFDO0lBRXJDLFNBQVMsR0FBRyxNQUFNLEVBQUssQ0FBQztJQUN4QixRQUFRLEdBQUcsTUFBTSxFQUFRLENBQUM7SUFHMUIsTUFBTSxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FBQztJQUU1RCxZQUFZLENBQUMsS0FBc0I7UUFDL0IsT0FBTyxLQUFLLFlBQVksVUFBVSxDQUFDO0lBQ3ZDLENBQUM7SUFFRCxZQUFZLENBQUMsS0FBc0I7UUFDL0IsT0FBTyxLQUFLLFlBQVksVUFBVSxDQUFDO0lBQ3ZDLENBQUM7SUFFRCxZQUFZLENBQUMsS0FBc0I7UUFDL0IsT0FBTyxLQUFtQixDQUFDO0lBQy9CLENBQUM7SUFFRCxZQUFZLENBQUMsS0FBc0I7UUFDL0IsT0FBTyxLQUFtQixDQUFDO0lBQy9CLENBQUM7SUFFRCxhQUFhLENBQUMsSUFBWTtRQUN0QixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUMsTUFBNkMsQ0FBQztRQUM5RSxPQUFPLE1BQU0sQ0FBQyxJQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsSUFBSSxJQUFJLENBQUM7SUFDekMsQ0FBQztJQUVELGFBQWEsQ0FBQyxJQUFZLEVBQUUsS0FBYztRQUN0QyxJQUFJLENBQUMsU0FBUyxFQUFFLENBQUMsUUFBUSxDQUFDLElBQWUsRUFBRSxLQUFtQixDQUFDLENBQUM7SUFDcEUsQ0FBQztJQUVELGFBQWEsQ0FBQyxLQUFzQjtRQUNoQyxzQ0FBc0M7UUFDdEMsTUFBTSxVQUFVLEdBQUcsS0FBbUIsQ0FBQztRQUN2QyxNQUFNLFlBQVksR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQTRCLENBQUM7UUFDL0UsT0FBTyxVQUFVLENBQUMsZ0JBQWdCLENBQUMsWUFBWSxJQUFJLEVBQUUsQ0FBQyxDQUFDO0lBQzNELENBQUM7SUFFRCxhQUFhLENBQUMsS0FBc0I7UUFDaEMsc0NBQXNDO1FBQ3RDLE1BQU0sVUFBVSxHQUFHLEtBQW1CLENBQUM7UUFDdkMsTUFBTSxZQUFZLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUE4QixDQUFDO1FBQ2pGLE9BQU8sVUFBVSxDQUFDLGdCQUFnQixDQUFDLFlBQVksSUFBSSxFQUFFLENBQUMsQ0FBQztJQUMzRCxDQUFDO0lBRUQsS0FBSyxDQUFDLFlBQVksQ0FBQyxLQUFZO1FBQzNCLEtBQUssQ0FBQyxjQUFjLEVBQUUsQ0FBQztRQUV2QixNQUFNLE9BQU8sR0FBRyxNQUFNLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxXQUFXLEVBQUUsQ0FBQztRQUVyRCxJQUFJLE9BQU8sRUFBRSxDQUFDO1lBQ1YsSUFBSSxDQUFDO2dCQUNELE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxTQUFTLEVBQUUsQ0FBQyxTQUFTLEVBQUUsQ0FBQztnQkFDNUMsSUFBSSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUM7WUFDaEMsQ0FBQztZQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7Z0JBQ2IsT0FBTyxDQUFDLEtBQUssQ0FBQyx5QkFBeUIsRUFBRSxLQUFLLENBQUMsQ0FBQztZQUNwRCxDQUFDO1FBQ0wsQ0FBQztJQUNMLENBQUM7SUFFRCxXQUFXO1FBQ1AsSUFBSSxDQUFDLFNBQVMsRUFBRSxDQUFDLEtBQUssRUFBRSxDQUFDO1FBQ3pCLElBQUksQ0FBQyxRQUFRLENBQUMsSUFBSSxFQUFFLENBQUM7SUFDekIsQ0FBQzt3R0FwRVEsdUJBQXVCOzRGQUF2Qix1QkFBdUIsMmdCQXBJdEI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0tBcURULHVoQ0F0RFMsb0JBQW9CLG9IQUFFLHNCQUFzQixzR0FBRSxzQkFBc0IsdUZBQUUsV0FBVyx3eEJBQUUsT0FBTzs7NEZBcUkzRix1QkFBdUI7a0JBeEluQyxTQUFTOytCQUNJLGtCQUFrQixjQUNoQixJQUFJLFdBQ1AsQ0FBQyxvQkFBb0IsRUFBRSxzQkFBc0IsRUFBRSxzQkFBc0IsRUFBRSxXQUFXLEVBQUUsT0FBTyxDQUFDLFlBQzNGOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztLQXFEVCxtQkE2RWdCLHVCQUF1QixDQUFDLE1BQU0iLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge1xyXG4gICAgQ29tcG9uZW50LFxyXG4gICAgQ2hhbmdlRGV0ZWN0aW9uU3RyYXRlZ3ksXHJcbiAgICBpbnB1dCxcclxuICAgIGNvbXB1dGVkLFxyXG4gICAgb3V0cHV0XHJcbn0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7IEZvcm1TY2hlbWEsIEZvcm1TdGF0ZSwgRm9ybURhdGFUeXBlIH0gZnJvbSAnLi4vLi4vY29yZS9mb3JtLXN0YXRlJztcclxuaW1wb3J0IHsgSUZpZWxkLCBGaWVsZFZhbHVlIH0gZnJvbSAnLi4vLi4vY29yZS9pbnRlcmZhY2VzJztcclxuaW1wb3J0IHsgR3JvdXBGaWVsZCB9IGZyb20gJy4uLy4uL2ZpZWxkcy9ncm91cC5maWVsZCc7XHJcbmltcG9ydCB7IEFycmF5RmllbGQgfSBmcm9tICcuLi8uLi9maWVsZHMvYXJyYXkuZmllbGQnO1xyXG5pbXBvcnQgeyBaZ0F1dG9GaWVsZENvbXBvbmVudCB9IGZyb20gJy4vemctYXV0by1maWVsZC5jb21wb25lbnQnO1xyXG5pbXBvcnQgeyBaZ05hdGl2ZUdyb3VwQ29tcG9uZW50IH0gZnJvbSAnLi96Zy1uYXRpdmUtZ3JvdXAuY29tcG9uZW50JztcclxuaW1wb3J0IHsgWmdOYXRpdmVBcnJheUNvbXBvbmVudCB9IGZyb20gJy4vemctbmF0aXZlLWFycmF5LmNvbXBvbmVudCc7XHJcbmltcG9ydCB7Rm9ybXNNb2R1bGV9IGZyb20gXCJAYW5ndWxhci9mb3Jtc1wiO1xyXG5pbXBvcnQge05nU3R5bGV9IGZyb20gXCJAYW5ndWxhci9jb21tb25cIjtcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBGb3JtIMWfZW1hc8SxbmEgZ8O2cmUgdMO8bSBhbGFubGFyxLEgb3RvbWF0aWsgcmVuZGVyIGVkZW4gYmlsZcWfZW4uXHJcbiAqIEFkYXB0ZXIgc2lzdGVtaW5pIGt1bGxhbmFyYWsgZmFya2zEsSBVSSBrw7x0w7xwaGFuZWxlcmkgZGVzdGVrbGVyLlxyXG4gKlxyXG4gKiBFTjogQ29tcG9uZW50IHRoYXQgYXV0b21hdGljYWxseSByZW5kZXJzIGFsbCBmaWVsZHMgYmFzZWQgb24gZm9ybSBzY2hlbWEuXHJcbiAqIFN1cHBvcnRzIGRpZmZlcmVudCBVSSBsaWJyYXJpZXMgdXNpbmcgdGhlIGFkYXB0ZXIgc3lzdGVtLlxyXG4gKi9cclxuXHJcbmV4cG9ydCBpbnRlcmZhY2UgRm9ybVJlbmRlcmVyQ29uZmlnIHtcclxuICAgIGxheW91dD86ICd2ZXJ0aWNhbCcgfCAnaG9yaXpvbnRhbCcgfCAnZ3JpZCc7XHJcbiAgICBjb2x1bW5zPzogbnVtYmVyO1xyXG4gICAgc2hvd1N1Ym1pdEJ1dHRvbj86IGJvb2xlYW47XHJcbiAgICBzaG93UmVzZXRCdXR0b24/OiBib29sZWFuO1xyXG4gICAgc3VibWl0VGV4dD86IHN0cmluZztcclxuICAgIHJlc2V0VGV4dD86IHN0cmluZztcclxuICAgIHN1Ym1pdERpc2FibGVkV2hlbkludmFsaWQ/OiBib29sZWFuO1xyXG59XHJcblxyXG5AQ29tcG9uZW50KHtcclxuICAgIHNlbGVjdG9yOiAnemctZm9ybS1yZW5kZXJlcicsXHJcbiAgICBzdGFuZGFsb25lOiB0cnVlLFxyXG4gICAgaW1wb3J0czogW1pnQXV0b0ZpZWxkQ29tcG9uZW50LCBaZ05hdGl2ZUdyb3VwQ29tcG9uZW50LCBaZ05hdGl2ZUFycmF5Q29tcG9uZW50LCBGb3Jtc01vZHVsZSwgTmdTdHlsZV0sXHJcbiAgICB0ZW1wbGF0ZTogYFxyXG4gICAgICAgIDxmb3JtXHJcbiAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWZvcm1cIlxyXG4gICAgICAgICAgICAgICAgW2NsYXNzLnpnLWZvcm0tLXZlcnRpY2FsXT1cImNvbmZpZygpPy5sYXlvdXQgPT09ICd2ZXJ0aWNhbCcgfHwgIWNvbmZpZygpPy5sYXlvdXRcIlxyXG4gICAgICAgICAgICAgICAgW2NsYXNzLnpnLWZvcm0tLWhvcml6b250YWxdPVwiY29uZmlnKCk/LmxheW91dCA9PT0gJ2hvcml6b250YWwnXCJcclxuICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1mb3JtLS1ncmlkXT1cImNvbmZpZygpPy5sYXlvdXQgPT09ICdncmlkJ1wiXHJcbiAgICAgICAgICAgICAgICBbbmdTdHlsZV09XCJ7Jy0temctZm9ybS1jb2x1bW5zJzogY29uZmlnKCk/LmNvbHVtbnMgPz8gMX1cIlxyXG4gICAgICAgICAgICAgICAgKHN1Ym1pdCk9XCJoYW5kbGVTdWJtaXQoJGV2ZW50KVwiPlxyXG5cclxuXHJcbiAgICAgICAgQGZvciAoZmllbGQgb2YgZmllbGRzKCk7IHRyYWNrIGZpZWxkLm5hbWUpIHtcclxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1mb3JtLWZpZWxkXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgQGlmIChpc0dyb3VwRmllbGQoZmllbGQpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDx6Zy1uYXRpdmUtZ3JvdXBcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtmaWVsZF09XCJhc0dyb3VwRmllbGQoZmllbGQpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtzdGF0ZV09XCJnZXRHcm91cFN0YXRlKGZpZWxkKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIC8+XHJcbiAgICAgICAgICAgICAgICAgICAgfSBAZWxzZSBpZiAoaXNBcnJheUZpZWxkKGZpZWxkKSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICA8emctbmF0aXZlLWFycmF5XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBbZmllbGRdPVwiYXNBcnJheUZpZWxkKGZpZWxkKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBbc3RhdGVdPVwiZ2V0QXJyYXlTdGF0ZShmaWVsZClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgIH0gQGVsc2Uge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICA8emctYXV0by1maWVsZFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgW2ZpZWxkXT1cImZpZWxkXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtuZ01vZGVsXT1cImdldEZpZWxkVmFsdWUoZmllbGQubmFtZSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgKG5nTW9kZWxDaGFuZ2UpPVwic2V0RmllbGRWYWx1ZShmaWVsZC5uYW1lLCAkZXZlbnQpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgLz5cclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBcclxuICAgICAgICAgICAgQGlmIChjb25maWcoKT8uc2hvd1N1Ym1pdEJ1dHRvbiAhPT0gZmFsc2UgfHwgY29uZmlnKCk/LnNob3dSZXNldEJ1dHRvbikge1xyXG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWZvcm0tYWN0aW9uc1wiPlxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoY29uZmlnKCk/LnNob3dSZXNldEJ1dHRvbikge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICA8YnV0dG9uIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgdHlwZT1cImJ1dHRvblwiIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgY2xhc3M9XCJ6Zy1idG4gemctYnRuLS1zZWNvbmRhcnlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgKGNsaWNrKT1cImhhbmRsZVJlc2V0KClcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIHt7IGNvbmZpZygpPy5yZXNldFRleHQgPz8gJ1PEsWbEsXJsYScgfX1cclxuICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgIEBpZiAoY29uZmlnKCk/LnNob3dTdWJtaXRCdXR0b24gIT09IGZhbHNlKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxidXR0b24gXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwic3VibWl0XCIgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWJ0biB6Zy1idG4tLXByaW1hcnlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImNvbmZpZygpPy5zdWJtaXREaXNhYmxlZFdoZW5JbnZhbGlkICYmICFmb3JtU3RhdGUoKS52YWxpZCgpXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB7eyBjb25maWcoKT8uc3VibWl0VGV4dCA/PyAnS2F5ZGV0JyB9fVxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIDwvZm9ybT5cclxuICAgIGAsXHJcbiAgICBzdHlsZXM6IFtgXHJcbiAgICAgICAgOmhvc3Qge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBibG9jaztcclxuICAgICAgICAgICAgLS16Zy1mb3JtLWNvbHVtbnM6IDE7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctZm9ybSB7XHJcbiAgICAgICAgICAgIGRpc3BsYXk6IGZsZXg7XHJcbiAgICAgICAgICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcbiAgICAgICAgICAgIGdhcDogMDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC56Zy1mb3JtLS1ob3Jpem9udGFsIHtcclxuICAgICAgICAgICAgZmxleC1kaXJlY3Rpb246IHJvdztcclxuICAgICAgICAgICAgZmxleC13cmFwOiB3cmFwO1xyXG4gICAgICAgICAgICBnYXA6IDFyZW07XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctZm9ybS0taG9yaXpvbnRhbCAuemctZm9ybS1maWVsZCB7XHJcbiAgICAgICAgICAgIGZsZXg6IDE7XHJcbiAgICAgICAgICAgIG1pbi13aWR0aDogMjUwcHg7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctZm9ybS0tZ3JpZCB7XHJcbiAgICAgICAgICAgIGRpc3BsYXk6IGdyaWQ7XHJcbiAgICAgICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KHZhcigtLXpnLWZvcm0tY29sdW1ucyksIDFmcik7XHJcbiAgICAgICAgICAgIGdhcDogMXJlbTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC56Zy1mb3JtLWFjdGlvbnMge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBnYXA6IDAuNzVyZW07XHJcbiAgICAgICAgICAgIGp1c3RpZnktY29udGVudDogZmxleC1lbmQ7XHJcbiAgICAgICAgICAgIG1hcmdpbi10b3A6IDEuNXJlbTtcclxuICAgICAgICAgICAgcGFkZGluZy10b3A6IDFyZW07XHJcbiAgICAgICAgICAgIGJvcmRlci10b3A6IDFweCBzb2xpZCAjZTVlN2ViO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWJ0biB7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuNjI1cmVtIDEuMjVyZW07XHJcbiAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDAuODc1cmVtO1xyXG4gICAgICAgICAgICBmb250LXdlaWdodDogNTAwO1xyXG4gICAgICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgICAgICAgIHRyYW5zaXRpb246IGFsbCAwLjE1cztcclxuICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgdHJhbnNwYXJlbnQ7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctYnRuLS1wcmltYXJ5IHtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogIzNiODJmNjtcclxuICAgICAgICAgICAgY29sb3I6IHdoaXRlO1xyXG4gICAgICAgICAgICBib3JkZXItY29sb3I6ICMzYjgyZjY7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctYnRuLS1wcmltYXJ5OmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogIzI1NjNlYjtcclxuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjMjU2M2ViO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWJ0bi0tcHJpbWFyeTpkaXNhYmxlZCB7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICM5M2M1ZmQ7XHJcbiAgICAgICAgICAgIGJvcmRlci1jb2xvcjogIzkzYzVmZDtcclxuICAgICAgICAgICAgY3Vyc29yOiBub3QtYWxsb3dlZDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC56Zy1idG4tLXNlY29uZGFyeSB7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6IHdoaXRlO1xyXG4gICAgICAgICAgICBjb2xvcjogIzM3NDE1MTtcclxuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjZDFkNWRiO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWJ0bi0tc2Vjb25kYXJ5OmhvdmVyOm5vdCg6ZGlzYWJsZWQpIHtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogI2Y5ZmFmYjtcclxuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjOWNhM2FmO1xyXG4gICAgICAgIH1cclxuICAgIGBdLFxyXG4gICAgY2hhbmdlRGV0ZWN0aW9uOiBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneS5PblB1c2gsXHJcbn0pXHJcbmV4cG9ydCBjbGFzcyBaZ0Zvcm1SZW5kZXJlckNvbXBvbmVudDxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XHJcbiAgICByZWFkb25seSBzY2hlbWEgPSBpbnB1dC5yZXF1aXJlZDxGb3JtU2NoZW1hPFQ+PigpO1xyXG4gICAgcmVhZG9ubHkgZm9ybVN0YXRlID0gaW5wdXQucmVxdWlyZWQ8Rm9ybVN0YXRlPFQ+PigpO1xyXG4gICAgcmVhZG9ubHkgY29uZmlnID0gaW5wdXQ8Rm9ybVJlbmRlcmVyQ29uZmlnPigpO1xyXG5cclxuICAgIHJlYWRvbmx5IHN1Ym1pdHRlZCA9IG91dHB1dDxUPigpO1xyXG4gICAgcmVhZG9ubHkgcmVzZXR0ZWQgPSBvdXRwdXQ8dm9pZD4oKTtcclxuXHJcblxyXG4gICAgcmVhZG9ubHkgZmllbGRzID0gY29tcHV0ZWQoKCkgPT4gdGhpcy5zY2hlbWEoKS5nZXRGaWVsZHMoKSk7XHJcblxyXG4gICAgaXNHcm91cEZpZWxkKGZpZWxkOiBJRmllbGQ8dW5rbm93bj4pOiBib29sZWFuIHtcclxuICAgICAgICByZXR1cm4gZmllbGQgaW5zdGFuY2VvZiBHcm91cEZpZWxkO1xyXG4gICAgfVxyXG5cclxuICAgIGlzQXJyYXlGaWVsZChmaWVsZDogSUZpZWxkPHVua25vd24+KTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIGZpZWxkIGluc3RhbmNlb2YgQXJyYXlGaWVsZDtcclxuICAgIH1cclxuXHJcbiAgICBhc0dyb3VwRmllbGQoZmllbGQ6IElGaWVsZDx1bmtub3duPik6IEdyb3VwRmllbGQge1xyXG4gICAgICAgIHJldHVybiBmaWVsZCBhcyBHcm91cEZpZWxkO1xyXG4gICAgfVxyXG5cclxuICAgIGFzQXJyYXlGaWVsZChmaWVsZDogSUZpZWxkPHVua25vd24+KTogQXJyYXlGaWVsZCB7XHJcbiAgICAgICAgcmV0dXJuIGZpZWxkIGFzIEFycmF5RmllbGQ7XHJcbiAgICB9XHJcblxyXG4gICAgZ2V0RmllbGRWYWx1ZShuYW1lOiBzdHJpbmcpOiB1bmtub3duIHtcclxuICAgICAgICBjb25zdCBmaWVsZHMgPSB0aGlzLmZvcm1TdGF0ZSgpLmZpZWxkcyBhcyBSZWNvcmQ8c3RyaW5nLCBGaWVsZFZhbHVlPHVua25vd24+PjtcclxuICAgICAgICByZXR1cm4gZmllbGRzW25hbWVdPy52YWx1ZSgpID8/IG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgc2V0RmllbGRWYWx1ZShuYW1lOiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5mb3JtU3RhdGUoKS5zZXRWYWx1ZShuYW1lIGFzIGtleW9mIFQsIHZhbHVlIGFzIFRba2V5b2YgVF0pO1xyXG4gICAgfVxyXG5cclxuICAgIGdldEdyb3VwU3RhdGUoZmllbGQ6IElGaWVsZDx1bmtub3duPik6IGFueSB7XHJcbiAgICAgICAgLy8gR3JvdXBGaWVsZCBpw6dpbiDDtnplbCBzdGF0ZSB5w7ZuZXRpbWlcclxuICAgICAgICBjb25zdCBncm91cEZpZWxkID0gZmllbGQgYXMgR3JvdXBGaWVsZDtcclxuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWUgPSB0aGlzLmdldEZpZWxkVmFsdWUoZmllbGQubmFtZSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XHJcbiAgICAgICAgcmV0dXJuIGdyb3VwRmllbGQuY3JlYXRlR3JvdXBTdGF0ZShjdXJyZW50VmFsdWUgPz8ge30pO1xyXG4gICAgfVxyXG5cclxuICAgIGdldEFycmF5U3RhdGUoZmllbGQ6IElGaWVsZDx1bmtub3duPik6IGFueSB7XHJcbiAgICAgICAgLy8gQXJyYXlGaWVsZCBpw6dpbiDDtnplbCBzdGF0ZSB5w7ZuZXRpbWlcclxuICAgICAgICBjb25zdCBhcnJheUZpZWxkID0gZmllbGQgYXMgQXJyYXlGaWVsZDtcclxuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWUgPSB0aGlzLmdldEZpZWxkVmFsdWUoZmllbGQubmFtZSkgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj5bXTtcclxuICAgICAgICByZXR1cm4gYXJyYXlGaWVsZC5jcmVhdGVBcnJheVN0YXRlKGN1cnJlbnRWYWx1ZSA/PyBbXSk7XHJcbiAgICB9XHJcblxyXG4gICAgYXN5bmMgaGFuZGxlU3VibWl0KGV2ZW50OiBFdmVudCk6IFByb21pc2U8dm9pZD4ge1xyXG4gICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XHJcblxyXG4gICAgICAgIGNvbnN0IGlzVmFsaWQgPSBhd2FpdCB0aGlzLmZvcm1TdGF0ZSgpLnZhbGlkYXRlQWxsKCk7XHJcblxyXG4gICAgICAgIGlmIChpc1ZhbGlkKSB7XHJcbiAgICAgICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmZvcm1TdGF0ZSgpLmdldFZhbHVlcygpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5zdWJtaXR0ZWQuZW1pdCh2YWx1ZXMpO1xyXG4gICAgICAgICAgICB9IGNhdGNoIChlcnJvcikge1xyXG4gICAgICAgICAgICAgICAgY29uc29sZS5lcnJvcignRm9ybSB2YWxpZGF0aW9uIGZhaWxlZDonLCBlcnJvcik7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgaGFuZGxlUmVzZXQoKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5mb3JtU3RhdGUoKS5yZXNldCgpO1xyXG4gICAgICAgIHRoaXMucmVzZXR0ZWQuZW1pdCgpO1xyXG4gICAgfVxyXG59XHJcbiJdfQ==