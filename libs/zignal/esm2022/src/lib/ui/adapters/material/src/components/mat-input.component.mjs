import { Component } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/form-field";
import * as i2 from "@angular/material/input";
export class ZgMatInputComponent extends BaseMatField {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatInputComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatInputComponent, isStandalone: true, selector: "zg-mat-input", usesInheritance: true, ngImport: i0, template: `
    <mat-form-field 
      [appearance]="matConfig.appearance || 'fill'"
      [color]="matConfig.color || 'primary'"
      style="width: 100%">
      
      <mat-label>{{ field.label }}</mat-label>
      
      <input matInput
        [type]="field.type === 'password' ? 'password' : 'text'"
        [value]="state.value()"
        (input)="state.value.set($any($event.target).value)"
        (blur)="state.touched.set(true)">

      @if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatInputModule }, { kind: "directive", type: i2.MatInput, selector: "input[matInput], textarea[matInput], select[matNativeControl],      input[matNativeControl], textarea[matNativeControl]", inputs: ["disabled", "id", "placeholder", "name", "required", "type", "errorStateMatcher", "aria-describedby", "value", "readonly"], exportAs: ["matInput"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatInputComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-input',
                    standalone: true,
                    imports: [MatFormFieldModule, MatInputModule],
                    template: `
    <mat-form-field 
      [appearance]="matConfig.appearance || 'fill'"
      [color]="matConfig.color || 'primary'"
      style="width: 100%">
      
      <mat-label>{{ field.label }}</mat-label>
      
      <input matInput
        [type]="field.type === 'password' ? 'password' : 'text'"
        [value]="state.value()"
        (input)="state.value.set($any($event.target).value)"
        (blur)="state.touched.set(true)">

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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWlucHV0LmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LWlucHV0LmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzFDLE9BQU8sRUFBRSxrQkFBa0IsRUFBRSxNQUFNLDhCQUE4QixDQUFDO0FBQ2xFLE9BQU8sRUFBRSxjQUFjLEVBQUUsTUFBTSx5QkFBeUIsQ0FBQztBQUN6RCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0sbUJBQW1CLENBQUM7Ozs7QUE4QmpELE1BQU0sT0FBTyxtQkFBb0IsU0FBUSxZQUE2Qjt3R0FBekQsbUJBQW1COzRGQUFuQixtQkFBbUIsK0ZBeEJsQjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNCWCwyREF2Qlcsa0JBQWtCLCtkQUFFLGNBQWM7OzRGQXlCbkMsbUJBQW1CO2tCQTVCL0IsU0FBUzttQkFBQztvQkFDUCxRQUFRLEVBQUUsY0FBYztvQkFDeEIsVUFBVSxFQUFFLElBQUk7b0JBQ2hCLE9BQU8sRUFBRSxDQUFDLGtCQUFrQixFQUFFLGNBQWMsQ0FBQztvQkFDN0MsUUFBUSxFQUFFOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBc0JYO2lCQUNGIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgQ29tcG9uZW50IH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQgeyBNYXRGb3JtRmllbGRNb2R1bGUgfSBmcm9tICdAYW5ndWxhci9tYXRlcmlhbC9mb3JtLWZpZWxkJztcbmltcG9ydCB7IE1hdElucHV0TW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvaW5wdXQnO1xuaW1wb3J0IHsgQmFzZU1hdEZpZWxkIH0gZnJvbSAnLi4vYmFzZS1tYXQtZmllbGQnO1xuXG5AQ29tcG9uZW50KHtcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC1pbnB1dCcsXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcbiAgICBpbXBvcnRzOiBbTWF0Rm9ybUZpZWxkTW9kdWxlLCBNYXRJbnB1dE1vZHVsZV0sXG4gICAgdGVtcGxhdGU6IGBcbiAgICA8bWF0LWZvcm0tZmllbGQgXG4gICAgICBbYXBwZWFyYW5jZV09XCJtYXRDb25maWcuYXBwZWFyYW5jZSB8fCAnZmlsbCdcIlxuICAgICAgW2NvbG9yXT1cIm1hdENvbmZpZy5jb2xvciB8fCAncHJpbWFyeSdcIlxuICAgICAgc3R5bGU9XCJ3aWR0aDogMTAwJVwiPlxuICAgICAgXG4gICAgICA8bWF0LWxhYmVsPnt7IGZpZWxkLmxhYmVsIH19PC9tYXQtbGFiZWw+XG4gICAgICBcbiAgICAgIDxpbnB1dCBtYXRJbnB1dFxuICAgICAgICBbdHlwZV09XCJmaWVsZC50eXBlID09PSAncGFzc3dvcmQnID8gJ3Bhc3N3b3JkJyA6ICd0ZXh0J1wiXG4gICAgICAgIFt2YWx1ZV09XCJzdGF0ZS52YWx1ZSgpXCJcbiAgICAgICAgKGlucHV0KT1cInN0YXRlLnZhbHVlLnNldCgkYW55KCRldmVudC50YXJnZXQpLnZhbHVlKVwiXG4gICAgICAgIChibHVyKT1cInN0YXRlLnRvdWNoZWQuc2V0KHRydWUpXCI+XG5cbiAgICAgIEBpZiAoZmllbGQuY29uZmlnLmhpbnQpIHtcbiAgICAgICAgPG1hdC1oaW50Pnt7IGZpZWxkLmNvbmZpZy5oaW50IH19PC9tYXQtaGludD5cbiAgICAgIH1cblxuICAgICAgQGlmIChlcnJvcigpKSB7XG4gICAgICAgIDxtYXQtZXJyb3I+e3sgZXJyb3IoKSB9fTwvbWF0LWVycm9yPlxuICAgICAgfVxuICAgIDwvbWF0LWZvcm0tZmllbGQ+XG4gIGBcbn0pXG5leHBvcnQgY2xhc3MgWmdNYXRJbnB1dENvbXBvbmVudCBleHRlbmRzIEJhc2VNYXRGaWVsZDxzdHJpbmcgfCBudW1iZXI+IHt9Il19