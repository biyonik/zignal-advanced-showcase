import { FileField, registerMaterialComponents } from '@biyonik/zignal';
import * as i0 from '@angular/core';
import { input, computed, Directive, Component, signal, ViewChild } from '@angular/core';
import * as i1 from '@angular/material/form-field';
import { MatFormFieldModule } from '@angular/material/form-field';
import * as i2 from '@angular/material/input';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import * as i1$1 from '@angular/material/checkbox';
import { MatCheckboxModule } from '@angular/material/checkbox';
import * as i2$1 from '@angular/material/select';
import { MatSelectModule } from '@angular/material/select';
import * as i2$2 from '@angular/material/chips';
import { MatChipsModule } from '@angular/material/chips';
import * as i3 from '@angular/material/icon';
import { MatIconModule } from '@angular/material/icon';
import * as i4 from '@angular/material/autocomplete';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { ENTER, COMMA } from '@angular/cdk/keycodes';
import * as i3$1 from '@angular/material/datepicker';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import * as i1$2 from '@angular/material/slide-toggle';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import * as i1$3 from '@angular/material/radio';
import { MatRadioModule } from '@angular/material/radio';
import * as i1$4 from '@angular/material/button';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatInputModule }, { kind: "directive", type: i2.MatInput, selector: "input[matInput], textarea[matInput], select[matNativeControl],      input[matNativeControl], textarea[matNativeControl]", inputs: ["disabled", "id", "placeholder", "name", "required", "type", "errorStateMatcher", "aria-describedby", "value", "readonly", "disabledInteractive"], exportAs: ["matInput"] }] });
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatCheckboxModule }, { kind: "component", type: i1$1.MatCheckbox, selector: "mat-checkbox", inputs: ["aria-label", "aria-labelledby", "aria-describedby", "aria-expanded", "aria-controls", "aria-owns", "id", "required", "labelPosition", "name", "value", "disableRipple", "tabIndex", "color", "disabledInteractive", "checked", "disabled", "indeterminate"], outputs: ["change", "indeterminateChange"], exportAs: ["matCheckbox"] }] });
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatSelectModule }, { kind: "component", type: i2$1.MatSelect, selector: "mat-select", inputs: ["aria-describedby", "panelClass", "disabled", "disableRipple", "tabIndex", "hideSingleSelectionIndicator", "placeholder", "required", "multiple", "disableOptionCentering", "compareWith", "value", "aria-label", "aria-labelledby", "errorStateMatcher", "typeaheadDebounceInterval", "sortComparator", "id", "panelWidth", "canSelectNullableOptions"], outputs: ["openedChange", "opened", "closed", "selectionChange", "valueChange"], exportAs: ["matSelect"] }, { kind: "component", type: i2$1.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }] });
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "ngmodule", type: MatChipsModule }, { kind: "component", type: i2$2.MatChipGrid, selector: "mat-chip-grid", inputs: ["disabled", "placeholder", "required", "value", "errorStateMatcher"], outputs: ["change", "valueChange"] }, { kind: "directive", type: i2$2.MatChipInput, selector: "input[matChipInputFor]", inputs: ["matChipInputFor", "matChipInputAddOnBlur", "matChipInputSeparatorKeyCodes", "placeholder", "id", "disabled"], outputs: ["matChipInputTokenEnd"], exportAs: ["matChipInput", "matChipInputFor"] }, { kind: "directive", type: i2$2.MatChipRemove, selector: "[matChipRemove]" }, { kind: "component", type: i2$2.MatChipRow, selector: "mat-chip-row, [mat-chip-row], mat-basic-chip-row, [mat-basic-chip-row]", inputs: ["editable"], outputs: ["edited"] }, { kind: "ngmodule", type: MatIconModule }, { kind: "component", type: i3.MatIcon, selector: "mat-icon", inputs: ["color", "inline", "svgIcon", "fontSet", "fontIcon"], exportAs: ["matIcon"] }, { kind: "ngmodule", type: MatAutocompleteModule }, { kind: "component", type: i4.MatAutocomplete, selector: "mat-autocomplete", inputs: ["aria-label", "aria-labelledby", "displayWith", "autoActiveFirstOption", "autoSelectActiveOption", "requireSelection", "panelWidth", "disableRipple", "class", "hideSingleSelectionIndicator"], outputs: ["optionSelected", "opened", "closed", "optionActivated"], exportAs: ["matAutocomplete"] }, { kind: "component", type: i2$1.MatOption, selector: "mat-option", inputs: ["value", "id", "disabled"], outputs: ["onSelectionChange"], exportAs: ["matOption"] }, { kind: "directive", type: i4.MatAutocompleteTrigger, selector: "input[matAutocomplete], textarea[matAutocomplete]", inputs: ["matAutocomplete", "matAutocompletePosition", "matAutocompleteConnectedTo", "autocomplete", "matAutocompleteDisabled"], exportAs: ["matAutocompleteTrigger"] }] });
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: CommonModule }, { kind: "ngmodule", type: MatFormFieldModule }, { kind: "component", type: i1.MatFormField, selector: "mat-form-field", inputs: ["hideRequiredMarker", "color", "floatLabel", "appearance", "subscriptSizing", "hintLabel"], exportAs: ["matFormField"] }, { kind: "directive", type: i1.MatLabel, selector: "mat-label" }, { kind: "directive", type: i1.MatHint, selector: "mat-hint", inputs: ["align", "id"] }, { kind: "directive", type: i1.MatError, selector: "mat-error, [matError]", inputs: ["id"] }, { kind: "directive", type: i1.MatSuffix, selector: "[matSuffix], [matIconSuffix], [matTextSuffix]", inputs: ["matTextSuffix"] }, { kind: "ngmodule", type: MatInputModule }, { kind: "directive", type: i2.MatInput, selector: "input[matInput], textarea[matInput], select[matNativeControl],      input[matNativeControl], textarea[matNativeControl]", inputs: ["disabled", "id", "placeholder", "name", "required", "type", "errorStateMatcher", "aria-describedby", "value", "readonly", "disabledInteractive"], exportAs: ["matInput"] }, { kind: "ngmodule", type: MatDatepickerModule }, { kind: "component", type: i3$1.MatDatepicker, selector: "mat-datepicker", exportAs: ["matDatepicker"] }, { kind: "directive", type: i3$1.MatDatepickerInput, selector: "input[matDatepicker]", inputs: ["matDatepicker", "min", "max", "matDatepickerFilter"], exportAs: ["matDatepickerInput"] }, { kind: "component", type: i3$1.MatDatepickerToggle, selector: "mat-datepicker-toggle", inputs: ["for", "tabIndex", "aria-label", "disabled", "disableRipple"], exportAs: ["matDatepickerToggle"] }, { kind: "ngmodule", type: MatNativeDateModule }] });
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

class ZgMatTextareaComponent extends BaseMatField {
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

class ZgMatSlideToggleComponent extends BaseMatField {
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
  `, isInline: true, dependencies: [{ kind: "ngmodule", type: MatSlideToggleModule }, { kind: "component", type: i1$2.MatSlideToggle, selector: "mat-slide-toggle", inputs: ["name", "id", "labelPosition", "aria-label", "aria-labelledby", "aria-describedby", "required", "color", "disabled", "disableRipple", "tabIndex", "checked", "hideIcon", "disabledInteractive"], outputs: ["change", "toggleChange"], exportAs: ["matSlideToggle"] }] });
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

class ZgMatRadioComponent extends BaseMatField {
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
  `, isInline: true, styles: [".zg-mat-radio-container{margin-bottom:1rem}.zg-mat-radio-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}mat-radio-group{display:flex;flex-direction:column;gap:8px}\n"], dependencies: [{ kind: "ngmodule", type: MatRadioModule }, { kind: "directive", type: i1$3.MatRadioGroup, selector: "mat-radio-group", inputs: ["color", "name", "labelPosition", "value", "selected", "disabled", "required", "disabledInteractive"], outputs: ["change"], exportAs: ["matRadioGroup"] }, { kind: "component", type: i1$3.MatRadioButton, selector: "mat-radio-button", inputs: ["id", "name", "aria-label", "aria-labelledby", "aria-describedby", "disableRipple", "tabIndex", "checked", "value", "labelPosition", "disabled", "required", "color", "disabledInteractive"], outputs: ["change"], exportAs: ["matRadioButton"] }] });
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

class ZgMatFileComponent extends BaseMatField {
    fileInput;
    isDragover = signal(false);
    fileConfig = computed(() => {
        return this.field.config;
    });
    fileAccept = computed(() => {
        if (this.field instanceof FileField) {
            return this.field.getAcceptAttribute();
        }
        return '';
    });
    fileHint = computed(() => {
        const config = this.fileConfig();
        const parts = [];
        if (config?.maxSize) {
            parts.push(`Max: ${this.formatSize(config.maxSize)}`);
        }
        if (config?.accept?.length) {
            parts.push(config.accept.join(', '));
        }
        return parts.join(' • ');
    });
    files = computed(() => {
        const val = this.state.value();
        if (!val)
            return [];
        return Array.isArray(val) ? val : [val];
    });
    openFilePicker() {
        if (!this.context().disabled) {
            this.fileInput.nativeElement.click();
        }
    }
    onDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(true);
    }
    onDragLeave(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(false);
    }
    async onDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(false);
        const files = event.dataTransfer?.files;
        if (files) {
            await this.processFiles(files);
        }
    }
    async onFileChange(event) {
        const input = event.target;
        if (input.files) {
            await this.processFiles(input.files);
            input.value = ''; // Reset
        }
    }
    async processFiles(fileList) {
        const config = this.fileConfig();
        const fileInfos = [];
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList[i];
            const preview = file.type.startsWith('image/')
                ? await this.createPreview(file)
                : undefined;
            fileInfos.push({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                preview
            });
        }
        if (config?.multiple) {
            const current = this.files();
            this.onChange([...current, ...fileInfos]);
        }
        else {
            this.onChange(fileInfos[0] ?? null);
        }
    }
    createPreview(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    removeFile(file) {
        const config = this.fileConfig();
        if (config?.multiple) {
            const updated = this.files().filter(f => f.name !== file.name);
            this.onChange(updated.length > 0 ? updated : null);
        }
        else {
            this.onChange(null);
        }
    }
    getFileIcon(file) {
        if (file.type.startsWith('image/'))
            return 'image';
        if (file.type.startsWith('video/'))
            return 'videocam';
        if (file.type.startsWith('audio/'))
            return 'audiotrack';
        if (file.type.includes('pdf'))
            return 'picture_as_pdf';
        if (file.type.includes('word') || file.type.includes('document'))
            return 'description';
        if (file.type.includes('excel') || file.type.includes('spreadsheet'))
            return 'grid_on';
        return 'insert_drive_file';
    }
    formatSize(bytes) {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatFileComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatFileComponent, isStandalone: true, selector: "zg-mat-file", viewQueries: [{ propertyName: "fileInput", first: true, predicate: ["fileInput"], descendants: true }], usesInheritance: true, ngImport: i0, template: `
    <div class="zg-mat-file-container">
      <label class="zg-mat-file-label">{{ field.label }}</label>
      
      <input
        #fileInput
        type="file"
        [accept]="fileAccept()"
        [multiple]="fileConfig()?.multiple ?? false"
        [disabled]="context().disabled ?? false"
        (change)="onFileChange($event)"
        style="display: none"
      />
      
      <div 
        class="zg-mat-file-dropzone"
        [class.zg-mat-file-dropzone--dragover]="isDragover()"
        [class.zg-mat-file-dropzone--disabled]="context().disabled"
        (click)="openFilePicker()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)">
        
        <mat-icon class="zg-mat-file-icon">cloud_upload</mat-icon>
        <span class="zg-mat-file-text">
          Dosya seçmek için tıklayın veya sürükleyip bırakın
        </span>
        <span class="zg-mat-file-hint">
          {{ fileHint() }}
        </span>
      </div>
      
      @if (files().length > 0) {
        <div class="zg-mat-file-list">
          @for (file of files(); track file.name) {
            <div class="zg-mat-file-item">
              <mat-icon>{{ getFileIcon(file) }}</mat-icon>
              <span class="zg-mat-file-name">{{ file.name }}</span>
              <span class="zg-mat-file-size">{{ formatSize(file.size) }}</span>
              <button mat-icon-button 
                      (click)="removeFile(file)"
                      [disabled]="context().disabled">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 8px;">
          {{ error() }}
        </div>
      }
    </div>
  `, isInline: true, styles: [".zg-mat-file-container{margin-bottom:1rem}.zg-mat-file-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}.zg-mat-file-dropzone{border:2px dashed #ccc;border-radius:8px;padding:32px;text-align:center;cursor:pointer;transition:all .2s}.zg-mat-file-dropzone:hover{border-color:#3f51b5;background:#f5f5f5}.zg-mat-file-dropzone--dragover{border-color:#3f51b5;background:#e8eaf6}.zg-mat-file-dropzone--disabled{opacity:.5;cursor:not-allowed}.zg-mat-file-icon{font-size:48px;width:48px;height:48px;color:#9e9e9e}.zg-mat-file-text{display:block;margin-top:8px;color:#666}.zg-mat-file-hint{display:block;margin-top:4px;font-size:12px;color:#999}.zg-mat-file-list{margin-top:16px}.zg-mat-file-item{display:flex;align-items:center;gap:8px;padding:8px;background:#fafafa;border-radius:4px;margin-bottom:8px}.zg-mat-file-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-mat-file-size{color:#666;font-size:12px}\n"], dependencies: [{ kind: "ngmodule", type: MatButtonModule }, { kind: "component", type: i1$4.MatIconButton, selector: "button[mat-icon-button]", exportAs: ["matButton"] }, { kind: "ngmodule", type: MatIconModule }, { kind: "component", type: i3.MatIcon, selector: "mat-icon", inputs: ["color", "inline", "svgIcon", "fontSet", "fontIcon"], exportAs: ["matIcon"] }, { kind: "ngmodule", type: MatProgressBarModule }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatFileComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-mat-file', standalone: true, imports: [MatButtonModule, MatIconModule, MatProgressBarModule], template: `
    <div class="zg-mat-file-container">
      <label class="zg-mat-file-label">{{ field.label }}</label>
      
      <input
        #fileInput
        type="file"
        [accept]="fileAccept()"
        [multiple]="fileConfig()?.multiple ?? false"
        [disabled]="context().disabled ?? false"
        (change)="onFileChange($event)"
        style="display: none"
      />
      
      <div 
        class="zg-mat-file-dropzone"
        [class.zg-mat-file-dropzone--dragover]="isDragover()"
        [class.zg-mat-file-dropzone--disabled]="context().disabled"
        (click)="openFilePicker()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)">
        
        <mat-icon class="zg-mat-file-icon">cloud_upload</mat-icon>
        <span class="zg-mat-file-text">
          Dosya seçmek için tıklayın veya sürükleyip bırakın
        </span>
        <span class="zg-mat-file-hint">
          {{ fileHint() }}
        </span>
      </div>
      
      @if (files().length > 0) {
        <div class="zg-mat-file-list">
          @for (file of files(); track file.name) {
            <div class="zg-mat-file-item">
              <mat-icon>{{ getFileIcon(file) }}</mat-icon>
              <span class="zg-mat-file-name">{{ file.name }}</span>
              <span class="zg-mat-file-size">{{ formatSize(file.size) }}</span>
              <button mat-icon-button 
                      (click)="removeFile(file)"
                      [disabled]="context().disabled">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 8px;">
          {{ error() }}
        </div>
      }
    </div>
  `, styles: [".zg-mat-file-container{margin-bottom:1rem}.zg-mat-file-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}.zg-mat-file-dropzone{border:2px dashed #ccc;border-radius:8px;padding:32px;text-align:center;cursor:pointer;transition:all .2s}.zg-mat-file-dropzone:hover{border-color:#3f51b5;background:#f5f5f5}.zg-mat-file-dropzone--dragover{border-color:#3f51b5;background:#e8eaf6}.zg-mat-file-dropzone--disabled{opacity:.5;cursor:not-allowed}.zg-mat-file-icon{font-size:48px;width:48px;height:48px;color:#9e9e9e}.zg-mat-file-text{display:block;margin-top:8px;color:#666}.zg-mat-file-hint{display:block;margin-top:4px;font-size:12px;color:#999}.zg-mat-file-list{margin-top:16px}.zg-mat-file-item{display:flex;align-items:center;gap:8px;padding:8px;background:#fafafa;border-radius:4px;margin-bottom:8px}.zg-mat-file-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-mat-file-size{color:#666;font-size:12px}\n"] }]
        }], propDecorators: { fileInput: [{
                type: ViewChild,
                args: ['fileInput']
            }] } });

/**
 * TR: Tüm Material bileşenlerini Zignal sistemine kaydeden toplu fonksiyon.
 * EN: Bulk function to register all Material components to Zignal system.
 */
function provideZignalMaterial(adapter) {
    registerMaterialComponents(adapter, {
        matInput: ZgMatInputComponent,
        matCheckbox: ZgMatCheckboxComponent,
        matSelect: ZgMatSelectComponent,
        matChips: ZgMatChipsComponent,
        matDatepicker: ZgMatDatepickerComponent,
    });
    // Additional component registrations
    const componentMap = adapter['componentMap'];
    componentMap['textarea'] = ZgMatTextareaComponent;
    componentMap['file'] = ZgMatFileComponent;
}
/**
 * TR: Material adaptörü ile slide toggle kullan (checkbox yerine)
 */
function useMaterialSlideToggle(adapter) {
    adapter['componentMap']['boolean'] = ZgMatSlideToggleComponent;
}
/**
 * TR: Material adaptörü ile radio button kullan (select yerine - az seçenekli durumlar için)
 */
function useMaterialRadio(adapter) {
    adapter['componentMap']['radio'] = ZgMatRadioComponent;
}

/**
 * Generated bundle index. Do not edit.
 */

export { BaseMatField, ZgMatCheckboxComponent, ZgMatChipsComponent, ZgMatDatepickerComponent, ZgMatFileComponent, ZgMatInputComponent, ZgMatRadioComponent, ZgMatSelectComponent, ZgMatSlideToggleComponent, ZgMatTextareaComponent, provideZignalMaterial, useMaterialRadio, useMaterialSlideToggle };
//# sourceMappingURL=biyonik-zignal-src-lib-ui-adapters-material.mjs.map
