import { Component, computed } from '@angular/core';
import { MatRadioModule } from '@angular/material/radio';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/radio";
export class ZgMatRadioComponent extends BaseMatField {
    options = computed(() => {
        const config = this.field.config;
        return config.options || [];
    });
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatRadioComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatRadioComponent, isStandalone: true, selector: "zg-mat-radio", usesInheritance: true, ngImport: i0, template: `
    <div class="zg-mat-radio-container">
      <label class="zg-mat-radio-label">{{ field.label }}</label>
      
      <mat-radio-group
        [value]="state.value()"
        [disabled]="context().disabled ?? false"
        (change)="onChange($event.value)">
        
        @for (option of options(); track option.value) {
          <mat-radio-button 
            [value]="option.value"
            [disabled]="option.disabled"
            [color]="matConfig.color || 'primary'">
            {{ option.label }}
          </mat-radio-button>
        }
      </mat-radio-group>

      @if (field.config.hint) {
        <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-top: 4px;">
          {{ field.config.hint }}
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 4px;">
          {{ error() }}
        </div>
      }
    </div>
  `, isInline: true, styles: [".zg-mat-radio-container{margin-bottom:1rem}.zg-mat-radio-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}mat-radio-group{display:flex;flex-direction:column;gap:8px}\n"], dependencies: [{ kind: "ngmodule", type: MatRadioModule }, { kind: "directive", type: i1.MatRadioGroup, selector: "mat-radio-group", inputs: ["color", "name", "labelPosition", "value", "selected", "disabled", "required", "disabledInteractive"], outputs: ["change"], exportAs: ["matRadioGroup"] }, { kind: "component", type: i1.MatRadioButton, selector: "mat-radio-button", inputs: ["id", "name", "aria-label", "aria-labelledby", "aria-describedby", "disableRipple", "tabIndex", "checked", "value", "labelPosition", "disabled", "required", "color", "disabledInteractive"], outputs: ["change"], exportAs: ["matRadioButton"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatRadioComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-mat-radio', standalone: true, imports: [MatRadioModule], template: `
    <div class="zg-mat-radio-container">
      <label class="zg-mat-radio-label">{{ field.label }}</label>
      
      <mat-radio-group
        [value]="state.value()"
        [disabled]="context().disabled ?? false"
        (change)="onChange($event.value)">
        
        @for (option of options(); track option.value) {
          <mat-radio-button 
            [value]="option.value"
            [disabled]="option.disabled"
            [color]="matConfig.color || 'primary'">
            {{ option.label }}
          </mat-radio-button>
        }
      </mat-radio-group>

      @if (field.config.hint) {
        <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-top: 4px;">
          {{ field.config.hint }}
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 4px;">
          {{ error() }}
        </div>
      }
    </div>
  `, styles: [".zg-mat-radio-container{margin-bottom:1rem}.zg-mat-radio-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}mat-radio-group{display:flex;flex-direction:column;gap:8px}\n"] }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LXJhZGlvLmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LXJhZGlvLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLFFBQVEsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUNwRCxPQUFPLEVBQUUsY0FBYyxFQUFFLE1BQU0seUJBQXlCLENBQUM7QUFDekQsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDOzs7QUF3RGpELE1BQU0sT0FBTyxtQkFBb0IsU0FBUSxZQUFxQjtJQUNqRCxPQUFPLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtRQUM3QixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLE1BQW9DLENBQUM7UUFDL0QsT0FBTyxNQUFNLENBQUMsT0FBTyxJQUFJLEVBQUUsQ0FBQztJQUNoQyxDQUFDLENBQUMsQ0FBQzt3R0FKTSxtQkFBbUI7NEZBQW5CLG1CQUFtQiwrRkFqRGxCOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBK0JYLGdRQWhDVyxjQUFjOzs0RkFrRGYsbUJBQW1CO2tCQXJEL0IsU0FBUzsrQkFDSSxjQUFjLGNBQ1osSUFBSSxXQUNQLENBQUMsY0FBYyxDQUFDLFlBQ2Y7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0ErQlgiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBDb21wb25lbnQsIGNvbXB1dGVkIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7IE1hdFJhZGlvTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvcmFkaW8nO1xyXG5pbXBvcnQgeyBCYXNlTWF0RmllbGQgfSBmcm9tICcuLi9iYXNlLW1hdC1maWVsZCc7XHJcbmltcG9ydCB7IFNlbGVjdEZpZWxkQ29uZmlnIH0gZnJvbSAnQGJpeW9uaWsvemlnbmFsJztcclxuXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1tYXQtcmFkaW8nLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIGltcG9ydHM6IFtNYXRSYWRpb01vZHVsZV0sXHJcbiAgICB0ZW1wbGF0ZTogYFxyXG4gICAgPGRpdiBjbGFzcz1cInpnLW1hdC1yYWRpby1jb250YWluZXJcIj5cclxuICAgICAgPGxhYmVsIGNsYXNzPVwiemctbWF0LXJhZGlvLWxhYmVsXCI+e3sgZmllbGQubGFiZWwgfX08L2xhYmVsPlxyXG4gICAgICBcclxuICAgICAgPG1hdC1yYWRpby1ncm91cFxyXG4gICAgICAgIFt2YWx1ZV09XCJzdGF0ZS52YWx1ZSgpXCJcclxuICAgICAgICBbZGlzYWJsZWRdPVwiY29udGV4dCgpLmRpc2FibGVkID8/IGZhbHNlXCJcclxuICAgICAgICAoY2hhbmdlKT1cIm9uQ2hhbmdlKCRldmVudC52YWx1ZSlcIj5cclxuICAgICAgICBcclxuICAgICAgICBAZm9yIChvcHRpb24gb2Ygb3B0aW9ucygpOyB0cmFjayBvcHRpb24udmFsdWUpIHtcclxuICAgICAgICAgIDxtYXQtcmFkaW8tYnV0dG9uIFxyXG4gICAgICAgICAgICBbdmFsdWVdPVwib3B0aW9uLnZhbHVlXCJcclxuICAgICAgICAgICAgW2Rpc2FibGVkXT1cIm9wdGlvbi5kaXNhYmxlZFwiXHJcbiAgICAgICAgICAgIFtjb2xvcl09XCJtYXRDb25maWcuY29sb3IgfHwgJ3ByaW1hcnknXCI+XHJcbiAgICAgICAgICAgIHt7IG9wdGlvbi5sYWJlbCB9fVxyXG4gICAgICAgICAgPC9tYXQtcmFkaW8tYnV0dG9uPlxyXG4gICAgICAgIH1cclxuICAgICAgPC9tYXQtcmFkaW8tZ3JvdXA+XHJcblxyXG4gICAgICBAaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XHJcbiAgICAgICAgPGRpdiBjbGFzcz1cInpnLW1hdC1oaW50XCIgc3R5bGU9XCJmb250LXNpemU6IDEycHg7IGNvbG9yOiByZ2JhKDAsMCwwLC42KTsgbWFyZ2luLXRvcDogNHB4O1wiPlxyXG4gICAgICAgICAge3sgZmllbGQuY29uZmlnLmhpbnQgfX1cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgfVxyXG5cclxuICAgICAgQGlmIChlcnJvcigpKSB7XHJcbiAgICAgICAgPGRpdiBjbGFzcz1cInpnLW1hdC1lcnJvclwiIHN0eWxlPVwiZm9udC1zaXplOiAxMnB4OyBjb2xvcjogI2Y0NDMzNjsgbWFyZ2luLXRvcDogNHB4O1wiPlxyXG4gICAgICAgICAge3sgZXJyb3IoKSB9fVxyXG4gICAgICAgIDwvZGl2PlxyXG4gICAgICB9XHJcbiAgICA8L2Rpdj5cclxuICBgLFxyXG4gICAgc3R5bGVzOiBbYFxyXG4gICAgLnpnLW1hdC1yYWRpby1jb250YWluZXIge1xyXG4gICAgICBtYXJnaW4tYm90dG9tOiAxcmVtO1xyXG4gICAgfVxyXG4gICAgLnpnLW1hdC1yYWRpby1sYWJlbCB7XHJcbiAgICAgIGRpc3BsYXk6IGJsb2NrO1xyXG4gICAgICBmb250LXNpemU6IDEycHg7XHJcbiAgICAgIGNvbG9yOiByZ2JhKDAsMCwwLC42KTtcclxuICAgICAgbWFyZ2luLWJvdHRvbTogOHB4O1xyXG4gICAgfVxyXG4gICAgbWF0LXJhZGlvLWdyb3VwIHtcclxuICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICAgICAgZ2FwOiA4cHg7XHJcbiAgICB9XHJcbiAgYF1cclxufSlcclxuZXhwb3J0IGNsYXNzIFpnTWF0UmFkaW9Db21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8dW5rbm93bj4ge1xyXG4gICAgcmVhZG9ubHkgb3B0aW9ucyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICBjb25zdCBjb25maWcgPSB0aGlzLmZpZWxkLmNvbmZpZyBhcyBTZWxlY3RGaWVsZENvbmZpZzx1bmtub3duPjtcclxuICAgICAgICByZXR1cm4gY29uZmlnLm9wdGlvbnMgfHwgW107XHJcbiAgICB9KTtcclxufVxyXG4iXX0=