import { z } from 'zod';
import * as i0 from '@angular/core';
import { signal, computed, Injectable, effect, inject, ElementRef, Renderer2, DestroyRef, input, Directive, EventEmitter, Output, Input, ChangeDetectionStrategy, Component, forwardRef, output, InjectionToken } from '@angular/core';
import * as i1 from '@angular/forms';
import { NG_VALUE_ACCESSOR, NG_VALIDATORS, FormControl, FormGroup, FormsModule } from '@angular/forms';
import * as i1$1 from '@angular/cdk/drag-drop';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { NgStyle } from '@angular/common';

/**
 * @fileoverview
 * TR: Alan (Field) konfigürasyon seçeneklerini tanımlayan arayüz.
 * Bir form alanının görünürlüğü, zorunluluğu ve kullanıcıya sunulan ipuçları gibi
 * temel yapılandırma ayarlarını belirler.
 *
 * EN: Interface defining field configuration options.
 * Determines the basic configuration settings of a form field,
 * such as visibility, requirement status, and hints presented to the user.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */

/**
 * @fileoverview
 * TR: Dış kaynaktan veri import işleminin sonucunu temsil eden arayüz.
 * Başarı durumunda veri, hata durumunda detaylı hata bilgisi içerir.
 *
 * EN: Interface representing the result of importing data from external source.
 * Contains data on success, detailed error information on failure.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */

/**
 * @fileoverview
 * TR: Zignal core interface'lerinin barrel export dosyası.
 * Tüm temel arayüzler ve tipler buradan dışa aktarılır.
 *
 * EN: Barrel export file for Zignal core interfaces.
 * All base interfaces and types are exported from here.
 */

/**
 * @fileoverview
 * TR: T﷿m form alan1 t﷿rlerinin t﷿retildii soyut temel s1n1f.
 * IField aray﷿z﷿n﷿ implemente eder ve ortak i_levsellii merkezi olarak salar.
 * Alt s1n1flar sadece kendilerine ﷿zg﷿ schema() metodunu implemente eder.
 *
 * EN: Abstract base class from which all form field types are derived.
 * Implements the IField interface and provides common functionality centrally.
 * Subclasses only implement their specific schema() method.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: T﷿m Zignal form alanlar1n1n temel s1n1f1.
 * Bu abstract class, form alanlar1 i﷿in gerekli t﷿m ortak i_levsellii salar:
 *
 * - **Reaktif State Y﷿netimi**: Angular Signals ile fine-grained reactivity
 * - **Validasyon**: Zod schema entegrasyonu ile type-safe dorulama
 * - **Veri D﷿n﷿_﷿m﷿**: Import/Export i_lemleri i﷿in standart metodlar
 * - **UI Sunumu**: Deerlerin kullan1c1 dostu g﷿sterimi
 *
 * Alt s1n1flar (StringField, NumberField vb.) sadece `schema()` metodunu
 * override ederek kendi validasyon kurallar1n1 tan1mlar.
 *
 * EN: Base class for all Zignal form fields.
 * This abstract class provides all common functionality required for form fields:
 *
 * - **Reactive State Management**: Fine-grained reactivity with Angular Signals
 * - **Validation**: Type-safe validation with Zod schema integration
 * - **Data Transformation**: Standard methods for Import/Export operations
 * - **UI Presentation**: User-friendly display of values
 *
 * Subclasses (StringField, NumberField, etc.) only override the `schema()` method
 * to define their own validation rules.
 *
 * @template T - TR: Alan1n ta_1d11 veri tipi (string, number, Date vb.)
 *               EN: Data type held by the field (string, number, Date, etc.)
 *
 * @example
 * ```typescript
 * // Yeni bir field tipi olu_turma
 * class EmailField extends BaseField<string> {
 *   schema(): z.ZodType<string> {
 *     const base = z.string().email('Ge﷿erli bir e-posta giriniz');
 *     return this.applyRequired(base);
 *   }
 * }
 *
 * // Kullan1m
 * const emailField = new EmailField('email', 'E-posta Adresi', { required: true });
 * const state = emailField.createValue('');
 *
 * state.value.set('test@example.com');
 * console.log(state.valid()); // true
 * ```
 */
class BaseField {
    name;
    label;
    config;
    /**
     * TR: BaseField constructor'1. T﷿m field'lar i﷿in ortak ba_latma i_lemlerini yapar.
     *
     * EN: BaseField constructor. Performs common initialization for all fields.
     *
     * @param name - TR: Alan1n benzersiz tan1mlay1c1s1. Form state'inde key olarak kullan1l1r.
     *               camelCase format1nda olmal1 (﷿rn: 'firstName', 'emailAddress').
     *               EN: Unique identifier of the field. Used as key in form state.
     *               Should be in camelCase format (e.g., 'firstName', 'emailAddress').
     *
     * @param label - TR: Kullan1c1 aray﷿z﷿nde g﷿sterilecek etiket.
     *                Input ﷿st﷿nde, tablo ba_l11nda veya hata mesajlar1nda kullan1l1r.
     *                EN: Label to be displayed in user interface.
     *                Used above inputs, in table headers, or in error messages.
     *
     * @param config - TR: Opsiyonel alan yap1land1rmas1.
     *                 required, hint, placeholder gibi ortak ayarlar1 i﷿erir.
     *                 EN: Optional field configuration.
     *                 Contains common settings like required, hint, placeholder.
     *
     * @example
     * ```typescript
     * class CustomField extends BaseField<string> {
     *   constructor(name: string, label: string, config?: FieldConfig) {
     *     super(name, label, config);
     *   }
     *
     *   schema() { return z.string(); }
     * }
     *
     * const field = new CustomField('username', 'Kullan1c1 Ad1', {
     *   required: true,
     *   placeholder: 'johndoe',
     *   hint: 'En az 3 karakter olmal1d1r'
     * });
     * ```
     */
    constructor(name, label, config = {}) {
        this.name = name;
        this.label = label;
        this.config = config;
    }
    /**
     * TR: Alan i﷿in reaktif state nesnesini (FieldValue) olu_turur ve d﷿nd﷿r﷿r.
     *
     * Bu metod Angular Signals kullanarak _u yap1y1 olu_turur:
     * - `value`: Yaz1labilir sinyal - alan1n anl1k deeri
     * - `touched`: Yaz1labilir sinyal - kullan1c1 etkile_im durumu
     * - `error`: Computed sinyal - validasyon hata mesaj1 (sadece touched ise)
     * - `valid`: Computed sinyal - ge﷿erlilik durumu (touched'dan ba1ms1z)
     *
     * EN: Creates and returns the reactive state object (FieldValue) for the field.
     *
     * This method creates the following structure using Angular Signals:
     * - `value`: Writable signal - current value of the field
     * - `touched`: Writable signal - user interaction status
     * - `error`: Computed signal - validation error message (only if touched)
     * - `valid`: Computed signal - validity status (independent of touched)
     *
     * @param initial - TR: Ba_lang1﷿ deeri. Belirtilmezse undefined kullan1l1r.
     *                  EN: Initial value. Uses undefined if not specified.
     *
     * @returns TR: Signal tabanl1 reaktif alan state'i
     *          EN: Signal-based reactive field state
     *
     * @example
     * ```typescript
     * const emailField = new StringField('email', 'E-posta');
     * const state = emailField.createValue('');
     *
     * // UI'da input dei_tiinde
     * state.value.set(inputElement.value);
     *
     * // Blur event'inde touched i_aretle
     * state.touched.set(true);
     *
     * // Template'de error g﷿ster
     * @if (state.error()) {
     *   <mat-error>{{ state.error() }}</mat-error>
     * }
     *
     * // Form submit ﷿ncesi valid kontrol
     * if (!state.valid()) {
     *   state.touched.set(true); // Hatalar1 g﷿ster
     *   return;
     * }
     * ```
     */
    createValue(initial) {
        const value = signal(initial);
        const touched = signal(false);
        /**
         * TR: Validasyon sonucunu hesaplayan saf (pure) computed sinyal.
         * touched durumundan ba1ms1z olarak verinin ge﷿erliliini kontrol eder.
         * Her value dei_iminde otomatik yeniden hesaplan1r.
         *
         * EN: Pure computed signal that calculates validation result.
         * Checks data validity independent of touched state.
         * Automatically recalculated on each value change.
         */
        const validationResult = computed(() => {
            const zodResult = this.schema().safeParse(value());
            const zodIssues = zodResult.error?.issues ?? [];
            if (!zodResult.success) {
                // return { success: false, error: zodResult.error.errors[0]?.message ?? 'Geçersiz değer' };
                for (const issue of zodIssues) {
                    if (issue.message) {
                        return { success: false, error: issue.message };
                    }
                }
                return { success: false, error: 'Geçersiz değer' };
            }
            // Custom validator check
            if (this.config.customValidator) {
                const customError = this.config.customValidator(value());
                if (customError) {
                    return { success: false, error: customError };
                }
            }
            return { success: true, error: null };
        });
        /**
         * TR: Ge﷿erlilik durumu computed sinyali.
         * Sadece verinin valid olup olmad11na bakar, touched durumu ﷿nemsizdir.
         * Form submit kontrollerinde bu signal kullan1lmal1d1r.
         *
         * EN: Validity status computed signal.
         * Only checks if data is valid, touched state is irrelevant.
         * This signal should be used for form submit checks.
         */
        const valid = computed(() => validationResult().success);
        /**
         * TR: Hata mesaj1 computed sinyali.
         * Sadece touched=true ise hata mesaj1 d﷿ner, aksi halde null.
         * Bu sayede kullan1c1 hen﷿z yazmaya ba_lam1_ken hata g﷿rmez.
         *
         * EN: Error message computed signal.
         * Returns error message only if touched=true, otherwise null.
         * This way user doesn't see errors while still typing.
         */
        const error = computed(() => {
            // TR: Dokunulmad1ysa hata g﷿sterme (UX best practice)
            // EN: Don't show error if not touched (UX best practice)
            if (!touched())
                return null;
            const result = validationResult();
            // TR: Veri ge﷿erliyse hata yok
            // EN: No error if data is valid
            if (result.success)
                return null;
            // TR: 0lk hata mesaj1n1 d﷿n
            // EN: Return first error message
            return validationResult().error;
        });
        return { value, error, touched, valid };
    }
    /**
     * TR: Ham veriyi kullan1c1 aray﷿z﷿nde g﷿sterilmek ﷿zere formatlar.
     * Tablo h﷿creleri, ﷿zet kartlar1 veya readonly g﷿r﷿n﷿mlerde kullan1l1r.
     *
     * Varsay1lan davran1_:
     * - null/undefined ﷿ tire (-) i_areti
     * - Dier deerler ﷿ String d﷿n﷿_﷿m﷿
     *
     * Alt s1n1flar daha spesifik formatlama i﷿in override edebilir.
     *
     * EN: Formats raw data for display in the user interface.
     * Used in table cells, summary cards, or readonly views.
     *
     * Default behavior:
     * - null/undefined ﷿ dash (-) character
     * - Other values ﷿ String conversion
     *
     * Subclasses can override for more specific formatting.
     *
     * @param value - TR: Formatlanacak ham deer
     *                EN: Raw value to format
     *
     * @returns TR: Kullan1c1 dostu string g﷿sterimi
     *          EN: User-friendly string representation
     *
     * @example
     * ```typescript
     * // DateField override ﷿rnei
     * present(value: Date | null): string {
     *   if (value == null) return '-';
     *   return new Intl.DateTimeFormat('tr-TR').format(value);
     * }
     *
     * // CurrencyField override ﷿rnei
     * present(value: number | null): string {
     *   if (value == null) return '-';
     *   return new Intl.NumberFormat('tr-TR', {
     *     style: 'currency',
     *     currency: 'TRY'
     *   }).format(value);
     * }
     * ```
     */
    present(value) {
        if (value == null)
            return '-';
        return String(value);
    }
    /**
     * TR: Uygulama i﷿i veriyi d1_a aktar1m format1na d﷿n﷿_t﷿r﷿r.
     * API g﷿nderimi, JSON export veya Excel export i﷿in kullan1l1r.
     *
     * Varsay1lan davran1_ deeri olduu gibi d﷿nd﷿r﷿r.
     * ﷿zel tipler (Date, File vb.) i﷿in alt s1n1flar override etmelidir.
     *
     * EN: Converts in-app data to export format.
     * Used for API submission, JSON export, or Excel export.
     *
     * Default behavior returns the value as is.
     * Subclasses should override for special types (Date, File, etc.).
     *
     * @param value - TR: D1_a aktar1lacak uygulama i﷿i deer
     *                EN: In-app value to export
     *
     * @returns TR: Serialize edilmi_ veri
     *          EN: Serialized data
     *
     * @example
     * ```typescript
     * // DateField override ﷿rnei
     * toExport(value: Date | null): string | null {
     *   return value?.toISOString() ?? null;
     * }
     * ```
     */
    toExport(value) {
        return value;
    }
    /**
     * TR: D1_ kaynaktan gelen ham veriyi uygulama tipine d﷿n﷿_t﷿r﷿r.
     * Zod schema ile parse ederek tip g﷿venlii salar.
     *
     * Ba_ar1s1z parse durumunda null d﷿ner (sessiz hata).
     * Detayl1 hata bilgisi i﷿in `fromImportWithDetails` kullan1n.
     *
     * EN: Converts raw data from external source to application type.
     * Provides type safety by parsing with Zod schema.
     *
     * Returns null on failed parse (silent error).
     * Use `fromImportWithDetails` for detailed error information.
     *
     * @param raw - TR: D1_ kaynaktan gelen ham veri
     *              EN: Raw data from external source
     *
     * @returns TR: Parse edilmi_ deer veya hata durumunda null
     *          EN: Parsed value or null on error
     *
     * @example
     * ```typescript
     * const dateField = new DateField('startDate', 'Ba_lang1﷿');
     *
     * // API'den gelen ISO string
     * const date = dateField.fromImport('2024-01-15T10:30:00Z');
     * // date = Date object veya null
     * ```
     */
    fromImport(raw) {
        const result = this.schema().safeParse(raw);
        return result.success ? result.data : null;
    }
    /**
     * TR: D1_ kaynaktan gelen veriyi detayl1 sonu﷿la birlikte parse eder.
     * fromImport'tan fark1: Hata durumunda detayl1 hata bilgisi d﷿ner.
     *
     * Kullan1m senaryolar1:
     * - Toplu import i_lemlerinde hata raporlama
     * - Kullan1c1ya spesifik hata mesaj1 g﷿sterme
     * - Hata loglamas1
     *
     * EN: Parses data from external source with detailed result.
     * Differs from fromImport: Returns detailed error info on failure.
     *
     * Usage scenarios:
     * - Error reporting in bulk import operations
     * - Showing specific error messages to user
     * - Error logging
     *
     * @param raw - TR: D1_ kaynaktan gelen ham veri
     *              EN: Raw data from external source
     *
     * @returns TR: Ba_ar1/hata durumu, veri ve hata detaylar1n1 i﷿eren nesne
     *          EN: Object containing success/error status, data, and error details
     *
     * @example
     * ```typescript
     * const result = field.fromImportWithDetails(rawValue);
     *
     * if (result.success) {
     *   console.log('Veri:', result.data);
     * } else {
     *   console.error('Hata:', result.error?.message);
     *   console.error('Konum:', result.error?.path?.join('.'));
     * }
     * ```
     */
    fromImportWithDetails(raw) {
        const result = this.schema().safeParse(raw);
        if (result.success) {
            return {
                success: true,
                data: result.data,
            };
        }
        const firstError = result.error.errors[0];
        return {
            success: false,
            data: null,
            error: {
                message: firstError?.message ?? 'Ge﷿ersiz veri',
                path: firstError?.path,
                code: firstError?.code,
            },
        };
    }
    /**
     * TR: Filtreleme aray﷿zlerinde kullan1lacak k1sa ﷿nizleme metni olu_turur.
     * Aktif filtre chip'lerinde veya ﷿zet g﷿r﷿n﷿mlerde g﷿sterilir.
     *
     * Varsay1lan davran1_ `present()` metodunu kullan1r.
     * Null deerler i﷿in null d﷿ner (filtre chip'i g﷿sterilmez).
     *
     * EN: Generates short preview text for use in filtering interfaces.
     * Displayed in active filter chips or summary views.
     *
     * Default behavior uses the `present()` method.
     * Returns null for null values (filter chip not shown).
     *
     * @param value - TR: ﷿nizlenecek deer
     *                EN: Value to preview
     *
     * @returns TR: K1sa ﷿nizleme metni veya null
     *          EN: Short preview text or null
     *
     * @example
     * ```typescript
     * // DateRangeField override ﷿rnei
     * filterPreview(value: DateRange | null): string | null {
     *   if (!value?.start || !value?.end) return null;
     *   return `${this.formatDate(value.start)} - ${this.formatDate(value.end)}`;
     * }
     * ```
     */
    filterPreview(value) {
        if (value == null)
            return null;
        return this.present(value);
    }
    /**
     * TR: Config'deki `required` ayar1na g﷿re _emay1 nullable/optional yapar veya olduu gibi b1rak1r.
     * Bu metod alt s1n1flar1n schema() metodunda kullan1lmak ﷿zere tasarlanm1_t1r.
     *
     * Davran1_:
     * - config.required = true ﷿ ^ema olduu gibi d﷿ner (zorunlu)
     * - config.required = false/undefined ﷿ ^ema nullable().optional() olur
     *
     * EN: Makes the schema nullable/optional based on the `required` setting in config, or leaves it as is.
     * This method is designed to be used in subclasses' schema() method.
     *
     * Behavior:
     * - config.required = true ﷿ Schema returned as is (required)
     * - config.required = false/undefined ﷿ Schema becomes nullable().optional()
     *
     * @param schema - TR: 0_lenecek Zod _emas1
     *                 EN: Zod schema to process
     *
     * @returns TR: Required durumuna g﷿re modifiye edilmi_ _ema
     *          EN: Schema modified according to required status
     *
     * @example
     * ```typescript
     * // Alt s1n1fta kullan1m
     * schema(): z.ZodType<string> {
     *   const base = z.string().min(1, 'Bu alan zorunludur');
     *   return this.applyRequired(base);
     * }
     * ```
     *
     * @protected
     */
    applyRequired(schema) {
        if (this.config.required) {
            return schema;
        }
        // TR: Zorunlu deilse null veya undefined kabul edilir
        // EN: If not required, null or undefined is accepted
        return schema.nullable().optional();
    }
}

/**
 * TR: Tek satır metin girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `minLength`: Minimum karakter sayısı
 * - `maxLength`: Maksimum karakter sayısı
 * - `pattern`: Regex pattern eşleşmesi
 * - `email`: E-posta formatı kontrolü
 * - `url`: URL formatı kontrolü
 *
 * EN: Zignal field implementation for single-line text input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `minLength`: Minimum character count
 * - `maxLength`: Maximum character count
 * - `pattern`: Regex pattern matching
 * - `email`: Email format validation
 * - `url`: URL format validation
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const nameField = new StringField('name', 'İsim', { required: true });
 *
 * // E-posta validasyonu ile
 * const emailField = new StringField('email', 'E-posta', {
 *   required: true,
 *   email: true
 * });
 *
 * // Karakter sınırı ile
 * const usernameField = new StringField('username', 'Kullanıcı Adı', {
 *   required: true,
 *   minLength: 3,
 *   maxLength: 20,
 *   pattern: /^[a-z0-9_]+$/,
 *   patternMessage: 'Sadece küçük harf, rakam ve alt çizgi kullanılabilir'
 * });
 * ```
 */
class StringField extends BaseField {
    config;
    type = 'string';
    /**
     * TR: StringField constructor'ı.
     *
     * EN: StringField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: String'e özgü yapılandırma seçenekleri
     *                 EN: String-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: String validasyonu için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * Uygulanan kurallar sırası:
     * 1. Temel string tipi
     * 2. minLength (varsa)
     * 3. maxLength (varsa)
     * 4. email formatı (varsa)
     * 5. url formatı (varsa)
     * 6. pattern (varsa)
     * 7. required/optional (applyRequired ile)
     *
     * EN: Creates Zod schema for string validation.
     * Dynamically adds validation rules based on config settings.
     *
     * Applied rules order:
     * 1. Base string type
     * 2. minLength (if set)
     * 3. maxLength (if set)
     * 4. email format (if set)
     * 5. url format (if set)
     * 6. pattern (if set)
     * 7. required/optional (via applyRequired)
     *
     * @returns TR: Yapılandırılmış Zod string şeması
     *          EN: Configured Zod string schema
     */
    schema() {
        let base = z.string();
        if (this.config.required) {
            base = base.min(1, t('required'));
        }
        // TR: Minimum karakter kontrolü
        // EN: Minimum character check
        if (this.config.minLength !== undefined) {
            base = base.min(this.config.minLength, t('string.min', { min: this.config.minLength }));
        }
        // TR: Maksimum karakter kontrolü
        // EN: Maximum character check
        if (this.config.maxLength !== undefined) {
            base = base.max(this.config.maxLength, t('string.max', { max: this.config.maxLength }));
        }
        // TR: E-posta formatı kontrolü
        // EN: Email format check
        if (this.config.email) {
            base = base.email(t('string.email'));
        }
        // TR: URL formatı kontrolü
        // EN: URL format check
        if (this.config.url) {
            base = base.url(t('string.url'));
        }
        // TR: Regex pattern kontrolü
        // EN: Regex pattern check
        if (this.config.pattern) {
            base = base.regex(this.config.pattern, this.config.patternMessage ?? t('string.pattern'));
        }
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
    }
    /**
     * TR: Boş string'leri de handle ederek değeri sunar.
     *
     * EN: Presents the value while handling empty strings.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Kullanıcı dostu gösterim
     *          EN: User-friendly display
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        return value;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi string'e dönüştürür.
     * Sayı ve boolean değerleri otomatik string'e çevirir.
     *
     * EN: Converts data from external source to string.
     * Automatically converts number and boolean values to string.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: String değer veya null
     *          EN: String value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: String ise direkt kullan
        // EN: Use directly if string
        if (typeof raw === 'string') {
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: Sayı veya boolean ise string'e çevir
        // EN: Convert to string if number or boolean
        if (typeof raw === 'number' || typeof raw === 'boolean') {
            const str = String(raw);
            return this.schema().safeParse(str).success ? str : null;
        }
        return null;
    }
}

/**
 * TR: Sayısal değer girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `min`: Minimum değer sınırı
 * - `max`: Maksimum değer sınırı
 * - `integer`: Sadece tam sayı
 * - `positive`: Sadece pozitif
 * - `negative`: Sadece negatif
 *
 * EN: Zignal field implementation for numeric value input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `min`: Minimum value limit
 * - `max`: Maximum value limit
 * - `integer`: Integer only
 * - `positive`: Positive only
 * - `negative`: Negative only
 *
 * @example
 * ```typescript
 * // Basit sayı alanı
 * const ageField = new NumberField('age', 'Yaş', {
 *   required: true,
 *   min: 0,
 *   max: 150,
 *   integer: true
 * });
 *
 * // Ondalıklı fiyat alanı
 * const priceField = new NumberField('price', 'Fiyat', {
 *   required: true,
 *   min: 0,
 *   positive: true,
 *   decimals: 2
 * });
 *
 * // Yüzde alanı
 * const rateField = new NumberField('rate', 'Oran', {
 *   min: 0,
 *   max: 100,
 *   step: 0.1
 * });
 * ```
 */
class NumberField extends BaseField {
    config;
    type = 'number';
    /**
     * TR: NumberField constructor'ı.
     *
     * EN: NumberField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Number'a özgü yapılandırma seçenekleri
     *                 EN: Number-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Sayısal validasyon için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * EN: Creates Zod schema for numeric validation.
     * Dynamically adds validation rules based on config settings.
     *
     * @returns TR: Yapılandırılmış Zod number şeması
     *          EN: Configured Zod number schema
     */
    schema() {
        let base = z.number({
            invalid_type_error: t('invalid'),
            required_error: t('required'),
        });
        // TR: Tam sayı kontrolü
        // EN: Integer check
        if (this.config.integer) {
            base = base.int(t('number.integer'));
        }
        // TR: Pozitif sayı kontrolü
        // EN: Positive number check
        if (this.config.positive) {
            base = base.positive(t('number.positive'));
        }
        // TR: Negatif sayı kontrolü
        // EN: Negative number check
        if (this.config.negative) {
            base = base.negative(t('number.negative'));
        }
        // TR: Minimum değer kontrolü
        // EN: Minimum value check
        if (this.config.min !== undefined) {
            base = base.min(this.config.min, t('number.min', { min: this.config.min }));
        }
        // TR: Maksimum değer kontrolü
        // EN: Maximum value check
        if (this.config.max !== undefined) {
            base = base.max(this.config.max, t('number.max', { max: this.config.max }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Sayıyı kullanıcı dostu formatta gösterir.
     * Locale ayarına göre binlik ayracı ve ondalık gösterimi yapar.
     *
     * EN: Displays number in user-friendly format.
     * Applies thousand separators and decimal display based on locale setting.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Formatlanmış sayı string'i
     *          EN: Formatted number string
     */
    present(value) {
        if (value == null)
            return '-';
        const locale = this.config.locale ?? 'tr-TR';
        const decimals = this.config.decimals ?? 2;
        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: this.config.integer ? 0 : undefined,
            maximumFractionDigits: this.config.integer ? 0 : decimals,
        }).format(value);
    }
    /**
     * TR: Dış kaynaktan gelen veriyi number'a dönüştürür.
     * String değerler parse edilir, virgül nokta'ya çevrilir.
     *
     * EN: Converts data from external source to number.
     * String values are parsed, comma is converted to dot.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Number değer veya null
     *          EN: Number value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten number ise direkt kullan
        // EN: Use directly if already number
        if (typeof raw === 'number') {
            if (isNaN(raw))
                return null;
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: String ise parse et
        // EN: Parse if string
        if (typeof raw === 'string') {
            // TR: Türkçe format desteği (virgülü noktaya çevir)
            // EN: Turkish format support (convert comma to dot)
            const normalized = raw.replace(',', '.').replace(/\s/g, '');
            const num = parseFloat(normalized);
            if (isNaN(num))
                return null;
            return this.schema().safeParse(num).success ? num : null;
        }
        return null;
    }
    /**
     * TR: Sayıyı API/export için hazırlar.
     * Her zaman number olarak döner, formatlama yapılmaz.
     *
     * EN: Prepares number for API/export.
     * Always returns as number, no formatting applied.
     *
     * @param value - TR: Export edilecek değer
     *                EN: Value to export
     * @returns TR: Number veya null
     *          EN: Number or null
     */
    toExport(value) {
        return value;
    }
}

/**
 * TR: Boolean (Evet/Hayır) değerler için Zignal alan implementasyonu.
 *
 * Kullanım alanları:
 * - Onay kutuları (Terms & Conditions, Newsletter vb.)
 * - Toggle switch'ler (Aktif/Pasif, Görünür/Gizli vb.)
 * - Evet/Hayır soruları
 *
 * EN: Zignal field implementation for Boolean (Yes/No) values.
 *
 * Use cases:
 * - Checkboxes (Terms & Conditions, Newsletter, etc.)
 * - Toggle switches (Active/Inactive, Visible/Hidden, etc.)
 * - Yes/No questions
 *
 * @example
 * ```typescript
 * // Basit checkbox
 * const acceptTerms = new BooleanField('acceptTerms', 'Şartları kabul ediyorum', {
 *   required: true
 * });
 *
 * // Toggle switch
 * const isActive = new BooleanField('isActive', 'Aktif', {
 *   displayAs: 'toggle',
 *   defaultValue: true
 * });
 *
 * // Özel etiketlerle
 * const hasInsurance = new BooleanField('hasInsurance', 'Sigorta Durumu', {
 *   trueLabel: 'Sigortalı',
 *   falseLabel: 'Sigortasız',
 *   displayAs: 'radio'
 * });
 * ```
 */
class BooleanField extends BaseField {
    config;
    type = 'boolean';
    /**
     * TR: BooleanField constructor'ı.
     *
     * EN: BooleanField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Boolean'a özgü yapılandırma seçenekleri
     *                 EN: Boolean-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Boolean validasyonu için Zod şemasını oluşturur.
     *
     * Not: `required: true` durumunda değerin `true` olması zorunludur.
     * Bu, "Şartları kabul ediyorum" gibi alanlar için kullanışlıdır.
     *
     * EN: Creates Zod schema for boolean validation.
     *
     * Note: When `required: true`, the value must be `true`.
     * This is useful for fields like "I accept the terms".
     *
     * @returns TR: Yapılandırılmış Zod boolean şeması
     *          EN: Configured Zod boolean schema
     */
    schema() {
        let base = z.boolean({
            invalid_type_error: t('invalid'),
            required_error: t('required'),
        });
        // TR: required durumunda değer true olmalı
        // EN: Value must be true when required
        if (this.config.required) {
            return base.refine((val) => val === true, {
                message: t('boolean.required'),
            });
        }
        return base;
    }
    /**
     * TR: Boolean değeri kullanıcı dostu formatta gösterir.
     * Config'deki trueLabel/falseLabel değerlerini kullanır.
     *
     * EN: Displays boolean value in user-friendly format.
     * Uses trueLabel/falseLabel values from config.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: true/false için karşılık gelen etiket
     *          EN: Corresponding label for true/false
     */
    present(value) {
        if (value == null)
            return '-';
        const trueLabel = this.config.trueLabel ?? 'Evet';
        const falseLabel = this.config.falseLabel ?? 'Hayır';
        return value ? trueLabel : falseLabel;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi boolean'a dönüştürür.
     * String 'true'/'false', sayı 1/0 gibi değerleri de kabul eder.
     *
     * EN: Converts data from external source to boolean.
     * Also accepts string 'true'/'false', number 1/0 values.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Boolean değer veya null
     *          EN: Boolean value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten boolean ise direkt kullan
        // EN: Use directly if already boolean
        if (typeof raw === 'boolean') {
            return raw;
        }
        // TR: String 'true'/'false' kontrolü
        // EN: String 'true'/'false' check
        if (typeof raw === 'string') {
            const normalized = raw.toLowerCase().trim();
            if (normalized === 'true' || normalized === '1' || normalized === 'evet') {
                return true;
            }
            if (normalized === 'false' || normalized === '0' || normalized === 'hayır') {
                return false;
            }
            return null;
        }
        // TR: Sayı 1/0 kontrolü
        // EN: Number 1/0 check
        if (typeof raw === 'number') {
            if (raw === 1)
                return true;
            if (raw === 0)
                return false;
            return null;
        }
        return null;
    }
    /**
     * TR: Boolean değeri export için hazırlar.
     *
     * EN: Prepares boolean value for export.
     *
     * @param value - TR: Export edilecek değer
     *                EN: Value to export
     * @returns TR: Boolean değer
     *          EN: Boolean value
     */
    toExport(value) {
        return value;
    }
}

/**
 * TR: Tarih değerleri için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `min`: Minimum tarih sınırı
 * - `max`: Maksimum tarih sınırı
 * - `minToday`: Bugün veya sonrası
 * - `maxToday`: Bugün veya öncesi
 *
 * EN: Zignal field implementation for date values.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `min`: Minimum date limit
 * - `max`: Maximum date limit
 * - `minToday`: Today or later
 * - `maxToday`: Today or earlier
 *
 * @example
 * ```typescript
 * // Doğum tarihi (geçmişte olmalı)
 * const birthDate = new DateField('birthDate', 'Doğum Tarihi', {
 *   required: true,
 *   maxToday: true
 * });
 *
 * // Randevu tarihi (gelecekte olmalı)
 * const appointmentDate = new DateField('appointmentDate', 'Randevu Tarihi', {
 *   required: true,
 *   minToday: true
 * });
 *
 * // Belirli tarih aralığı
 * const eventDate = new DateField('eventDate', 'Etkinlik Tarihi', {
 *   min: new Date('2024-01-01'),
 *   max: new Date('2024-12-31')
 * });
 * ```
 */
class DateField extends BaseField {
    config;
    type = 'date';
    /**
     * TR: DateField constructor'ı.
     *
     * EN: DateField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Date'e özgü yapılandırma seçenekleri
     *                 EN: Date-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Tarih validasyonu için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * EN: Creates Zod schema for date validation.
     * Dynamically adds validation rules based on config settings.
     *
     * @returns TR: Yapılandırılmış Zod date şeması
     *          EN: Configured Zod date schema
     */
    schema() {
        let base = z.date({
            invalid_type_error: t('date.invalid'),
            required_error: t('required'),
        });
        // TR: Minimum tarih kontrolü
        // EN: Minimum date check
        const minDate = this.config.minToday
            ? this.getStartOfDay(new Date())
            : this.config.min;
        if (minDate) {
            base = base.min(minDate, t('date.min', { min: this.formatDate(minDate) }));
        }
        // TR: Maksimum tarih kontrolü
        // EN: Maximum date check
        const maxDate = this.config.maxToday
            ? this.getEndOfDay(new Date())
            : this.config.max;
        if (maxDate) {
            base = base.max(maxDate, t('date.max', { max: this.formatDate(maxDate) }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Tarihi kullanıcı dostu formatta gösterir.
     * Locale ayarına göre formatlar.
     *
     * EN: Displays date in user-friendly format.
     * Formats according to locale setting.
     *
     * @param value - TR: Gösterilecek tarih
     *                EN: Date to display
     * @returns TR: Formatlanmış tarih string'i
     *          EN: Formatted date string
     */
    present(value) {
        if (value == null)
            return '-';
        const locale = this.config.locale ?? 'tr-TR';
        const format = this.config.format ?? {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        };
        return new Intl.DateTimeFormat(locale, format).format(value);
    }
    /**
     * TR: Tarihi API/export için ISO string formatına dönüştürür.
     *
     * EN: Converts date to ISO string format for API/export.
     *
     * @param value - TR: Export edilecek tarih
     *                EN: Date to export
     * @returns TR: ISO 8601 formatında string veya null
     *          EN: ISO 8601 format string or null
     */
    toExport(value) {
        return value?.toISOString() ?? null;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi Date objesine dönüştürür.
     * ISO string, timestamp ve Excel serial date formatlarını destekler.
     *
     * EN: Converts data from external source to Date object.
     * Supports ISO string, timestamp, and Excel serial date formats.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Date objesi veya null
     *          EN: Date object or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten Date ise direkt kullan
        // EN: Use directly if already Date
        if (raw instanceof Date) {
            return isNaN(raw.getTime()) ? null : raw;
        }
        // TR: String ise parse et (ISO 8601 veya locale format)
        // EN: Parse if string (ISO 8601 or locale format)
        if (typeof raw === 'string') {
            const date = new Date(raw);
            if (!isNaN(date.getTime())) {
                return this.schema().safeParse(date).success ? date : null;
            }
            // TR: Türkçe format desteği (DD.MM.YYYY)
            // EN: Turkish format support (DD.MM.YYYY)
            const trMatch = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
            if (trMatch) {
                const [, dayStr, monthStr, yearStr] = trMatch;
                const day = parseInt(dayStr);
                const month = parseInt(monthStr) - 1;
                const year = parseInt(yearStr);
                const parsed = new Date(year, month, day);
                // TR: JavaScript'in otomatik tarih taşmasını (overflow) kontrol et
                // EN: Check for JavaScript's automatic date overflow
                // Örn: 32.01.2024 -> 01.02.2024 olur, bu geçersiz kabul edilmeli
                if (parsed.getDate() !== day ||
                    parsed.getMonth() !== month ||
                    parsed.getFullYear() !== year) {
                    return null;
                }
                if (!isNaN(parsed.getTime())) {
                    return this.schema().safeParse(parsed).success ? parsed : null;
                }
            }
            return null;
        }
        // TR: Sayı ise timestamp veya Excel serial date olarak dene
        // EN: Try as timestamp or Excel serial date if number
        if (typeof raw === 'number') {
            // TR: Excel serial date kontrolü (1900'den itibaren gün sayısı)
            // EN: Excel serial date check (days since 1900)
            if (raw > 0 && raw < 2958466) {
                // 2958466 = 31.12.9999
                const excelDate = this.excelSerialToDate(raw);
                if (excelDate) {
                    return this.schema().safeParse(excelDate).success ? excelDate : null;
                }
            }
            // TR: Unix timestamp (milisaniye)
            // EN: Unix timestamp (milliseconds)
            const date = new Date(raw);
            if (!isNaN(date.getTime())) {
                return this.schema().safeParse(date).success ? date : null;
            }
            return null;
        }
        return null;
    }
    /**
     * TR: Excel serial date'i JavaScript Date'e dönüştürür.
     * Excel'de tarihler 1 Ocak 1900'den itibaren gün sayısı olarak tutulur.
     *
     * EN: Converts Excel serial date to JavaScript Date.
     * Excel stores dates as number of days since January 1, 1900.
     *
     * @param serial - TR: Excel serial date değeri
     *                 EN: Excel serial date value
     * @returns TR: Date objesi veya null
     *          EN: Date object or null
     * @private
     */
    excelSerialToDate(serial) {
        // TR: Excel'in 1900 yılı leap year bug'ı için düzeltme
        // EN: Correction for Excel's 1900 leap year bug
        const excelEpoch = new Date(1899, 11, 30);
        const days = Math.floor(serial);
        const date = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
        return isNaN(date.getTime()) ? null : date;
    }
    /**
     * TR: Günün başlangıcını (00:00:00) döndürür.
     *
     * EN: Returns start of day (00:00:00).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Günün başlangıcı
     *          EN: Start of day
     * @private
     */
    getStartOfDay(date) {
        const result = new Date(date);
        result.setHours(0, 0, 0, 0);
        return result;
    }
    /**
     * TR: Günün sonunu (23:59:59.999) döndürür.
     *
     * EN: Returns end of day (23:59:59.999).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Günün sonu
     *          EN: End of day
     * @private
     */
    getEndOfDay(date) {
        const result = new Date(date);
        result.setHours(23, 59, 59, 999);
        return result;
    }
    /**
     * TR: Tarihi basit formatta string'e çevirir (hata mesajları için).
     *
     * EN: Converts date to simple format string (for error messages).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Formatlanmış string
     *          EN: Formatted string
     * @private
     */
    formatDate(date) {
        return new Intl.DateTimeFormat(this.config.locale ?? 'tr-TR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(date);
    }
}

/**
 * TR: Dropdown/Select bileşeni için Zignal alan implementasyonu.
 *
 * Özellikler:
 * - Önceden tanımlı seçeneklerden tek seçim
 * - Value-Label mapping ile type-safe kullanım
 * - Opsiyonel arama (autocomplete) desteği
 * - Grup (optgroup) desteği
 *
 * EN: Zignal field implementation for dropdown/select component.
 *
 * Features:
 * - Single selection from predefined options
 * - Type-safe usage with value-label mapping
 * - Optional search (autocomplete) support
 * - Group (optgroup) support
 *
 * @template T - TR: Seçenek değerlerinin tipi (string, number, enum vb.)
 *               EN: Type of option values (string, number, enum, etc.)
 *
 * @example
 * ```typescript
 * // String seçenekler
 * const countryField = new SelectField('country', 'Ülke', {
 *   required: true,
 *   options: [
 *     { value: 'TR', label: 'Türkiye' },
 *     { value: 'US', label: 'Amerika' },
 *     { value: 'DE', label: 'Almanya' }
 *   ],
 *   searchable: true
 * });
 *
 * // Enum kullanımı
 * enum Status { Active = 'active', Inactive = 'inactive' }
 *
 * const statusField = new SelectField<Status>('status', 'Durum', {
 *   options: [
 *     { value: Status.Active, label: 'Aktif' },
 *     { value: Status.Inactive, label: 'Pasif' }
 *   ]
 * });
 *
 * // Gruplu seçenekler
 * const cityField = new SelectField('city', 'Şehir', {
 *   options: [
 *     { value: 'ist', label: 'İstanbul', group: 'Marmara' },
 *     { value: 'ank', label: 'Ankara', group: 'İç Anadolu' },
 *     { value: 'izm', label: 'İzmir', group: 'Ege' }
 *   ]
 * });
 * ```
 */
class SelectField extends BaseField {
    config;
    type = 'select';
    /**
     * TR: SelectField constructor'ı.
     *
     * EN: SelectField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Select'e özgü yapılandırma seçenekleri
     *                 EN: Select-specific configuration options
     */
    constructor(name, label, config) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Select validasyonu için Zod şemasını oluşturur.
     * Seçilen değerin options listesinde olup olmadığını kontrol eder.
     *
     * EN: Creates Zod schema for select validation.
     * Checks if selected value exists in options list.
     *
     * @returns TR: Yapılandırılmış Zod şeması
     *          EN: Configured Zod schema
     */
    schema() {
        const validValues = this.config.options
            .filter((opt) => !opt.disabled)
            .map((opt) => opt.value);
        // TR: Geçerli değerler listesiyle enum benzeri validasyon
        // EN: Enum-like validation with valid values list
        const base = z.custom((val) => validValues.includes(val), {
            message: t('select.invalid'),
        });
        return this.applyRequired(base);
    }
    /**
     * TR: Seçili değerin label'ını gösterir.
     * Değer options listesinde bulunamazsa değerin kendisini gösterir.
     *
     * EN: Displays the label of selected value.
     * Shows the value itself if not found in options list.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Seçeneğin label'ı veya değerin kendisi
     *          EN: Option's label or value itself
     */
    present(value) {
        if (value == null)
            return '-';
        const option = this.config.options.find((opt) => opt.value === value);
        return option?.label ?? String(value);
    }
    /**
     * TR: Dış kaynaktan gelen veriyi seçenek değerine dönüştürür.
     * Hem value hem de label ile eşleşme yapar.
     *
     * EN: Converts data from external source to option value.
     * Matches both by value and label.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Eşleşen seçenek değeri veya null
     *          EN: Matching option value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Direkt value eşleşmesi
        // EN: Direct value match
        const byValue = this.config.options.find((opt) => opt.value === raw);
        if (byValue)
            return byValue.value;
        // TR: String ise label ile de eşleştir
        // EN: Also match by label if string
        if (typeof raw === 'string') {
            const byLabel = this.config.options.find((opt) => opt.label.toLowerCase() === raw.toLowerCase());
            if (byLabel)
                return byLabel.value;
        }
        return null;
    }
    /**
     * TR: Seçeneği filtreleme önizlemesi için hazırlar.
     *
     * EN: Prepares option for filter preview.
     *
     * @param value - TR: Önizlenecek değer
     *                EN: Value to preview
     * @returns TR: Seçenek label'ı veya null
     *          EN: Option label or null
     */
    filterPreview(value) {
        if (value == null)
            return null;
        return this.present(value);
    }
    // =========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // =========================================================================
    /**
     * TR: Tüm seçenekleri döndürür.
     *
     * EN: Returns all options.
     *
     * @returns TR: Seçenek listesi
     *          EN: Options list
     */
    getOptions() {
        return this.config.options;
    }
    /**
     * TR: Aktif (disabled olmayan) seçenekleri döndürür.
     *
     * EN: Returns active (not disabled) options.
     *
     * @returns TR: Aktif seçenek listesi
     *          EN: Active options list
     */
    getActiveOptions() {
        return this.config.options.filter((opt) => !opt.disabled);
    }
    /**
     * TR: Belirli bir değere ait seçeneği döndürür.
     *
     * EN: Returns option for specific value.
     *
     * @param value - TR: Aranacak değer
     *                EN: Value to search
     * @returns TR: Bulunan seçenek veya undefined
     *          EN: Found option or undefined
     */
    getOptionByValue(value) {
        return this.config.options.find((opt) => opt.value === value);
    }
    /**
     * TR: Seçenekleri gruplara göre gruplar.
     *
     * EN: Groups options by group.
     *
     * @returns TR: Grup adı -> seçenekler map'i
     *          EN: Group name -> options map
     */
    getGroupedOptions() {
        const grouped = new Map();
        for (const option of this.config.options) {
            const group = option.group;
            if (!grouped.has(group)) {
                grouped.set(group, []);
            }
            grouped.get(group).push(option);
        }
        return grouped;
    }
}

/**
 * TR: Şifre girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `minLength`: Minimum karakter sayısı (varsayılan: 8)
 * - `maxLength`: Maksimum karakter sayısı
 * - `requireUppercase`: En az bir büyük harf
 * - `requireLowercase`: En az bir küçük harf
 * - `requireNumber`: En az bir rakam
 * - `requireSpecial`: En az bir özel karakter
 *
 * EN: Zignal field implementation for password input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `minLength`: Minimum character count (default: 8)
 * - `maxLength`: Maximum character count
 * - `requireUppercase`: At least one uppercase letter
 * - `requireLowercase`: At least one lowercase letter
 * - `requireNumber`: At least one number
 * - `requireSpecial`: At least one special character
 *
 * @example
 * ```typescript
 * // Güçlü şifre gereksinimleri
 * const password = new PasswordField('password', 'Şifre', {
 *   required: true,
 *   minLength: 8,
 *   requireUppercase: true,
 *   requireNumber: true,
 *   requireSpecial: true
 * });
 *
 * // Basit şifre
 * const simplePassword = new PasswordField('pin', 'PIN', {
 *   required: true,
 *   minLength: 4,
 *   maxLength: 6
 * });
 * ```
 */
class PasswordField extends BaseField {
    config;
    type = 'password';
    DEFAULT_MIN_LENGTH = 8;
    DEFAULT_SPECIAL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Şifre validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for password validation.
     */
    schema() {
        const minLen = this.config.minLength ?? this.DEFAULT_MIN_LENGTH;
        const specialChars = this.config.specialChars ?? this.DEFAULT_SPECIAL_CHARS;
        const escapedSpecialChars = specialChars.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&');
        let base = z.string().min(minLen, t('password.min', { min: minLen }));
        if (this.config.required) {
            base = base.min(1, t('required'));
        }
        if (this.config.maxLength !== undefined) {
            base = base.max(this.config.maxLength, t('password.max', { max: this.config.maxLength }));
        }
        if (this.config.requireUppercase) {
            base = base.regex(/[A-Z]/, t('password.uppercase'));
        }
        if (this.config.requireLowercase) {
            base = base.regex(/[a-z]/, t('password.lowercase'));
        }
        if (this.config.requireNumber) {
            base = base.regex(/[0-9]/, t('password.number'));
        }
        if (this.config.requireSpecial) {
            base = base.regex(new RegExp(`[${escapedSpecialChars}]`), t('password.special'));
        }
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
    }
    /**
     * TR: Şifreyi maskeli olarak gösterir.
     * EN: Displays password as masked.
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        return '••••••••';
    }
    /**
     * TR: Şifre gücünü hesaplar.
     * EN: Calculates password strength.
     *
     * @param value - TR: Şifre değeri / EN: Password value
     * @returns TR: Şifre gücü seviyesi / EN: Password strength level
     */
    calculateStrength(value) {
        if (!value || value.length === 0)
            return 'weak';
        let score = 0;
        // Uzunluk puanı
        if (value.length >= 8)
            score++;
        if (value.length >= 12)
            score++;
        if (value.length >= 16)
            score++;
        // Karakter çeşitliliği
        if (/[a-z]/.test(value))
            score++;
        if (/[A-Z]/.test(value))
            score++;
        if (/[0-9]/.test(value))
            score++;
        if (/[^a-zA-Z0-9]/.test(value))
            score++;
        if (score <= 2)
            return 'weak';
        if (score <= 4)
            return 'fair';
        if (score <= 6)
            return 'good';
        return 'strong';
    }
    /**
     * TR: Şifre gücü yüzdesini döndürür (0-100).
     * EN: Returns password strength percentage (0-100).
     */
    getStrengthPercentage(value) {
        const strength = this.calculateStrength(value);
        const map = {
            weak: 25,
            fair: 50,
            good: 75,
            strong: 100,
        };
        return map[strength];
    }
}

/**
 * TR: Yaygın tek kullanımlık e-posta domainleri.
 * EN: Common disposable email domains.
 */
const DISPOSABLE_DOMAINS = [
    'tempmail.com',
    'throwaway.com',
    'guerrillamail.com',
    'mailinator.com',
    '10minutemail.com',
    'temp-mail.org',
    'fakeinbox.com',
    'trashmail.com',
    'yopmail.com',
    'getnada.com',
];
/**
 * TR: E-posta girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - E-posta format validasyonu (otomatik)
 * - `allowedDomains`: Sadece belirli domainleri kabul et
 * - `blockedDomains`: Belirli domainleri engelle
 * - `blockDisposable`: Tek kullanımlık e-postaları engelle
 *
 * EN: Zignal field implementation for email input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - Email format validation (automatic)
 * - `allowedDomains`: Accept only specific domains
 * - `blockedDomains`: Block specific domains
 * - `blockDisposable`: Block disposable emails
 *
 * @example
 * ```typescript
 * // Basit e-posta alanı
 * const email = new EmailField('email', 'E-posta', {
 *   required: true
 * });
 *
 * // Kurumsal e-posta zorunlu
 * const workEmail = new EmailField('workEmail', 'İş E-postası', {
 *   required: true,
 *   allowedDomains: ['company.com', 'company.org'],
 *   blockDisposable: true
 * });
 * ```
 */
class EmailField extends BaseField {
    config;
    type = 'email';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: E-posta validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for email validation.
     */
    schema() {
        let base = z.string().email(t('string.email'));
        if (this.config.required) {
            base = base.refine((email) => email.trim().length > 0, { message: t('required') });
        }
        // TR: Domain kontrolü
        // EN: Domain check
        if (this.config.allowedDomains?.length) {
            const allowed = this.config.allowedDomains;
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? allowed.includes(domain.toLowerCase()) : false;
            }, {
                message: t('email.allowedDomains', { domains: allowed.join(', ') })
            });
        }
        if (this.config.blockedDomains?.length) {
            const blocked = this.config.blockedDomains;
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? !blocked.includes(domain.toLowerCase()) : true;
            }, { message: t('email.blockedDomain') });
        }
        if (this.config.blockDisposable) {
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? !DISPOSABLE_DOMAINS.includes(domain.toLowerCase()) : true;
            }, { message: t('email.blockDisposable') });
        }
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
    }
    /**
     * TR: E-posta adresinden domain'i çıkarır.
     * EN: Extracts domain from email address.
     */
    extractDomain(email) {
        const parts = email.split('@');
        return parts.length === 2 ? parts[1] : null;
    }
    /**
     * TR: E-postayı normalize eder (küçük harf).
     * EN: Normalizes email (lowercase).
     */
    normalize(value) {
        if (!value)
            return null;
        return this.config.lowercase !== false ? value.toLowerCase().trim() : value.trim();
    }
    /**
     * TR: Dışa aktarım için e-postayı normalize eder.
     * EN: Normalizes email for export.
     */
    toExport(value) {
        return this.normalize(value);
    }
    /**
     * TR: İçe aktarımda e-postayı normalize eder.
     * EN: Normalizes email on import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw !== 'string')
            return null;
        const normalized = this.normalize(raw);
        if (!normalized)
            return null;
        return this.schema().safeParse(normalized).success ? normalized : null;
    }
}

/**
 * TR: URL girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - URL format validasyonu (otomatik)
 * - `allowedProtocols`: İzin verilen protokoller
 * - `requireHttps`: HTTPS zorunluluğu
 * - `allowedDomains`: Sadece belirli domainleri kabul et
 * - `blockedDomains`: Belirli domainleri engelle
 * - `requirePath`: Path zorunluluğu
 *
 * EN: Zignal field implementation for URL input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - URL format validation (automatic)
 * - `allowedProtocols`: Allowed protocols
 * - `requireHttps`: HTTPS requirement
 * - `allowedDomains`: Accept only specific domains
 * - `blockedDomains`: Block specific domains
 * - `requirePath`: Path requirement
 *
 * @example
 * ```typescript
 * // Basit URL alanı
 * const website = new UrlField('website', 'Web Sitesi', {
 *   required: true
 * });
 *
 * // Güvenli URL zorunlu
 * const secureUrl = new UrlField('apiEndpoint', 'API Endpoint', {
 *   required: true,
 *   requireHttps: true
 * });
 *
 * // Sadece belirli domainler
 * const socialUrl = new UrlField('linkedin', 'LinkedIn Profili', {
 *   allowedDomains: ['linkedin.com', 'www.linkedin.com']
 * });
 * ```
 */
class UrlField extends BaseField {
    config;
    type = 'url';
    DEFAULT_PROTOCOLS = ['http', 'https'];
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: URL validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for URL validation.
     */
    schema() {
        let base = z.string().url(t('string.url'));
        // TR: Protokol kontrolü
        // EN: Protocol check
        const allowedProtocols = this.config.requireHttps
            ? ['https']
            : (this.config.allowedProtocols ?? this.DEFAULT_PROTOCOLS);
        base = base.refine((url) => {
            try {
                const parsed = new URL(url);
                const protocol = parsed.protocol.replace(':', '');
                return allowedProtocols.includes(protocol);
            }
            catch {
                return false;
            }
        }, {
            message: this.config.requireHttps
                ? 'URL HTTPS olmalıdır'
                : `İzin verilen protokoller: ${allowedProtocols.join(', ')}`
        });
        // TR: Domain kontrolü
        // EN: Domain check
        if (this.config.allowedDomains?.length) {
            const allowed = this.config.allowedDomains.map(d => d.toLowerCase());
            base = base.refine((url) => {
                const domain = this.extractDomain(url);
                return domain ? allowed.includes(domain.toLowerCase()) : false;
            }, { message: `İzin verilen domainler: ${this.config.allowedDomains.join(', ')}` });
        }
        if (this.config.blockedDomains?.length) {
            const blocked = this.config.blockedDomains.map(d => d.toLowerCase());
            base = base.refine((url) => {
                const domain = this.extractDomain(url);
                return domain ? !blocked.includes(domain.toLowerCase()) : true;
            }, { message: 'Bu domain kabul edilmiyor' });
        }
        // TR: Path kontrolü
        // EN: Path check
        if (this.config.requirePath) {
            base = base.refine((url) => {
                try {
                    const parsed = new URL(url);
                    return parsed.pathname.length > 1; // "/" dışında bir path olmalı
                }
                catch {
                    return false;
                }
            }, { message: 'URL bir path içermelidir' });
        }
        return this.applyRequired(base);
    }
    /**
     * TR: URL'den domain'i çıkarır.
     * EN: Extracts domain from URL.
     */
    extractDomain(url) {
        try {
            const parsed = new URL(url);
            return parsed.hostname;
        }
        catch {
            return null;
        }
    }
    /**
     * TR: URL'i normalize eder (trailing slash kaldır).
     * EN: Normalizes URL (remove trailing slash).
     */
    normalize(value) {
        if (!value)
            return null;
        let url = value.trim();
        // TR: Trailing slash kaldır (path yoksa)
        // EN: Remove trailing slash (if no path)
        try {
            const parsed = new URL(url);
            if (parsed.pathname === '/') {
                url = url.replace(/\/$/, '');
            }
        }
        catch {
            // Invalid URL, return as is
        }
        return url;
    }
    /**
     * TR: URL'in kısa gösterimini döndürür.
     * EN: Returns short display of URL.
     */
    present(value) {
        if (!value)
            return '-';
        try {
            const parsed = new URL(value);
            // TR: Protokol olmadan göster
            // EN: Display without protocol
            return parsed.hostname + (parsed.pathname !== '/' ? parsed.pathname : '');
        }
        catch {
            return value;
        }
    }
}

/**
 * TR: Ülke bazlı telefon formatları ve regex'leri.
 * EN: Country-based phone formats and regex patterns.
 */
const PHONE_PATTERNS = {
    TR: {
        regex: /^(\+90|0)?[5][0-9]{9}$/,
        mask: '(5XX) XXX XX XX',
        prefix: '+90',
        example: '532 123 45 67',
        normalizeRegex: /^(?:\+90|90|0)?([5][0-9]{9})$/,
    },
    US: {
        regex: /^(\+1)?[2-9]\d{2}[2-9]\d{6}$/,
        mask: '(XXX) XXX-XXXX',
        prefix: '+1',
        example: '(555) 123-4567',
        normalizeRegex: /^(?:\+1|1)?([2-9]\d{2}[2-9]\d{6})$/,
    },
    DE: {
        regex: /^(\+49|0)?[1-9]\d{6,14}$/,
        mask: 'XXXX XXXXXXX',
        prefix: '+49',
        example: '151 12345678',
        normalizeRegex: /^(?:\+49|49|0)?([1-9]\d{6,14})$/,
    },
    GB: {
        regex: /^(\+44|0)?[7]\d{9}$/,
        mask: 'XXXX XXX XXXX',
        prefix: '+44',
        example: '7911 123456',
        normalizeRegex: /^(?:\+44|44|0)?([7]\d{9})$/,
    },
    FR: {
        regex: /^(\+33|0)?[67]\d{8}$/,
        mask: 'XX XX XX XX XX',
        prefix: '+33',
        example: '06 12 34 56 78',
        normalizeRegex: /^(?:\+33|33|0)?([67]\d{8})$/,
    },
    INTL: {
        regex: /^\+?[1-9]\d{6,14}$/,
        mask: '+X XXX XXX XXXX',
        prefix: '+',
        example: '+90 532 123 45 67',
        normalizeRegex: /^\+?([1-9]\d{6,14})$/,
    },
};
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
class PhoneField extends BaseField {
    config;
    type = 'phone';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Kullanılan ülke kodunu döndürür.
     * EN: Returns the country code being used.
     */
    get country() {
        return this.config.country ?? 'TR';
    }
    /**
     * TR: Ülke pattern bilgisini döndürür.
     * EN: Returns country pattern info.
     */
    get pattern() {
        return PHONE_PATTERNS[this.country];
    }
    /**
     * TR: Telefon validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for phone validation.
     */
    schema() {
        const pattern = this.pattern;
        const countryName = this.getCountryName();
        const base = z.string()
            .transform((val) => val.replace(/[\s\-\(\)\.]/g, '')) // Formatlamayı kaldır
            .refine((val) => pattern.regex.test(val), { message: `Geçerli bir ${countryName} telefon numarası giriniz (Örn: ${pattern.example})` });
        return this.applyRequired(base);
    }
    /**
     * TR: Ülke adını döndürür.
     * EN: Returns country name.
     */
    getCountryName() {
        const names = {
            TR: 'Türkiye',
            US: 'Amerika',
            DE: 'Almanya',
            GB: 'İngiltere',
            FR: 'Fransa',
            INTL: 'uluslararası',
        };
        return names[this.country];
    }
    /**
     * TR: Telefon numarasını normalize eder (sadece rakamlar).
     * EN: Normalizes phone number (digits only).
     */
    normalize(value) {
        if (!value)
            return null;
        // TR: Tüm format karakterlerini kaldır
        // EN: Remove all format characters
        const cleaned = value.replace(/[\s\-\(\)\.]/g, '');
        // TR: Ülkeye göre normalize et
        // EN: Normalize according to country
        const match = cleaned.match(this.pattern.normalizeRegex);
        if (match && match[1]) {
            return match[1];
        }
        return cleaned.replace(/\D/g, '');
    }
    /**
     * TR: Telefon numarasını formatlı gösterir.
     * EN: Displays phone number formatted.
     */
    present(value) {
        if (!value)
            return '-';
        const normalized = this.normalize(value);
        if (!normalized)
            return value;
        return this.formatPhone(normalized);
    }
    /**
     * TR: Telefon numarasını ülke formatına göre formatlar.
     * EN: Formats phone number according to country format.
     */
    formatPhone(digits) {
        const pattern = this.pattern;
        const showPrefix = this.config.showCountryCode !== false;
        switch (this.country) {
            case 'TR':
                if (digits.length === 10) {
                    const formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`;
                    return showPrefix ? `${pattern.prefix} ${formatted}` : formatted;
                }
                break;
            case 'US':
                if (digits.length === 10) {
                    const formatted = `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6, 10)}`;
                    return showPrefix ? `${pattern.prefix} ${formatted}` : formatted;
                }
                break;
            case 'DE':
                if (digits.length >= 10) {
                    const formatted = `${digits.slice(0, 4)} ${digits.slice(4)}`;
                    return showPrefix ? `${pattern.prefix} ${formatted}` : formatted;
                }
                break;
            case 'GB':
                if (digits.length === 10) {
                    const formatted = `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
                    return showPrefix ? `${pattern.prefix} ${formatted}` : formatted;
                }
                break;
            case 'FR':
                if (digits.length === 9) {
                    const formatted = `${digits.slice(0, 1)} ${digits.slice(1, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7)}`;
                    return showPrefix ? `${pattern.prefix} ${formatted}` : formatted;
                }
                break;
        }
        // TR: Format uygulanamadıysa prefix ile döndür
        // EN: Return with prefix if format couldn't be applied
        return showPrefix ? `${pattern.prefix} ${digits}` : digits;
    }
    /**
     * TR: Dışa aktarım için normalize edilmiş değer.
     * EN: Normalized value for export.
     */
    toExport(value) {
        if (!value)
            return null;
        const normalized = this.normalize(value);
        if (!normalized)
            return value;
        // TR: E.164 formatında döndür
        // EN: Return in E.164 format
        const prefix = this.pattern.prefix.replace('+', '');
        return `+${prefix}${normalized}`;
    }
    /**
     * TR: İçe aktarımda telefonu normalize eder.
     * EN: Normalizes phone on import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw !== 'string' && typeof raw !== 'number')
            return null;
        const str = String(raw);
        const cleaned = str.replace(/[\s\-\(\)\.]/g, '');
        if (this.pattern.regex.test(cleaned)) {
            return cleaned;
        }
        return null;
    }
    /**
     * TR: Input mask'ını döndürür.
     * EN: Returns input mask.
     */
    getMask() {
        return this.pattern.mask;
    }
    /**
     * TR: Örnek telefon numarasını döndürür.
     * EN: Returns example phone number.
     */
    getExample() {
        return this.pattern.example;
    }
}

/**
 * TR: Renk regex pattern'leri.
 * EN: Color regex patterns.
 */
const COLOR_PATTERNS = {
    hex: /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/,
    hexAlpha: /^#([0-9A-Fa-f]{4}|[0-9A-Fa-f]{8})$/,
    rgb: /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/,
    rgba: /^rgba\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(0|1|0?\.\d+)\s*\)$/,
    hsl: /^hsl\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*\)$/,
    hsla: /^hsla\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*,\s*(0|1|0?\.\d+)\s*\)$/,
};
/**
 * TR: Renk seçimi için Zignal alan implementasyonu.
 *
 * Desteklenen formatlar:
 * - HEX: #RGB, #RRGGBB, #RGBA, #RRGGBBAA
 * - RGB: rgb(r, g, b), rgba(r, g, b, a)
 * - HSL: hsl(h, s%, l%), hsla(h, s%, l%, a)
 *
 * EN: Zignal field implementation for color selection.
 *
 * Supported formats:
 * - HEX: #RGB, #RRGGBB, #RGBA, #RRGGBBAA
 * - RGB: rgb(r, g, b), rgba(r, g, b, a)
 * - HSL: hsl(h, s%, l%), hsla(h, s%, l%, a)
 *
 * @example
 * ```typescript
 * // HEX renk seçimi
 * const brandColor = new ColorField('brandColor', 'Marka Rengi', {
 *   required: true,
 *   format: 'hex',
 *   presets: ['#FF0000', '#00FF00', '#0000FF']
 * });
 *
 * // Alfa destekli RGB
 * const bgColor = new ColorField('bgColor', 'Arkaplan Rengi', {
 *   format: 'rgb',
 *   alpha: true
 * });
 * ```
 */
class ColorField extends BaseField {
    config;
    type = 'color';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Kullanılan formatı döndürür.
     * EN: Returns the format being used.
     */
    get format() {
        return this.config.format ?? 'hex';
    }
    /**
     * TR: Renk validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for color validation.
     */
    schema() {
        const patterns = this.getValidPatterns();
        const formatName = this.getFormatName();
        const base = z.string().refine((value) => patterns.some(pattern => pattern.test(value)), { message: `Geçerli bir ${formatName} renk değeri giriniz` });
        // TR: Preset kontrolü (allowCustom false ise)
        // EN: Preset check (if allowCustom is false)
        if (this.config.allowCustom === false && this.config.presets?.length) {
            return this.applyRequired(base.refine((value) => this.config.presets.includes(value.toLowerCase()) ||
                this.config.presets.includes(value.toUpperCase()), { message: 'Lütfen önceden tanımlı renklerden birini seçin' }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Geçerli pattern'leri döndürür.
     * EN: Returns valid patterns.
     */
    getValidPatterns() {
        const alpha = this.config.alpha;
        switch (this.format) {
            case 'hex':
                return alpha
                    ? [COLOR_PATTERNS.hex, COLOR_PATTERNS.hexAlpha]
                    : [COLOR_PATTERNS.hex];
            case 'rgb':
                return alpha
                    ? [COLOR_PATTERNS.rgb, COLOR_PATTERNS.rgba]
                    : [COLOR_PATTERNS.rgb];
            case 'hsl':
                return alpha
                    ? [COLOR_PATTERNS.hsl, COLOR_PATTERNS.hsla]
                    : [COLOR_PATTERNS.hsl];
            default:
                return [COLOR_PATTERNS.hex];
        }
    }
    /**
     * TR: Format adını döndürür.
     * EN: Returns format name.
     */
    getFormatName() {
        const names = {
            hex: 'HEX',
            rgb: 'RGB',
            hsl: 'HSL',
        };
        return names[this.format];
    }
    /**
     * TR: Rengi belirtilen formata dönüştürür.
     * EN: Converts color to specified format.
     */
    convert(value, toFormat) {
        const rgb = this.toRgb(value);
        if (!rgb)
            return null;
        switch (toFormat) {
            case 'hex':
                return this.rgbToHex(rgb.r, rgb.g, rgb.b, rgb.a);
            case 'rgb':
                return rgb.a !== undefined
                    ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})`
                    : `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
            case 'hsl':
                const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b);
                return rgb.a !== undefined
                    ? `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${rgb.a})`
                    : `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
            default:
                return null;
        }
    }
    /**
     * TR: Herhangi bir renk formatını RGB'ye dönüştürür.
     * EN: Converts any color format to RGB.
     */
    toRgb(value) {
        // HEX
        let match = value.match(COLOR_PATTERNS.hex);
        if (match) {
            const hex = match[1];
            if (hex.length === 3) {
                return {
                    r: parseInt(hex[0] + hex[0], 16),
                    g: parseInt(hex[1] + hex[1], 16),
                    b: parseInt(hex[2] + hex[2], 16),
                };
            }
            return {
                r: parseInt(hex.slice(0, 2), 16),
                g: parseInt(hex.slice(2, 4), 16),
                b: parseInt(hex.slice(4, 6), 16),
            };
        }
        match = value.match(COLOR_PATTERNS.hexAlpha);
        if (match) {
            const hex = match[1];
            if (hex.length === 4) {
                return {
                    r: parseInt(hex[0] + hex[0], 16),
                    g: parseInt(hex[1] + hex[1], 16),
                    b: parseInt(hex[2] + hex[2], 16),
                    a: parseInt(hex[3] + hex[3], 16) / 255,
                };
            }
            return {
                r: parseInt(hex.slice(0, 2), 16),
                g: parseInt(hex.slice(2, 4), 16),
                b: parseInt(hex.slice(4, 6), 16),
                a: parseInt(hex.slice(6, 8), 16) / 255,
            };
        }
        // RGB
        match = value.match(COLOR_PATTERNS.rgb);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3]),
            };
        }
        match = value.match(COLOR_PATTERNS.rgba);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3]),
                a: parseFloat(match[4]),
            };
        }
        // HSL
        match = value.match(COLOR_PATTERNS.hsl);
        if (match) {
            return this.hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
        }
        match = value.match(COLOR_PATTERNS.hsla);
        if (match) {
            const rgb = this.hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
            return { ...rgb, a: parseFloat(match[4]) };
        }
        return null;
    }
    /**
     * TR: RGB'yi HEX'e dönüştürür.
     * EN: Converts RGB to HEX.
     */
    rgbToHex(r, g, b, a) {
        const toHex = (n) => n.toString(16).padStart(2, '0');
        const hex = `#${toHex(r)}${toHex(g)}${toHex(b)}`;
        if (a !== undefined) {
            return hex + toHex(Math.round(a * 255));
        }
        return hex;
    }
    /**
     * TR: RGB'yi HSL'e dönüştürür.
     * EN: Converts RGB to HSL.
     */
    rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h = 0;
        let s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r:
                    h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                    break;
                case g:
                    h = ((b - r) / d + 2) / 6;
                    break;
                case b:
                    h = ((r - g) / d + 4) / 6;
                    break;
            }
        }
        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100),
        };
    }
    /**
     * TR: HSL'i RGB'ye dönüştürür.
     * EN: Converts HSL to RGB.
     */
    hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;
        let r, g, b;
        if (s === 0) {
            r = g = b = l;
        }
        else {
            const hue2rgb = (p, q, t) => {
                if (t < 0)
                    t += 1;
                if (t > 1)
                    t -= 1;
                if (t < 1 / 6)
                    return p + (q - p) * 6 * t;
                if (t < 1 / 2)
                    return q;
                if (t < 2 / 3)
                    return p + (q - p) * (2 / 3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }
        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255),
        };
    }
    /**
     * TR: Rengi görüntüler.
     * EN: Displays color.
     */
    present(value) {
        if (!value)
            return '-';
        return value.toUpperCase();
    }
    /**
     * TR: Rengi HEX formatında export eder.
     * EN: Exports color in HEX format.
     */
    toExport(value) {
        if (!value)
            return null;
        // TR: Her zaman HEX olarak export et
        // EN: Always export as HEX
        return this.convert(value, 'hex')?.toUpperCase() ?? value;
    }
    /**
     * TR: Rengi import eder ve normalize eder.
     * EN: Imports and normalizes color.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw !== 'string')
            return null;
        const value = raw.trim();
        // TR: Geçerli bir renk mi kontrol et
        // EN: Check if it's a valid color
        const allPatterns = [
            COLOR_PATTERNS.hex,
            COLOR_PATTERNS.hexAlpha,
            COLOR_PATTERNS.rgb,
            COLOR_PATTERNS.rgba,
            COLOR_PATTERNS.hsl,
            COLOR_PATTERNS.hsla,
        ];
        if (allPatterns.some(p => p.test(value))) {
            // TR: Hedef formata dönüştür
            // EN: Convert to target format
            return this.convert(value, this.format) ?? value;
        }
        return null;
    }
    /**
     * TR: Preset renkleri döndürür.
     * EN: Returns preset colors.
     */
    getPresets() {
        return this.config.presets ?? [];
    }
}

/**
 * TR: Yaygın MIME tipleri.
 * EN: Common MIME types.
 */
const COMMON_MIME_TYPES = {
    // Images
    images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    // Documents
    documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    // Spreadsheets
    spreadsheets: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
    // Archives
    archives: ['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed'],
    // Video
    video: ['video/mp4', 'video/webm', 'video/ogg'],
    // Audio
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
};
/**
 * TR: Dosya yükleme için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `accept`: İzin verilen MIME tipleri
 * - `maxSize`: Maksimum dosya boyutu
 * - `minSize`: Minimum dosya boyutu
 * - `multiple`: Çoklu dosya seçimi
 * - `maxFiles`: Maksimum dosya sayısı
 * - `extensions`: İzin verilen uzantılar
 *
 * EN: Zignal field implementation for file upload.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `accept`: Allowed MIME types
 * - `maxSize`: Maximum file size
 * - `minSize`: Minimum file size
 * - `multiple`: Multiple file selection
 * - `maxFiles`: Maximum file count
 * - `extensions`: Allowed extensions
 *
 * @example
 * ```typescript
 * // Tek resim yükleme
 * const avatar = new FileField('avatar', 'Profil Fotoğrafı', {
 *   required: true,
 *   accept: COMMON_MIME_TYPES.images,
 *   maxSize: 5 * 1024 * 1024, // 5MB
 * });
 *
 * // Çoklu dosya yükleme
 * const attachments = new FileField('attachments', 'Ekler', {
 *   multiple: true,
 *   maxFiles: 5,
 *   maxSize: 10 * 1024 * 1024, // 10MB
 * });
 *
 * // PDF dosyası
 * const document = new FileField('document', 'Döküman', {
 *   accept: ['application/pdf'],
 *   extensions: ['.pdf'],
 * });
 * ```
 */
class FileField extends BaseField {
    config;
    type = 'file';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Dosya validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for file validation.
     */
    schema() {
        const fileInfoSchema = z.object({
            name: z.string(),
            size: z.number(),
            type: z.string(),
            lastModified: z.number().optional(),
            url: z.string().optional(),
            preview: z.string().optional(),
        });
        // TR: Tek dosya için validasyon (tip olarak ZodType kullan)
        // EN: Validation for single file (use ZodType for type)
        let singleFileSchema = fileInfoSchema;
        // TR: MIME tipi kontrolü
        // EN: MIME type check
        if (this.config.accept?.length) {
            const acceptedTypes = this.config.accept;
            singleFileSchema = singleFileSchema.refine((file) => this.isAcceptedType(file.type, acceptedTypes), { message: t('file.acceptedTypes', { types: this.getAcceptDescription() }) });
        }
        // TR: Uzantı kontrolü
        // EN: Extension check
        if (this.config.extensions?.length) {
            const extensions = this.config.extensions;
            singleFileSchema = singleFileSchema.refine((file) => extensions.some(ext => file.name.toLowerCase().endsWith(ext.toLowerCase())), { message: t('file.acceptedExtensions', { extensions: this.config.extensions.join(', ') }) });
        }
        // TR: Boyut kontrolü
        // EN: Size check
        if (this.config.maxSize !== undefined) {
            const maxSize = this.config.maxSize;
            singleFileSchema = singleFileSchema.refine((file) => file.size <= maxSize, { message: t('file.maxSize', { maxSize: this.formatSize(maxSize) }) });
        }
        if (this.config.minSize !== undefined) {
            const minSize = this.config.minSize;
            singleFileSchema = singleFileSchema.refine((file) => file.size >= minSize, { message: t('file.maxSize', { maxSize: this.formatSize(minSize) }) });
        }
        // TR: Çoklu dosya mı?
        // EN: Multiple files?
        if (this.config.multiple) {
            let arraySchema = z.array(singleFileSchema);
            if (this.config.maxFiles !== undefined) {
                arraySchema = z.array(singleFileSchema).max(this.config.maxFiles, t('file.maxFiles', { maxFiles: this.config.maxFiles }));
            }
            return this.applyRequired(arraySchema);
        }
        return this.applyRequired(singleFileSchema);
    }
    /**
     * TR: MIME tipi kontrolü yapar.
     * EN: Checks MIME type.
     */
    isAcceptedType(fileType, acceptedTypes) {
        return acceptedTypes.some(accepted => {
            // TR: Wildcard desteği (image/*)
            // EN: Wildcard support (image/*)
            if (accepted.endsWith('/*')) {
                const prefix = accepted.slice(0, -1);
                return fileType.startsWith(prefix);
            }
            return fileType === accepted;
        });
    }
    /**
     * TR: Kabul edilen tiplerin açıklamasını döndürür.
     * EN: Returns description of accepted types.
     */
    getAcceptDescription() {
        const accept = this.config.accept ?? [];
        const descriptions = [];
        if (accept.some(a => a.startsWith('image/'))) {
            descriptions.push(t('file.acceptDescriptionImage'));
        }
        if (accept.includes('application/pdf')) {
            descriptions.push(t('file.acceptDescriptionPdf'));
        }
        if (accept.some(a => a.includes('word') || a.includes('document'))) {
            descriptions.push(t('file.acceptDescriptionWord'));
        }
        if (accept.some(a => a.includes('excel') || a.includes('spreadsheet') || a === 'text/csv')) {
            descriptions.push(t('file.acceptDescriptionExcel'));
        }
        return descriptions.length > 0
            ? descriptions.join(', ')
            : accept.join(', ');
    }
    /**
     * TR: Boyutu okunabilir formata dönüştürür.
     * EN: Converts size to readable format.
     */
    formatSize(bytes) {
        if (bytes === 0)
            return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    /**
     * TR: Dosya bilgisini gösterir.
     * EN: Displays file info.
     */
    present(value) {
        if (!value)
            return '-';
        if (Array.isArray(value)) {
            if (value.length === 0)
                return '-';
            return `${value.length} ${t('file.dictionaryMeaning')}`;
        }
        return value.name;
    }
    /**
     * TR: Dışa aktarım için dosya bilgisi.
     * EN: File info for export.
     */
    toExport(value) {
        if (!value)
            return null;
        if (Array.isArray(value)) {
            return value.map(f => ({
                name: f.name,
                size: f.size,
                type: f.type,
                url: f.url,
            }));
        }
        return {
            name: value.name,
            size: value.size,
            type: value.type,
            url: value.url,
        };
    }
    /**
     * TR: İçe aktarım için dosya bilgisi.
     * EN: File info for import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (Array.isArray(raw) && this.config.multiple) {
            const files = raw
                .filter(item => this.isValidFileInfo(item))
                .map(item => item);
            return files.length > 0 ? files : null;
        }
        if (this.isValidFileInfo(raw)) {
            return raw;
        }
        return null;
    }
    /**
     * TR: Geçerli FileInfo nesnesi mi kontrol eder.
     * EN: Checks if valid FileInfo object.
     */
    isValidFileInfo(obj) {
        if (typeof obj !== 'object' || obj === null)
            return false;
        const file = obj;
        return (typeof file.name === 'string' &&
            typeof file.size === 'number' &&
            typeof file.type === 'string');
    }
    /**
     * TR: File nesnesinden FileInfo oluşturur.
     * EN: Creates FileInfo from File object.
     */
    createFileInfo(file, preview) {
        return {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            preview,
        };
    }
    /**
     * TR: HTML input için accept attribute değeri.
     * EN: Accept attribute value for HTML input.
     */
    getAcceptAttribute() {
        const parts = [];
        if (this.config.accept?.length) {
            parts.push(...this.config.accept);
        }
        if (this.config.extensions?.length) {
            parts.push(...this.config.extensions);
        }
        return parts.join(',');
    }
    /**
     * TR: Dosyanın resim olup olmadığını kontrol eder.
     * EN: Checks if file is an image.
     */
    isImage(file) {
        return file.type.startsWith('image/');
    }
    /**
     * TR: Dosya için ikon adı döndürür.
     * EN: Returns icon name for file.
     */
    getFileIcon(file) {
        const type = file.type;
        if (type.startsWith('image/'))
            return 'image';
        if (type.startsWith('video/'))
            return 'video';
        if (type.startsWith('audio/'))
            return 'audio';
        if (type === 'application/pdf')
            return 'pdf';
        if (type.includes('word') || type.includes('document'))
            return 'document';
        if (type.includes('excel') || type.includes('spreadsheet'))
            return 'spreadsheet';
        if (type.includes('zip') || type.includes('rar') || type.includes('7z'))
            return 'archive';
        return 'file';
    }
}

/**
 * TR: Çok satırlı metin girişi için Zignal alan implementasyonu.
 *
 * StringField'dan farkı:
 * - Çok satırlı metin desteği
 * - rows, autoResize gibi textarea-specific özellikler
 * - Karakter sayacı desteği
 *
 * EN: Zignal field implementation for multi-line text input.
 *
 * Differences from StringField:
 * - Multi-line text support
 * - Textarea-specific features like rows, autoResize
 * - Character counter support
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const descriptionField = new TextareaField('description', 'Açıklama', {
 *   required: true,
 *   rows: 5
 * });
 *
 * // Karakter sınırlı
 * const bioField = new TextareaField('bio', 'Hakkımda', {
 *   maxLength: 500,
 *   showCharacterCount: true,
 *   autoResize: true
 * });
 *
 * // Adres alanı
 * const addressField = new TextareaField('address', 'Adres', {
 *   required: true,
 *   minLength: 10,
 *   maxLength: 200,
 *   rows: 3,
 *   placeholder: 'Tam adresinizi giriniz'
 * });
 * ```
 */
class TextareaField extends BaseField {
    config;
    type = 'textarea';
    /**
     * TR: TextareaField constructor'ı.
     *
     * EN: TextareaField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Textarea'ya özgü yapılandırma seçenekleri
     *                 EN: Textarea-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Textarea validasyonu için Zod şemasını oluşturur.
     *
     * EN: Creates Zod schema for textarea validation.
     *
     * @returns TR: Yapılandırılmış Zod string şeması
     *          EN: Configured Zod string schema
     */
    schema() {
        let base = z.string();
        // TR: Minimum karakter kontrolü
        // EN: Minimum character check
        if (this.config.minLength !== undefined) {
            base = base.min(this.config.minLength, t('string.min', { min: this.config.minLength }));
        }
        // TR: Maksimum karakter kontrolü
        // EN: Maximum character check
        if (this.config.maxLength !== undefined) {
            base = base.max(this.config.maxLength, t('string.max', { max: this.config.maxLength }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Boş string'leri de handle ederek değeri sunar.
     * Uzun metinleri kısaltarak gösterir.
     *
     * EN: Presents value while handling empty strings.
     * Truncates long texts for display.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Kullanıcı dostu gösterim (kısaltılmış)
     *          EN: User-friendly display (truncated)
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        // TR: 100 karakterden uzunsa kısalt
        // EN: Truncate if longer than 100 characters
        if (value.length > 100) {
            return value.substring(0, 100) + '...';
        }
        return value;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi string'e dönüştürür.
     *
     * EN: Converts data from external source to string.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: String değer veya null
     *          EN: String value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw === 'string') {
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: Diğer tipler string'e çevrilir
        // EN: Other types are converted to string
        const str = String(raw);
        return this.schema().safeParse(str).success ? str : null;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Satır sayısını döndürür.
     *
     * EN: Returns row count.
     *
     * @returns TR: Satır sayısı (varsayılan: 3)
     *          EN: Row count (default: 3)
     */
    getRows() {
        return this.config.rows ?? 3;
    }
    /**
     * TR: Kalan karakter sayısını hesaplar.
     *
     * EN: Calculates remaining character count.
     *
     * @param currentLength - TR: Mevcut karakter sayısı
     *                        EN: Current character count
     * @returns TR: Kalan karakter veya null (limit yoksa)
     *          EN: Remaining characters or null (if no limit)
     */
    getRemainingCharacters(currentLength) {
        if (this.config.maxLength === undefined)
            return null;
        return this.config.maxLength - currentLength;
    }
}

/**
 * TR: Çoklu seçim için Zignal alan implementasyonu.
 *
 * Özellikler:
 * - Birden fazla seçenek seçme
 * - Min/Max seçim sınırı
 * - Arama desteği
 * - Tümünü seç özelliği
 * - Chip veya liste görünümü
 *
 * EN: Zignal field implementation for multiple selection.
 *
 * Features:
 * - Select multiple options
 * - Min/Max selection limits
 * - Search support
 * - Select all feature
 * - Chip or list view
 *
 * @template T - TR: Seçenek değerlerinin tipi
 *               EN: Type of option values
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const tagsField = new MultiselectField('tags', 'Etiketler', {
 *   options: [
 *     { value: 'js', label: 'JavaScript' },
 *     { value: 'ts', label: 'TypeScript' },
 *     { value: 'ng', label: 'Angular' }
 *   ]
 * });
 *
 * // Sınırlı seçim
 * const skillsField = new MultiselectField('skills', 'Yetenekler', {
 *   options: [...],
 *   minSelections: 1,
 *   maxSelections: 5,
 *   required: true
 * });
 *
 * // Enum ile kullanım
 * enum Permission { Read = 'read', Write = 'write', Delete = 'delete' }
 *
 * const permissionsField = new MultiselectField<Permission>('permissions', 'İzinler', {
 *   options: [
 *     { value: Permission.Read, label: 'Okuma' },
 *     { value: Permission.Write, label: 'Yazma' },
 *     { value: Permission.Delete, label: 'Silme' }
 *   ],
 *   showSelectAll: true
 * });
 * ```
 */
class MultiselectField extends BaseField {
    config;
    type = 'multiselect';
    /**
     * TR: MultiselectField constructor'ı.
     *
     * EN: MultiselectField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Multiselect'e özgü yapılandırma seçenekleri
     *                 EN: Multiselect-specific configuration options
     */
    constructor(name, label, config) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Multiselect validasyonu için Zod şemasını oluşturur.
     * Seçim sayısı ve geçerli değer kontrolü yapar.
     *
     * EN: Creates Zod schema for multiselect validation.
     * Validates selection count and valid values.
     *
     * @returns TR: Yapılandırılmış Zod array şeması
     *          EN: Configured Zod array schema
     */
    schema() {
        const validValues = this.config.options
            .filter((opt) => !opt.disabled)
            .map((opt) => opt.value);
        // TR: Her elemanın geçerli olduğunu kontrol et
        // EN: Check that each element is valid
        let base = z.array(z.custom((val) => validValues.includes(val), { message: t('select.invalid') }));
        // TR: Minimum seçim sayısı
        // EN: Minimum selection count
        if (this.config.minSelections !== undefined) {
            base = base.min(this.config.minSelections, t('multiselect.min', { min: this.config.minSelections }));
        }
        // TR: Maksimum seçim sayısı
        // EN: Maximum selection count
        if (this.config.maxSelections !== undefined) {
            base = base.max(this.config.maxSelections, t('multiselect.max', { max: this.config.maxSelections }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Seçili değerlerin label'larını virgülle ayırarak gösterir.
     *
     * EN: Displays labels of selected values separated by comma.
     *
     * @param value - TR: Seçili değerler dizisi
     *                EN: Array of selected values
     * @returns TR: Virgülle ayrılmış label'lar
     *          EN: Comma-separated labels
     */
    present(value) {
        if (value == null || value.length === 0)
            return '-';
        const labels = value.map((v) => {
            const option = this.config.options.find((opt) => opt.value === v);
            return option?.label ?? String(v);
        });
        return labels.join(', ');
    }
    /**
     * TR: Dış kaynaktan gelen veriyi T[] dizisine dönüştürür.
     *
     * EN: Converts data from external source to T[] array.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Değer dizisi veya null
     *          EN: Value array or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten dizi ise
        // EN: If already array
        if (Array.isArray(raw)) {
            const validValues = [];
            for (const item of raw) {
                const option = this.config.options.find((opt) => opt.value === item || opt.label === item);
                if (option) {
                    validValues.push(option.value);
                }
            }
            return validValues.length > 0 ? validValues : null;
        }
        // TR: Virgülle ayrılmış string
        // EN: Comma-separated string
        if (typeof raw === 'string') {
            const items = raw.split(',').map((s) => s.trim());
            return this.fromImport(items);
        }
        return null;
    }
    /**
     * TR: Filtreleme önizlemesi için kısa metin oluşturur.
     *
     * EN: Creates short text for filter preview.
     *
     * @param value - TR: Seçili değerler
     *                EN: Selected values
     * @returns TR: Kısa önizleme veya null
     *          EN: Short preview or null
     */
    filterPreview(value) {
        if (value == null || value.length === 0)
            return null;
        if (value.length === 1) {
            const option = this.config.options.find((opt) => opt.value === value[0]);
            return option?.label ?? String(value[0]);
        }
        return `${value.length} seçili`;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Tüm seçenekleri döndürür.
     *
     * EN: Returns all options.
     */
    getOptions() {
        return this.config.options;
    }
    /**
     * TR: Aktif (disabled olmayan) seçenekleri döndürür.
     *
     * EN: Returns active (not disabled) options.
     */
    getActiveOptions() {
        return this.config.options.filter((opt) => !opt.disabled);
    }
    /**
     * TR: Belirli bir değerin seçili olup olmadığını kontrol eder.
     *
     * EN: Checks if a specific value is selected.
     *
     * @param selectedValues - TR: Seçili değerler
     *                         EN: Selected values
     * @param value - TR: Kontrol edilecek değer
     *                EN: Value to check
     */
    isSelected(selectedValues, value) {
        return selectedValues.includes(value);
    }
    /**
     * TR: Maksimum seçim sayısına ulaşılıp ulaşılmadığını kontrol eder.
     *
     * EN: Checks if maximum selection count has been reached.
     *
     * @param selectedCount - TR: Mevcut seçim sayısı
     *                        EN: Current selection count
     */
    isMaxReached(selectedCount) {
        if (this.config.maxSelections === undefined)
            return false;
        return selectedCount >= this.config.maxSelections;
    }
    /**
     * TR: Tüm aktif seçeneklerin değerlerini döndürür.
     *
     * EN: Returns values of all active options.
     */
    getAllValues() {
        return this.getActiveOptions().map((opt) => opt.value);
    }
}

/**
 * TR: İç içe form grupları için Zignal alan implementasyonu.
 *
 * Bu sınıf şu özellikleri sağlar:
 * - **Nested Forms**: Alt alanları gruplayarak yönetir
 * - **Tek Nesne Output**: Tüm alt alanlar tek bir nesne olarak döner
 * - **Cascade Validation**: Alt alan validasyonları otomatik çalışır
 * - **Layout Desteği**: vertical, horizontal, grid layout seçenekleri
 *
 * EN: Zignal field implementation for nested form groups.
 *
 * This class provides:
 * - **Nested Forms**: Manages sub-fields grouped together
 * - **Single Object Output**: All sub-fields return as single object
 * - **Cascade Validation**: Sub-field validations run automatically
 * - **Layout Support**: vertical, horizontal, grid layout options
 *
 * @example
 * ```typescript
 * // Adres grubu
 * const address = new GroupField('address', 'Adres Bilgileri', [
 *   new StringField('street', 'Sokak', { required: true }),
 *   new StringField('city', 'Şehir', { required: true }),
 *   new StringField('zipCode', 'Posta Kodu'),
 *   new SelectField('country', 'Ülke', {
 *     options: [
 *       { value: 'TR', label: 'Türkiye' },
 *       { value: 'US', label: 'Amerika' }
 *     ]
 *   })
 * ], {
 *   layout: 'grid',
 *   columns: 2
 * });
 *
 * // Kullanım
 * const state = address.createGroupState({
 *   street: 'Atatürk Cad. No: 123',
 *   city: 'İstanbul',
 *   country: 'TR'
 * });
 *
 * // Tüm değerleri al
 * const values = state.values();
 * // { street: '...', city: 'İstanbul', zipCode: null, country: 'TR' }
 * ```
 */
class GroupField extends BaseField {
    groupFields;
    config;
    type = 'group';
    constructor(name, label, groupFields, config = {}) {
        super(name, label, config);
        this.groupFields = groupFields;
        this.config = config;
    }
    /**
     * TR: Grup için birleşik Zod şeması oluşturur.
     * EN: Creates combined Zod schema for the group.
     */
    schema() {
        const shape = {};
        for (const field of this.groupFields) {
            shape[field.name] = field.schema();
        }
        const objectSchema = z.object(shape);
        return this.applyRequired(objectSchema);
    }
    /**
     * TR: Grup değerlerini özet olarak gösterir.
     * EN: Displays group values as summary.
     */
    present(value) {
        if (!value)
            return '-';
        // TR: İlk 2-3 alanı göster
        // EN: Show first 2-3 fields
        const entries = Object.entries(value)
            .filter(([, v]) => v != null && v !== '')
            .slice(0, 3);
        if (entries.length === 0)
            return '-';
        return entries.map(([, v]) => String(v)).join(', ');
    }
    /**
     * TR: Grup state'ini oluşturur.
     * EN: Creates group state.
     */
    createGroupState(initial = {}) {
        // TR: Her alan için FieldValue oluştur
        // EN: Create FieldValue for each field
        const fields = {};
        const initialFieldValues = new Map();
        for (const field of this.groupFields) {
            const initValue = initial[field.name] ?? null;
            fields[field.name] = field.createValue(initValue);
            initialFieldValues.set(field.name, initValue);
        }
        // TR: Computed values
        // EN: Computed values
        const values = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(fields)) {
                result[name] = fv.value();
            }
            return result;
        });
        const valid = computed(() => Object.values(fields).every(fv => fv.valid()));
        const errors = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(fields)) {
                result[name] = fv.error();
            }
            return result;
        });
        // TR: Actions
        // EN: Actions
        const touchAll = () => {
            for (const fv of Object.values(fields)) {
                fv.touched.set(true);
            }
        };
        const reset = (newValues) => {
            const resetValues = newValues ?? Object.fromEntries(initialFieldValues);
            for (const [name, fv] of Object.entries(fields)) {
                const val = resetValues[name] ?? null;
                fv.value.set(val);
                fv.touched.set(false);
            }
        };
        const setValue = (name, value) => {
            const fv = fields[name];
            if (fv) {
                fv.value.set(value);
            }
        };
        const patchValues = (vals) => {
            for (const [name, value] of Object.entries(vals)) {
                setValue(name, value);
            }
        };
        return {
            fields,
            values,
            valid,
            errors,
            touchAll,
            reset,
            setValue,
            patchValues,
        };
    }
    /**
     * TR: BaseField.createValue override - GroupFieldState döndürür.
     * EN: BaseField.createValue override - returns GroupFieldState.
     */
    createValue(initial) {
        const groupState = this.createGroupState(initial);
        return {
            value: groupState.values,
            touched: signal(false),
            error: computed(() => {
                const errs = Object.values(groupState.errors()).filter(Boolean);
                return errs.length > 0 ? errs[0] : null;
            }),
            valid: groupState.valid,
        };
    }
    /**
     * TR: Dışa aktarım için grup değerleri.
     * EN: Group values for export.
     */
    toExport(value) {
        if (!value)
            return null;
        const result = {};
        for (const field of this.groupFields) {
            const fieldValue = value[field.name];
            result[field.name] = field.toExport(fieldValue);
        }
        return result;
    }
    /**
     * TR: İçe aktarım için grup değerleri.
     * EN: Group values for import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw !== 'object')
            return null;
        const input = raw;
        const result = {};
        for (const field of this.groupFields) {
            const rawValue = input[field.name];
            result[field.name] = field.fromImport(rawValue);
        }
        return result;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Grup içindeki alanları döndürür.
     * EN: Returns fields within the group.
     */
    getFields() {
        return this.groupFields;
    }
    /**
     * TR: İsme göre alan bulur.
     * EN: Finds field by name.
     */
    getField(name) {
        return this.groupFields.find(f => f.name === name);
    }
    /**
     * TR: Alan isimlerini döndürür.
     * EN: Returns field names.
     */
    getFieldNames() {
        return this.groupFields.map(f => f.name);
    }
    /**
     * TR: Layout ayarını döndürür.
     * EN: Returns layout setting.
     */
    get layout() {
        return this.config.layout ?? 'vertical';
    }
    /**
     * TR: Grid sütun sayısını döndürür.
     * EN: Returns grid column count.
     */
    get columns() {
        return this.config.columns ?? 2;
    }
    /**
     * TR: Grup daraltılabilir mi?
     * EN: Is group collapsible?
     */
    get collapsible() {
        return this.config.collapsible ?? false;
    }
}

// Direct imports to avoid circular dependency
/**
 * TR: Field tipleri ile sınıflarını eşleştiren registry.
 *
 * Bu registry, JSON schema'dan dinamik form oluşturulurken
 * hangi tip için hangi Field sınıfının kullanılacağını belirler.
 *
 * Yeni field tipi eklemek için:
 * 1. Field sınıfını oluştur (BaseField'dan türet)
 * 2. Bu registry'ye kaydet
 *
 * EN: Registry mapping field types to their classes.
 *
 * This registry determines which Field class to use for which type
 * when creating dynamic forms from JSON schema.
 *
 * To add new field type:
 * 1. Create field class (derive from BaseField)
 * 2. Register in this registry
 *
 * @example
 * ```typescript
 * // Registry'ye yeni tip ekleme
 * FIELD_REGISTRY['custom'] = CustomField;
 *
 * // Factory'de kullanımı
 * const FieldClass = FIELD_REGISTRY['string']; // StringField
 * const field = new FieldClass('name', 'İsim', config);
 * ```
 */
const FIELD_REGISTRY = {
    // TR: Metin alanları
    // EN: Text fields
    string: StringField,
    text: TextareaField,
    textarea: TextareaField,
    password: PasswordField,
    email: EmailField,
    url: UrlField,
    phone: PhoneField,
    // TR: Sayısal alanlar
    // EN: Numeric fields
    number: NumberField,
    integer: NumberField,
    decimal: NumberField,
    // TR: Boolean alanlar
    // EN: Boolean fields
    boolean: BooleanField,
    checkbox: BooleanField,
    toggle: BooleanField,
    // TR: Tarih alanları
    // EN: Date fields
    date: DateField,
    // TR: Seçim alanları
    // EN: Selection fields
    select: SelectField,
    enum: SelectField,
    multiselect: MultiselectField,
    // TR: Özel alanlar
    // EN: Special fields
    color: ColorField,
    file: FileField,
    // TR: Kompleks alanlar
    // EN: Complex fields
    group: GroupField,
};
/**
 * TR: Registry'ye yeni bir field tipi kaydeder.
 * Runtime'da dinamik olarak yeni field tipleri eklemek için kullanılır.
 *
 * EN: Registers a new field type to registry.
 * Used to dynamically add new field types at runtime.
 *
 * @param type - TR: Field tipi (string identifier)
 *               EN: Field type (string identifier)
 * @param fieldClass - TR: Field sınıfı (BaseField'dan türemiş)
 *                     EN: Field class (derived from BaseField)
 *
 * @example
 * ```typescript
 * // Özel field tipi kaydetme
 * registerFieldType('phone', PhoneField);
 * registerFieldType('currency', CurrencyField);
 * ```
 */
function registerFieldType(type, fieldClass) {
    if (FIELD_REGISTRY[type]) {
        console.warn(`Zignal: "${type}" tipi zaten kayıtlı. Üzerine yazılıyor.`, `Zignal: Type "${type}" is already registered. Overwriting.`);
    }
    FIELD_REGISTRY[type] = fieldClass;
}
/**
 * TR: Belirtilen tipin registry'de kayıtlı olup olmadığını kontrol eder.
 *
 * EN: Checks if the specified type is registered in the registry.
 *
 * @param type - TR: Kontrol edilecek tip
 *               EN: Type to check
 * @returns TR: Kayıtlı ise true
 *          EN: True if registered
 */
function isFieldTypeRegistered(type) {
    return type in FIELD_REGISTRY;
}
/**
 * TR: Registry'deki tüm kayıtlı tipleri döndürür.
 *
 * EN: Returns all registered types in registry.
 *
 * @returns TR: Kayıtlı tip listesi
 *          EN: List of registered types
 */
function getRegisteredFieldTypes() {
    return Object.keys(FIELD_REGISTRY);
}

/**
 * TR: Karmaşık nesne ve dinamik veri yapılarını yöneten alan sınıfı.
 *
 * Bu sınıf şu özellikleri sağlar:
 * - **Yapısal Validasyon**: Zod şeması ile JSON içeriğinin doğrulanması
 * - **Dot Notation Erişim**: Derin verilere `user.address.city` formatında erişim
 * - **Immutable Güncelleme**: Orijinal veriyi değiştirmeden güncelleme
 * - **Import/Export**: JSON string ↔ Object dönüşümü
 * - **Güvenli Parse**: Hatalı JSON'ların güvenli işlenmesi
 *
 * EN: Field class for managing complex objects and dynamic data structures.
 *
 * This class provides:
 * - **Structural Validation**: Validating JSON content with Zod schema
 * - **Dot Notation Access**: Accessing deep data in `user.address.city` format
 * - **Immutable Update**: Updating without modifying original data
 * - **Import/Export**: JSON string ↔ Object conversion
 * - **Safe Parse**: Safe handling of malformed JSONs
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const metadataField = new JsonField('metadata', 'Metadata');
 * const state = metadataField.createValue({ version: '1.0' });
 *
 * // Özel schema ile
 * const addressField = new JsonField('address', 'Adres', {
 *   required: true,
 *   schema: z.object({
 *     street: z.string().min(1),
 *     city: z.string(),
 *     zipCode: z.string().regex(/^\d{5}$/)
 *   })
 * });
 *
 * // Dot notation erişim
 * const value = addressField.getValue(state.value(), 'city');
 *
 * // Immutable güncelleme
 * const updated = addressField.setValue(state.value(), 'city', 'İstanbul');
 * state.value.set(updated);
 * ```
 */
class JsonField extends BaseField {
    config;
    type = 'json';
    /**
     * TR: JsonField constructor. Yapılandırma ile JSON alanı oluşturur.
     *
     * EN: JsonField constructor. Creates a JSON field with configuration.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı / EN: Unique field identifier
     * @param label - TR: UI'da gösterilecek etiket / EN: Label to display in UI
     * @param config - TR: JSON alan yapılandırması / EN: JSON field configuration
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: JSON verisi için Zod doğrulama şemasını oluşturur.
     * Config'de özel schema varsa onu kullanır, yoksa genel Record şeması döner.
     *
     * EN: Creates the Zod validation schema for JSON data.
     * Uses custom schema from config if available, otherwise returns generic Record schema.
     *
     * @returns TR: Record tipi Zod şeması / EN: Record type Zod schema
     */
    schema() {
        // TR: Özel schema varsa onu kullan
        // EN: Use custom schema if exists
        if (this.config.schema) {
            const customSchema = this.config.schema;
            return this.applyRequired(customSchema);
        }
        // TR: Varsayılan: Herhangi bir obje kabul et
        // EN: Default: Accept any object
        const defaultSchema = z.record(z.unknown(), {
            required_error: t('required'),
        });
        return this.applyRequired(defaultSchema);
    }
    /**
     * TR: JSON nesnesini UI'da gösterilmek üzere string formatına çevirir.
     * prettyPrint ayarına göre formatlar, uzun içerikleri kısaltır.
     *
     * EN: Converts the JSON object to string format for display in UI.
     * Formats according to prettyPrint setting, truncates long content.
     *
     * @param value - TR: Gösterilecek JSON değeri / EN: JSON value to display
     * @returns TR: Formatlanmış string / EN: Formatted string
     */
    present(value) {
        if (value == null)
            return '-';
        try {
            const maxLength = this.config.maxDisplayLength ?? 100;
            if (this.config.prettyPrint) {
                return JSON.stringify(value, null, 2);
            }
            const str = JSON.stringify(value);
            // TR: Çok uzunsa kısalt
            // EN: Truncate if too long
            if (str.length > maxLength) {
                return str.substring(0, maxLength) + '...';
            }
            return str;
        }
        catch {
            return '[Geçersiz JSON]';
        }
    }
    /**
     * TR: Dışa aktarım için veriyi JSON string'e dönüştürür.
     *
     * EN: Converts data to JSON string for export.
     *
     * @param value - TR: Export edilecek değer / EN: Value to export
     * @returns TR: JSON string veya null / EN: JSON string or null
     */
    toExport(value) {
        if (value == null)
            return null;
        try {
            return JSON.stringify(value);
        }
        catch {
            return null;
        }
    }
    /**
     * TR: Dış kaynaktan gelen veriyi (Import) işler.
     * Hem string formatındaki JSON'u hem de halihazırda obje olan veriyi kabul eder.
     * Array formatındaki JSON köklerini reddeder (sadece Object kabul eder).
     *
     * EN: Processes data from an external source (Import).
     * Accepts both JSON in string format and data that is already an object.
     * Rejects JSON roots in Array format (accepts only Object).
     *
     * @param raw - TR: Ham import verisi / EN: Raw import data
     * @returns TR: Parse edilmiş obje veya null / EN: Parsed object or null
     */
    fromImport(raw) {
        if (raw == null || raw === '')
            return null;
        // TR: Zaten bir obje ise (ve array değilse)
        // EN: If already an object (and not an array)
        if (typeof raw === 'object' && !Array.isArray(raw)) {
            return raw;
        }
        // TR: JSON string parse denemesi
        // EN: JSON string parse attempt
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (typeof parsed === 'object' && !Array.isArray(parsed)) {
                    return parsed;
                }
            }
            catch {
                return null;
            }
        }
        return null;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Veriyi config içinde tanımlanan özel şemaya (varsa) göre doğrular.
     * Text editor'deki anlık değişiklikleri kontrol etmek için kullanılır.
     *
     * EN: Validates data against the custom schema defined in config (if any).
     * Used to check instant changes in the text editor.
     *
     * @param value - TR: Kontrol edilecek veri / EN: Data to check
     * @returns TR: Validasyon sonucu ve varsa hata mesajı / EN: Validation result and error message if any
     *
     * @example
     * ```typescript
     * const result = jsonField.validateJson(userData);
     * if (!result.valid) {
     *   console.error(result.error);
     * }
     * ```
     */
    validateJson(value) {
        if (this.config.schema) {
            const result = this.config.schema.safeParse(value);
            if (!result.success) {
                return {
                    valid: false,
                    error: result.error.errors[0]?.message ?? 'Geçersiz JSON yapısı',
                };
            }
        }
        return { valid: true };
    }
    /**
     * TR: Bir string'i güvenli bir şekilde JSON objesine parse eder.
     * Array veya Primitive tipleri reddeder, sadece Object yapısını kabul eder.
     *
     * EN: Safely parses a string into a JSON object.
     * Rejects Array or Primitive types, accepts only Object structure.
     *
     * @param str - TR: Parse edilecek JSON string / EN: JSON string to parse
     * @returns TR: Parse sonucu ve varsa hata / EN: Parse result and error if any
     *
     * @example
     * ```typescript
     * const { value, error } = jsonField.parseJsonString('{"name": "test"}');
     * if (error) {
     *   console.error(error);
     * } else {
     *   state.value.set(value!);
     * }
     * ```
     */
    parseJsonString(str) {
        try {
            const parsed = JSON.parse(str);
            if (typeof parsed !== 'object' || Array.isArray(parsed)) {
                return { value: null, error: 'JSON bir obje olmalı' };
            }
            return { value: parsed };
        }
        catch {
            return { value: null, error: 'Geçersiz JSON formatı' };
        }
    }
    /**
     * TR: Dot notation kullanarak derin veri okur.
     * Örn: getValue(data, 'user.address.city')
     *
     * EN: Reads deep data using dot notation.
     * E.g., getValue(data, 'user.address.city')
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @param path - TR: Erişim yolu (örn: 'a.b.c') / EN: Access path (e.g., 'a.b.c')
     * @returns TR: Bulunan değer veya undefined / EN: Found value or undefined
     *
     * @example
     * ```typescript
     * const user = { profile: { name: 'John', address: { city: 'NYC' } } };
     * const city = jsonField.getValue(user, 'profile.address.city');
     * // city = 'NYC'
     * ```
     */
    getValue(obj, path) {
        if (!obj)
            return undefined;
        const keys = path.split('.');
        let current = obj;
        for (const key of keys) {
            if (current == null || typeof current !== 'object') {
                return undefined;
            }
            current = current[key];
        }
        return current;
    }
    /**
     * TR: Dot notation kullanarak veriyi günceller ve YENİ bir obje döndürür (Immutable).
     * Orijinal objeyi değiştirmez, Angular OnPush stratejisi ile uyumludur.
     *
     * EN: Updates data using dot notation and returns a NEW object (Immutable).
     * Does not modify the original object, compatible with Angular OnPush strategy.
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @param path - TR: Güncellenecek yol / EN: Path to update
     * @param value - TR: Yeni değer / EN: New value
     * @returns TR: Güncellenmiş yeni obje / EN: Updated new object
     *
     * @example
     * ```typescript
     * const user = { name: 'John', address: { city: 'NYC' } };
     * const updated = jsonField.setValue(user, 'address.city', 'LA');
     * // updated = { name: 'John', address: { city: 'LA' } }
     * // user değişmedi (immutable)
     * ```
     */
    setValue(obj, path, value) {
        const result = { ...(obj ?? {}) };
        const keys = path.split('.');
        let current = result;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            // TR: Yol yoksa veya obje değilse yeni obje oluştur
            // EN: Create new object if path doesn't exist or not an object
            if (!(key in current) || typeof current[key] !== 'object') {
                current[key] = {};
            }
            else {
                // TR: Shallow copy ile referansı kopar (Immutability)
                // EN: Break reference with shallow copy (Immutability)
                current[key] = { ...current[key] };
            }
            current = current[key];
        }
        current[keys[keys.length - 1]] = value;
        return result;
    }
    /**
     * TR: Objenin en üst seviyedeki anahtarlarını listeler.
     *
     * EN: Lists the top-level keys of the object.
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @returns TR: Anahtar listesi / EN: List of keys
     */
    getKeys(obj) {
        if (!obj)
            return [];
        return Object.keys(obj);
    }
    /**
     * TR: İki JSON objesini derin karşılaştırır.
     *
     * EN: Deep compares two JSON objects.
     *
     * @param a - TR: İlk obje / EN: First object
     * @param b - TR: İkinci obje / EN: Second object
     * @returns TR: Eşit ise true / EN: True if equal
     */
    isEqual(a, b) {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    /**
     * TR: JSON objesinin derin kopyasını oluşturur.
     *
     * EN: Creates a deep copy of the JSON object.
     *
     * @param obj - TR: Kopyalanacak obje / EN: Object to copy
     * @returns TR: Derin kopya / EN: Deep copy
     */
    clone(obj) {
        if (obj == null)
            return null;
        return JSON.parse(JSON.stringify(obj));
    }
}

/**
 * TR: Tekrarlayan veri yapılarını (Repeater/Collection) yöneten alan sınıfı.
 *
 * Bu sınıf şu özellikleri sağlar:
 * - **Dinamik Satırlar**: Kullanıcı satır ekleyip silebilir
 * - **Alt Alan Yönetimi**: Her satırda tanımlı field'lar bulunur
 * - **Reaktif State**: Angular Signals ile tüm satırlar reaktif
 * - **Validasyon**: Satır bazlı ve dizi bazlı validasyon
 * - **Sıralama**: Opsiyonel drag-drop sıralama desteği
 *
 * EN: Field class for managing repeating data structures (Repeater/Collection).
 *
 * This class provides:
 * - **Dynamic Rows**: User can add and remove rows
 * - **Sub-field Management**: Each row contains defined fields
 * - **Reactive State**: All rows reactive with Angular Signals
 * - **Validation**: Row-level and array-level validation
 * - **Sorting**: Optional drag-drop sorting support
 *
 * @example
 * ```typescript
 * // Fatura kalemleri için array field
 * const lineItems = new ArrayField(
 *   'items',
 *   'Kalemler',
 *   [
 *     new StringField('description', 'Açıklama', { required: true }),
 *     new NumberField('quantity', 'Miktar', { min: 1, required: true }),
 *     new NumberField('price', 'Birim Fiyat', { min: 0, required: true })
 *   ],
 *   { min: 1, max: 10, sortable: true }
 * );
 *
 * // State oluştur
 * const state = lineItems.createArrayState([
 *   { description: 'Ürün A', quantity: 2, price: 100 }
 * ]);
 *
 * // Yeni satır ekle
 * state.add({ description: '', quantity: 1, price: 0 });
 *
 * // Satır sil
 * state.remove(state.items()[0].id);
 *
 * // Form submit için değerleri al
 * const data = state.values();
 * ```
 */
class ArrayField extends BaseField {
    itemFields;
    config;
    type = 'array';
    /**
     * TR: ArrayField constructor. Alt alanlar ve yapılandırma ile dizi alanı oluşturur.
     *
     * EN: ArrayField constructor. Creates array field with sub-fields and configuration.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı / EN: Unique field identifier
     * @param label - TR: UI'da gösterilecek etiket / EN: Label to display in UI
     * @param itemFields - TR: Her satırda bulunacak alan tanımları / EN: Field definitions for each row
     * @param config - TR: Dizi alan yapılandırması / EN: Array field configuration
     */
    constructor(name, label, itemFields, config = {}) {
        super(name, label, config);
        this.itemFields = itemFields;
        this.config = config;
    }
    /**
     * TR: Dizi ve içeriği için dinamik Zod şeması oluşturur.
     * Her satırın şemasını birleştirerek bir dizi şeması türetir.
     *
     * EN: Creates a dynamic Zod schema for the array and its content.
     * Derives an array schema by combining each row's schema.
     *
     * @returns TR: Array tipi Zod şeması / EN: Array type Zod schema
     */
    schema() {
        // TR: Her item için schema oluştur
        // EN: Create schema for each item
        const itemShape = {};
        for (const field of this.itemFields) {
            itemShape[field.name] = field.schema();
        }
        const itemSchema = z.object(itemShape);
        let arraySchema = z.array(itemSchema);
        // TR: Min/Max limitleri uygula
        // EN: Apply Min/Max limits
        if (this.config.min != null) {
            arraySchema = arraySchema.min(this.config.min, t('array.min', { min: this.config.min }));
        }
        if (this.config.max != null) {
            arraySchema = arraySchema.max(this.config.max, t('array.max', { max: this.config.max }));
        }
        if (this.config.required) {
            arraySchema = arraySchema.min(1, t('required'));
        }
        return arraySchema;
    }
    /**
     * TR: UI'da özet gösterimi sağlar. Kayıt sayısını döner.
     *
     * EN: Provides summary display in UI. Returns record count.
     *
     * @param value - TR: Gösterilecek dizi değeri / EN: Array value to display
     * @returns TR: Özet string / EN: Summary string
     */
    present(value) {
        if (!value || value.length === 0)
            return '-';
        return `${value.length} kayıt`;
    }
    /**
     * TR: Dışa aktarım için veriyi JSON string'e çevirir.
     *
     * EN: Converts data to JSON string for export.
     *
     * @param value - TR: Export edilecek değer / EN: Value to export
     * @returns TR: JSON string veya null / EN: JSON string or null
     */
    toExport(value) {
        if (!value)
            return null;
        return JSON.stringify(value);
    }
    /**
     * TR: Dış kaynaktan gelen veriyi (Import) işler.
     * JSON string veya doğrudan Array nesnesi kabul eder.
     *
     * EN: Processes data from an external source (Import).
     * Accepts JSON string or direct Array object.
     *
     * @param raw - TR: Ham import verisi / EN: Raw import data
     * @returns TR: Parse edilmiş dizi veya null / EN: Parsed array or null
     */
    fromImport(raw) {
        if (raw == null || raw === '')
            return null;
        // TR: JSON string
        // EN: JSON string
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed))
                    return parsed;
            }
            catch {
                return null;
            }
        }
        // TR: Array
        // EN: Array
        if (Array.isArray(raw))
            return raw;
        return null;
    }
    // ===========================================================================
    // TR: Array State Yönetimi
    // EN: Array State Management
    // ===========================================================================
    /**
     * TR: Dizinin reaktif durum yönetimini (State Management) başlatır.
     * Angular Signals kullanarak listeyi, validasyonu ve CRUD işlemlerini yöneten bir API döndürür.
     *
     * EN: Initializes the reactive state management of the array.
     * Returns an API managing the list, validation, and CRUD operations using Angular Signals.
     *
     * @param initial - TR: Başlangıç verisi / EN: Initial data
     * @returns TR: Dizi durum nesnesi / EN: Array state object
     *
     * @example
     * ```typescript
     * const state = arrayField.createArrayState([
     *   { name: 'Item 1', price: 100 },
     *   { name: 'Item 2', price: 200 }
     * ]);
     *
     * // Template'de kullanım
     * @for (item of state.items(); track item.id) {
     *   <div>
     *     <input [value]="item.fields['name'].value()" />
     *     <button (click)="state.remove(item.id)">Sil</button>
     *   </div>
     * }
     * ```
     */
    createArrayState(initial = []) {
        const items = signal(initial.map((data) => this.createItem(data)));
        // TR: Item'ların anlık değerlerini toplayıp tek bir dizi olarak sunar
        // EN: Aggregates instant values of items and presents as a single array
        const values = computed(() => items().map((item) => {
            const result = {};
            for (const [name, fv] of Object.entries(item.fields)) {
                result[name] = fv.value();
            }
            return result;
        }));
        // TR: Tüm item'lar geçerliyse dizi geçerlidir
        // EN: Array is valid if all items are valid
        const valid = computed(() => items().every((item) => item.valid()));
        const count = computed(() => items().length);
        // TR: Max sınır kontrolü
        // EN: Max limit check
        const canAdd = computed(() => {
            if (this.config.max == null)
                return true;
            return count() < this.config.max;
        });
        // TR: Min sınır kontrolü
        // EN: Min limit check
        const canRemove = computed(() => {
            const min = this.config.min ?? 0;
            return count() > min;
        });
        // TR: Ekleme fonksiyonu
        // EN: Add function
        const add = (initial = {}) => {
            if (!canAdd())
                return;
            items.update((arr) => [...arr, this.createItem(initial)]);
        };
        // TR: Silme fonksiyonu
        // EN: Remove function
        const remove = (id) => {
            if (!canRemove())
                return;
            items.update((arr) => arr.filter((item) => item.id !== id));
        };
        // TR: Sıralama fonksiyonu
        // EN: Reorder function
        const move = (fromIndex, toIndex) => {
            items.update((arr) => {
                const result = [...arr];
                const [removed] = result.splice(fromIndex, 1);
                result.splice(toIndex, 0, removed);
                return result;
            });
        };
        // TR: Temizleme fonksiyonu
        // EN: Clear function
        const clear = () => {
            const min = this.config.min ?? 0;
            if (min > 0) {
                // TR: Min kadar boş item bırak
                // EN: Leave empty items up to min
                items.set(Array.from({ length: min }, () => this.createItem()));
            }
            else {
                items.set([]);
            }
        };
        // TR: Tüm satırları touched yap
        // EN: Touch all rows
        const touchAll = () => {
            for (const item of items()) {
                for (const fv of Object.values(item.fields)) {
                    fv.touched.set(true);
                }
            }
        };
        return { items, values, valid, count, canAdd, canRemove, add, remove, move, clear, touchAll };
    }
    /**
     * TR: Yeni bir satır (Item) oluşturur ve içindeki alanları başlatır.
     * Her satıra benzersiz bir ID atar.
     *
     * EN: Creates a new row (Item) and initializes the fields within it.
     * Assigns a unique ID to each row.
     *
     * @param data - TR: Satırın başlangıç verisi / EN: Initial data for the row
     * @returns TR: Oluşturulan satır state'i / EN: Created row state
     */
    createItem(data = {}) {
        const id = this.generateId();
        const fields = {};
        for (const field of this.itemFields) {
            const initial = data[field.name] ?? null;
            fields[field.name] = field.createValue(initial);
        }
        const valid = computed(() => Object.values(fields).every((fv) => fv.valid()));
        const errors = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(fields)) {
                result[name] = fv.error();
            }
            return result;
        });
        return { id, fields, valid, errors };
    }
    /**
     * TR: Benzersiz satır ID'si üretir.
     *
     * EN: Generates unique row ID.
     *
     * @returns TR: Benzersiz ID / EN: Unique ID
     */
    generateId() {
        return Math.random().toString(36).substring(2, 15);
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Dizi içinde kullanılan alt alan tanımlarını döndürür.
     *
     * EN: Returns the sub-field definitions used in the array.
     *
     * @returns TR: Alt alan listesi / EN: List of sub-fields
     */
    getItemFields() {
        return this.itemFields;
    }
    /**
     * TR: Belirli bir alanı ismine göre bulur.
     *
     * EN: Finds a specific field by its name.
     *
     * @param name - TR: Alan adı / EN: Field name
     * @returns TR: Bulunan alan veya undefined / EN: Found field or undefined
     */
    getItemField(name) {
        return this.itemFields.find(f => f.name === name);
    }
    /**
     * TR: Satır için başlık oluşturur. Config'deki itemTitle şablonunu kullanır.
     *
     * EN: Generates title for a row. Uses itemTitle template from config.
     *
     * @param index - TR: Satır indeksi (0-based) / EN: Row index (0-based)
     * @returns TR: Oluşturulan başlık / EN: Generated title
     */
    getItemTitle(index) {
        if (this.config.itemTitle) {
            return this.config.itemTitle.replace('{index}', String(index + 1));
        }
        return `${this.label} #${index + 1}`;
    }
}

/**
 * @fileoverview
 * TR: Zignal field implementasyonlarının barrel export dosyası.
 * Tüm field sınıfları ve ilgili interface'ler buradan dışa aktarılır.
 *
 * EN: Barrel export file for Zignal field implementations.
 * All field classes and related interfaces are exported from here.
 */
// Base

/**
 * @fileoverview
 * TR: JSON şemasından dinamik olarak field instance'ları oluşturan factory servisi.
 * Backend-driven form yapılandırmalarını destekler.
 *
 * EN: Factory service that dynamically creates field instances from JSON schema.
 * Supports backend-driven form configurations.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: JSON şemasından Field nesneleri oluşturan Angular servisi.
 *
 * Bu servis, backend'den veya JSON dosyalarından gelen form tanımlarını
 * parse ederek ilgili Field sınıflarının instance'larını oluşturur.
 *
 * Temel kullanım senaryoları:
 * - Backend-driven dinamik formlar
 * - JSON configuration ile form oluşturma
 * - Runtime'da form şeması yükleme
 *
 * EN: Angular service that creates Field objects from JSON schema.
 *
 * This service parses form definitions coming from backend or JSON files
 * and creates instances of corresponding Field classes.
 *
 * Main use cases:
 * - Backend-driven dynamic forms
 * - Form creation with JSON configuration
 * - Runtime form schema loading
 *
 * @example
 * ```typescript
 * @Component({...})
 * class MyComponent {
 *   private factory = inject(SchemaFactory);
 *
 *   ngOnInit() {
 *     // Backend'den gelen JSON
 *     const jsonSchema: FieldJsonSchema[] = [
 *       { type: 'string', name: 'email', label: 'E-posta', config: { required: true, email: true } },
 *       { type: 'date', name: 'birthDate', label: 'Doğum Tarihi' }
 *     ];
 *
 *     // Field instance'ları oluştur
 *     const fields = this.factory.parse(jsonSchema);
 *     // fields = [StringField, DateField]
 *   }
 * }
 * ```
 */
class SchemaFactory {
    /**
     * TR: JSON şema dizisini parse ederek Field instance'ları oluşturur.
     *
     * Her şema objesi için:
     * 1. Registry'den ilgili Field sınıfını bulur
     * 2. Sınıfın instance'ını config ile oluşturur
     * 3. Bulunamazsa fallback olarak StringField kullanır
     *
     * EN: Parses JSON schema array and creates Field instances.
     *
     * For each schema object:
     * 1. Finds the corresponding Field class from registry
     * 2. Creates class instance with config
     * 3. Uses StringField as fallback if not found
     *
     * @param schemas - TR: Parse edilecek JSON şema dizisi
     *                  EN: JSON schema array to parse
     * @returns TR: Oluşturulan Field instance'ları dizisi
     *          EN: Array of created Field instances
     *
     * @example
     * ```typescript
     * const fields = factory.parse([
     *   { type: 'string', name: 'name', label: 'Ad' },
     *   { type: 'number', name: 'age', label: 'Yaş', config: { min: 0 } }
     * ]);
     * ```
     */
    parse(schemas) {
        return schemas.map((schema) => this.createField(schema));
    }
    /**
     * TR: Tek bir JSON şemasından Field instance'ı oluşturur.
     *
     * EN: Creates a Field instance from a single JSON schema.
     *
     * @param schema - TR: Field şeması
     *                 EN: Field schema
     * @returns TR: Oluşturulan Field instance'ı
     *          EN: Created Field instance
     *
     * @example
     * ```typescript
     * const emailField = factory.createField({
     *   type: 'string',
     *   name: 'email',
     *   label: 'E-posta',
     *   config: { required: true, email: true }
     * });
     * ```
     */
    createField(schema) {
        const { type, name, label, config, defaultValue } = schema;
        // TR: Registry'den field sınıfını al
        // EN: Get field class from registry
        if (!isFieldTypeRegistered(type)) {
            console.warn(`Zignal: Bilinmeyen alan tipi "${type}". StringField kullanılıyor.`, `Zignal: Unknown field type "${type}". Using StringField as fallback.`);
            return new StringField(name, label ?? name, config);
        }
        const FieldClass = FIELD_REGISTRY[type];
        // TR: Field instance'ı oluştur
        // EN: Create field instance
        try {
            const fieldConfig = {
                ...config,
                defaultValue,
            };
            return new FieldClass(name, label ?? name, fieldConfig);
        }
        catch (error) {
            console.error(`Zignal: "${name}" alanı oluşturulurken hata.`, `Zignal: Error creating field "${name}".`, error);
            // TR: Hata durumunda fallback
            // EN: Fallback on error
            return new StringField(name, label ?? name, {});
        }
    }
    /**
     * TR: Birden fazla şemayı gruplar halinde parse eder.
     * Form section'ları veya tab'ları için kullanışlıdır.
     *
     * EN: Parses multiple schemas in groups.
     * Useful for form sections or tabs.
     *
     * @param groups - TR: Grup adı -> şemalar map'i
     *                 EN: Group name -> schemas map
     * @returns TR: Grup adı -> field'lar map'i
     *          EN: Group name -> fields map
     *
     * @example
     * ```typescript
     * const groupedFields = factory.parseGroups({
     *   personal: [
     *     { type: 'string', name: 'name', label: 'Ad' },
     *     { type: 'date', name: 'birthDate', label: 'Doğum Tarihi' }
     *   ],
     *   contact: [
     *     { type: 'string', name: 'email', label: 'E-posta' },
     *     { type: 'string', name: 'phone', label: 'Telefon' }
     *   ]
     * });
     * ```
     */
    parseGroups(groups) {
        const result = {};
        for (const [groupName, schemas] of Object.entries(groups)) {
            result[groupName] = this.parse(schemas);
        }
        return result;
    }
    /**
     * TR: Field dizisini JSON şemasına dönüştürür.
     * EN: Converts field array to JSON schema.
     */
    toSchema(fields) {
        return fields.map(field => this.fieldToSchema(field));
    }
    /**
     * TR: Tek bir Field'ı JSON şemasına dönüştürür.
     * EN: Converts single Field to JSON schema.
     */
    fieldToSchema(field) {
        const config = { ...field.config };
        if (config.pattern instanceof RegExp) {
            config.pattern = config.pattern.source;
        }
        return {
            type: field.type,
            name: field.name,
            label: field.label,
            config,
        };
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });

// =============================================================================
// TR: Utility Functions - Yardımcı Fonksiyonlar
// EN: Utility Functions
// =============================================================================
/**
 * TR: 0ki deerin derin e_itliini kontrol eder.
 * Circular reference koruması ile stack overflow'u �nler.
 *
 * EN: Checks deep equality of two values.
 * Prevents stack overflow with circular reference protection.
 *
 * @param a - TR: 0lk deer / EN: First value
 * @param b - TR: 0kinci deer / EN: Second value
 * @param visited - TR: Ziyaret edilen nesneler (dahili) / EN: Visited objects (internal)
 * @returns TR: E_itse true / EN: True if equal
 *
 * @internal
 */
function deepEqual(a, b, visited = new WeakMap()) {
    // TR: Primitif deerler i�in hızlı kontrol
    // EN: Quick check for primitive values
    if (a === b)
        return true;
    if (a == null || b == null)
        return a === b;
    if (typeof a !== typeof b)
        return false;
    // TR: Date nesneleri i�in �zel kontrol
    // EN: Special check for Date objects
    if (a instanceof Date && b instanceof Date) {
        return a.getTime() === b.getTime();
    }
    // TR: Object tipler i�in circular reference kontrol�
    // EN: Circular reference check for object types
    if (typeof a === 'object' && typeof b === 'object') {
        const objA = a;
        const objB = b;
        // TR: Circular reference kontrol�
        // EN: Circular reference check
        if (visited.has(objA)) {
            const visitedSet = visited.get(objA);
            if (visitedSet.has(objB)) {
                return true; // TR: Sonsuz d�ng�y� �nle / EN: Prevent infinite loop
            }
            visitedSet.add(objB);
        }
        else {
            visited.set(objA, new Set([objB]));
        }
        // TR: Array kontrol�
        // EN: Array check
        if (Array.isArray(a) && Array.isArray(b)) {
            if (a.length !== b.length)
                return false;
            return a.every((item, index) => deepEqual(item, b[index], visited));
        }
        if (Array.isArray(a) !== Array.isArray(b))
            return false;
        const keysA = Object.keys(objA);
        const keysB = Object.keys(objB);
        if (keysA.length !== keysB.length)
            return false;
        return keysA.every((key) => Object.prototype.hasOwnProperty.call(objB, key) &&
            deepEqual(objA[key], objB[key], visited));
    }
    return false;
}
// =============================================================================
// TR: FormSchema Class
// EN: FormSchema Class
// =============================================================================
/**
 * TR: Form yapısını tanımlayan, y�neten ve �alı_ma zamanında in_a eden ana sınıf.
 * Baımsız Field tanımlarını birle_tirir, merkezi Zod validasyon _eması olu_turur
 * ve reaktif FormState ba_latır.
 *
 * EN: Main class that defines, manages, and builds form structure at runtime.
 * Combines independent Field definitions, creates central Zod validation schema,
 * and initializes reactive FormState.
 *
 * @template T - TR: Form'un veri yapısı / EN: Data structure of the form
 *
 * @example
 * ```typescript
 * // ı. Field'ları tanımla
 * const emailField = new StringField('email', 'E-posta', {
 *   required: true,
 *   email: true
 * });
 *
 * const passwordField = new StringField('password', '^ifre', {
 *   required: true,
 *   minLength: 8
 * });
 *
 * // 2. Schema olu_tur
 * const loginSchema = new FormSchema<LoginForm>([emailField, passwordField]);
 *
 * // 3. Form state olu_tur
 * const form = loginSchema.createForm({ email: '', password: '' });
 *
 * // 4. Component'te kullan
 * form.fields.email.value.set(inputValue);
 * form.fields.email.touched.set(true);
 *
 * if (await form.validateAll()) {
 *   const data = form.getValues();
 *   // Submit
 * }
 * ```
 */
class FormSchema {
    fields;
    options;
    /**
     * TR: Alan adı -> IField mapping i�in hızlı eri_im Map'i.
     *
     * EN: Quick access Map for field name -> IField mapping.
     *
     * @private
     */
    fieldMap;
    /**
     * TR: T�m alanların birle_ik Zod object _eması.
     *
     * EN: Combined Zod object schema of all fields.
     *
     * @private
     */
    zodSchema;
    /**
     * TR: Cross-field validator'lar.
     * EN: Cross-field validators.
     * @private
     */
    crossValidators;
    /**
     * TR: FormSchema constructor'ı.
     *
     * EN: FormSchema constructor.
     *
     * @param fields - TR: Formu olu_turacak alan listesi. Her alan IField interface'ini
     *                 implemente etmelidir. Alan sırası UI'da korunur.
     *                 EN: List of fields to create the form. Each field must implement
     *                 IField interface. Field order is preserved in UI.
     *
     * @param options
     * @example
     * ```typescript
     * const schema = new FormSchema([
     *   new StringField('name', 'Ad'),
     *   new NumberField('age', 'Ya_'),
     *   new DateField('birthDate', 'Doum Tarihi')
     * ]);
     * ```
     */
    constructor(fields, options = {}) {
        this.fields = fields;
        this.options = options;
        // TR: Hızlı eri_im için Map oluştur
        // EN: Create Map for quick access
        this.fieldMap = new Map(fields.map((f) => [f.name, f]));
        this.zodSchema = this.buildZodSchema();
        this.crossValidators = this.options.crossValidators ?? [];
    }
    /**
     * TR: T�m alanların bireysel _emalarını birle_tirerek tek Zod Object _eması olu_turur.
     *
     * EN: Creates single Zod Object schema by combining individual schemas of all fields.
     *
     * @returns TR: Birle_ik Zod object _eması
     *          EN: Combined Zod object schema
     *
     * @private
     */
    buildZodSchema() {
        const shape = {};
        for (const field of this.fields) {
            shape[field.name] = field.schema();
        }
        return z.object(shape);
    }
    /**
     * TR: Tanımlanan _emaya g�re yeni reaktif form state (FormState) olu_turur.
     * Her �arıda baımsız yeni bir state instance'ı d�ner.
     *
     * EN: Creates new reactive form state (FormState) based on defined schema.
     * Returns independent new state instance on each call.
     *
     * @param initial - TR: Form'un ba_langı� deerleri. Belirtilmeyen alanlar null olur.
     *                  EN: Initial values of the form. Unspecified fields become null.
     *
     * @returns TR: Y�netilebilir reaktif form state nesnesi
     *          EN: Manageable reactive form state object
     *
     * @example
     * ```typescript
     * // Bo_ form
     * const emptyForm = schema.createForm();
     *
     * // Ba_langı� deerleri ile
     * const filledForm = schema.createForm({
     *   email: 'user@example.com',
     *   name: 'John Doe'
     * });
     *
     * // Edit formu (API'den gelen veri ile)
     * const editForm = schema.createForm(existingData);
     * ```
     */
    createForm(initial = {}) {
        // TR: Ba_langı� deerlerini sakla
        // EN: Store initial values
        const initialValues = signal({ ...initial });
        // TR: Her alan i�in FieldValue olu_tur
        // EN: Create FieldValue for each field
        const fieldEntries = this.fields.map((field) => {
            const initValue = initial[field.name] ?? null;
            return [field.name, field.createValue(initValue)];
        });
        const formFields = Object.fromEntries(fieldEntries);
        // TR: Ba_langı� deerlerini her alan i�in sakla (dirty hesaplaması i�in)
        // EN: Store initial values for each field (for dirty calculation)
        const initialFieldValues = new Map();
        for (const [name, fv] of Object.entries(formFields)) {
            initialFieldValues.set(name, fv.value());
        }
        // =========================================================================
        // TR: Computed Signals
        // EN: Computed Signals
        // =========================================================================
        /**
         * TR: T�m form deerlerini d�nd�ren computed signal.
         * EN: Computed signal returning all form values.
         */
        const values = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(formFields)) {
                result[name] = fv.value();
            }
            return result;
        });
        /**
         * TR: Tüm hataları toplayan computed signal.
         * EN: Computed signal collecting all errors.
         */
        const errors = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(formFields)) {
                result[name] = fv.error();
            }
            return result;
        });
        /**
         * TR: Cross-field validation hataları.
         * EN: Cross-field validation errors.
         */
        const crossErrors = computed(() => {
            const result = {};
            const currentValues = values();
            for (const validator of this.crossValidators) {
                result[validator.name] = validator.validate(currentValues);
            }
            return result;
        });
        /**
         * TR: Genel geçerlilik durumu (cross-field dahil).
         * EN: Overall validity status (including cross-field).
         */
        const valid = computed(() => {
            // TR: Alan bazlı validasyon
            // EN: Field-level validation
            const fieldsValid = Object.values(formFields).every((fv) => fv.valid());
            // TR: Cross-field validasyon
            // EN: Cross-field validation
            const crossValid = Object.values(crossErrors()).every(err => err === null);
            return fieldsValid && crossValid;
        });
        /**
         * TR: Dirty durumu - herhangi bir alan dei_ti mi?
         * EN: Dirty status - has any field changed?
         */
        const dirty = computed(() => {
            for (const [name, fv] of Object.entries(formFields)) {
                const current = fv.value();
                const initial = initialFieldValues.get(name);
                if (!deepEqual(current, initial)) {
                    return true;
                }
            }
            return false;
        });
        /**
         * TR: Pristine durumu - hi�bir alana dokunulmadı mı?
         * EN: Pristine status - no field has been touched?
         */
        const pristine = computed(() => {
            return Object.values(formFields).every((fv) => !fv.touched());
        });
        // =========================================================================
        // TR: Action Methods - Aksiyon Metodları
        // EN: Action Methods
        // =========================================================================
        /**
         * TR: T�m alanları touched yap.
         * EN: Mark all fields as touched.
         */
        const touchAll = () => {
            for (const fv of Object.values(formFields)) {
                fv.touched.set(true);
            }
        };
        /**
         * TR: Formu sıfırla.
         * EN: Reset the form.
         */
        const reset = (newInitial) => {
            const resetValues = newInitial ?? initialValues();
            initialValues.set({ ...resetValues });
            for (const [name, fv] of Object.entries(formFields)) {
                const val = resetValues[name] ?? null;
                fv.value.set(val);
                fv.touched.set(false);
                initialFieldValues.set(name, val);
            }
        };
        /**
         * TR: Tek alan deeri g�ncelle.
         * EN: Update single field value.
         */
        const setValue = (name, value) => {
            const fv = formFields[name];
            if (fv) {
                fv.value.set(value);
            }
        };
        /**
         * TR: Birden fazla alan deeri g�ncelle.
         * EN: Update multiple field values.
         */
        const patchValues = (vals) => {
            for (const [name, value] of Object.entries(vals)) {
                setValue(name, value);
            }
        };
        /**
         * TR: Validasyondan ge�mi_ deerleri al.
         * EN: Get validated values.
         */
        const getValues = () => {
            return this.zodSchema.parse(values());
        };
        /**
         * TR: Sadece dei_en alanların deerlerini al.
         * EN: Get only changed field values.
         */
        const getDirtyValues = () => {
            const result = {};
            for (const [name, fv] of Object.entries(formFields)) {
                const current = fv.value();
                const initial = initialFieldValues.get(name);
                if (!deepEqual(current, initial)) {
                    result[name] = current;
                }
            }
            return result;
        };
        /**
         * TR: T�m alanları validate et.
         * EN: Validate all fields.
         */
        const validateAll = async () => {
            touchAll();
            const result = await this.zodSchema.safeParseAsync(values());
            return result.success;
        };
        /**
         * TR: Belirli alanı dirty olarak i_aretle.
         * EN: Mark specific field as dirty.
         */
        const markDirty = (name) => {
            const fv = formFields[name];
            if (fv) {
                fv.touched.set(true);
            }
        };
        /**
         * TR: T�m alanları pristine yap.
         * EN: Mark all fields as pristine.
         */
        const markPristine = () => {
            for (const fv of Object.values(formFields)) {
                fv.touched.set(false);
            }
        };
        return {
            fields: formFields,
            values,
            initialValues,
            valid,
            errors,
            crossErrors,
            dirty,
            pristine,
            touchAll,
            reset,
            setValue,
            patchValues,
            getValues,
            getDirtyValues,
            validateAll,
            markDirty,
            markPristine,
        };
    }
    // ===========================================================================
    // TR: Schema Utility Methods - ^ema Yardımcı Metodları
    // EN: Schema Utility Methods
    // ===========================================================================
    /**
     * TR: 0sme g�re alan (Field) tanımını d�nd�r�r.
     *
     * EN: Returns field definition by name.
     *
     * @param name - TR: Alan adı / EN: Field name
     * @returns TR: Field veya undefined / EN: Field or undefined
     *
     * @example
     * ```typescript
     * const emailField = schema.getField('email');
     * if (emailField) {
     *   console.log(emailField.label); // "E-posta"
     * }
     * ```
     */
    getField(name) {
        return this.fieldMap.get(name);
    }
    /**
     * TR: T�m alan listesini d�nd�r�r.
     *
     * EN: Returns list of all fields.
     *
     * @returns TR: Field dizisi / EN: Array of fields
     */
    getFields() {
        return this.fields;
    }
    /**
     * TR: T�m alan etiketlerini d�nd�r�r.
     * CSV/Excel export ba_lıkları i�in kullanı_lıdır.
     *
     * EN: Returns all field labels.
     * Useful for CSV/Excel export headers.
     *
     * @returns TR: Etiket dizisi / EN: Array of labels
     */
    getLabels() {
        return this.fields.map((f) => f.label);
    }
    /**
     * TR: T�m alan adlarını d�nd�r�r.
     *
     * EN: Returns all field names.
     *
     * @returns TR: Alan adı dizisi / EN: Array of field names
     */
    getNames() {
        return this.fields.map((f) => f.name);
    }
    /**
     * TR: Birle_ik Zod _emasını d�nd�r�r.
     * 0leri seviye validasyon veya tip �ıkarımı i�in kullanılabilir.
     *
     * EN: Returns combined Zod schema.
     * Can be used for advanced validation or type inference.
     *
     * @returns TR: Zod object _eması / EN: Zod object schema
     */
    getZodSchema() {
        return this.zodSchema;
    }
}
// =============================================================================
// TR: Factory Function - Fabrika Fonksiyonu
// EN: Factory Function
// =============================================================================
/**
 * TR: FormSchema olu_turmak i�in kısa yol fonksiyonu.
 *
 * EN: Shortcut function to create FormSchema.
 *
 * @param fields - TR: Alan listesi / EN: List of fields
 * @returns TR: FormSchema instance / EN: FormSchema instance
 *
 * @example
 * ```typescript
 * const schema = createFormSchema([
 *   new StringField('email', 'E-posta', { required: true, email: true }),
 *   new StringField('password', '^ifre', { required: true, minLength: 8 })
 * ]);
 *
 * const form = schema.createForm();
 * ```
 */
function createFormSchema(fields) {
    return new FormSchema(fields);
}

/**
 * TR: Form içindeki alan bağımlılıklarını yöneten sınıf.
 * Angular Signals ve effect kullanarak reaktif bağımlılık izleme sağlar.
 *
 * EN: Class managing field dependencies within a form.
 * Provides reactive dependency tracking using Angular Signals and effects.
 *
 * @example
 * ```typescript
 * const resolver = new DependencyResolver();
 *
 * // Bağımlılık tanımla
 * resolver.register('city', {
 *   dependsOn: ['country'],
 *   showWhen: (values) => values['country'] != null,
 *   onDependencyChange: (_, ctx) => ctx.reset()
 * });
 *
 * // Hesaplama bağımlılığı
 * resolver.register('total', {
 *   dependsOn: ['quantity', 'price'],
 *   compute: (values) => (values['quantity'] || 0) * (values['price'] || 0)
 * });
 *
 * // Form değerleri ile başlat
 * resolver.initialize(formValuesSignal, setFieldValue, resetField);
 *
 * // UI'da kullan
 * @if (resolver.isVisible('city')) {
 *   <input formControlName="city" />
 * }
 * ```
 */
class DependencyResolver {
    dependencies = new Map();
    fieldStates = new Map();
    effectCleanups = [];
    initialized = false;
    /**
     * TR: Bir alan için bağımlılık kuralı kaydeder.
     *
     * EN: Registers a dependency rule for a field.
     *
     * @param fieldName - TR: Bağımlılığın ait olduğu alan / EN: Field the dependency belongs to
     * @param dependency - TR: Bağımlılık tanımı / EN: Dependency definition
     */
    register(fieldName, dependency) {
        this.dependencies.set(fieldName, dependency);
    }
    /**
     * TR: Birden fazla bağımlılığı tek seferde kaydeder.
     *
     * EN: Registers multiple dependencies at once.
     *
     * @param dependencies - TR: Bağımlılık haritası / EN: Dependencies map
     */
    registerAll(dependencies) {
        for (const [fieldName, dependency] of Object.entries(dependencies)) {
            this.register(fieldName, dependency);
        }
    }
    /**
     * TR: Bağımlılık izleme mekanizmasını başlatır.
     * Form'un values sinyaline abone olur ve değişikliklerde kuralları çalıştırır.
     *
     * EN: Initializes the dependency tracking mechanism.
     * Subscribes to form's values signal and executes rules on changes.
     *
     * @param values - TR: Form değerlerini içeren sinyal / EN: Signal containing form values
     * @param setFieldValue - TR: Alan değeri atama fonksiyonu / EN: Field value setter function
     * @param resetField - TR: Alan sıfırlama fonksiyonu / EN: Field reset function
     *
     * @throws Error - TR: Döngüsel bağımlılık tespit edilirse / EN: If circular dependency detected
     */
    initialize(values, setFieldValue, resetField) {
        // TR: Önceki effect'leri temizle
        // EN: Clean up previous effects
        this.cleanup();
        // TR: Döngüsel bağımlılık kontrolü
        // EN: Circular dependency check
        if (this.hasCircularDependency()) {
            const cycles = this.findCircularDependencies();
            const cycleStr = cycles.map(c => c.join(' → ')).join(', ');
            throw new Error(`[zignal] Döngüsel bağımlılık tespit edildi: ${cycleStr}. ` +
                `Bu sonsuz döngüye neden olur. Alan bağımlılıklarını gözden geçirin.`);
        }
        for (const [fieldName, dep] of this.dependencies) {
            // TR: Durum sinyallerini oluştur
            // EN: Create state signals
            const visible = signal(true);
            const enabled = signal(true);
            const computedValue = signal(undefined);
            this.fieldStates.set(fieldName, { visible, enabled, computedValue });
            // TR: Bağımlılıkları izlemek için effect oluştur
            // EN: Create effect to watch dependencies
            const cleanup = effect(() => {
                const currentValues = values();
                // TR: Görünürlük kontrolü
                // EN: Visibility check
                if (dep.showWhen) {
                    visible.set(dep.showWhen(currentValues));
                }
                // TR: Aktiflik kontrolü
                // EN: Enabled check
                if (dep.enableWhen) {
                    enabled.set(dep.enableWhen(currentValues));
                }
                // TR: Hesaplama
                // EN: Computation
                if (dep.compute) {
                    const computed = dep.compute(currentValues);
                    computedValue.set(computed);
                    // TR: Hesaplanan değeri forma yaz
                    // EN: Write computed value to form
                    setFieldValue(fieldName, computed);
                }
                // TR: Bağımlılık değişim callback'i
                // EN: Dependency change callback
                if (dep.onDependencyChange) {
                    const context = {
                        fieldName,
                        reset: () => resetField(fieldName),
                        setValue: (value) => setFieldValue(fieldName, value),
                    };
                    dep.onDependencyChange(currentValues, context);
                }
            }, { allowSignalWrites: true });
            this.effectCleanups.push(cleanup.destroy.bind(cleanup));
        }
        this.initialized = true;
    }
    /**
     * TR: Bir alanın bağımlılık durumunu getirir.
     *
     * EN: Gets the dependency state of a field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlılık durumu veya undefined / EN: Dependency state or undefined
     */
    getState(fieldName) {
        return this.fieldStates.get(fieldName);
    }
    /**
     * TR: Alanın şu an görünür olup olmadığını kontrol eder.
     *
     * EN: Checks if the field is currently visible.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Görünürlük durumu / EN: Visibility status
     */
    isVisible(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.visible() ?? true;
    }
    /**
     * TR: Alanın şu an aktif (enabled) olup olmadığını kontrol eder.
     *
     * EN: Checks if the field is currently enabled.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Aktiflik durumu / EN: Enabled status
     */
    isEnabled(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.enabled() ?? true;
    }
    /**
     * TR: Alanın hesaplanmış değerini getirir.
     *
     * EN: Gets the computed value of the field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Hesaplanmış değer / EN: Computed value
     */
    getComputedValue(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.computedValue();
    }
    /**
     * TR: Bir alanın hangi alanlara bağlı olduğunu listeler.
     *
     * EN: Lists which fields a field depends on.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlılık listesi / EN: List of dependencies
     */
    getDependencies(fieldName) {
        return this.dependencies.get(fieldName)?.dependsOn ?? [];
    }
    /**
     * TR: Verilen bir alana bağımlı olan diğer alanları listeler.
     *
     * EN: Lists other fields that depend on a given field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlı alan listesi / EN: List of dependent fields
     */
    getDependents(fieldName) {
        const dependents = [];
        for (const [name, dep] of this.dependencies) {
            if (dep.dependsOn.includes(fieldName)) {
                dependents.push(name);
            }
        }
        return dependents;
    }
    /**
     * TR: Döngüsel bağımlılık olup olmadığını kontrol eder.
     *
     * EN: Checks if there is a circular dependency.
     *
     * @returns TR: Döngüsel bağımlılık varsa true / EN: True if circular dependency exists
     */
    hasCircularDependency() {
        const visited = new Set();
        const recursionStack = new Set();
        const hasCycle = (node) => {
            if (recursionStack.has(node))
                return true;
            if (visited.has(node))
                return false;
            visited.add(node);
            recursionStack.add(node);
            const deps = this.dependencies.get(node)?.dependsOn ?? [];
            for (const dep of deps) {
                if (hasCycle(dep))
                    return true;
            }
            recursionStack.delete(node);
            return false;
        };
        for (const name of this.dependencies.keys()) {
            if (hasCycle(name))
                return true;
        }
        return false;
    }
    /**
     * TR: Döngüsel bağımlılık zincirlerini bulur.
     *
     * EN: Finds circular dependency chains.
     *
     * @returns TR: Döngüsel zincir listesi / EN: List of circular chains
     */
    findCircularDependencies() {
        const cycles = [];
        const visited = new Set();
        const recursionStack = new Set();
        const path = [];
        const findCycles = (node) => {
            if (recursionStack.has(node)) {
                const cycleStart = path.indexOf(node);
                if (cycleStart !== -1) {
                    cycles.push([...path.slice(cycleStart), node]);
                }
                return;
            }
            if (visited.has(node))
                return;
            visited.add(node);
            recursionStack.add(node);
            path.push(node);
            const deps = this.dependencies.get(node)?.dependsOn ?? [];
            for (const dep of deps) {
                findCycles(dep);
            }
            path.pop();
            recursionStack.delete(node);
        };
        for (const name of this.dependencies.keys()) {
            visited.clear();
            recursionStack.clear();
            path.length = 0;
            findCycles(name);
        }
        return cycles;
    }
    /**
     * TR: Tüm effect'leri ve durumları temizler.
     *
     * EN: Cleans up all effects and states.
     */
    cleanup() {
        for (const cleanup of this.effectCleanups) {
            cleanup();
        }
        this.effectCleanups = [];
        this.fieldStates.clear();
        this.initialized = false;
    }
    /**
     * TR: Resolver'ın başlatılıp başlatılmadığını döner.
     *
     * EN: Returns whether the resolver is initialized.
     */
    isInitialized() {
        return this.initialized;
    }
}
// =============================================================================
// TR: Yaygın Bağımlılık Kalıpları (Factory Functions)
// EN: Common Dependency Patterns (Factory Functions)
// =============================================================================
/**
 * TR: Sık kullanılan bağımlılık senaryoları için yardımcı şablonlar.
 * Kod tekrarını önlemek ve okunabilirliği artırmak için kullanılır.
 *
 * EN: Helper templates for common dependency scenarios.
 * Used to prevent code duplication and improve readability.
 *
 * @example
 * ```typescript
 * const dependencies = {
 *   city: DependencyPatterns.showWhenEquals('country', 'TR'),
 *   state: DependencyPatterns.showWhenEquals('country', 'US'),
 *   total: DependencyPatterns.multiply(['quantity', 'price']),
 *   fullName: DependencyPatterns.concat(['firstName', 'lastName'], ' ')
 * };
 *
 * resolver.registerAll(dependencies);
 * ```
 */
const DependencyPatterns = {
    /**
     * TR: Başka bir alanın değeri X'e eşitse göster.
     *
     * EN: Show if another field's value equals X.
     */
    showWhenEquals: (dependsOn, value) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => values[dependsOn] === value,
    }),
    /**
     * TR: Başka bir alanın değeri doluysa (Truthy) göster.
     *
     * EN: Show if another field's value is Truthy.
     */
    showWhenTruthy: (dependsOn) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => Boolean(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alanın değeri boşsa (Falsy) göster.
     *
     * EN: Show if another field's value is Falsy.
     */
    showWhenFalsy: (dependsOn) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => !values[dependsOn],
    }),
    /**
     * TR: Başka bir alanın değeri verilen listedeyse göster.
     *
     * EN: Show if another field's value is in the given list.
     */
    showWhenIn: (dependsOn, allowedValues) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => allowedValues.includes(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alanın değeri verilen listede DEĞİLSE göster.
     *
     * EN: Show if another field's value is NOT in the given list.
     */
    showWhenNotIn: (dependsOn, excludedValues) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => !excludedValues.includes(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alan boşsa bu alanı pasif yap.
     *
     * EN: Disable this field if another field is empty.
     */
    disableWhenEmpty: (dependsOn) => ({
        dependsOn: [dependsOn],
        enableWhen: (values) => values[dependsOn] != null && values[dependsOn] !== '',
    }),
    /**
     * TR: Birden fazla alanın sayısal toplamını hesapla.
     *
     * EN: Compute the numerical sum of multiple fields.
     */
    sum: (fields) => ({
        dependsOn: fields,
        compute: (values) => fields.reduce((sum, f) => sum + (Number(values[f]) || 0), 0),
    }),
    /**
     * TR: İki alanın çarpımını hesapla.
     *
     * EN: Compute the product of two fields.
     */
    multiply: (fields) => ({
        dependsOn: fields,
        compute: (values) => (Number(values[fields[0]]) || 0) * (Number(values[fields[1]]) || 0),
    }),
    /**
     * TR: Birden fazla alanı string olarak birleştir.
     *
     * EN: Concatenate multiple fields as string.
     */
    concat: (fields, separator = ' ') => ({
        dependsOn: fields,
        compute: (values) => fields.map((f) => values[f] ?? '').filter(Boolean).join(separator),
    }),
    /**
     * TR: Bağımlı olunan alan değişirse bu alanı sıfırla.
     *
     * EN: Reset this field if the dependent field changes.
     */
    resetOnChange: (dependsOn) => ({
        dependsOn: [dependsOn],
        onDependencyChange: (_, ctx) => ctx.reset(),
    }),
    /**
     * TR: Bağımlı olunan alanların hepsi doluysa göster.
     *
     * EN: Show if all dependent fields are filled.
     */
    showWhenAllFilled: (fields) => ({
        dependsOn: fields,
        showWhen: (values) => fields.every(f => values[f] != null && values[f] !== ''),
    }),
    /**
     * TR: Bağımlı olunan alanların herhangi biri doluysa göster.
     *
     * EN: Show if any of the dependent fields are filled.
     */
    showWhenAnyFilled: (fields) => ({
        dependsOn: fields,
        showWhen: (values) => fields.some(f => values[f] != null && values[f] !== ''),
    }),
};

// =============================================================================
// TR: FormPersistence Class
// EN: FormPersistence Class
// =============================================================================
/**
 * TR: Form state'ini browser storage'da saklamak için yardımcı sınıf.
 *
 * Özellikler:
 * - localStorage veya sessionStorage desteği
 * - Auto-save (Signal effect ile)
 * - Debounce desteği
 * - Expiry (TTL) desteği
 * - Field filtering (include/exclude)
 * - Namespace prefix
 *
 * EN: Helper class for persisting form state to browser storage.
 *
 * Features:
 * - localStorage or sessionStorage support
 * - Auto-save (with Signal effect)
 * - Debounce support
 * - Expiry (TTL) support
 * - Field filtering (include/exclude)
 * - Namespace prefix
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const persistence = new FormPersistence({
 *   key: 'user-form',
 *   debounce: 500
 * });
 *
 * // Form state'ini kaydet (manuel)
 * persistence.save(form.values());
 *
 * // Form state'ini yükle
 * const saved = persistence.load<UserForm>();
 * if (saved) {
 *   form.patchValues(saved);
 * }
 *
 * // Auto-save aktif et
 * persistence.enableAutoSave(form.values);
 *
 * // Temizle
 * persistence.clear();
 * ```
 *
 * @example
 * ```typescript
 * // Hassas alanları hariç tutma
 * const persistence = new FormPersistence({
 *   key: 'login-form',
 *   exclude: ['password', 'confirmPassword'],
 *   expiry: 30 * 60 * 1000 // 30 dakika
 * });
 * ```
 */
class FormPersistence {
    options;
    storage;
    debounceTimer = null;
    effectCleanup = null;
    /**
     * TR: Zignal kütüphane versiyonu.
     * EN: Zignal library version.
     */
    VERSION = '0.1.0';
    constructor(options) {
        // TR: Varsayılan değerlerle birleştir
        // EN: Merge with defaults
        this.options = {
            key: options.key,
            storage: options.storage ?? 'local',
            debounce: options.debounce ?? 300,
            expiry: options.expiry ?? null,
            include: options.include ?? null,
            exclude: options.exclude ?? [],
            prefix: options.prefix ?? 'zignal_',
        };
        // TR: Storage seçimi
        // EN: Storage selection
        this.storage = this.options.storage === 'session'
            ? sessionStorage
            : localStorage;
    }
    /**
     * TR: Storage anahtarını prefix ile döndürür.
     * EN: Returns storage key with prefix.
     */
    get storageKey() {
        return `${this.options.prefix}${this.options.key}`;
    }
    /**
     * TR: Veriyi filtreleyerek sadece izin verilen alanları döndürür.
     * EN: Filters data to return only allowed fields.
     */
    filterData(data) {
        const result = {};
        for (const key of Object.keys(data)) {
            // TR: Exclude listesinde mi kontrol et
            // EN: Check if in exclude list
            if (this.options.exclude.includes(key)) {
                continue;
            }
            // TR: Include listesi varsa, sadece o alanları al
            // EN: If include list exists, only take those fields
            if (this.options.include && !this.options.include.includes(key)) {
                continue;
            }
            result[key] = data[key];
        }
        return result;
    }
    /**
     * TR: Form verisini storage'a kaydeder.
     * EN: Saves form data to storage.
     *
     * @param data - TR: Kaydedilecek form verisi / EN: Form data to save
     */
    save(data) {
        try {
            const filteredData = this.filterData(data);
            const persistedData = {
                data: filteredData,
                timestamp: Date.now(),
                version: this.VERSION,
            };
            this.storage.setItem(this.storageKey, JSON.stringify(persistedData));
        }
        catch (error) {
            // TR: Storage dolu veya erişim hatası
            // EN: Storage full or access error
            console.warn(`[Zignal] FormPersistence save failed:`, error);
        }
    }
    /**
     * TR: Form verisini storage'dan yükler.
     * EN: Loads form data from storage.
     *
     * @returns TR: Kaydedilmiş veri veya null / EN: Saved data or null
     */
    load() {
        try {
            const raw = this.storage.getItem(this.storageKey);
            if (!raw)
                return null;
            const persisted = JSON.parse(raw);
            // TR: Expiry kontrolü
            // EN: Expiry check
            if (this.options.expiry !== null) {
                const age = Date.now() - persisted.timestamp;
                if (age > this.options.expiry) {
                    this.clear();
                    return null;
                }
            }
            return persisted.data;
        }
        catch (error) {
            // TR: Parse hatası veya bozuk veri
            // EN: Parse error or corrupted data
            console.warn(`[Zignal] FormPersistence load failed:`, error);
            return null;
        }
    }
    /**
     * TR: Storage'daki veriyi temizler.
     * EN: Clears data from storage.
     */
    clear() {
        this.storage.removeItem(this.storageKey);
    }
    /**
     * TR: Verinin var olup olmadığını kontrol eder.
     * EN: Checks if data exists.
     */
    exists() {
        return this.storage.getItem(this.storageKey) !== null;
    }
    /**
     * TR: Verinin yaşını (ms) döndürür.
     * EN: Returns data age (ms).
     */
    getAge() {
        try {
            const raw = this.storage.getItem(this.storageKey);
            if (!raw)
                return null;
            const persisted = JSON.parse(raw);
            return Date.now() - persisted.timestamp;
        }
        catch {
            return null;
        }
    }
    /**
     * TR: Debounce ile kaydetme işlemi.
     * EN: Save operation with debounce.
     */
    debouncedSave(data) {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        if (this.options.debounce === 0) {
            this.save(data);
            return;
        }
        this.debounceTimer = setTimeout(() => {
            this.save(data);
            this.debounceTimer = null;
        }, this.options.debounce);
    }
    /**
     * TR: Signal değişikliklerini izleyerek otomatik kaydetmeyi aktif eder.
     * EN: Enables auto-save by watching Signal changes.
     *
     * @param valuesSignal - TR: Form values signal'i / EN: Form values signal
     * @param destroyRef - TR: Angular DestroyRef (otomatik cleanup için) / EN: Angular DestroyRef (for auto cleanup)
     *
     * @example
     * ```typescript
     * // Component içinde
     * private destroyRef = inject(DestroyRef);
     *
     * ngOnInit() {
     *   this.persistence.enableAutoSave(this.form.values, this.destroyRef);
     * }
     * ```
     */
    enableAutoSave(valuesSignal, destroyRef) {
        // TR: Önceki effect'i temizle
        // EN: Clean up previous effect
        this.disableAutoSave();
        // TR: Effect ile signal değişikliklerini izle
        // EN: Watch signal changes with effect
        // Not: Angular injection context dışında çalışabilmesi için
        // effect'i try-catch içinde kullanıyoruz
        try {
            const effectRef = effect(() => {
                const currentValues = valuesSignal();
                this.debouncedSave(currentValues);
            });
            this.effectCleanup = () => effectRef.destroy();
            // TR: DestroyRef varsa, component destroy'da cleanup
            // EN: If DestroyRef exists, cleanup on component destroy
            if (destroyRef) {
                destroyRef.onDestroy(() => this.disableAutoSave());
            }
        }
        catch {
            // TR: Injection context dışında çalışıyoruz, manual save kullanılmalı
            // EN: Running outside injection context, manual save should be used
            console.warn('[Zignal] enableAutoSave requires Angular injection context. Use manual save() instead.');
        }
    }
    /**
     * TR: Otomatik kaydetmeyi devre dışı bırakır.
     * EN: Disables auto-save.
     */
    disableAutoSave() {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        if (this.effectCleanup) {
            this.effectCleanup();
            this.effectCleanup = null;
        }
    }
    /**
     * TR: Kaynakları temizler (cleanup).
     * EN: Cleans up resources.
     */
    destroy() {
        this.disableAutoSave();
    }
}
// =============================================================================
// TR: Helper Functions
// EN: Helper Functions
// =============================================================================
/**
 * TR: Hızlı FormPersistence oluşturmak için factory fonksiyonu.
 * EN: Factory function for quick FormPersistence creation.
 *
 * @example
 * ```typescript
 * const persistence = createFormPersistence('checkout-form', {
 *   expiry: 60 * 60 * 1000, // 1 saat
 *   exclude: ['cardNumber', 'cvv']
 * });
 * ```
 */
function createFormPersistence(key, options) {
    return new FormPersistence({ key, ...options });
}
/**
 * TR: Tüm Zignal persistence verilerini temizler.
 * EN: Clears all Zignal persistence data.
 *
 * @param storage - TR: Temizlenecek storage tipi / EN: Storage type to clear
 * @param prefix - TR: Prefix (varsayılan: 'zignal_') / EN: Prefix (default: 'zignal_')
 */
function clearAllZignalPersistence(storage = 'local', prefix = 'zignal_') {
    const storageObj = storage === 'session' ? sessionStorage : localStorage;
    const keysToRemove = [];
    for (let i = 0; i < storageObj.length; i++) {
        const key = storageObj.key(i);
        if (key?.startsWith(prefix)) {
            keysToRemove.push(key);
        }
    }
    keysToRemove.forEach(key => storageObj.removeItem(key));
}

// =============================================================================
// TR: AsyncValidator Class
// EN: AsyncValidator Class
// =============================================================================
/**
 * TR: Asenkron validasyon yönetimi için sınıf.
 *
 * Özellikler:
 * - Debounce ile API çağrı optimizasyonu
 * - LRU cache ile tekrar sorguları önleme
 * - AbortController ile eski istekleri iptal etme
 * - Signal-based reaktif state
 * - Loading durumu takibi
 *
 * EN: Class for async validation management.
 *
 * Features:
 * - API call optimization with debounce
 * - Prevent repeat queries with LRU cache
 * - Cancel old requests with AbortController
 * - Signal-based reactive state
 * - Loading state tracking
 *
 * @example
 * ```typescript
 * // Email benzersizlik kontrolü
 * const emailValidator = new AsyncValidator<string>(
 *   async (email, signal) => {
 *     const response = await fetch(`/api/check-email?email=${email}`, { signal });
 *     const { exists } = await response.json();
 *     return exists ? 'Bu email zaten kullanılıyor' : null;
 *   },
 *   { debounce: 500 }
 * );
 *
 * // Kullanım
 * await emailValidator.validate('test@example.com');
 * console.log(emailValidator.error());    // null veya hata mesajı
 * console.log(emailValidator.status());   // 'valid' veya 'invalid'
 * console.log(emailValidator.pending());  // false
 * ```
 *
 * @example
 * ```typescript
 * // Username kontrolü (minimum 3 karakter)
 * const usernameValidator = new AsyncValidator<string>(
 *   async (username) => {
 *     const res = await api.checkUsername(username);
 *     return res.available ? null : 'Bu kullanıcı adı alınmış';
 *   },
 *   { debounce: 300, minLength: 3 }
 * );
 * ```
 */
class AsyncValidator {
    validatorFn;
    options;
    cache = new Map();
    debounceTimer = null;
    abortController = null;
    // TR: Reaktif state
    // EN: Reactive state
    _status = signal('idle');
    _error = signal(null);
    _lastValidatedValue = signal(null);
    /**
     * TR: Validasyon durumu signal'i.
     * EN: Validation status signal.
     */
    status = this._status.asReadonly();
    /**
     * TR: Hata mesajı signal'i.
     * EN: Error message signal.
     */
    error = this._error.asReadonly();
    /**
     * TR: Validasyon bekliyor mu?
     * EN: Is validation pending?
     */
    pending = computed(() => this._status() === 'pending');
    /**
     * TR: Değer geçerli mi?
     * EN: Is value valid?
     */
    valid = computed(() => this._status() === 'valid');
    /**
     * TR: Değer geçersiz mi?
     * EN: Is value invalid?
     */
    invalid = computed(() => this._status() === 'invalid');
    /**
     * TR: Son doğrulanan değer.
     * EN: Last validated value.
     */
    lastValidatedValue = this._lastValidatedValue.asReadonly();
    constructor(validatorFn, options) {
        this.validatorFn = validatorFn;
        this.options = {
            debounce: options?.debounce ?? 300,
            cache: options?.cache ?? true,
            cacheSize: options?.cacheSize ?? 50,
            minLength: options?.minLength ?? 0,
            validateEmpty: options?.validateEmpty ?? false,
        };
    }
    /**
     * TR: Değeri cache key'ine dönüştürür.
     * EN: Converts value to cache key.
     */
    getCacheKey(value) {
        if (typeof value === 'string')
            return value;
        if (typeof value === 'number')
            return String(value);
        return JSON.stringify(value);
    }
    /**
     * TR: Cache'den sonucu getirir.
     * EN: Gets result from cache.
     */
    getFromCache(value) {
        if (!this.options.cache)
            return undefined;
        const key = this.getCacheKey(value);
        const entry = this.cache.get(key);
        if (entry) {
            // TR: LRU: erişilen öğeyi sona taşı
            // EN: LRU: move accessed item to end
            this.cache.delete(key);
            this.cache.set(key, entry);
            return entry.result;
        }
        return undefined;
    }
    /**
     * TR: Sonucu cache'e ekler.
     * EN: Adds result to cache.
     */
    addToCache(value, result) {
        if (!this.options.cache)
            return;
        const key = this.getCacheKey(value);
        // TR: LRU: boyut aşıldıysa en eski öğeyi sil
        // EN: LRU: remove oldest item if size exceeded
        if (this.cache.size >= this.options.cacheSize) {
            const firstKey = this.cache.keys().next().value;
            if (firstKey)
                this.cache.delete(firstKey);
        }
        this.cache.set(key, {
            result,
            timestamp: Date.now(),
        });
    }
    /**
     * TR: Değerin validasyona uygun olup olmadığını kontrol eder.
     * EN: Checks if value is eligible for validation.
     */
    shouldValidate(value) {
        // TR: Boş değer kontrolü
        // EN: Empty value check
        if (value === null || value === undefined) {
            return this.options.validateEmpty;
        }
        if (typeof value === 'string') {
            if (value.trim() === '') {
                return this.options.validateEmpty;
            }
            // TR: Minimum uzunluk kontrolü
            // EN: Minimum length check
            if (value.length < this.options.minLength) {
                return false;
            }
        }
        return true;
    }
    /**
     * TR: Değeri asenkron olarak doğrular.
     * EN: Validates value asynchronously.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Hata mesajı veya null / EN: Error message or null
     */
    async validate(value) {
        // TR: Validasyona uygun değilse idle'a dön
        // EN: Return to idle if not eligible for validation
        if (!this.shouldValidate(value)) {
            this._status.set('idle');
            this._error.set(null);
            return null;
        }
        // TR: Cache kontrolü
        // EN: Cache check
        const cachedResult = this.getFromCache(value);
        if (cachedResult !== undefined) {
            this._status.set(cachedResult === null ? 'valid' : 'invalid');
            this._error.set(cachedResult);
            this._lastValidatedValue.set(value);
            return cachedResult;
        }
        // TR: Önceki isteği iptal et
        // EN: Cancel previous request
        if (this.abortController) {
            this.abortController.abort();
        }
        this.abortController = new AbortController();
        this._status.set('pending');
        try {
            const result = await this.validatorFn(value, this.abortController.signal);
            // TR: Sonucu cache'e ekle
            // EN: Add result to cache
            this.addToCache(value, result);
            this._status.set(result === null ? 'valid' : 'invalid');
            this._error.set(result);
            this._lastValidatedValue.set(value);
            return result;
        }
        catch (error) {
            // TR: İptal edilmişse sessizce geç
            // EN: Silently pass if aborted
            if (error instanceof Error && error.name === 'AbortError') {
                return null;
            }
            // TR: Diğer hatalarda invalid olarak işaretle
            // EN: Mark as invalid for other errors
            const errorMessage = error instanceof Error ? error.message : 'Doğrulama hatası';
            this._status.set('invalid');
            this._error.set(errorMessage);
            return errorMessage;
        }
    }
    /**
     * TR: Debounce ile değeri doğrular.
     * EN: Validates value with debounce.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Promise<hata mesajı veya null> / EN: Promise<error message or null>
     */
    validateDebounced(value) {
        return new Promise((resolve) => {
            // TR: Önceki timer'ı temizle
            // EN: Clear previous timer
            if (this.debounceTimer) {
                clearTimeout(this.debounceTimer);
            }
            // TR: Validasyona uygun değilse hemen çöz
            // EN: Resolve immediately if not eligible
            if (!this.shouldValidate(value)) {
                this._status.set('idle');
                this._error.set(null);
                resolve(null);
                return;
            }
            // TR: Pending durumuna geç
            // EN: Switch to pending state
            this._status.set('pending');
            this.debounceTimer = setTimeout(async () => {
                const result = await this.validate(value);
                resolve(result);
            }, this.options.debounce);
        });
    }
    /**
     * TR: Validasyonu sıfırlar.
     * EN: Resets validation.
     */
    reset() {
        // TR: Timer'ı temizle
        // EN: Clear timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        // TR: İsteği iptal et
        // EN: Abort request
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }
        this._status.set('idle');
        this._error.set(null);
        this._lastValidatedValue.set(null);
    }
    /**
     * TR: Cache'i temizler.
     * EN: Clears cache.
     */
    clearCache() {
        this.cache.clear();
    }
    /**
     * TR: Cache boyutunu döndürür.
     * EN: Returns cache size.
     */
    getCacheSize() {
        return this.cache.size;
    }
    /**
     * TR: Kaynakları temizler.
     * EN: Cleans up resources.
     */
    destroy() {
        this.reset();
        this.clearCache();
    }
}
// =============================================================================
// TR: Factory Functions
// EN: Factory Functions
// =============================================================================
/**
 * TR: Email benzersizlik validator'ü oluşturur.
 * EN: Creates email uniqueness validator.
 *
 * @example
 * ```typescript
 * const emailCheck = createEmailValidator(async (email) => {
 *   const res = await fetch(`/api/check-email?email=${email}`);
 *   return (await res.json()).exists;
 * });
 *
 * await emailCheck.validate('test@example.com');
 * ```
 */
function createEmailValidator(checkFn, options) {
    const errorMessage = options?.errorMessage ?? 'Bu email adresi zaten kullanılıyor';
    return new AsyncValidator(async (email, signal) => {
        const exists = await checkFn(email, signal);
        return exists ? errorMessage : null;
    }, { minLength: 5, ...options });
}
/**
 * TR: Username benzersizlik validator'ü oluşturur.
 * EN: Creates username uniqueness validator.
 *
 * @example
 * ```typescript
 * const usernameCheck = createUsernameValidator(async (username) => {
 *   const res = await fetch(`/api/check-username?username=${username}`);
 *   return (await res.json()).available;
 * });
 * ```
 */
function createUsernameValidator(checkFn, options) {
    const errorMessage = options?.errorMessage ?? 'Bu kullanıcı adı zaten alınmış';
    return new AsyncValidator(async (username, signal) => {
        const available = await checkFn(username, signal);
        return available ? null : errorMessage;
    }, { minLength: 3, ...options });
}
/**
 * TR: Genel benzersizlik validator'ü oluşturur.
 * EN: Creates general uniqueness validator.
 *
 * @example
 * ```typescript
 * const slugCheck = createUniquenessValidator(
 *   async (slug) => api.checkSlug(slug),
 *   'Bu URL zaten kullanılıyor'
 * );
 * ```
 */
function createUniquenessValidator(checkFn, errorMessage, options) {
    return new AsyncValidator(async (value, signal) => {
        const isUnique = await checkFn(value, signal);
        return isUnique ? null : errorMessage;
    }, options);
}
function createAsyncValidator(validatorFn, options) {
    return new AsyncValidator(validatorFn, options);
}

// =============================================================================
// TR: Default Messages
// EN: Default Messages
// =============================================================================
/**
 * TR: Türkçe varsayılan mesajlar.
 * EN: Turkish default messages.
 */
const TR_MESSAGES = {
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
const EN_MESSAGES = {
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
class I18nService {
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
function getI18n() {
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
function t(key, params) {
    return I18nService.getInstance().t(key, params);
}
/**
 * TR: Locale'i değiştirir.
 * EN: Changes locale.
 */
function setLocale(locale) {
    I18nService.getInstance().setLocale(locale);
}
/**
 * TR: Mevcut locale'i döndürür.
 * EN: Returns current locale.
 */
function getLocale() {
    return I18nService.getInstance().getLocale();
}
/**
 * TR: Custom mesajlar ekler.
 * EN: Adds custom messages.
 */
function addMessages(locale, messages) {
    I18nService.getInstance().addMessages(locale, messages);
}
/**
 * TR: Browser locale'ini algılar.
 * EN: Detects browser locale.
 */
function detectBrowserLocale() {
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
function useAutoLocale() {
    const locale = detectBrowserLocale();
    setLocale(locale);
    return locale;
}

/**
 * @fileoverview
 * TR: Zignal core modülünün barrel export dosyası.
 * Temel interface'ler, registry ve factory buradan dışa aktarılır.
 *
 * EN: Barrel export file for Zignal core module.
 * Base interfaces, registry, and factory are exported from here.
 */
// Interfaces

/**
 * @fileoverview
 * TR: Türkiye'ye özgü validasyon fonksiyonları ve Zod şemaları.
 * TCKN, VKN, IBAN, telefon numarası gibi Türkiye'ye özgü formatları doğrular.
 *
 * EN: Turkey-specific validation functions and Zod schemas.
 * Validates Turkey-specific formats like TCKN, VKN, IBAN, phone number.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
// =============================================================================
// TR: TCKN (T.C. Kimlik Numarası) Validasyonu
// EN: TCKN (Turkish ID Number) Validation
// =============================================================================
/**
 * TR: TCKN (T.C. Kimlik Numarası) algoritmasına göre doğrulama yapar.
 *
 * TCKN Kuralları:
 * - 11 haneli olmalıdır
 * - İlk hane 0 olamaz
 * - 10. hane = ((1,3,5,7,9. haneler toplamı * 7) - (2,4,6,8. haneler toplamı)) mod 10
 * - 11. hane = (1-10. haneler toplamı) mod 10
 *
 * EN: Validates according to TCKN (Turkish ID Number) algorithm.
 *
 * TCKN Rules:
 * - Must be 11 digits
 * - First digit cannot be 0
 * - 10th digit = ((sum of 1,3,5,7,9 digits * 7) - (sum of 2,4,6,8 digits)) mod 10
 * - 11th digit = (sum of 1-10 digits) mod 10
 *
 * @param tckn - TR: Doğrulanacak TCKN
 *               EN: TCKN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTCKN('10000000146'); // true
 * isValidTCKN('12345678901'); // false
 * isValidTCKN('00000000000'); // false (ilk hane 0 olamaz)
 * ```
 */
function isValidTCKN(tckn) {
    // TR: Sadece rakamlardan oluşmalı ve 11 hane olmalı
    // EN: Must contain only digits and be 11 digits
    if (!/^\d{11}$/.test(tckn)) {
        return false;
    }
    // TR: İlk hane 0 olamaz
    // EN: First digit cannot be 0
    if (tckn[0] === '0') {
        return false;
    }
    const digits = tckn.split('').map(Number);
    // TR: 10. hane kontrolü
    // EN: 10th digit check
    const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
    const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
    const digit10 = ((oddSum * 7) - evenSum) % 10;
    if (digit10 < 0) {
        // TR: Negatif mod sonucu için düzeltme
        // EN: Correction for negative mod result
        const correctedDigit10 = (digit10 + 10) % 10;
        if (correctedDigit10 !== digits[9]) {
            return false;
        }
    }
    else if (digit10 !== digits[9]) {
        return false;
    }
    // TR: 11. hane kontrolü
    // EN: 11th digit check
    const sumFirst10 = digits.slice(0, 10).reduce((a, b) => a + b, 0);
    const digit11 = sumFirst10 % 10;
    if (digit11 !== digits[10]) {
        return false;
    }
    return true;
}
/**
 * TR: TCKN için Zod şeması.
 *
 * EN: Zod schema for TCKN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   tckn: tcknSchema
 * });
 *
 * schema.parse({ tckn: '10000000146' }); // OK
 * schema.parse({ tckn: '12345678901' }); // Error
 * ```
 */
const tcknSchema = z
    .string()
    .length(11, 'TCKN 11 haneli olmalıdır')
    .regex(/^\d+$/, 'TCKN sadece rakam içermelidir')
    .refine(isValidTCKN, 'Geçersiz TCKN');
// =============================================================================
// TR: VKN (Vergi Kimlik Numarası) Validasyonu
// EN: VKN (Tax ID Number) Validation
// =============================================================================
/**
 * TR: VKN (Vergi Kimlik Numarası) algoritmasına göre doğrulama yapar.
 *
 * VKN Kuralları:
 * - 10 haneli olmalıdır
 * - Son hane kontrol rakamıdır
 * - Her hane için: (hane + (10-pozisyon)) mod 10
 * - Sonuçlar toplanır ve mod 10 alınarak kontrol rakamı bulunur
 *
 * EN: Validates according to VKN (Tax ID Number) algorithm.
 *
 * VKN Rules:
 * - Must be 10 digits
 * - Last digit is check digit
 * - For each digit: (digit + (10-position)) mod 10
 * - Results are summed and mod 10 gives check digit
 *
 * @param vkn - TR: Doğrulanacak VKN
 *              EN: VKN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidVKN('1234567890'); // Depends on algorithm
 * isValidVKN('123456789');  // false (10 hane değil)
 * ```
 */
function isValidVKN(vkn) {
    // TR: Sadece rakamlardan oluşmalı ve 10 hane olmalı
    // EN: Must contain only digits and be 10 digits
    if (!/^\d{10}$/.test(vkn)) {
        return false;
    }
    const digits = vkn.split('').map(Number);
    let sum = 0;
    // TR: İlk 9 hane için hesaplama
    // EN: Calculation for first 9 digits
    for (let i = 0; i < 9; i++) {
        let tmp = (digits[i] + (10 - (i + 1))) % 10;
        if (tmp === 9) {
            tmp = 9;
        }
        else {
            tmp = (tmp * Math.pow(2, 10 - (i + 1))) % 9;
        }
        sum += tmp;
    }
    // TR: Kontrol rakamı hesaplama
    // EN: Check digit calculation
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === digits[9];
}
/**
 * TR: VKN için Zod şeması.
 *
 * EN: Zod schema for VKN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   vkn: vknSchema
 * });
 * ```
 */
const vknSchema = z
    .string()
    .length(10, 'VKN 10 haneli olmalıdır')
    .regex(/^\d+$/, 'VKN sadece rakam içermelidir')
    .refine(isValidVKN, 'Geçersiz VKN');
// =============================================================================
// TR: IBAN Validasyonu
// EN: IBAN Validation
// =============================================================================
/**
 * TR: Türk IBAN formatını doğrular.
 *
 * Türk IBAN Formatı:
 * - TR + 2 kontrol hanesi + 5 hane banka kodu + 1 hane şube kodu rezerv + 16 hane hesap no
 * - Toplam 26 karakter
 * - Mod 97 algoritması ile doğrulanır
 *
 * EN: Validates Turkish IBAN format.
 *
 * Turkish IBAN Format:
 * - TR + 2 check digits + 5 digit bank code + 1 digit branch reserve + 16 digit account
 * - Total 26 characters
 * - Validated with Mod 97 algorithm
 *
 * @param iban - TR: Doğrulanacak IBAN
 *               EN: IBAN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishIBAN('TR330006100519786457841326'); // true or false based on checksum
 * isValidTurkishIBAN('DE89370400440532013000');     // false (Türk IBAN değil)
 * ```
 */
function isValidTurkishIBAN(iban) {
    // TR: Boşlukları temizle ve büyük harfe çevir
    // EN: Remove spaces and convert to uppercase
    const cleanIban = iban.replace(/\s/g, '').toUpperCase();
    // TR: Türk IBAN formatı kontrolü
    // EN: Turkish IBAN format check
    if (!/^TR\d{24}$/.test(cleanIban)) {
        return false;
    }
    // TR: IBAN'ı yeniden düzenle (ilk 4 karakteri sona al)
    // EN: Rearrange IBAN (move first 4 characters to end)
    const rearranged = cleanIban.slice(4) + cleanIban.slice(0, 4);
    // TR: Harfleri sayılara dönüştür (A=10, B=11, ..., Z=35)
    // EN: Convert letters to numbers (A=10, B=11, ..., Z=35)
    let numericIban = '';
    for (const char of rearranged) {
        if (/[A-Z]/.test(char)) {
            numericIban += (char.charCodeAt(0) - 55).toString();
        }
        else {
            numericIban += char;
        }
    }
    // TR: Mod 97 kontrolü
    // EN: Mod 97 check
    // TR: Büyük sayılar için parçalı hesaplama
    // EN: Chunked calculation for large numbers
    let remainder = 0;
    for (let i = 0; i < numericIban.length; i += 7) {
        const chunk = remainder.toString() + numericIban.slice(i, i + 7);
        remainder = parseInt(chunk, 10) % 97;
    }
    return remainder === 1;
}
/**
 * TR: Türk IBAN için Zod şeması.
 *
 * EN: Zod schema for Turkish IBAN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   iban: turkishIbanSchema
 * });
 * ```
 */
const turkishIbanSchema = z
    .string()
    .transform((val) => val.replace(/\s/g, '').toUpperCase())
    .refine((val) => /^TR\d{24}$/.test(val), 'Geçersiz Türk IBAN formatı')
    .refine(isValidTurkishIBAN, 'Geçersiz IBAN');
// =============================================================================
// TR: Telefon Numarası Validasyonu
// EN: Phone Number Validation
// =============================================================================
/**
 * TR: Türk telefon numarası formatını doğrular.
 *
 * Desteklenen formatlar:
 * - 5XXXXXXXXX (10 hane, başında 5)
 * - 05XXXXXXXXX (11 hane, başında 05)
 * - +905XXXXXXXXX (13 karakter, başında +90)
 * - 905XXXXXXXXX (12 hane, başında 90)
 *
 * EN: Validates Turkish phone number format.
 *
 * Supported formats:
 * - 5XXXXXXXXX (10 digits, starting with 5)
 * - 05XXXXXXXXX (11 digits, starting with 05)
 * - +905XXXXXXXXX (13 characters, starting with +90)
 * - 905XXXXXXXXX (12 digits, starting with 90)
 *
 * @param phone - TR: Doğrulanacak telefon numarası
 *                EN: Phone number to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPhone('5321234567');    // true
 * isValidTurkishPhone('05321234567');   // true
 * isValidTurkishPhone('+905321234567'); // true
 * isValidTurkishPhone('1234567890');    // false
 * ```
 */
function isValidTurkishPhone(phone) {
    // TR: Boşluk, tire ve parantezleri temizle
    // EN: Remove spaces, dashes and parentheses
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    // TR: Farklı formatları kontrol et
    // EN: Check different formats
    const patterns = [
        /^5\d{9}$/, // 5XXXXXXXXX
        /^05\d{9}$/, // 05XXXXXXXXX
        /^\+905\d{9}$/, // +905XXXXXXXXX
        /^905\d{9}$/, // 905XXXXXXXXX
    ];
    return patterns.some((pattern) => pattern.test(cleanPhone));
}
/**
 * TR: Türk telefon numarasını normalize eder.
 * Tüm formatları 5XXXXXXXXX formatına dönüştürür.
 *
 * EN: Normalizes Turkish phone number.
 * Converts all formats to 5XXXXXXXXX format.
 *
 * @param phone - TR: Normalize edilecek telefon numarası
 *                EN: Phone number to normalize
 * @returns TR: Normalize edilmiş numara veya null
 *          EN: Normalized number or null
 *
 * @example
 * ```typescript
 * normalizeTurkishPhone('+905321234567'); // '5321234567'
 * normalizeTurkishPhone('05321234567');   // '5321234567'
 * normalizeTurkishPhone('invalid');       // null
 * ```
 */
function normalizeTurkishPhone(phone) {
    if (!isValidTurkishPhone(phone)) {
        return null;
    }
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    if (cleanPhone.startsWith('+90')) {
        return cleanPhone.slice(3);
    }
    if (cleanPhone.startsWith('90')) {
        return cleanPhone.slice(2);
    }
    if (cleanPhone.startsWith('0')) {
        return cleanPhone.slice(1);
    }
    return cleanPhone;
}
/**
 * TR: Türk telefon numarası için Zod şeması.
 *
 * EN: Zod schema for Turkish phone number.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   phone: turkishPhoneSchema
 * });
 * ```
 */
const turkishPhoneSchema = z
    .string()
    .refine(isValidTurkishPhone, 'Geçersiz telefon numarası');
/**
 * TR: Normalize edilmiş Türk telefon numarası için Zod şeması.
 * Girilen numarayı 5XXXXXXXXX formatına dönüştürür.
 *
 * EN: Zod schema for normalized Turkish phone number.
 * Transforms input to 5XXXXXXXXX format.
 */
const normalizedTurkishPhoneSchema = z
    .string()
    .refine(isValidTurkishPhone, 'Geçersiz telefon numarası')
    .transform((val) => normalizeTurkishPhone(val));
// =============================================================================
// TR: Plaka (Araç Tescil) Validasyonu
// EN: License Plate (Vehicle Registration) Validation
// =============================================================================
/**
 * TR: Türk araç plakası formatını doğrular.
 *
 * Plaka formatı:
 * - İl kodu (01-81) + harf grubu (1-3 harf) + sayı grubu (2-4 rakam)
 * - Örnek: 34ABC1234, 06A1234, 35AB123
 *
 * EN: Validates Turkish vehicle license plate format.
 *
 * Plate format:
 * - Province code (01-81) + letter group (1-3 letters) + number group (2-4 digits)
 * - Example: 34ABC1234, 06A1234, 35AB123
 *
 * @param plate - TR: Doğrulanacak plaka
 *                EN: Plate to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPlate('34ABC1234'); // true
 * isValidTurkishPlate('06A1234');   // true
 * isValidTurkishPlate('99AB123');   // false (geçersiz il kodu)
 * ```
 */
function isValidTurkishPlate(plate) {
    // TR: Boşlukları temizle ve büyük harfe çevir
    // EN: Remove spaces and convert to uppercase
    const cleanPlate = plate.replace(/\s/g, '').toUpperCase();
    // TR: Plaka formatı regex'i
    // EN: Plate format regex
    const plateRegex = /^(0[1-9]|[1-7][0-9]|8[01])([A-Z]{1,3})(\d{2,4})$/;
    if (!plateRegex.test(cleanPlate)) {
        return false;
    }
    const match = cleanPlate.match(plateRegex);
    if (!match) {
        return false;
    }
    const letters = match[2];
    const numbers = match[3];
    // TR: Harf ve sayı kombinasyonu kuralları
    // EN: Letter and number combination rules
    // 1 harf → 4 rakam, 2 harf → 2-4 rakam, 3 harf → 2-3 rakam
    if (letters.length === 1 && numbers.length !== 4) {
        return false;
    }
    if (letters.length === 3 && numbers.length > 3) {
        return false;
    }
    return true;
}
/**
 * TR: Türk plakası için Zod şeması.
 *
 * EN: Zod schema for Turkish license plate.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   plate: turkishPlateSchema
 * });
 * ```
 */
const turkishPlateSchema = z
    .string()
    .transform((val) => val.replace(/\s/g, '').toUpperCase())
    .refine(isValidTurkishPlate, 'Geçersiz plaka formatı');
// =============================================================================
// TR: Posta Kodu Validasyonu
// EN: Postal Code Validation
// =============================================================================
/**
 * TR: Türk posta kodu formatını doğrular.
 *
 * Posta kodu formatı:
 * - 5 haneli sayı
 * - İlk 2 hane il kodunu temsil eder (01-81)
 *
 * EN: Validates Turkish postal code format.
 *
 * Postal code format:
 * - 5 digit number
 * - First 2 digits represent province code (01-81)
 *
 * @param postalCode - TR: Doğrulanacak posta kodu
 *                     EN: Postal code to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPostalCode('34000'); // true (İstanbul)
 * isValidTurkishPostalCode('06100'); // true (Ankara)
 * isValidTurkishPostalCode('99000'); // false (geçersiz il kodu)
 * ```
 */
function isValidTurkishPostalCode(postalCode) {
    // TR: 5 haneli sayı kontrolü
    // EN: 5 digit number check
    if (!/^\d{5}$/.test(postalCode)) {
        return false;
    }
    // TR: İl kodu kontrolü (01-81)
    // EN: Province code check (01-81)
    const provinceCode = parseInt(postalCode.slice(0, 2), 10);
    return provinceCode >= 1 && provinceCode <= 81;
}
/**
 * TR: Türk posta kodu için Zod şeması.
 *
 * EN: Zod schema for Turkish postal code.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   postalCode: turkishPostalCodeSchema
 * });
 * ```
 */
const turkishPostalCodeSchema = z
    .string()
    .length(5, 'Posta kodu 5 haneli olmalıdır')
    .regex(/^\d+$/, 'Posta kodu sadece rakam içermelidir')
    .refine(isValidTurkishPostalCode, 'Geçersiz posta kodu');
// =============================================================================
// TR: Tüm TR validatorları export
// EN: Export all TR validators
// =============================================================================
/**
 * TR: Tüm Türkiye'ye özgü validatorların toplu exportu.
 *
 * EN: Bulk export of all Turkey-specific validators.
 */
const TRValidators = {
    // TCKN
    isValidTCKN,
    tcknSchema,
    // VKN
    isValidVKN,
    vknSchema,
    // IBAN
    isValidTurkishIBAN,
    turkishIbanSchema,
    // Phone
    isValidTurkishPhone,
    normalizeTurkishPhone,
    turkishPhoneSchema,
    normalizedTurkishPhoneSchema,
    // Plate
    isValidTurkishPlate,
    turkishPlateSchema,
    // Postal Code
    isValidTurkishPostalCode,
    turkishPostalCodeSchema,
};

/**
 * @fileoverview
 * TR: Zignal validatorlarının barrel export dosyası.
 * Tüm validator fonksiyonları ve Zod şemaları buradan dışa aktarılır.
 *
 * EN: Barrel export file for Zignal validators.
 * All validator functions and Zod schemas are exported from here.
 */

/**
 * TR: Herhangi bir input elementine Zignal field bağlayan directive.
 * Signal-first yaklaşım ile Angular Forms entegrasyonu.
 */
class ZgFieldDirective {
    el = inject(ElementRef);
    renderer = inject(Renderer2);
    destroyRef = inject(DestroyRef);
    /**
     * TR: Bağlanacak Zignal field.
     */
    field = input.required({ alias: 'zgField' });
    /**
     * TR: Field state'i. Opsiyonel - verilmezse otomatik oluşturulur.
     */
    fieldState = input();
    onChange = () => { };
    onTouched = () => { };
    internalState;
    effectRef;
    /**
     * TR: Aktif field state'ini döner.
     */
    get state() {
        return this.fieldState() ?? this.internalState;
    }
    ngOnInit() {
        // State yoksa oluştur
        if (!this.fieldState()) {
            this.internalState = this.field().createValue();
        }
        this.applyFieldAttributes();
        this.setupValueSync();
    }
    ngOnDestroy() {
        // this.effectRef?.destroy();
        this.destroyRef.onDestroy(() => this.effectRef?.destroy());
    }
    // ControlValueAccessor
    writeValue(value) {
        if (this.state) {
            this.state.value.set(value);
        }
        this.updateElementValue(value);
    }
    registerOnChange(fn) {
        this.onChange = fn;
    }
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    setDisabledState(isDisabled) {
        this.renderer.setProperty(this.el.nativeElement, 'disabled', isDisabled);
    }
    // Validator
    validate(control) {
        const f = this.field();
        if (!f)
            return null;
        const result = f.schema().safeParse(control.value);
        if (result.success)
            return null;
        const errors = {};
        for (const error of result.error.errors) {
            errors[error.code || 'zodError'] = {
                message: error.message,
                path: error.path,
            };
        }
        return errors;
    }
    applyFieldAttributes() {
        const el = this.el.nativeElement;
        const config = this.field().config;
        if (config.placeholder) {
            this.renderer.setAttribute(el, 'placeholder', config.placeholder);
        }
        if (config.required) {
            this.renderer.setAttribute(el, 'required', '');
        }
        if (config.disabled) {
            this.renderer.setProperty(el, 'disabled', true);
        }
        if (config.readonly) {
            this.renderer.setAttribute(el, 'readonly', '');
        }
        this.renderer.setAttribute(el, 'aria-label', this.field().label);
    }
    setupValueSync() {
        const el = this.el.nativeElement;
        // Input event
        this.renderer.listen(el, 'input', (event) => {
            const value = this.parseInputValue(event.target);
            this.state.value.set(value);
            this.onChange(value);
        });
        // Blur event
        this.renderer.listen(el, 'blur', () => {
            this.state.touched.set(true);
            this.onTouched();
        });
        // State → Element sync (effect)
        this.effectRef = effect(() => {
            const value = this.state.value();
            this.updateElementValue(value);
        });
    }
    parseInputValue(target) {
        switch (target.type) {
            case 'number':
            case 'range':
                return target.valueAsNumber;
            case 'checkbox':
                return target.checked;
            case 'date':
            case 'datetime-local':
                return target.valueAsDate;
            default:
                return target.value;
        }
    }
    updateElementValue(value) {
        const el = this.el.nativeElement;
        const type = el.type;
        if (type === 'checkbox') {
            this.renderer.setProperty(el, 'checked', !!value);
        }
        else if (type === 'date' && value instanceof Date) {
            this.renderer.setProperty(el, 'value', value.toISOString().split('T')[0]);
        }
        else {
            this.renderer.setProperty(el, 'value', value ?? '');
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFieldDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "17.3.12", type: ZgFieldDirective, isStandalone: true, selector: "[zgField]", inputs: { field: { classPropertyName: "field", publicName: "zgField", isSignal: true, isRequired: true, transformFunction: null }, fieldState: { classPropertyName: "fieldState", publicName: "fieldState", isSignal: true, isRequired: false, transformFunction: null } }, providers: [
            {
                provide: NG_VALUE_ACCESSOR,
                useExisting: ZgFieldDirective,
                multi: true,
            },
            {
                provide: NG_VALIDATORS,
                useExisting: ZgFieldDirective,
                multi: true,
            },
        ], ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFieldDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[zgField]',
                    standalone: true,
                    providers: [
                        {
                            provide: NG_VALUE_ACCESSOR,
                            useExisting: ZgFieldDirective,
                            multi: true,
                        },
                        {
                            provide: NG_VALIDATORS,
                            useExisting: ZgFieldDirective,
                            multi: true,
                        },
                    ],
                }]
        }] });

/**
 * TR: Zod schema'yı Angular validator fonksiyonuna dönüştürür.
 */
function zodValidator(field) {
    return (control) => {
        const result = field.schema().safeParse(control.value);
        if (result.success) {
            return null;
        }
        const errors = {};
        // TR: Zod'da hata dizisi 'issues' property'sinde bulunur
        // EN: In Zod, error array is in 'issues' property
        const zodIssues = result.error?.issues ?? [];
        for (const issue of zodIssues) {
            errors[issue.code || 'zodError'] = {
                message: issue.message,
                path: issue.path,
            };
        }
        return Object.keys(errors).length > 0 ? errors : null;
    };
}
/**
 * TR: FormSchema'dan Angular FormGroup oluşturur.
 */
function createFormGroup(schema, initialValues) {
    const controls = {};
    for (const field of schema.getFields()) {
        const initialValue = initialValues?.[field.name] ?? null;
        controls[field.name] = new FormControl(initialValue, {
            validators: [zodValidator(field)],
            updateOn: 'change',
        });
    }
    return new FormGroup(controls);
}
/**
 * TR: FormSchema ile çalışan ve senkronizasyon sağlayan directive.
 *
 * @example
 * ```html
 * <!-- Zignal-first (önerilen) -->
 * <form [zgForm]="schema" [formState]="formState" (zgSubmit)="onSubmit($event)">
 *
 * <!-- Angular Forms ile birlikte -->
 * <form [zgForm]="schema" [formGroup]="myFormGroup" syncMode="bidirectional">
 * ```
 */
class ZgFormDirective {
    destroyRef = inject(DestroyRef);
    /**
     * TR: Bağlanacak FormSchema.
     */
    schema;
    /**
     * TR: Zignal FormState (dışarıdan verilebilir veya otomatik oluşturulur).
     */
    formState;
    /**
     * TR: Angular FormGroup (opsiyonel - Angular Forms entegrasyonu için).
     */
    formGroup;
    /**
     * TR: Başlangıç değerleri.
     */
    initialValues;
    /**
     * TR: Senkronizasyon modu.
     * - 'zignal': Zignal → Angular (tek yön)
     * - 'angular': Angular → Zignal (tek yön)
     * - 'bidirectional': İki yönlü
     */
    syncMode = 'zignal';
    /**
     * TR: FormState hazır olduğunda emit edilir.
     */
    stateReady = new EventEmitter();
    /**
     * TR: FormGroup hazır olduğunda emit edilir.
     */
    formReady = new EventEmitter();
    /**
     * TR: Form submit edildiğinde emit edilir (valid ise).
     */
    zgSubmit = new EventEmitter();
    syncEffectCleanup;
    ngOnInit() {
        this.initializeStates();
        this.setupSync();
    }
    ngOnDestroy() {
        this.syncEffectCleanup?.();
    }
    initializeStates() {
        // Zignal FormState yoksa oluştur
        if (!this.formState) {
            this.formState = this.schema.createForm(this.initialValues);
        }
        this.stateReady.emit(this.formState);
        // Angular FormGroup yoksa ve gerekiyorsa oluştur
        if (!this.formGroup && this.syncMode !== 'zignal') {
            this.formGroup = createFormGroup(this.schema, this.initialValues);
        }
        if (this.formGroup) {
            this.formReady.emit(this.formGroup);
        }
    }
    setupSync() {
        if (!this.formGroup || this.syncMode === 'zignal') {
            return; // Sync gerekmiyor
        }
        // Zignal → Angular sync
        // @ts-ignore
        if (this.syncMode === 'zignal' || this.syncMode === 'bidirectional') {
            const effectRef = effect(() => {
                if (!this.formState || !this.formGroup)
                    return;
                const values = this.formState.values();
                Object.entries(values).forEach(([key, value]) => {
                    const control = this.formGroup.get(key);
                    if (control && control.value !== value) {
                        control.setValue(value, { emitEvent: false });
                    }
                });
            });
            this.destroyRef.onDestroy(() => effectRef.destroy());
        }
        // Angular → Zignal sync
        if (this.syncMode === 'angular' || this.syncMode === 'bidirectional') {
            const subscription = this.formGroup.valueChanges.subscribe(values => {
                if (!this.formState)
                    return;
                Object.entries(values).forEach(([key, value]) => {
                    const fieldValue = this.formState.fields[key];
                    if (fieldValue && fieldValue.value() !== value) {
                        fieldValue.value.set(value);
                    }
                });
            });
            this.destroyRef.onDestroy(() => subscription.unsubscribe());
        }
    }
    /**
     * TR: Form'u submit eder.
     */
    async submit() {
        if (!this.formState)
            return;
        const isValid = await this.formState.validateAll();
        if (isValid) {
            try {
                const values = this.formState.getValues();
                this.zgSubmit.emit(values);
            }
            catch (error) {
                console.error('Form validation failed:', error);
            }
        }
    }
    /**
     * TR: Tüm alanları touched olarak işaretler.
     */
    touchAll() {
        this.formState?.touchAll();
        if (this.formGroup) {
            Object.values(this.formGroup.controls).forEach(control => {
                control.markAsTouched();
            });
        }
    }
    /**
     * TR: Form'u sıfırlar.
     */
    reset(values) {
        this.formState?.reset(values);
        this.formGroup?.reset(values ?? this.initialValues);
    }
    /**
     * TR: Form'un valid olup olmadığını döner.
     */
    get isValid() {
        return this.formState?.valid() ?? false;
    }
    /**
     * TR: Form değerlerini döner.
     */
    get values() {
        try {
            return this.formState?.getValues() ?? null;
        }
        catch {
            return null;
        }
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "14.0.0", version: "17.3.12", type: ZgFormDirective, isStandalone: true, selector: "[zgForm]", inputs: { schema: ["zgForm", "schema"], formState: "formState", formGroup: "formGroup", initialValues: "initialValues", syncMode: "syncMode" }, outputs: { stateReady: "stateReady", formReady: "formReady", zgSubmit: "zgSubmit" }, exportAs: ["zgForm"], ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormDirective, decorators: [{
            type: Directive,
            args: [{
                    selector: '[zgForm]',
                    standalone: true,
                    exportAs: 'zgForm',
                }]
        }], propDecorators: { schema: [{
                type: Input,
                args: [{ required: true, alias: 'zgForm' }]
            }], formState: [{
                type: Input
            }], formGroup: [{
                type: Input
            }], initialValues: [{
                type: Input
            }], syncMode: [{
                type: Input
            }], stateReady: [{
                type: Output
            }], formReady: [{
                type: Output
            }], zgSubmit: [{
                type: Output
            }] } });

/**
 * TR: Field hatalarını gösteren bileşen.
 * Hem Angular Forms hem de Zignal FieldValue ile çalışır.
 */
class ZgErrorsComponent {
    /**
     * TR: Zignal FieldValue state (Öncelikli)
     */
    state = input();
    /**
     * TR: Angular Form control (Alternatif)
     */
    control = input();
    /**
     * TR: Hata gösterilsin mi?
     */
    shouldShow = computed(() => {
        // Zignal state varsa
        const state = this.state();
        if (state) {
            return state.touched() && !state.valid();
        }
        // Angular control varsa
        const control = this.control();
        if (control) {
            return control.touched && control.invalid;
        }
        return false;
    });
    /**
     * TR: Hata metni
     */
    errorText = computed(() => {
        // Zignal state'den al (öncelikli)
        const state = this.state();
        if (state) {
            return state.error();
        }
        // Angular control'den al
        const control = this.control();
        if (control?.errors) {
            return this.extractAngularError(control.errors);
        }
        return null;
    });
    extractAngularError(errors) {
        const firstError = Object.values(errors)[0];
        if (typeof firstError === 'object' && firstError && 'message' in firstError) {
            return firstError.message;
        }
        // Standart Angular hata mesajları
        if (errors['required'])
            return 'Bu alan zorunludur';
        if (errors['email'])
            return 'Geçerli bir e-posta adresi giriniz';
        if (errors['minlength']) {
            const { requiredLength } = errors['minlength'];
            return `En az ${requiredLength} karakter olmalıdır`;
        }
        if (errors['maxlength']) {
            const { requiredLength } = errors['maxlength'];
            return `En fazla ${requiredLength} karakter olmalıdır`;
        }
        if (errors['min']) {
            const { min } = errors['min'];
            return `En az ${min} olmalıdır`;
        }
        if (errors['max']) {
            const { max } = errors['max'];
            return `En fazla ${max} olmalıdır`;
        }
        return 'Geçersiz değer';
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgErrorsComponent, isStandalone: true, selector: "zg-errors", inputs: { state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: false, transformFunction: null }, control: { classPropertyName: "control", publicName: "control", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `
        @if (shouldShow() && errorText()) {
            <div class="zg-error" role="alert">
                {{ errorText() }}
            </div>
        }
    `, isInline: true, styles: [".zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}\n"], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgErrorsComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-errors', standalone: true, imports: [], template: `
        @if (shouldShow() && errorText()) {
            <div class="zg-error" role="alert">
                {{ errorText() }}
            </div>
        }
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [".zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}\n"] }]
        }] });

/**
 * @fileoverview
 * TR: Zignal Angular Forms entegrasyonu barrel export dosyası.
 * Directive'ler, component'ler ve yardımcı fonksiyonlar buradan dışa aktarılır.
 *
 * EN: Barrel export file for Zignal Angular Forms integration.
 * Directives, components, and helper functions are exported from here.
 */
// Directives

/**
 * @fileoverview
 * TR: Field tipine göre otomatik UI render eden bileşen.
 * EN: Component that automatically renders UI based on field type.
 */
class ZgAutoFieldComponent {
    field = input.required();
    showLabel = input(true);
    showHint = input(true);
    showErrors = input(true);
    value = signal(null);
    isDisabled = signal(false);
    isTouched = signal(false);
    showPassword = signal(false);
    textareaCharCount = computed(() => {
        const val = this.value();
        if (typeof val === 'string') {
            return val.length;
        }
        return 0;
    });
    fieldType = computed(() => {
        const f = this.field();
        if (f instanceof PasswordField)
            return 'password';
        if (f instanceof EmailField)
            return 'email';
        if (f instanceof UrlField)
            return 'url';
        if (f instanceof PhoneField)
            return 'phone';
        if (f instanceof ColorField)
            return 'color';
        if (f instanceof DateField)
            return 'date';
        if (f instanceof FileField)
            return 'file';
        if (f instanceof MultiselectField)
            return 'multiselect';
        if (f instanceof StringField)
            return 'string';
        if (f instanceof NumberField)
            return 'number';
        if (f instanceof BooleanField)
            return 'boolean';
        if (f instanceof SelectField)
            return 'select';
        if (f instanceof TextareaField)
            return 'textarea';
        return 'unknown';
    });
    stringInputType = computed(() => {
        const config = this.field().config;
        if (config.email)
            return 'email';
        if (config.url)
            return 'url';
        return 'text';
    });
    numberConfig = computed(() => this.field() instanceof NumberField ? this.field().config : null);
    passwordConfig = computed(() => {
        const f = this.field();
        return f instanceof PasswordField ? f.config : null;
    });
    phoneConfig = computed(() => {
        const f = this.field();
        return f instanceof PhoneField ? f.config : null;
    });
    colorConfig = computed(() => {
        const f = this.field();
        return f instanceof ColorField ? f.config : null;
    });
    selectConfig = computed(() => {
        const f = this.field();
        if (f instanceof SelectField) {
            return f.config;
        }
        return null;
    });
    selectOptions = computed(() => {
        const f = this.field();
        if (f instanceof SelectField) {
            return f.config.options ?? [];
        }
        return [];
    });
    textareaConfig = computed(() => this.field() instanceof TextareaField ? this.field().config : null);
    multiselectConfig = computed(() => {
        const f = this.field();
        return f instanceof MultiselectField ? f.config : null;
    });
    fileConfig = computed(() => {
        const f = this.field();
        return f instanceof FileField ? f.config : null;
    });
    dateConfig = computed(() => {
        const f = this.field();
        return f instanceof DateField ? f.config : null;
    });
    passwordStrength = computed(() => {
        const f = this.field();
        if (f instanceof PasswordField) {
            return f.getStrengthPercentage(this.value());
        }
        return 0;
    });
    passwordStrengthText = computed(() => {
        const strength = this.passwordStrength();
        if (strength <= 25)
            return 'Zayıf';
        if (strength <= 50)
            return 'Orta';
        if (strength <= 75)
            return 'İyi';
        return 'Güçlü';
    });
    phonePlaceholder = computed(() => {
        const f = this.field();
        if (f instanceof PhoneField) {
            return f.getExample();
        }
        return '';
    });
    // Date helpers
    dateValue = computed(() => {
        const val = this.value();
        if (val instanceof Date) {
            return val.toISOString().split('T')[0];
        }
        return '';
    });
    dateMin = computed(() => {
        const config = this.dateConfig();
        if (config?.minToday) {
            return new Date().toISOString().split('T')[0];
        }
        if (config?.min) {
            return config.min.toISOString().split('T')[0];
        }
        return null;
    });
    dateMax = computed(() => {
        const config = this.dateConfig();
        if (config?.maxToday) {
            return new Date().toISOString().split('T')[0];
        }
        if (config?.max) {
            return config.max.toISOString().split('T')[0];
        }
        return null;
    });
    // Multiselect helpers
    multiselectValue = computed(() => {
        const val = this.value();
        return Array.isArray(val) ? val : [];
    });
    availableMultiselectOptions = computed(() => {
        const config = this.multiselectConfig();
        if (!config)
            return [];
        const selected = this.multiselectValue();
        return config.options.filter(opt => !selected.includes(opt.value) && !opt.disabled);
    });
    isMaxSelected = computed(() => {
        const config = this.multiselectConfig();
        if (!config?.maxSelections)
            return false;
        return this.multiselectValue().length >= config.maxSelections;
    });
    multiselectPlaceholder = computed(() => {
        if (this.isMaxSelected())
            return 'Maksimum seçim sayısına ulaşıldı';
        return 'Seçim ekle...';
    });
    // File helpers
    fileAccept = computed(() => {
        const f = this.field();
        if (f instanceof FileField) {
            return f.getAcceptAttribute();
        }
        return '';
    });
    fileValue = computed(() => {
        return this.value();
    });
    isFileArray = computed(() => {
        return Array.isArray(this.fileValue());
    });
    fileValueArray = computed(() => {
        const val = this.fileValue();
        return Array.isArray(val) ? val : [];
    });
    fileValueSingle = computed(() => {
        const val = this.fileValue();
        return Array.isArray(val) ? null : val;
    });
    validationResult = computed(() => this.field().schema().safeParse(this.value()));
    hasError = computed(() => this.isTouched() && !this.validationResult().success);
    errorMessage = computed(() => {
        if (!this.hasError())
            return null;
        const result = this.validationResult();
        return result.success
            ? null
            : result.error?.issues?.[0]?.message ?? 'Geçersiz değer';
    });
    onChange = () => { };
    onTouched = () => { };
    writeValue(val) {
        this.value.set(val);
    }
    registerOnChange(fn) {
        this.onChange = fn;
    }
    registerOnTouched(fn) {
        this.onTouched = fn;
    }
    setDisabledState(disabled) {
        this.isDisabled.set(disabled);
    }
    validate(control) {
        const result = this.field().schema().safeParse(control.value);
        if (result.success)
            return null;
        const errors = {};
        const zodIssues = result.error?.issues ?? [];
        for (const issue of zodIssues) {
            errors[issue.code || 'zodError'] = {
                message: issue.message,
                path: issue.path,
            };
        }
        return Object.keys(errors).length > 0 ? errors : null;
    }
    togglePassword() {
        this.showPassword.update(v => !v);
    }
    onInput(event) {
        const value = event.target.value;
        this.value.set(value);
        this.onChange(value);
    }
    onNumberInput(event) {
        const num = event.target.valueAsNumber;
        const value = (isNaN(num) ? null : num);
        this.value.set(value);
        this.onChange(value);
    }
    onCheckboxChange(event) {
        const value = event.target.checked;
        this.value.set(value);
        this.onChange(value);
    }
    onSelectChange(event) {
        const rawValue = event.target.value;
        // Handle empty string for clearable selects
        const value = rawValue === '' ? null : rawValue;
        this.value.set(value);
        this.onChange(value);
    }
    onDateInput(event) {
        const dateStr = event.target.value;
        if (!dateStr) {
            this.value.set(null);
            this.onChange(null);
            return;
        }
        const date = new Date(dateStr);
        this.value.set(date);
        this.onChange(date);
    }
    onColorInput(event) {
        const value = event.target.value;
        this.value.set(value);
        this.onChange(value);
    }
    onColorPresetClick(preset) {
        const value = preset;
        this.value.set(value);
        this.onChange(value);
    }
    // Multiselect methods
    getOptionLabel(value) {
        const config = this.multiselectConfig();
        if (!config)
            return String(value);
        const option = config.options.find(opt => opt.value === value);
        return option?.label ?? String(value);
    }
    onMultiselectAdd(event) {
        const select = event.target;
        const newValue = select.value;
        if (!newValue)
            return;
        const current = this.multiselectValue();
        // Type coercion based on existing values or config
        const config = this.multiselectConfig();
        const option = config?.options.find(opt => String(opt.value) === newValue);
        const typedValue = option?.value ?? newValue;
        if (!current.includes(typedValue)) {
            const updated = [...current, typedValue];
            this.value.set(updated);
            this.onChange(updated);
        }
        select.value = ''; // Reset select
    }
    removeMultiselectValue(valueToRemove) {
        const current = this.multiselectValue();
        const updated = current.filter(v => v !== valueToRemove);
        this.value.set(updated);
        this.onChange(updated);
    }
    selectAllMultiselect() {
        const config = this.multiselectConfig();
        if (!config)
            return;
        const allValues = config.options
            .filter(opt => !opt.disabled)
            .map(opt => opt.value);
        // Respect max if set
        const max = config.maxSelections;
        const limited = max ? allValues.slice(0, max) : allValues;
        this.value.set(limited);
        this.onChange(limited);
    }
    // File methods
    async onFileChange(event) {
        const input = event.target;
        const files = input.files;
        if (!files || files.length === 0)
            return;
        const f = this.field();
        if (!(f instanceof FileField))
            return;
        const config = this.fileConfig();
        const fileInfos = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const preview = await this.createFilePreview(file);
            fileInfos.push(f.createFileInfo(file, preview ?? undefined));
        }
        if (config?.multiple) {
            const current = this.fileValueArray();
            const updated = [...current, ...fileInfos];
            this.value.set(updated);
            this.onChange(updated);
        }
        else {
            const value = fileInfos[0];
            this.value.set(value);
            this.onChange(value);
        }
        // Reset input
        input.value = '';
    }
    createFilePreview(file) {
        return new Promise((resolve) => {
            if (!file.type.startsWith('image/')) {
                resolve(null);
                return;
            }
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }
    removeFile(fileToRemove) {
        const current = this.fileValueArray();
        const updated = current.filter(f => f.name !== fileToRemove.name);
        this.value.set(updated);
        this.onChange(updated);
    }
    clearFile() {
        this.value.set(null);
        this.onChange(null);
    }
    isImageFile(file) {
        return file.type.startsWith('image/');
    }
    getFileIcon(file) {
        const f = this.field();
        if (f instanceof FileField) {
            const iconName = f.getFileIcon(file);
            const icons = {
                image: '🖼️',
                video: '🎬',
                audio: '🎵',
                pdf: '📄',
                document: '📝',
                spreadsheet: '📊',
                archive: '📦',
                file: '📁'
            };
            return icons[iconName] ?? '📁';
        }
        return '📁';
    }
    formatFileSize(bytes) {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    onBlur() {
        this.isTouched.set(true);
        this.onTouched();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgAutoFieldComponent, isStandalone: true, selector: "zg-auto-field", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, showLabel: { classPropertyName: "showLabel", publicName: "showLabel", isSignal: true, isRequired: false, transformFunction: null }, showHint: { classPropertyName: "showHint", publicName: "showHint", isSignal: true, isRequired: false, transformFunction: null }, showErrors: { classPropertyName: "showErrors", publicName: "showErrors", isSignal: true, isRequired: false, transformFunction: null } }, providers: [
            { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
            { provide: NG_VALIDATORS, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
        ], ngImport: i0, template: `
        @if (showLabel() && field() && fieldType() !== 'boolean') {
            <label [for]="field().name" class="zg-label">
                {{ field().label }}
                @if (field().config.required) {
                    <span class="zg-required">*</span>
                }
            </label>
        }

        @switch (fieldType()) {
            @case ('string') {
                <input
                    [id]="field().name"
                    [type]="stringInputType()"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('password') {
                <div class="zg-password-wrapper">
                    <input
                        [id]="field().name"
                        [type]="showPassword() ? 'text' : 'password'"
                        [value]="value() ?? ''"
                        [placeholder]="field().config.placeholder ?? ''"
                        [disabled]="isDisabled()"
                        [readonly]="field().config.readonly ?? false"
                        [required]="field().config.required ?? false"
                        [attr.minlength]="passwordConfig()?.minLength"
                        [attr.maxlength]="passwordConfig()?.maxLength"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input"
                        [class.zg-input--error]="hasError()"
                        autocomplete="new-password"
                    />
                    <button 
                        type="button" 
                        class="zg-password-toggle"
                        (click)="togglePassword()"
                        [disabled]="isDisabled()">
                        {{ showPassword() ? '🙈' : '👁️' }}
                    </button>
                </div>
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
                        <span class="zg-strength-text">{{ passwordStrengthText() }}</span>
                    </div>
                }
            }

            @case ('email') {
                <input
                    [id]="field().name"
                    type="email"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'ornek@email.com'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="email"
                />
            }

            @case ('url') {
                <input
                    [id]="field().name"
                    type="url"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'https://'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="url"
                />
            }

            @case ('phone') {
                <input
                    [id]="field().name"
                    type="tel"
                    [value]="value() ?? ''"
                    [placeholder]="phoneConfig()?.placeholder ?? phonePlaceholder()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="tel"
                />
            }

            @case ('color') {
                <div class="zg-color-field">
                    <input
                        [id]="field().name"
                        type="color"
                        [value]="value() ?? '#000000'"
                        [disabled]="isDisabled()"
                        (input)="onColorInput($event)"
                        (blur)="onBlur()"
                        class="zg-color-input"
                    />
                    <input
                        type="text"
                        [value]="value() ?? ''"
                        [placeholder]="'#RRGGBB'"
                        [disabled]="isDisabled()"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input zg-color-text"
                        [class.zg-input--error]="hasError()"
                    />
                    @if (colorConfig()?.presets?.length) {
                        <div class="zg-color-presets">
                            @for (preset of colorConfig()?.presets; track preset) {
                                <button
                                    type="button"
                                    class="zg-color-preset"
                                    [style.background-color]="preset"
                                    [class.zg-color-preset--selected]="value() === preset"
                                    (click)="onColorPresetClick(preset)"
                                    [disabled]="isDisabled()">
                                </button>
                            }
                        </div>
                    }
                </div>
            }

            @case ('number') {
                <input
                    [id]="field().name"
                    type="number"
                    [value]="value()"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [min]="numberConfig()?.min"
                    [max]="numberConfig()?.max"
                    [step]="numberConfig()?.integer ? 1 : 'any'"
                    (input)="onNumberInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('boolean') {
                <label class="zg-checkbox">
                    <input
                        [id]="field().name"
                        type="checkbox"
                        [checked]="!!value()"
                        [disabled]="isDisabled()"
                        (change)="onCheckboxChange($event)"
                        (blur)="onBlur()"
                    />
                    <span class="zg-checkbox-label">{{ field().label }}</span>
                    @if (field().config.required) {
                        <span class="zg-required">*</span>
                    }
                </label>
            }

            @case ('date') {
                <input
                    [id]="field().name"
                    type="date"
                    [value]="dateValue()"
                    [min]="dateMin()"
                    [max]="dateMax()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onDateInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('select') {
                <select
                    [id]="field().name"
                    [value]="value()"
                    [disabled]="isDisabled()"
                    [required]="field().config.required ?? false"
                    (change)="onSelectChange($event)"
                    (blur)="onBlur()"
                    class="zg-select"
                    [class.zg-select--error]="hasError()"
                >
                    @if (selectConfig()?.clearable !== false) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        @if (option.group) {
                            <!-- Grouped options handled separately -->
                        } @else {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    }
                </select>
            }

            @case ('multiselect') {
                <div class="zg-multiselect" [class.zg-multiselect--error]="hasError()">
                    <div class="zg-multiselect-selected">
                        @for (val of multiselectValue(); track val) {
                            <span class="zg-multiselect-chip">
                                {{ getOptionLabel(val) }}
                                <button type="button" 
                                        class="zg-multiselect-chip-remove"
                                        (click)="removeMultiselectValue(val)"
                                        [disabled]="isDisabled()">×</button>
                            </span>
                        }
                    </div>
                    <select
                        [id]="field().name"
                        [disabled]="isDisabled() || isMaxSelected()"
                        (change)="onMultiselectAdd($event)"
                        (blur)="onBlur()"
                        class="zg-select"
                    >
                        <option value="">{{ multiselectPlaceholder() }}</option>
                        @for (option of availableMultiselectOptions(); track option.value) {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    </select>
                    @if (multiselectConfig()?.showSelectAll && availableMultiselectOptions().length > 0) {
                        <button type="button" 
                                class="zg-multiselect-select-all"
                                (click)="selectAllMultiselect()"
                                [disabled]="isDisabled()">
                            Tümünü Seç
                        </button>
                    }
                </div>
            }

            @case ('textarea') {
                <textarea
                    [id]="field().name"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [rows]="textareaConfig()?.rows ?? 3"
                    [attr.maxlength]="textareaConfig()?.maxLength"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
                @if (textareaConfig()?.maxLength) {
                    <div class="zg-char-count">
                        {{ textareaCharCount() }} / {{ textareaConfig()?.maxLength }}
                    </div>
                }
            }

            @case ('file') {
                <div class="zg-file-field" [class.zg-file-field--error]="hasError()">
                    <input
                        #fileInput
                        [id]="field().name"
                        type="file"
                        [accept]="fileAccept()"
                        [multiple]="fileConfig()?.multiple ?? false"
                        [disabled]="isDisabled()"
                        (change)="onFileChange($event)"
                        class="zg-file-input"
                    />
                    <label [for]="field().name" class="zg-file-label">
                        <span class="zg-file-icon">📁</span>
                        <span class="zg-file-text">
                            {{ fileConfig()?.multiple ? 'Dosyaları seçin veya sürükleyin' : 'Dosya seçin veya sürükleyin' }}
                        </span>
                    </label>
                    
                    @if (fileValue()) {
                        <div class="zg-file-preview">
                            @if (isFileArray()) {
                                @for (file of fileValueArray(); track file.name) {
                                    <div class="zg-file-item">
                                        @if (isImageFile(file)) {
                                            <img [src]="file.preview" [alt]="file.name" class="zg-file-thumb" />
                                        } @else {
                                            <span class="zg-file-icon-small">{{ getFileIcon(file) }}</span>
                                        }
                                        <span class="zg-file-name">{{ file.name }}</span>
                                        <span class="zg-file-size">{{ formatFileSize(file.size) }}</span>
                                        <button type="button" 
                                                class="zg-file-remove"
                                                (click)="removeFile(file)"
                                                [disabled]="isDisabled()">×</button>
                                    </div>
                                }
                            } @else {
                                <div class="zg-file-item">
                                    @if (isImageFile(fileValueSingle()!)) {
                                        <img [src]="fileValueSingle()!.preview" [alt]="fileValueSingle()!.name" class="zg-file-thumb" />
                                    } @else {
                                        <span class="zg-file-icon-small">{{ getFileIcon(fileValueSingle()!) }}</span>
                                    }
                                    <span class="zg-file-name">{{ fileValueSingle()!.name }}</span>
                                    <span class="zg-file-size">{{ formatFileSize(fileValueSingle()!.size) }}</span>
                                    <button type="button" 
                                            class="zg-file-remove"
                                            (click)="clearFile()"
                                            [disabled]="isDisabled()">×</button>
                                </div>
                            }
                        </div>
                    }
                </div>
            }

            @default {
                <input
                    [id]="field().name"
                    type="text"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                />
            }
        }

        @if (showHint() && field().config.hint && !hasError()) {
            <div class="zg-hint">{{ field().config.hint }}</div>
        }

        @if (showErrors() && hasError() && errorMessage()) {
            <div class="zg-error" role="alert">{{ errorMessage() }}</div>
        }
    `, isInline: true, styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s;background-color:#fff}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem;cursor:pointer}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-char-count{color:#6b7280;font-size:.75rem;text-align:right;margin-top:.25rem}.zg-password-wrapper{position:relative;display:flex}.zg-password-wrapper .zg-input{padding-right:2.5rem}.zg-password-toggle{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.5rem;overflow:hidden;display:flex;align-items:center;gap:.5rem}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s;flex-shrink:0}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-strength-text{font-size:.7rem;color:#6b7280;white-space:nowrap}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}.zg-multiselect{display:flex;flex-direction:column;gap:.5rem}.zg-multiselect-selected{display:flex;flex-wrap:wrap;gap:.25rem;min-height:1.5rem}.zg-multiselect-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.125rem .5rem;background-color:#e5e7eb;border-radius:9999px;font-size:.875rem}.zg-multiselect-chip-remove{background:none;border:none;cursor:pointer;font-size:1rem;line-height:1;color:#6b7280;padding:0}.zg-multiselect-chip-remove:hover{color:#dc2626}.zg-multiselect-select-all{align-self:flex-start;padding:.25rem .5rem;font-size:.75rem;background:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;cursor:pointer}.zg-multiselect--error .zg-select{border-color:#dc2626}.zg-file-input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}.zg-file-label{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;border:2px dashed #d1d5db;border-radius:.5rem;cursor:pointer;transition:border-color .15s,background-color .15s}.zg-file-label:hover{border-color:#3b82f6;background-color:#f0f9ff}.zg-file-icon{font-size:2rem;margin-bottom:.5rem}.zg-file-text{color:#6b7280;font-size:.875rem}.zg-file-preview{margin-top:.5rem;display:flex;flex-direction:column;gap:.5rem}.zg-file-item{display:flex;align-items:center;gap:.5rem;padding:.5rem;background-color:#f9fafb;border-radius:.375rem}.zg-file-thumb{width:2.5rem;height:2.5rem;object-fit:cover;border-radius:.25rem}.zg-file-icon-small{font-size:1.5rem}.zg-file-name{flex:1;font-size:.875rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-file-size{font-size:.75rem;color:#6b7280}.zg-file-remove{background:none;border:none;cursor:pointer;font-size:1.25rem;color:#6b7280;padding:.25rem}.zg-file-remove:hover{color:#dc2626}.zg-file-field--error .zg-file-label{border-color:#dc2626}\n"], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgAutoFieldComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-auto-field', standalone: true, imports: [], template: `
        @if (showLabel() && field() && fieldType() !== 'boolean') {
            <label [for]="field().name" class="zg-label">
                {{ field().label }}
                @if (field().config.required) {
                    <span class="zg-required">*</span>
                }
            </label>
        }

        @switch (fieldType()) {
            @case ('string') {
                <input
                    [id]="field().name"
                    [type]="stringInputType()"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('password') {
                <div class="zg-password-wrapper">
                    <input
                        [id]="field().name"
                        [type]="showPassword() ? 'text' : 'password'"
                        [value]="value() ?? ''"
                        [placeholder]="field().config.placeholder ?? ''"
                        [disabled]="isDisabled()"
                        [readonly]="field().config.readonly ?? false"
                        [required]="field().config.required ?? false"
                        [attr.minlength]="passwordConfig()?.minLength"
                        [attr.maxlength]="passwordConfig()?.maxLength"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input"
                        [class.zg-input--error]="hasError()"
                        autocomplete="new-password"
                    />
                    <button 
                        type="button" 
                        class="zg-password-toggle"
                        (click)="togglePassword()"
                        [disabled]="isDisabled()">
                        {{ showPassword() ? '🙈' : '👁️' }}
                    </button>
                </div>
                @if (passwordConfig()?.showStrength !== false && value()) {
                    <div class="zg-password-strength">
                        <div class="zg-password-strength-bar"
                             [style.width.%]="passwordStrength()"
                             [class.zg-strength-weak]="passwordStrength() <= 25"
                             [class.zg-strength-fair]="passwordStrength() > 25 && passwordStrength() <= 50"
                             [class.zg-strength-good]="passwordStrength() > 50 && passwordStrength() <= 75"
                             [class.zg-strength-strong]="passwordStrength() > 75">
                        </div>
                        <span class="zg-strength-text">{{ passwordStrengthText() }}</span>
                    </div>
                }
            }

            @case ('email') {
                <input
                    [id]="field().name"
                    type="email"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'ornek@email.com'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="email"
                />
            }

            @case ('url') {
                <input
                    [id]="field().name"
                    type="url"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? 'https://'"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="url"
                />
            }

            @case ('phone') {
                <input
                    [id]="field().name"
                    type="tel"
                    [value]="value() ?? ''"
                    [placeholder]="phoneConfig()?.placeholder ?? phonePlaceholder()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                    autocomplete="tel"
                />
            }

            @case ('color') {
                <div class="zg-color-field">
                    <input
                        [id]="field().name"
                        type="color"
                        [value]="value() ?? '#000000'"
                        [disabled]="isDisabled()"
                        (input)="onColorInput($event)"
                        (blur)="onBlur()"
                        class="zg-color-input"
                    />
                    <input
                        type="text"
                        [value]="value() ?? ''"
                        [placeholder]="'#RRGGBB'"
                        [disabled]="isDisabled()"
                        (input)="onInput($event)"
                        (blur)="onBlur()"
                        class="zg-input zg-color-text"
                        [class.zg-input--error]="hasError()"
                    />
                    @if (colorConfig()?.presets?.length) {
                        <div class="zg-color-presets">
                            @for (preset of colorConfig()?.presets; track preset) {
                                <button
                                    type="button"
                                    class="zg-color-preset"
                                    [style.background-color]="preset"
                                    [class.zg-color-preset--selected]="value() === preset"
                                    (click)="onColorPresetClick(preset)"
                                    [disabled]="isDisabled()">
                                </button>
                            }
                        </div>
                    }
                </div>
            }

            @case ('number') {
                <input
                    [id]="field().name"
                    type="number"
                    [value]="value()"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [min]="numberConfig()?.min"
                    [max]="numberConfig()?.max"
                    [step]="numberConfig()?.integer ? 1 : 'any'"
                    (input)="onNumberInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('boolean') {
                <label class="zg-checkbox">
                    <input
                        [id]="field().name"
                        type="checkbox"
                        [checked]="!!value()"
                        [disabled]="isDisabled()"
                        (change)="onCheckboxChange($event)"
                        (blur)="onBlur()"
                    />
                    <span class="zg-checkbox-label">{{ field().label }}</span>
                    @if (field().config.required) {
                        <span class="zg-required">*</span>
                    }
                </label>
            }

            @case ('date') {
                <input
                    [id]="field().name"
                    type="date"
                    [value]="dateValue()"
                    [min]="dateMin()"
                    [max]="dateMax()"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    (input)="onDateInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                    [class.zg-input--error]="hasError()"
                />
            }

            @case ('select') {
                <select
                    [id]="field().name"
                    [value]="value()"
                    [disabled]="isDisabled()"
                    [required]="field().config.required ?? false"
                    (change)="onSelectChange($event)"
                    (blur)="onBlur()"
                    class="zg-select"
                    [class.zg-select--error]="hasError()"
                >
                    @if (selectConfig()?.clearable !== false) {
                        <option value="">{{ selectConfig()?.placeholder ?? 'Seçiniz...' }}</option>
                    }
                    @for (option of selectOptions(); track option.value) {
                        @if (option.group) {
                            <!-- Grouped options handled separately -->
                        } @else {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    }
                </select>
            }

            @case ('multiselect') {
                <div class="zg-multiselect" [class.zg-multiselect--error]="hasError()">
                    <div class="zg-multiselect-selected">
                        @for (val of multiselectValue(); track val) {
                            <span class="zg-multiselect-chip">
                                {{ getOptionLabel(val) }}
                                <button type="button" 
                                        class="zg-multiselect-chip-remove"
                                        (click)="removeMultiselectValue(val)"
                                        [disabled]="isDisabled()">×</button>
                            </span>
                        }
                    </div>
                    <select
                        [id]="field().name"
                        [disabled]="isDisabled() || isMaxSelected()"
                        (change)="onMultiselectAdd($event)"
                        (blur)="onBlur()"
                        class="zg-select"
                    >
                        <option value="">{{ multiselectPlaceholder() }}</option>
                        @for (option of availableMultiselectOptions(); track option.value) {
                            <option [value]="option.value" [disabled]="option.disabled">
                                {{ option.label }}
                            </option>
                        }
                    </select>
                    @if (multiselectConfig()?.showSelectAll && availableMultiselectOptions().length > 0) {
                        <button type="button" 
                                class="zg-multiselect-select-all"
                                (click)="selectAllMultiselect()"
                                [disabled]="isDisabled()">
                            Tümünü Seç
                        </button>
                    }
                </div>
            }

            @case ('textarea') {
                <textarea
                    [id]="field().name"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    [readonly]="field().config.readonly ?? false"
                    [required]="field().config.required ?? false"
                    [rows]="textareaConfig()?.rows ?? 3"
                    [attr.maxlength]="textareaConfig()?.maxLength"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-textarea"
                    [class.zg-textarea--error]="hasError()"
                ></textarea>
                @if (textareaConfig()?.maxLength) {
                    <div class="zg-char-count">
                        {{ textareaCharCount() }} / {{ textareaConfig()?.maxLength }}
                    </div>
                }
            }

            @case ('file') {
                <div class="zg-file-field" [class.zg-file-field--error]="hasError()">
                    <input
                        #fileInput
                        [id]="field().name"
                        type="file"
                        [accept]="fileAccept()"
                        [multiple]="fileConfig()?.multiple ?? false"
                        [disabled]="isDisabled()"
                        (change)="onFileChange($event)"
                        class="zg-file-input"
                    />
                    <label [for]="field().name" class="zg-file-label">
                        <span class="zg-file-icon">📁</span>
                        <span class="zg-file-text">
                            {{ fileConfig()?.multiple ? 'Dosyaları seçin veya sürükleyin' : 'Dosya seçin veya sürükleyin' }}
                        </span>
                    </label>
                    
                    @if (fileValue()) {
                        <div class="zg-file-preview">
                            @if (isFileArray()) {
                                @for (file of fileValueArray(); track file.name) {
                                    <div class="zg-file-item">
                                        @if (isImageFile(file)) {
                                            <img [src]="file.preview" [alt]="file.name" class="zg-file-thumb" />
                                        } @else {
                                            <span class="zg-file-icon-small">{{ getFileIcon(file) }}</span>
                                        }
                                        <span class="zg-file-name">{{ file.name }}</span>
                                        <span class="zg-file-size">{{ formatFileSize(file.size) }}</span>
                                        <button type="button" 
                                                class="zg-file-remove"
                                                (click)="removeFile(file)"
                                                [disabled]="isDisabled()">×</button>
                                    </div>
                                }
                            } @else {
                                <div class="zg-file-item">
                                    @if (isImageFile(fileValueSingle()!)) {
                                        <img [src]="fileValueSingle()!.preview" [alt]="fileValueSingle()!.name" class="zg-file-thumb" />
                                    } @else {
                                        <span class="zg-file-icon-small">{{ getFileIcon(fileValueSingle()!) }}</span>
                                    }
                                    <span class="zg-file-name">{{ fileValueSingle()!.name }}</span>
                                    <span class="zg-file-size">{{ formatFileSize(fileValueSingle()!.size) }}</span>
                                    <button type="button" 
                                            class="zg-file-remove"
                                            (click)="clearFile()"
                                            [disabled]="isDisabled()">×</button>
                                </div>
                            }
                        </div>
                    }
                </div>
            }

            @default {
                <input
                    [id]="field().name"
                    type="text"
                    [value]="value() ?? ''"
                    [placeholder]="field().config.placeholder ?? ''"
                    [disabled]="isDisabled()"
                    (input)="onInput($event)"
                    (blur)="onBlur()"
                    class="zg-input"
                />
            }
        }

        @if (showHint() && field().config.hint && !hasError()) {
            <div class="zg-hint">{{ field().config.hint }}</div>
        }

        @if (showErrors() && hasError() && errorMessage()) {
            <div class="zg-error" role="alert">{{ errorMessage() }}</div>
        }
    `, changeDetection: ChangeDetectionStrategy.OnPush, providers: [
                        { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
                        { provide: NG_VALIDATORS, useExisting: forwardRef(() => ZgAutoFieldComponent), multi: true },
                    ], styles: [":host{display:block;margin-bottom:1rem}.zg-label{display:block;margin-bottom:.25rem;font-weight:500;font-size:.875rem}.zg-required{color:#dc2626;margin-left:.125rem}.zg-input,.zg-select,.zg-textarea{width:100%;padding:.5rem .75rem;border:1px solid #d1d5db;border-radius:.375rem;font-size:1rem;transition:border-color .15s,box-shadow .15s;background-color:#fff}.zg-input:focus,.zg-select:focus,.zg-textarea:focus{outline:none;border-color:#3b82f6;box-shadow:0 0 0 3px #3b82f61a}.zg-input--error,.zg-select--error,.zg-textarea--error{border-color:#dc2626}.zg-input:disabled,.zg-select:disabled,.zg-textarea:disabled{background-color:#f3f4f6;cursor:not-allowed}.zg-checkbox{display:flex;align-items:center;gap:.5rem;cursor:pointer}.zg-checkbox input{width:1rem;height:1rem;cursor:pointer}.zg-hint{color:#6b7280;font-size:.75rem;margin-top:.25rem}.zg-error{color:#dc2626;font-size:.75rem;margin-top:.25rem}.zg-char-count{color:#6b7280;font-size:.75rem;text-align:right;margin-top:.25rem}.zg-password-wrapper{position:relative;display:flex}.zg-password-wrapper .zg-input{padding-right:2.5rem}.zg-password-toggle{position:absolute;right:.5rem;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;font-size:1rem;padding:.25rem}.zg-password-strength{height:4px;background:#e5e7eb;border-radius:2px;margin-top:.5rem;overflow:hidden;display:flex;align-items:center;gap:.5rem}.zg-password-strength-bar{height:100%;transition:width .3s,background-color .3s;flex-shrink:0}.zg-strength-weak{background-color:#dc2626}.zg-strength-fair{background-color:#f59e0b}.zg-strength-good{background-color:#10b981}.zg-strength-strong{background-color:#059669}.zg-strength-text{font-size:.7rem;color:#6b7280;white-space:nowrap}.zg-color-field{display:flex;gap:.5rem;flex-wrap:wrap;align-items:center}.zg-color-input{width:3rem;height:2.5rem;padding:.25rem;border:1px solid #d1d5db;border-radius:.375rem;cursor:pointer}.zg-color-text{flex:1;min-width:100px}.zg-color-presets{display:flex;gap:.25rem;flex-wrap:wrap}.zg-color-preset{width:1.5rem;height:1.5rem;border:2px solid transparent;border-radius:.25rem;cursor:pointer;padding:0}.zg-color-preset:hover{border-color:#9ca3af}.zg-color-preset--selected{border-color:#3b82f6}.zg-color-preset:disabled{opacity:.5;cursor:not-allowed}.zg-multiselect{display:flex;flex-direction:column;gap:.5rem}.zg-multiselect-selected{display:flex;flex-wrap:wrap;gap:.25rem;min-height:1.5rem}.zg-multiselect-chip{display:inline-flex;align-items:center;gap:.25rem;padding:.125rem .5rem;background-color:#e5e7eb;border-radius:9999px;font-size:.875rem}.zg-multiselect-chip-remove{background:none;border:none;cursor:pointer;font-size:1rem;line-height:1;color:#6b7280;padding:0}.zg-multiselect-chip-remove:hover{color:#dc2626}.zg-multiselect-select-all{align-self:flex-start;padding:.25rem .5rem;font-size:.75rem;background:#f3f4f6;border:1px solid #d1d5db;border-radius:.25rem;cursor:pointer}.zg-multiselect--error .zg-select{border-color:#dc2626}.zg-file-input{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}.zg-file-label{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem;border:2px dashed #d1d5db;border-radius:.5rem;cursor:pointer;transition:border-color .15s,background-color .15s}.zg-file-label:hover{border-color:#3b82f6;background-color:#f0f9ff}.zg-file-icon{font-size:2rem;margin-bottom:.5rem}.zg-file-text{color:#6b7280;font-size:.875rem}.zg-file-preview{margin-top:.5rem;display:flex;flex-direction:column;gap:.5rem}.zg-file-item{display:flex;align-items:center;gap:.5rem;padding:.5rem;background-color:#f9fafb;border-radius:.375rem}.zg-file-thumb{width:2.5rem;height:2.5rem;object-fit:cover;border-radius:.25rem}.zg-file-icon-small{font-size:1.5rem}.zg-file-name{flex:1;font-size:.875rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-file-size{font-size:.75rem;color:#6b7280}.zg-file-remove{background:none;border:none;cursor:pointer;font-size:1.25rem;color:#6b7280;padding:.25rem}.zg-file-remove:hover{color:#dc2626}.zg-file-field--error .zg-file-label{border-color:#dc2626}\n"] }]
        }] });

/**
 * @fileoverview
 * TR: GroupField için Native UI render bileşeni.
 * İç içe (nested) form alanlarını gruplar.
 *
 * EN: Native UI render component for GroupField.
 * Groups nested form fields.
 */
class ZgNativeGroupComponent {
    field = input.required();
    state = input.required();
    showErrors = input(true);
    isCollapsed = signal(false);
    constructor() {
        // Initialize collapsed state from config
        const field = this.field();
        if (field?.config?.collapsed) {
            this.isCollapsed.set(true);
        }
    }
    groupError = computed(() => {
        const errors = Object.values(this.state().errors()).filter(Boolean);
        return errors.length > 0 ? errors[0] : null;
    });
    toggleCollapse() {
        if (this.field().collapsible) {
            this.isCollapsed.update(v => !v);
        }
    }
    getFieldValue(name) {
        return this.state().fields[name]?.value() ?? null;
    }
    setFieldValue(name, value) {
        this.state().setValue(name, value);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeGroupComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgNativeGroupComponent, isStandalone: true, selector: "zg-native-group", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: true, transformFunction: null }, showErrors: { classPropertyName: "showErrors", publicName: "showErrors", isSignal: true, isRequired: false, transformFunction: null } }, ngImport: i0, template: `
        <fieldset 
            class="zg-group"
            [class.zg-group--collapsible]="field().collapsible"
            [class.zg-group--collapsed]="isCollapsed()">
            
            @if (field().config.showTitle !== false) {
                <legend class="zg-group-legend" (click)="toggleCollapse()">
                    {{ field().label }}
                    @if (field().collapsible) {
                        <span class="zg-group-toggle">{{ isCollapsed() ? '▶' : '▼' }}</span>
                    }
                </legend>
            }
            
            @if (!isCollapsed()) {
                <div
                        class="zg-group-content"
                        [class.zg-group-content--vertical]="field().layout === 'vertical'"
                        [class.zg-group-content--horizontal]="field().layout === 'horizontal'"
                        [class.zg-group-content--grid]="field().layout === 'grid'"
                        [style.--zg-grid-columns]="field().columns">

                @for (subField of field().getFields(); track subField.name) {
                        <div class="zg-group-field">
                            <zg-auto-field
                                [field]="subField"
                                [ngModel]="getFieldValue(subField.name)"
                                (ngModelChange)="setFieldValue(subField.name, $event)"
                            />
                        </div>
                    }
                </div>
            }
            
            @if (showErrors() && groupError()) {
                <div class="zg-group-error" role="alert">{{ groupError() }}</div>
            }
        </fieldset>
    `, isInline: true, styles: [":host{display:block;--zg-grid-columns: 2}.zg-group{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-group-legend{font-weight:600;font-size:.875rem;color:#374151;padding:0 .5rem}.zg-group--collapsible .zg-group-legend{cursor:pointer;-webkit-user-select:none;user-select:none}.zg-group-toggle{font-size:.75rem;margin-left:.5rem}.zg-group-content{display:flex;flex-direction:column;gap:0}.zg-group-content--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-group-content--horizontal .zg-group-field{flex:1;min-width:200px}.zg-group-content--grid{display:grid;grid-template-columns:repeat(var(--zg-grid-columns),1fr);gap:1rem}.zg-group-error{color:#dc2626;font-size:.75rem;margin-top:.5rem}.zg-group--collapsed .zg-group-content{display:none}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeGroupComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-native-group', standalone: true, imports: [ZgAutoFieldComponent, FormsModule], template: `
        <fieldset 
            class="zg-group"
            [class.zg-group--collapsible]="field().collapsible"
            [class.zg-group--collapsed]="isCollapsed()">
            
            @if (field().config.showTitle !== false) {
                <legend class="zg-group-legend" (click)="toggleCollapse()">
                    {{ field().label }}
                    @if (field().collapsible) {
                        <span class="zg-group-toggle">{{ isCollapsed() ? '▶' : '▼' }}</span>
                    }
                </legend>
            }
            
            @if (!isCollapsed()) {
                <div
                        class="zg-group-content"
                        [class.zg-group-content--vertical]="field().layout === 'vertical'"
                        [class.zg-group-content--horizontal]="field().layout === 'horizontal'"
                        [class.zg-group-content--grid]="field().layout === 'grid'"
                        [style.--zg-grid-columns]="field().columns">

                @for (subField of field().getFields(); track subField.name) {
                        <div class="zg-group-field">
                            <zg-auto-field
                                [field]="subField"
                                [ngModel]="getFieldValue(subField.name)"
                                (ngModelChange)="setFieldValue(subField.name, $event)"
                            />
                        </div>
                    }
                </div>
            }
            
            @if (showErrors() && groupError()) {
                <div class="zg-group-error" role="alert">{{ groupError() }}</div>
            }
        </fieldset>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [":host{display:block;--zg-grid-columns: 2}.zg-group{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-group-legend{font-weight:600;font-size:.875rem;color:#374151;padding:0 .5rem}.zg-group--collapsible .zg-group-legend{cursor:pointer;-webkit-user-select:none;user-select:none}.zg-group-toggle{font-size:.75rem;margin-left:.5rem}.zg-group-content{display:flex;flex-direction:column;gap:0}.zg-group-content--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-group-content--horizontal .zg-group-field{flex:1;min-width:200px}.zg-group-content--grid{display:grid;grid-template-columns:repeat(var(--zg-grid-columns),1fr);gap:1rem}.zg-group-error{color:#dc2626;font-size:.75rem;margin-top:.5rem}.zg-group--collapsed .zg-group-content{display:none}\n"] }]
        }], ctorParameters: () => [] });

/**
 * @fileoverview
 * TR: ArrayField için Native UI render bileşeni.
 * Tekrarlayan (repeater) form satırlarını yönetir.
 *
 * EN: Native UI render component for ArrayField.
 * Manages repeating form rows.
 */
class ZgNativeArrayComponent {
    field = input.required();
    state = input.required();
    addItem() {
        this.state().add();
    }
    removeItem(id) {
        this.state().remove(id);
    }
    onDrop(event) {
        if (event.previousIndex !== event.currentIndex) {
            this.state().move(event.previousIndex, event.currentIndex);
        }
    }
    getItemFieldValue(item, fieldName) {
        return item.fields[fieldName]?.value() ?? null;
    }
    setItemFieldValue(item, fieldName, value) {
        const fieldValue = item.fields[fieldName];
        if (fieldValue) {
            fieldValue.value.set(value);
        }
    }
    getItemErrors(item) {
        const errors = item.errors();
        return Object.entries(errors)
            .filter(([, msg]) => msg !== null)
            .map(([field, message]) => ({ field, message: message }));
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeArrayComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgNativeArrayComponent, isStandalone: true, selector: "zg-native-array", inputs: { field: { classPropertyName: "field", publicName: "field", isSignal: true, isRequired: true, transformFunction: null }, state: { classPropertyName: "state", publicName: "state", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0, template: `
        <div class="zg-array">
            <div class="zg-array-header">
                <span class="zg-array-label">{{ field().label }}</span>
                <span class="zg-array-count">{{ state().count() }} kayıt</span>
            </div>

            <div 
                class="zg-array-items"
                cdkDropList
                [cdkDropListDisabled]="!field().config.sortable"
                (cdkDropListDropped)="onDrop($event)">
                
                @for (item of state().items(); track item.id; let idx = $index) {
                    <div 
                        class="zg-array-item"
                        [class.zg-array-item--invalid]="!item.valid()"
                        cdkDrag
                        [cdkDragDisabled]="!field().config.sortable">
                        
                        <div class="zg-array-item-header">
                            @if (field().config.sortable) {
                                <span class="zg-array-drag-handle" cdkDragHandle>⋮⋮</span>
                            }
                            <span class="zg-array-item-title">{{ field().getItemTitle(idx) }}</span>
                            <button 
                                type="button"
                                class="zg-array-remove-btn"
                                [disabled]="!state().canRemove()"
                                (click)="removeItem(item.id)"
                                [title]="field().config.removeLabel ?? 'Sil'">
                                ✕
                            </button>
                        </div>
                        
                        <div class="zg-array-item-fields">
                            @for (subField of field().getItemFields(); track subField.name) {
                                <div class="zg-array-field">
                                    <zg-auto-field
                                        [field]="subField"
                                        [ngModel]="getItemFieldValue(item, subField.name)"
                                        (ngModelChange)="setItemFieldValue(item, subField.name, $event)"
                                    />
                                </div>
                            }
                        </div>
                        
                        @if (!item.valid()) {
                            <div class="zg-array-item-errors">
                                @for (error of getItemErrors(item); track error.field) {
                                    <span class="zg-array-item-error">{{ error.field }}: {{ error.message }}</span>
                                }
                            </div>
                        }
                    </div>
                }
            </div>

            @if (state().items().length === 0) {
                <div class="zg-array-empty">
                    Henüz kayıt eklenmedi
                </div>
            }

            <div class="zg-array-footer">
                <button 
                    type="button"
                    class="zg-array-add-btn"
                    [disabled]="!state().canAdd()"
                    (click)="addItem()">
                    + {{ field().config.addLabel ?? 'Ekle' }}
                </button>
                
                @if (field().config.min) {
                    <span class="zg-array-limits">Min: {{ field().config.min }}</span>
                }
                @if (field().config.max) {
                    <span class="zg-array-limits">Max: {{ field().config.max }}</span>
                }
            </div>
        </div>
    `, isInline: true, styles: [".zg-array{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-array-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-label{font-weight:600;font-size:.875rem;color:#374151}.zg-array-count{font-size:.75rem;color:#6b7280;background:#f3f4f6;padding:.125rem .5rem;border-radius:9999px}.zg-array-items{display:flex;flex-direction:column;gap:.75rem}.zg-array-item{border:1px solid #e5e7eb;border-radius:.375rem;padding:.75rem;background:#fafafa}.zg-array-item--invalid{border-color:#fca5a5;background:#fef2f2}.zg-array-item-header{display:flex;align-items:center;gap:.5rem;margin-bottom:.75rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-drag-handle{cursor:grab;color:#9ca3af;-webkit-user-select:none;user-select:none}.zg-array-drag-handle:active{cursor:grabbing}.zg-array-item-title{flex:1;font-size:.75rem;font-weight:500;color:#6b7280}.zg-array-remove-btn{background:none;border:none;cursor:pointer;color:#9ca3af;font-size:1rem;padding:.25rem;line-height:1}.zg-array-remove-btn:hover:not(:disabled){color:#dc2626}.zg-array-remove-btn:disabled{opacity:.5;cursor:not-allowed}.zg-array-item-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.5rem}.zg-array-item-errors{margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.5rem}.zg-array-item-error{font-size:.7rem;color:#dc2626;background:#fee2e2;padding:.125rem .5rem;border-radius:.25rem}.zg-array-empty{text-align:center;padding:2rem;color:#9ca3af;font-size:.875rem}.zg-array-footer{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:.75rem;border-top:1px solid #e5e7eb}.zg-array-add-btn{padding:.5rem 1rem;background:#3b82f6;color:#fff;border:none;border-radius:.375rem;cursor:pointer;font-size:.875rem;font-weight:500;transition:background .15s}.zg-array-add-btn:hover:not(:disabled){background:#2563eb}.zg-array-add-btn:disabled{background:#9ca3af;cursor:not-allowed}.zg-array-limits{font-size:.75rem;color:#6b7280}.cdk-drag-preview{box-shadow:0 4px 6px -1px #0000001a}.cdk-drag-placeholder{opacity:.5}.cdk-drag-animating{transition:transform .25s cubic-bezier(0,0,.2,1)}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "ngmodule", type: DragDropModule }, { kind: "directive", type: i1$1.CdkDropList, selector: "[cdkDropList], cdk-drop-list", inputs: ["cdkDropListConnectedTo", "cdkDropListData", "cdkDropListOrientation", "id", "cdkDropListLockAxis", "cdkDropListDisabled", "cdkDropListSortingDisabled", "cdkDropListEnterPredicate", "cdkDropListSortPredicate", "cdkDropListAutoScrollDisabled", "cdkDropListAutoScrollStep", "cdkDropListElementContainer"], outputs: ["cdkDropListDropped", "cdkDropListEntered", "cdkDropListExited", "cdkDropListSorted"], exportAs: ["cdkDropList"] }, { kind: "directive", type: i1$1.CdkDrag, selector: "[cdkDrag]", inputs: ["cdkDragData", "cdkDragLockAxis", "cdkDragRootElement", "cdkDragBoundary", "cdkDragStartDelay", "cdkDragFreeDragPosition", "cdkDragDisabled", "cdkDragConstrainPosition", "cdkDragPreviewClass", "cdkDragPreviewContainer", "cdkDragScale"], outputs: ["cdkDragStarted", "cdkDragReleased", "cdkDragEnded", "cdkDragEntered", "cdkDragExited", "cdkDragDropped", "cdkDragMoved"], exportAs: ["cdkDrag"] }, { kind: "directive", type: i1$1.CdkDragHandle, selector: "[cdkDragHandle]", inputs: ["cdkDragHandleDisabled"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgNativeArrayComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-native-array', standalone: true, imports: [ZgAutoFieldComponent, DragDropModule, FormsModule], template: `
        <div class="zg-array">
            <div class="zg-array-header">
                <span class="zg-array-label">{{ field().label }}</span>
                <span class="zg-array-count">{{ state().count() }} kayıt</span>
            </div>

            <div 
                class="zg-array-items"
                cdkDropList
                [cdkDropListDisabled]="!field().config.sortable"
                (cdkDropListDropped)="onDrop($event)">
                
                @for (item of state().items(); track item.id; let idx = $index) {
                    <div 
                        class="zg-array-item"
                        [class.zg-array-item--invalid]="!item.valid()"
                        cdkDrag
                        [cdkDragDisabled]="!field().config.sortable">
                        
                        <div class="zg-array-item-header">
                            @if (field().config.sortable) {
                                <span class="zg-array-drag-handle" cdkDragHandle>⋮⋮</span>
                            }
                            <span class="zg-array-item-title">{{ field().getItemTitle(idx) }}</span>
                            <button 
                                type="button"
                                class="zg-array-remove-btn"
                                [disabled]="!state().canRemove()"
                                (click)="removeItem(item.id)"
                                [title]="field().config.removeLabel ?? 'Sil'">
                                ✕
                            </button>
                        </div>
                        
                        <div class="zg-array-item-fields">
                            @for (subField of field().getItemFields(); track subField.name) {
                                <div class="zg-array-field">
                                    <zg-auto-field
                                        [field]="subField"
                                        [ngModel]="getItemFieldValue(item, subField.name)"
                                        (ngModelChange)="setItemFieldValue(item, subField.name, $event)"
                                    />
                                </div>
                            }
                        </div>
                        
                        @if (!item.valid()) {
                            <div class="zg-array-item-errors">
                                @for (error of getItemErrors(item); track error.field) {
                                    <span class="zg-array-item-error">{{ error.field }}: {{ error.message }}</span>
                                }
                            </div>
                        }
                    </div>
                }
            </div>

            @if (state().items().length === 0) {
                <div class="zg-array-empty">
                    Henüz kayıt eklenmedi
                </div>
            }

            <div class="zg-array-footer">
                <button 
                    type="button"
                    class="zg-array-add-btn"
                    [disabled]="!state().canAdd()"
                    (click)="addItem()">
                    + {{ field().config.addLabel ?? 'Ekle' }}
                </button>
                
                @if (field().config.min) {
                    <span class="zg-array-limits">Min: {{ field().config.min }}</span>
                }
                @if (field().config.max) {
                    <span class="zg-array-limits">Max: {{ field().config.max }}</span>
                }
            </div>
        </div>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [".zg-array{border:1px solid #e5e7eb;border-radius:.5rem;padding:1rem;margin-bottom:1rem}.zg-array-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-label{font-weight:600;font-size:.875rem;color:#374151}.zg-array-count{font-size:.75rem;color:#6b7280;background:#f3f4f6;padding:.125rem .5rem;border-radius:9999px}.zg-array-items{display:flex;flex-direction:column;gap:.75rem}.zg-array-item{border:1px solid #e5e7eb;border-radius:.375rem;padding:.75rem;background:#fafafa}.zg-array-item--invalid{border-color:#fca5a5;background:#fef2f2}.zg-array-item-header{display:flex;align-items:center;gap:.5rem;margin-bottom:.75rem;padding-bottom:.5rem;border-bottom:1px solid #e5e7eb}.zg-array-drag-handle{cursor:grab;color:#9ca3af;-webkit-user-select:none;user-select:none}.zg-array-drag-handle:active{cursor:grabbing}.zg-array-item-title{flex:1;font-size:.75rem;font-weight:500;color:#6b7280}.zg-array-remove-btn{background:none;border:none;cursor:pointer;color:#9ca3af;font-size:1rem;padding:.25rem;line-height:1}.zg-array-remove-btn:hover:not(:disabled){color:#dc2626}.zg-array-remove-btn:disabled{opacity:.5;cursor:not-allowed}.zg-array-item-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.5rem}.zg-array-item-errors{margin-top:.5rem;display:flex;flex-wrap:wrap;gap:.5rem}.zg-array-item-error{font-size:.7rem;color:#dc2626;background:#fee2e2;padding:.125rem .5rem;border-radius:.25rem}.zg-array-empty{text-align:center;padding:2rem;color:#9ca3af;font-size:.875rem}.zg-array-footer{display:flex;align-items:center;gap:1rem;margin-top:1rem;padding-top:.75rem;border-top:1px solid #e5e7eb}.zg-array-add-btn{padding:.5rem 1rem;background:#3b82f6;color:#fff;border:none;border-radius:.375rem;cursor:pointer;font-size:.875rem;font-weight:500;transition:background .15s}.zg-array-add-btn:hover:not(:disabled){background:#2563eb}.zg-array-add-btn:disabled{background:#9ca3af;cursor:not-allowed}.zg-array-limits{font-size:.75rem;color:#6b7280}.cdk-drag-preview{box-shadow:0 4px 6px -1px #0000001a}.cdk-drag-placeholder{opacity:.5}.cdk-drag-animating{transition:transform .25s cubic-bezier(0,0,.2,1)}\n"] }]
        }] });

class ZgFormRendererComponent {
    schema = input.required();
    formState = input.required();
    config = input();
    submitted = output();
    resetted = output();
    fields = computed(() => this.schema().getFields());
    isGroupField(field) {
        return field instanceof GroupField;
    }
    isArrayField(field) {
        return field instanceof ArrayField;
    }
    asGroupField(field) {
        return field;
    }
    asArrayField(field) {
        return field;
    }
    getFieldValue(name) {
        const fields = this.formState().fields;
        return fields[name]?.value() ?? null;
    }
    setFieldValue(name, value) {
        this.formState().setValue(name, value);
    }
    getGroupState(field) {
        // GroupField için özel state yönetimi
        const groupField = field;
        const currentValue = this.getFieldValue(field.name);
        return groupField.createGroupState(currentValue ?? {});
    }
    getArrayState(field) {
        // ArrayField için özel state yönetimi
        const arrayField = field;
        const currentValue = this.getFieldValue(field.name);
        return arrayField.createArrayState(currentValue ?? []);
    }
    async handleSubmit(event) {
        event.preventDefault();
        const isValid = await this.formState().validateAll();
        if (isValid) {
            try {
                const values = this.formState().getValues();
                this.submitted.emit(values);
            }
            catch (error) {
                console.error('Form validation failed:', error);
            }
        }
    }
    handleReset() {
        this.formState().reset();
        this.resetted.emit();
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormRendererComponent, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgFormRendererComponent, isStandalone: true, selector: "zg-form-renderer", inputs: { schema: { classPropertyName: "schema", publicName: "schema", isSignal: true, isRequired: true, transformFunction: null }, formState: { classPropertyName: "formState", publicName: "formState", isSignal: true, isRequired: true, transformFunction: null }, config: { classPropertyName: "config", publicName: "config", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { submitted: "submitted", resetted: "resetted" }, ngImport: i0, template: `
        <form
                class="zg-form"
                [class.zg-form--vertical]="config()?.layout === 'vertical' || !config()?.layout"
                [class.zg-form--horizontal]="config()?.layout === 'horizontal'"
                [class.zg-form--grid]="config()?.layout === 'grid'"
                [ngStyle]="{'--zg-form-columns': config()?.columns ?? 1}"
                (submit)="handleSubmit($event)">


        @for (field of fields(); track field.name) {
                <div class="zg-form-field">
                    @if (isGroupField(field)) {
                        <zg-native-group
                            [field]="asGroupField(field)"
                            [state]="getGroupState(field)"
                        />
                    } @else if (isArrayField(field)) {
                        <zg-native-array
                            [field]="asArrayField(field)"
                            [state]="getArrayState(field)"
                        />
                    } @else {
                        <zg-auto-field
                            [field]="field"
                            [ngModel]="getFieldValue(field.name)"
                            (ngModelChange)="setFieldValue(field.name, $event)"
                        />
                    }
                </div>
            }
            
            @if (config()?.showSubmitButton !== false || config()?.showResetButton) {
                <div class="zg-form-actions">
                    @if (config()?.showResetButton) {
                        <button 
                            type="button" 
                            class="zg-btn zg-btn--secondary"
                            (click)="handleReset()">
                            {{ config()?.resetText ?? 'Sıfırla' }}
                        </button>
                    }
                    @if (config()?.showSubmitButton !== false) {
                        <button 
                            type="submit" 
                            class="zg-btn zg-btn--primary"
                            [disabled]="config()?.submitDisabledWhenInvalid && !formState().valid()">
                            {{ config()?.submitText ?? 'Kaydet' }}
                        </button>
                    }
                </div>
            }
        </form>
    `, isInline: true, styles: [":host{display:block;--zg-form-columns: 1}.zg-form{display:flex;flex-direction:column;gap:0}.zg-form--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-form--horizontal .zg-form-field{flex:1;min-width:250px}.zg-form--grid{display:grid;grid-template-columns:repeat(var(--zg-form-columns),1fr);gap:1rem}.zg-form-actions{display:flex;gap:.75rem;justify-content:flex-end;margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e5e7eb}.zg-btn{padding:.625rem 1.25rem;border-radius:.375rem;font-size:.875rem;font-weight:500;cursor:pointer;transition:all .15s;border:1px solid transparent}.zg-btn--primary{background:#3b82f6;color:#fff;border-color:#3b82f6}.zg-btn--primary:hover:not(:disabled){background:#2563eb;border-color:#2563eb}.zg-btn--primary:disabled{background:#93c5fd;border-color:#93c5fd;cursor:not-allowed}.zg-btn--secondary{background:#fff;color:#374151;border-color:#d1d5db}.zg-btn--secondary:hover:not(:disabled){background:#f9fafb;border-color:#9ca3af}\n"], dependencies: [{ kind: "component", type: ZgAutoFieldComponent, selector: "zg-auto-field", inputs: ["field", "showLabel", "showHint", "showErrors"] }, { kind: "component", type: ZgNativeGroupComponent, selector: "zg-native-group", inputs: ["field", "state", "showErrors"] }, { kind: "component", type: ZgNativeArrayComponent, selector: "zg-native-array", inputs: ["field", "state"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.ɵNgNoValidate, selector: "form:not([ngNoForm]):not([ngNativeValidate])" }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgControlStatusGroup, selector: "[formGroupName],[formArrayName],[ngModelGroup],[formGroup],form:not([ngNoForm]),[ngForm]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "directive", type: i1.NgForm, selector: "form:not([ngNoForm]):not([formGroup]),ng-form,[ngForm]", inputs: ["ngFormOptions"], outputs: ["ngSubmit"], exportAs: ["ngForm"] }, { kind: "directive", type: NgStyle, selector: "[ngStyle]", inputs: ["ngStyle"] }], changeDetection: i0.ChangeDetectionStrategy.OnPush });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgFormRendererComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-form-renderer', standalone: true, imports: [ZgAutoFieldComponent, ZgNativeGroupComponent, ZgNativeArrayComponent, FormsModule, NgStyle], template: `
        <form
                class="zg-form"
                [class.zg-form--vertical]="config()?.layout === 'vertical' || !config()?.layout"
                [class.zg-form--horizontal]="config()?.layout === 'horizontal'"
                [class.zg-form--grid]="config()?.layout === 'grid'"
                [ngStyle]="{'--zg-form-columns': config()?.columns ?? 1}"
                (submit)="handleSubmit($event)">


        @for (field of fields(); track field.name) {
                <div class="zg-form-field">
                    @if (isGroupField(field)) {
                        <zg-native-group
                            [field]="asGroupField(field)"
                            [state]="getGroupState(field)"
                        />
                    } @else if (isArrayField(field)) {
                        <zg-native-array
                            [field]="asArrayField(field)"
                            [state]="getArrayState(field)"
                        />
                    } @else {
                        <zg-auto-field
                            [field]="field"
                            [ngModel]="getFieldValue(field.name)"
                            (ngModelChange)="setFieldValue(field.name, $event)"
                        />
                    }
                </div>
            }
            
            @if (config()?.showSubmitButton !== false || config()?.showResetButton) {
                <div class="zg-form-actions">
                    @if (config()?.showResetButton) {
                        <button 
                            type="button" 
                            class="zg-btn zg-btn--secondary"
                            (click)="handleReset()">
                            {{ config()?.resetText ?? 'Sıfırla' }}
                        </button>
                    }
                    @if (config()?.showSubmitButton !== false) {
                        <button 
                            type="submit" 
                            class="zg-btn zg-btn--primary"
                            [disabled]="config()?.submitDisabledWhenInvalid && !formState().valid()">
                            {{ config()?.submitText ?? 'Kaydet' }}
                        </button>
                    }
                </div>
            }
        </form>
    `, changeDetection: ChangeDetectionStrategy.OnPush, styles: [":host{display:block;--zg-form-columns: 1}.zg-form{display:flex;flex-direction:column;gap:0}.zg-form--horizontal{flex-direction:row;flex-wrap:wrap;gap:1rem}.zg-form--horizontal .zg-form-field{flex:1;min-width:250px}.zg-form--grid{display:grid;grid-template-columns:repeat(var(--zg-form-columns),1fr);gap:1rem}.zg-form-actions{display:flex;gap:.75rem;justify-content:flex-end;margin-top:1.5rem;padding-top:1rem;border-top:1px solid #e5e7eb}.zg-btn{padding:.625rem 1.25rem;border-radius:.375rem;font-size:.875rem;font-weight:500;cursor:pointer;transition:all .15s;border:1px solid transparent}.zg-btn--primary{background:#3b82f6;color:#fff;border-color:#3b82f6}.zg-btn--primary:hover:not(:disabled){background:#2563eb;border-color:#2563eb}.zg-btn--primary:disabled{background:#93c5fd;border-color:#93c5fd;cursor:not-allowed}.zg-btn--secondary{background:#fff;color:#374151;border-color:#d1d5db}.zg-btn--secondary:hover:not(:disabled){background:#f9fafb;border-color:#9ca3af}\n"] }]
        }] });

/**
 * @fileoverview
 * TR: Zignal Native UI bileşenleri barrel export dosyası.
 * Vanilla HTML elementleri kullanan bileşenler.
 *
 * EN: Barrel export file for Zignal Native UI components.
 * Components that use vanilla HTML elements.
 */

/**
 * @fileoverview
 * TR: Tüm UI adaptörleri için temel soyut sınıf.
 * EN: Base abstract class for all UI adapters.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: UI adaptörlerinin temel sınıfı.
 * EN: Base class for UI adapters.
 */
class BaseUIAdapter {
    config;
    componentMap = {};
    constructor(config) {
        this.config = config;
        // Merge custom components
        if (config.customComponents) {
            this.componentMap = {
                ...this.componentMap,
                ...config.customComponents
            };
        }
    }
    /**
     * TR: Field tipi için component döner.
     * EN: Returns component for field type.
     */
    getComponent(fieldType) {
        return this.componentMap[fieldType] ?? null;
    }
    /**
     * TR: Field için CSS class'larını döner.
     * EN: Returns CSS classes for field.
     */
    getFieldClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-field`,
            `${prefix}-field--${this.getFieldTypeName(context.field)}`
        ];
        if (context.state.error()) {
            classes.push(`${prefix}-field--error`);
        }
        if (context.state.valid()) {
            classes.push(`${prefix}-field--valid`);
        }
        if (context.disabled) {
            classes.push(`${prefix}-field--disabled`);
        }
        if (context.readonly) {
            classes.push(`${prefix}-field--readonly`);
        }
        if (context.cssClass) {
            classes.push(context.cssClass);
        }
        return classes;
    }
    /**
     * TR: Wrapper için CSS class'larını döner.
     * EN: Returns CSS classes for wrapper.
     */
    getWrapperClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-field-wrapper`,
            `${prefix}-label-${this.config.labelPosition ?? 'top'}`
        ];
        if (context.field.config.required) {
            classes.push(`${prefix}-field-wrapper--required`);
        }
        return classes;
    }
    /**
     * TR: Hata için CSS class'larını döner.
     * EN: Returns CSS classes for error.
     */
    getErrorClasses(_context) {
        const prefix = this.config.classPrefix ?? 'zg';
        return [
            `${prefix}-error`,
            `${prefix}-error--${this.config.errorDisplay ?? 'below'}`
        ];
    }
    /**
     * TR: Label için CSS class'larını döner.
     * EN: Returns CSS classes for label.
     */
    getLabelClasses(context) {
        const prefix = this.config.classPrefix ?? 'zg';
        const classes = [
            `${prefix}-label`
        ];
        if (context.field.config.required) {
            classes.push(`${prefix}-label--required`);
        }
        return classes;
    }
    /**
     * TR: Field tipinin adını döner.
     * EN: Returns field type name.
     */
    getFieldTypeName(field) {
        const className = field.constructor.name;
        return className.replace('Field', '').toLowerCase();
    }
    /**
     * TR: Adaptör'ü initialize eder.
     * EN: Initializes the adapter.
     */
    initialize() {
        // Override in subclasses if needed
    }
    /**
     * TR: Bağımlılıkları kontrol eder.
     * EN: Checks dependencies.
     */
    checkDependencies() {
        return true; // Override in subclasses
    }
}

/**
 * @fileoverview
 * TR: Native HTML için UI adaptörü.
 * Herhangi bir UI kütüphanesi gerektirmez.
 *
 * EN: UI adapter for native HTML.
 * Does not require any UI library.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Native HTML adaptörü.
 * EN: Native HTML adapter.
 */
class NativeUIAdapter extends BaseUIAdapter {
    name = 'native';
    constructor(config = {}) {
        super({
            library: 'native',
            classPrefix: 'zg',
            labelPosition: 'top',
            errorDisplay: 'below',
            animations: true,
            ...config
        });
        // All field types use the same auto-field component
        this.componentMap = {
            string: ZgAutoFieldComponent,
            number: ZgAutoFieldComponent,
            boolean: ZgAutoFieldComponent,
            date: ZgAutoFieldComponent,
            select: ZgAutoFieldComponent,
            multiselect: ZgAutoFieldComponent,
            textarea: ZgAutoFieldComponent,
            password: ZgAutoFieldComponent,
            email: ZgAutoFieldComponent,
            url: ZgAutoFieldComponent,
            phone: ZgAutoFieldComponent,
            color: ZgAutoFieldComponent,
            file: ZgAutoFieldComponent
        };
    }
    /**
     * TR: Native adaptör her zaman kullanılabilir.
     * EN: Native adapter is always available.
     */
    checkDependencies() {
        return true;
    }
}
/**
 * TR: Varsayılan native adaptör instance'ı.
 * EN: Default native adapter instance.
 */
const nativeAdapter = new NativeUIAdapter();

/**
 * TR: Angular Material adaptörü.
 * EN: Angular Material adapter.
 *
 * @example
 * ```typescript
 * // Material adaptör oluştur
 * const materialAdapter = new MaterialUIAdapter({
 *   appearance: 'outline',
 *   color: 'primary',
 *   floatLabel: 'auto'
 * });
 *
 * // Provider olarak kullan
 * providers: [
 *   { provide: UI_ADAPTER, useValue: materialAdapter }
 * ]
 * ```
 */
class MaterialUIAdapter extends BaseUIAdapter {
    name = 'material';
    constructor(config = {}) {
        super({
            library: 'material',
            classPrefix: 'mat',
            labelPosition: 'floating',
            errorDisplay: 'below',
            animations: true,
            ...config
        });
    }
    /**
     * TR: Material için field class'ları.
     * EN: Field classes for Material.
     */
    getFieldClasses(context) {
        const classes = super.getFieldClasses(context);
        const matConfig = this.config;
        classes.push('mat-mdc-form-field');
        if (matConfig.appearance) {
            classes.push(`mat-mdc-form-field-appearance-${matConfig.appearance}`);
        }
        return classes;
    }
    /**
     * TR: Material bağımlılıklarını kontrol eder.
     * EN: Checks Material dependencies.
     */
    checkDependencies() {
        try {
            require('@angular/material/form-field');
            return true;
        }
        catch {
            console.warn('Zignal: @angular/material paketi bulunamadı. ' +
                'Material adaptörünü kullanmak için: npm install @angular/material');
            return false;
        }
    }
    /**
     * TR: Material-specific wrapper classes.
     * EN: Material-specific wrapper classes.
     */
    getWrapperClasses(context) {
        const classes = super.getWrapperClasses(context);
        classes.push('mat-mdc-form-field-wrapper');
        return classes;
    }
}
/**
 * TR: Material component'leri register eder.
 * EN: Registers Material components.
 *
 * @example
 * ```typescript
 * import { MatInputModule } from '@angular/material/input';
 * import { MatSelectModule } from '@angular/material/select';
 *
 * registerMaterialComponents({
 *   matInput: MatInputComponent,
 *   matSelect: MatSelectComponent,
 *   // ...
 * });
 * ```
 */
function registerMaterialComponents(adapter, components) {
    if (components.matInput) {
        adapter['componentMap']['string'] = components.matInput;
        adapter['componentMap']['email'] = components.matInput;
        adapter['componentMap']['url'] = components.matInput;
        adapter['componentMap']['phone'] = components.matInput;
        adapter['componentMap']['password'] = components.matInput;
        adapter['componentMap']['number'] = components.matInput;
        adapter['componentMap']['textarea'] = components.matInput;
    }
    if (components.matSelect) {
        adapter['componentMap']['select'] = components.matSelect;
    }
    if (components.matCheckbox) {
        adapter['componentMap']['boolean'] = components.matCheckbox;
    }
    if (components.matDatepicker) {
        adapter['componentMap']['date'] = components.matDatepicker;
    }
    if (components.matChips) {
        adapter['componentMap']['multiselect'] = components.matChips;
    }
}

/**
 * TR: PrimeNG adaptörü.
 * EN: PrimeNG adapter.
 *
 * @example
 * ```typescript
 * const primeAdapter = new PrimeNGUIAdapter({
 *   floatLabel: true,
 *   size: 'large'
 * });
 * ```
 */
class PrimeNGUIAdapter extends BaseUIAdapter {
    name = 'primeng';
    constructor(config = {}) {
        super({
            library: 'primeng',
            classPrefix: 'p',
            labelPosition: config.floatLabel ? 'floating' : 'top',
            errorDisplay: 'below',
            animations: true,
            ...config
        });
    }
    /**
     * TR: PrimeNG için field class'ları.
     * EN: Field classes for PrimeNG.
     */
    getFieldClasses(context) {
        const classes = super.getFieldClasses(context);
        const primeConfig = this.config;
        classes.push('p-inputtext');
        if (primeConfig.size) {
            classes.push(`p-inputtext-${primeConfig.size}`);
        }
        if (primeConfig.filled) {
            classes.push('p-filled');
        }
        if (context.state.error()) {
            classes.push('ng-invalid', 'ng-dirty');
        }
        return classes;
    }
    /**
     * TR: PrimeNG wrapper class'ları.
     * EN: PrimeNG wrapper classes.
     */
    getWrapperClasses(context) {
        const classes = super.getWrapperClasses(context);
        const primeConfig = this.config;
        classes.push('p-field');
        if (primeConfig.floatLabel) {
            classes.push('p-float-label');
        }
        return classes;
    }
    /**
     * TR: PrimeNG bağımlılıklarını kontrol eder.
     * EN: Checks PrimeNG dependencies.
     */
    checkDependencies() {
        try {
            require('primeng/inputtext');
            return true;
        }
        catch {
            console.warn('Zignal: primeng paketi bulunamadı. ' +
                'PrimeNG adaptörünü kullanmak için: npm install primeng');
            return false;
        }
    }
}
/**
 * TR: PrimeNG component'leri register eder.
 * EN: Registers PrimeNG components.
 */
function registerPrimeNGComponents(adapter, components) {
    if (components.inputText) {
        adapter['componentMap']['string'] = components.inputText;
        adapter['componentMap']['email'] = components.inputText;
        adapter['componentMap']['url'] = components.inputText;
        adapter['componentMap']['phone'] = components.inputText;
    }
    if (components.inputNumber) {
        adapter['componentMap']['number'] = components.inputNumber;
    }
    if (components.inputTextarea) {
        adapter['componentMap']['textarea'] = components.inputTextarea;
    }
    if (components.password) {
        adapter['componentMap']['password'] = components.password;
    }
    if (components.dropdown) {
        adapter['componentMap']['select'] = components.dropdown;
    }
    if (components.multiSelect) {
        adapter['componentMap']['multiselect'] = components.multiSelect;
    }
    if (components.checkbox) {
        adapter['componentMap']['boolean'] = components.checkbox;
    }
    if (components.calendar) {
        adapter['componentMap']['date'] = components.calendar;
    }
    if (components.colorPicker) {
        adapter['componentMap']['color'] = components.colorPicker;
    }
    if (components.fileUpload) {
        adapter['componentMap']['file'] = components.fileUpload;
    }
}

/**
 * @fileoverview
 * TR: UI adaptör registry ve dependency injection token'ları.
 * EN: UI adapter registry and dependency injection tokens.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: UI adaptör injection token.
 * EN: UI adapter injection token.
 *
 * @example
 * ```typescript
 * // app.config.ts
 * import { provideUIAdapter, MaterialUIAdapter } from '@biyonik/zignal';
 *
 * export const appConfig = {
 *   providers: [
 *     provideUIAdapter(new MaterialUIAdapter({ appearance: 'outline' }))
 *   ]
 * };
 * ```
 */
const UI_ADAPTER = new InjectionToken('ZIGNAL_UI_ADAPTER', {
    providedIn: 'root',
    factory: () => nativeAdapter
});
/**
 * TR: UI adaptör provider fonksiyonu.
 * EN: UI adapter provider function.
 */
function provideUIAdapter(adapter) {
    return {
        provide: UI_ADAPTER,
        useValue: adapter
    };
}
/**
 * TR: UI adaptör factory fonksiyonu.
 * EN: UI adapter factory function.
 */
function provideUIAdapterFactory(factory) {
    return {
        provide: UI_ADAPTER,
        useFactory: factory
    };
}
/**
 * TR: UI adaptör registry servisi.
 * EN: UI adapter registry service.
 */
class UIAdapterRegistry {
    adapters = new Map();
    currentAdapter;
    constructor() {
        // Register native adapter by default
        this.registerAdapter(nativeAdapter);
        this.currentAdapter = nativeAdapter;
    }
    /**
     * TR: Adaptör kaydet.
     * EN: Register adapter.
     */
    registerAdapter(adapter) {
        this.adapters.set(adapter.name, adapter);
    }
    /**
     * TR: Aktif adaptörü değiştir.
     * EN: Change active adapter.
     */
    useAdapter(library) {
        const adapter = this.adapters.get(library);
        if (adapter) {
            if (adapter.checkDependencies?.() ?? true) {
                this.currentAdapter = adapter;
                adapter.initialize?.();
                return true;
            }
        }
        return false;
    }
    /**
     * TR: Aktif adaptörü döner.
     * EN: Returns active adapter.
     */
    getAdapter() {
        return this.currentAdapter;
    }
    /**
     * TR: Belirli bir adaptörü döner.
     * EN: Returns specific adapter.
     */
    getAdapterByName(library) {
        return this.adapters.get(library);
    }
    /**
     * TR: Kayıtlı tüm adaptörleri döner.
     * EN: Returns all registered adapters.
     */
    getRegisteredAdapters() {
        return Array.from(this.adapters.keys());
    }
    /**
     * TR: Adaptörün kullanılabilir olup olmadığını kontrol eder.
     * EN: Checks if adapter is available.
     */
    isAdapterAvailable(library) {
        const adapter = this.adapters.get(library);
        return adapter ? (adapter.checkDependencies?.() ?? true) : false;
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: UIAdapterRegistry, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }], ctorParameters: () => [] });
/**
 * TR: Aktif UI adaptörünü inject eder.
 * EN: Injects active UI adapter.
 *
 * @example
 * ```typescript
 * @Component({...})
 * class MyComponent {
 *   private adapter = injectUIAdapter();
 *
 *   getClasses(field: IField, state: FieldValue) {
 *     return this.adapter.getFieldClasses({ field, state });
 *   }
 * }
 * ```
 */
function injectUIAdapter() {
    return inject(UI_ADAPTER);
}

/**
 * @fileoverview
 * TR: UI adaptör sistemi barrel export dosyası.
 * EN: UI adapter system barrel export file.
 */
// Interfaces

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
// =============================================================================
// TR: Cross Validators - Hazır Validatorlar
// EN: Cross Validators - Ready-to-use Validators
// =============================================================================
/**
 * TR: Hazır cross-field validation pattern'leri.
 * EN: Ready-to-use cross-field validation patterns.
 */
const CrossValidators = {
    /**
     * TR: İki alanın eşleşmesini kontrol eder (örn: şifre onayı).
     * EN: Checks if two fields match (e.g., password confirmation).
     *
     * @example
     * ```typescript
     * CrossValidators.fieldsMatch('password', 'confirmPassword', 'Şifreler eşleşmiyor')
     * ```
     */
    fieldsMatch(field1, field2, message = 'Alanlar eşleşmiyor') {
        return {
            name: `${String(field1)}_${String(field2)}_match`,
            dependsOn: [field1, field2],
            errorFields: [field2],
            validate: (values) => {
                if (values[field1] !== values[field2]) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: Şifre eşleştirmesi için özel validator.
     * EN: Special validator for password matching.
     */
    passwordMatch(passwordField = 'password', confirmField = 'confirmPassword', message = 'Şifreler eşleşmiyor') {
        return this.fieldsMatch(passwordField, confirmField, message);
    },
    /**
     * TR: Email eşleştirmesi için özel validator.
     * EN: Special validator for email matching.
     */
    emailMatch(emailField = 'email', confirmField = 'confirmEmail', message = 'E-posta adresleri eşleşmiyor') {
        return this.fieldsMatch(emailField, confirmField, message);
    },
    /**
     * TR: Tarih aralığı validasyonu (başlangıç < bitiş).
     * EN: Date range validation (start < end).
     *
     * @example
     * ```typescript
     * CrossValidators.dateRange('startDate', 'endDate', 'Başlangıç tarihi bitiş tarihinden önce olmalı')
     * ```
     */
    dateRange(startField, endField, message = 'Başlangıç tarihi bitiş tarihinden önce olmalıdır') {
        return {
            name: `${String(startField)}_${String(endField)}_dateRange`,
            dependsOn: [startField, endField],
            errorFields: [endField],
            validate: (values) => {
                const start = values[startField];
                const end = values[endField];
                if (!start || !end)
                    return null; // Boş değerler valid
                // @ts-ignore
                const startDate = start instanceof Date ? start : new Date(start);
                // @ts-ignore
                const endDate = end instanceof Date ? end : new Date(end);
                if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                    return null; // Geçersiz tarihler ayrı validasyonla kontrol edilir
                }
                if (startDate >= endDate) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: Sayı aralığı validasyonu (min < max).
     * EN: Number range validation (min < max).
     */
    numberRange(minField, maxField, message = 'Minimum değer maksimum değerden küçük olmalıdır') {
        return {
            name: `${String(minField)}_${String(maxField)}_numberRange`,
            dependsOn: [minField, maxField],
            errorFields: [maxField],
            validate: (values) => {
                const min = values[minField];
                const max = values[maxField];
                if (min == null || max == null)
                    return null;
                if (min >= max) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: En az birinin dolu olması gerektiğini kontrol eder.
     * EN: Checks that at least one field is filled.
     *
     * @example
     * ```typescript
     * CrossValidators.atLeastOne(['phone', 'email'], 'Telefon veya e-posta girilmelidir')
     * ```
     */
    atLeastOne(fields, message = 'En az bir alan doldurulmalıdır') {
        return {
            name: `atLeastOne_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const hasValue = fields.some(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                });
                return hasValue ? null : message;
            }
        };
    },
    /**
     * TR: Tüm alanların dolu olması gerektiğini kontrol eder.
     * EN: Checks that all fields are filled.
     */
    allRequired(fields, message = 'Tüm alanlar doldurulmalıdır') {
        return {
            name: `allRequired_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const allFilled = fields.every(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                });
                return allFilled ? null : message;
            }
        };
    },
    /**
     * TR: Mutual exclusion - sadece biri dolu olabilir.
     * EN: Mutual exclusion - only one can be filled.
     */
    mutuallyExclusive(fields, message = 'Bu alanlardan sadece biri doldurulabilir') {
        return {
            name: `mutuallyExclusive_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const filledCount = fields.filter(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                }).length;
                return filledCount > 1 ? message : null;
            }
        };
    },
    /**
     * TR: Koşullu zorunluluk - bir alan doluysa diğeri de zorunlu.
     * EN: Conditional requirement - if one field is filled, another is required.
     *
     * @example
     * ```typescript
     * CrossValidators.requiredIf('hasCompany', true, 'companyName', 'Şirket adı zorunludur')
     * ```
     */
    requiredIf(triggerField, triggerValue, requiredField, message = 'Bu alan zorunludur') {
        return {
            name: `requiredIf_${String(triggerField)}_${String(requiredField)}`,
            dependsOn: [triggerField, requiredField],
            errorFields: [requiredField],
            validate: (values) => {
                if (values[triggerField] !== triggerValue) {
                    return null; // Koşul sağlanmadıysa valid
                }
                const val = values[requiredField];
                if (val == null)
                    return message;
                if (typeof val === 'string' && val.trim().length === 0)
                    return message;
                if (Array.isArray(val) && val.length === 0)
                    return message;
                return null;
            }
        };
    },
    /**
     * TR: Koşullu zorunluluk - fonksiyon ile.
     * EN: Conditional requirement - with function.
     */
    requiredWhen(condition, requiredField, message = 'Bu alan zorunludur') {
        return {
            name: `requiredWhen_${String(requiredField)}`,
            dependsOn: [requiredField],
            errorFields: [requiredField],
            when: condition,
            validate: (values) => {
                const val = values[requiredField];
                if (val == null)
                    return message;
                if (typeof val === 'string' && val.trim().length === 0)
                    return message;
                if (Array.isArray(val) && val.length === 0)
                    return message;
                return null;
            }
        };
    },
    /**
     * TR: Toplam değer kontrolü (örn: yüzdeler toplamı 100 olmalı).
     * EN: Sum validation (e.g., percentages must sum to 100).
     */
    sumEquals(fields, targetSum, message = `Toplam ${targetSum} olmalıdır`) {
        return {
            name: `sumEquals_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const sum = fields.reduce((acc, field) => {
                    const val = values[field];
                    return acc + (typeof val === 'number' ? val : 0);
                }, 0);
                return Math.abs(sum - targetSum) < 0.0001 ? null : message;
            }
        };
    },
    /**
     * TR: Benzersizlik kontrolü - alanlar farklı değerlere sahip olmalı.
     * EN: Uniqueness check - fields must have different values.
     */
    allDifferent(fields, message = 'Tüm alanlar farklı değerlere sahip olmalıdır') {
        return {
            name: `allDifferent_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const nonEmptyValues = fields
                    .map(f => values[f])
                    .filter(v => v != null && v !== '');
                const uniqueValues = new Set(nonEmptyValues.map(v => JSON.stringify(v)));
                return uniqueValues.size === nonEmptyValues.length ? null : message;
            }
        };
    },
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
    custom(name, dependsOn, validate, options = {}) {
        return {
            name,
            dependsOn,
            errorFields: options.errorFields,
            when: options.when,
            validate
        };
    }
};
// =============================================================================
// TR: Cross Validation Runner
// EN: Cross Validation Runner
// =============================================================================
/**
 * TR: Cross-field validasyonlarını çalıştıran yardımcı sınıf.
 * EN: Helper class that runs cross-field validations.
 */
class CrossValidationRunner {
    validators;
    constructor(validators) {
        this.validators = validators;
    }
    /**
     * TR: Tüm cross-field validasyonlarını çalıştırır.
     * EN: Runs all cross-field validations.
     */
    validate(values) {
        const errors = {};
        let valid = true;
        for (const validator of this.validators) {
            // Conditional check
            if (validator.when && !validator.when(values)) {
                continue;
            }
            const error = validator.validate(values);
            if (error) {
                valid = false;
                errors[validator.name] = error;
            }
        }
        return { valid, errors };
    }
    /**
     * TR: Belirli alanlara ait validasyonları çalıştırır.
     * EN: Runs validations for specific fields.
     */
    validateFields(values, changedFields) {
        const errors = {};
        let valid = true;
        for (const validator of this.validators) {
            // Check if this validator depends on any of the changed fields
            const isAffected = validator.dependsOn.some(f => changedFields.includes(f));
            if (!isAffected)
                continue;
            // Conditional check
            if (validator.when && !validator.when(values)) {
                continue;
            }
            const error = validator.validate(values);
            if (error) {
                valid = false;
                errors[validator.name] = error;
            }
        }
        return { valid, errors };
    }
    /**
     * TR: Validator listesine yeni validator ekler.
     * EN: Adds new validator to the list.
     */
    addValidator(validator) {
        this.validators.push(validator);
    }
    /**
     * TR: Validator'ı isimle kaldırır.
     * EN: Removes validator by name.
     */
    removeValidator(name) {
        const index = this.validators.findIndex(v => v.name === name);
        if (index > -1) {
            this.validators.splice(index, 1);
            return true;
        }
        return false;
    }
}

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
// =============================================================================
// TR: Core - Temel yapılar
// EN: Core - Base structures
// =============================================================================

/**
 * Generated bundle index. Do not edit.
 */

export { ArrayField, AsyncValidator, BaseField, BaseUIAdapter, BooleanField, ColorField, CrossValidationRunner, CrossValidators, DateField, DependencyPatterns, DependencyResolver, EN_MESSAGES, EmailField, FIELD_REGISTRY, FileField, FormPersistence, FormSchema, GroupField, I18nService, JsonField, MaterialUIAdapter, MultiselectField, NativeUIAdapter, NumberField, PasswordField, PhoneField, PrimeNGUIAdapter, SchemaFactory, SelectField, StringField, TRValidators, TR_MESSAGES, TextareaField, UIAdapterRegistry, UI_ADAPTER, UrlField, ZgAutoFieldComponent, ZgErrorsComponent, ZgFieldDirective, ZgFormDirective, ZgFormRendererComponent, ZgNativeArrayComponent, ZgNativeGroupComponent, addMessages, clearAllZignalPersistence, createAsyncValidator, createEmailValidator, createFormGroup, createFormPersistence, createFormSchema, createUniquenessValidator, createUsernameValidator, detectBrowserLocale, getI18n, getLocale, getRegisteredFieldTypes, injectUIAdapter, isFieldTypeRegistered, isValidTCKN, isValidTurkishIBAN, isValidTurkishPhone, isValidTurkishPlate, isValidTurkishPostalCode, isValidVKN, nativeAdapter, normalizeTurkishPhone, normalizedTurkishPhoneSchema, provideUIAdapter, provideUIAdapterFactory, registerFieldType, registerMaterialComponents, registerPrimeNGComponents, setLocale, t, tcknSchema, turkishIbanSchema, turkishPhoneSchema, turkishPlateSchema, turkishPostalCodeSchema, useAutoLocale, vknSchema, zodValidator };
//# sourceMappingURL=biyonik-zignal.mjs.map
