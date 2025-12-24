import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/checkbox";
export class ZgMatCheckboxComponent extends BaseMatField {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatCheckboxComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatCheckboxComponent, isStandalone: true, selector: "zg-mat-checkbox", usesInheritance: true, ngImport: i0, template: `
    <div class="zg-mat-checkbox-container" style="margin-bottom: 1rem;">
      <mat-checkbox
        [color]="matConfig.color || 'primary'"
        [checked]="state.value()"
        (change)="state.value.set($event.checked)"
        (blur)="onBlur()">
        {{ field.label }}
      </mat-checkbox>

        @if (field.config.hint) {
            <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-left: 28px;">
                {{ field.config.hint }}
            </div>
        }

        @if (error()) {
            <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-left: 28px; margin-top: 4px;">
                {{ error() }}
            </div>
        }
    </div>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatCheckboxModule }, { kind: "component", type: i1.MatCheckbox, selector: "mat-checkbox", inputs: ["aria-label", "aria-labelledby", "aria-describedby", "id", "required", "labelPosition", "name", "value", "disableRipple", "tabIndex", "color", "checked", "disabled", "indeterminate"], outputs: ["change", "indeterminateChange"], exportAs: ["matCheckbox"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatCheckboxComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-checkbox',
                    standalone: true,
                    imports: [CommonModule, MatCheckboxModule],
                    template: `
    <div class="zg-mat-checkbox-container" style="margin-bottom: 1rem;">
      <mat-checkbox
        [color]="matConfig.color || 'primary'"
        [checked]="state.value()"
        (change)="state.value.set($event.checked)"
        (blur)="onBlur()">
        {{ field.label }}
      </mat-checkbox>

        @if (field.config.hint) {
            <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-left: 28px;">
                {{ field.config.hint }}
            </div>
        }

        @if (error()) {
            <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-left: 28px; margin-top: 4px;">
                {{ error() }}
            </div>
        }
    </div>
  `
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWNoZWNrYm94LmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LWNoZWNrYm94LmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzFDLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxpQkFBaUIsQ0FBQztBQUMvQyxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsTUFBTSw0QkFBNEIsQ0FBQztBQUMvRCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0sbUJBQW1CLENBQUM7OztBQThCakQsTUFBTSxPQUFPLHNCQUF1QixTQUFRLFlBQXFCO3dHQUFwRCxzQkFBc0I7NEZBQXRCLHNCQUFzQixrR0F4QnJCOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBc0JYLDJEQXZCVyxZQUFZLDhCQUFFLGlCQUFpQjs7NEZBeUJoQyxzQkFBc0I7a0JBNUJsQyxTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxpQkFBaUI7b0JBQzNCLFVBQVUsRUFBRSxJQUFJO29CQUNoQixPQUFPLEVBQUUsQ0FBQyxZQUFZLEVBQUUsaUJBQWlCLENBQUM7b0JBQzFDLFFBQVEsRUFBRTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNCWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHsgQ29tbW9uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvY29tbW9uJztcbmltcG9ydCB7IE1hdENoZWNrYm94TW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvY2hlY2tib3gnO1xuaW1wb3J0IHsgQmFzZU1hdEZpZWxkIH0gZnJvbSAnLi4vYmFzZS1tYXQtZmllbGQnO1xuXG5AQ29tcG9uZW50KHtcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC1jaGVja2JveCcsXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcbiAgICBpbXBvcnRzOiBbQ29tbW9uTW9kdWxlLCBNYXRDaGVja2JveE1vZHVsZV0sXG4gICAgdGVtcGxhdGU6IGBcbiAgICA8ZGl2IGNsYXNzPVwiemctbWF0LWNoZWNrYm94LWNvbnRhaW5lclwiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTogMXJlbTtcIj5cbiAgICAgIDxtYXQtY2hlY2tib3hcbiAgICAgICAgW2NvbG9yXT1cIm1hdENvbmZpZy5jb2xvciB8fCAncHJpbWFyeSdcIlxuICAgICAgICBbY2hlY2tlZF09XCJzdGF0ZS52YWx1ZSgpXCJcbiAgICAgICAgKGNoYW5nZSk9XCJzdGF0ZS52YWx1ZS5zZXQoJGV2ZW50LmNoZWNrZWQpXCJcbiAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIj5cbiAgICAgICAge3sgZmllbGQubGFiZWwgfX1cbiAgICAgIDwvbWF0LWNoZWNrYm94PlxuXG4gICAgICAgIEBpZiAoZmllbGQuY29uZmlnLmhpbnQpIHtcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtaGludFwiIHN0eWxlPVwiZm9udC1zaXplOiAxMnB4OyBjb2xvcjogcmdiYSgwLDAsMCwuNik7IG1hcmdpbi1sZWZ0OiAyOHB4O1wiPlxuICAgICAgICAgICAgICAgIHt7IGZpZWxkLmNvbmZpZy5oaW50IH19XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgfVxuXG4gICAgICAgIEBpZiAoZXJyb3IoKSkge1xuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInpnLW1hdC1lcnJvclwiIHN0eWxlPVwiZm9udC1zaXplOiAxMnB4OyBjb2xvcjogI2Y0NDMzNjsgbWFyZ2luLWxlZnQ6IDI4cHg7IG1hcmdpbi10b3A6IDRweDtcIj5cbiAgICAgICAgICAgICAgICB7eyBlcnJvcigpIH19XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgfVxuICAgIDwvZGl2PlxuICBgXG59KVxuZXhwb3J0IGNsYXNzIFpnTWF0Q2hlY2tib3hDb21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8Ym9vbGVhbj4ge30iXX0=