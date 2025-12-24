import { MaterialUIAdapter } from '@biyonik/zignal';
export { BaseMatField } from './src/base-mat-field';
export { ZgMatInputComponent } from './src/components/mat-input.component';
export { ZgMatCheckboxComponent } from './src/components/mat-checkbox.component';
export { ZgMatSelectComponent } from './src/components/mat-select.component';
export { ZgMatChipsComponent } from './src/components/mat-chips.component';
export { ZgMatDatepickerComponent } from './src/components/mat-datepicker.component';
export { ZgMatTextareaComponent } from './src/components/mat-textarea.component';
export { ZgMatSlideToggleComponent } from './src/components/mat-slide-toggle.component';
export { ZgMatRadioComponent } from './src/components/mat-radio.component';
export { ZgMatFileComponent } from './src/components/mat-file.component';
/**
 * TR: Tüm Material bileşenlerini Zignal sistemine kaydeden toplu fonksiyon.
 * EN: Bulk function to register all Material components to Zignal system.
 */
export declare function provideZignalMaterial(adapter: MaterialUIAdapter): void;
/**
 * TR: Material adaptörü ile slide toggle kullan (checkbox yerine)
 */
export declare function useMaterialSlideToggle(adapter: MaterialUIAdapter): void;
/**
 * TR: Material adaptörü ile radio button kullan (select yerine - az seçenekli durumlar için)
 */
export declare function useMaterialRadio(adapter: MaterialUIAdapter): void;
