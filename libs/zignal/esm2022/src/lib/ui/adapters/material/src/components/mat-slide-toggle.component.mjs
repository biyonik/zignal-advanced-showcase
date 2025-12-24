import { Component } from '@angular/core';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/slide-toggle";
export class ZgMatSlideToggleComponent extends BaseMatField {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatSlideToggleComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatSlideToggleComponent, isStandalone: true, selector: "zg-mat-slide-toggle", usesInheritance: true, ngImport: i0, template: `
    <div class="zg-mat-slide-toggle-container" style="margin-bottom: 1rem;">
      <mat-slide-toggle
        [color]="matConfig.color || 'primary'"
        [checked]="!!state.value()"
        [disabled]="context().disabled ?? false"
        (change)="onChange($event.checked)"
        (blur)="onBlur()">
        {{ field.label }}
      </mat-slide-toggle>

      @if (field.config.hint) {
        <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-left: 48px; margin-top: 4px;">
          {{ field.config.hint }}
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-left: 48px; margin-top: 4px;">
          {{ error() }}
        </div>
      }
    </div>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: MatSlideToggleModule }, { kind: "component", type: i1.MatSlideToggle, selector: "mat-slide-toggle", inputs: ["name", "id", "labelPosition", "aria-label", "aria-labelledby", "aria-describedby", "required", "color", "disabled", "disableRipple", "tabIndex", "checked", "hideIcon", "disabledInteractive"], outputs: ["change", "toggleChange"], exportAs: ["matSlideToggle"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatSlideToggleComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-slide-toggle',
                    standalone: true,
                    imports: [MatSlideToggleModule],
                    template: `
    <div class="zg-mat-slide-toggle-container" style="margin-bottom: 1rem;">
      <mat-slide-toggle
        [color]="matConfig.color || 'primary'"
        [checked]="!!state.value()"
        [disabled]="context().disabled ?? false"
        (change)="onChange($event.checked)"
        (blur)="onBlur()">
        {{ field.label }}
      </mat-slide-toggle>

      @if (field.config.hint) {
        <div class="zg-mat-hint" style="font-size: 12px; color: rgba(0,0,0,.6); margin-left: 48px; margin-top: 4px;">
          {{ field.config.hint }}
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-left: 48px; margin-top: 4px;">
          {{ error() }}
        </div>
      }
    </div>
  `
                }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LXNsaWRlLXRvZ2dsZS5jb21wb25lbnQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi8uLi9zcmMvbGliL3VpL2FkYXB0ZXJzL21hdGVyaWFsL3NyYy9jb21wb25lbnRzL21hdC1zbGlkZS10b2dnbGUuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxlQUFlLENBQUM7QUFDMUMsT0FBTyxFQUFFLG9CQUFvQixFQUFFLE1BQU0sZ0NBQWdDLENBQUM7QUFDdEUsT0FBTyxFQUFFLFlBQVksRUFBRSxNQUFNLG1CQUFtQixDQUFDOzs7QUErQmpELE1BQU0sT0FBTyx5QkFBMEIsU0FBUSxZQUFxQjt3R0FBdkQseUJBQXlCOzRGQUF6Qix5QkFBeUIsc0dBekJ4Qjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F1QlgsMkRBeEJXLG9CQUFvQjs7NEZBMEJyQix5QkFBeUI7a0JBN0JyQyxTQUFTO21CQUFDO29CQUNQLFFBQVEsRUFBRSxxQkFBcUI7b0JBQy9CLFVBQVUsRUFBRSxJQUFJO29CQUNoQixPQUFPLEVBQUUsQ0FBQyxvQkFBb0IsQ0FBQztvQkFDL0IsUUFBUSxFQUFFOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXVCWDtpQkFDRiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IENvbXBvbmVudCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQgeyBNYXRTbGlkZVRvZ2dsZU1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL3NsaWRlLXRvZ2dsZSc7XHJcbmltcG9ydCB7IEJhc2VNYXRGaWVsZCB9IGZyb20gJy4uL2Jhc2UtbWF0LWZpZWxkJztcclxuXHJcbkBDb21wb25lbnQoe1xyXG4gICAgc2VsZWN0b3I6ICd6Zy1tYXQtc2xpZGUtdG9nZ2xlJyxcclxuICAgIHN0YW5kYWxvbmU6IHRydWUsXHJcbiAgICBpbXBvcnRzOiBbTWF0U2xpZGVUb2dnbGVNb2R1bGVdLFxyXG4gICAgdGVtcGxhdGU6IGBcclxuICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtc2xpZGUtdG9nZ2xlLWNvbnRhaW5lclwiIHN0eWxlPVwibWFyZ2luLWJvdHRvbTogMXJlbTtcIj5cclxuICAgICAgPG1hdC1zbGlkZS10b2dnbGVcclxuICAgICAgICBbY29sb3JdPVwibWF0Q29uZmlnLmNvbG9yIHx8ICdwcmltYXJ5J1wiXHJcbiAgICAgICAgW2NoZWNrZWRdPVwiISFzdGF0ZS52YWx1ZSgpXCJcclxuICAgICAgICBbZGlzYWJsZWRdPVwiY29udGV4dCgpLmRpc2FibGVkID8/IGZhbHNlXCJcclxuICAgICAgICAoY2hhbmdlKT1cIm9uQ2hhbmdlKCRldmVudC5jaGVja2VkKVwiXHJcbiAgICAgICAgKGJsdXIpPVwib25CbHVyKClcIj5cclxuICAgICAgICB7eyBmaWVsZC5sYWJlbCB9fVxyXG4gICAgICA8L21hdC1zbGlkZS10b2dnbGU+XHJcblxyXG4gICAgICBAaWYgKGZpZWxkLmNvbmZpZy5oaW50KSB7XHJcbiAgICAgICAgPGRpdiBjbGFzcz1cInpnLW1hdC1oaW50XCIgc3R5bGU9XCJmb250LXNpemU6IDEycHg7IGNvbG9yOiByZ2JhKDAsMCwwLC42KTsgbWFyZ2luLWxlZnQ6IDQ4cHg7IG1hcmdpbi10b3A6IDRweDtcIj5cclxuICAgICAgICAgIHt7IGZpZWxkLmNvbmZpZy5oaW50IH19XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIEBpZiAoZXJyb3IoKSkge1xyXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtZXJyb3JcIiBzdHlsZT1cImZvbnQtc2l6ZTogMTJweDsgY29sb3I6ICNmNDQzMzY7IG1hcmdpbi1sZWZ0OiA0OHB4OyBtYXJnaW4tdG9wOiA0cHg7XCI+XHJcbiAgICAgICAgICB7eyBlcnJvcigpIH19XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIH1cclxuICAgIDwvZGl2PlxyXG4gIGBcclxufSlcclxuZXhwb3J0IGNsYXNzIFpnTWF0U2xpZGVUb2dnbGVDb21wb25lbnQgZXh0ZW5kcyBCYXNlTWF0RmllbGQ8Ym9vbGVhbj4ge31cclxuIl19