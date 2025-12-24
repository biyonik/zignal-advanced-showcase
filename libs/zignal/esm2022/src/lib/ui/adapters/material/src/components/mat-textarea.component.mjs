import { Component, computed } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/form-field";
import * as i2 from "@angular/material/input";
export class ZgMatTextareaComponent extends BaseMatField {
    textareaConfig = computed(() => {
        return this.field.config;
    });
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatTextareaComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatTextareaComponent, isStandalone: true, selector: "zg-mat-textarea", usesInheritance: true, ngImport: i0, template: `
    <mat-form-field 
      [appearance]="matConfig.appearance || 'fill'"
      [color]="matConfig.color || 'primary'"
      style="width: 100%">
      
      <mat-label>{{ field.label }}</mat-label>
      
      <textarea matInput
        [value]="state.value() ?? ''"
        [placeholder]="field.config.placeholder || ''"
        [rows]="textareaConfig()?.rows ?? 3"
        [disabled]="context().disabled ?? false"
        [readonly]="field.config.readonly ?? false"
        (input)="onChange($any($event.target).value)"
        (blur)="onBlur()">
      </textarea>

      @if (textareaConfig()?.maxLength) {
        <mat-hint align="end">
          {{ (state.value()?.length ?? 0) }} / {{ textareaConfig()?.maxLength }}
        </mat-hint>
      } @else if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatInputModule }, { kind: "directive", type: i2.MatInput, selector: "input[matInput], textarea[matInput], select[matNativeControl],      input[matNativeControl], textarea[matNativeControl]", inputs: ["disabled", "id", "placeholder", "name", "required", "type", "errorStateMatcher", "aria-describedby", "value", "readonly", "disabledInteractive"], exportAs: ["matInput"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatTextareaComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-textarea',
                    standalone: true,
                    imports: [MatFormFieldModule, MatInputModule],
                    template: `
    <mat-form-field 
      [appearance]="matConfig.appearance || 'fill'"
      [color]="matConfig.color || 'primary'"
      style="width: 100%">
      
      <mat-label>{{ field.label }}</mat-label>
      
      <textarea matInput
        [value]="state.value() ?? ''"
        [placeholder]="field.config.placeholder || ''"
        [rows]="textareaConfig()?.rows ?? 3"
        [disabled]="context().disabled ?? false"
        [readonly]="field.config.readonly ?? false"
        (input)="onChange($any($event.target).value)"
        (blur)="onBlur()">
      </textarea>

      @if (textareaConfig()?.maxLength) {
        <mat-hint align="end">
          {{ (state.value()?.length ?? 0) }} / {{ textareaConfig()?.maxLength }}
        </mat-hint>
      } @else if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LXRleHRhcmVhLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LXRleHRhcmVhLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLFFBQVEsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUNwRCxPQUFPLEVBQUUsa0JBQWtCLEVBQUUsTUFBTSw4QkFBOEIsQ0FBQztBQUNsRSxPQUFPLEVBQUUsY0FBYyxFQUFFLE1BQU0seUJBQXlCLENBQUM7QUFDekQsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDOzs7O0FBdUNqRCxNQUFNLE9BQU8sc0JBQXVCLFNBQVEsWUFBb0I7SUFDbkQsY0FBYyxHQUFHLFFBQVEsQ0FBQyxHQUErQixFQUFFO1FBQ2hFLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxNQUE2QixDQUFDO0lBQ3BELENBQUMsQ0FBQyxDQUFDO3dHQUhNLHNCQUFzQjs0RkFBdEIsc0JBQXNCLGtHQWhDckI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThCWCwyREEvQlcsa0JBQWtCLCtkQUFFLGNBQWM7OzRGQWlDbkMsc0JBQXNCO2tCQXBDbEMsU0FBUzttQkFBQztvQkFDUCxRQUFRLEVBQUUsaUJBQWlCO29CQUMzQixVQUFVLEVBQUUsSUFBSTtvQkFDaEIsT0FBTyxFQUFFLENBQUMsa0JBQWtCLEVBQUUsY0FBYyxDQUFDO29CQUM3QyxRQUFRLEVBQUU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThCWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCwgY29tcHV0ZWQgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgTWF0Rm9ybUZpZWxkTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvZm9ybS1maWVsZCc7XHJcbmltcG9ydCB7IE1hdElucHV0TW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvaW5wdXQnO1xyXG5pbXBvcnQgeyBCYXNlTWF0RmllbGQgfSBmcm9tICcuLi9iYXNlLW1hdC1maWVsZCc7XHJcbmltcG9ydCB7IFRleHRhcmVhRmllbGRDb25maWcgfSBmcm9tICdAYml5b25pay96aWduYWwnO1xyXG5cclxuQENvbXBvbmVudCh7XHJcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC10ZXh0YXJlYScsXHJcbiAgICBzdGFuZGFsb25lOiB0cnVlLFxyXG4gICAgaW1wb3J0czogW01hdEZvcm1GaWVsZE1vZHVsZSwgTWF0SW5wdXRNb2R1bGVdLFxyXG4gICAgdGVtcGxhdGU6IGBcclxuICAgIDxtYXQtZm9ybS1maWVsZCBcclxuICAgICAgW2FwcGVhcmFuY2VdPVwibWF0Q29uZmlnLmFwcGVhcmFuY2UgfHwgJ2ZpbGwnXCJcclxuICAgICAgW2NvbG9yXT1cIm1hdENvbmZpZy5jb2xvciB8fCAncHJpbWFyeSdcIlxyXG4gICAgICBzdHlsZT1cIndpZHRoOiAxMDAlXCI+XHJcbiAgICAgIFxyXG4gICAgICA8bWF0LWxhYmVsPnt7IGZpZWxkLmxhYmVsIH19PC9tYXQtbGFiZWw+XHJcbiAgICAgIFxyXG4gICAgICA8dGV4dGFyZWEgbWF0SW5wdXRcclxuICAgICAgICBbdmFsdWVdPVwic3RhdGUudmFsdWUoKSA/PyAnJ1wiXHJcbiAgICAgICAgW3BsYWNlaG9sZGVyXT1cImZpZWxkLmNvbmZpZy5wbGFjZWhvbGRlciB8fCAnJ1wiXHJcbiAgICAgICAgW3Jvd3NdPVwidGV4dGFyZWFDb25maWcoKT8ucm93cyA/PyAzXCJcclxuICAgICAgICBbZGlzYWJsZWRdPVwiY29udGV4dCgpLmRpc2FibGVkID8/IGZhbHNlXCJcclxuICAgICAgICBbcmVhZG9ubHldPVwiZmllbGQuY29uZmlnLnJlYWRvbmx5ID8/IGZhbHNlXCJcclxuICAgICAgICAoaW5wdXQpPVwib25DaGFuZ2UoJGFueSgkZXZlbnQudGFyZ2V0KS52YWx1ZSlcIlxyXG4gICAgICAgIChibHVyKT1cIm9uQmx1cigpXCI+XHJcbiAgICAgIDwvdGV4dGFyZWE+XHJcblxyXG4gICAgICBAaWYgKHRleHRhcmVhQ29uZmlnKCk/Lm1heExlbmd0aCkge1xyXG4gICAgICAgIDxtYXQtaGludCBhbGlnbj1cImVuZFwiPlxyXG4gICAgICAgICAge3sgKHN0YXRlLnZhbHVlKCk/Lmxlbmd0aCA/PyAwKSB9fSAvIHt7IHRleHRhcmVhQ29uZmlnKCk/Lm1heExlbmd0aCB9fVxyXG4gICAgICAgIDwvbWF0LWhpbnQ+XHJcbiAgICAgIH0gQGVsc2UgaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XHJcbiAgICAgICAgPG1hdC1oaW50Pnt7IGZpZWxkLmNvbmZpZy5oaW50IH19PC9tYXQtaGludD5cclxuICAgICAgfVxyXG5cclxuICAgICAgQGlmIChlcnJvcigpKSB7XHJcbiAgICAgICAgPG1hdC1lcnJvcj57eyBlcnJvcigpIH19PC9tYXQtZXJyb3I+XHJcbiAgICAgIH1cclxuICAgIDwvbWF0LWZvcm0tZmllbGQ+XHJcbiAgYFxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdNYXRUZXh0YXJlYUNvbXBvbmVudCBleHRlbmRzIEJhc2VNYXRGaWVsZDxzdHJpbmc+IHtcclxuICAgIHJlYWRvbmx5IHRleHRhcmVhQ29uZmlnID0gY29tcHV0ZWQoKCk6IFRleHRhcmVhRmllbGRDb25maWcgfCBudWxsID0+IHtcclxuICAgICAgICByZXR1cm4gdGhpcy5maWVsZC5jb25maWcgYXMgVGV4dGFyZWFGaWVsZENvbmZpZztcclxuICAgIH0pO1xyXG59XHJcbiJdfQ==