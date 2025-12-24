import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { BaseMatField } from '../base-mat-field';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/form-field";
import * as i2 from "@angular/material/chips";
import * as i3 from "@angular/material/icon";
import * as i4 from "@angular/material/autocomplete";
import * as i5 from "@angular/material/select";
export class ZgMatChipsComponent extends BaseMatField {
    separatorKeysCodes = [ENTER, COMMA];
    /**
     * TR: Tüm seçenekleri computed olarak çeker.
     */
    allOptions = computed(() => {
        const config = this.field.config;
        return config.options || [];
    });
    /**
     * TR: Seçili olan değerlerin etiketlerini (label) bulur.
     */
    selectedOptions = computed(() => {
        const currentValues = this.state.value() || [];
        return this.allOptions().filter(opt => currentValues.includes(opt.value));
    });
    /**
     * TR: Henüz seçilmemiş olan seçenekleri listeler (Autocomplete için).
     */
    remainingOptions = computed(() => {
        const currentValues = this.state.value() || [];
        return this.allOptions().filter(opt => !currentValues.includes(opt.value));
    });
    /**
     * TR: Listeden bir değer çıkarır.
     */
    remove(value) {
        const currentValues = this.state.value() || [];
        this.state.value.set(currentValues.filter(v => v !== value));
    }
    /**
     * TR: Autocomplete listesinden seçim yapıldığında çalışır.
     */
    selected(event) {
        const currentValues = this.state.value() || [];
        if (!currentValues.includes(event.option.value)) {
            this.state.value.set([...currentValues, event.option.value]);
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatChipsComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatChipsComponent, isStandalone: true, selector: "zg-mat-chips", usesInheritance: true, ngImport: i0, template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      <mat-chip-grid #chipGrid [attr.aria-label]="field.label">
        @for (val of selectedOptions(); track val.value) {
          <mat-chip-row (removed)="remove(val.value)">
            {{ val.label }}
            <button matChipRemove [attr.aria-label]="'remove ' + val.label">
              <mat-icon>cancel</mat-icon>
            </button>
          </mat-chip-row>
        }
      </mat-chip-grid>
      <input
        [placeholder]="field.config.placeholder || ''"
        [matChipInputFor]="chipGrid"
        [matAutocomplete]="auto"
        [matChipInputSeparatorKeyCodes]="separatorKeysCodes"
        (blur)="onBlur()"
      />
      <mat-autocomplete #auto="matAutocomplete" (optionSelected)="selected($event)">
        @for (option of remainingOptions(); track option.value) {
          <mat-option [value]="option.value">
            {{ option.label }}
          </mat-option>
        }
      </mat-autocomplete>

      @if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatChipsModule }, { kind: "component", type: i2.MatChipGrid, selector: "mat-chip-grid", inputs: ["disabled", "placeholder", "required", "value", "errorStateMatcher"], outputs: ["change", "valueChange"] }, { kind: "directive", type: i2.MatChipInput, selector: "input[matChipInputFor]", inputs: ["matChipInputFor", "matChipInputAddOnBlur", "matChipInputSeparatorKeyCodes", "placeholder", "id", "disabled"], outputs: ["matChipInputTokenEnd"], exportAs: ["matChipInput", "matChipInputFor"] }, { kind: "directive", type: i2.MatChipRemove, selector: "[matChipRemove]" }, { kind: "component", type: i2.MatChipRow, selector: "mat-chip-row, [mat-chip-row], mat-basic-chip-row, [mat-basic-chip-row]", inputs: ["editable"], outputs: ["edited"] }, { kind: "ngmodule", type: MatIconModule }, { kind: "component", type: i3.MatIcon, selector: "mat-icon", inputs: ["color", "inline", "svgIcon", "fontSet", "fontIcon"], exportAs: ["matIcon"] }, { kind: "ngmodule", type: MatAutocompleteModule }, { kind: "component", type: i4.MatAutocomplete, selector: "mat-autocomplete", inputs: ["aria-label", "aria-labelledby", "displayWith", "autoActiveFirstOption", "autoSelectActiveOption", "requireSelection", "panelWidth", "disableRipple", "class", "hideSingleSelectionIndicator"], outputs: ["optionSelected", "opened", "closed", "optionActivated"], exportAs: ["matAutocomplete"] }, { kind: "component", type: i5.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }, { kind: "directive", type: i4.MatAutocompleteTrigger, selector: "input[matAutocomplete], textarea[matAutocomplete]", inputs: ["matAutocomplete", "matAutocompletePosition", "matAutocompleteConnectedTo", "autocomplete", "matAutocompleteDisabled"], exportAs: ["matAutocompleteTrigger"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatChipsComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-chips',
                    standalone: true,
                    imports: [
                        CommonModule,
                        MatFormFieldModule,
                        MatChipsModule,
                        MatIconModule,
                        MatAutocompleteModule
                    ],
                    template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      <mat-chip-grid #chipGrid [attr.aria-label]="field.label">
        @for (val of selectedOptions(); track val.value) {
          <mat-chip-row (removed)="remove(val.value)">
            {{ val.label }}
            <button matChipRemove [attr.aria-label]="'remove ' + val.label">
              <mat-icon>cancel</mat-icon>
            </button>
          </mat-chip-row>
        }
      </mat-chip-grid>
      <input
        [placeholder]="field.config.placeholder || ''"
        [matChipInputFor]="chipGrid"
        [matAutocomplete]="auto"
        [matChipInputSeparatorKeyCodes]="separatorKeysCodes"
        (blur)="onBlur()"
      />
      <mat-autocomplete #auto="matAutocomplete" (optionSelected)="selected($event)">
        @for (option of remainingOptions(); track option.value) {
          <mat-option [value]="option.value">
            {{ option.label }}
          </mat-option>
        }
      </mat-autocomplete>

      @if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWNoaXBzLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LWNoaXBzLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLFFBQVEsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUNwRCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0saUJBQWlCLENBQUM7QUFDL0MsT0FBTyxFQUFFLGtCQUFrQixFQUFFLE1BQU0sOEJBQThCLENBQUM7QUFDbEUsT0FBTyxFQUFFLGNBQWMsRUFBRSxNQUFNLHlCQUF5QixDQUFDO0FBQ3pELE9BQU8sRUFBRSxhQUFhLEVBQUUsTUFBTSx3QkFBd0IsQ0FBQztBQUN2RCxPQUFPLEVBQUUscUJBQXFCLEVBQWdDLE1BQU0sZ0NBQWdDLENBQUM7QUFDckcsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDO0FBRWpELE9BQU8sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE1BQU0sdUJBQXVCLENBQUM7Ozs7Ozs7QUFrRHJELE1BQU0sT0FBTyxtQkFBb0IsU0FBUSxZQUFtQjtJQUMvQyxrQkFBa0IsR0FBYSxDQUFDLEtBQUssRUFBRSxLQUFLLENBQUMsQ0FBQztJQUV2RDs7T0FFRztJQUNNLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ2hDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBZ0MsQ0FBQztRQUMzRCxPQUFPLE1BQU0sQ0FBQyxPQUFPLElBQUksRUFBRSxDQUFDO0lBQ2hDLENBQUMsQ0FBQyxDQUFDO0lBRUg7O09BRUc7SUFDTSxlQUFlLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtRQUNyQyxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxPQUFPLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDO0lBQzlFLENBQUMsQ0FBQyxDQUFDO0lBRUg7O09BRUc7SUFDTSxnQkFBZ0IsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ3RDLE1BQU0sYUFBYSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLElBQUksRUFBRSxDQUFDO1FBQy9DLE9BQU8sSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQztJQUMvRSxDQUFDLENBQUMsQ0FBQztJQUVIOztPQUVHO0lBQ0gsTUFBTSxDQUFDLEtBQVU7UUFDYixNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsYUFBYSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDO0lBQ2pFLENBQUM7SUFFRDs7T0FFRztJQUNILFFBQVEsQ0FBQyxLQUFtQztRQUN4QyxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxJQUFJLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7WUFDOUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxhQUFhLEVBQUUsS0FBSyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDO1FBQ2pFLENBQUM7SUFDTCxDQUFDO3dHQTNDUSxtQkFBbUI7NEZBQW5CLG1CQUFtQiwrRkF0Q2xCOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FvQ1gsMkRBMUNLLFlBQVksOEJBQ1osa0JBQWtCLCtkQUNsQixjQUFjLDR1QkFDZCxhQUFhLG1MQUNiLHFCQUFxQjs7NEZBd0NoQixtQkFBbUI7a0JBaEQvQixTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxjQUFjO29CQUN4QixVQUFVLEVBQUUsSUFBSTtvQkFDaEIsT0FBTyxFQUFFO3dCQUNMLFlBQVk7d0JBQ1osa0JBQWtCO3dCQUNsQixjQUFjO3dCQUNkLGFBQWE7d0JBQ2IscUJBQXFCO3FCQUN4QjtvQkFDRCxRQUFRLEVBQUU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW9DWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCwgY29tcHV0ZWQgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgQ29tbW9uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvY29tbW9uJztcclxuaW1wb3J0IHsgTWF0Rm9ybUZpZWxkTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvZm9ybS1maWVsZCc7XHJcbmltcG9ydCB7IE1hdENoaXBzTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvY2hpcHMnO1xyXG5pbXBvcnQgeyBNYXRJY29uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvaWNvbic7XHJcbmltcG9ydCB7IE1hdEF1dG9jb21wbGV0ZU1vZHVsZSwgTWF0QXV0b2NvbXBsZXRlU2VsZWN0ZWRFdmVudCB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2F1dG9jb21wbGV0ZSc7XHJcbmltcG9ydCB7IEJhc2VNYXRGaWVsZCB9IGZyb20gJy4uL2Jhc2UtbWF0LWZpZWxkJztcclxuaW1wb3J0IHsgU2VsZWN0RmllbGRDb25maWcgfSBmcm9tICdAYml5b25pay96aWduYWwnO1xyXG5pbXBvcnQgeyBDT01NQSwgRU5URVIgfSBmcm9tICdAYW5ndWxhci9jZGsva2V5Y29kZXMnO1xyXG5cclxuQENvbXBvbmVudCh7XHJcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC1jaGlwcycsXHJcbiAgICBzdGFuZGFsb25lOiB0cnVlLFxyXG4gICAgaW1wb3J0czogW1xyXG4gICAgICAgIENvbW1vbk1vZHVsZSxcclxuICAgICAgICBNYXRGb3JtRmllbGRNb2R1bGUsXHJcbiAgICAgICAgTWF0Q2hpcHNNb2R1bGUsXHJcbiAgICAgICAgTWF0SWNvbk1vZHVsZSxcclxuICAgICAgICBNYXRBdXRvY29tcGxldGVNb2R1bGVcclxuICAgIF0sXHJcbiAgICB0ZW1wbGF0ZTogYFxyXG4gICAgPG1hdC1mb3JtLWZpZWxkIHN0eWxlPVwid2lkdGg6IDEwMCVcIj5cclxuICAgICAgPG1hdC1sYWJlbD57eyBmaWVsZC5sYWJlbCB9fTwvbWF0LWxhYmVsPlxyXG4gICAgICA8bWF0LWNoaXAtZ3JpZCAjY2hpcEdyaWQgW2F0dHIuYXJpYS1sYWJlbF09XCJmaWVsZC5sYWJlbFwiPlxyXG4gICAgICAgIEBmb3IgKHZhbCBvZiBzZWxlY3RlZE9wdGlvbnMoKTsgdHJhY2sgdmFsLnZhbHVlKSB7XHJcbiAgICAgICAgICA8bWF0LWNoaXAtcm93IChyZW1vdmVkKT1cInJlbW92ZSh2YWwudmFsdWUpXCI+XHJcbiAgICAgICAgICAgIHt7IHZhbC5sYWJlbCB9fVxyXG4gICAgICAgICAgICA8YnV0dG9uIG1hdENoaXBSZW1vdmUgW2F0dHIuYXJpYS1sYWJlbF09XCIncmVtb3ZlICcgKyB2YWwubGFiZWxcIj5cclxuICAgICAgICAgICAgICA8bWF0LWljb24+Y2FuY2VsPC9tYXQtaWNvbj5cclxuICAgICAgICAgICAgPC9idXR0b24+XHJcbiAgICAgICAgICA8L21hdC1jaGlwLXJvdz5cclxuICAgICAgICB9XHJcbiAgICAgIDwvbWF0LWNoaXAtZ3JpZD5cclxuICAgICAgPGlucHV0XHJcbiAgICAgICAgW3BsYWNlaG9sZGVyXT1cImZpZWxkLmNvbmZpZy5wbGFjZWhvbGRlciB8fCAnJ1wiXHJcbiAgICAgICAgW21hdENoaXBJbnB1dEZvcl09XCJjaGlwR3JpZFwiXHJcbiAgICAgICAgW21hdEF1dG9jb21wbGV0ZV09XCJhdXRvXCJcclxuICAgICAgICBbbWF0Q2hpcElucHV0U2VwYXJhdG9yS2V5Q29kZXNdPVwic2VwYXJhdG9yS2V5c0NvZGVzXCJcclxuICAgICAgICAoYmx1cik9XCJvbkJsdXIoKVwiXHJcbiAgICAgIC8+XHJcbiAgICAgIDxtYXQtYXV0b2NvbXBsZXRlICNhdXRvPVwibWF0QXV0b2NvbXBsZXRlXCIgKG9wdGlvblNlbGVjdGVkKT1cInNlbGVjdGVkKCRldmVudClcIj5cclxuICAgICAgICBAZm9yIChvcHRpb24gb2YgcmVtYWluaW5nT3B0aW9ucygpOyB0cmFjayBvcHRpb24udmFsdWUpIHtcclxuICAgICAgICAgIDxtYXQtb3B0aW9uIFt2YWx1ZV09XCJvcHRpb24udmFsdWVcIj5cclxuICAgICAgICAgICAge3sgb3B0aW9uLmxhYmVsIH19XHJcbiAgICAgICAgICA8L21hdC1vcHRpb24+XHJcbiAgICAgICAgfVxyXG4gICAgICA8L21hdC1hdXRvY29tcGxldGU+XHJcblxyXG4gICAgICBAaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XHJcbiAgICAgICAgPG1hdC1oaW50Pnt7IGZpZWxkLmNvbmZpZy5oaW50IH19PC9tYXQtaGludD5cclxuICAgICAgfVxyXG5cclxuICAgICAgQGlmIChlcnJvcigpKSB7XHJcbiAgICAgICAgPG1hdC1lcnJvcj57eyBlcnJvcigpIH19PC9tYXQtZXJyb3I+XHJcbiAgICAgIH1cclxuICAgIDwvbWF0LWZvcm0tZmllbGQ+XHJcbiAgYFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdNYXRDaGlwc0NvbXBvbmVudCBleHRlbmRzIEJhc2VNYXRGaWVsZDxhbnlbXT4ge1xyXG4gICAgcmVhZG9ubHkgc2VwYXJhdG9yS2V5c0NvZGVzOiBudW1iZXJbXSA9IFtFTlRFUiwgQ09NTUFdO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG0gc2XDp2VuZWtsZXJpIGNvbXB1dGVkIG9sYXJhayDDp2VrZXIuXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IGFsbE9wdGlvbnMgPSBjb21wdXRlZCgoKSA9PiB7XHJcbiAgICAgICAgY29uc3QgY29uZmlnID0gdGhpcy5maWVsZC5jb25maWcgYXMgU2VsZWN0RmllbGRDb25maWc8YW55PjtcclxuICAgICAgICByZXR1cm4gY29uZmlnLm9wdGlvbnMgfHwgW107XHJcbiAgICB9KTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnaWxpIG9sYW4gZGXEn2VybGVyaW4gZXRpa2V0bGVyaW5pIChsYWJlbCkgYnVsdXIuXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IHNlbGVjdGVkT3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWVzID0gdGhpcy5zdGF0ZS52YWx1ZSgpIHx8IFtdO1xyXG4gICAgICAgIHJldHVybiB0aGlzLmFsbE9wdGlvbnMoKS5maWx0ZXIob3B0ID0+IGN1cnJlbnRWYWx1ZXMuaW5jbHVkZXMob3B0LnZhbHVlKSk7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBIZW7DvHogc2XDp2lsbWVtacWfIG9sYW4gc2XDp2VuZWtsZXJpIGxpc3RlbGVyIChBdXRvY29tcGxldGUgacOnaW4pLlxyXG4gICAgICovXHJcbiAgICByZWFkb25seSByZW1haW5pbmdPcHRpb25zID0gY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICAgIGNvbnN0IGN1cnJlbnRWYWx1ZXMgPSB0aGlzLnN0YXRlLnZhbHVlKCkgfHwgW107XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuYWxsT3B0aW9ucygpLmZpbHRlcihvcHQgPT4gIWN1cnJlbnRWYWx1ZXMuaW5jbHVkZXMob3B0LnZhbHVlKSk7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBMaXN0ZWRlbiBiaXIgZGXEn2VyIMOnxLFrYXLEsXIuXHJcbiAgICAgKi9cclxuICAgIHJlbW92ZSh2YWx1ZTogYW55KTogdm9pZCB7XHJcbiAgICAgICAgY29uc3QgY3VycmVudFZhbHVlcyA9IHRoaXMuc3RhdGUudmFsdWUoKSB8fCBbXTtcclxuICAgICAgICB0aGlzLnN0YXRlLnZhbHVlLnNldChjdXJyZW50VmFsdWVzLmZpbHRlcih2ID0+IHYgIT09IHZhbHVlKSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQXV0b2NvbXBsZXRlIGxpc3Rlc2luZGVuIHNlw6dpbSB5YXDEsWxkxLHEn8SxbmRhIMOnYWzEscWfxLFyLlxyXG4gICAgICovXHJcbiAgICBzZWxlY3RlZChldmVudDogTWF0QXV0b2NvbXBsZXRlU2VsZWN0ZWRFdmVudCk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGN1cnJlbnRWYWx1ZXMgPSB0aGlzLnN0YXRlLnZhbHVlKCkgfHwgW107XHJcbiAgICAgICAgaWYgKCFjdXJyZW50VmFsdWVzLmluY2x1ZGVzKGV2ZW50Lm9wdGlvbi52YWx1ZSkpIHtcclxuICAgICAgICAgICAgdGhpcy5zdGF0ZS52YWx1ZS5zZXQoWy4uLmN1cnJlbnRWYWx1ZXMsIGV2ZW50Lm9wdGlvbi52YWx1ZV0pO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxufSJdfQ==