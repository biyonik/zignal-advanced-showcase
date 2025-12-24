import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/form-field";
import * as i2 from "@angular/material/select";
import * as i3 from "@angular/material/core";
export class ZgMatSelectComponent extends BaseMatField {
    /**
     * TR: Alan yapılandırmasından seçenekleri (options) güvenli şekilde çeker.
     */
    options = computed(() => {
        const config = this.field.config;
        return config.options || [];
    });
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatSelectComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatSelectComponent, isStandalone: true, selector: "zg-mat-select", usesInheritance: true, ngImport: i0, template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      
      <mat-select
        [value]="state.value()"
        [placeholder]="field.config.placeholder || ''"
        (selectionChange)="state.value.set($event.value)"
        (blur)="onBlur()">
        
        @for (option of options(); track option.value) {
          <mat-option [value]="option.value">
            {{ option.label }}
          </mat-option>
        }
      </mat-select>

      @if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatSelectModule }, { kind: "component", type: i2.MatSelect, selector: "mat-select", inputs: ["aria-describedby", "panelClass", "disabled", "disableRipple", "tabIndex", "hideSingleSelectionIndicator", "placeholder", "required", "multiple", "disableOptionCentering", "compareWith", "value", "aria-label", "aria-labelledby", "errorStateMatcher", "typeaheadDebounceInterval", "sortComparator", "id", "panelWidth"], outputs: ["openedChange", "opened", "closed", "selectionChange", "valueChange"], exportAs: ["matSelect"] }, { kind: "component", type: i3.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatSelectComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-select',
                    standalone: true,
                    imports: [CommonModule, MatFormFieldModule, MatSelectModule],
                    template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      
      <mat-select
        [value]="state.value()"
        [placeholder]="field.config.placeholder || ''"
        (selectionChange)="state.value.set($event.value)"
        (blur)="onBlur()">
        
        @for (option of options(); track option.value) {
          <mat-option [value]="option.value">
            {{ option.label }}
          </mat-option>
        }
      </mat-select>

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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LXNlbGVjdC5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL21hdGVyaWFsL3NyYy9jb21wb25lbnRzL21hdC1zZWxlY3QuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxTQUFTLEVBQUUsUUFBUSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQ3BELE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxpQkFBaUIsQ0FBQztBQUMvQyxPQUFPLEVBQUUsa0JBQWtCLEVBQUUsTUFBTSw4QkFBOEIsQ0FBQztBQUNsRSxPQUFPLEVBQUUsZUFBZSxFQUFFLE1BQU0sMEJBQTBCLENBQUM7QUFDM0QsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDOzs7OztBQWtDakQsTUFBTSxPQUFPLG9CQUFxQixTQUFRLFlBQWlCO0lBQ3ZEOztPQUVHO0lBQ00sT0FBTyxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUU7UUFDN0IsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUFnQyxDQUFDO1FBQzNELE9BQU8sTUFBTSxDQUFDLE9BQU8sSUFBSSxFQUFFLENBQUM7SUFDaEMsQ0FBQyxDQUFDLENBQUM7d0dBUE0sb0JBQW9COzRGQUFwQixvQkFBb0IsZ0dBM0JuQjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXlCWCwyREExQlcsWUFBWSw4QkFBRSxrQkFBa0IsK2RBQUUsZUFBZTs7NEZBNEJsRCxvQkFBb0I7a0JBL0JoQyxTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxlQUFlO29CQUN6QixVQUFVLEVBQUUsSUFBSTtvQkFDaEIsT0FBTyxFQUFFLENBQUMsWUFBWSxFQUFFLGtCQUFrQixFQUFFLGVBQWUsQ0FBQztvQkFDNUQsUUFBUSxFQUFFOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUJYO2lCQUNGIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQ29tcG9uZW50LCBjb21wdXRlZCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHsgQ29tbW9uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvY29tbW9uJztcbmltcG9ydCB7IE1hdEZvcm1GaWVsZE1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2Zvcm0tZmllbGQnO1xuaW1wb3J0IHsgTWF0U2VsZWN0TW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvc2VsZWN0JztcbmltcG9ydCB7IEJhc2VNYXRGaWVsZCB9IGZyb20gJy4uL2Jhc2UtbWF0LWZpZWxkJztcbmltcG9ydCB7IFNlbGVjdEZpZWxkQ29uZmlnLCBTZWxlY3RPcHRpb24gfSBmcm9tICdAYml5b25pay96aWduYWwnO1xuXG5AQ29tcG9uZW50KHtcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC1zZWxlY3QnLFxuICAgIHN0YW5kYWxvbmU6IHRydWUsXG4gICAgaW1wb3J0czogW0NvbW1vbk1vZHVsZSwgTWF0Rm9ybUZpZWxkTW9kdWxlLCBNYXRTZWxlY3RNb2R1bGVdLFxuICAgIHRlbXBsYXRlOiBgXG4gICAgPG1hdC1mb3JtLWZpZWxkIHN0eWxlPVwid2lkdGg6IDEwMCVcIj5cbiAgICAgIDxtYXQtbGFiZWw+e3sgZmllbGQubGFiZWwgfX08L21hdC1sYWJlbD5cbiAgICAgIFxuICAgICAgPG1hdC1zZWxlY3RcbiAgICAgICAgW3ZhbHVlXT1cInN0YXRlLnZhbHVlKClcIlxuICAgICAgICBbcGxhY2Vob2xkZXJdPVwiZmllbGQuY29uZmlnLnBsYWNlaG9sZGVyIHx8ICcnXCJcbiAgICAgICAgKHNlbGVjdGlvbkNoYW5nZSk9XCJzdGF0ZS52YWx1ZS5zZXQoJGV2ZW50LnZhbHVlKVwiXG4gICAgICAgIChibHVyKT1cIm9uQmx1cigpXCI+XG4gICAgICAgIFxuICAgICAgICBAZm9yIChvcHRpb24gb2Ygb3B0aW9ucygpOyB0cmFjayBvcHRpb24udmFsdWUpIHtcbiAgICAgICAgICA8bWF0LW9wdGlvbiBbdmFsdWVdPVwib3B0aW9uLnZhbHVlXCI+XG4gICAgICAgICAgICB7eyBvcHRpb24ubGFiZWwgfX1cbiAgICAgICAgICA8L21hdC1vcHRpb24+XG4gICAgICAgIH1cbiAgICAgIDwvbWF0LXNlbGVjdD5cblxuICAgICAgQGlmIChmaWVsZC5jb25maWcuaGludCkge1xuICAgICAgICA8bWF0LWhpbnQ+e3sgZmllbGQuY29uZmlnLmhpbnQgfX08L21hdC1oaW50PlxuICAgICAgfVxuXG4gICAgICBAaWYgKGVycm9yKCkpIHtcbiAgICAgICAgPG1hdC1lcnJvcj57eyBlcnJvcigpIH19PC9tYXQtZXJyb3I+XG4gICAgICB9XG4gICAgPC9tYXQtZm9ybS1maWVsZD5cbiAgYFxufSlcbmV4cG9ydCBjbGFzcyBaZ01hdFNlbGVjdENvbXBvbmVudCBleHRlbmRzIEJhc2VNYXRGaWVsZDxhbnk+IHtcbiAgICAvKipcbiAgICAgKiBUUjogQWxhbiB5YXDEsWxhbmTEsXJtYXPEsW5kYW4gc2XDp2VuZWtsZXJpIChvcHRpb25zKSBnw7x2ZW5saSDFn2VraWxkZSDDp2VrZXIuXG4gICAgICovXG4gICAgcmVhZG9ubHkgb3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcbiAgICAgICAgY29uc3QgY29uZmlnID0gdGhpcy5maWVsZC5jb25maWcgYXMgU2VsZWN0RmllbGRDb25maWc8YW55PjtcbiAgICAgICAgcmV0dXJuIGNvbmZpZy5vcHRpb25zIHx8IFtdO1xuICAgIH0pO1xufSJdfQ==