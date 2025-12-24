import { Component, ChangeDetectionStrategy, input, computed, signal, } from '@angular/core';
import { ZgAutoFieldComponent } from './zg-auto-field.component';
import { FormsModule } from "@angular/forms";
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
/**
 * @fileoverview
 * TR: GroupField için Native UI render bileşeni.
 * İç içe (nested) form alanlarını gruplar.
 *
 * EN: Native UI render component for GroupField.
 * Groups nested form fields.
 */
export class ZgNativeGroupComponent {
    field = input.required();
    state = input.required();
    showErrors = input(true);
    isCollapsed = signal(false);
    constructor() {
        // Initialize collapsed state from config
        const field = this.field();
        if (field?.config?.collapsed) {
            this.isCollapsed.set(true);
        }
    }
    groupError = computed(() => {
        const errors = Object.values(this.state().errors()).filter(Boolean);
        return errors.length > 0 ? errors[0] : null;
    });
    toggleCollapse() {
        if (this.field().collapsible) {
            this.isCollapsed.update(v => !v);
        }
    }
    getFieldValue(name) {
        return this.state().fields[name]?.value() ?? null;
    }
    setFieldValue(name, value) {
        this.state().setValue(name, value);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeGroupComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgNativeGroupComponent, isStandalone: true, selector: "zg-native-group", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: true, transformFunction: null }, showErrors: { classPropertyName: "showErrors", publicName: "showErrors", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `
        <fieldset 
            class="zg-group"
            [class.zg-group--collapsible]="field().collapsible"
            [class.zg-group--collapsed]="isCollapsed()">
            
            @if (field().config.showTitle !== false) {
                <legend class="zg-group-legend" (click)="toggleCollapse()">
                    {{ field().label }}
                    @if (field().collapsible) {
                        <span class="zg-group-toggle">{{ isCollapsed() ? '▶' : '▼' }}</span>
                    }
                </legend>
            }
            
            @if (!isCollapsed()) {
                <div
                        class="zg-group-content"
                        [class.zg-group-content--vertical]="field().layout === 'vertical'"
                        [class.zg-group-content--horizontal]="field().layout === 'horizontal'"
                        [class.zg-group-content--grid]="field().layout === 'grid'"
                        [style.--zg-grid-columns]="field().columns">

                @for (subField of field().getFields(); track subField.name) {
                        <div class="zg-group-field">
                            <zg-auto-field
                                [field]="subField"
                                [ngModel]="getFieldValue(subField.name)"
                                (ngModelChange)="setFieldValue(subField.name, $event)"
                            />
                        </div>
                    }
                </div>
            }
            
            @if (showErrors() && groupError()) {
                <div class="zg-group-error" role="alert">{{ groupError() }}</div>
            }
        </fieldset>
    `, isInline: true, styles: [":host{display:block;--zg-grid-columns: 2}.zg-group{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-group-legend{font-weight:600;font-size:.875rem;color:#374151;padding:0 .5rem}.zg-group--collapsible .zg-group-legend{cursor:pointer;-webkit-user-select:none;user-select:none}.zg-group-toggle{font-size:.75rem;margin-left:.5rem}.zg-group-content{display:flex;flex-direction:column;gap:0}.zg-group-content--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-group-content--horizontal .zg-group-field{flex:1;min-width:200px}.zg-group-content--grid{display:grid;grid-template-columns:repeat(var(--zg-grid-columns),1fr);gap:1rem}.zg-group-error{color:#dc2626;font-size:.75rem;margin-top:.5rem}.zg-group--collapsed .zg-group-content{display:none}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeGroupComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-native-group', standalone: true, imports: [ZgAutoFieldComponent, FormsModule], template: `
        <fieldset 
            class="zg-group"
            [class.zg-group--collapsible]="field().collapsible"
            [class.zg-group--collapsed]="isCollapsed()">
            
            @if (field().config.showTitle !== false) {
                <legend class="zg-group-legend" (click)="toggleCollapse()">
                    {{ field().label }}
                    @if (field().collapsible) {
                        <span class="zg-group-toggle">{{ isCollapsed() ? '▶' : '▼' }}</span>
                    }
                </legend>
            }
            
            @if (!isCollapsed()) {
                <div
                        class="zg-group-content"
                        [class.zg-group-content--vertical]="field().layout === 'vertical'"
                        [class.zg-group-content--horizontal]="field().layout === 'horizontal'"
                        [class.zg-group-content--grid]="field().layout === 'grid'"
                        [style.--zg-grid-columns]="field().columns">

                @for (subField of field().getFields(); track subField.name) {
                        <div class="zg-group-field">
                            <zg-auto-field
                                [field]="subField"
                                [ngModel]="getFieldValue(subField.name)"
                                (ngModelChange)="setFieldValue(subField.name, $event)"
                            />
                        </div>
                    }
                </div>
            }
            
            @if (showErrors() && groupError()) {
                <div class="zg-group-error" role="alert">{{ groupError() }}</div>
            }
        </fieldset>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [":host{display:block;--zg-grid-columns: 2}.zg-group{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-group-legend{font-weight:600;font-size:.875rem;color:#374151;padding:0 .5rem}.zg-group--collapsible .zg-group-legend{cursor:pointer;-webkit-user-select:none;user-select:none}.zg-group-toggle{font-size:.75rem;margin-left:.5rem}.zg-group-content{display:flex;flex-direction:column;gap:0}.zg-group-content--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-group-content--horizontal .zg-group-field{flex:1;min-width:200px}.zg-group-content--grid{display:grid;grid-template-columns:repeat(var(--zg-grid-columns),1fr);gap:1rem}.zg-group-error{color:#dc2626;font-size:.75rem;margin-top:.5rem}.zg-group--collapsed .zg-group-content{display:none}\n"] }]
        }], ctorParameters: () => [] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctbmF0aXZlLWdyb3VwLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvbmF0aXZlL3pnLW5hdGl2ZS1ncm91cC5jb21wb25lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUNILFNBQVMsRUFDVCx1QkFBdUIsRUFDdkIsS0FBSyxFQUNMLFFBQVEsRUFDUixNQUFNLEdBQ1QsTUFBTSxlQUFlLENBQUM7QUFFdkIsT0FBTyxFQUFFLG9CQUFvQixFQUFFLE1BQU0sMkJBQTJCLENBQUM7QUFDakUsT0FBTyxFQUFDLFdBQVcsRUFBQyxNQUFNLGdCQUFnQixDQUFDOzs7QUFFM0M7Ozs7Ozs7R0FPRztBQThHSCxNQUFNLE9BQU8sc0JBQXNCO0lBQ3RCLEtBQUssR0FBRyxLQUFLLENBQUMsUUFBUSxFQUFjLENBQUM7SUFDckMsS0FBSyxHQUFHLEtBQUssQ0FBQyxRQUFRLEVBQW1CLENBQUM7SUFDMUMsVUFBVSxHQUFHLEtBQUssQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUV6QixXQUFXLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBRXJDO1FBQ0kseUNBQXlDO1FBQ3pDLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQztRQUMzQixJQUFJLEtBQUssRUFBRSxNQUFNLEVBQUUsU0FBUyxFQUFFLENBQUM7WUFDM0IsSUFBSSxDQUFDLFdBQVcsQ0FBQyxHQUFHLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDL0IsQ0FBQztJQUNMLENBQUM7SUFFUSxVQUFVLEdBQUcsUUFBUSxDQUFDLEdBQWtCLEVBQUU7UUFDL0MsTUFBTSxNQUFNLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUMsTUFBTSxFQUFFLENBQUMsQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDcEUsT0FBTyxNQUFNLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDaEQsQ0FBQyxDQUFDLENBQUM7SUFFSCxjQUFjO1FBQ1YsSUFBSSxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUMsV0FBVyxFQUFFLENBQUM7WUFDM0IsSUFBSSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQ3JDLENBQUM7SUFDTCxDQUFDO0lBRUQsYUFBYSxDQUFDLElBQVk7UUFDdEIsT0FBTyxJQUFJLENBQUMsS0FBSyxFQUFFLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxFQUFFLEtBQUssRUFBRSxJQUFJLElBQUksQ0FBQztJQUN0RCxDQUFDO0lBRUQsYUFBYSxDQUFDLElBQVksRUFBRSxLQUFjO1FBQ3RDLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxRQUFRLENBQUMsSUFBSSxFQUFFLEtBQUssQ0FBQyxDQUFDO0lBQ3ZDLENBQUM7d0dBaENRLHNCQUFzQjs0RkFBdEIsc0JBQXNCLDRjQXpHckI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztLQXVDVCxzMUJBeENTLG9CQUFvQixtSEFBRSxXQUFXOzs0RkEwR2xDLHNCQUFzQjtrQkE3R2xDLFNBQVM7K0JBQ0ksaUJBQWlCLGNBQ2YsSUFBSSxXQUNQLENBQUMsb0JBQW9CLEVBQUUsV0FBVyxDQUFDLFlBQ2xDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7S0F1Q1QsbUJBZ0VnQix1QkFBdUIsQ0FBQyxNQUFNIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHtcclxuICAgIENvbXBvbmVudCxcclxuICAgIENoYW5nZURldGVjdGlvblN0cmF0ZWd5LFxyXG4gICAgaW5wdXQsXHJcbiAgICBjb21wdXRlZCxcclxuICAgIHNpZ25hbCxcclxufSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgR3JvdXBGaWVsZCwgR3JvdXBGaWVsZFN0YXRlIH0gZnJvbSAnLi4vLi4vZmllbGRzL2dyb3VwLmZpZWxkJztcclxuaW1wb3J0IHsgWmdBdXRvRmllbGRDb21wb25lbnQgfSBmcm9tICcuL3pnLWF1dG8tZmllbGQuY29tcG9uZW50JztcclxuaW1wb3J0IHtGb3Jtc01vZHVsZX0gZnJvbSBcIkBhbmd1bGFyL2Zvcm1zXCI7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogR3JvdXBGaWVsZCBpw6dpbiBOYXRpdmUgVUkgcmVuZGVyIGJpbGXFn2VuaS5cclxuICogxLDDpyBpw6dlIChuZXN0ZWQpIGZvcm0gYWxhbmxhcsSxbsSxIGdydXBsYXIuXHJcbiAqXHJcbiAqIEVOOiBOYXRpdmUgVUkgcmVuZGVyIGNvbXBvbmVudCBmb3IgR3JvdXBGaWVsZC5cclxuICogR3JvdXBzIG5lc3RlZCBmb3JtIGZpZWxkcy5cclxuICovXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1uYXRpdmUtZ3JvdXAnLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIGltcG9ydHM6IFtaZ0F1dG9GaWVsZENvbXBvbmVudCwgRm9ybXNNb2R1bGVdLFxyXG4gICAgdGVtcGxhdGU6IGBcclxuICAgICAgICA8ZmllbGRzZXQgXHJcbiAgICAgICAgICAgIGNsYXNzPVwiemctZ3JvdXBcIlxyXG4gICAgICAgICAgICBbY2xhc3MuemctZ3JvdXAtLWNvbGxhcHNpYmxlXT1cImZpZWxkKCkuY29sbGFwc2libGVcIlxyXG4gICAgICAgICAgICBbY2xhc3MuemctZ3JvdXAtLWNvbGxhcHNlZF09XCJpc0NvbGxhcHNlZCgpXCI+XHJcbiAgICAgICAgICAgIFxyXG4gICAgICAgICAgICBAaWYgKGZpZWxkKCkuY29uZmlnLnNob3dUaXRsZSAhPT0gZmFsc2UpIHtcclxuICAgICAgICAgICAgICAgIDxsZWdlbmQgY2xhc3M9XCJ6Zy1ncm91cC1sZWdlbmRcIiAoY2xpY2spPVwidG9nZ2xlQ29sbGFwc2UoKVwiPlxyXG4gICAgICAgICAgICAgICAgICAgIHt7IGZpZWxkKCkubGFiZWwgfX1cclxuICAgICAgICAgICAgICAgICAgICBAaWYgKGZpZWxkKCkuY29sbGFwc2libGUpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1ncm91cC10b2dnbGVcIj57eyBpc0NvbGxhcHNlZCgpID8gJ+KWticgOiAn4pa8JyB9fTwvc3Bhbj5cclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICA8L2xlZ2VuZD5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBcclxuICAgICAgICAgICAgQGlmICghaXNDb2xsYXBzZWQoKSkge1xyXG4gICAgICAgICAgICAgICAgPGRpdlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWdyb3VwLWNvbnRlbnRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctZ3JvdXAtY29udGVudC0tdmVydGljYWxdPVwiZmllbGQoKS5sYXlvdXQgPT09ICd2ZXJ0aWNhbCdcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBbY2xhc3MuemctZ3JvdXAtY29udGVudC0taG9yaXpvbnRhbF09XCJmaWVsZCgpLmxheW91dCA9PT0gJ2hvcml6b250YWwnXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgW2NsYXNzLnpnLWdyb3VwLWNvbnRlbnQtLWdyaWRdPVwiZmllbGQoKS5sYXlvdXQgPT09ICdncmlkJ1wiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtzdHlsZS4tLXpnLWdyaWQtY29sdW1uc109XCJmaWVsZCgpLmNvbHVtbnNcIj5cclxuXHJcbiAgICAgICAgICAgICAgICBAZm9yIChzdWJGaWVsZCBvZiBmaWVsZCgpLmdldEZpZWxkcygpOyB0cmFjayBzdWJGaWVsZC5uYW1lKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1ncm91cC1maWVsZFwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPHpnLWF1dG8tZmllbGRcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBbZmllbGRdPVwic3ViRmllbGRcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtuZ01vZGVsXT1cImdldEZpZWxkVmFsdWUoc3ViRmllbGQubmFtZSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChuZ01vZGVsQ2hhbmdlKT1cInNldEZpZWxkVmFsdWUoc3ViRmllbGQubmFtZSwgJGV2ZW50KVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBcclxuICAgICAgICAgICAgQGlmIChzaG93RXJyb3JzKCkgJiYgZ3JvdXBFcnJvcigpKSB7XHJcbiAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctZ3JvdXAtZXJyb3JcIiByb2xlPVwiYWxlcnRcIj57eyBncm91cEVycm9yKCkgfX08L2Rpdj5cclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIDwvZmllbGRzZXQ+XHJcbiAgICBgLFxyXG4gICAgc3R5bGVzOiBbYFxyXG4gICAgICAgIDpob3N0IHtcclxuICAgICAgICAgICAgZGlzcGxheTogYmxvY2s7XHJcbiAgICAgICAgICAgIC0temctZ3JpZC1jb2x1bW5zOiAyO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwIHtcclxuICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgI2U1ZTdlYjtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xyXG4gICAgICAgICAgICBwYWRkaW5nOiAxcmVtO1xyXG4gICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAxcmVtO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwLWxlZ2VuZCB7XHJcbiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC44NzVyZW07XHJcbiAgICAgICAgICAgIGNvbG9yOiAjMzc0MTUxO1xyXG4gICAgICAgICAgICBwYWRkaW5nOiAwIDAuNXJlbTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC56Zy1ncm91cC0tY29sbGFwc2libGUgLnpnLWdyb3VwLWxlZ2VuZCB7XHJcbiAgICAgICAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgICAgICAgdXNlci1zZWxlY3Q6IG5vbmU7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctZ3JvdXAtdG9nZ2xlIHtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAwLjc1cmVtO1xyXG4gICAgICAgICAgICBtYXJnaW4tbGVmdDogMC41cmVtO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwLWNvbnRlbnQge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gICAgICAgICAgICBnYXA6IDA7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAuemctZ3JvdXAtY29udGVudC0taG9yaXpvbnRhbCB7XHJcbiAgICAgICAgICAgIGZsZXgtZGlyZWN0aW9uOiByb3c7XHJcbiAgICAgICAgICAgIGZsZXgtd3JhcDogd3JhcDtcclxuICAgICAgICAgICAgZ2FwOiAxcmVtO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwLWNvbnRlbnQtLWhvcml6b250YWwgLnpnLWdyb3VwLWZpZWxkIHtcclxuICAgICAgICAgICAgZmxleDogMTtcclxuICAgICAgICAgICAgbWluLXdpZHRoOiAyMDBweDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC56Zy1ncm91cC1jb250ZW50LS1ncmlkIHtcclxuICAgICAgICAgICAgZGlzcGxheTogZ3JpZDtcclxuICAgICAgICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQodmFyKC0temctZ3JpZC1jb2x1bW5zKSwgMWZyKTtcclxuICAgICAgICAgICAgZ2FwOiAxcmVtO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwLWVycm9yIHtcclxuICAgICAgICAgICAgY29sb3I6ICNkYzI2MjY7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcclxuICAgICAgICAgICAgbWFyZ2luLXRvcDogMC41cmVtO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLnpnLWdyb3VwLS1jb2xsYXBzZWQgLnpnLWdyb3VwLWNvbnRlbnQge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBub25lO1xyXG4gICAgICAgIH1cclxuICAgIGBdLFxyXG4gICAgY2hhbmdlRGV0ZWN0aW9uOiBDaGFuZ2VEZXRlY3Rpb25TdHJhdGVneS5PblB1c2gsXHJcbn0pXHJcbmV4cG9ydCBjbGFzcyBaZ05hdGl2ZUdyb3VwQ29tcG9uZW50IHtcclxuICAgIHJlYWRvbmx5IGZpZWxkID0gaW5wdXQucmVxdWlyZWQ8R3JvdXBGaWVsZD4oKTtcclxuICAgIHJlYWRvbmx5IHN0YXRlID0gaW5wdXQucmVxdWlyZWQ8R3JvdXBGaWVsZFN0YXRlPigpO1xyXG4gICAgcmVhZG9ubHkgc2hvd0Vycm9ycyA9IGlucHV0KHRydWUpO1xyXG5cclxuICAgIHJlYWRvbmx5IGlzQ29sbGFwc2VkID0gc2lnbmFsKGZhbHNlKTtcclxuXHJcbiAgICBjb25zdHJ1Y3RvcigpIHtcclxuICAgICAgICAvLyBJbml0aWFsaXplIGNvbGxhcHNlZCBzdGF0ZSBmcm9tIGNvbmZpZ1xyXG4gICAgICAgIGNvbnN0IGZpZWxkID0gdGhpcy5maWVsZCgpO1xyXG4gICAgICAgIGlmIChmaWVsZD8uY29uZmlnPy5jb2xsYXBzZWQpIHtcclxuICAgICAgICAgICAgdGhpcy5pc0NvbGxhcHNlZC5zZXQodHJ1ZSk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIHJlYWRvbmx5IGdyb3VwRXJyb3IgPSBjb21wdXRlZCgoKTogc3RyaW5nIHwgbnVsbCA9PiB7XHJcbiAgICAgICAgY29uc3QgZXJyb3JzID0gT2JqZWN0LnZhbHVlcyh0aGlzLnN0YXRlKCkuZXJyb3JzKCkpLmZpbHRlcihCb29sZWFuKTtcclxuICAgICAgICByZXR1cm4gZXJyb3JzLmxlbmd0aCA+IDAgPyBlcnJvcnNbMF0gOiBudWxsO1xyXG4gICAgfSk7XHJcblxyXG4gICAgdG9nZ2xlQ29sbGFwc2UoKTogdm9pZCB7XHJcbiAgICAgICAgaWYgKHRoaXMuZmllbGQoKS5jb2xsYXBzaWJsZSkge1xyXG4gICAgICAgICAgICB0aGlzLmlzQ29sbGFwc2VkLnVwZGF0ZSh2ID0+ICF2KTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgZ2V0RmllbGRWYWx1ZShuYW1lOiBzdHJpbmcpOiB1bmtub3duIHtcclxuICAgICAgICByZXR1cm4gdGhpcy5zdGF0ZSgpLmZpZWxkc1tuYW1lXT8udmFsdWUoKSA/PyBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIHNldEZpZWxkVmFsdWUobmFtZTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xyXG4gICAgICAgIHRoaXMuc3RhdGUoKS5zZXRWYWx1ZShuYW1lLCB2YWx1ZSk7XHJcbiAgICB9XHJcbn1cclxuIl19