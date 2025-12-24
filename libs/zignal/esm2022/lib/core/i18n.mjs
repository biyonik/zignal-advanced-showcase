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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaTE4bi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9pMThuLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQUUsUUFBUSxFQUEwQixNQUFNLGVBQWUsQ0FBQztBQTBIekUsZ0ZBQWdGO0FBQ2hGLHVCQUF1QjtBQUN2Qix1QkFBdUI7QUFDdkIsZ0ZBQWdGO0FBRWhGOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLFdBQVcsR0FBc0I7SUFDMUMsU0FBUztJQUNULFFBQVEsRUFBRSxvQkFBb0I7SUFDOUIsT0FBTyxFQUFFLGdCQUFnQjtJQUV6QixTQUFTO0lBQ1QsWUFBWSxFQUFFLGdDQUFnQztJQUM5QyxZQUFZLEVBQUUsa0NBQWtDO0lBQ2hELGNBQWMsRUFBRSxvQ0FBb0M7SUFDcEQsWUFBWSxFQUFFLHlCQUF5QjtJQUN2QyxnQkFBZ0IsRUFBRSxpQkFBaUI7SUFFbkMsU0FBUztJQUNULFlBQVksRUFBRSx1QkFBdUI7SUFDckMsWUFBWSxFQUFFLHlCQUF5QjtJQUN2QyxnQkFBZ0IsRUFBRSxvQkFBb0I7SUFDdEMsaUJBQWlCLEVBQUUsNEJBQTRCO0lBQy9DLGlCQUFpQixFQUFFLDRCQUE0QjtJQUUvQyxPQUFPO0lBQ1AsVUFBVSxFQUFFLG9DQUFvQztJQUNoRCxVQUFVLEVBQUUsbUNBQW1DO0lBQy9DLGNBQWMsRUFBRSwyQkFBMkI7SUFFM0MsVUFBVTtJQUNWLGtCQUFrQixFQUFFLG9DQUFvQztJQUV4RCxXQUFXO0lBQ1gsY0FBYyxFQUFFLHNDQUFzQztJQUN0RCxjQUFjLEVBQUUsd0NBQXdDO0lBQ3hELG9CQUFvQixFQUFFLGtDQUFrQztJQUN4RCxvQkFBb0IsRUFBRSxrQ0FBa0M7SUFDeEQsaUJBQWlCLEVBQUUsNkJBQTZCO0lBQ2hELGtCQUFrQixFQUFFLHFDQUFxQztJQUV6RCxTQUFTO0lBQ1QsaUJBQWlCLEVBQUUsNEJBQTRCO0lBQy9DLGdCQUFnQixFQUFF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QUFDLE1BQWtCLEVBQUUsUUFBMkI7SUFDdkUsV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDLFdBQVcsQ0FBQyxNQUFNLEVBQUUsUUFBUSxDQUFDLENBQUM7QUFDNUQsQ0FBQztBQUVEOzs7R0FHRztBQUNILE1BQU0sVUFBVSxtQkFBbUI7SUFDL0IsSUFBSSxPQUFPLFNBQVMsS0FBSyxXQUFXLEVBQUUsQ0FBQztRQUNuQyxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQsTUFBTSxXQUFXLEdBQUcsU0FBUyxDQUFDLFFBQVEsRUFBRSxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLEVBQUUsV0FBVyxFQUFFLENBQUM7SUFFckUsSUFBSSxXQUFXLElBQUksV0FBVyxDQUFDLFdBQVcsRUFBRSxDQUFDLGlCQUFpQixDQUFDLFdBQVcsQ0FBQyxFQUFFLENBQUM7UUFDMUUsT0FBTyxXQUFXLENBQUM7SUFDdkIsQ0FBQztJQUVELE9BQU8sSUFBSSxDQUFDO0FBQ2hCLENBQUM7QUFFRDs7O0dBR0c7QUFDSCxNQUFNLFVBQVUsYUFBYTtJQUN6QixNQUFNLE1BQU0sR0FBRyxtQkFBbUIsRUFBRSxDQUFDO0lBQ3JDLFNBQVMsQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNsQixPQUFPLE1BQU0sQ0FBQztBQUNsQixDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgc2lnbmFsLCBjb21wdXRlZCwgU2lnbmFsLCBXcml0YWJsZVNpZ25hbCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IFZhbGlkYXN5b24gbWVzYWpsYXLEsSBpw6dpbiDDp29rbHUgZGlsIChpMThuKSBkZXN0ZcSfaS5cclxuICogU2lnbmFsLWJhc2VkIHJlYWt0aWYgbG9jYWxlIHnDtm5ldGltaSBzYcSfbGFyLlxyXG4gKlxyXG4gKiBFTjogTXVsdGktbGFuZ3VhZ2UgKGkxOG4pIHN1cHBvcnQgZm9yIHZhbGlkYXRpb24gbWVzc2FnZXMuXHJcbiAqIFByb3ZpZGVzIFNpZ25hbC1iYXNlZCByZWFjdGl2ZSBsb2NhbGUgbWFuYWdlbWVudC5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IFR5cGVzICYgSW50ZXJmYWNlc1xyXG4vLyBFTjogVHlwZXMgJiBJbnRlcmZhY2VzXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IERlc3Rla2xlbmVuIGxvY2FsZSBrb2RsYXLEsS5cclxuICogRU46IFN1cHBvcnRlZCBsb2NhbGUgY29kZXMuXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBMb2NhbGVDb2RlID0gJ3RyJyB8ICdlbicgfCBzdHJpbmc7XHJcblxyXG4vKipcclxuICogVFI6IFZhbGlkYXN5b24gbWVzYWogYW5haHRhcmxhcsSxLlxyXG4gKiBFTjogVmFsaWRhdGlvbiBtZXNzYWdlIGtleXMuXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBWYWxpZGF0aW9uTWVzc2FnZUtleSA9XHJcbi8vIENvbW1vblxyXG4gICAgfCAncmVxdWlyZWQnXHJcbiAgICB8ICdpbnZhbGlkJ1xyXG4gICAgLy8gU3RyaW5nXHJcbiAgICB8ICdzdHJpbmcubWluJ1xyXG4gICAgfCAnc3RyaW5nLm1heCdcclxuICAgIHwgJ3N0cmluZy5lbWFpbCdcclxuICAgIHwgJ3N0cmluZy51cmwnXHJcbiAgICB8ICdzdHJpbmcucGF0dGVybidcclxuICAgIC8vIE51bWJlclxyXG4gICAgfCAnbnVtYmVyLm1pbidcclxuICAgIHwgJ251bWJlci5tYXgnXHJcbiAgICB8ICdudW1iZXIuaW50ZWdlcidcclxuICAgIHwgJ251bWJlci5wb3NpdGl2ZSdcclxuICAgIHwgJ251bWJlci5uZWdhdGl2ZSdcclxuICAgIC8vIERhdGVcclxuICAgIHwgJ2RhdGUubWluJ1xyXG4gICAgfCAnZGF0ZS5tYXgnXHJcbiAgICB8ICdkYXRlLmludmFsaWQnXHJcbiAgICAvLyBCb29sZWFuXHJcbiAgICB8ICdib29sZWFuLnJlcXVpcmVkJ1xyXG4gICAgLy8gUGFzc3dvcmRcclxuICAgIHwgJ3Bhc3N3b3JkLm1pbidcclxuICAgIHwgJ3Bhc3N3b3JkLm1heCdcclxuICAgIHwgJ3Bhc3N3b3JkLnVwcGVyY2FzZSdcclxuICAgIHwgJ3Bhc3N3b3JkLmxvd2VyY2FzZSdcclxuICAgIHwgJ3Bhc3N3b3JkLm51bWJlcidcclxuICAgIHwgJ3Bhc3N3b3JkLnNwZWNpYWwnXHJcbiAgICAvLyBTZWxlY3RcclxuICAgIHwgJ3NlbGVjdC5yZXF1aXJlZCdcclxuICAgIHwgJ3NlbGVjdC5pbnZhbGlkJ1xyXG4gICAgLy8gTXVsdGlzZWxlY3RcclxuICAgIHwgJ211bHRpc2VsZWN0Lm1pbidcclxuICAgIHwgJ211bHRpc2VsZWN0Lm1heCdcclxuICAgIC8vIEZpbGVcclxuICAgIHwgJ2ZpbGUucmVxdWlyZWQnXHJcbiAgICB8ICdmaWxlLm1heFNpemUnXHJcbiAgICB8ICdmaWxlLnR5cGUnXHJcbiAgICB8ICdmaWxlLmFjY2VwdGVkVHlwZXMnXHJcbiAgICB8ICdmaWxlLmFjY2VwdGVkVHlwZSdcclxuICAgIHwgJ2ZpbGUuYWNjZXB0ZWRFeHRlbnNpb25zJ1xyXG4gICAgfCAnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbidcclxuICAgIHwgJ2ZpbGUubWF4RmlsZXMnXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uSW1hZ2UnXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uVmlkZW8nXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uQXVkaW8nXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRG9jdW1lbnQnXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uUGRmJ1xyXG4gICAgfCAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbldvcmQnXHJcbiAgICB8ICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnXHJcbiAgICB8ICdmaWxlLmRpY3Rpb25hcnlNZWFuaW5nJ1xyXG4gICAgLy8gQXJyYXlcclxuICAgIHwgJ2FycmF5Lm1pbidcclxuICAgIHwgJ2FycmF5Lm1heCdcclxuICAgIC8vIEFzeW5jXHJcbiAgICB8ICdhc3luYy5wZW5kaW5nJ1xyXG4gICAgfCAnYXN5bmMuZXJyb3InXHJcbiAgICAvLyBUUiBWYWxpZGF0b3JzXHJcbiAgICB8ICd0ci50Y2tuJ1xyXG4gICAgfCAndHIudmtuJ1xyXG4gICAgfCAndHIuaWJhbidcclxuICAgIHwgJ3RyLnBob25lJ1xyXG4gICAgfCAndHIucGxhdGUnXHJcbiAgICB8ICd0ci5wb3N0YWxDb2RlJ1xyXG4gICAgLy8gRW1haWxcclxuICAgIHwgJ2VtYWlsLmRvbWFpbidcclxuICAgIHwgJ2VtYWlsLmRpc3Bvc2FibGUnXHJcbiAgICB8ICdlbWFpbC5hbGxvd2VkRG9tYWlucydcclxuICAgIHwgJ2VtYWlsLmJsb2NrZWREb21haW5zJ1xyXG4gICAgfCAnZW1haWwuYmxvY2tlZERvbWFpbidcclxuICAgIHwgJ2VtYWlsLmJsb2NrRGlzcG9zYWJsZSdcclxuICAgIC8vIEN1c3RvbVxyXG4gICAgfCBzdHJpbmc7XHJcblxyXG4vKipcclxuICogVFI6IE1lc2FqIHBhcmFtZXRyZWxlcmkgdGlwaS5cclxuICogRU46IE1lc3NhZ2UgcGFyYW1ldGVycyB0eXBlLlxyXG4gKi9cclxuZXhwb3J0IHR5cGUgTWVzc2FnZVBhcmFtcyA9IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj47XHJcblxyXG4vKipcclxuICogVFI6IEJpciBsb2NhbGUgacOnaW4gbWVzYWogc8O2emzDvMSfw7wuXHJcbiAqIEVOOiBNZXNzYWdlIGRpY3Rpb25hcnkgZm9yIGEgbG9jYWxlLlxyXG4gKi9cclxuZXhwb3J0IHR5cGUgTWVzc2FnZURpY3Rpb25hcnkgPSBQYXJ0aWFsPFJlY29yZDxWYWxpZGF0aW9uTWVzc2FnZUtleSwgc3RyaW5nPj47XHJcblxyXG4vKipcclxuICogVFI6IFTDvG0gbG9jYWxlJ2xlciBpw6dpbiBtZXNhaiBoYXJpdGFzxLEuXHJcbiAqIEVOOiBNZXNzYWdlIG1hcCBmb3IgYWxsIGxvY2FsZXMuXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBMb2NhbGVNZXNzYWdlcyA9IFJlY29yZDxMb2NhbGVDb2RlLCBNZXNzYWdlRGljdGlvbmFyeT47XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogRGVmYXVsdCBNZXNzYWdlc1xyXG4vLyBFTjogRGVmYXVsdCBNZXNzYWdlc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBUw7xya8OnZSB2YXJzYXnEsWxhbiBtZXNhamxhci5cclxuICogRU46IFR1cmtpc2ggZGVmYXVsdCBtZXNzYWdlcy5cclxuICovXHJcbmV4cG9ydCBjb25zdCBUUl9NRVNTQUdFUzogTWVzc2FnZURpY3Rpb25hcnkgPSB7XHJcbiAgICAvLyBDb21tb25cclxuICAgIHJlcXVpcmVkOiAnQnUgYWxhbiB6b3J1bmx1ZHVyJyxcclxuICAgIGludmFsaWQ6ICdHZcOnZXJzaXogZGXEn2VyJyxcclxuXHJcbiAgICAvLyBTdHJpbmdcclxuICAgICdzdHJpbmcubWluJzogJ0VuIGF6IHttaW59IGthcmFrdGVyIG9sbWFsxLFkxLFyJyxcclxuICAgICdzdHJpbmcubWF4JzogJ0VuIGZhemxhIHttYXh9IGthcmFrdGVyIG9sYWJpbGlyJyxcclxuICAgICdzdHJpbmcuZW1haWwnOiAnR2XDp2VybGkgYmlyIGUtcG9zdGEgYWRyZXNpIGdpcmluaXonLFxyXG4gICAgJ3N0cmluZy51cmwnOiAnR2XDp2VybGkgYmlyIFVSTCBnaXJpbml6JyxcclxuICAgICdzdHJpbmcucGF0dGVybic6ICdHZcOnZXJzaXogZm9ybWF0JyxcclxuXHJcbiAgICAvLyBOdW1iZXJcclxuICAgICdudW1iZXIubWluJzogJ0VuIGF6IHttaW59IG9sbWFsxLFkxLFyJyxcclxuICAgICdudW1iZXIubWF4JzogJ0VuIGZhemxhIHttYXh9IG9sYWJpbGlyJyxcclxuICAgICdudW1iZXIuaW50ZWdlcic6ICdUYW0gc2F5xLEgb2xtYWzEsWTEsXInLFxyXG4gICAgJ251bWJlci5wb3NpdGl2ZSc6ICdQb3ppdGlmIGJpciBzYXnEsSBvbG1hbMSxZMSxcicsXHJcbiAgICAnbnVtYmVyLm5lZ2F0aXZlJzogJ05lZ2F0aWYgYmlyIHNhecSxIG9sbWFsxLFkxLFyJyxcclxuXHJcbiAgICAvLyBEYXRlXHJcbiAgICAnZGF0ZS5taW4nOiAnVGFyaWgge21pbn0gdmV5YSBzb25yYXPEsSBvbG1hbMSxZMSxcicsXHJcbiAgICAnZGF0ZS5tYXgnOiAnVGFyaWgge21heH0gdmV5YSDDtm5jZXNpIG9sbWFsxLFkxLFyJyxcclxuICAgICdkYXRlLmludmFsaWQnOiAnR2XDp2VybGkgYmlyIHRhcmloIGdpcmluaXonLFxyXG5cclxuICAgIC8vIEJvb2xlYW5cclxuICAgICdib29sZWFuLnJlcXVpcmVkJzogJ0J1IGFsYW7EsSBvbmF5bGFtYW7EsXogZ2VyZWttZWt0ZWRpcicsXHJcblxyXG4gICAgLy8gUGFzc3dvcmRcclxuICAgICdwYXNzd29yZC5taW4nOiAnxZ5pZnJlIGVuIGF6IHttaW59IGthcmFrdGVyIG9sbWFsxLFkxLFyJyxcclxuICAgICdwYXNzd29yZC5tYXgnOiAnxZ5pZnJlIGVuIGZhemxhIHttYXh9IGthcmFrdGVyIG9sYWJpbGlyJyxcclxuICAgICdwYXNzd29yZC51cHBlcmNhc2UnOiAnRW4gYXogYmlyIGLDvHnDvGsgaGFyZiBpw6dlcm1lbGlkaXInLFxyXG4gICAgJ3Bhc3N3b3JkLmxvd2VyY2FzZSc6ICdFbiBheiBiaXIga8O8w6fDvGsgaGFyZiBpw6dlcm1lbGlkaXInLFxyXG4gICAgJ3Bhc3N3b3JkLm51bWJlcic6ICdFbiBheiBiaXIgcmFrYW0gacOnZXJtZWxpZGlyJyxcclxuICAgICdwYXNzd29yZC5zcGVjaWFsJzogJ0VuIGF6IGJpciDDtnplbCBrYXJha3RlciBpw6dlcm1lbGlkaXInLFxyXG5cclxuICAgIC8vIFNlbGVjdFxyXG4gICAgJ3NlbGVjdC5yZXF1aXJlZCc6ICdMw7x0ZmVuIGJpciBzZcOnZW5layBzZcOnaW5peicsXHJcbiAgICAnc2VsZWN0LmludmFsaWQnOiAnR2XDp2Vyc2l6IHNlw6dlbmVrJyxcclxuXHJcbiAgICAvLyBNdWx0aXNlbGVjdFxyXG4gICAgJ211bHRpc2VsZWN0Lm1pbic6ICdFbiBheiB7bWlufSBzZcOnZW5layBzZcOnbWVsaXNpbml6JyxcclxuICAgICdtdWx0aXNlbGVjdC5tYXgnOiAnRW4gZmF6bGEge21heH0gc2XDp2VuZWsgc2XDp2ViaWxpcnNpbml6JyxcclxuXHJcbiAgICAvLyBGaWxlXHJcbiAgICAnZmlsZS5yZXF1aXJlZCc6ICdMw7x0ZmVuIGJpciBkb3N5YSBzZcOnaW5peicsXHJcbiAgICAnZmlsZS5tYXhTaXplJzogJ0Rvc3lhIGJveXV0dSBlbiBmYXpsYSB7bWF4U2l6ZX0gb2xhYmlsaXInLFxyXG4gICAgJ2ZpbGUudHlwZSc6ICdHZcOnZXJzaXogZG9zeWEgdMO8csO8LiDEsHppbiB2ZXJpbGVuOiB7dHlwZXN9JyxcclxuICAgICdmaWxlLmFjY2VwdGVkVHlwZXMnOiAnxLB6aW4gdmVyaWxlbiBkb3N5YSB0w7xybGVyaToge3R5cGVzfScsXHJcbiAgICAnZmlsZS5hY2NlcHRlZFR5cGUnOiAnxLB6aW4gdmVyaWxlbiBkb3N5YSB0w7xyw7w6IHt0eXBlfScsXHJcbiAgICAnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbnMnOiAnxLB6aW4gdmVyaWxlbiBkb3N5YSB1emFudMSxbGFyxLE6IHtleHRlbnNpb25zfScsXHJcbiAgICAnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbic6ICfEsHppbiB2ZXJpbGVuIGRvc3lhIHV6YW50xLFzxLE6IHtleHRlbnNpb259JyxcclxuICAgICdmaWxlLm1heEZpbGVzJzogJ0VuIGZhemxhIHttYXhGaWxlc30gZG9zeWEgc2XDp2ViaWxpcnNpbml6JyxcclxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uSW1hZ2UnOiAnUmVzaW1sZXInLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25WaWRlbyc6ICdWaWRlb2xhcicsXHJcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkF1ZGlvJzogJ1Nlc2xlcicsXHJcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkRvY3VtZW50JzogJ0TDtmvDvG1hbicsXHJcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvblBkZic6ICdQREYnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25Xb3JkJzogJ1dvcmQgQmVsZ2VsZXJpJyxcclxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnOiAnRXhjZWwgQmVsZ2VsZXJpJyxcclxuICAgICdmaWxlLmRpY3Rpb25hcnlNZWFuaW5nJzogJ0Rvc3lhJyxcclxuXHJcbiAgICAvLyBBcnJheVxyXG4gICAgJ2FycmF5Lm1pbic6ICdFbiBheiB7bWlufSDDtsSfZSBla2xlbWVsaXNpbml6JyxcclxuICAgICdhcnJheS5tYXgnOiAnRW4gZmF6bGEge21heH0gw7bEn2UgZWtsZXllYmlsaXJzaW5peicsXHJcblxyXG4gICAgLy8gQXN5bmNcclxuICAgICdhc3luYy5wZW5kaW5nJzogJ0RvxJ9ydWxhbsSxeW9yLi4uJyxcclxuICAgICdhc3luYy5lcnJvcic6ICdEb8SfcnVsYW1hIGhhdGFzxLEnLFxyXG5cclxuICAgIC8vIFRSIFZhbGlkYXRvcnNcclxuICAgICd0ci50Y2tuJzogJ0dlw6dlcmxpIGJpciBULkMuIEtpbWxpayBOdW1hcmFzxLEgZ2lyaW5peicsXHJcbiAgICAndHIudmtuJzogJ0dlw6dlcmxpIGJpciBWZXJnaSBLaW1saWsgTnVtYXJhc8SxIGdpcmluaXonLFxyXG4gICAgJ3RyLmliYW4nOiAnR2XDp2VybGkgYmlyIElCQU4gZ2lyaW5peicsXHJcbiAgICAndHIucGhvbmUnOiAnR2XDp2VybGkgYmlyIHRlbGVmb24gbnVtYXJhc8SxIGdpcmluaXonLFxyXG4gICAgJ3RyLnBsYXRlJzogJ0dlw6dlcmxpIGJpciBwbGFrYSBnaXJpbml6JyxcclxuICAgICd0ci5wb3N0YWxDb2RlJzogJ0dlw6dlcmxpIGJpciBwb3N0YSBrb2R1IGdpcmluaXonLFxyXG5cclxuICAgIC8vIEVtYWlsXHJcbiAgICAnZW1haWwuZG9tYWluJzogJ0UtcG9zdGEgeWFsbsSxemNhIMWfdSBkb21haW5sZXJkZW4gYmlyaSBvbG1hbMSxZMSxcjoge2RvbWFpbnN9JyxcclxuICAgICdlbWFpbC5kaXNwb3NhYmxlJzogJ1RlayBrdWxsYW7EsW1sxLFrIGUtcG9zdGEgYWRyZXNsZXJpIGthYnVsIGVkaWxtaXlvcicsXHJcbiAgICAnZW1haWwuYWxsb3dlZERvbWFpbnMnOiAnRS1wb3N0YSB5YWxuxLF6Y2EgxZ91IGRvbWFpbmxlcmRlbiBiaXJpIG9sbWFsxLFkxLFyOiB7ZG9tYWluc30nLFxyXG4gICAgJ2VtYWlsLmJsb2NrZWREb21haW5zJzogJ0HFn2HEn8SxZGFraSBkb21haW5sZXJkZW4gZS1wb3N0YSBrYWJ1bCBlZGlsbWl5b3I6IHtkb21haW5zfScsXHJcbiAgICAnZW1haWwuYmxvY2tlZERvbWFpbic6ICdCdSBkb21haW5kZW4gZS1wb3N0YSBrYWJ1bCBlZGlsbWl5b3I6IHtkb21haW59JyxcclxuICAgICdlbWFpbC5ibG9ja0Rpc3Bvc2FibGUnOiAnVGVrIGt1bGxhbsSxbWzEsWsgZS1wb3N0YSBhZHJlc2xlcmkga2FidWwgZWRpbG1peW9yJyxcclxufTtcclxuXHJcbi8qKlxyXG4gKiBUUjogxLBuZ2lsaXpjZSB2YXJzYXnEsWxhbiBtZXNhamxhci5cclxuICogRU46IEVuZ2xpc2ggZGVmYXVsdCBtZXNzYWdlcy5cclxuICovXHJcbmV4cG9ydCBjb25zdCBFTl9NRVNTQUdFUzogTWVzc2FnZURpY3Rpb25hcnkgPSB7XHJcbiAgICAvLyBDb21tb25cclxuICAgIHJlcXVpcmVkOiAnVGhpcyBmaWVsZCBpcyByZXF1aXJlZCcsXHJcbiAgICBpbnZhbGlkOiAnSW52YWxpZCB2YWx1ZScsXHJcblxyXG4gICAgLy8gU3RyaW5nXHJcbiAgICAnc3RyaW5nLm1pbic6ICdNdXN0IGJlIGF0IGxlYXN0IHttaW59IGNoYXJhY3RlcnMnLFxyXG4gICAgJ3N0cmluZy5tYXgnOiAnTXVzdCBiZSBhdCBtb3N0IHttYXh9IGNoYXJhY3RlcnMnLFxyXG4gICAgJ3N0cmluZy5lbWFpbCc6ICdQbGVhc2UgZW50ZXIgYSB2YWxpZCBlbWFpbCBhZGRyZXNzJyxcclxuICAgICdzdHJpbmcudXJsJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIFVSTCcsXHJcbiAgICAnc3RyaW5nLnBhdHRlcm4nOiAnSW52YWxpZCBmb3JtYXQnLFxyXG5cclxuICAgIC8vIE51bWJlclxyXG4gICAgJ251bWJlci5taW4nOiAnTXVzdCBiZSBhdCBsZWFzdCB7bWlufScsXHJcbiAgICAnbnVtYmVyLm1heCc6ICdNdXN0IGJlIGF0IG1vc3Qge21heH0nLFxyXG4gICAgJ251bWJlci5pbnRlZ2VyJzogJ011c3QgYmUgYW4gaW50ZWdlcicsXHJcbiAgICAnbnVtYmVyLnBvc2l0aXZlJzogJ011c3QgYmUgYSBwb3NpdGl2ZSBudW1iZXInLFxyXG4gICAgJ251bWJlci5uZWdhdGl2ZSc6ICdNdXN0IGJlIGEgbmVnYXRpdmUgbnVtYmVyJyxcclxuXHJcbiAgICAvLyBEYXRlXHJcbiAgICAnZGF0ZS5taW4nOiAnRGF0ZSBtdXN0IGJlIHttaW59IG9yIGxhdGVyJyxcclxuICAgICdkYXRlLm1heCc6ICdEYXRlIG11c3QgYmUge21heH0gb3IgZWFybGllcicsXHJcbiAgICAnZGF0ZS5pbnZhbGlkJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIGRhdGUnLFxyXG5cclxuICAgIC8vIEJvb2xlYW5cclxuICAgICdib29sZWFuLnJlcXVpcmVkJzogJ1lvdSBtdXN0IGFjY2VwdCB0aGlzIGZpZWxkJyxcclxuXHJcbiAgICAvLyBQYXNzd29yZFxyXG4gICAgJ3Bhc3N3b3JkLm1pbic6ICdQYXNzd29yZCBtdXN0IGJlIGF0IGxlYXN0IHttaW59IGNoYXJhY3RlcnMnLFxyXG4gICAgJ3Bhc3N3b3JkLm1heCc6ICdQYXNzd29yZCBtdXN0IGJlIGF0IG1vc3Qge21heH0gY2hhcmFjdGVycycsXHJcbiAgICAncGFzc3dvcmQudXBwZXJjYXNlJzogJ011c3QgY29udGFpbiBhdCBsZWFzdCBvbmUgdXBwZXJjYXNlIGxldHRlcicsXHJcbiAgICAncGFzc3dvcmQubG93ZXJjYXNlJzogJ011c3QgY29udGFpbiBhdCBsZWFzdCBvbmUgbG93ZXJjYXNlIGxldHRlcicsXHJcbiAgICAncGFzc3dvcmQubnVtYmVyJzogJ011c3QgY29udGFpbiBhdCBsZWFzdCBvbmUgbnVtYmVyJyxcclxuICAgICdwYXNzd29yZC5zcGVjaWFsJzogJ011c3QgY29udGFpbiBhdCBsZWFzdCBvbmUgc3BlY2lhbCBjaGFyYWN0ZXInLFxyXG5cclxuICAgIC8vIFNlbGVjdFxyXG4gICAgJ3NlbGVjdC5yZXF1aXJlZCc6ICdQbGVhc2Ugc2VsZWN0IGFuIG9wdGlvbicsXHJcbiAgICAnc2VsZWN0LmludmFsaWQnOiAnSW52YWxpZCBvcHRpb24nLFxyXG5cclxuICAgIC8vIE11bHRpc2VsZWN0XHJcbiAgICAnbXVsdGlzZWxlY3QubWluJzogJ1BsZWFzZSBzZWxlY3QgYXQgbGVhc3Qge21pbn0gb3B0aW9ucycsXHJcbiAgICAnbXVsdGlzZWxlY3QubWF4JzogJ1lvdSBjYW4gc2VsZWN0IGF0IG1vc3Qge21heH0gb3B0aW9ucycsXHJcblxyXG4gICAgLy8gRmlsZVxyXG4gICAgJ2ZpbGUucmVxdWlyZWQnOiAnUGxlYXNlIHNlbGVjdCBhIGZpbGUnLFxyXG4gICAgJ2ZpbGUubWF4U2l6ZSc6ICdGaWxlIHNpemUgbXVzdCBiZSBhdCBtb3N0IHttYXhTaXplfScsXHJcbiAgICAnZmlsZS50eXBlJzogJ0ludmFsaWQgZmlsZSB0eXBlLiBBbGxvd2VkOiB7dHlwZXN9JyxcclxuICAgICdmaWxlLmFjY2VwdGVkVHlwZXMnOiAnQWNjZXB0ZWQgZmlsZSB0eXBlczoge3R5cGVzfScsXHJcbiAgICAnZmlsZS5hY2NlcHRlZFR5cGUnOiAnQWNjZXB0ZWQgZmlsZSB0eXBlOiB7dHlwZX0nLFxyXG4gICAgJ2ZpbGUuYWNjZXB0ZWRFeHRlbnNpb25zJzogJ0FjY2VwdGVkIGZpbGUgZXh0ZW5zaW9uczoge2V4dGVuc2lvbnN9JyxcclxuICAgICdmaWxlLmFjY2VwdGVkRXh0ZW5zaW9uJzogJ0FjY2VwdGVkIGZpbGUgZXh0ZW5zaW9uOiB7ZXh0ZW5zaW9ufScsXHJcbiAgICAnZmlsZS5tYXhGaWxlcyc6ICdZb3UgY2FuIHNlbGVjdCBhdCBtb3N0IHttYXhGaWxlc30gZmlsZXMnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25JbWFnZSc6ICdJbWFnZXMnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25WaWRlbyc6ICdWaWRlb3MnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25BdWRpbyc6ICdBdWRpb3MnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25Eb2N1bWVudCc6ICdEb2N1bWVudCcsXHJcbiAgICAnZmlsZS5hY2NlcHREZXNjcmlwdGlvblBkZic6ICdQREYnLFxyXG4gICAgJ2ZpbGUuYWNjZXB0RGVzY3JpcHRpb25Xb3JkJzogJ1dvcmQgRG9jdW1lbnRzJyxcclxuICAgICdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnOiAnRXhjZWwgRG9jdW1lbnRzJyxcclxuICAgICdmaWxlLmRpY3Rpb25hcnlNZWFuaW5nJzogJ0ZpbGUnLFxyXG5cclxuICAgIC8vIEFycmF5XHJcbiAgICAnYXJyYXkubWluJzogJ1BsZWFzZSBhZGQgYXQgbGVhc3Qge21pbn0gaXRlbXMnLFxyXG4gICAgJ2FycmF5Lm1heCc6ICdZb3UgY2FuIGFkZCBhdCBtb3N0IHttYXh9IGl0ZW1zJyxcclxuXHJcbiAgICAvLyBBc3luY1xyXG4gICAgJ2FzeW5jLnBlbmRpbmcnOiAnVmFsaWRhdGluZy4uLicsXHJcbiAgICAnYXN5bmMuZXJyb3InOiAnVmFsaWRhdGlvbiBlcnJvcicsXHJcblxyXG4gICAgLy8gVFIgVmFsaWRhdG9yc1xyXG4gICAgJ3RyLnRja24nOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgVHVya2lzaCBJRCBudW1iZXInLFxyXG4gICAgJ3RyLnZrbic6ICdQbGVhc2UgZW50ZXIgYSB2YWxpZCBUYXggSUQgbnVtYmVyJyxcclxuICAgICd0ci5pYmFuJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIElCQU4nLFxyXG4gICAgJ3RyLnBob25lJzogJ1BsZWFzZSBlbnRlciBhIHZhbGlkIHBob25lIG51bWJlcicsXHJcbiAgICAndHIucGxhdGUnOiAnUGxlYXNlIGVudGVyIGEgdmFsaWQgbGljZW5zZSBwbGF0ZScsXHJcbiAgICAndHIucG9zdGFsQ29kZSc6ICdQbGVhc2UgZW50ZXIgYSB2YWxpZCBwb3N0YWwgY29kZScsXHJcblxyXG4gICAgLy8gRW1haWxcclxuICAgICdlbWFpbC5kb21haW4nOiAnRW1haWwgbXVzdCBiZSBmcm9tIG9uZSBvZiB0aGUgZm9sbG93aW5nIGRvbWFpbnM6IHtkb21haW5zfScsXHJcbiAgICAnZW1haWwuZGlzcG9zYWJsZSc6ICdEaXNwb3NhYmxlIGVtYWlsIGFkZHJlc3NlcyBhcmUgbm90IGFsbG93ZWQnLFxyXG4gICAgJ2VtYWlsLmFsbG93ZWREb21haW5zJzogJ0VtYWlsIG11c3QgYmUgZnJvbSBvbmUgb2YgdGhlIGZvbGxvd2luZyBkb21haW5zOiB7ZG9tYWluc30nLFxyXG4gICAgJ2VtYWlsLmJsb2NrZWREb21haW5zJzogJ0VtYWlsIGZyb20gdGhlIGZvbGxvd2luZyBkb21haW5zIGFyZSBub3QgYWxsb3dlZDoge2RvbWFpbnN9JyxcclxuICAgICdlbWFpbC5ibG9ja2VkRG9tYWluJzogJ0VtYWlsIGZyb20gdGhlIGZvbGxvd2luZyB0aGlzIGRvbWFpbiBpcyBub3QgYWxsb3dlZDoge2RvbWFpbn0nLFxyXG4gICAgJ2VtYWlsLmJsb2NrRGlzcG9zYWJsZSc6ICdEaXNwb3NhYmxlIGVtYWlsIGFkZHJlc3NlcyBhcmUgbm90IGFsbG93ZWQnLFxyXG59O1xyXG5cclxuLyoqXHJcbiAqIFRSOiBWYXJzYXnEsWxhbiBsb2NhbGUgbWVzYWpsYXLEsS5cclxuICogRU46IERlZmF1bHQgbG9jYWxlIG1lc3NhZ2VzLlxyXG4gKi9cclxuY29uc3QgREVGQVVMVF9NRVNTQUdFUzogTG9jYWxlTWVzc2FnZXMgPSB7XHJcbiAgICB0cjogVFJfTUVTU0FHRVMsXHJcbiAgICBlbjogRU5fTUVTU0FHRVMsXHJcbn07XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogSTE4blNlcnZpY2UgQ2xhc3NcclxuLy8gRU46IEkxOG5TZXJ2aWNlIENsYXNzXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IFZhbGlkYXN5b24gbWVzYWpsYXLEsSBpw6dpbiDDp29rbHUgZGlsIHNlcnZpc2kuXHJcbiAqXHJcbiAqIMOWemVsbGlrbGVyOlxyXG4gKiAtIFNpZ25hbC1iYXNlZCByZWFrdGlmIGxvY2FsZSB5w7ZuZXRpbWlcclxuICogLSBQbGFjZWhvbGRlciBkZXN0ZcSfaSAoe21pbn0sIHttYXh9IGdpYmkpXHJcbiAqIC0gQ3VzdG9tIGxvY2FsZSBla2xlbWVcclxuICogLSBGYWxsYmFjayBtZWthbml6bWFzxLEgKGVuIC0+IHRyIC0+IGtleSlcclxuICogLSBTaW5nbGV0b24gcGF0dGVyblxyXG4gKlxyXG4gKiBFTjogTXVsdGktbGFuZ3VhZ2Ugc2VydmljZSBmb3IgdmFsaWRhdGlvbiBtZXNzYWdlcy5cclxuICpcclxuICogRmVhdHVyZXM6XHJcbiAqIC0gU2lnbmFsLWJhc2VkIHJlYWN0aXZlIGxvY2FsZSBtYW5hZ2VtZW50XHJcbiAqIC0gUGxhY2Vob2xkZXIgc3VwcG9ydCAoe21pbn0sIHttYXh9LCBldGMuKVxyXG4gKiAtIEN1c3RvbSBsb2NhbGUgYWRkaXRpb25cclxuICogLSBGYWxsYmFjayBtZWNoYW5pc20gKGVuIC0+IHRyIC0+IGtleSlcclxuICogLSBTaW5nbGV0b24gcGF0dGVyblxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIFNpbmdsZXRvbiBpbnN0YW5jZVxyXG4gKiBjb25zdCBpMThuID0gSTE4blNlcnZpY2UuZ2V0SW5zdGFuY2UoKTtcclxuICpcclxuICogLy8gTG9jYWxlIGRlxJ9pxZ90aXJcclxuICogaTE4bi5zZXRMb2NhbGUoJ2VuJyk7XHJcbiAqXHJcbiAqIC8vIE1lc2FqIGFsXHJcbiAqIGNvbnN0IG1zZyA9IGkxOG4udCgnc3RyaW5nLm1pbicsIHsgbWluOiAzIH0pO1xyXG4gKiAvLyBcIk11c3QgYmUgYXQgbGVhc3QgMyBjaGFyYWN0ZXJzXCJcclxuICpcclxuICogLy8gQ3VzdG9tIGxvY2FsZSBla2xlXHJcbiAqIGkxOG4uYWRkTG9jYWxlKCdkZScsIHtcclxuICogICByZXF1aXJlZDogJ0RpZXNlcyBGZWxkIGlzdCBlcmZvcmRlcmxpY2gnLFxyXG4gKiAgICdzdHJpbmcubWluJzogJ01pbmRlc3RlbnMge21pbn0gWmVpY2hlbiBlcmZvcmRlcmxpY2gnXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBJMThuU2VydmljZSB7XHJcbiAgICBwcml2YXRlIHN0YXRpYyBpbnN0YW5jZTogSTE4blNlcnZpY2UgfCBudWxsID0gbnVsbDtcclxuXHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IG1lc3NhZ2VzOiBMb2NhbGVNZXNzYWdlcztcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgX2xvY2FsZTogV3JpdGFibGVTaWduYWw8TG9jYWxlQ29kZT47XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IF9mYWxsYmFja0xvY2FsZTogTG9jYWxlQ29kZSA9ICd0cic7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWV2Y3V0IGxvY2FsZSBzaWduYWwnaS5cclxuICAgICAqIEVOOiBDdXJyZW50IGxvY2FsZSBzaWduYWwuXHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IGxvY2FsZTogU2lnbmFsPExvY2FsZUNvZGU+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1ldmN1dCBsb2NhbGUnaW4gbWVzYWogc8O2emzDvMSfw7wgKGNvbXB1dGVkKS5cclxuICAgICAqIEVOOiBDdXJyZW50IGxvY2FsZSdzIG1lc3NhZ2UgZGljdGlvbmFyeSAoY29tcHV0ZWQpLlxyXG4gICAgICovXHJcbiAgICByZWFkb25seSBjdXJyZW50TWVzc2FnZXM6IFNpZ25hbDxNZXNzYWdlRGljdGlvbmFyeT47XHJcblxyXG4gICAgcHJpdmF0ZSBjb25zdHJ1Y3Rvcihpbml0aWFsTG9jYWxlOiBMb2NhbGVDb2RlID0gJ3RyJykge1xyXG4gICAgICAgIHRoaXMubWVzc2FnZXMgPSB7IC4uLkRFRkFVTFRfTUVTU0FHRVMgfTtcclxuICAgICAgICB0aGlzLl9sb2NhbGUgPSBzaWduYWwoaW5pdGlhbExvY2FsZSk7XHJcbiAgICAgICAgdGhpcy5sb2NhbGUgPSB0aGlzLl9sb2NhbGUuYXNSZWFkb25seSgpO1xyXG5cclxuICAgICAgICB0aGlzLmN1cnJlbnRNZXNzYWdlcyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgbG9jID0gdGhpcy5fbG9jYWxlKCk7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLm1lc3NhZ2VzW2xvY10gPz8gdGhpcy5tZXNzYWdlc1t0aGlzLl9mYWxsYmFja0xvY2FsZV0gPz8ge307XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2luZ2xldG9uIGluc3RhbmNlJ8SxIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgc2luZ2xldG9uIGluc3RhbmNlLlxyXG4gICAgICovXHJcbiAgICBzdGF0aWMgZ2V0SW5zdGFuY2UoaW5pdGlhbExvY2FsZT86IExvY2FsZUNvZGUpOiBJMThuU2VydmljZSB7XHJcbiAgICAgICAgaWYgKCFJMThuU2VydmljZS5pbnN0YW5jZSkge1xyXG4gICAgICAgICAgICBJMThuU2VydmljZS5pbnN0YW5jZSA9IG5ldyBJMThuU2VydmljZShpbml0aWFsTG9jYWxlKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIEkxOG5TZXJ2aWNlLmluc3RhbmNlO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNpbmdsZXRvbiBpbnN0YW5jZSfEsSBzxLFmxLFybGFyICh0ZXN0IGnDp2luKS5cclxuICAgICAqIEVOOiBSZXNldHMgc2luZ2xldG9uIGluc3RhbmNlIChmb3IgdGVzdGluZykuXHJcbiAgICAgKi9cclxuICAgIHN0YXRpYyByZXNldEluc3RhbmNlKCk6IHZvaWQge1xyXG4gICAgICAgIEkxOG5TZXJ2aWNlLmluc3RhbmNlID0gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNZXZjdXQgbG9jYWxlJ2kgZGXEn2nFn3RpcmlyLlxyXG4gICAgICogRU46IENoYW5nZXMgY3VycmVudCBsb2NhbGUuXHJcbiAgICAgKi9cclxuICAgIHNldExvY2FsZShsb2NhbGU6IExvY2FsZUNvZGUpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLl9sb2NhbGUuc2V0KGxvY2FsZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWV2Y3V0IGxvY2FsZSdpIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgY3VycmVudCBsb2NhbGUuXHJcbiAgICAgKi9cclxuICAgIGdldExvY2FsZSgpOiBMb2NhbGVDb2RlIHtcclxuICAgICAgICByZXR1cm4gdGhpcy5fbG9jYWxlKCk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogWWVuaSBiaXIgbG9jYWxlIGVrbGVyIHZleWEgbWV2Y3V0IG9sYW7EsSBnw7xuY2VsbGVyLlxyXG4gICAgICogRU46IEFkZHMgYSBuZXcgbG9jYWxlIG9yIHVwZGF0ZXMgZXhpc3Rpbmcgb25lLlxyXG4gICAgICovXHJcbiAgICBhZGRMb2NhbGUobG9jYWxlOiBMb2NhbGVDb2RlLCBtZXNzYWdlczogTWVzc2FnZURpY3Rpb25hcnkpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLm1lc3NhZ2VzW2xvY2FsZV0gPSB7XHJcbiAgICAgICAgICAgIC4uLnRoaXMubWVzc2FnZXNbbG9jYWxlXSxcclxuICAgICAgICAgICAgLi4ubWVzc2FnZXMsXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCZWxpcmxpIGJpciBsb2NhbGUgacOnaW4gbWVzYWogZWtsZXIuXHJcbiAgICAgKiBFTjogQWRkcyBtZXNzYWdlcyBmb3IgYSBzcGVjaWZpYyBsb2NhbGUuXHJcbiAgICAgKi9cclxuICAgIGFkZE1lc3NhZ2VzKGxvY2FsZTogTG9jYWxlQ29kZSwgbWVzc2FnZXM6IE1lc3NhZ2VEaWN0aW9uYXJ5KTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5hZGRMb2NhbGUobG9jYWxlLCBtZXNzYWdlcyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYW5haHRhciBpw6dpbiDDp2V2aXJpIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgdHJhbnNsYXRpb24gZm9yIGEgc3BlY2lmaWMga2V5LlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBrZXkgLSBUUjogTWVzYWogYW5haHRhcsSxIC8gRU46IE1lc3NhZ2Uga2V5XHJcbiAgICAgKiBAcGFyYW0gcGFyYW1zIC0gVFI6IFBsYWNlaG9sZGVyIHBhcmFtZXRyZWxlcmkgLyBFTjogUGxhY2Vob2xkZXIgcGFyYW1ldGVyc1xyXG4gICAgICogQHJldHVybnMgVFI6IMOHZXZyaWxtacWfIG1lc2FqIC8gRU46IFRyYW5zbGF0ZWQgbWVzc2FnZVxyXG4gICAgICovXHJcbiAgICB0KGtleTogVmFsaWRhdGlvbk1lc3NhZ2VLZXksIHBhcmFtcz86IE1lc3NhZ2VQYXJhbXMpOiBzdHJpbmcge1xyXG4gICAgICAgIHJldHVybiB0aGlzLnRyYW5zbGF0ZShrZXksIHBhcmFtcyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYW5haHRhciBpw6dpbiDDp2V2aXJpIGTDtm5kw7xyw7xyICh1enVuIGZvcm0pLlxyXG4gICAgICogRU46IFJldHVybnMgdHJhbnNsYXRpb24gZm9yIGEgc3BlY2lmaWMga2V5IChsb25nIGZvcm0pLlxyXG4gICAgICovXHJcbiAgICB0cmFuc2xhdGUoa2V5OiBWYWxpZGF0aW9uTWVzc2FnZUtleSwgcGFyYW1zPzogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgbG9jYWxlID0gdGhpcy5fbG9jYWxlKCk7XHJcblxyXG4gICAgICAgIC8vIFRSOiDDlm5jZSBtZXZjdXQgbG9jYWxlJ2RlIGFyYVxyXG4gICAgICAgIC8vIEVOOiBGaXJzdCBzZWFyY2ggaW4gY3VycmVudCBsb2NhbGVcclxuICAgICAgICBsZXQgbWVzc2FnZSA9IHRoaXMubWVzc2FnZXNbbG9jYWxlXT8uW2tleV07XHJcblxyXG4gICAgICAgIC8vIFRSOiBZb2tzYSBmYWxsYmFjayBsb2NhbGUnZGUgYXJhXHJcbiAgICAgICAgLy8gRU46IElmIG5vdCBmb3VuZCwgc2VhcmNoIGluIGZhbGxiYWNrIGxvY2FsZVxyXG4gICAgICAgIGlmICghbWVzc2FnZSAmJiBsb2NhbGUgIT09IHRoaXMuX2ZhbGxiYWNrTG9jYWxlKSB7XHJcbiAgICAgICAgICAgIG1lc3NhZ2UgPSB0aGlzLm1lc3NhZ2VzW3RoaXMuX2ZhbGxiYWNrTG9jYWxlXT8uW2tleV07XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogSMOibMOiIHlva3NhIGtleSdpIGTDtm5kw7xyXHJcbiAgICAgICAgLy8gRU46IElmIHN0aWxsIG5vdCBmb3VuZCwgcmV0dXJuIGtleVxyXG4gICAgICAgIGlmICghbWVzc2FnZSkge1xyXG4gICAgICAgICAgICByZXR1cm4ga2V5O1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IFBhcmFtZXRyZWxlcmkgeWVybGXFn3RpclxyXG4gICAgICAgIC8vIEVOOiBSZXBsYWNlIHBhcmFtZXRlcnNcclxuICAgICAgICBpZiAocGFyYW1zKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlKG1lc3NhZ2UsIHBhcmFtcyk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gbWVzc2FnZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCZWxpcmxpIGJpciBsb2NhbGUgacOnaW4gw6dldmlyaSBkw7ZuZMO8csO8ci5cclxuICAgICAqIEVOOiBSZXR1cm5zIHRyYW5zbGF0aW9uIGZvciBhIHNwZWNpZmljIGxvY2FsZS5cclxuICAgICAqL1xyXG4gICAgdHJhbnNsYXRlRm9yKGxvY2FsZTogTG9jYWxlQ29kZSwga2V5OiBWYWxpZGF0aW9uTWVzc2FnZUtleSwgcGFyYW1zPzogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XHJcbiAgICAgICAgbGV0IG1lc3NhZ2UgPSB0aGlzLm1lc3NhZ2VzW2xvY2FsZV0/LltrZXldO1xyXG5cclxuICAgICAgICBpZiAoIW1lc3NhZ2UpIHtcclxuICAgICAgICAgICAgbWVzc2FnZSA9IHRoaXMubWVzc2FnZXNbdGhpcy5fZmFsbGJhY2tMb2NhbGVdPy5ba2V5XTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmICghbWVzc2FnZSkge1xyXG4gICAgICAgICAgICByZXR1cm4ga2V5O1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHBhcmFtcykge1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZShtZXNzYWdlLCBwYXJhbXMpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIG1lc3NhZ2U7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWVzYWogacOnaW5kZWtpIHBsYWNlaG9sZGVyJ2xhcsSxIGRlxJ9lcmxlcmxlIGRlxJ9pxZ90aXJpci5cclxuICAgICAqIEVOOiBSZXBsYWNlcyBwbGFjZWhvbGRlcnMgaW4gbWVzc2FnZSB3aXRoIHZhbHVlcy5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBpbnRlcnBvbGF0ZShtZXNzYWdlOiBzdHJpbmcsIHBhcmFtczogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XHJcbiAgICAgICAgcmV0dXJuIG1lc3NhZ2UucmVwbGFjZSgvXFx7KFxcdyspXFx9L2csIChfLCBrZXkpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgdmFsdWUgPSBwYXJhbXNba2V5XTtcclxuICAgICAgICAgICAgcmV0dXJuIHZhbHVlICE9PSB1bmRlZmluZWQgPyBTdHJpbmcodmFsdWUpIDogYHske2tleX19YDtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEZXN0ZWtsZW5lbiBsb2NhbGUnbGVyaW4gbGlzdGVzaW5pIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgbGlzdCBvZiBzdXBwb3J0ZWQgbG9jYWxlcy5cclxuICAgICAqL1xyXG4gICAgZ2V0U3VwcG9ydGVkTG9jYWxlcygpOiBMb2NhbGVDb2RlW10ge1xyXG4gICAgICAgIHJldHVybiBPYmplY3Qua2V5cyh0aGlzLm1lc3NhZ2VzKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCaXIgbG9jYWxlJ2luIGRlc3Rla2xlbmlwIGRlc3Rla2xlbm1lZGnEn2luaSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIGlmIGEgbG9jYWxlIGlzIHN1cHBvcnRlZC5cclxuICAgICAqL1xyXG4gICAgaXNMb2NhbGVTdXBwb3J0ZWQobG9jYWxlOiBMb2NhbGVDb2RlKTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIGxvY2FsZSBpbiB0aGlzLm1lc3NhZ2VzO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJpciBtZXNhaiBhbmFodGFyxLFuxLFuIG1ldmN1dCBsb2NhbGUnZGUgdGFuxLFtbMSxIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxyXG4gICAgICogRU46IENoZWNrcyBpZiBhIG1lc3NhZ2Uga2V5IGlzIGRlZmluZWQgaW4gY3VycmVudCBsb2NhbGUuXHJcbiAgICAgKi9cclxuICAgIGhhc0tleShrZXk6IFZhbGlkYXRpb25NZXNzYWdlS2V5KTogYm9vbGVhbiB7XHJcbiAgICAgICAgY29uc3QgbG9jYWxlID0gdGhpcy5fbG9jYWxlKCk7XHJcbiAgICAgICAgcmV0dXJuICEhKHRoaXMubWVzc2FnZXNbbG9jYWxlXT8uW2tleV0gfHwgdGhpcy5tZXNzYWdlc1t0aGlzLl9mYWxsYmFja0xvY2FsZV0/LltrZXldKTtcclxuICAgIH1cclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IEhlbHBlciBGdW5jdGlvbnNcclxuLy8gRU46IEhlbHBlciBGdW5jdGlvbnNcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8qKlxyXG4gKiBUUjogR2xvYmFsIEkxOG4gaW5zdGFuY2UnxLEgZMO2bmTDvHLDvHIuXHJcbiAqIEVOOiBSZXR1cm5zIGdsb2JhbCBJMThuIGluc3RhbmNlLlxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGdldEkxOG4oKTogSTE4blNlcnZpY2Uge1xyXG4gICAgcmV0dXJuIEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogSMSxemzEsSDDp2V2aXJpIGZvbmtzaXlvbnUuXHJcbiAqIEVOOiBRdWljayB0cmFuc2xhdGlvbiBmdW5jdGlvbi5cclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiBjb25zdCBtc2cgPSB0KCdzdHJpbmcubWluJywgeyBtaW46IDMgfSk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIHQoa2V5OiBWYWxpZGF0aW9uTWVzc2FnZUtleSwgcGFyYW1zPzogTWVzc2FnZVBhcmFtcyk6IHN0cmluZyB7XHJcbiAgICByZXR1cm4gSTE4blNlcnZpY2UuZ2V0SW5zdGFuY2UoKS50KGtleSwgcGFyYW1zKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBMb2NhbGUnaSBkZcSfacWfdGlyaXIuXHJcbiAqIEVOOiBDaGFuZ2VzIGxvY2FsZS5cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBzZXRMb2NhbGUobG9jYWxlOiBMb2NhbGVDb2RlKTogdm9pZCB7XHJcbiAgICBJMThuU2VydmljZS5nZXRJbnN0YW5jZSgpLnNldExvY2FsZShsb2NhbGUpO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IE1ldmN1dCBsb2NhbGUnaSBkw7ZuZMO8csO8ci5cclxuICogRU46IFJldHVybnMgY3VycmVudCBsb2NhbGUuXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gZ2V0TG9jYWxlKCk6IExvY2FsZUNvZGUge1xyXG4gICAgcmV0dXJuIEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCkuZ2V0TG9jYWxlKCk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogQ3VzdG9tIG1lc2FqbGFyIGVrbGVyLlxyXG4gKiBFTjogQWRkcyBjdXN0b20gbWVzc2FnZXMuXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gYWRkTWVzc2FnZXMobG9jYWxlOiBMb2NhbGVDb2RlLCBtZXNzYWdlczogTWVzc2FnZURpY3Rpb25hcnkpOiB2b2lkIHtcclxuICAgIEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCkuYWRkTWVzc2FnZXMobG9jYWxlLCBtZXNzYWdlcyk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogQnJvd3NlciBsb2NhbGUnaW5pIGFsZ8SxbGFyLlxyXG4gKiBFTjogRGV0ZWN0cyBicm93c2VyIGxvY2FsZS5cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBkZXRlY3RCcm93c2VyTG9jYWxlKCk6IExvY2FsZUNvZGUge1xyXG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnKSB7XHJcbiAgICAgICAgcmV0dXJuICdlbic7XHJcbiAgICB9XHJcblxyXG4gICAgY29uc3QgYnJvd3NlckxhbmcgPSBuYXZpZ2F0b3IubGFuZ3VhZ2U/LnNwbGl0KCctJylbMF0/LnRvTG93ZXJDYXNlKCk7XHJcblxyXG4gICAgaWYgKGJyb3dzZXJMYW5nICYmIEkxOG5TZXJ2aWNlLmdldEluc3RhbmNlKCkuaXNMb2NhbGVTdXBwb3J0ZWQoYnJvd3NlckxhbmcpKSB7XHJcbiAgICAgICAgcmV0dXJuIGJyb3dzZXJMYW5nO1xyXG4gICAgfVxyXG5cclxuICAgIHJldHVybiAnZW4nO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IEJyb3dzZXIgbG9jYWxlJ2luaSBvdG9tYXRpayBvbGFyYWsgYXlhcmxhci5cclxuICogRU46IEF1dG9tYXRpY2FsbHkgc2V0cyBicm93c2VyIGxvY2FsZS5cclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiB1c2VBdXRvTG9jYWxlKCk6IExvY2FsZUNvZGUge1xyXG4gICAgY29uc3QgbG9jYWxlID0gZGV0ZWN0QnJvd3NlckxvY2FsZSgpO1xyXG4gICAgc2V0TG9jYWxlKGxvY2FsZSk7XHJcbiAgICByZXR1cm4gbG9jYWxlO1xyXG59Il19