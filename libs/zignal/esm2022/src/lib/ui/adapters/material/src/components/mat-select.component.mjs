import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/form-field";
import * as i2 from "@angular/material/select";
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatSelectModule }, { kind: "component", type: i2.MatSelect, selector: "mat-select", inputs: ["aria-describedby", "panelClass", "disabled", "disableRipple", "tabIndex", "hideSingleSelectionIndicator", "placeholder", "required", "multiple", "disableOptionCentering", "compareWith", "value", "aria-label", "aria-labelledby", "errorStateMatcher", "typeaheadDebounceInterval", "sortComparator", "id", "panelWidth", "canSelectNullableOptions"], outputs: ["openedChange", "opened", "closed", "selectionChange", "valueChange"], exportAs: ["matSelect"] }, { kind: "component", type: i2.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }] });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LXNlbGVjdC5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL21hdGVyaWFsL3NyYy9jb21wb25lbnRzL21hdC1zZWxlY3QuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxTQUFTLEVBQUUsUUFBUSxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQ3BELE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxpQkFBaUIsQ0FBQztBQUMvQyxPQUFPLEVBQUUsa0JBQWtCLEVBQUUsTUFBTSw4QkFBOEIsQ0FBQztBQUNsRSxPQUFPLEVBQUUsZUFBZSxFQUFFLE1BQU0sMEJBQTBCLENBQUM7QUFDM0QsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDOzs7O0FBa0NqRCxNQUFNLE9BQU8sb0JBQXFCLFNBQVEsWUFBaUI7SUFDdkQ7O09BRUc7SUFDTSxPQUFPLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtRQUM3QixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQWdDLENBQUM7UUFDM0QsT0FBTyxNQUFNLENBQUMsT0FBTyxJQUFJLEVBQUUsQ0FBQztJQUNoQyxDQUFDLENBQUMsQ0FBQzt3R0FQTSxvQkFBb0I7NEZBQXBCLG9CQUFvQixnR0EzQm5COzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUJYLDJEQTFCVyxZQUFZLDhCQUFFLGtCQUFrQiwrZEFBRSxlQUFlOzs0RkE0QmxELG9CQUFvQjtrQkEvQmhDLFNBQVM7bUJBQUM7b0JBQ1AsUUFBUSxFQUFFLGVBQWU7b0JBQ3pCLFVBQVUsRUFBRSxJQUFJO29CQUNoQixPQUFPLEVBQUUsQ0FBQyxZQUFZLEVBQUUsa0JBQWtCLEVBQUUsZUFBZSxDQUFDO29CQUM1RCxRQUFRLEVBQUU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F5Qlg7aUJBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBDb21wb25lbnQsIGNvbXB1dGVkIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7IENvbW1vbk1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL2NvbW1vbic7XHJcbmltcG9ydCB7IE1hdEZvcm1GaWVsZE1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2Zvcm0tZmllbGQnO1xyXG5pbXBvcnQgeyBNYXRTZWxlY3RNb2R1bGUgfSBmcm9tICdAYW5ndWxhci9tYXRlcmlhbC9zZWxlY3QnO1xyXG5pbXBvcnQgeyBCYXNlTWF0RmllbGQgfSBmcm9tICcuLi9iYXNlLW1hdC1maWVsZCc7XHJcbmltcG9ydCB7IFNlbGVjdEZpZWxkQ29uZmlnIH0gZnJvbSAnQGJpeW9uaWsvemlnbmFsJztcclxuXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1tYXQtc2VsZWN0JyxcclxuICAgIHN0YW5kYWxvbmU6IHRydWUsXHJcbiAgICBpbXBvcnRzOiBbQ29tbW9uTW9kdWxlLCBNYXRGb3JtRmllbGRNb2R1bGUsIE1hdFNlbGVjdE1vZHVsZV0sXHJcbiAgICB0ZW1wbGF0ZTogYFxyXG4gICAgPG1hdC1mb3JtLWZpZWxkIHN0eWxlPVwid2lkdGg6IDEwMCVcIj5cclxuICAgICAgPG1hdC1sYWJlbD57eyBmaWVsZC5sYWJlbCB9fTwvbWF0LWxhYmVsPlxyXG4gICAgICBcclxuICAgICAgPG1hdC1zZWxlY3RcclxuICAgICAgICBbdmFsdWVdPVwic3RhdGUudmFsdWUoKVwiXHJcbiAgICAgICAgW3BsYWNlaG9sZGVyXT1cImZpZWxkLmNvbmZpZy5wbGFjZWhvbGRlciB8fCAnJ1wiXHJcbiAgICAgICAgKHNlbGVjdGlvbkNoYW5nZSk9XCJzdGF0ZS52YWx1ZS5zZXQoJGV2ZW50LnZhbHVlKVwiXHJcbiAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIj5cclxuICAgICAgICBcclxuICAgICAgICBAZm9yIChvcHRpb24gb2Ygb3B0aW9ucygpOyB0cmFjayBvcHRpb24udmFsdWUpIHtcclxuICAgICAgICAgIDxtYXQtb3B0aW9uIFt2YWx1ZV09XCJvcHRpb24udmFsdWVcIj5cclxuICAgICAgICAgICAge3sgb3B0aW9uLmxhYmVsIH19XHJcbiAgICAgICAgICA8L21hdC1vcHRpb24+XHJcbiAgICAgICAgfVxyXG4gICAgICA8L21hdC1zZWxlY3Q+XHJcblxyXG4gICAgICBAaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XHJcbiAgICAgICAgPG1hdC1oaW50Pnt7IGZpZWxkLmNvbmZpZy5oaW50IH19PC9tYXQtaGludD5cclxuICAgICAgfVxyXG5cclxuICAgICAgQGlmIChlcnJvcigpKSB7XHJcbiAgICAgICAgPG1hdC1lcnJvcj57eyBlcnJvcigpIH19PC9tYXQtZXJyb3I+XHJcbiAgICAgIH1cclxuICAgIDwvbWF0LWZvcm0tZmllbGQ+XHJcbiAgYFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdNYXRTZWxlY3RDb21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8YW55PiB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBbGFuIHlhcMSxbGFuZMSxcm1hc8SxbmRhbiBzZcOnZW5la2xlcmkgKG9wdGlvbnMpIGfDvHZlbmxpIMWfZWtpbGRlIMOnZWtlci5cclxuICAgICAqL1xyXG4gICAgcmVhZG9ubHkgb3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLmZpZWxkLmNvbmZpZyBhcyBTZWxlY3RGaWVsZENvbmZpZzxhbnk+O1xyXG4gICAgICAgIHJldHVybiBjb25maWcub3B0aW9ucyB8fCBbXTtcclxuICAgIH0pO1xyXG59Il19