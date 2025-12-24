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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatCheckboxModule }, { kind: "component", type: i1.MatCheckbox, selector: "mat-checkbox", inputs: ["aria-label", "aria-labelledby", "aria-describedby", "aria-expanded", "aria-controls", "aria-owns", "id", "required", "labelPosition", "name", "value", "disableRipple", "tabIndex", "color", "disabledInteractive", "checked", "disabled", "indeterminate"], outputs: ["change", "indeterminateChange"], exportAs: ["matCheckbox"] }] });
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWNoZWNrYm94LmNvbXBvbmVudC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9saWIvdWkvYWRhcHRlcnMvbWF0ZXJpYWwvc3JjL2NvbXBvbmVudHMvbWF0LWNoZWNrYm94LmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sZUFBZSxDQUFDO0FBQzFDLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxpQkFBaUIsQ0FBQztBQUMvQyxPQUFPLEVBQUUsaUJBQWlCLEVBQUUsTUFBTSw0QkFBNEIsQ0FBQztBQUMvRCxPQUFPLEVBQUUsWUFBWSxFQUFFLE1BQU0sbUJBQW1CLENBQUM7OztBQThCakQsTUFBTSxPQUFPLHNCQUF1QixTQUFRLFlBQXFCO3dHQUFwRCxzQkFBc0I7NEZBQXRCLHNCQUFzQixrR0F4QnJCOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBc0JYLDJEQXZCVyxZQUFZLDhCQUFFLGlCQUFpQjs7NEZBeUJoQyxzQkFBc0I7a0JBNUJsQyxTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxpQkFBaUI7b0JBQzNCLFVBQVUsRUFBRSxJQUFJO29CQUNoQixPQUFPLEVBQUUsQ0FBQyxZQUFZLEVBQUUsaUJBQWlCLENBQUM7b0JBQzFDLFFBQVEsRUFBRTs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNCWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQgeyBDb21tb25Nb2R1bGUgfSBmcm9tICdAYW5ndWxhci9jb21tb24nO1xyXG5pbXBvcnQgeyBNYXRDaGVja2JveE1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2NoZWNrYm94JztcclxuaW1wb3J0IHsgQmFzZU1hdEZpZWxkIH0gZnJvbSAnLi4vYmFzZS1tYXQtZmllbGQnO1xyXG5cclxuQENvbXBvbmVudCh7XHJcbiAgICBzZWxlY3RvcjogJ3pnLW1hdC1jaGVja2JveCcsXHJcbiAgICBzdGFuZGFsb25lOiB0cnVlLFxyXG4gICAgaW1wb3J0czogW0NvbW1vbk1vZHVsZSwgTWF0Q2hlY2tib3hNb2R1bGVdLFxyXG4gICAgdGVtcGxhdGU6IGBcclxuICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtY2hlY2tib3gtY29udGFpbmVyXCIgc3R5bGU9XCJtYXJnaW4tYm90dG9tOiAxcmVtO1wiPlxyXG4gICAgICA8bWF0LWNoZWNrYm94XHJcbiAgICAgICAgW2NvbG9yXT1cIm1hdENvbmZpZy5jb2xvciB8fCAncHJpbWFyeSdcIlxyXG4gICAgICAgIFtjaGVja2VkXT1cInN0YXRlLnZhbHVlKClcIlxyXG4gICAgICAgIChjaGFuZ2UpPVwic3RhdGUudmFsdWUuc2V0KCRldmVudC5jaGVja2VkKVwiXHJcbiAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIj5cclxuICAgICAgICB7eyBmaWVsZC5sYWJlbCB9fVxyXG4gICAgICA8L21hdC1jaGVja2JveD5cclxuXHJcbiAgICAgICAgQGlmIChmaWVsZC5jb25maWcuaGludCkge1xyXG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiemctbWF0LWhpbnRcIiBzdHlsZT1cImZvbnQtc2l6ZTogMTJweDsgY29sb3I6IHJnYmEoMCwwLDAsLjYpOyBtYXJnaW4tbGVmdDogMjhweDtcIj5cclxuICAgICAgICAgICAgICAgIHt7IGZpZWxkLmNvbmZpZy5oaW50IH19XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgQGlmIChlcnJvcigpKSB7XHJcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtZXJyb3JcIiBzdHlsZT1cImZvbnQtc2l6ZTogMTJweDsgY29sb3I6ICNmNDQzMzY7IG1hcmdpbi1sZWZ0OiAyOHB4OyBtYXJnaW4tdG9wOiA0cHg7XCI+XHJcbiAgICAgICAgICAgICAgICB7eyBlcnJvcigpIH19XHJcbiAgICAgICAgICAgIDwvZGl2PlxyXG4gICAgICAgIH1cclxuICAgIDwvZGl2PlxyXG4gIGBcclxufSlcclxuZXhwb3J0IGNsYXNzIFpnTWF0Q2hlY2tib3hDb21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8Ym9vbGVhbj4ge30iXX0=