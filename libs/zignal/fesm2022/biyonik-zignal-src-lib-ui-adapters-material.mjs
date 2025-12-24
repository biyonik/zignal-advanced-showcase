import { registerMaterialComponents } from '@biyonik/zignal';
import * as i0 from '@angular/core';
import { input, computed, Directive, Component } from '@angular/core';
import * as i1 from '@angular/material/form-field';
import { MatFormFieldModule } from '@angular/material/form-field';
import * as i2 from '@angular/material/input';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import * as i1$1 from '@angular/material/checkbox';
import { MatCheckboxModule } from '@angular/material/checkbox';
import * as i2$1 from '@angular/material/select';
import { MatSelectModule } from '@angular/material/select';
import * as i3 from '@angular/material/core';
import { MatNativeDateModule } from '@angular/material/core';
import * as i2$2 from '@angular/material/chips';
import { MatChipsModule } from '@angular/material/chips';
import * as i3$1 from '@angular/material/icon';
import { MatIconModule } from '@angular/material/icon';
import * as i4 from '@angular/material/autocomplete';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import * as i3$2 from '@angular/material/datepicker';
import { MatDatepickerModule } from '@angular/material/datepicker';

/**
 * @fileoverview
 * TR: Material UI adaptörü için temel soyut sınıf.
 * EN: Base abstract class for Material UI adapter.
 */
class BaseMatField {
    context = input.required();
    get field() { return this.context().field; }
    get state() { return this.context().state; }
    get adapter() { return this.context().adapter; }
    get matConfig() { return this.adapter.config; }
    // Reaktif hata sinyali
    error = computed(() => this.state.error());
    /**
     * TR: Alan odağını kaybettiğinde (blur) 'touched' durumunu günceller.
     * Bu sayede validasyon hataları görünür hale gelir.
     */
    onBlur() {
        this.state.touched.set(true);
    }
    onChange(value) {
        this.state.value.set(value);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: BaseMatField, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "17.3.12", type: BaseMatField, inputs: { context: { classPropertyName: "context", publicName: "context", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: BaseMatField, decorators: [{
            type: Directive
        }] });

class ZgMatInputComponent extends BaseMatField {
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

class ZgMatCheckboxComponent extends BaseMatField {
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatCheckboxModule }, { kind: "component", type: i1$1.MatCheckbox, selector: "mat-checkbox", inputs: ["aria-label", "aria-labelledby", "aria-describedby", "id", "required", "labelPosition", "name", "value", "disableRipple", "tabIndex", "color", "checked", "disabled", "indeterminate"], outputs: ["change", "indeterminateChange"], exportAs: ["matCheckbox"] }] });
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

class ZgMatSelectComponent extends BaseMatField {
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatSelectModule }, { kind: "component", type: i2$1.MatSelect, selector: "mat-select", inputs: ["aria-describedby", "panelClass", "disabled", "disableRipple", "tabIndex", "hideSingleSelectionIndicator", "placeholder", "required", "multiple", "disableOptionCentering", "compareWith", "value", "aria-label", "aria-labelledby", "errorStateMatcher", "typeaheadDebounceInterval", "sortComparator", "id", "panelWidth"], outputs: ["openedChange", "opened", "closed", "selectionChange", "valueChange"], exportAs: ["matSelect"] }, { kind: "component", type: i3.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }] });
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

class ZgMatChipsComponent extends BaseMatField {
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatChipsModule }, { kind: "component", type: i2$2.MatChipGrid, selector: "mat-chip-grid", inputs: ["disabled", "placeholder", "required", "value", "errorStateMatcher"], outputs: ["change", "valueChange"] }, { kind: "directive", type: i2$2.MatChipInput, selector: "input[matChipInputFor]", inputs: ["matChipInputFor", "matChipInputAddOnBlur", "matChipInputSeparatorKeyCodes", "placeholder", "id", "disabled"], outputs: ["matChipInputTokenEnd"], exportAs: ["matChipInput", "matChipInputFor"] }, { kind: "directive", type: i2$2.MatChipRemove, selector: "[matChipRemove]" }, { kind: "component", type: i2$2.MatChipRow, selector: "mat-chip-row, [mat-chip-row], mat-basic-chip-row, [mat-basic-chip-row]", inputs: ["editable"], outputs: ["edited"] }, { kind: "ngmodule", type: MatIconModule }, { kind: "component", type: i3$1.MatIcon, selector: "mat-icon", inputs: ["color", "inline", "svgIcon", "fontSet", "fontIcon"], exportAs: ["matIcon"] }, { kind: "ngmodule", type: MatAutocompleteModule }, { kind: "component", type: i4.MatAutocomplete, selector: "mat-autocomplete", inputs: ["aria-label", "aria-labelledby", "displayWith", "autoActiveFirstOption", "autoSelectActiveOption", "requireSelection", "panelWidth", "disableRipple", "class", "hideSingleSelectionIndicator"], outputs: ["optionSelected", "opened", "closed", "optionActivated"], exportAs: ["matAutocomplete"] }, { kind: "component", type: i3.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }, { kind: "directive", type: i4.MatAutocompleteTrigger, selector: "input[matAutocomplete], textarea[matAutocomplete]", inputs: ["matAutocomplete", "matAutocompletePosition", "matAutocompleteConnectedTo", "autocomplete", "matAutocompleteDisabled"], exportAs: ["matAutocompleteTrigger"] }] });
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

class ZgMatDatepickerComponent extends BaseMatField {
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatDatepickerComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatDatepickerComponent, isStandalone: true, selector: "zg-mat-datepicker", usesInheritance: true, ngImport: i0, template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      
      <input matInput 
        [matDatepicker]="picker" 
        [value]="state.value()"
        [placeholder]="field.config.placeholder || ''"
        (dateChange)="state.value.set($event.value)"
        (blur)="onBlur()">
      
      <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
      <mat-datepicker #picker></mat-datepicker>

      @if (field.config.hint) {
        <mat-hint>{{ field.config.hint }}</mat-hint>
      }

      @if (error()) {
        <mat-error>{{ error() }}</mat-error>
      }
    </mat-form-field>
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "directive", type: i1.MatSuffix, selector: "[matSuffix], [matIconSuffix], [matTextSuffix]", inputs: ["matTextSuffix"] }, { kind: "ngmodule", type: MatInputModule }, { kind: "directive", type: i2.MatInput, selector: "input[matInput], textarea[matInput], select[matNativeControl],      input[matNativeControl], textarea[matNativeControl]", inputs: ["disabled", "id", "placeholder", "name", "required", "type", "errorStateMatcher", "aria-describedby", "value", "readonly"], exportAs: ["matInput"] }, { kind: "ngmodule", type: MatDatepickerModule }, { kind: "component", type: i3$2.MatDatepicker, selector: "mat-datepicker", exportAs: ["matDatepicker"] }, { kind: "directive", type: i3$2.MatDatepickerInput, selector: "input[matDatepicker]", inputs: ["matDatepicker", "min", "max", "matDatepickerFilter"], exportAs: ["matDatepickerInput"] }, { kind: "component", type: i3$2.MatDatepickerToggle, selector: "mat-datepicker-toggle", inputs: ["for", "tabIndex", "aria-label", "disabled", "disableRipple"], exportAs: ["matDatepickerToggle"] }, { kind: "ngmodule", type: MatNativeDateModule }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatDatepickerComponent, decorators: [{
            type: Component,
            args: [{
                    selector: 'zg-mat-datepicker',
                    standalone: true,
                    imports: [
                        CommonModule,
                        MatFormFieldModule,
                        MatInputModule,
                        MatDatepickerModule,
                        MatNativeDateModule
                    ],
                    template: `
    <mat-form-field style="width: 100%">
      <mat-label>{{ field.label }}</mat-label>
      
      <input matInput 
        [matDatepicker]="picker" 
        [value]="state.value()"
        [placeholder]="field.config.placeholder || ''"
        (dateChange)="state.value.set($event.value)"
        (blur)="onBlur()">
      
      <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
      <mat-datepicker #picker></mat-datepicker>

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

// TR: Tüm Material bileşenlerini Zignal sistemine kaydeden toplu fonksiyon.
// EN: Bulk function to register all Material components to Zignal system.
function provideZignalMaterial(adapter) {
    registerMaterialComponents(adapter, {
        matInput: ZgMatInputComponent,
        matCheckbox: ZgMatCheckboxComponent,
        matSelect: ZgMatSelectComponent,
        matChips: ZgMatChipsComponent,
        matDatepicker: ZgMatDatepickerComponent
    });
}

/**
 * Generated bundle index. Do not edit.
 */

export { BaseMatField, provideZignalMaterial };
//# sourceMappingURL=biyonik-zignal-src-lib-ui-adapters-material.mjs.map
