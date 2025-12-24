/**
 * @fileoverview
 * TR: Cross-field (alanlar arası) validasyon sistemi.
 * Birden fazla alanı içeren validasyon kurallarını tanımlar.
 *
 * EN: Cross-field validation system.
 * Defines validation rules involving multiple fields.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
import { FormDataType } from "./form-state";
/**
 * TR: Cross-field validator sonucu.
 * EN: Cross-field validator result.
 */
export interface CrossValidationResult {
    valid: boolean;
    errors: Record<string, string>;
}
/**
 * TR: Cross-field validator fonksiyonu.
 * EN: Cross-field validator function.
 */
export type CrossValidatorFn<T extends FormDataType> = (values: T) => string | null;
/**
 * TR: Gelişmiş cross-field validator tanımı.
 * EN: Advanced cross-field validator definition.
 */
export interface CrossFieldValidatorDef<T extends FormDataType> {
    /**
     * TR: Validator'ın benzersiz adı.
     * EN: Unique name of the validator.
     */
    name: string;
    /**
     * TR: Hata mesajının atanacağı alanlar (opsiyonel).
     * EN: Fields to attach error message to (optional).
     */
    errorFields?: (keyof T)[];
    /**
     * TR: Bu validator'ın bağlı olduğu alanlar.
     * EN: Fields this validator depends on.
     */
    dependsOn: (keyof T)[];
    /**
     * TR: Validasyon fonksiyonu.
     * EN: Validation function.
     */
    validate: CrossValidatorFn<T>;
    /**
     * TR: Validator aktif mi? (conditional validation için)
     * EN: Is validator active? (for conditional validation)
     */
    when?: (values: T) => boolean;
}
/**
 * TR: Hazır cross-field validation pattern'leri.
 * EN: Ready-to-use cross-field validation patterns.
 */
export declare const CrossValidators: {
    /**
     * TR: İki alanın eşleşmesini kontrol eder (örn: şifre onayı).
     * EN: Checks if two fields match (e.g., password confirmation).
     *
     * @example
     * ```typescript
     * CrossValidators.fieldsMatch('password', 'confirmPassword', 'Şifreler eşleşmiyor')
     * ```
     */
    fieldsMatch<T extends FormDataType>(field1: keyof T, field2: keyof T, message?: string): CrossFieldValidatorDef<T>;
    /**
     * TR: Şifre eşleştirmesi için özel validator.
     * EN: Special validator for password matching.
     */
    passwordMatch<T_1 extends FormDataType>(passwordField?: keyof T_1, confirmField?: keyof T_1, message?: string): CrossFieldValidatorDef<T_1>;
    /**
     * TR: Email eşleştirmesi için özel validator.
     * EN: Special validator for email matching.
     */
    emailMatch<T_2 extends FormDataType>(emailField?: keyof T_2, confirmField?: keyof T_2, message?: string): CrossFieldValidatorDef<T_2>;
    /**
     * TR: Tarih aralığı validasyonu (başlangıç < bitiş).
     * EN: Date range validation (start < end).
     *
     * @example
     * ```typescript
     * CrossValidators.dateRange('startDate', 'endDate', 'Başlangıç tarihi bitiş tarihinden önce olmalı')
     * ```
     */
    dateRange<T_3 extends FormDataType>(startField: keyof T_3, endField: keyof T_3, message?: string): CrossFieldValidatorDef<T_3>;
    /**
     * TR: Sayı aralığı validasyonu (min < max).
     * EN: Number range validation (min < max).
     */
    numberRange<T_4 extends FormDataType>(minField: keyof T_4, maxField: keyof T_4, message?: string): CrossFieldValidatorDef<T_4>;
    /**
     * TR: En az birinin dolu olması gerektiğini kontrol eder.
     * EN: Checks that at least one field is filled.
     *
     * @example
     * ```typescript
     * CrossValidators.atLeastOne(['phone', 'email'], 'Telefon veya e-posta girilmelidir')
     * ```
     */
    atLeastOne<T_5 extends FormDataType>(fields: (keyof T_5)[], message?: string): CrossFieldValidatorDef<T_5>;
    /**
     * TR: Tüm alanların dolu olması gerektiğini kontrol eder.
     * EN: Checks that all fields are filled.
     */
    allRequired<T_6 extends FormDataType>(fields: (keyof T_6)[], message?: string): CrossFieldValidatorDef<T_6>;
    /**
     * TR: Mutual exclusion - sadece biri dolu olabilir.
     * EN: Mutual exclusion - only one can be filled.
     */
    mutuallyExclusive<T_7 extends FormDataType>(fields: (keyof T_7)[], message?: string): CrossFieldValidatorDef<T_7>;
    /**
     * TR: Koşullu zorunluluk - bir alan doluysa diğeri de zorunlu.
     * EN: Conditional requirement - if one field is filled, another is required.
     *
     * @example
     * ```typescript
     * CrossValidators.requiredIf('hasCompany', true, 'companyName', 'Şirket adı zorunludur')
     * ```
     */
    requiredIf<T_8 extends FormDataType>(triggerField: keyof T_8, triggerValue: unknown, requiredField: keyof T_8, message?: string): CrossFieldValidatorDef<T_8>;
    /**
     * TR: Koşullu zorunluluk - fonksiyon ile.
     * EN: Conditional requirement - with function.
     */
    requiredWhen<T_9 extends FormDataType>(condition: (values: T_9) => boolean, requiredField: keyof T_9, message?: string): CrossFieldValidatorDef<T_9>;
    /**
     * TR: Toplam değer kontrolü (örn: yüzdeler toplamı 100 olmalı).
     * EN: Sum validation (e.g., percentages must sum to 100).
     */
    sumEquals<T_10 extends FormDataType>(fields: (keyof T_10)[], targetSum: number, message?: string): CrossFieldValidatorDef<T_10>;
    /**
     * TR: Benzersizlik kontrolü - alanlar farklı değerlere sahip olmalı.
     * EN: Uniqueness check - fields must have different values.
     */
    allDifferent<T_11 extends FormDataType>(fields: (keyof T_11)[], message?: string): CrossFieldValidatorDef<T_11>;
    /**
     * TR: Custom validator oluşturma yardımcısı.
     * EN: Custom validator creation helper.
     *
     * @example
     * ```typescript
     * CrossValidators.custom(
     *   'ageCheck',
     *   ['birthDate', 'licenseDate'],
     *   (values) => {
     *     const birth = new Date(values.birthDate);
     *     const license = new Date(values.licenseDate);
     *     const ageAtLicense = (license.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
     *     return ageAtLicense < 18 ? 'Ehliyet yaşı en az 18 olmalıdır' : null;
     *   }
     * )
     * ```
     */
    custom<T_12 extends FormDataType>(name: string, dependsOn: (keyof T_12)[], validate: CrossValidatorFn<T_12>, options?: {
        errorFields?: (keyof T_12)[];
        when?: (values: T_12) => boolean;
    }): CrossFieldValidatorDef<T_12>;
};
/**
 * TR: Cross-field validasyonlarını çalıştıran yardımcı sınıf.
 * EN: Helper class that runs cross-field validations.
 */
export declare class CrossValidationRunner<T extends FormDataType> {
    private readonly validators;
    constructor(validators: CrossFieldValidatorDef<T>[]);
    /**
     * TR: Tüm cross-field validasyonlarını çalıştırır.
     * EN: Runs all cross-field validations.
     */
    validate(values: T): CrossValidationResult;
    /**
     * TR: Belirli alanlara ait validasyonları çalıştırır.
     * EN: Runs validations for specific fields.
     */
    validateFields(values: T, changedFields: (keyof T)[]): CrossValidationResult;
    /**
     * TR: Validator listesine yeni validator ekler.
     * EN: Adds new validator to the list.
     */
    addValidator(validator: CrossFieldValidatorDef<T>): void;
    /**
     * TR: Validator'ı isimle kaldırır.
     * EN: Removes validator by name.
     */
    removeValidator(name: string): boolean;
}
export type { CrossFieldValidator } from './form-state';
