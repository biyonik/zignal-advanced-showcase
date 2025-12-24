import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: Telefon numarası girişi için kullanılan PhoneField sınıfı.
 * Türkiye ve uluslararası telefon formatlarını destekler.
 *
 * EN: PhoneField class used for phone number input.
 * Supports Turkish and international phone formats.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Desteklenen ülke kodları.
 * EN: Supported country codes.
 */
export type PhoneCountry = 'TR' | 'US' | 'DE' | 'GB' | 'FR' | 'INTL';
/**
 * TR: PhoneField için genişletilmiş yapılandırma seçenekleri.
 * EN: Extended configuration options for PhoneField.
 */
export interface PhoneFieldConfig extends FieldConfig {
    /**
     * TR: Ülke kodu. Varsayılan: TR (Türkiye).
     * EN: Country code. Default: TR (Turkey).
     * @default 'TR'
     */
    country?: PhoneCountry;
    /**
     * TR: Ülke kodu prefix'i gösterilsin mi? (+90)
     * EN: Should country code prefix be shown? (+90)
     * @default true
     */
    showCountryCode?: boolean;
    /**
     * TR: Telefon numarasını normalize et (sadece rakamlar).
     * EN: Normalize phone number (digits only).
     * @default true
     */
    normalize?: boolean;
    /**
     * TR: Mask formatı gösterilsin mi?
     * EN: Should mask format be shown?
     * @default false
     */
    showMask?: boolean;
}
/**
 * TR: Telefon numarası girişi için Zignal alan implementasyonu.
 *
 * Desteklenen ülkeler:
 * - TR: Türkiye (+90 5XX XXX XX XX)
 * - US: Amerika (+1 XXX XXX XXXX)
 * - DE: Almanya (+49 XXX XXXXXXX)
 * - GB: İngiltere (+44 7XXX XXX XXX)
 * - FR: Fransa (+33 X XX XX XX XX)
 * - INTL: Uluslararası (herhangi bir format)
 *
 * EN: Zignal field implementation for phone number input.
 *
 * Supported countries:
 * - TR: Turkey (+90 5XX XXX XX XX)
 * - US: United States (+1 XXX XXX XXXX)
 * - DE: Germany (+49 XXX XXXXXXX)
 * - GB: United Kingdom (+44 7XXX XXX XXX)
 * - FR: France (+33 X XX XX XX XX)
 * - INTL: International (any format)
 *
 * @example
 * ```typescript
 * // Türk telefon numarası
 * const phone = new PhoneField('phone', 'Telefon', {
 *   required: true,
 *   country: 'TR'
 * });
 *
 * // Amerikan telefon numarası
 * const usPhone = new PhoneField('phone', 'Phone', {
 *   required: true,
 *   country: 'US'
 * });
 *
 * // Uluslararası format
 * const intlPhone = new PhoneField('phone', 'Phone', {
 *   required: true,
 *   country: 'INTL'
 * });
 * ```
 */
export declare class PhoneField extends BaseField<string> {
    readonly config: PhoneFieldConfig;
    readonly type = "phone";
    constructor(name: string, label: string, config?: PhoneFieldConfig);
    /**
     * TR: Kullanılan ülke kodunu döndürür.
     * EN: Returns the country code being used.
     */
    get country(): PhoneCountry;
    /**
     * TR: Ülke pattern bilgisini döndürür.
     * EN: Returns country pattern info.
     */
    get pattern(): {
        regex: RegExp;
        mask: string;
        prefix: string;
        example: string;
        normalizeRegex: RegExp;
    };
    /**
     * TR: Telefon validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for phone validation.
     */
    schema(): z.ZodType<string>;
    /**
     * TR: Ülke adını döndürür.
     * EN: Returns country name.
     */
    private getCountryName;
    /**
     * TR: Telefon numarasını normalize eder (sadece rakamlar).
     * EN: Normalizes phone number (digits only).
     */
    normalize(value: string | null): string | null;
    /**
     * TR: Telefon numarasını formatlı gösterir.
     * EN: Displays phone number formatted.
     */
    present(value: string | null): string;
    /**
     * TR: Telefon numarasını ülke formatına göre formatlar.
     * EN: Formats phone number according to country format.
     */
    formatPhone(digits: string): string;
    /**
     * TR: Dışa aktarım için normalize edilmiş değer.
     * EN: Normalized value for export.
     */
    toExport(value: string | null): string | null;
    /**
     * TR: İçe aktarımda telefonu normalize eder.
     * EN: Normalizes phone on import.
     */
    fromImport(raw: unknown): string | null;
    /**
     * TR: Input mask'ını döndürür.
     * EN: Returns input mask.
     */
    getMask(): string;
    /**
     * TR: Örnek telefon numarasını döndürür.
     * EN: Returns example phone number.
     */
    getExample(): string;
}
