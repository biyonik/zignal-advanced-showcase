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
import * as i5 from "@angular/material/core";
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWNoaXBzLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LWNoaXBzLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLFFBQVEsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUNwRCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0saUJBQWlCLENBQUM7QUFDL0MsT0FBTyxFQUFFLGtCQUFrQixFQUFFLE1BQU0sOEJBQThCLENBQUM7QUFDbEUsT0FBTyxFQUFFLGNBQWMsRUFBRSxNQUFNLHlCQUF5QixDQUFDO0FBQ3pELE9BQU8sRUFBRSxhQUFhLEVBQUUsTUFBTSx3QkFBd0IsQ0FBQztBQUN2RCxPQUFPLEVBQUUscUJBQXFCLEVBQWdDLE1BQU0sZ0NBQWdDLENBQUM7QUFDckcsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDO0FBRWpELE9BQU8sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE1BQU0sdUJBQXVCLENBQUM7Ozs7Ozs7QUFrRHJELE1BQU0sT0FBTyxtQkFBb0IsU0FBUSxZQUFtQjtJQUMvQyxrQkFBa0IsR0FBYSxDQUFDLEtBQUssRUFBRSxLQUFLLENBQUMsQ0FBQztJQUV2RDs7T0FFRztJQUNNLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ2hDLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBZ0MsQ0FBQztRQUMzRCxPQUFPLE1BQU0sQ0FBQyxPQUFPLElBQUksRUFBRSxDQUFDO0lBQ2hDLENBQUMsQ0FBQyxDQUFDO0lBRUg7O09BRUc7SUFDTSxlQUFlLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtRQUNyQyxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxPQUFPLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLEVBQUUsQ0FBQyxhQUFhLENBQUMsUUFBUSxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDO0lBQzlFLENBQUMsQ0FBQyxDQUFDO0lBRUg7O09BRUc7SUFDTSxnQkFBZ0IsR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFO1FBQ3RDLE1BQU0sYUFBYSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsS0FBSyxFQUFFLElBQUksRUFBRSxDQUFDO1FBQy9DLE9BQU8sSUFBSSxDQUFDLFVBQVUsRUFBRSxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUMsQ0FBQztJQUMvRSxDQUFDLENBQUMsQ0FBQztJQUVIOztPQUVHO0lBQ0gsTUFBTSxDQUFDLEtBQVU7UUFDYixNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsYUFBYSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDO0lBQ2pFLENBQUM7SUFFRDs7T0FFRztJQUNILFFBQVEsQ0FBQyxLQUFtQztRQUN4QyxNQUFNLGFBQWEsR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztRQUMvQyxJQUFJLENBQUMsYUFBYSxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7WUFDOUMsSUFBSSxDQUFDLEtBQUssQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsR0FBRyxhQUFhLEVBQUUsS0FBSyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQyxDQUFDO1FBQ2pFLENBQUM7SUFDTCxDQUFDO3dHQTNDUSxtQkFBbUI7NEZBQW5CLG1CQUFtQiwrRkF0Q2xCOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FvQ1gsMkRBMUNLLFlBQVksOEJBQ1osa0JBQWtCLCtkQUNsQixjQUFjLDR1QkFDZCxhQUFhLG1MQUNiLHFCQUFxQjs7NEZBd0NoQixtQkFBbUI7a0JBaEQvQixTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxjQUFjO29CQUN4QixVQUFVLEVBQUUsSUFBSTtvQkFDaEIsT0FBTyxFQUFFO3dCQUNMLFlBQVk7d0JBQ1osa0JBQWtCO3dCQUNsQixjQUFjO3dCQUNkLGFBQWE7d0JBQ2IscUJBQXFCO3FCQUN4QjtvQkFDRCxRQUFRLEVBQUU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW9DWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCwgY29tcHV0ZWQgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7IENvbW1vbk1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL2NvbW1vbic7XG5pbXBvcnQgeyBNYXRGb3JtRmllbGRNb2R1bGUgfSBmcm9tICdAYW5ndWxhci9tYXRlcmlhbC9mb3JtLWZpZWxkJztcbmltcG9ydCB7IE1hdENoaXBzTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvY2hpcHMnO1xuaW1wb3J0IHsgTWF0SWNvbk1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2ljb24nO1xuaW1wb3J0IHsgTWF0QXV0b2NvbXBsZXRlTW9kdWxlLCBNYXRBdXRvY29tcGxldGVTZWxlY3RlZEV2ZW50IH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvYXV0b2NvbXBsZXRlJztcbmltcG9ydCB7IEJhc2VNYXRGaWVsZCB9IGZyb20gJy4uL2Jhc2UtbWF0LWZpZWxkJztcbmltcG9ydCB7IFNlbGVjdEZpZWxkQ29uZmlnIH0gZnJvbSAnQGJpeW9uaWsvemlnbmFsJztcbmltcG9ydCB7IENPTU1BLCBFTlRFUiB9IGZyb20gJ0Bhbmd1bGFyL2Nkay9rZXljb2Rlcyc7XG5cbkBDb21wb25lbnQoe1xuICAgIHNlbGVjdG9yOiAnemctbWF0LWNoaXBzJyxcbiAgICBzdGFuZGFsb25lOiB0cnVlLFxuICAgIGltcG9ydHM6IFtcbiAgICAgICAgQ29tbW9uTW9kdWxlLFxuICAgICAgICBNYXRGb3JtRmllbGRNb2R1bGUsXG4gICAgICAgIE1hdENoaXBzTW9kdWxlLFxuICAgICAgICBNYXRJY29uTW9kdWxlLFxuICAgICAgICBNYXRBdXRvY29tcGxldGVNb2R1bGVcbiAgICBdLFxuICAgIHRlbXBsYXRlOiBgXG4gICAgPG1hdC1mb3JtLWZpZWxkIHN0eWxlPVwid2lkdGg6IDEwMCVcIj5cbiAgICAgIDxtYXQtbGFiZWw+e3sgZmllbGQubGFiZWwgfX08L21hdC1sYWJlbD5cbiAgICAgIDxtYXQtY2hpcC1ncmlkICNjaGlwR3JpZCBbYXR0ci5hcmlhLWxhYmVsXT1cImZpZWxkLmxhYmVsXCI+XG4gICAgICAgIEBmb3IgKHZhbCBvZiBzZWxlY3RlZE9wdGlvbnMoKTsgdHJhY2sgdmFsLnZhbHVlKSB7XG4gICAgICAgICAgPG1hdC1jaGlwLXJvdyAocmVtb3ZlZCk9XCJyZW1vdmUodmFsLnZhbHVlKVwiPlxuICAgICAgICAgICAge3sgdmFsLmxhYmVsIH19XG4gICAgICAgICAgICA8YnV0dG9uIG1hdENoaXBSZW1vdmUgW2F0dHIuYXJpYS1sYWJlbF09XCIncmVtb3ZlICcgKyB2YWwubGFiZWxcIj5cbiAgICAgICAgICAgICAgPG1hdC1pY29uPmNhbmNlbDwvbWF0LWljb24+XG4gICAgICAgICAgICA8L2J1dHRvbj5cbiAgICAgICAgICA8L21hdC1jaGlwLXJvdz5cbiAgICAgICAgfVxuICAgICAgPC9tYXQtY2hpcC1ncmlkPlxuICAgICAgPGlucHV0XG4gICAgICAgIFtwbGFjZWhvbGRlcl09XCJmaWVsZC5jb25maWcucGxhY2Vob2xkZXIgfHwgJydcIlxuICAgICAgICBbbWF0Q2hpcElucHV0Rm9yXT1cImNoaXBHcmlkXCJcbiAgICAgICAgW21hdEF1dG9jb21wbGV0ZV09XCJhdXRvXCJcbiAgICAgICAgW21hdENoaXBJbnB1dFNlcGFyYXRvcktleUNvZGVzXT1cInNlcGFyYXRvcktleXNDb2Rlc1wiXG4gICAgICAgIChibHVyKT1cIm9uQmx1cigpXCJcbiAgICAgIC8+XG4gICAgICA8bWF0LWF1dG9jb21wbGV0ZSAjYXV0bz1cIm1hdEF1dG9jb21wbGV0ZVwiIChvcHRpb25TZWxlY3RlZCk9XCJzZWxlY3RlZCgkZXZlbnQpXCI+XG4gICAgICAgIEBmb3IgKG9wdGlvbiBvZiByZW1haW5pbmdPcHRpb25zKCk7IHRyYWNrIG9wdGlvbi52YWx1ZSkge1xuICAgICAgICAgIDxtYXQtb3B0aW9uIFt2YWx1ZV09XCJvcHRpb24udmFsdWVcIj5cbiAgICAgICAgICAgIHt7IG9wdGlvbi5sYWJlbCB9fVxuICAgICAgICAgIDwvbWF0LW9wdGlvbj5cbiAgICAgICAgfVxuICAgICAgPC9tYXQtYXV0b2NvbXBsZXRlPlxuXG4gICAgICBAaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XG4gICAgICAgIDxtYXQtaGludD57eyBmaWVsZC5jb25maWcuaGludCB9fTwvbWF0LWhpbnQ+XG4gICAgICB9XG5cbiAgICAgIEBpZiAoZXJyb3IoKSkge1xuICAgICAgICA8bWF0LWVycm9yPnt7IGVycm9yKCkgfX08L21hdC1lcnJvcj5cbiAgICAgIH1cbiAgICA8L21hdC1mb3JtLWZpZWxkPlxuICBgXG59KVxuZXhwb3J0IGNsYXNzIFpnTWF0Q2hpcHNDb21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8YW55W10+IHtcbiAgICByZWFkb25seSBzZXBhcmF0b3JLZXlzQ29kZXM6IG51bWJlcltdID0gW0VOVEVSLCBDT01NQV07XG5cbiAgICAvKipcbiAgICAgKiBUUjogVMO8bSBzZcOnZW5la2xlcmkgY29tcHV0ZWQgb2xhcmFrIMOnZWtlci5cbiAgICAgKi9cbiAgICByZWFkb25seSBhbGxPcHRpb25zID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLmZpZWxkLmNvbmZpZyBhcyBTZWxlY3RGaWVsZENvbmZpZzxhbnk+O1xuICAgICAgICByZXR1cm4gY29uZmlnLm9wdGlvbnMgfHwgW107XG4gICAgfSk7XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2lsaSBvbGFuIGRlxJ9lcmxlcmluIGV0aWtldGxlcmluaSAobGFiZWwpIGJ1bHVyLlxuICAgICAqL1xuICAgIHJlYWRvbmx5IHNlbGVjdGVkT3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcbiAgICAgICAgY29uc3QgY3VycmVudFZhbHVlcyA9IHRoaXMuc3RhdGUudmFsdWUoKSB8fCBbXTtcbiAgICAgICAgcmV0dXJuIHRoaXMuYWxsT3B0aW9ucygpLmZpbHRlcihvcHQgPT4gY3VycmVudFZhbHVlcy5pbmNsdWRlcyhvcHQudmFsdWUpKTtcbiAgICB9KTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBIZW7DvHogc2XDp2lsbWVtacWfIG9sYW4gc2XDp2VuZWtsZXJpIGxpc3RlbGVyIChBdXRvY29tcGxldGUgacOnaW4pLlxuICAgICAqL1xuICAgIHJlYWRvbmx5IHJlbWFpbmluZ09wdGlvbnMgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGN1cnJlbnRWYWx1ZXMgPSB0aGlzLnN0YXRlLnZhbHVlKCkgfHwgW107XG4gICAgICAgIHJldHVybiB0aGlzLmFsbE9wdGlvbnMoKS5maWx0ZXIob3B0ID0+ICFjdXJyZW50VmFsdWVzLmluY2x1ZGVzKG9wdC52YWx1ZSkpO1xuICAgIH0pO1xuXG4gICAgLyoqXG4gICAgICogVFI6IExpc3RlZGVuIGJpciBkZcSfZXIgw6fEsWthcsSxci5cbiAgICAgKi9cbiAgICByZW1vdmUodmFsdWU6IGFueSk6IHZvaWQge1xuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWVzID0gdGhpcy5zdGF0ZS52YWx1ZSgpIHx8IFtdO1xuICAgICAgICB0aGlzLnN0YXRlLnZhbHVlLnNldChjdXJyZW50VmFsdWVzLmZpbHRlcih2ID0+IHYgIT09IHZhbHVlKSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEF1dG9jb21wbGV0ZSBsaXN0ZXNpbmRlbiBzZcOnaW0geWFwxLFsZMSxxJ/EsW5kYSDDp2FsxLHFn8Sxci5cbiAgICAgKi9cbiAgICBzZWxlY3RlZChldmVudDogTWF0QXV0b2NvbXBsZXRlU2VsZWN0ZWRFdmVudCk6IHZvaWQge1xuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWVzID0gdGhpcy5zdGF0ZS52YWx1ZSgpIHx8IFtdO1xuICAgICAgICBpZiAoIWN1cnJlbnRWYWx1ZXMuaW5jbHVkZXMoZXZlbnQub3B0aW9uLnZhbHVlKSkge1xuICAgICAgICAgICAgdGhpcy5zdGF0ZS52YWx1ZS5zZXQoWy4uLmN1cnJlbnRWYWx1ZXMsIGV2ZW50Lm9wdGlvbi52YWx1ZV0pO1xuICAgICAgICB9XG4gICAgfVxufSJdfQ==