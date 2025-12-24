import { signal, computed } from '@angular/core';
// =============================================================================
// TR: Default Messages
// EN: Default Messages
// =============================================================================
/**
 * TR: Türkçe varsayılan mesajlar.
 * EN: Turkish default messages.
 */
export const TR_MESSAGES = {
    // Common
    required: 'Bu alan zorunludur',
    invalid: 'Geçersiz değer',
    // String
    'string.min': 'En az {min} karakter olmalıdır',
    'string.max': 'En fazla {max} karakter olabilir',
    'string.email': 'Geçerli bir e-posta adresi giriniz',
    'string.url': 'Geçerli bir URL giriniz',
    'string.pattern': 'Geçersiz format',
    // Number
    'number.min': 'En az {min} olmalıdır',
    'number.max': 'En fazla {max} olabilir',
    'number.integer': 'Tam sayı olmalıdır',
    'number.positive': 'Pozitif bir sayı olmalıdır',
    'number.negative': 'Negatif bir sayı olmalıdır',
    // Date
    'date.min': 'Tarih {min} veya sonrası olmalıdır',
    'date.max': 'Tarih {max} veya öncesi olmalıdır',
    'date.invalid': 'Geçerli bir tarih giriniz',
    // Boolean
    'boolean.required': 'Bu alanı onaylamanız gerekmektedir',
    // Password
    'password.min': 'Şifre en az {min} karakter olmalıdır',
    'password.max': 'Şifre en fazla {max} karakter olabilir',
    'password.uppercase': 'En az bir büyük harf içermelidir',
    'password.lowercase': 'En az bir küçük harf içermelidir',
    'password.number': 'En az bir rakam içermelidir',
    'password.special': 'En az bir özel karakter içermelidir',
    // Select
    'select.required': 'Lütfen bir seçenek seçiniz',
    'select.invalid': 'Geçersiz seçenek',
    // Multiselect
    'multiselect.min': 'En az {min} seçenek seçmelisiniz',
    'multiselect.max': 'En fazla {max} seçenek seçebilirsiniz',
    // File
    'file.required': 'Lütfen bir dosya seçiniz',
    'file.maxSize': 'Dosya boyutu en fazla {maxSize} olabilir',
    'file.type': 'Geçersiz dosya türü. İzin verilen: {types}',
    'file.acceptedTypes': 'İzin verilen dosya türleri: {types}',
    'file.acceptedType': 'İzin verilen dosya türü: {type}',
    'file.acceptedExtensions': 'İzin verilen dosya uzantıları: {extensions}',
    'file.acceptedExtension': 'İzin verilen dosya uzantısı: {extension}',
    'file.maxFiles': 'En fazla {maxFiles} dosya seçebilirsiniz',
    'file.acceptDescriptionImage': 'Resimler',
    'file.acceptDescriptionVideo': 'Videolar',
    'file.acceptDescriptionAudio': 'Sesler',
    'file.acceptDescriptionDocument': 'Döküman',
    'file.acceptDescriptionPdf': 'PDF',
    'file.acceptDescriptionWord': 'Word Belgeleri',
    'file.acceptDescriptionExcel': 'Excel Belgeleri',
    'file.dictionaryMeaning': 'Dosya',
    // Array
    'array.min': 'En az {min} öğe eklemelisiniz',
    'array.max': 'En fazla {max} öğe ekleyebilirsiniz',
    // Async
    'async.pending': 'Doğrulanıyor...',
    'async.error': 'Doğrulama hatası',
    // TR Validators
    'tr.tckn': 'Geçerli bir T.C. Kimlik Numarası giriniz',
    'tr.vkn': 'Geçerli bir Vergi Kimlik Numarası giriniz',
    'tr.iban': 'Geçerli bir IBAN giriniz',
    'tr.phone': 'Geçerli bir telefon numarası giriniz',
    'tr.plate': 'Geçerli bir plaka giriniz',
    'tr.postalCode': 'Geçerli bir posta kodu giriniz',
    // Email
    'email.domain': 'E-posta yalnızca şu domainlerden biri olmalıdır: {domains}',
    'email.disposable': 'Tek kullanımlık e-posta adresleri kabul edilmiyor',
    'email.allowedDomains': 'E-posta yalnızca şu domainlerden biri olmalıdır: {domains}',
    'email.blockedDomains': 'Aşağıdaki domainlerden e-posta kabul edilmiyor: {domains}',
    'email.blockedDomain': 'Bu domainden e-posta kabul edilmiyor: {domain}',
    'email.blockDisposable': 'Tek kullanımlık e-posta adresleri kabul edilmiyor',
};
/**
 * TR: İngilizce varsayılan mesajlar.
 * EN: English default messages.
 */
export const EN_MESSAGES = {
    // Common
    required: 'This field is required',
    invalid: 'Invalid value',
    // String
    'string.min': 'Must be at least {min} characters',
    'string.max': 'Must be at most {max} characters',
    'string.email': 'Please enter a valid email address',
    'string.url': 'Please enter a valid URL',
    'string.pattern': 'Invalid format',
    // Number
    'number.min': 'Must be at least {min}',
    'number.max': 'Must be at most {max}',
    'number.integer': 'Must be an integer',
    'number.positive': 'Must be a positive number',
    'number.negative': 'Must be a negative number',
    // Date
    'date.min': 'Date must be {min} or later',
    'date.max': 'Date must be {max} or earlier',
    'date.invalid': 'Please enter a valid date',
    // Boolean
    'boolean.required': 'You must accept this field',
    // Password
    'password.min': 'Password must be at least {min} characters',
    'password.max': 'Password must be at most {max} characters',
    'password.uppercase': 'Must contain at least one uppercase letter',
    'password.lowercase': 'Must contain at least one lowercase letter',
    'password.number': 'Must contain at least one number',
    'password.special': 'Must contain at least one special character',
    // Select
    'select.required': 'Please select an option',
    'select.invalid': 'Invalid option',
    // Multiselect
    'multiselect.min': 'Please select at least {min} options',
    'multiselect.max': 'You can select at most {max} options',
    // File
    'file.required': 'Please select a file',
    'file.maxSize': 'File size must be at most {maxSize}',
    'file.type': 'Invalid file type. Allowed: {types}',
    'file.acceptedTypes': 'Accepted file types: {types}',
    'file.acceptedType': 'Accepted file type: {type}',
    'file.acceptedExtensions': 'Accepted file extensions: {extensions}',
    'file.acceptedExtension': 'Accepted file extension: {extension}',
    'file.maxFiles': 'You can select at most {maxFiles} files',
    'file.acceptDescriptionImage': 'Images',
    'file.acceptDescriptionVideo': 'Videos',
    'file.acceptDescriptionAudio': 'Audios',
    'file.acceptDescriptionDocument': 'Document',
    'file.acceptDescriptionPdf': 'PDF',
    'file.acceptDescriptionWord': 'Word Documents',
    'file.acceptDescriptionExcel': 'Excel Documents',
    'file.dictionaryMeaning': 'File',
    // Array
    'array.min': 'Please add at least {min} items',
    'array.max': 'You can add at most {max} items',
    // Async
    'async.pending': 'Validating...',
    'async.error': 'Validation error',
    // TR Validators
    'tr.tckn': 'Please enter a valid Turkish ID number',
    'tr.vkn': 'Please enter a valid Tax ID number',
    'tr.iban': 'Please enter a valid IBAN',
    'tr.phone': 'Please enter a valid phone number',
    'tr.plate': 'Please enter a valid license plate',
    'tr.postalCode': 'Please enter a valid postal code',
    // Email
    'email.domain': 'Email must be from one of the following domains: {domains}',
    'email.disposable': 'Disposable email addresses are not allowed',
    'email.allowedDomains': 'Email must be from one of the following domains: {domains}',
    'email.blockedDomains': 'Email from the following domains are not allowed: {domains}',
    'email.blockedDomain': 'Email from the following this domain is not allowed: {domain}',
    'email.blockDisposable': 'Disposable email addresses are not allowed',
};
/**
 * TR: Varsayılan locale mesajları.
 * EN: Default locale messages.
 */
const DEFAULT_MESSAGES = {
    tr: TR_MESSAGES,
    en: EN_MESSAGES,
};
// =============================================================================
// TR: I18nService Class
// EN: I18nService Class
// =============================================================================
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
export class I18nService {
    static instance = null;
    messages;
    _locale;
    _fallbackLocale = 'tr';
    /**
     * TR: Mevcut locale signal'i.
     * EN: Current locale signal.
     */
    locale;
    /**
     * TR: Mevcut locale'in mesaj sözlüğü (computed).
     * EN: Current locale's message dictionary (computed).
     */
    currentMessages;
    constructor(initialLocale = 'tr') {
        this.messages = { ...DEFAULT_MESSAGES };
        this._locale = signal(initialLocale);
        this.locale = this._locale.asReadonly();
        this.currentMessages = computed(() => {
            const loc = this._locale();
            return this.messages[loc] ?? this.messages[this._fallbackLocale] ?? {};
        });
    }
    /**
     * TR: Singleton instance'ı döndürür.
     * EN: Returns singleton instance.
     */
    static getInstance(initialLocale) {
        if (!I18nService.instance) {
            I18nService.instance = new I18nService(initialLocale);
        }
        return I18nService.instance;
    }
    /**
     * TR: Singleton instance'ı sıfırlar (test için).
     * EN: Resets singleton instance (for testing).
     */
    static resetInstance() {
        I18nService.instance = null;
    }
    /**
     * TR: Mevcut locale'i değiştirir.
     * EN: Changes current locale.
     */
    setLocale(locale) {
        this._locale.set(locale);
    }
    /**
     * TR: Mevcut locale'i döndürür.
     * EN: Returns current locale.
     */
    getLocale() {
        return this._locale();
    }
    /**
     * TR: Yeni bir locale ekler veya mevcut olanı günceller.
     * EN: Adds a new locale or updates existing one.
     */
    addLocale(locale, messages) {
        this.messages[locale] = {
            ...this.messages[locale],
            ...messages,
        };
    }
    /**
     * TR: Belirli bir locale için mesaj ekler.
     * EN: Adds messages for a specific locale.
     */
    addMessages(locale, messages) {
        this.addLocale(locale, messages);
    }
    /**
     * TR: Belirli bir anahtar için çeviri döndürür.
     * EN: Returns translation for a specific key.
     *
     * @param key - TR: Mesaj anahtarı / EN: Message key
     * @param params - TR: Placeholder parametreleri / EN: Placeholder parameters
     * @returns TR: Çevrilmiş mesaj / EN: Translated message
     */
    t(key, params) {
        return this.translate(key, params);
    }
    /**
     * TR: Belirli bir anahtar için çeviri döndürür (uzun form).
     * EN: Returns translation for a specific key (long form).
     */
    translate(key, params) {
        const locale = this._locale();
        // TR: Önce mevcut locale'de ara
        // EN: First search in current locale
        let message = this.messages[locale]?.[key];
        // TR: Yoksa fallback locale'de ara
        // EN: If not found, search in fallback locale
        if (!message && locale !== this._fallbackLocale) {
            message = this.messages[this._fallbackLocale]?.[key];
        }
        // TR: Hâlâ yoksa key'i döndür
        // EN: If still not found, return key
        if (!message) {
            return key;
        }
        // TR: Parametreleri yerleştir
        // EN: Replace parameters
        if (params) {
            return this.interpolate(message, params);
        }
        return message;
    }
    /**
     * TR: Belirli bir locale için çeviri döndürür.
     * EN: Returns translation for a specific locale.
     */
    translateFor(locale, key, params) {
        let message = this.messages[locale]?.[key];
        if (!message) {
            message = this.messages[this._fallbackLocale]?.[key];
        }
        if (!message) {
            return key;
        }
        if (params) {
            return this.interpolate(message, params);
        }
        return message;
    }
    /**
     * TR: Mesaj içindeki placeholder'ları değerlerle değiştirir.
     * EN: Replaces placeholders in message with values.
     */
    interpolate(message, params) {
        return message.replace(/\{(\w+)\}/g, (_, key) => {
            const value = params[key];
            return value !== undefined ? String(value) : `{${key}}`;
        });
    }
    /**
     * TR: Desteklenen locale'lerin listesini döndürür.
     * EN: Returns list of supported locales.
     */
    getSupportedLocales() {
        return Object.keys(this.messages);
    }
    /**
     * TR: Bir locale'in desteklenip desteklenmediğini kontrol eder.
     * EN: Checks if a locale is supported.
     */
    isLocaleSupported(locale) {
        return locale in this.messages;
    }
    /**
     * TR: Bir mesaj anahtarının mevcut locale'de tanımlı olup olmadığını kontrol eder.
     * EN: Checks if a message key is defined in current locale.
     */
    hasKey(key) {
        const locale = this._locale();
        return !!(this.messages[locale]?.[key] || this.messages[this._fallbackLocale]?.[key]);
    }
}
// =============================================================================
// TR: Helper Functions
// EN: Helper Functions
// =============================================================================
/**
 * TR: Global I18n instance'ı döndürür.
 * EN: Returns global I18n instance.
 */
export function getI18n() {
    return I18nService.getInstance();
}
/**
 * TR: Hızlı çeviri fonksiyonu.
 * EN: Quick translation function.
 *
 * @example
 * ```typescript
 * const msg = t('string.min', { min: 3 });
 * ```
 */
export function t(key, params) {
    return I18nService.getInstance().t(key, params);
}
/**
 * TR: Locale'i değiştirir.
 * EN: Changes locale.
 */
export function setLocale(locale) {
    I18nService.getInstance().setLocale(locale);
}
/**
 * TR: Mevcut locale'i döndürür.
 * EN: Returns current locale.
 */
export function getLocale() {
    return I18nService.getInstance().getLocale();
}
/**
 * TR: Custom mesajlar ekler.
 * EN: Adds custom messages.
 */
export function addMessages(locale, messages) {
    I18nService.getInstance().addMessages(locale, messages);
}
/**
 * TR: Browser locale'ini algılar.
 * EN: Detects browser locale.
 */
export function detectBrowserLocale() {
    if (typeof navigator === 'undefined') {
        return 'en';
    }
    const browserLang = navigator.language?.split('-')[0]?.toLowerCase();
    if (browserLang && I18nService.getInstance().isLocaleSupported(browserLang)) {
        return browserLang;
    }
    return 'en';
}
/**
 * TR: Browser locale'ini otomatik olarak ayarlar.
 * EN: Automatically sets browser locale.
 */
export function useAutoLocale() {
    const locale = detectBrowserLocale();
    setLocale(locale);
    return locale;
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaTE4bi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9pMThuLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUEwQixNQUFNLGVBQWUsQ0FBQztBQTBIekUsZ0ZBQWdGO0FBQ2hGLHVCQUF1QjtBQUN2Qix1QkFBdUI7QUFDdkIsZ0ZBQWdGO0FBRWhGOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLFdBQVcsR0FBc0I7SUFDMUMsU0FBUztJQUNULFFBQVEsRUFBRSxvQkFBb0I7SUFDOUIsT0FBTyxFQUFFLGdCQUFnQjtJQUV6QixTQUFTO0lBQ1QsWUFBWSxFQUFFLGdDQUFnQztJQUM5QyxZQUFZLEVBQUUsa0NBQWtDO0lBQ2hELGNBQWMsRUFBRSxvQ0FBb0M7SUFDcEQsWUFBWSxFQUFFLHlCQUF5QjtJQUN2QyxnQkFBZ0IsRUFBRSxpQkFBaUI7SUFFbkMsU0FBUztJQUNULFlBQVksRUFBRSx1QkFBdUI7SUFDckMsWUFBWSxFQUFFLHlCQUF5QjtJQUN2QyxnQkFBZ0IsRUFBRSxvQkFBb0I7SUFDdEMsaUJBQWlCLEVBQUUsNEJBQTRCO0lBQy9DLGlCQUFpQixFQUFFLDRCQUE0QjtJQUUvQyxPQUFPO0lBQ1AsVUFBVSxFQUFFLG9DQUFvQztJQUNoRCxVQUFVLEVBQUUsbUNBQW1DO0lBQy9DLGNBQWMsRUFBRSwyQkFBMkI7SUFFM0MsVUFBVTtJQUNWLGtCQUFrQixFQUFFLG9DQUFvQztJQUV4RCxXQUFXO0lBQ1gsY0FBYyxFQUFFLHNDQUFzQztJQUN0RCxjQUFjLEVBQUUsd0NBQXdDO0lBQ3hELG9CQUFvQixFQUFFLGtDQUFrQztJQUN4RCxvQkFBb0IsRUFBRSxrQ0FBa0M7SUFDeEQsaUJBQWlCLEVBQUUsNkJBQTZCO0lBQ2hELGtCQUFrQixFQUFFLHFDQUFxQztJQUV6RCxTQUFTO0lBQ1QsaUJBQWlCLEVBQUUsNEJBQTRCO0lBQy9DLGdCQUFnQixFQUFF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QUFDLE1BQWtCLEVBQUUsUUFBMkI7SUFDdkUsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDLFdBQVcsQ0FBQyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFDNUQsQ0FBQztBQUVEOzs7R0FHRztBQUNILE1BQU0sVUFBVSxtQkFBbUI7SUFDL0IsSUFBSSxPQUFPLFNBQVMsS0FBSyxXQUFXLEVBQUUsQ0FBQztRQUNuQyxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQsTUFBTSxXQUFXLEdBQUcsU0FBUyxDQUFDLFFBQVEsRUFBRSxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsV0FBVyxFQUFFLENBQUM7SUFFckUsSUFBSSxXQUFXLElBQUksV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDLGlCQUFpQixDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7UUFDMUUsT0FBTyxXQUFXLENBQUM7SUFDdkIsQ0FBQztJQUVELE9BQU8sSUFBSSxDQUFDO0FBQ2hCLENBQUM7QUFFRDs7O0dBR0c7QUFDSCxNQUFNLFVBQVUsYUFBYTtJQUN6QixNQUFNLE1BQU0sR0FBRyxtQkFBbUIsRUFBRSxDQUFDO0lBQ3JDLFNBQVMsQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNsQixPQUFPLE1BQU0sQ0FBQztBQUNsQixDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgc2lnbmFsLCBjb21wdXRlZCwgU2lnbmFsLCBXcml0YWJsZVNpZ25hbCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBWYWxpZGFzeW9uIG1lc2FqbGFyxLEgacOnaW4gw6dva2x1IGRpbCAoaTE4bikgZGVzdGXEn2kuXG4gKiBTaWduYWwtYmFzZWQgcmVha3RpZiBsb2NhbGUgecO2bmV0aW1pIHNhxJ9sYXIuXG4gKlxuICogRU46IE11bHRpLWxhbmd1YWdlIChpMThuKSBzdXBwb3J0IGZvciB2YWxpZGF0aW9uIG1lc3NhZ2VzLlxuICogUHJvdmlkZXMgU2lnbmFsLWJhc2VkIHJlYWN0aXZlIGxvY2FsZSBtYW5hZ2VtZW50LlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFR5cGVzICYgSW50ZXJmYWNlc1xuLy8gRU46IFR5cGVzICYgSW50ZXJmYWNlc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogRGVzdGVrbGVuZW4gbG9jYWxlIGtvZGxhcsSxLlxuICogRU46IFN1cHBvcnRlZCBsb2NhbGUgY29kZXMuXG4gKi9cbmV4cG9ydCB0eXBlIExvY2FsZUNvZGUgPSAndHInIHwgJ2VuJyB8IHN0cmluZztcblxuLyoqXG4gKiBUUjogVmFsaWRhc3lvbiBtZXNhaiBhbmFodGFybGFyxLEuXG4gKiBFTjogVmFsaWRhdGlvbiBtZXNzYWdlIGtleXMuXG4gKi9cbmV4cG9ydCB0eXBlIFZhbGlkYXRpb25NZXNzYWdlS2V5ID1cbi8vIENvbW1vblxuICAgIHwgJ3JlcXVpcmVkJ1xuICAgIHwgJ2ludmFsaWQnXG4gICAgLy8gU3RyaW5nXG4gICAgfCAnc3RyaW5nLm1pbidcbiAgICB8ICdzdHJpbmcubWF4J1xuICAgIHwgJ3N0cmluZy5lbWFpbCdcbiAgICB8ICdzdHJpbmcudXJsJ1xuICAgIHwgJ3N0cmluZy5wYXR0ZXJuJ1xuICAgIC8vIE51bWJlclxuICAgIHwgJ251bWJlci5taW4nXG4gICAgfCAnbnVtYmVyLm1heCdcbiAgICB8ICdudW1iZXIuaW50ZWdlcidcbiAgICB8ICdudW1iZXIucG9zaXRpdmUnXG4gICAgfCAnbnVtYmVyLm5lZ2F0aXZlJ1xuICAgIC8vIERhdGVcbiAgICB8ICdkYXRlLm1pbidcbiAgICB8ICdkYXRlLm1heCdcbiAgICB8ICdkYXRlLmludmFsaWQnXG4gICAgLy8gQm9vbGVhblxuICAgIHwgJ2Jvb2xlYW4ucmVxdWlyZWQnXG4gICAgLy8gUGFzc3dvcmRcbiAgICB8ICdwYXNzd29yZC5taW4nXG4gICAgfCAncGFzc3dvcmQubWF4J1xuICAgIHwgJ3Bhc3N3b3JkLnVwcGVyY2FzZSdcbiAgICB8ICdwYXNzd29yZC5sb3dlcmNhc2UnXG4gICAgfCAncGFzc3dvcmQubnVtYmVyJ1xuICAgIHwgJ3Bhc3N3b3JkLnNwZWNpYWwnXG4gICAgLy8gU2VsZWN0XG4gICAgfCAnc2VsZWN0LnJlcXVpcmVkJ1xuICAgIHwgJ3NlbGVjdC5pbnZhbGlkJ1xuICAgIC8vIE11bHRpc2VsZWN0XG4gICAgfCAnbXVsdGlzZWxlY3QubWluJ1xuICAgIHwgJ211bHRpc2VsZWN0Lm1heCdcbiAgICAvLyBGaWxlXG4gICAgfCAnZmlsZS5yZXF1aXJlZCdcbiAgICB8ICdmaWxlLm1heFNpemUnXG4gICAgfCAnZmlsZS50eXBlJ1xuICAgIHwgJ2ZpbGUuYWNjZXB0ZWRUeXBlcydcbiAgICB8ICdmaWxlLmFjY2VwdGVkVHlwZSdcbiAgICB8ICdmaWxlLmFjY2VwdGVkRXh0ZW5zaW9ucydcbiAgICB8ICdmaWxlLmFjY2VwdGVkRXh0ZW5zaW9uJ1xuICAgIHwgJ2ZpbGUubWF4RmlsZXMnXG4gICAgfCAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkltYWdlJ1xuICAgIHwgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25WaWRlbydcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uQXVkaW8nXG4gICAgfCAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkRvY3VtZW50J1xuICAgIHwgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25QZGYnXG4gICAgfCAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbldvcmQnXG4gICAgfCAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkV4Y2VsJ1xuICAgIHwgJ2ZpbGUuZGljdGlvbmFyeU1lYW5pbmcnXG4gICAgLy8gQXJyYXlcbiAgICB8ICdhcnJheS5taW4nXG4gICAgfCAnYXJyYXkubWF4J1xuICAgIC8vIEFzeW5jXG4gICAgfCAnYXN5bmMucGVuZGluZydcbiAgICB8ICdhc3luYy5lcnJvcidcbiAgICAvLyBUUiBWYWxpZGF0b3JzXG4gICAgfCAndHIudGNrbidcbiAgICB8ICd0ci52a24nXG4gICAgfCAndHIuaWJhbidcbiAgICB8ICd0ci5waG9uZSdcbiAgICB8ICd0ci5wbGF0ZSdcbiAgICB8ICd0ci5wb3N0YWxDb2RlJ1xuICAgIC8vIEVtYWlsXG4gICAgfCAnZW1haWwuZG9tYWluJ1xuICAgIHwgJ2VtYWlsLmRpc3Bvc2FibGUnXG4gICAgfCAnZW1haWwuYWxsb3dlZERvbWFpbnMnXG4gICAgfCAnZW1haWwuYmxvY2tlZERvbWFpbnMnXG4gICAgfCAnZW1haWwuYmxvY2tlZERvbWFpbidcbiAgICB8ICdlbWFpbC5ibG9ja0Rpc3Bvc2FibGUnXG4gICAgLy8gQ3VzdG9tXG4gICAgfCBzdHJpbmc7XG5cbi8qKlxuICogVFI6IE1lc2FqIHBhcmFtZXRyZWxlcmkgdGlwaS5cbiAqIEVOOiBNZXNzYWdlIHBhcmFtZXRlcnMgdHlwZS5cbiAqL1xuZXhwb3J0IHR5cGUgTWVzc2FnZVBhcmFtcyA9IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj47XG5cbi8qKlxuICogVFI6IEJpciBsb2NhbGUgacOnaW4gbWVzYWogc8O2emzDvMSfw7wuXG4gKiBFTjogTWVzc2FnZSBkaWN0aW9uYXJ5IGZvciBhIGxvY2FsZS5cbiAqL1xuZXhwb3J0IHR5cGUgTWVzc2FnZURpY3Rpb25hcnkgPSBQYXJ0aWFsPFJlY29yZDxWYWxpZGF0aW9uTWVzc2FnZUtleSwgc3RyaW5nPj47XG5cbi8qKlxuICogVFI6IFTDvG0gbG9jYWxlJ2xlciBpw6dpbiBtZXNhaiBoYXJpdGFzxLEuXG4gKiBFTjogTWVzc2FnZSBtYXAgZm9yIGFsbCBsb2NhbGVzLlxuICovXG5leHBvcnQgdHlwZSBMb2NhbGVNZXNzYWdlcyA9IFJlY29yZDxMb2NhbGVDb2RlLCBNZXNzYWdlRGljdGlvbmFyeT47XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogRGVmYXVsdCBNZXNzYWdlc1xuLy8gRU46IERlZmF1bHQgTWVzc2FnZXNcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFTDvHJrw6dlIHZhcnNhecSxbGFuIG1lc2FqbGFyLlxuICogRU46IFR1cmtpc2ggZGVmYXVsdCBtZXNzYWdlcy5cbiAqL1xuZXhwb3J0IGNvbnN0IFRSX01FU1NBR0VTOiBNZXNzYWdlRGljdGlvbmFyeSA9IHtcbiAgICAvLyBDb21tb25cbiAgICByZXF1aXJlZDogJ0J1IGFsYW4gem9ydW5sdWR1cicsXG4gICAgaW52YWxpZDogJ0dlw6dlcnNpeiBkZcSfZXInLFxuXG4gICAgLy8gU3RyaW5nXG4gICAgJ3N0cmluZy5taW4nOiAnRW4gYXoge21pbn0ga2FyYWt0ZXIgb2xtYWzEsWTEsXInLFxuICAgICdzdHJpbmcubWF4JzogJ0VuIGZhemxhIHttYXh9IGthcmFrdGVyIG9sYWJpbGlyJyxcbiAgICAnc3RyaW5nLmVtYWlsJzogJ0dlw6dlcmxpIGJpciBlLXBvc3RhIGFkcmVzaSBnaXJpbml6JyxcbiAgICAnc3RyaW5nLnVybCc6ICdHZcOnZXJsaSBiaXIgVVJMIGdpcmluaXonLFxuICAgICdzdHJpbmcucGF0dGVybic6ICdHZcOnZXJzaXogZm9ybWF0JyxcblxuICAgIC8vIE51bWJlclxuICAgICdudW1iZXIubWluJzogJ0VuIGF6IHttaW59IG9sbWFsxLFkxLFyJyxcbiAgICAnbnVtYmVyLm1heCc6ICdFbiBmYXpsYSB7bWF4fSBvbGFiaWxpcicsXG4gICAgJ251bWJlci5pbnRlZ2VyJzogJ1RhbSBzYXnEsSBvbG1hbMSxZMSxcicsXG4gICAgJ251bWJlci5wb3NpdGl2ZSc6ICdQb3ppdGlmIGJpciBzYXnEsSBvbG1hbMSxZMSxcicsXG4gICAgJ251bWJlci5uZWdhdGl2ZSc6ICdOZWdhdGlmIGJpciBzYXnEsSBvbG1hbMSxZMSxcicsXG5cbiAgICAvLyBEYXRlXG4gICAgJ2RhdGUubWluJzogJ1RhcmloIHttaW59IHZleWEgc29ucmFzxLEgb2xtYWzEsWTEsXInLFxuICAgICdkYXRlLm1heCc6ICdUYXJpaCB7bWF4fSB2ZXlhIMO2bmNlc2kgb2xtYWzEsWTEsXInLFxuICAgICdkYXRlLmludmFsaWQnOiAnR2XDp2VybGkgYmlyIHRhcmloIGdpcmluaXonLFxuXG4gICAgLy8gQm9vbGVhblxuICAgICdib29sZWFuLnJlcXVpcmVkJzogJ0J1IGFsYW7EsSBvbmF5bGFtYW7EsXogZ2VyZWttZWt0ZWRpcicsXG5cbiAgICAvLyBQYXNzd29yZFxuICAgICdwYXNzd29yZC5taW4nOiAnxZ5pZnJlIGVuIGF6IHttaW59IGthcmFrdGVyIG9sbWFsxLFkxLFyJyxcbiAgICAncGFzc3dvcmQubWF4JzogJ8WeaWZyZSBlbiBmYXpsYSB7bWF4fSBrYXJha3RlciBvbGFiaWxpcicsXG4gICAgJ3Bhc3N3b3JkLnVwcGVyY2FzZSc6ICdFbiBheiBiaXIgYsO8ecO8ayBoYXJmIGnDp2VybWVsaWRpcicsXG4gICAgJ3Bhc3N3b3JkLmxvd2VyY2FzZSc6ICdFbiBheiBiaXIga8O8w6fDvGsgaGFyZiBpw6dlcm1lbGlkaXInLFxuICAgICdwYXNzd29yZC5udW1iZXInOiAnRW4gYXogYmlyIHJha2FtIGnDp2VybWVsaWRpcicsXG4gICAgJ3Bhc3N3b3JkLnNwZWNpYWwnOiAnRW4gYXogYmlyIMO2emVsIGthcmFrdGVyIGnDp2VybWVsaWRpcicsXG5cbiAgICAvLyBTZWxlY3RcbiAgICAnc2VsZWN0LnJlcXVpcmVkJzogJ0zDvHRmZW4gYmlyIHNlw6dlbmVrIHNlw6dpbml6JyxcbiAgICAnc2VsZWN0LmludmFsaWQnOiAnR2XDp2Vyc2l6IHNlw6dlbmVrJyxcblxuICAgIC8vIE11bHRpc2VsZWN0XG4gICAgJ211bHRpc2VsZWN0Lm1pbic6ICdFbiBheiB7bWlufSBzZcOnZW5layBzZcOnbWVsaXNpbml6JyxcbiAgICAnbXVsdGlzZWxlY3QubWF4JzogJ0VuIGZhemxhIHttYXh9IHNlw6dlbmVrIHNlw6dlYmlsaXJzaW5peicsXG5cbiAgICAvLyBGaWxlXG4gICAgJ2ZpbGUucmVxdWlyZWQnOiAnTMO8dGZlbiBiaXIgZG9zeWEgc2XDp2luaXonLFxuICAgICdmaWxlLm1heFNpemUnOiAnRG9zeWEgYm95dXR1IGVuIGZhemxhIHttYXhTaXplfSBvbGFiaWxpcicsXG4gICAgJ2ZpbGUudHlwZSc6ICdHZcOnZXJzaXogZG9zeWEgdMO8csO8LiDEsHppbiB2ZXJpbGVuOiB7dHlwZXN9JyxcbiAgICAnZmlsZS5hY2NlcHRlZFR5cGVzJzogJ8SwemluIHZlcmlsZW4gZG9zeWEgdMO8cmxlcmk6IHt0eXBlc30nLFxuICAgICdmaWxlLmFjY2VwdGVkVHlwZSc6ICfEsHppbiB2ZXJpbGVuIGRvc3lhIHTDvHLDvDoge3R5cGV9JyxcbiAgICAnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbnMnOiAnxLB6aW4gdmVyaWxlbiBkb3N5YSB1emFudMSxbGFyxLE6IHtleHRlbnNpb25zfScsXG4gICAgJ2ZpbGUuYWNjZXB0ZWRFeHRlbnNpb24nOiAnxLB6aW4gdmVyaWxlbiBkb3N5YSB1emFudMSxc8SxOiB7ZXh0ZW5zaW9ufScsXG4gICAgJ2ZpbGUubWF4RmlsZXMnOiAnRW4gZmF6bGEge21heEZpbGVzfSBkb3N5YSBzZcOnZWJpbGlyc2luaXonLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uSW1hZ2UnOiAnUmVzaW1sZXInLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uVmlkZW8nOiAnVmlkZW9sYXInLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uQXVkaW8nOiAnU2VzbGVyJyxcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkRvY3VtZW50JzogJ0TDtmvDvG1hbicsXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25QZGYnOiAnUERGJyxcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbldvcmQnOiAnV29yZCBCZWxnZWxlcmknLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnOiAnRXhjZWwgQmVsZ2VsZXJpJyxcbiAgICAnZmlsZS5kaWN0aW9uYXJ5TWVhbmluZyc6ICdEb3N5YScsXG5cbiAgICAvLyBBcnJheVxuICAgICdhcnJheS5taW4nOiAnRW4gYXoge21pbn0gw7bEn2UgZWtsZW1lbGlzaW5peicsXG4gICAgJ2FycmF5Lm1heCc6ICdFbiBmYXpsYSB7bWF4fSDDtsSfZSBla2xleWViaWxpcnNpbml6JyxcblxuICAgIC8vIEFzeW5jXG4gICAgJ2FzeW5jLnBlbmRpbmcnOiAnRG/En3J1bGFuxLF5b3IuLi4nLFxuICAgICdhc3luYy5lcnJvcic6ICdEb8SfcnVsYW1hIGhhdGFzxLEnLFxuXG4gICAgLy8gVFIgVmFsaWRhdG9yc1xuICAgICd0ci50Y2tuJzogJ0dlw6dlcmxpIGJpciBULkMuIEtpbWxpayBOdW1hcmFzxLEgZ2lyaW5peicsXG4gICAgJ3RyLnZrbic6ICdHZcOnZXJsaSBiaXIgVmVyZ2kgS2ltbGlrIE51bWFyYXPEsSBnaXJpbml6JyxcbiAgICAndHIuaWJhbic6ICdHZcOnZXJsaSBiaXIgSUJBTiBnaXJpbml6JyxcbiAgICAndHIucGhvbmUnOiAnR2XDp2VybGkgYmlyIHRlbGVmb24gbnVtYXJhc8SxIGdpcmluaXonLFxuICAgICd0ci5wbGF0ZSc6ICdHZcOnZXJsaSBiaXIgcGxha2EgZ2lyaW5peicsXG4gICAgJ3RyLnBvc3RhbENvZGUnOiAnR2XDp2VybGkgYmlyIHBvc3RhIGtvZHUgZ2lyaW5peicsXG5cbiAgICAvLyBFbWFpbFxuICAgICdlbWFpbC5kb21haW4nOiAnRS1wb3N0YSB5YWxuxLF6Y2EgxZ91IGRvbWFpbmxlcmRlbiBiaXJpIG9sbWFsxLFkxLFyOiB7ZG9tYWluc30nLFxuICAgICdlbWFpbC5kaXNwb3NhYmxlJzogJ1RlayBrdWxsYW7EsW1sxLFrIGUtcG9zdGEgYWRyZXNsZXJpIGthYnVsIGVkaWxtaXlvcicsXG4gICAgJ2VtYWlsLmFsbG93ZWREb21haW5zJzogJ0UtcG9zdGEgeWFsbsSxemNhIMWfdSBkb21haW5sZXJkZW4gYmlyaSBvbG1hbMSxZMSxcjoge2RvbWFpbnN9JyxcbiAgICAnZW1haWwuYmxvY2tlZERvbWFpbnMnOiAnQcWfYcSfxLFkYWtpIGRvbWFpbmxlcmRlbiBlLXBvc3RhIGthYnVsIGVkaWxtaXlvcjoge2RvbWFpbnN9JyxcbiAgICAnZW1haWwuYmxvY2tlZERvbWFpbic6ICdCdSBkb21haW5kZW4gZS1wb3N0YSBrYWJ1bCBlZGlsbWl5b3I6IHtkb21haW59JyxcbiAgICAnZW1haWwuYmxvY2tEaXNwb3NhYmxlJzogJ1RlayBrdWxsYW7EsW1sxLFrIGUtcG9zdGEgYWRyZXNsZXJpIGthYnVsIGVkaWxtaXlvcicsXG59O1xuXG4vKipcbiAqIFRSOiDEsG5naWxpemNlIHZhcnNhecSxbGFuIG1lc2FqbGFyLlxuICogRU46IEVuZ2xpc2ggZGVmYXVsdCBtZXNzYWdlcy5cbiAqL1xuZXhwb3J0IGNvbnN0IEVOX01FU1NBR0VTOiBNZXNzYWdlRGljdGlvbmFyeSA9IHtcbiAgICAvLyBDb21tb25cbiAgICByZXF1aXJlZDogJ1RoaXMgZmllbGQgaXMgcmVxdWlyZWQnLFxuICAgIGludmFsaWQ6ICdJbnZhbGlkIHZhbHVlJyxcblxuICAgIC8vIFN0cmluZ1xuICAgICdzdHJpbmcubWluJzogJ011c3QgYmUgYXQgbGVhc3Qge21pbn0gY2hhcmFjdGVycycsXG4gICAgJ3N0cmluZy5tYXgnOiAnTXVzdCBiZSBhdCBtb3N0IHttYXh9IGNoYXJhY3RlcnMnLFxuICAgICdzdHJpbmcuZW1haWwnOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgZW1haWwgYWRkcmVzcycsXG4gICAgJ3N0cmluZy51cmwnOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgVVJMJyxcbiAgICAnc3RyaW5nLnBhdHRlcm4nOiAnSW52YWxpZCBmb3JtYXQnLFxuXG4gICAgLy8gTnVtYmVyXG4gICAgJ251bWJlci5taW4nOiAnTXVzdCBiZSBhdCBsZWFzdCB7bWlufScsXG4gICAgJ251bWJlci5tYXgnOiAnTXVzdCBiZSBhdCBtb3N0IHttYXh9JyxcbiAgICAnbnVtYmVyLmludGVnZXInOiAnTXVzdCBiZSBhbiBpbnRlZ2VyJyxcbiAgICAnbnVtYmVyLnBvc2l0aXZlJzogJ011c3QgYmUgYSBwb3NpdGl2ZSBudW1iZXInLFxuICAgICdudW1iZXIubmVnYXRpdmUnOiAnTXVzdCBiZSBhIG5lZ2F0aXZlIG51bWJlcicsXG5cbiAgICAvLyBEYXRlXG4gICAgJ2RhdGUubWluJzogJ0RhdGUgbXVzdCBiZSB7bWlufSBvciBsYXRlcicsXG4gICAgJ2RhdGUubWF4JzogJ0RhdGUgbXVzdCBiZSB7bWF4fSBvciBlYXJsaWVyJyxcbiAgICAnZGF0ZS5pbnZhbGlkJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIGRhdGUnLFxuXG4gICAgLy8gQm9vbGVhblxuICAgICdib29sZWFuLnJlcXVpcmVkJzogJ1lvdSBtdXN0IGFjY2VwdCB0aGlzIGZpZWxkJyxcblxuICAgIC8vIFBhc3N3b3JkXG4gICAgJ3Bhc3N3b3JkLm1pbic6ICdQYXNzd29yZCBtdXN0IGJlIGF0IGxlYXN0IHttaW59IGNoYXJhY3RlcnMnLFxuICAgICdwYXNzd29yZC5tYXgnOiAnUGFzc3dvcmQgbXVzdCBiZSBhdCBtb3N0IHttYXh9IGNoYXJhY3RlcnMnLFxuICAgICdwYXNzd29yZC51cHBlcmNhc2UnOiAnTXVzdCBjb250YWluIGF0IGxlYXN0IG9uZSB1cHBlcmNhc2UgbGV0dGVyJyxcbiAgICAncGFzc3dvcmQubG93ZXJjYXNlJzogJ011c3QgY29udGFpbiBhdCBsZWFzdCBvbmUgbG93ZXJjYXNlIGxldHRlcicsXG4gICAgJ3Bhc3N3b3JkLm51bWJlcic6ICdNdXN0IGNvbnRhaW4gYXQgbGVhc3Qgb25lIG51bWJlcicsXG4gICAgJ3Bhc3N3b3JkLnNwZWNpYWwnOiAnTXVzdCBjb250YWluIGF0IGxlYXN0IG9uZSBzcGVjaWFsIGNoYXJhY3RlcicsXG5cbiAgICAvLyBTZWxlY3RcbiAgICAnc2VsZWN0LnJlcXVpcmVkJzogJ1BsZWFzZSBzZWxlY3QgYW4gb3B0aW9uJyxcbiAgICAnc2VsZWN0LmludmFsaWQnOiAnSW52YWxpZCBvcHRpb24nLFxuXG4gICAgLy8gTXVsdGlzZWxlY3RcbiAgICAnbXVsdGlzZWxlY3QubWluJzogJ1BsZWFzZSBzZWxlY3QgYXQgbGVhc3Qge21pbn0gb3B0aW9ucycsXG4gICAgJ211bHRpc2VsZWN0Lm1heCc6ICdZb3UgY2FuIHNlbGVjdCBhdCBtb3N0IHttYXh9IG9wdGlvbnMnLFxuXG4gICAgLy8gRmlsZVxuICAgICdmaWxlLnJlcXVpcmVkJzogJ1BsZWFzZSBzZWxlY3QgYSBmaWxlJyxcbiAgICAnZmlsZS5tYXhTaXplJzogJ0ZpbGUgc2l6ZSBtdXN0IGJlIGF0IG1vc3Qge21heFNpemV9JyxcbiAgICAnZmlsZS50eXBlJzogJ0ludmFsaWQgZmlsZSB0eXBlLiBBbGxvd2VkOiB7dHlwZXN9JyxcbiAgICAnZmlsZS5hY2NlcHRlZFR5cGVzJzogJ0FjY2VwdGVkIGZpbGUgdHlwZXM6IHt0eXBlc30nLFxuICAgICdmaWxlLmFjY2VwdGVkVHlwZSc6ICdBY2NlcHRlZCBmaWxlIHR5cGU6IHt0eXBlfScsXG4gICAgJ2ZpbGUuYWNjZXB0ZWRFeHRlbnNpb25zJzogJ0FjY2VwdGVkIGZpbGUgZXh0ZW5zaW9uczoge2V4dGVuc2lvbnN9JyxcbiAgICAnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbic6ICdBY2NlcHRlZCBmaWxlIGV4dGVuc2lvbjoge2V4dGVuc2lvbn0nLFxuICAgICdmaWxlLm1heEZpbGVzJzogJ1lvdSBjYW4gc2VsZWN0IGF0IG1vc3Qge21heEZpbGVzfSBmaWxlcycsXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25JbWFnZSc6ICdJbWFnZXMnLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uVmlkZW8nOiAnVmlkZW9zJyxcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkF1ZGlvJzogJ0F1ZGlvcycsXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25Eb2N1bWVudCc6ICdEb2N1bWVudCcsXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25QZGYnOiAnUERGJyxcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbldvcmQnOiAnV29yZCBEb2N1bWVudHMnLFxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnOiAnRXhjZWwgRG9jdW1lbnRzJyxcbiAgICAnZmlsZS5kaWN0aW9uYXJ5TWVhbmluZyc6ICdGaWxlJyxcblxuICAgIC8vIEFycmF5XG4gICAgJ2FycmF5Lm1pbic6ICdQbGVhc2UgYWRkIGF0IGxlYXN0IHttaW59IGl0ZW1zJyxcbiAgICAnYXJyYXkubWF4JzogJ1lvdSBjYW4gYWRkIGF0IG1vc3Qge21heH0gaXRlbXMnLFxuXG4gICAgLy8gQXN5bmNcbiAgICAnYXN5bmMucGVuZGluZyc6ICdWYWxpZGF0aW5nLi4uJyxcbiAgICAnYXN5bmMuZXJyb3InOiAnVmFsaWRhdGlvbiBlcnJvcicsXG5cbiAgICAvLyBUUiBWYWxpZGF0b3JzXG4gICAgJ3RyLnRja24nOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgVHVya2lzaCBJRCBudW1iZXInLFxuICAgICd0ci52a24nOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgVGF4IElEIG51bWJlcicsXG4gICAgJ3RyLmliYW4nOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgSUJBTicsXG4gICAgJ3RyLnBob25lJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIHBob25lIG51bWJlcicsXG4gICAgJ3RyLnBsYXRlJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIGxpY2Vuc2UgcGxhdGUnLFxuICAgICd0ci5wb3N0YWxDb2RlJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIHBvc3RhbCBjb2RlJyxcblxuICAgIC8vIEVtYWlsXG4gICAgJ2VtYWlsLmRvbWFpbic6ICdFbWFpbCBtdXN0IGJlIGZyb20gb25lIG9mIHRoZSBmb2xsb3dpbmcgZG9tYWluczoge2RvbWFpbnN9JyxcbiAgICAnZW1haWwuZGlzcG9zYWJsZSc6ICdEaXNwb3NhYmxlIGVtYWlsIGFkZHJlc3NlcyBhcmUgbm90IGFsbG93ZWQnLFxuICAgICdlbWFpbC5hbGxvd2VkRG9tYWlucyc6ICdFbWFpbCBtdXN0IGJlIGZyb20gb25lIG9mIHRoZSBmb2xsb3dpbmcgZG9tYWluczoge2RvbWFpbnN9JyxcbiAgICAnZW1haWwuYmxvY2tlZERvbWFpbnMnOiAnRW1haWwgZnJvbSB0aGUgZm9sbG93aW5nIGRvbWFpbnMgYXJlIG5vdCBhbGxvd2VkOiB7ZG9tYWluc30nLFxuICAgICdlbWFpbC5ibG9ja2VkRG9tYWluJzogJ0VtYWlsIGZyb20gdGhlIGZvbGxvd2luZyB0aGlzIGRvbWFpbiBpcyBub3QgYWxsb3dlZDoge2RvbWFpbn0nLFxuICAgICdlbWFpbC5ibG9ja0Rpc3Bvc2FibGUnOiAnRGlzcG9zYWJsZSBlbWFpbCBhZGRyZXNzZXMgYXJlIG5vdCBhbGxvd2VkJyxcbn07XG5cbi8qKlxuICogVFI6IFZhcnNhecSxbGFuIGxvY2FsZSBtZXNhamxhcsSxLlxuICogRU46IERlZmF1bHQgbG9jYWxlIG1lc3NhZ2VzLlxuICovXG5jb25zdCBERUZBVUxUX01FU1NBR0VTOiBMb2NhbGVNZXNzYWdlcyA9IHtcbiAgICB0cjogVFJfTUVTU0FHRVMsXG4gICAgZW46IEVOX01FU1NBR0VTLFxufTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBJMThuU2VydmljZSBDbGFzc1xuLy8gRU46IEkxOG5TZXJ2aWNlIENsYXNzXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBWYWxpZGFzeW9uIG1lc2FqbGFyxLEgacOnaW4gw6dva2x1IGRpbCBzZXJ2aXNpLlxuICpcbiAqIMOWemVsbGlrbGVyOlxuICogLSBTaWduYWwtYmFzZWQgcmVha3RpZiBsb2NhbGUgecO2bmV0aW1pXG4gKiAtIFBsYWNlaG9sZGVyIGRlc3RlxJ9pICh7bWlufSwge21heH0gZ2liaSlcbiAqIC0gQ3VzdG9tIGxvY2FsZSBla2xlbWVcbiAqIC0gRmFsbGJhY2sgbWVrYW5pem1hc8SxIChlbiAtPiB0ciAtPiBrZXkpXG4gKiAtIFNpbmdsZXRvbiBwYXR0ZXJuXG4gKlxuICogRU46IE11bHRpLWxhbmd1YWdlIHNlcnZpY2UgZm9yIHZhbGlkYXRpb24gbWVzc2FnZXMuXG4gKlxuICogRmVhdHVyZXM6XG4gKiAtIFNpZ25hbC1iYXNlZCByZWFjdGl2ZSBsb2NhbGUgbWFuYWdlbWVudFxuICogLSBQbGFjZWhvbGRlciBzdXBwb3J0ICh7bWlufSwge21heH0sIGV0Yy4pXG4gKiAtIEN1c3RvbSBsb2NhbGUgYWRkaXRpb25cbiAqIC0gRmFsbGJhY2sgbWVjaGFuaXNtIChlbiAtPiB0ciAtPiBrZXkpXG4gKiAtIFNpbmdsZXRvbiBwYXR0ZXJuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIFNpbmdsZXRvbiBpbnN0YW5jZVxuICogY29uc3QgaTE4biA9IEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCk7XG4gKlxuICogLy8gTG9jYWxlIGRlxJ9pxZ90aXJcbiAqIGkxOG4uc2V0TG9jYWxlKCdlbicpO1xuICpcbiAqIC8vIE1lc2FqIGFsXG4gKiBjb25zdCBtc2cgPSBpMThuLnQoJ3N0cmluZy5taW4nLCB7IG1pbjogMyB9KTtcbiAqIC8vIFwiTXVzdCBiZSBhdCBsZWFzdCAzIGNoYXJhY3RlcnNcIlxuICpcbiAqIC8vIEN1c3RvbSBsb2NhbGUgZWtsZVxuICogaTE4bi5hZGRMb2NhbGUoJ2RlJywge1xuICogICByZXF1aXJlZDogJ0RpZXNlcyBGZWxkIGlzdCBlcmZvcmRlcmxpY2gnLFxuICogICAnc3RyaW5nLm1pbic6ICdNaW5kZXN0ZW5zIHttaW59IFplaWNoZW4gZXJmb3JkZXJsaWNoJ1xuICogfSk7XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGNsYXNzIEkxOG5TZXJ2aWNlIHtcbiAgICBwcml2YXRlIHN0YXRpYyBpbnN0YW5jZTogSTE4blNlcnZpY2UgfCBudWxsID0gbnVsbDtcblxuICAgIHByaXZhdGUgcmVhZG9ubHkgbWVzc2FnZXM6IExvY2FsZU1lc3NhZ2VzO1xuICAgIHByaXZhdGUgcmVhZG9ubHkgX2xvY2FsZTogV3JpdGFibGVTaWduYWw8TG9jYWxlQ29kZT47XG4gICAgcHJpdmF0ZSByZWFkb25seSBfZmFsbGJhY2tMb2NhbGU6IExvY2FsZUNvZGUgPSAndHInO1xuXG4gICAgLyoqXG4gICAgICogVFI6IE1ldmN1dCBsb2NhbGUgc2lnbmFsJ2kuXG4gICAgICogRU46IEN1cnJlbnQgbG9jYWxlIHNpZ25hbC5cbiAgICAgKi9cbiAgICByZWFkb25seSBsb2NhbGU6IFNpZ25hbDxMb2NhbGVDb2RlPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBNZXZjdXQgbG9jYWxlJ2luIG1lc2FqIHPDtnpsw7zEn8O8IChjb21wdXRlZCkuXG4gICAgICogRU46IEN1cnJlbnQgbG9jYWxlJ3MgbWVzc2FnZSBkaWN0aW9uYXJ5IChjb21wdXRlZCkuXG4gICAgICovXG4gICAgcmVhZG9ubHkgY3VycmVudE1lc3NhZ2VzOiBTaWduYWw8TWVzc2FnZURpY3Rpb25hcnk+O1xuXG4gICAgcHJpdmF0ZSBjb25zdHJ1Y3Rvcihpbml0aWFsTG9jYWxlOiBMb2NhbGVDb2RlID0gJ3RyJykge1xuICAgICAgICB0aGlzLm1lc3NhZ2VzID0geyAuLi5ERUZBVUxUX01FU1NBR0VTIH07XG4gICAgICAgIHRoaXMuX2xvY2FsZSA9IHNpZ25hbChpbml0aWFsTG9jYWxlKTtcbiAgICAgICAgdGhpcy5sb2NhbGUgPSB0aGlzLl9sb2NhbGUuYXNSZWFkb25seSgpO1xuXG4gICAgICAgIHRoaXMuY3VycmVudE1lc3NhZ2VzID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgbG9jID0gdGhpcy5fbG9jYWxlKCk7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5tZXNzYWdlc1tsb2NdID8/IHRoaXMubWVzc2FnZXNbdGhpcy5fZmFsbGJhY2tMb2NhbGVdID8/IHt9O1xuICAgICAgICB9KTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2luZ2xldG9uIGluc3RhbmNlJ8SxIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIHNpbmdsZXRvbiBpbnN0YW5jZS5cbiAgICAgKi9cbiAgICBzdGF0aWMgZ2V0SW5zdGFuY2UoaW5pdGlhbExvY2FsZT86IExvY2FsZUNvZGUpOiBJMThuU2VydmljZSB7XG4gICAgICAgIGlmICghSTE4blNlcnZpY2UuaW5zdGFuY2UpIHtcbiAgICAgICAgICAgIEkxOG5TZXJ2aWNlLmluc3RhbmNlID0gbmV3IEkxOG5TZXJ2aWNlKGluaXRpYWxMb2NhbGUpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBJMThuU2VydmljZS5pbnN0YW5jZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2luZ2xldG9uIGluc3RhbmNlJ8SxIHPEsWbEsXJsYXIgKHRlc3QgacOnaW4pLlxuICAgICAqIEVOOiBSZXNldHMgc2luZ2xldG9uIGluc3RhbmNlIChmb3IgdGVzdGluZykuXG4gICAgICovXG4gICAgc3RhdGljIHJlc2V0SW5zdGFuY2UoKTogdm9pZCB7XG4gICAgICAgIEkxOG5TZXJ2aWNlLmluc3RhbmNlID0gbnVsbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWV2Y3V0IGxvY2FsZSdpIGRlxJ9pxZ90aXJpci5cbiAgICAgKiBFTjogQ2hhbmdlcyBjdXJyZW50IGxvY2FsZS5cbiAgICAgKi9cbiAgICBzZXRMb2NhbGUobG9jYWxlOiBMb2NhbGVDb2RlKTogdm9pZCB7XG4gICAgICAgIHRoaXMuX2xvY2FsZS5zZXQobG9jYWxlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWV2Y3V0IGxvY2FsZSdpIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIGN1cnJlbnQgbG9jYWxlLlxuICAgICAqL1xuICAgIGdldExvY2FsZSgpOiBMb2NhbGVDb2RlIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuX2xvY2FsZSgpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBZZW5pIGJpciBsb2NhbGUgZWtsZXIgdmV5YSBtZXZjdXQgb2xhbsSxIGfDvG5jZWxsZXIuXG4gICAgICogRU46IEFkZHMgYSBuZXcgbG9jYWxlIG9yIHVwZGF0ZXMgZXhpc3Rpbmcgb25lLlxuICAgICAqL1xuICAgIGFkZExvY2FsZShsb2NhbGU6IExvY2FsZUNvZGUsIG1lc3NhZ2VzOiBNZXNzYWdlRGljdGlvbmFyeSk6IHZvaWQge1xuICAgICAgICB0aGlzLm1lc3NhZ2VzW2xvY2FsZV0gPSB7XG4gICAgICAgICAgICAuLi50aGlzLm1lc3NhZ2VzW2xvY2FsZV0sXG4gICAgICAgICAgICAuLi5tZXNzYWdlcyxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgbG9jYWxlIGnDp2luIG1lc2FqIGVrbGVyLlxuICAgICAqIEVOOiBBZGRzIG1lc3NhZ2VzIGZvciBhIHNwZWNpZmljIGxvY2FsZS5cbiAgICAgKi9cbiAgICBhZGRNZXNzYWdlcyhsb2NhbGU6IExvY2FsZUNvZGUsIG1lc3NhZ2VzOiBNZXNzYWdlRGljdGlvbmFyeSk6IHZvaWQge1xuICAgICAgICB0aGlzLmFkZExvY2FsZShsb2NhbGUsIG1lc3NhZ2VzKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYW5haHRhciBpw6dpbiDDp2V2aXJpIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIHRyYW5zbGF0aW9uIGZvciBhIHNwZWNpZmljIGtleS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBrZXkgLSBUUjogTWVzYWogYW5haHRhcsSxIC8gRU46IE1lc3NhZ2Uga2V5XG4gICAgICogQHBhcmFtIHBhcmFtcyAtIFRSOiBQbGFjZWhvbGRlciBwYXJhbWV0cmVsZXJpIC8gRU46IFBsYWNlaG9sZGVyIHBhcmFtZXRlcnNcbiAgICAgKiBAcmV0dXJucyBUUjogw4dldnJpbG1pxZ8gbWVzYWogLyBFTjogVHJhbnNsYXRlZCBtZXNzYWdlXG4gICAgICovXG4gICAgdChrZXk6IFZhbGlkYXRpb25NZXNzYWdlS2V5LCBwYXJhbXM/OiBNZXNzYWdlUGFyYW1zKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuIHRoaXMudHJhbnNsYXRlKGtleSwgcGFyYW1zKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYW5haHRhciBpw6dpbiDDp2V2aXJpIGTDtm5kw7xyw7xyICh1enVuIGZvcm0pLlxuICAgICAqIEVOOiBSZXR1cm5zIHRyYW5zbGF0aW9uIGZvciBhIHNwZWNpZmljIGtleSAobG9uZyBmb3JtKS5cbiAgICAgKi9cbiAgICB0cmFuc2xhdGUoa2V5OiBWYWxpZGF0aW9uTWVzc2FnZUtleSwgcGFyYW1zPzogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XG4gICAgICAgIGNvbnN0IGxvY2FsZSA9IHRoaXMuX2xvY2FsZSgpO1xuXG4gICAgICAgIC8vIFRSOiDDlm5jZSBtZXZjdXQgbG9jYWxlJ2RlIGFyYVxuICAgICAgICAvLyBFTjogRmlyc3Qgc2VhcmNoIGluIGN1cnJlbnQgbG9jYWxlXG4gICAgICAgIGxldCBtZXNzYWdlID0gdGhpcy5tZXNzYWdlc1tsb2NhbGVdPy5ba2V5XTtcblxuICAgICAgICAvLyBUUjogWW9rc2EgZmFsbGJhY2sgbG9jYWxlJ2RlIGFyYVxuICAgICAgICAvLyBFTjogSWYgbm90IGZvdW5kLCBzZWFyY2ggaW4gZmFsbGJhY2sgbG9jYWxlXG4gICAgICAgIGlmICghbWVzc2FnZSAmJiBsb2NhbGUgIT09IHRoaXMuX2ZhbGxiYWNrTG9jYWxlKSB7XG4gICAgICAgICAgICBtZXNzYWdlID0gdGhpcy5tZXNzYWdlc1t0aGlzLl9mYWxsYmFja0xvY2FsZV0/LltrZXldO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IEjDomzDoiB5b2tzYSBrZXknaSBkw7ZuZMO8clxuICAgICAgICAvLyBFTjogSWYgc3RpbGwgbm90IGZvdW5kLCByZXR1cm4ga2V5XG4gICAgICAgIGlmICghbWVzc2FnZSkge1xuICAgICAgICAgICAgcmV0dXJuIGtleTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBQYXJhbWV0cmVsZXJpIHllcmxlxZ90aXJcbiAgICAgICAgLy8gRU46IFJlcGxhY2UgcGFyYW1ldGVyc1xuICAgICAgICBpZiAocGFyYW1zKSB7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZShtZXNzYWdlLCBwYXJhbXMpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG1lc3NhZ2U7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJlbGlybGkgYmlyIGxvY2FsZSBpw6dpbiDDp2V2aXJpIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIHRyYW5zbGF0aW9uIGZvciBhIHNwZWNpZmljIGxvY2FsZS5cbiAgICAgKi9cbiAgICB0cmFuc2xhdGVGb3IobG9jYWxlOiBMb2NhbGVDb2RlLCBrZXk6IFZhbGlkYXRpb25NZXNzYWdlS2V5LCBwYXJhbXM/OiBNZXNzYWdlUGFyYW1zKTogc3RyaW5nIHtcbiAgICAgICAgbGV0IG1lc3NhZ2UgPSB0aGlzLm1lc3NhZ2VzW2xvY2FsZV0/LltrZXldO1xuXG4gICAgICAgIGlmICghbWVzc2FnZSkge1xuICAgICAgICAgICAgbWVzc2FnZSA9IHRoaXMubWVzc2FnZXNbdGhpcy5fZmFsbGJhY2tMb2NhbGVdPy5ba2V5XTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICghbWVzc2FnZSkge1xuICAgICAgICAgICAgcmV0dXJuIGtleTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChwYXJhbXMpIHtcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlKG1lc3NhZ2UsIHBhcmFtcyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gbWVzc2FnZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWVzYWogacOnaW5kZWtpIHBsYWNlaG9sZGVyJ2xhcsSxIGRlxJ9lcmxlcmxlIGRlxJ9pxZ90aXJpci5cbiAgICAgKiBFTjogUmVwbGFjZXMgcGxhY2Vob2xkZXJzIGluIG1lc3NhZ2Ugd2l0aCB2YWx1ZXMuXG4gICAgICovXG4gICAgcHJpdmF0ZSBpbnRlcnBvbGF0ZShtZXNzYWdlOiBzdHJpbmcsIHBhcmFtczogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiBtZXNzYWdlLnJlcGxhY2UoL1xceyhcXHcrKVxcfS9nLCAoXywga2V5KSA9PiB7XG4gICAgICAgICAgICBjb25zdCB2YWx1ZSA9IHBhcmFtc1trZXldO1xuICAgICAgICAgICAgcmV0dXJuIHZhbHVlICE9PSB1bmRlZmluZWQgPyBTdHJpbmcodmFsdWUpIDogYHske2tleX19YDtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IERlc3Rla2xlbmVuIGxvY2FsZSdsZXJpbiBsaXN0ZXNpbmkgZMO2bmTDvHLDvHIuXG4gICAgICogRU46IFJldHVybnMgbGlzdCBvZiBzdXBwb3J0ZWQgbG9jYWxlcy5cbiAgICAgKi9cbiAgICBnZXRTdXBwb3J0ZWRMb2NhbGVzKCk6IExvY2FsZUNvZGVbXSB7XG4gICAgICAgIHJldHVybiBPYmplY3Qua2V5cyh0aGlzLm1lc3NhZ2VzKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmlyIGxvY2FsZSdpbiBkZXN0ZWtsZW5pcCBkZXN0ZWtsZW5tZWRpxJ9pbmkga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgaWYgYSBsb2NhbGUgaXMgc3VwcG9ydGVkLlxuICAgICAqL1xuICAgIGlzTG9jYWxlU3VwcG9ydGVkKGxvY2FsZTogTG9jYWxlQ29kZSk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gbG9jYWxlIGluIHRoaXMubWVzc2FnZXM7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJpciBtZXNhaiBhbmFodGFyxLFuxLFuIG1ldmN1dCBsb2NhbGUnZGUgdGFuxLFtbMSxIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgaWYgYSBtZXNzYWdlIGtleSBpcyBkZWZpbmVkIGluIGN1cnJlbnQgbG9jYWxlLlxuICAgICAqL1xuICAgIGhhc0tleShrZXk6IFZhbGlkYXRpb25NZXNzYWdlS2V5KTogYm9vbGVhbiB7XG4gICAgICAgIGNvbnN0IGxvY2FsZSA9IHRoaXMuX2xvY2FsZSgpO1xuICAgICAgICByZXR1cm4gISEodGhpcy5tZXNzYWdlc1tsb2NhbGVdPy5ba2V5XSB8fCB0aGlzLm1lc3NhZ2VzW3RoaXMuX2ZhbGxiYWNrTG9jYWxlXT8uW2tleV0pO1xuICAgIH1cbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBIZWxwZXIgRnVuY3Rpb25zXG4vLyBFTjogSGVscGVyIEZ1bmN0aW9uc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogR2xvYmFsIEkxOG4gaW5zdGFuY2UnxLEgZMO2bmTDvHLDvHIuXG4gKiBFTjogUmV0dXJucyBnbG9iYWwgSTE4biBpbnN0YW5jZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldEkxOG4oKTogSTE4blNlcnZpY2Uge1xuICAgIHJldHVybiBJMThuU2VydmljZS5nZXRJbnN0YW5jZSgpO1xufVxuXG4vKipcbiAqIFRSOiBIxLF6bMSxIMOnZXZpcmkgZm9ua3NpeW9udS5cbiAqIEVOOiBRdWljayB0cmFuc2xhdGlvbiBmdW5jdGlvbi5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogY29uc3QgbXNnID0gdCgnc3RyaW5nLm1pbicsIHsgbWluOiAzIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0KGtleTogVmFsaWRhdGlvbk1lc3NhZ2VLZXksIHBhcmFtcz86IE1lc3NhZ2VQYXJhbXMpOiBzdHJpbmcge1xuICAgIHJldHVybiBJMThuU2VydmljZS5nZXRJbnN0YW5jZSgpLnQoa2V5LCBwYXJhbXMpO1xufVxuXG4vKipcbiAqIFRSOiBMb2NhbGUnaSBkZcSfacWfdGlyaXIuXG4gKiBFTjogQ2hhbmdlcyBsb2NhbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRMb2NhbGUobG9jYWxlOiBMb2NhbGVDb2RlKTogdm9pZCB7XG4gICAgSTE4blNlcnZpY2UuZ2V0SW5zdGFuY2UoKS5zZXRMb2NhbGUobG9jYWxlKTtcbn1cblxuLyoqXG4gKiBUUjogTWV2Y3V0IGxvY2FsZSdpIGTDtm5kw7xyw7xyLlxuICogRU46IFJldHVybnMgY3VycmVudCBsb2NhbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRMb2NhbGUoKTogTG9jYWxlQ29kZSB7XG4gICAgcmV0dXJuIEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCkuZ2V0TG9jYWxlKCk7XG59XG5cbi8qKlxuICogVFI6IEN1c3RvbSBtZXNhamxhciBla2xlci5cbiAqIEVOOiBBZGRzIGN1c3RvbSBtZXNzYWdlcy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFkZE1lc3NhZ2VzKGxvY2FsZTogTG9jYWxlQ29kZSwgbWVzc2FnZXM6IE1lc3NhZ2VEaWN0aW9uYXJ5KTogdm9pZCB7XG4gICAgSTE4blNlcnZpY2UuZ2V0SW5zdGFuY2UoKS5hZGRNZXNzYWdlcyhsb2NhbGUsIG1lc3NhZ2VzKTtcbn1cblxuLyoqXG4gKiBUUjogQnJvd3NlciBsb2NhbGUnaW5pIGFsZ8SxbGFyLlxuICogRU46IERldGVjdHMgYnJvd3NlciBsb2NhbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZXRlY3RCcm93c2VyTG9jYWxlKCk6IExvY2FsZUNvZGUge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gJ2VuJztcbiAgICB9XG5cbiAgICBjb25zdCBicm93c2VyTGFuZyA9IG5hdmlnYXRvci5sYW5ndWFnZT8uc3BsaXQoJy0nKVswXT8udG9Mb3dlckNhc2UoKTtcblxuICAgIGlmIChicm93c2VyTGFuZyAmJiBJMThuU2VydmljZS5nZXRJbnN0YW5jZSgpLmlzTG9jYWxlU3VwcG9ydGVkKGJyb3dzZXJMYW5nKSkge1xuICAgICAgICByZXR1cm4gYnJvd3Nlckxhbmc7XG4gICAgfVxuXG4gICAgcmV0dXJuICdlbic7XG59XG5cbi8qKlxuICogVFI6IEJyb3dzZXIgbG9jYWxlJ2luaSBvdG9tYXRpayBvbGFyYWsgYXlhcmxhci5cbiAqIEVOOiBBdXRvbWF0aWNhbGx5IHNldHMgYnJvd3NlciBsb2NhbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB1c2VBdXRvTG9jYWxlKCk6IExvY2FsZUNvZGUge1xuICAgIGNvbnN0IGxvY2FsZSA9IGRldGVjdEJyb3dzZXJMb2NhbGUoKTtcbiAgICBzZXRMb2NhbGUobG9jYWxlKTtcbiAgICByZXR1cm4gbG9jYWxlO1xufSJdfQ==