/**
 * @fileoverview
 * TR: Zignal kütüphanesinin ana export dosyası.
 * Tüm public API'ler buradan dışa aktarılır.
 *
 * EN: Main export file for Zignal library.
 * All public APIs are exported from here.
 *
 * @packageDocumentation
 * @module @biyonik/zignal
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 * @license MIT
 */
export { IField, FieldConfig, FieldValue, FieldType, FieldJsonSchema, ImportResult, FIELD_REGISTRY, FieldConstructor, registerFieldType, isFieldTypeRegistered, getRegisteredFieldTypes, SchemaFactory, FormState, FormSchema, createFormSchema, DependencyResolver, DependencyPatterns, FieldDependency, FieldDependencyState, DependencyContext, FormPersistence, FormPersistenceOptions, StorageType, createFormPersistence, clearAllZignalPersistence, AsyncValidator, AsyncValidatorFn, AsyncValidatorOptions, AsyncValidationStatus, createEmailValidator, createUsernameValidator, createUniquenessValidator, createAsyncValidator, I18nService, LocaleCode, ValidationMessageKey, MessageParams, MessageDictionary, TR_MESSAGES, EN_MESSAGES, t, setLocale, getLocale, addMessages, getI18n, detectBrowserLocale, useAutoLocale, } from './lib/core';
export { BaseField, StringField, StringFieldConfig, NumberField, NumberFieldConfig, BooleanField, BooleanFieldConfig, DateField, DateFieldConfig, SelectField, SelectFieldConfig, SelectOption, TextareaField, TextareaFieldConfig, MultiselectField, MultiselectFieldConfig, JsonField, JsonFieldConfig, ArrayField, ArrayFieldConfig, ArrayFieldState, ArrayItemState, PhoneField, PhoneFieldConfig, PasswordField, PasswordFieldConfig, EmailField, EmailFieldConfig, UrlField, UrlFieldConfig, ColorField, ColorFieldConfig, FileField, FileFieldConfig, FileInfo, GroupField, GroupFieldConfig, } from './lib/fields';
export { isValidTCKN, tcknSchema, isValidVKN, vknSchema, isValidTurkishIBAN, turkishIbanSchema, isValidTurkishPhone, normalizeTurkishPhone, turkishPhoneSchema, normalizedTurkishPhoneSchema, isValidTurkishPlate, turkishPlateSchema, isValidTurkishPostalCode, turkishPostalCodeSchema, TRValidators, } from './lib/validators';
export { ZgFormDirective, ZgFieldDirective, ZgErrorsComponent, createFormGroup, zodValidator, } from './lib/forms';
export { ZgAutoFieldComponent, ZgNativeGroupComponent, ZgNativeArrayComponent, ZgFormRendererComponent, FormRendererConfig, } from './lib/ui/native';
export { IUIAdapter, UILibrary, UIAdapterConfig, FieldRenderContext, FieldComponentMap, FormRenderConfig, BaseUIAdapter, NativeUIAdapter, nativeAdapter, MaterialUIAdapter, MaterialAdapterConfig, MaterialColor, MaterialAppearance, MaterialFieldComponents, registerMaterialComponents, PrimeNGUIAdapter, PrimeNGAdapterConfig, PrimeNGFieldComponents, registerPrimeNGComponents, UI_ADAPTER, UIAdapterRegistry, provideUIAdapter, provideUIAdapterFactory, injectUIAdapter, } from './lib/ui/adapters';
export { CrossValidators, CrossValidationRunner, CrossFieldValidatorDef, CrossValidatorFn, CrossValidationResult, } from './lib/core/cross-field-validators';
export { FormDataType } from './lib/core/form-state';
