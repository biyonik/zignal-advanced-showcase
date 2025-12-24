import { Signal } from '@angular/core';
/**
 * @fileoverview
 * TR: Validasyon mesajları için çoklu dil (i18n) desteği.
 * Signal-based reaktif locale yönetimi sağlar.
 *
 * EN: Multi-language (i18n) support for validation messages.
 * Provides Signal-based reactive locale management.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Desteklenen locale kodları.
 * EN: Supported locale codes.
 */
export type LocaleCode = 'tr' | 'en' | string;
/**
 * TR: Validasyon mesaj anahtarları.
 * EN: Validation message keys.
 */
export type ValidationMessageKey = 'required' | 'invalid' | 'string.min' | 'string.max' | 'string.email' | 'string.url' | 'string.pattern' | 'number.min' | 'number.max' | 'number.integer' | 'number.positive' | 'number.negative' | 'date.min' | 'date.max' | 'date.invalid' | 'boolean.required' | 'password.min' | 'password.max' | 'password.uppercase' | 'password.lowercase' | 'password.number' | 'password.special' | 'select.required' | 'select.invalid' | 'multiselect.min' | 'multiselect.max' | 'file.required' | 'file.maxSize' | 'file.type' | 'file.acceptedTypes' | 'file.acceptedType' | 'file.acceptedExtensions' | 'file.acceptedExtension' | 'file.maxFiles' | 'file.acceptDescriptionImage' | 'file.acceptDescriptionVideo' | 'file.acceptDescriptionAudio' | 'file.acceptDescriptionDocument' | 'file.acceptDescriptionPdf' | 'file.acceptDescriptionWord' | 'file.acceptDescriptionExcel' | 'file.dictionaryMeaning' | 'array.min' | 'array.max' | 'async.pending' | 'async.error' | 'tr.tckn' | 'tr.vkn' | 'tr.iban' | 'tr.phone' | 'tr.plate' | 'tr.postalCode' | 'email.domain' | 'email.disposable' | 'email.allowedDomains' | 'email.blockedDomains' | 'email.blockedDomain' | 'email.blockDisposable' | string;
/**
 * TR: Mesaj parametreleri tipi.
 * EN: Message parameters type.
 */
export type MessageParams = Record<string, string | number>;
/**
 * TR: Bir locale için mesaj sözlüğü.
 * EN: Message dictionary for a locale.
 */
export type MessageDictionary = Partial<Record<ValidationMessageKey, string>>;
/**
 * TR: Tüm locale'ler için mesaj haritası.
 * EN: Message map for all locales.
 */
export type LocaleMessages = Record<LocaleCode, MessageDictionary>;
/**
 * TR: Türkçe varsayılan mesajlar.
 * EN: Turkish default messages.
 */
export declare const TR_MESSAGES: MessageDictionary;
/**
 * TR: İngilizce varsayılan mesajlar.
 * EN: English default messages.
 */
export declare const EN_MESSAGES: MessageDictionary;
/**
 * TR: Validasyon mesajları için çoklu dil servisi.
 *
 * Özellikler:
 * - Signal-based reaktif locale yönetimi
 * - Placeholder desteği ({min}, {max} gibi)
 * - Custom locale ekleme
 * - Fallback mekanizması (en -> tr -> key)
 * - Singleton pattern
 *
 * EN: Multi-language service for validation messages.
 *
 * Features:
 * - Signal-based reactive locale management
 * - Placeholder support ({min}, {max}, etc.)
 * - Custom locale addition
 * - Fallback mechanism (en -> tr -> key)
 * - Singleton pattern
 *
 * @example
 * ```typescript
 * // Singleton instance
 * const i18n = I18nService.getInstance();
 *
 * // Locale değiştir
 * i18n.setLocale('en');
 *
 * // Mesaj al
 * const msg = i18n.t('string.min', { min: 3 });
 * // "Must be at least 3 characters"
 *
 * // Custom locale ekle
 * i18n.addLocale('de', {
 *   required: 'Dieses Feld ist erforderlich',
 *   'string.min': 'Mindestens {min} Zeichen erforderlich'
 * });
 * ```
 */
export declare class I18nService {
    private static instance;
    private readonly messages;
    private readonly _locale;
    private readonly _fallbackLocale;
    /**
     * TR: Mevcut locale signal'i.
     * EN: Current locale signal.
     */
    readonly locale: Signal<LocaleCode>;
    /**
     * TR: Mevcut locale'in mesaj sözlüğü (computed).
     * EN: Current locale's message dictionary (computed).
     */
    readonly currentMessages: Signal<MessageDictionary>;
    private constructor();
    /**
     * TR: Singleton instance'ı döndürür.
     * EN: Returns singleton instance.
     */
    static getInstance(initialLocale?: LocaleCode): I18nService;
    /**
     * TR: Singleton instance'ı sıfırlar (test için).
     * EN: Resets singleton instance (for testing).
     */
    static resetInstance(): void;
    /**
     * TR: Mevcut locale'i değiştirir.
     * EN: Changes current locale.
     */
    setLocale(locale: LocaleCode): void;
    /**
     * TR: Mevcut locale'i döndürür.
     * EN: Returns current locale.
     */
    getLocale(): LocaleCode;
    /**
     * TR: Yeni bir locale ekler veya mevcut olanı günceller.
     * EN: Adds a new locale or updates existing one.
     */
    addLocale(locale: LocaleCode, messages: MessageDictionary): void;
    /**
     * TR: Belirli bir locale için mesaj ekler.
     * EN: Adds messages for a specific locale.
     */
    addMessages(locale: LocaleCode, messages: MessageDictionary): void;
    /**
     * TR: Belirli bir anahtar için çeviri döndürür.
     * EN: Returns translation for a specific key.
     *
     * @param key - TR: Mesaj anahtarı / EN: Message key
     * @param params - TR: Placeholder parametreleri / EN: Placeholder parameters
     * @returns TR: Çevrilmiş mesaj / EN: Translated message
     */
    t(key: ValidationMessageKey, params?: MessageParams): string;
    /**
     * TR: Belirli bir anahtar için çeviri döndürür (uzun form).
     * EN: Returns translation for a specific key (long form).
     */
    translate(key: ValidationMessageKey, params?: MessageParams): string;
    /**
     * TR: Belirli bir locale için çeviri döndürür.
     * EN: Returns translation for a specific locale.
     */
    translateFor(locale: LocaleCode, key: ValidationMessageKey, params?: MessageParams): string;
    /**
     * TR: Mesaj içindeki placeholder'ları değerlerle değiştirir.
     * EN: Replaces placeholders in message with values.
     */
    private interpolate;
    /**
     * TR: Desteklenen locale'lerin listesini döndürür.
     * EN: Returns list of supported locales.
     */
    getSupportedLocales(): LocaleCode[];
    /**
     * TR: Bir locale'in desteklenip desteklenmediğini kontrol eder.
     * EN: Checks if a locale is supported.
     */
    isLocaleSupported(locale: LocaleCode): boolean;
    /**
     * TR: Bir mesaj anahtarının mevcut locale'de tanımlı olup olmadığını kontrol eder.
     * EN: Checks if a message key is defined in current locale.
     */
    hasKey(key: ValidationMessageKey): boolean;
}
/**
 * TR: Global I18n instance'ı döndürür.
 * EN: Returns global I18n instance.
 */
export declare function getI18n(): I18nService;
/**
 * TR: Hızlı çeviri fonksiyonu.
 * EN: Quick translation function.
 *
 * @example
 * ```typescript
 * const msg = t('string.min', { min: 3 });
 * ```
 */
export declare function t(key: ValidationMessageKey, params?: MessageParams): string;
/**
 * TR: Locale'i değiştirir.
 * EN: Changes locale.
 */
export declare function setLocale(locale: LocaleCode): void;
/**
 * TR: Mevcut locale'i döndürür.
 * EN: Returns current locale.
 */
export declare function getLocale(): LocaleCode;
/**
 * TR: Custom mesajlar ekler.
 * EN: Adds custom messages.
 */
export declare function addMessages(locale: LocaleCode, messages: MessageDictionary): void;
/**
 * TR: Browser locale'ini algılar.
 * EN: Detects browser locale.
 */
export declare function detectBrowserLocale(): LocaleCode;
/**
 * TR: Browser locale'ini otomatik olarak ayarlar.
 * EN: Automatically sets browser locale.
 */
export declare function useAutoLocale(): LocaleCode;
