import { Component, ChangeDetectionStrategy, input, } from '@angular/core';
import { ZgAutoFieldComponent } from './zg-auto-field.component';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FormsModule } from "@angular/forms";
import * as i0 from "@angular/core";
import * as i1 from "@angular/cdk/drag-drop";
import * as i2 from "@angular/forms";
/**
 * @fileoverview
 * TR: ArrayField için Native UI render bileşeni.
 * Tekrarlayan (repeater) form satırlarını yönetir.
 *
 * EN: Native UI render component for ArrayField.
 * Manages repeating form rows.
 */
export class ZgNativeArrayComponent {
    field = input.required();
    state = input.required();
    addItem() {
        this.state().add();
    }
    removeItem(id) {
        this.state().remove(id);
    }
    onDrop(event) {
        if (event.previousIndex !== event.currentIndex) {
            this.state().move(event.previousIndex, event.currentIndex);
        }
    }
    getItemFieldValue(item, fieldName) {
        return item.fields[fieldName]?.value() ?? null;
    }
    setItemFieldValue(item, fieldName, value) {
        const fieldValue = item.fields[fieldName];
        if (fieldValue) {
            fieldValue.value.set(value);
        }
    }
    getItemErrors(item) {
        const errors = item.errors();
        return Object.entries(errors)
            .filter(([, msg]) => msg !== null)
            .map(([field, message]) => ({ field, message: message }));
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeArrayComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgNativeArrayComponent, isStandalone: true, selector: "zg-native-array", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0, template: `
        <div class="zg-array">
            <div class="zg-array-header">
                <span class="zg-array-label">{{ field().label }}</span>
                <span class="zg-array-count">{{ state().count() }} kayıt</span>
            </div>

            <div 
                class="zg-array-items"
                cdkDropList
                [cdkDropListDisabled]="!field().config.sortable"
                (cdkDropListDropped)="onDrop($event)">
                
                @for (item of state().items(); track item.id; let idx = $index) {
                    <div 
                        class="zg-array-item"
                        [class.zg-array-item--invalid]="!item.valid()"
                        cdkDrag
                        [cdkDragDisabled]="!field().config.sortable">
                        
                        <div class="zg-array-item-header">
                            @if (field().config.sortable) {
                                <span class="zg-array-drag-handle" cdkDragHandle>⋮⋮</span>
                            }
                            <span class="zg-array-item-title">{{ field().getItemTitle(idx) }}</span>
                            <button 
                                type="button"
                                class="zg-array-remove-btn"
                                [disabled]="!state().canRemove()"
                                (click)="removeItem(item.id)"
                                [title]="field().config.removeLabel ?? 'Sil'">
                                ✕
                            </button>
                        </div>
                        
                        <div class="zg-array-item-fields">
                            @for (subField of field().getItemFields(); track subField.name) {
                                <div class="zg-array-field">
                                    <zg-auto-field
                                        [field]="subField"
                                        [ngModel]="getItemFieldValue(item, subField.name)"
                                        (ngModelChange)="setItemFieldValue(item, subField.name, $event)"
                                    />
                                </div>
                            }
                        </div>
                        
                        @if (!item.valid()) {
                            <div class="zg-array-item-errors">
                                @for (error of getItemErrors(item); track error.field) {
                                    <span class="zg-array-item-error">{{ error.field }}: {{ error.message }}</span>
                                }
                            </div>
                        }
                    </div>
                }
            </div>

            @if (state().items().length === 0) {
                <div class="zg-array-empty">
                    Henüz kayıt eklenmedi
                </div>
            }

            <div class="zg-array-footer">
                <button 
                    type="button"
                    class="zg-array-add-btn"
                    [disabled]="!state().canAdd()"
                    (click)="addItem()">
                    + {{ field().config.addLabel ?? 'Ekle' }}
                </button>
                
                @if (field().config.min) {
                    <span class="zg-array-limits">Min: {{ field().config.min }}</span>
                }
                @if (field().config.max) {
                    <span class="zg-array-limits">Max: {{ field().config.max }}</span>
                }
            </div>
        </div>
    `, isInline: true, styles: [".zg-array{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-array-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-label{font-weight:600;font-size:.875rem;color:#374151}.zg-array-count{font-size:.75rem;color:#6b7280;background:#f3f4f6;padding:.125rem .5rem;border-radius:9999px}.zg-array-items{display:flex;flex-direction:column;gap:.75rem}.zg-array-item{border:1px solid #e5e7eb;border-radius:.375rem;padding:.75rem;background:#fafafa}.zg-array-item--invalid{border-color:#fca5a5;background:#fef2f2}.zg-array-item-header{display:flex;align-items:center;gap:.5rem;margin-bottom:.75rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-drag-handle{cursor:grab;color:#9ca3af;-webkit-user-select:none;user-select:none}.zg-array-drag-handle:active{cursor:grabbing}.zg-array-item-title{flex:1;font-size:.75rem;font-weight:500;color:#6b7280}.zg-array-remove-btn{background:none;border:none;cursor:pointer;color:#9ca3af;font-size:1rem;padding:.25rem;line-height:1}.zg-array-remove-btn:hover:not(:disabled){color:#dc2626}.zg-array-remove-btn:disabled{opacity:.5;cursor:not-allowed}.zg-array-item-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.5rem}.zg-array-item-errors{margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.5rem}.zg-array-item-error{font-size:.7rem;color:#dc2626;background:#fee2e2;padding:.125rem .5rem;border-radius:.25rem}.zg-array-empty{text-align:center;padding:2rem;color:#9ca3af;font-size:.875rem}.zg-array-footer{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:.75rem;border-top:1px solid #e5e7eb}.zg-array-add-btn{padding:.5rem 1rem;background:#3b82f6;color:#fff;border:none;border-radius:.375rem;cursor:pointer;font-size:.875rem;font-weight:500;transition:background .15s}.zg-array-add-btn:hover:not(:disabled){background:#2563eb}.zg-array-add-btn:disabled{background:#9ca3af;cursor:not-allowed}.zg-array-limits{font-size:.75rem;color:#6b7280}.cdk-drag-preview{box-shadow:0 4px 6px -1px #0000001a}.cdk-drag-placeholder{opacity:.5}.cdk-drag-animating{transition:transform .25s cubic-bezier(0,0,.2,1)}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "ngmodule", type: DragDropModule }, { kind: "directive", type: i1.CdkDropList, selector: "[cdkDropList], cdk-drop-list", inputs: ["cdkDropListConnectedTo", "cdkDropListData", "cdkDropListOrientation", "id", "cdkDropListLockAxis", "cdkDropListDisabled", "cdkDropListSortingDisabled", "cdkDropListEnterPredicate", "cdkDropListSortPredicate", "cdkDropListAutoScrollDisabled", "cdkDropListAutoScrollStep", "cdkDropListElementContainer"], outputs: ["cdkDropListDropped", "cdkDropListEntered", "cdkDropListExited", "cdkDropListSorted"], exportAs: ["cdkDropList"] }, { kind: "directive", type: i1.CdkDrag, selector: "[cdkDrag]", inputs: ["cdkDragData", "cdkDragLockAxis", "cdkDragRootElement", "cdkDragBoundary", "cdkDragStartDelay", "cdkDragFreeDragPosition", "cdkDragDisabled", "cdkDragConstrainPosition", "cdkDragPreviewClass", "cdkDragPreviewContainer", "cdkDragScale"], outputs: ["cdkDragStarted", "cdkDragReleased", "cdkDragEnded", "cdkDragEntered", "cdkDragExited", "cdkDragDropped", "cdkDragMoved"], exportAs: ["cdkDrag"] }, { kind: "directive", type: i1.CdkDragHandle, selector: "[cdkDragHandle]", inputs: ["cdkDragHandleDisabled"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i2.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i2.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeArrayComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-native-array', standalone: true, imports: [ZgAutoFieldComponent, DragDropModule, FormsModule], template: `
        <div class="zg-array">
            <div class="zg-array-header">
                <span class="zg-array-label">{{ field().label }}</span>
                <span class="zg-array-count">{{ state().count() }} kayıt</span>
            </div>

            <div 
                class="zg-array-items"
                cdkDropList
                [cdkDropListDisabled]="!field().config.sortable"
                (cdkDropListDropped)="onDrop($event)">
                
                @for (item of state().items(); track item.id; let idx = $index) {
                    <div 
                        class="zg-array-item"
                        [class.zg-array-item--invalid]="!item.valid()"
                        cdkDrag
                        [cdkDragDisabled]="!field().config.sortable">
                        
                        <div class="zg-array-item-header">
                            @if (field().config.sortable) {
                                <span class="zg-array-drag-handle" cdkDragHandle>⋮⋮</span>
                            }
                            <span class="zg-array-item-title">{{ field().getItemTitle(idx) }}</span>
                            <button 
                                type="button"
                                class="zg-array-remove-btn"
                                [disabled]="!state().canRemove()"
                                (click)="removeItem(item.id)"
                                [title]="field().config.removeLabel ?? 'Sil'">
                                ✕
                            </button>
                        </div>
                        
                        <div class="zg-array-item-fields">
                            @for (subField of field().getItemFields(); track subField.name) {
                                <div class="zg-array-field">
                                    <zg-auto-field
                                        [field]="subField"
                                        [ngModel]="getItemFieldValue(item, subField.name)"
                                        (ngModelChange)="setItemFieldValue(item, subField.name, $event)"
                                    />
                                </div>
                            }
                        </div>
                        
                        @if (!item.valid()) {
                            <div class="zg-array-item-errors">
                                @for (error of getItemErrors(item); track error.field) {
                                    <span class="zg-array-item-error">{{ error.field }}: {{ error.message }}</span>
                                }
                            </div>
                        }
                    </div>
                }
            </div>

            @if (state().items().length === 0) {
                <div class="zg-array-empty">
                    Henüz kayıt eklenmedi
                </div>
            }

            <div class="zg-array-footer">
                <button 
                    type="button"
                    class="zg-array-add-btn"
                    [disabled]="!state().canAdd()"
                    (click)="addItem()">
                    + {{ field().config.addLabel ?? 'Ekle' }}
                </button>
                
                @if (field().config.min) {
                    <span class="zg-array-limits">Min: {{ field().config.min }}</span>
                }
                @if (field().config.max) {
                    <span class="zg-array-limits">Max: {{ field().config.max }}</span>
                }
            </div>
        </div>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [".zg-array{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-array-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-label{font-weight:600;font-size:.875rem;color:#374151}.zg-array-count{font-size:.75rem;color:#6b7280;background:#f3f4f6;padding:.125rem .5rem;border-radius:9999px}.zg-array-items{display:flex;flex-direction:column;gap:.75rem}.zg-array-item{border:1px solid #e5e7eb;border-radius:.375rem;padding:.75rem;background:#fafafa}.zg-array-item--invalid{border-color:#fca5a5;background:#fef2f2}.zg-array-item-header{display:flex;align-items:center;gap:.5rem;margin-bottom:.75rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-drag-handle{cursor:grab;color:#9ca3af;-webkit-user-select:none;user-select:none}.zg-array-drag-handle:active{cursor:grabbing}.zg-array-item-title{flex:1;font-size:.75rem;font-weight:500;color:#6b7280}.zg-array-remove-btn{background:none;border:none;cursor:pointer;color:#9ca3af;font-size:1rem;padding:.25rem;line-height:1}.zg-array-remove-btn:hover:not(:disabled){color:#dc2626}.zg-array-remove-btn:disabled{opacity:.5;cursor:not-allowed}.zg-array-item-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.5rem}.zg-array-item-errors{margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.5rem}.zg-array-item-error{font-size:.7rem;color:#dc2626;background:#fee2e2;padding:.125rem .5rem;border-radius:.25rem}.zg-array-empty{text-align:center;padding:2rem;color:#9ca3af;font-size:.875rem}.zg-array-footer{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:.75rem;border-top:1px solid #e5e7eb}.zg-array-add-btn{padding:.5rem 1rem;background:#3b82f6;color:#fff;border:none;border-radius:.375rem;cursor:pointer;font-size:.875rem;font-weight:500;transition:background .15s}.zg-array-add-btn:hover:not(:disabled){background:#2563eb}.zg-array-add-btn:disabled{background:#9ca3af;cursor:not-allowed}.zg-array-limits{font-size:.75rem;color:#6b7280}.cdk-drag-preview{box-shadow:0 4px 6px -1px #0000001a}.cdk-drag-placeholder{opacity:.5}.cdk-drag-animating{transition:transform .25s cubic-bezier(0,0,.2,1)}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiemctbmF0aXZlLWFycmF5LmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvbmF0aXZlL3pnLW5hdGl2ZS1hcnJheS5jb21wb25lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUNILFNBQVMsRUFDVCx1QkFBdUIsRUFDdkIsS0FBSyxHQUVSLE1BQU0sZUFBZSxDQUFDO0FBRXZCLE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLDJCQUEyQixDQUFDO0FBQ2pFLE9BQU8sRUFBZSxjQUFjLEVBQUUsTUFBTSx3QkFBd0IsQ0FBQztBQUNyRSxPQUFPLEVBQUMsV0FBVyxFQUFDLE1BQU0sZ0JBQWdCLENBQUM7Ozs7QUFFM0M7Ozs7Ozs7R0FPRztBQW1RSCxNQUFNLE9BQU8sc0JBQXNCO0lBQ3RCLEtBQUssR0FBRyxLQUFLLENBQUMsUUFBUSxFQUFjLENBQUM7SUFDckMsS0FBSyxHQUFHLEtBQUssQ0FBQyxRQUFRLEVBQW1CLENBQUM7SUFFbkQsT0FBTztRQUNILElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxHQUFHLEVBQUUsQ0FBQztJQUN2QixDQUFDO0lBRUQsVUFBVSxDQUFDLEVBQVU7UUFDakIsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUMsQ0FBQztJQUM1QixDQUFDO0lBRUQsTUFBTSxDQUFDLEtBQW9DO1FBQ3ZDLElBQUksS0FBSyxDQUFDLGFBQWEsS0FBSyxLQUFLLENBQUMsWUFBWSxFQUFFLENBQUM7WUFDN0MsSUFBSSxDQUFDLEtBQUssRUFBRSxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUMsYUFBYSxFQUFFLEtBQUssQ0FBQyxZQUFZLENBQUMsQ0FBQztRQUMvRCxDQUFDO0lBQ0wsQ0FBQztJQUVELGlCQUFpQixDQUFDLElBQW9CLEVBQUUsU0FBaUI7UUFDckQsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsQ0FBQyxFQUFFLEtBQUssRUFBRSxJQUFJLElBQUksQ0FBQztJQUNuRCxDQUFDO0lBRUQsaUJBQWlCLENBQUMsSUFBb0IsRUFBRSxTQUFpQixFQUFFLEtBQWM7UUFDckUsTUFBTSxVQUFVLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUMxQyxJQUFJLFVBQVUsRUFBRSxDQUFDO1lBQ2IsVUFBVSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDaEMsQ0FBQztJQUNMLENBQUM7SUFFRCxhQUFhLENBQUMsSUFBb0I7UUFDOUIsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBQzdCLE9BQU8sTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUM7YUFDeEIsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLEdBQUcsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxHQUFHLEtBQUssSUFBSSxDQUFDO2FBQ2pDLEdBQUcsQ0FBQyxDQUFDLENBQUMsS0FBSyxFQUFFLE9BQU8sQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEVBQUUsS0FBSyxFQUFFLE9BQU8sRUFBRSxPQUFRLEVBQUUsQ0FBQyxDQUFDLENBQUM7SUFDbkUsQ0FBQzt3R0FsQ1Esc0JBQXNCOzRGQUF0QixzQkFBc0IscVVBOVByQjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0tBaUZULG92RUFsRlMsb0JBQW9CLG1IQUFFLGNBQWMsMm1DQUFFLFdBQVc7OzRGQStQbEQsc0JBQXNCO2tCQWxRbEMsU0FBUzsrQkFDSSxpQkFBaUIsY0FDZixJQUFJLFdBQ1AsQ0FBQyxvQkFBb0IsRUFBRSxjQUFjLEVBQUUsV0FBVyxDQUFDLFlBQ2xEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7S0FpRlQsbUJBMktnQix1QkFBdUIsQ0FBQyxNQUFNIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHtcclxuICAgIENvbXBvbmVudCxcclxuICAgIENoYW5nZURldGVjdGlvblN0cmF0ZWd5LFxyXG4gICAgaW5wdXQsXHJcblxyXG59IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQgeyBBcnJheUZpZWxkLCBBcnJheUZpZWxkU3RhdGUsIEFycmF5SXRlbVN0YXRlIH0gZnJvbSAnLi4vLi4vZmllbGRzL2FycmF5LmZpZWxkJztcclxuaW1wb3J0IHsgWmdBdXRvRmllbGRDb21wb25lbnQgfSBmcm9tICcuL3pnLWF1dG8tZmllbGQuY29tcG9uZW50JztcclxuaW1wb3J0IHsgQ2RrRHJhZ0Ryb3AsIERyYWdEcm9wTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvY2RrL2RyYWctZHJvcCc7XHJcbmltcG9ydCB7Rm9ybXNNb2R1bGV9IGZyb20gXCJAYW5ndWxhci9mb3Jtc1wiO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IEFycmF5RmllbGQgacOnaW4gTmF0aXZlIFVJIHJlbmRlciBiaWxlxZ9lbmkuXHJcbiAqIFRla3JhcmxheWFuIChyZXBlYXRlcikgZm9ybSBzYXTEsXJsYXLEsW7EsSB5w7ZuZXRpci5cclxuICpcclxuICogRU46IE5hdGl2ZSBVSSByZW5kZXIgY29tcG9uZW50IGZvciBBcnJheUZpZWxkLlxyXG4gKiBNYW5hZ2VzIHJlcGVhdGluZyBmb3JtIHJvd3MuXHJcbiAqL1xyXG5AQ29tcG9uZW50KHtcclxuICAgIHNlbGVjdG9yOiAnemctbmF0aXZlLWFycmF5JyxcclxuICAgIHN0YW5kYWxvbmU6IHRydWUsXHJcbiAgICBpbXBvcnRzOiBbWmdBdXRvRmllbGRDb21wb25lbnQsIERyYWdEcm9wTW9kdWxlLCBGb3Jtc01vZHVsZV0sXHJcbiAgICB0ZW1wbGF0ZTogYFxyXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1hcnJheVwiPlxyXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctYXJyYXktaGVhZGVyXCI+XHJcbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWFycmF5LWxhYmVsXCI+e3sgZmllbGQoKS5sYWJlbCB9fTwvc3Bhbj5cclxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiemctYXJyYXktY291bnRcIj57eyBzdGF0ZSgpLmNvdW50KCkgfX0ga2F5xLF0PC9zcGFuPlxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuXHJcbiAgICAgICAgICAgIDxkaXYgXHJcbiAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWFycmF5LWl0ZW1zXCJcclxuICAgICAgICAgICAgICAgIGNka0Ryb3BMaXN0XHJcbiAgICAgICAgICAgICAgICBbY2RrRHJvcExpc3REaXNhYmxlZF09XCIhZmllbGQoKS5jb25maWcuc29ydGFibGVcIlxyXG4gICAgICAgICAgICAgICAgKGNka0Ryb3BMaXN0RHJvcHBlZCk9XCJvbkRyb3AoJGV2ZW50KVwiPlxyXG4gICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICBAZm9yIChpdGVtIG9mIHN0YXRlKCkuaXRlbXMoKTsgdHJhY2sgaXRlbS5pZDsgbGV0IGlkeCA9ICRpbmRleCkge1xyXG4gICAgICAgICAgICAgICAgICAgIDxkaXYgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNsYXNzPVwiemctYXJyYXktaXRlbVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtjbGFzcy56Zy1hcnJheS1pdGVtLS1pbnZhbGlkXT1cIiFpdGVtLnZhbGlkKClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBjZGtEcmFnXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFtjZGtEcmFnRGlzYWJsZWRdPVwiIWZpZWxkKCkuY29uZmlnLnNvcnRhYmxlXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIFxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctYXJyYXktaXRlbS1oZWFkZXJcIj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgIEBpZiAoZmllbGQoKS5jb25maWcuc29ydGFibGUpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWFycmF5LWRyYWctaGFuZGxlXCIgY2RrRHJhZ0hhbmRsZT7ii67ii648L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWFycmF5LWl0ZW0tdGl0bGVcIj57eyBmaWVsZCgpLmdldEl0ZW1UaXRsZShpZHgpIH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPGJ1dHRvbiBcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWFycmF5LXJlbW92ZS1idG5cIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCIhc3RhdGUoKS5jYW5SZW1vdmUoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgKGNsaWNrKT1cInJlbW92ZUl0ZW0oaXRlbS5pZClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFt0aXRsZV09XCJmaWVsZCgpLmNvbmZpZy5yZW1vdmVMYWJlbCA/PyAnU2lsJ1wiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIOKclVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICAgICAgICBcclxuICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWFycmF5LWl0ZW0tZmllbGRzXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICBAZm9yIChzdWJGaWVsZCBvZiBmaWVsZCgpLmdldEl0ZW1GaWVsZHMoKTsgdHJhY2sgc3ViRmllbGQubmFtZSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1hcnJheS1maWVsZFwiPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA8emctYXV0by1maWVsZFxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgW2ZpZWxkXT1cInN1YkZpZWxkXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIFtuZ01vZGVsXT1cImdldEl0ZW1GaWVsZFZhbHVlKGl0ZW0sIHN1YkZpZWxkLm5hbWUpXCJcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIChuZ01vZGVsQ2hhbmdlKT1cInNldEl0ZW1GaWVsZFZhbHVlKGl0ZW0sIHN1YkZpZWxkLm5hbWUsICRldmVudClcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAvPlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgICAgICAgICAgXHJcbiAgICAgICAgICAgICAgICAgICAgICAgIEBpZiAoIWl0ZW0udmFsaWQoKSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWFycmF5LWl0ZW0tZXJyb3JzXCI+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgQGZvciAoZXJyb3Igb2YgZ2V0SXRlbUVycm9ycyhpdGVtKTsgdHJhY2sgZXJyb3IuZmllbGQpIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1hcnJheS1pdGVtLWVycm9yXCI+e3sgZXJyb3IuZmllbGQgfX06IHt7IGVycm9yLm1lc3NhZ2UgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgPC9kaXY+XHJcblxyXG4gICAgICAgICAgICBAaWYgKHN0YXRlKCkuaXRlbXMoKS5sZW5ndGggPT09IDApIHtcclxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1hcnJheS1lbXB0eVwiPlxyXG4gICAgICAgICAgICAgICAgICAgIEhlbsO8eiBrYXnEsXQgZWtsZW5tZWRpXHJcbiAgICAgICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLWFycmF5LWZvb3RlclwiPlxyXG4gICAgICAgICAgICAgICAgPGJ1dHRvbiBcclxuICAgICAgICAgICAgICAgICAgICB0eXBlPVwiYnV0dG9uXCJcclxuICAgICAgICAgICAgICAgICAgICBjbGFzcz1cInpnLWFycmF5LWFkZC1idG5cIlxyXG4gICAgICAgICAgICAgICAgICAgIFtkaXNhYmxlZF09XCIhc3RhdGUoKS5jYW5BZGQoKVwiXHJcbiAgICAgICAgICAgICAgICAgICAgKGNsaWNrKT1cImFkZEl0ZW0oKVwiPlxyXG4gICAgICAgICAgICAgICAgICAgICsge3sgZmllbGQoKS5jb25maWcuYWRkTGFiZWwgPz8gJ0VrbGUnIH19XHJcbiAgICAgICAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICAgICAgICAgIFxyXG4gICAgICAgICAgICAgICAgQGlmIChmaWVsZCgpLmNvbmZpZy5taW4pIHtcclxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWFycmF5LWxpbWl0c1wiPk1pbjoge3sgZmllbGQoKS5jb25maWcubWluIH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgQGlmIChmaWVsZCgpLmNvbmZpZy5tYXgpIHtcclxuICAgICAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLWFycmF5LWxpbWl0c1wiPk1heDoge3sgZmllbGQoKS5jb25maWcubWF4IH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICA8L2Rpdj5cclxuICAgICAgICA8L2Rpdj5cclxuICAgIGAsXHJcbiAgICBzdHlsZXM6IFtgXHJcbiAgICAgICAgLnpnLWFycmF5IHtcclxuICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgI2U1ZTdlYjtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xyXG4gICAgICAgICAgICBwYWRkaW5nOiAxcmVtO1xyXG4gICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAxcmVtO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktaGVhZGVyIHtcclxuICAgICAgICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xyXG4gICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICAgICAgICBtYXJnaW4tYm90dG9tOiAxcmVtO1xyXG4gICAgICAgICAgICBwYWRkaW5nLWJvdHRvbTogMC41cmVtO1xyXG4gICAgICAgICAgICBib3JkZXItYm90dG9tOiAxcHggc29saWQgI2U1ZTdlYjtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LWxhYmVsIHtcclxuICAgICAgICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAwLjg3NXJlbTtcclxuICAgICAgICAgICAgY29sb3I6ICMzNzQxNTE7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1jb3VudCB7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcclxuICAgICAgICAgICAgY29sb3I6ICM2YjcyODA7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICNmM2Y0ZjY7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuMTI1cmVtIDAuNXJlbTtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogOTk5OXB4O1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktaXRlbXMge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gICAgICAgICAgICBnYXA6IDAuNzVyZW07XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1pdGVtIHtcclxuICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgI2U1ZTdlYjtcclxuICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC4zNzVyZW07XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDAuNzVyZW07XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICNmYWZhZmE7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1pdGVtLS1pbnZhbGlkIHtcclxuICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiAjZmNhNWE1O1xyXG4gICAgICAgICAgICBiYWNrZ3JvdW5kOiAjZmVmMmYyO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktaXRlbS1oZWFkZXIge1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICAgICAgICBnYXA6IDAuNXJlbTtcclxuICAgICAgICAgICAgbWFyZ2luLWJvdHRvbTogMC43NXJlbTtcclxuICAgICAgICAgICAgcGFkZGluZy1ib3R0b206IDAuNXJlbTtcclxuICAgICAgICAgICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkICNlNWU3ZWI7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1kcmFnLWhhbmRsZSB7XHJcbiAgICAgICAgICAgIGN1cnNvcjogZ3JhYjtcclxuICAgICAgICAgICAgY29sb3I6ICM5Y2EzYWY7XHJcbiAgICAgICAgICAgIHVzZXItc2VsZWN0OiBub25lO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktZHJhZy1oYW5kbGU6YWN0aXZlIHtcclxuICAgICAgICAgICAgY3Vyc29yOiBncmFiYmluZztcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LWl0ZW0tdGl0bGUge1xyXG4gICAgICAgICAgICBmbGV4OiAxO1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDAuNzVyZW07XHJcbiAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA1MDA7XHJcbiAgICAgICAgICAgIGNvbG9yOiAjNmI3MjgwO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktcmVtb3ZlLWJ0biB7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6IG5vbmU7XHJcbiAgICAgICAgICAgIGJvcmRlcjogbm9uZTtcclxuICAgICAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xyXG4gICAgICAgICAgICBjb2xvcjogIzljYTNhZjtcclxuICAgICAgICAgICAgZm9udC1zaXplOiAxcmVtO1xyXG4gICAgICAgICAgICBwYWRkaW5nOiAwLjI1cmVtO1xyXG4gICAgICAgICAgICBsaW5lLWhlaWdodDogMTtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LXJlbW92ZS1idG46aG92ZXI6bm90KDpkaXNhYmxlZCkge1xyXG4gICAgICAgICAgICBjb2xvcjogI2RjMjYyNjtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LXJlbW92ZS1idG46ZGlzYWJsZWQge1xyXG4gICAgICAgICAgICBvcGFjaXR5OiAwLjU7XHJcbiAgICAgICAgICAgIGN1cnNvcjogbm90LWFsbG93ZWQ7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1pdGVtLWZpZWxkcyB7XHJcbiAgICAgICAgICAgIGRpc3BsYXk6IGdyaWQ7XHJcbiAgICAgICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KGF1dG8tZml0LCBtaW5tYXgoMjAwcHgsIDFmcikpO1xyXG4gICAgICAgICAgICBnYXA6IDAuNXJlbTtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LWl0ZW0tZXJyb3JzIHtcclxuICAgICAgICAgICAgbWFyZ2luLXRvcDogMC41cmVtO1xyXG4gICAgICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgICAgICBmbGV4LXdyYXA6IHdyYXA7XHJcbiAgICAgICAgICAgIGdhcDogMC41cmVtO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktaXRlbS1lcnJvciB7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC43cmVtO1xyXG4gICAgICAgICAgICBjb2xvcjogI2RjMjYyNjtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogI2ZlZTJlMjtcclxuICAgICAgICAgICAgcGFkZGluZzogMC4xMjVyZW0gMC41cmVtO1xyXG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjI1cmVtO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktZW1wdHkge1xyXG4gICAgICAgICAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XHJcbiAgICAgICAgICAgIHBhZGRpbmc6IDJyZW07XHJcbiAgICAgICAgICAgIGNvbG9yOiAjOWNhM2FmO1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDAuODc1cmVtO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktZm9vdGVyIHtcclxuICAgICAgICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAgICAgICAgZ2FwOiAxcmVtO1xyXG4gICAgICAgICAgICBtYXJnaW4tdG9wOiAxcmVtO1xyXG4gICAgICAgICAgICBwYWRkaW5nLXRvcDogMC43NXJlbTtcclxuICAgICAgICAgICAgYm9yZGVyLXRvcDogMXB4IHNvbGlkICNlNWU3ZWI7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1hZGQtYnRuIHtcclxuICAgICAgICAgICAgcGFkZGluZzogMC41cmVtIDFyZW07XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICMzYjgyZjY7XHJcbiAgICAgICAgICAgIGNvbG9yOiB3aGl0ZTtcclxuICAgICAgICAgICAgYm9yZGVyOiBub25lO1xyXG4gICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjM3NXJlbTtcclxuICAgICAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xyXG4gICAgICAgICAgICBmb250LXNpemU6IDAuODc1cmVtO1xyXG4gICAgICAgICAgICBmb250LXdlaWdodDogNTAwO1xyXG4gICAgICAgICAgICB0cmFuc2l0aW9uOiBiYWNrZ3JvdW5kIDAuMTVzO1xyXG4gICAgICAgIH1cclxuICAgICAgICBcclxuICAgICAgICAuemctYXJyYXktYWRkLWJ0bjpob3Zlcjpub3QoOmRpc2FibGVkKSB7XHJcbiAgICAgICAgICAgIGJhY2tncm91bmQ6ICMyNTYzZWI7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC56Zy1hcnJheS1hZGQtYnRuOmRpc2FibGVkIHtcclxuICAgICAgICAgICAgYmFja2dyb3VuZDogIzljYTNhZjtcclxuICAgICAgICAgICAgY3Vyc29yOiBub3QtYWxsb3dlZDtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLnpnLWFycmF5LWxpbWl0cyB7XHJcbiAgICAgICAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcclxuICAgICAgICAgICAgY29sb3I6ICM2YjcyODA7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC8qIERyYWcgJiBEcm9wICovXHJcbiAgICAgICAgLmNkay1kcmFnLXByZXZpZXcge1xyXG4gICAgICAgICAgICBib3gtc2hhZG93OiAwIDRweCA2cHggLTFweCByZ2JhKDAsIDAsIDAsIDAuMSk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIFxyXG4gICAgICAgIC5jZGstZHJhZy1wbGFjZWhvbGRlciB7XHJcbiAgICAgICAgICAgIG9wYWNpdHk6IDAuNTtcclxuICAgICAgICB9XHJcbiAgICAgICAgXHJcbiAgICAgICAgLmNkay1kcmFnLWFuaW1hdGluZyB7XHJcbiAgICAgICAgICAgIHRyYW5zaXRpb246IHRyYW5zZm9ybSAyNTBtcyBjdWJpYy1iZXppZXIoMCwgMCwgMC4yLCAxKTtcclxuICAgICAgICB9XHJcbiAgICBgXSxcclxuICAgIGNoYW5nZURldGVjdGlvbjogQ2hhbmdlRGV0ZWN0aW9uU3RyYXRlZ3kuT25QdXNoLFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdOYXRpdmVBcnJheUNvbXBvbmVudCB7XHJcbiAgICByZWFkb25seSBmaWVsZCA9IGlucHV0LnJlcXVpcmVkPEFycmF5RmllbGQ+KCk7XHJcbiAgICByZWFkb25seSBzdGF0ZSA9IGlucHV0LnJlcXVpcmVkPEFycmF5RmllbGRTdGF0ZT4oKTtcclxuXHJcbiAgICBhZGRJdGVtKCk6IHZvaWQge1xyXG4gICAgICAgIHRoaXMuc3RhdGUoKS5hZGQoKTtcclxuICAgIH1cclxuXHJcbiAgICByZW1vdmVJdGVtKGlkOiBzdHJpbmcpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLnN0YXRlKCkucmVtb3ZlKGlkKTtcclxuICAgIH1cclxuXHJcbiAgICBvbkRyb3AoZXZlbnQ6IENka0RyYWdEcm9wPEFycmF5SXRlbVN0YXRlW10+KTogdm9pZCB7XHJcbiAgICAgICAgaWYgKGV2ZW50LnByZXZpb3VzSW5kZXggIT09IGV2ZW50LmN1cnJlbnRJbmRleCkge1xyXG4gICAgICAgICAgICB0aGlzLnN0YXRlKCkubW92ZShldmVudC5wcmV2aW91c0luZGV4LCBldmVudC5jdXJyZW50SW5kZXgpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBnZXRJdGVtRmllbGRWYWx1ZShpdGVtOiBBcnJheUl0ZW1TdGF0ZSwgZmllbGROYW1lOiBzdHJpbmcpOiB1bmtub3duIHtcclxuICAgICAgICByZXR1cm4gaXRlbS5maWVsZHNbZmllbGROYW1lXT8udmFsdWUoKSA/PyBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIHNldEl0ZW1GaWVsZFZhbHVlKGl0ZW06IEFycmF5SXRlbVN0YXRlLCBmaWVsZE5hbWU6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcclxuICAgICAgICBjb25zdCBmaWVsZFZhbHVlID0gaXRlbS5maWVsZHNbZmllbGROYW1lXTtcclxuICAgICAgICBpZiAoZmllbGRWYWx1ZSkge1xyXG4gICAgICAgICAgICBmaWVsZFZhbHVlLnZhbHVlLnNldCh2YWx1ZSk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIGdldEl0ZW1FcnJvcnMoaXRlbTogQXJyYXlJdGVtU3RhdGUpOiB7IGZpZWxkOiBzdHJpbmc7IG1lc3NhZ2U6IHN0cmluZyB9W10ge1xyXG4gICAgICAgIGNvbnN0IGVycm9ycyA9IGl0ZW0uZXJyb3JzKCk7XHJcbiAgICAgICAgcmV0dXJuIE9iamVjdC5lbnRyaWVzKGVycm9ycylcclxuICAgICAgICAgICAgLmZpbHRlcigoWywgbXNnXSkgPT4gbXNnICE9PSBudWxsKVxyXG4gICAgICAgICAgICAubWFwKChbZmllbGQsIG1lc3NhZ2VdKSA9PiAoeyBmaWVsZCwgbWVzc2FnZTogbWVzc2FnZSEgfSkpO1xyXG4gICAgfVxyXG59XHJcbiJdfQ==