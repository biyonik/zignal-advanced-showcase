import { signal, computed } from '@angular/core';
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
export class BaseField {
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
            if (!zodResult.success) {
                return { success: false, error: zodResult.error.errors[0]?.message ?? 'Geçersiz değer' };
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmFzZS5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2Jhc2UuZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFDLE1BQU0sRUFBRSxRQUFRLEVBQUMsTUFBTSxlQUFlLENBQUM7QUFTL0M7Ozs7Ozs7Ozs7OztHQVlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0EyQ0c7QUFDSCxNQUFNLE9BQWdCLFNBQVM7SUFnRFA7SUFDQTtJQUNBO0lBeENwQjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09Bb0NHO0lBQ0gsWUFDb0IsSUFBWSxFQUNaLEtBQWEsRUFDYixTQUFzQixFQUFFO1FBRnhCLFNBQUksR0FBSixJQUFJLENBQVE7UUFDWixVQUFLLEdBQUwsS0FBSyxDQUFRO1FBQ2IsV0FBTSxHQUFOLE1BQU0sQ0FBa0I7SUFFNUMsQ0FBQztJQWlERDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BNkNHO0lBQ0gsV0FBVyxDQUFDLE9BQVc7UUFDbkIsTUFBTSxLQUFLLEdBQUcsTUFBTSxDQUFJLE9BQVksQ0FBQyxDQUFDO1FBQ3RDLE1BQU0sT0FBTyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUU5Qjs7Ozs7Ozs7V0FRRztRQUNILE1BQU0sZ0JBQWdCLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtZQUNuQyxNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEtBQUssRUFBRSxDQUFDLENBQUM7WUFFbkQsSUFBSSxDQUFDLFNBQVMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztnQkFDckIsT0FBTyxFQUFFLE9BQU8sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLFNBQVMsQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FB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QUFJLEVBQUUsVUFBVSxFQUFFLElBQUk7YUFDekI7U0FDSixDQUFDO0lBQ04sQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0EyQkc7SUFDSCxhQUFhLENBQUMsS0FBZTtRQUN6QixJQUFJLEtBQUssSUFBSSxJQUFJO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFDL0IsT0FBTyxJQUFJLENBQUMsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQy9CLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztPQStCRztJQUNPLGFBQWEsQ0FBc0IsTUFBUztRQUNsRCxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDdkIsT0FBTyxNQUFXLENBQUM7UUFDdkIsQ0FBQztRQUNELHVEQUF1RDtRQUN2RCxxREFBcUQ7UUFDckQsT0FBTyxNQUFNLENBQUMsUUFBUSxFQUFFLENBQUMsUUFBUSxFQUFrQixDQUFDO0lBQ3hELENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7c2lnbmFsLCBjb21wdXRlZH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQge3p9IGZyb20gJ3pvZCc7XG5pbXBvcnQge1xuICAgIElGaWVsZCxcbiAgICBGaWVsZENvbmZpZyxcbiAgICBGaWVsZFZhbHVlLFxuICAgIEltcG9ydFJlc3VsdFxufSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogVO+3v20gZm9ybSBhbGFuMSB077e/cmxlcmluaW4gdO+3v3JldGlsZGlcdTAwMWZpIHNveXV0IHRlbWVsIHMxbjFmLlxuICogSUZpZWxkIGFyYXnvt79677e/bu+3vyBpbXBsZW1lbnRlIGVkZXIgdmUgb3J0YWsgaV9sZXZzZWxsaVx1MDAxZmkgbWVya2V6aSBvbGFyYWsgc2FcdTAwMWZsYXIuXG4gKiBBbHQgczFuMWZsYXIgc2FkZWNlIGtlbmRpbGVyaW5lIO+3v3pn77e/IHNjaGVtYSgpIG1ldG9kdW51IGltcGxlbWVudGUgZWRlci5cbiAqXG4gKiBFTjogQWJzdHJhY3QgYmFzZSBjbGFzcyBmcm9tIHdoaWNoIGFsbCBmb3JtIGZpZWxkIHR5cGVzIGFyZSBkZXJpdmVkLlxuICogSW1wbGVtZW50cyB0aGUgSUZpZWxkIGludGVyZmFjZSBhbmQgcHJvdmlkZXMgY29tbW9uIGZ1bmN0aW9uYWxpdHkgY2VudHJhbGx5LlxuICogU3ViY2xhc3NlcyBvbmx5IGltcGxlbWVudCB0aGVpciBzcGVjaWZpYyBzY2hlbWEoKSBtZXRob2QuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IFTvt79tIFppZ25hbCBmb3JtIGFsYW5sYXIxbjFuIHRlbWVsIHMxbjFmMS5cbiAqIEJ1IGFic3RyYWN0IGNsYXNzLCBmb3JtIGFsYW5sYXIxIGnvt79pbiBnZXJla2xpIHTvt79tIG9ydGFrIGlfbGV2c2VsbGlcdTAwMWZpIHNhXHUwMDFmbGFyOlxuICpcbiAqIC0gKipSZWFrdGlmIFN0YXRlIFnvt79uZXRpbWkqKjogQW5ndWxhciBTaWduYWxzIGlsZSBmaW5lLWdyYWluZWQgcmVhY3Rpdml0eVxuICogLSAqKlZhbGlkYXN5b24qKjogWm9kIHNjaGVtYSBlbnRlZ3Jhc3lvbnUgaWxlIHR5cGUtc2FmZSBkb1x1MDAxZnJ1bGFtYVxuICogLSAqKlZlcmkgRO+3v27vt79f77e/be+3vyoqOiBJbXBvcnQvRXhwb3J0IGlfbGVtbGVyaSBp77e/aW4gc3RhbmRhcnQgbWV0b2RsYXJcbiAqIC0gKipVSSBTdW51bXUqKjogRGVcdTAwMWZlcmxlcmluIGt1bGxhbjFjMSBkb3N0dSBn77e/c3RlcmltaVxuICpcbiAqIEFsdCBzMW4xZmxhciAoU3RyaW5nRmllbGQsIE51bWJlckZpZWxkIHZiLikgc2FkZWNlIGBzY2hlbWEoKWAgbWV0b2R1bnVcbiAqIG92ZXJyaWRlIGVkZXJlayBrZW5kaSB2YWxpZGFzeW9uIGt1cmFsbGFyMW4xIHRhbjFtbGFyLlxuICpcbiAqIEVOOiBCYXNlIGNsYXNzIGZvciBhbGwgWmlnbmFsIGZvcm0gZmllbGRzLlxuICogVGhpcyBhYnN0cmFjdCBjbGFzcyBwcm92aWRlcyBhbGwgY29tbW9uIGZ1bmN0aW9uYWxpdHkgcmVxdWlyZWQgZm9yIGZvcm0gZmllbGRzOlxuICpcbiAqIC0gKipSZWFjdGl2ZSBTdGF0ZSBNYW5hZ2VtZW50Kio6IEZpbmUtZ3JhaW5lZCByZWFjdGl2aXR5IHdpdGggQW5ndWxhciBTaWduYWxzXG4gKiAtICoqVmFsaWRhdGlvbioqOiBUeXBlLXNhZmUgdmFsaWRhdGlvbiB3aXRoIFpvZCBzY2hlbWEgaW50ZWdyYXRpb25cbiAqIC0gKipEYXRhIFRyYW5zZm9ybWF0aW9uKio6IFN0YW5kYXJkIG1ldGhvZHMgZm9yIEltcG9ydC9FeHBvcnQgb3BlcmF0aW9uc1xuICogLSAqKlVJIFByZXNlbnRhdGlvbioqOiBVc2VyLWZyaWVuZGx5IGRpc3BsYXkgb2YgdmFsdWVzXG4gKlxuICogU3ViY2xhc3NlcyAoU3RyaW5nRmllbGQsIE51bWJlckZpZWxkLCBldGMuKSBvbmx5IG92ZXJyaWRlIHRoZSBgc2NoZW1hKClgIG1ldGhvZFxuICogdG8gZGVmaW5lIHRoZWlyIG93biB2YWxpZGF0aW9uIHJ1bGVzLlxuICpcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IEFsYW4xbiB0YV8xZDFcdTAwMWYxIHZlcmkgdGlwaSAoc3RyaW5nLCBudW1iZXIsIERhdGUgdmIuKVxuICogICAgICAgICAgICAgICBFTjogRGF0YSB0eXBlIGhlbGQgYnkgdGhlIGZpZWxkIChzdHJpbmcsIG51bWJlciwgRGF0ZSwgZXRjLilcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gWWVuaSBiaXIgZmllbGQgdGlwaSBvbHVfdHVybWFcbiAqIGNsYXNzIEVtYWlsRmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8c3RyaW5nPiB7XG4gKiAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gKiAgICAgY29uc3QgYmFzZSA9IHouc3RyaW5nKCkuZW1haWwoJ0dl77e/ZXJsaSBiaXIgZS1wb3N0YSBnaXJpbml6Jyk7XG4gKiAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcbiAqICAgfVxuICogfVxuICpcbiAqIC8vIEt1bGxhbjFtXG4gKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IEVtYWlsRmllbGQoJ2VtYWlsJywgJ0UtcG9zdGEgQWRyZXNpJywgeyByZXF1aXJlZDogdHJ1ZSB9KTtcbiAqIGNvbnN0IHN0YXRlID0gZW1haWxGaWVsZC5jcmVhdGVWYWx1ZSgnJyk7XG4gKlxuICogc3RhdGUudmFsdWUuc2V0KCd0ZXN0QGV4YW1wbGUuY29tJyk7XG4gKiBjb25zb2xlLmxvZyhzdGF0ZS52YWxpZCgpKTsgLy8gdHJ1ZVxuICogYGBgXG4gKi9cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBCYXNlRmllbGQ8VD4gaW1wbGVtZW50cyBJRmllbGQ8VD4ge1xuICAgIC8qKlxuICAgICAqIFRSOiBBbGFuIHTvt79yMW4xIGJlbGlydGVuIHNhYml0IGRlXHUwMDFmZXIuXG4gICAgICogQWx0IHMxbjFmbGFyIHRhcmFmMW5kYW4gb3ZlcnJpZGUgZWRpbG1lbGlkaXIuXG4gICAgICpcbiAgICAgKiBFTjogQ29uc3RhbnQgdmFsdWUgaW5kaWNhdGluZyB0aGUgZmllbGQgdHlwZS5cbiAgICAgKiBTaG91bGQgYmUgb3ZlcnJpZGRlbiBieSBzdWJjbGFzc2VzLlxuICAgICAqL1xuICAgIGFic3RyYWN0IHJlYWRvbmx5IHR5cGU6IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiBCYXNlRmllbGQgY29uc3RydWN0b3InMS4gVO+3v20gZmllbGQnbGFyIGnvt79pbiBvcnRhayBiYV9sYXRtYSBpX2xlbWxlcmluaSB5YXBhci5cbiAgICAgKlxuICAgICAqIEVOOiBCYXNlRmllbGQgY29uc3RydWN0b3IuIFBlcmZvcm1zIGNvbW1vbiBpbml0aWFsaXphdGlvbiBmb3IgYWxsIGZpZWxkcy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4xbiBiZW56ZXJzaXogdGFuMW1sYXkxYzFzMS4gRm9ybSBzdGF0ZSdpbmRlIGtleSBvbGFyYWsga3VsbGFuMWwxci5cbiAgICAgKiAgICAgICAgICAgICAgIGNhbWVsQ2FzZSBmb3JtYXQxbmRhIG9sbWFsMSAo77e/cm46ICdmaXJzdE5hbWUnLCAnZW1haWxBZGRyZXNzJykuXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkLiBVc2VkIGFzIGtleSBpbiBmb3JtIHN0YXRlLlxuICAgICAqICAgICAgICAgICAgICAgU2hvdWxkIGJlIGluIGNhbWVsQ2FzZSBmb3JtYXQgKGUuZy4sICdmaXJzdE5hbWUnLCAnZW1haWxBZGRyZXNzJykuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuMWMxIGFyYXnvt79677e/bmRlIGfvt79zdGVyaWxlY2VrIGV0aWtldC5cbiAgICAgKiAgICAgICAgICAgICAgICBJbnB1dCDvt79zdO+3v25kZSwgdGFibG8gYmFfbDFcdTAwMWYxbmRhIHZleWEgaGF0YSBtZXNhamxhcjFuZGEga3VsbGFuMWwxci5cbiAgICAgKiAgICAgICAgICAgICAgICBFTjogTGFiZWwgdG8gYmUgZGlzcGxheWVkIGluIHVzZXIgaW50ZXJmYWNlLlxuICAgICAqICAgICAgICAgICAgICAgIFVzZWQgYWJvdmUgaW5wdXRzLCBpbiB0YWJsZSBoZWFkZXJzLCBvciBpbiBlcnJvciBtZXNzYWdlcy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBjb25maWcgLSBUUjogT3BzaXlvbmVsIGFsYW4geWFwMWxhbmQxcm1hczEuXG4gICAgICogICAgICAgICAgICAgICAgIHJlcXVpcmVkLCBoaW50LCBwbGFjZWhvbGRlciBnaWJpIG9ydGFrIGF5YXJsYXIxIGnvt79lcmlyLlxuICAgICAqICAgICAgICAgICAgICAgICBFTjogT3B0aW9uYWwgZmllbGQgY29uZmlndXJhdGlvbi5cbiAgICAgKiAgICAgICAgICAgICAgICAgQ29udGFpbnMgY29tbW9uIHNldHRpbmdzIGxpa2UgcmVxdWlyZWQsIGhpbnQsIHBsYWNlaG9sZGVyLlxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogY2xhc3MgQ3VzdG9tRmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8c3RyaW5nPiB7XG4gICAgICogICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGxhYmVsOiBzdHJpbmcsIGNvbmZpZz86IEZpZWxkQ29uZmlnKSB7XG4gICAgICogICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgICAqICAgfVxuICAgICAqXG4gICAgICogICBzY2hlbWEoKSB7IHJldHVybiB6LnN0cmluZygpOyB9XG4gICAgICogfVxuICAgICAqXG4gICAgICogY29uc3QgZmllbGQgPSBuZXcgQ3VzdG9tRmllbGQoJ3VzZXJuYW1lJywgJ0t1bGxhbjFjMSBBZDEnLCB7XG4gICAgICogICByZXF1aXJlZDogdHJ1ZSxcbiAgICAgKiAgIHBsYWNlaG9sZGVyOiAnam9obmRvZScsXG4gICAgICogICBoaW50OiAnRW4gYXogMyBrYXJha3RlciBvbG1hbDFkMXInXG4gICAgICogfSk7XG4gICAgICogYGBgXG4gICAgICovXG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIHB1YmxpYyByZWFkb25seSBuYW1lOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyByZWFkb25seSBsYWJlbDogc3RyaW5nLFxuICAgICAgICBwdWJsaWMgcmVhZG9ubHkgY29uZmlnOiBGaWVsZENvbmZpZyA9IHt9XG4gICAgKSB7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEFsdCBzMW4xZmxhciB0YXJhZjFuZGFuIGltcGxlbWVudGUgZWRpbG1lc2kgWk9SVU5MVSBvbGFuIGFic3RyYWN0IG1ldG9kLlxuICAgICAqIEhlciBhbGFuIHRpcGksIGtlbmRpIHZlcmkgeWFwMXMxbmEgdXlndW4gWm9kIHZhbGlkYXN5b24gX2VtYXMxbjEgYnVyYWRhIHRhbjFtbGFyLlxuICAgICAqXG4gICAgICogQnUgbWV0b2R1biBk77e/bmTvt79yZO+3v1x1MDAxZu+3vyBfZW1hOlxuICAgICAqIC0gUnVudGltZSdkYSB2ZXJpIHZhbGlkYXN5b251IGnvt79pbiBrdWxsYW4xbDFyXG4gICAgICogLSBUeXBlU2NyaXB0IHRpcCDvt78xa2FyMW0xIHNhXHUwMDFmbGFyXG4gICAgICogLSBIYXRhIG1lc2FqbGFyMSDvt79yZXRpclxuICAgICAqXG4gICAgICogRU46IEFic3RyYWN0IG1ldGhvZCB0aGF0IE1VU1QgYmUgaW1wbGVtZW50ZWQgYnkgc3ViY2xhc3Nlcy5cbiAgICAgKiBFYWNoIGZpZWxkIHR5cGUgZGVmaW5lcyB0aGUgWm9kIHZhbGlkYXRpb24gc2NoZW1hIGFwcHJvcHJpYXRlIGZvciBpdHMgZGF0YSBzdHJ1Y3R1cmUgaGVyZS5cbiAgICAgKlxuICAgICAqIFRoZSBzY2hlbWEgcmV0dXJuZWQgYnkgdGhpcyBtZXRob2Q6XG4gICAgICogLSBJcyB1c2VkIGZvciBydW50aW1lIGRhdGEgdmFsaWRhdGlvblxuICAgICAqIC0gUHJvdmlkZXMgVHlwZVNjcmlwdCB0eXBlIGluZmVyZW5jZVxuICAgICAqIC0gR2VuZXJhdGVzIGVycm9yIG1lc3NhZ2VzXG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogWm9kIF9lbWFzMS4gVmFsaWRhc3lvbiBrdXJhbGxhcjEgdmUgaGF0YSBtZXNhamxhcjEgae+3v2VyaXIuXG4gICAgICogICAgICAgICAgRU46IFpvZCBzY2hlbWEuIENvbnRhaW5zIHZhbGlkYXRpb24gcnVsZXMgYW5kIGVycm9yIG1lc3NhZ2VzLlxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogLy8gU3RyaW5nRmllbGQgae+3v2luXG4gICAgICogc2NoZW1hKCk6IHouWm9kVHlwZTxzdHJpbmc+IHtcbiAgICAgKiAgIGxldCBiYXNlID0gei5zdHJpbmcoKTtcbiAgICAgKlxuICAgICAqICAgaWYgKHRoaXMubWluTGVuZ3RoKSB7XG4gICAgICogICAgIGJhc2UgPSBiYXNlLm1pbih0aGlzLm1pbkxlbmd0aCwgYEVuIGF6ICR7dGhpcy5taW5MZW5ndGh9IGthcmFrdGVyYCk7XG4gICAgICogICB9XG4gICAgICpcbiAgICAgKiAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XG4gICAgICogfVxuICAgICAqXG4gICAgICogLy8gTnVtYmVyRmllbGQgae+3v2luXG4gICAgICogc2NoZW1hKCk6IHouWm9kVHlwZTxudW1iZXI+IHtcbiAgICAgKiAgIGxldCBiYXNlID0gei5udW1iZXIoKTtcbiAgICAgKlxuICAgICAqICAgaWYgKHRoaXMubWluICE9PSB1bmRlZmluZWQpIHtcbiAgICAgKiAgICAgYmFzZSA9IGJhc2UubWluKHRoaXMubWluKTtcbiAgICAgKiAgIH1cbiAgICAgKlxuICAgICAqICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcbiAgICAgKiB9XG4gICAgICogYGBgXG4gICAgICovXG4gICAgYWJzdHJhY3Qgc2NoZW1hKCk6IHouWm9kVHlwZTxUPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBBbGFuIGnvt79pbiByZWFrdGlmIHN0YXRlIG5lc25lc2luaSAoRmllbGRWYWx1ZSkgb2x1X3R1cnVyIHZlIGTvt79uZO+3v3Lvt79yLlxuICAgICAqXG4gICAgICogQnUgbWV0b2QgQW5ndWxhciBTaWduYWxzIGt1bGxhbmFyYWsgX3UgeWFwMXkxIG9sdV90dXJ1cjpcbiAgICAgKiAtIGB2YWx1ZWA6IFlhejFsYWJpbGlyIHNpbnlhbCAtIGFsYW4xbiBhbmwxayBkZVx1MDAxZmVyaVxuICAgICAqIC0gYHRvdWNoZWRgOiBZYXoxbGFiaWxpciBzaW55YWwgLSBrdWxsYW4xYzEgZXRraWxlX2ltIGR1cnVtdVxuICAgICAqIC0gYGVycm9yYDogQ29tcHV0ZWQgc2lueWFsIC0gdmFsaWRhc3lvbiBoYXRhIG1lc2FqMSAoc2FkZWNlIHRvdWNoZWQgaXNlKVxuICAgICAqIC0gYHZhbGlkYDogQ29tcHV0ZWQgc2lueWFsIC0gZ2Xvt79lcmxpbGlrIGR1cnVtdSAodG91Y2hlZCdkYW4gYmFcdTAwMWYxbXMxeilcbiAgICAgKlxuICAgICAqIEVOOiBDcmVhdGVzIGFuZCByZXR1cm5zIHRoZSByZWFjdGl2ZSBzdGF0ZSBvYmplY3QgKEZpZWxkVmFsdWUpIGZvciB0aGUgZmllbGQuXG4gICAgICpcbiAgICAgKiBUaGlzIG1ldGhvZCBjcmVhdGVzIHRoZSBmb2xsb3dpbmcgc3RydWN0dXJlIHVzaW5nIEFuZ3VsYXIgU2lnbmFsczpcbiAgICAgKiAtIGB2YWx1ZWA6IFdyaXRhYmxlIHNpZ25hbCAtIGN1cnJlbnQgdmFsdWUgb2YgdGhlIGZpZWxkXG4gICAgICogLSBgdG91Y2hlZGA6IFdyaXRhYmxlIHNpZ25hbCAtIHVzZXIgaW50ZXJhY3Rpb24gc3RhdHVzXG4gICAgICogLSBgZXJyb3JgOiBDb21wdXRlZCBzaWduYWwgLSB2YWxpZGF0aW9uIGVycm9yIG1lc3NhZ2UgKG9ubHkgaWYgdG91Y2hlZClcbiAgICAgKiAtIGB2YWxpZGA6IENvbXB1dGVkIHNpZ25hbCAtIHZhbGlkaXR5IHN0YXR1cyAoaW5kZXBlbmRlbnQgb2YgdG91Y2hlZClcbiAgICAgKlxuICAgICAqIEBwYXJhbSBpbml0aWFsIC0gVFI6IEJhX2xhbmcx77e/IGRlXHUwMDFmZXJpLiBCZWxpcnRpbG1lenNlIHVuZGVmaW5lZCBrdWxsYW4xbDFyLlxuICAgICAqICAgICAgICAgICAgICAgICAgRU46IEluaXRpYWwgdmFsdWUuIFVzZXMgdW5kZWZpbmVkIGlmIG5vdCBzcGVjaWZpZWQuXG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogU2lnbmFsIHRhYmFubDEgcmVha3RpZiBhbGFuIHN0YXRlJ2lcbiAgICAgKiAgICAgICAgICBFTjogU2lnbmFsLWJhc2VkIHJlYWN0aXZlIGZpZWxkIHN0YXRlXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IFN0cmluZ0ZpZWxkKCdlbWFpbCcsICdFLXBvc3RhJyk7XG4gICAgICogY29uc3Qgc3RhdGUgPSBlbWFpbEZpZWxkLmNyZWF0ZVZhbHVlKCcnKTtcbiAgICAgKlxuICAgICAqIC8vIFVJJ2RhIGlucHV0IGRlXHUwMDFmaV90aVx1MDAxZmluZGVcbiAgICAgKiBzdGF0ZS52YWx1ZS5zZXQoaW5wdXRFbGVtZW50LnZhbHVlKTtcbiAgICAgKlxuICAgICAqIC8vIEJsdXIgZXZlbnQnaW5kZSB0b3VjaGVkIGlfYXJldGxlXG4gICAgICogc3RhdGUudG91Y2hlZC5zZXQodHJ1ZSk7XG4gICAgICpcbiAgICAgKiAvLyBUZW1wbGF0ZSdkZSBlcnJvciBn77e/c3RlclxuICAgICAqIEBpZiAoc3RhdGUuZXJyb3IoKSkge1xuICAgICAqICAgPG1hdC1lcnJvcj57eyBzdGF0ZS5lcnJvcigpIH19PC9tYXQtZXJyb3I+XG4gICAgICogfVxuICAgICAqXG4gICAgICogLy8gRm9ybSBzdWJtaXQg77e/bmNlc2kgdmFsaWQga29udHJvbFxuICAgICAqIGlmICghc3RhdGUudmFsaWQoKSkge1xuICAgICAqICAgc3RhdGUudG91Y2hlZC5zZXQodHJ1ZSk7IC8vIEhhdGFsYXIxIGfvt79zdGVyXG4gICAgICogICByZXR1cm47XG4gICAgICogfVxuICAgICAqIGBgYFxuICAgICAqL1xuICAgIGNyZWF0ZVZhbHVlKGluaXRpYWw/OiBUKTogRmllbGRWYWx1ZTxUPiB7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gc2lnbmFsPFQ+KGluaXRpYWwgYXMgVCk7XG4gICAgICAgIGNvbnN0IHRvdWNoZWQgPSBzaWduYWwoZmFsc2UpO1xuXG4gICAgICAgIC8qKlxuICAgICAgICAgKiBUUjogVmFsaWRhc3lvbiBzb251Y3VudSBoZXNhcGxheWFuIHNhZiAocHVyZSkgY29tcHV0ZWQgc2lueWFsLlxuICAgICAgICAgKiB0b3VjaGVkIGR1cnVtdW5kYW4gYmFcdTAwMWYxbXMxeiBvbGFyYWsgdmVyaW5pbiBnZe+3v2VybGlsaVx1MDAxZmluaSBrb250cm9sIGVkZXIuXG4gICAgICAgICAqIEhlciB2YWx1ZSBkZVx1MDAxZmlfaW1pbmRlIG90b21hdGlrIHllbmlkZW4gaGVzYXBsYW4xci5cbiAgICAgICAgICpcbiAgICAgICAgICogRU46IFB1cmUgY29tcHV0ZWQgc2lnbmFsIHRoYXQgY2FsY3VsYXRlcyB2YWxpZGF0aW9uIHJlc3VsdC5cbiAgICAgICAgICogQ2hlY2tzIGRhdGEgdmFsaWRpdHkgaW5kZXBlbmRlbnQgb2YgdG91Y2hlZCBzdGF0ZS5cbiAgICAgICAgICogQXV0b21hdGljYWxseSByZWNhbGN1bGF0ZWQgb24gZWFjaCB2YWx1ZSBjaGFuZ2UuXG4gICAgICAgICAqL1xuICAgICAgICBjb25zdCB2YWxpZGF0aW9uUmVzdWx0ID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgem9kUmVzdWx0ID0gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UodmFsdWUoKSk7XG5cbiAgICAgICAgICAgIGlmICghem9kUmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgICAgICAgICAgICByZXR1cm4geyBzdWNjZXNzOiBmYWxzZSwgZXJyb3I6IHpvZFJlc3VsdC5lcnJvci5lcnJvcnNbMF0/Lm1lc3NhZ2UgPz8gJ0dlw6dlcnNpeiBkZcSfZXInIH07XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIEN1c3RvbSB2YWxpZGF0b3IgY2hlY2tcbiAgICAgICAgICAgIGlmICh0aGlzLmNvbmZpZy5jdXN0b21WYWxpZGF0b3IpIHtcbiAgICAgICAgICAgICAgICBjb25zdCBjdXN0b21FcnJvciA9IHRoaXMuY29uZmlnLmN1c3RvbVZhbGlkYXRvcih2YWx1ZSgpKTtcbiAgICAgICAgICAgICAgICBpZiAoY3VzdG9tRXJyb3IpIHtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHsgc3VjY2VzczogZmFsc2UsIGVycm9yOiBjdXN0b21FcnJvciB9O1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgcmV0dXJuIHsgc3VjY2VzczogdHJ1ZSwgZXJyb3I6IG51bGwgfTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgLyoqXG4gICAgICAgICAqIFRSOiBHZe+3v2VybGlsaWsgZHVydW11IGNvbXB1dGVkIHNpbnlhbGkuXG4gICAgICAgICAqIFNhZGVjZSB2ZXJpbmluIHZhbGlkIG9sdXAgb2xtYWQxXHUwMDFmMW5hIGJha2FyLCB0b3VjaGVkIGR1cnVtdSDvt79uZW1zaXpkaXIuXG4gICAgICAgICAqIEZvcm0gc3VibWl0IGtvbnRyb2xsZXJpbmRlIGJ1IHNpZ25hbCBrdWxsYW4xbG1hbDFkMXIuXG4gICAgICAgICAqXG4gICAgICAgICAqIEVOOiBWYWxpZGl0eSBzdGF0dXMgY29tcHV0ZWQgc2lnbmFsLlxuICAgICAgICAgKiBPbmx5IGNoZWNrcyBpZiBkYXRhIGlzIHZhbGlkLCB0b3VjaGVkIHN0YXRlIGlzIGlycmVsZXZhbnQuXG4gICAgICAgICAqIFRoaXMgc2lnbmFsIHNob3VsZCBiZSB1c2VkIGZvciBmb3JtIHN1Ym1pdCBjaGVja3MuXG4gICAgICAgICAqL1xuICAgICAgICBjb25zdCB2YWxpZCA9IGNvbXB1dGVkKCgpID0+IHZhbGlkYXRpb25SZXN1bHQoKS5zdWNjZXNzKTtcblxuICAgICAgICAvKipcbiAgICAgICAgICogVFI6IEhhdGEgbWVzYWoxIGNvbXB1dGVkIHNpbnlhbGkuXG4gICAgICAgICAqIFNhZGVjZSB0b3VjaGVkPXRydWUgaXNlIGhhdGEgbWVzYWoxIGTvt79uZXIsIGFrc2kgaGFsZGUgbnVsbC5cbiAgICAgICAgICogQnUgc2F5ZWRlIGt1bGxhbjFjMSBoZW7vt796IHlhem1heWEgYmFfbGFtMV9rZW4gaGF0YSBn77e/cm1lei5cbiAgICAgICAgICpcbiAgICAgICAgICogRU46IEVycm9yIG1lc3NhZ2UgY29tcHV0ZWQgc2lnbmFsLlxuICAgICAgICAgKiBSZXR1cm5zIGVycm9yIG1lc3NhZ2Ugb25seSBpZiB0b3VjaGVkPXRydWUsIG90aGVyd2lzZSBudWxsLlxuICAgICAgICAgKiBUaGlzIHdheSB1c2VyIGRvZXNuJ3Qgc2VlIGVycm9ycyB3aGlsZSBzdGlsbCB0eXBpbmcuXG4gICAgICAgICAqL1xuICAgICAgICBjb25zdCBlcnJvciA9IGNvbXB1dGVkKCgpID0+IHtcbiAgICAgICAgICAgIC8vIFRSOiBEb2t1bnVsbWFkMXlzYSBoYXRhIGfvt79zdGVybWUgKFVYIGJlc3QgcHJhY3RpY2UpXG4gICAgICAgICAgICAvLyBFTjogRG9uJ3Qgc2hvdyBlcnJvciBpZiBub3QgdG91Y2hlZCAoVVggYmVzdCBwcmFjdGljZSlcbiAgICAgICAgICAgIGlmICghdG91Y2hlZCgpKSByZXR1cm4gbnVsbDtcblxuICAgICAgICAgICAgY29uc3QgcmVzdWx0ID0gdmFsaWRhdGlvblJlc3VsdCgpO1xuXG4gICAgICAgICAgICAvLyBUUjogVmVyaSBnZe+3v2VybGl5c2UgaGF0YSB5b2tcbiAgICAgICAgICAgIC8vIEVOOiBObyBlcnJvciBpZiBkYXRhIGlzIHZhbGlkXG4gICAgICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHJldHVybiBudWxsO1xuXG4gICAgICAgICAgICAvLyBUUjogMGxrIGhhdGEgbWVzYWoxbjEgZO+3v25cbiAgICAgICAgICAgIC8vIEVOOiBSZXR1cm4gZmlyc3QgZXJyb3IgbWVzc2FnZVxuICAgICAgICAgICAgcmV0dXJuIHZhbGlkYXRpb25SZXN1bHQoKS5lcnJvcjtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHt2YWx1ZSwgZXJyb3IsIHRvdWNoZWQsIHZhbGlkfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogSGFtIHZlcml5aSBrdWxsYW4xYzEgYXJhee+3v3rvt79uZGUgZ++3v3N0ZXJpbG1layDvt796ZXJlIGZvcm1hdGxhci5cbiAgICAgKiBUYWJsbyBo77e/Y3JlbGVyaSwg77e/emV0IGthcnRsYXIxIHZleWEgcmVhZG9ubHkgZ++3v3Lvt79u77e/bWxlcmRlIGt1bGxhbjFsMXIuXG4gICAgICpcbiAgICAgKiBWYXJzYXkxbGFuIGRhdnJhbjFfOlxuICAgICAqIC0gbnVsbC91bmRlZmluZWQg77e/IHRpcmUgKC0pIGlfYXJldGlcbiAgICAgKiAtIERpXHUwMDFmZXIgZGVcdTAwMWZlcmxlciDvt78gU3RyaW5nIGTvt79u77e/X++3v23vt79cbiAgICAgKlxuICAgICAqIEFsdCBzMW4xZmxhciBkYWhhIHNwZXNpZmlrIGZvcm1hdGxhbWEgae+3v2luIG92ZXJyaWRlIGVkZWJpbGlyLlxuICAgICAqXG4gICAgICogRU46IEZvcm1hdHMgcmF3IGRhdGEgZm9yIGRpc3BsYXkgaW4gdGhlIHVzZXIgaW50ZXJmYWNlLlxuICAgICAqIFVzZWQgaW4gdGFibGUgY2VsbHMsIHN1bW1hcnkgY2FyZHMsIG9yIHJlYWRvbmx5IHZpZXdzLlxuICAgICAqXG4gICAgICogRGVmYXVsdCBiZWhhdmlvcjpcbiAgICAgKiAtIG51bGwvdW5kZWZpbmVkIO+3vyBkYXNoICgtKSBjaGFyYWN0ZXJcbiAgICAgKiAtIE90aGVyIHZhbHVlcyDvt78gU3RyaW5nIGNvbnZlcnNpb25cbiAgICAgKlxuICAgICAqIFN1YmNsYXNzZXMgY2FuIG92ZXJyaWRlIGZvciBtb3JlIHNwZWNpZmljIGZvcm1hdHRpbmcuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogRm9ybWF0bGFuYWNhayBoYW0gZGVcdTAwMWZlclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBSYXcgdmFsdWUgdG8gZm9ybWF0XG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogS3VsbGFuMWMxIGRvc3R1IHN0cmluZyBn77e/c3RlcmltaVxuICAgICAqICAgICAgICAgIEVOOiBVc2VyLWZyaWVuZGx5IHN0cmluZyByZXByZXNlbnRhdGlvblxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogLy8gRGF0ZUZpZWxkIG92ZXJyaWRlIO+3v3JuZVx1MDAxZmlcbiAgICAgKiBwcmVzZW50KHZhbHVlOiBEYXRlIHwgbnVsbCk6IHN0cmluZyB7XG4gICAgICogICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcbiAgICAgKiAgIHJldHVybiBuZXcgSW50bC5EYXRlVGltZUZvcm1hdCgndHItVFInKS5mb3JtYXQodmFsdWUpO1xuICAgICAqIH1cbiAgICAgKlxuICAgICAqIC8vIEN1cnJlbmN5RmllbGQgb3ZlcnJpZGUg77e/cm5lXHUwMDFmaVxuICAgICAqIHByZXNlbnQodmFsdWU6IG51bWJlciB8IG51bGwpOiBzdHJpbmcge1xuICAgICAqICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XG4gICAgICogICByZXR1cm4gbmV3IEludGwuTnVtYmVyRm9ybWF0KCd0ci1UUicsIHtcbiAgICAgKiAgICAgc3R5bGU6ICdjdXJyZW5jeScsXG4gICAgICogICAgIGN1cnJlbmN5OiAnVFJZJ1xuICAgICAqICAgfSkuZm9ybWF0KHZhbHVlKTtcbiAgICAgKiB9XG4gICAgICogYGBgXG4gICAgICovXG4gICAgcHJlc2VudCh2YWx1ZTogVCB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcbiAgICAgICAgcmV0dXJuIFN0cmluZyh2YWx1ZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFV5Z3VsYW1hIGnvt79pIHZlcml5aSBkMV9hIGFrdGFyMW0gZm9ybWF0MW5hIGTvt79u77e/X3Tvt79y77e/ci5cbiAgICAgKiBBUEkgZ++3v25kZXJpbWksIEpTT04gZXhwb3J0IHZleWEgRXhjZWwgZXhwb3J0IGnvt79pbiBrdWxsYW4xbDFyLlxuICAgICAqXG4gICAgICogVmFyc2F5MWxhbiBkYXZyYW4xXyBkZVx1MDAxZmVyaSBvbGR1XHUwMDFmdSBnaWJpIGTvt79uZO+3v3Lvt79yLlxuICAgICAqIO+3v3plbCB0aXBsZXIgKERhdGUsIEZpbGUgdmIuKSBp77e/aW4gYWx0IHMxbjFmbGFyIG92ZXJyaWRlIGV0bWVsaWRpci5cbiAgICAgKlxuICAgICAqIEVOOiBDb252ZXJ0cyBpbi1hcHAgZGF0YSB0byBleHBvcnQgZm9ybWF0LlxuICAgICAqIFVzZWQgZm9yIEFQSSBzdWJtaXNzaW9uLCBKU09OIGV4cG9ydCwgb3IgRXhjZWwgZXhwb3J0LlxuICAgICAqXG4gICAgICogRGVmYXVsdCBiZWhhdmlvciByZXR1cm5zIHRoZSB2YWx1ZSBhcyBpcy5cbiAgICAgKiBTdWJjbGFzc2VzIHNob3VsZCBvdmVycmlkZSBmb3Igc3BlY2lhbCB0eXBlcyAoRGF0ZSwgRmlsZSwgZXRjLikuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogRDFfYSBha3RhcjFsYWNhayB1eWd1bGFtYSBp77e/aSBkZVx1MDAxZmVyXG4gICAgICogICAgICAgICAgICAgICAgRU46IEluLWFwcCB2YWx1ZSB0byBleHBvcnRcbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBTZXJpYWxpemUgZWRpbG1pXyB2ZXJpXG4gICAgICogICAgICAgICAgRU46IFNlcmlhbGl6ZWQgZGF0YVxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogLy8gRGF0ZUZpZWxkIG92ZXJyaWRlIO+3v3JuZVx1MDAxZmlcbiAgICAgKiB0b0V4cG9ydCh2YWx1ZTogRGF0ZSB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgKiAgIHJldHVybiB2YWx1ZT8udG9JU09TdHJpbmcoKSA/PyBudWxsO1xuICAgICAqIH1cbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICB0b0V4cG9ydCh2YWx1ZTogVCB8IG51bGwpOiB1bmtub3duIHtcbiAgICAgICAgcmV0dXJuIHZhbHVlO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIGhhbSB2ZXJpeWkgdXlndWxhbWEgdGlwaW5lIGTvt79u77e/X3Tvt79y77e/ci5cbiAgICAgKiBab2Qgc2NoZW1hIGlsZSBwYXJzZSBlZGVyZWsgdGlwIGfvt792ZW5saVx1MDAxZmkgc2FcdTAwMWZsYXIuXG4gICAgICpcbiAgICAgKiBCYV9hcjFzMXogcGFyc2UgZHVydW11bmRhIG51bGwgZO+3v25lciAoc2Vzc2l6IGhhdGEpLlxuICAgICAqIERldGF5bDEgaGF0YSBiaWxnaXNpIGnvt79pbiBgZnJvbUltcG9ydFdpdGhEZXRhaWxzYCBrdWxsYW4xbi5cbiAgICAgKlxuICAgICAqIEVOOiBDb252ZXJ0cyByYXcgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZSB0byBhcHBsaWNhdGlvbiB0eXBlLlxuICAgICAqIFByb3ZpZGVzIHR5cGUgc2FmZXR5IGJ5IHBhcnNpbmcgd2l0aCBab2Qgc2NoZW1hLlxuICAgICAqXG4gICAgICogUmV0dXJucyBudWxsIG9uIGZhaWxlZCBwYXJzZSAoc2lsZW50IGVycm9yKS5cbiAgICAgKiBVc2UgYGZyb21JbXBvcnRXaXRoRGV0YWlsc2AgZm9yIGRldGFpbGVkIGVycm9yIGluZm9ybWF0aW9uLlxuICAgICAqXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIGhhbSB2ZXJpXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZVxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IFBhcnNlIGVkaWxtaV8gZGVcdTAwMWZlciB2ZXlhIGhhdGEgZHVydW11bmRhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogUGFyc2VkIHZhbHVlIG9yIG51bGwgb24gZXJyb3JcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IGRhdGVGaWVsZCA9IG5ldyBEYXRlRmllbGQoJ3N0YXJ0RGF0ZScsICdCYV9sYW5nMe+3vycpO1xuICAgICAqXG4gICAgICogLy8gQVBJJ2RlbiBnZWxlbiBJU08gc3RyaW5nXG4gICAgICogY29uc3QgZGF0ZSA9IGRhdGVGaWVsZC5mcm9tSW1wb3J0KCcyMDI0LTAxLTE1VDEwOjMwOjAwWicpO1xuICAgICAqIC8vIGRhdGUgPSBEYXRlIG9iamVjdCB2ZXlhIG51bGxcbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IFQgfCBudWxsIHtcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UocmF3KTtcbiAgICAgICAgcmV0dXJuIHJlc3VsdC5zdWNjZXNzID8gcmVzdWx0LmRhdGEgOiBudWxsO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBkZXRheWwxIHNvbnXvt79sYSBiaXJsaWt0ZSBwYXJzZSBlZGVyLlxuICAgICAqIGZyb21JbXBvcnQndGFuIGZhcmsxOiBIYXRhIGR1cnVtdW5kYSBkZXRheWwxIGhhdGEgYmlsZ2lzaSBk77e/bmVyLlxuICAgICAqXG4gICAgICogS3VsbGFuMW0gc2VuYXJ5b2xhcjE6XG4gICAgICogLSBUb3BsdSBpbXBvcnQgaV9sZW1sZXJpbmRlIGhhdGEgcmFwb3JsYW1hXG4gICAgICogLSBLdWxsYW4xYzF5YSBzcGVzaWZpayBoYXRhIG1lc2FqMSBn77e/c3Rlcm1lXG4gICAgICogLSBIYXRhIGxvZ2xhbWFzMVxuICAgICAqXG4gICAgICogRU46IFBhcnNlcyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHdpdGggZGV0YWlsZWQgcmVzdWx0LlxuICAgICAqIERpZmZlcnMgZnJvbSBmcm9tSW1wb3J0OiBSZXR1cm5zIGRldGFpbGVkIGVycm9yIGluZm8gb24gZmFpbHVyZS5cbiAgICAgKlxuICAgICAqIFVzYWdlIHNjZW5hcmlvczpcbiAgICAgKiAtIEVycm9yIHJlcG9ydGluZyBpbiBidWxrIGltcG9ydCBvcGVyYXRpb25zXG4gICAgICogLSBTaG93aW5nIHNwZWNpZmljIGVycm9yIG1lc3NhZ2VzIHRvIHVzZXJcbiAgICAgKiAtIEVycm9yIGxvZ2dpbmdcbiAgICAgKlxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogRDFfIGtheW5ha3RhbiBnZWxlbiBoYW0gdmVyaVxuICAgICAqICAgICAgICAgICAgICBFTjogUmF3IGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2VcbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBCYV9hcjEvaGF0YSBkdXJ1bXUsIHZlcmkgdmUgaGF0YSBkZXRheWxhcjFuMSBp77e/ZXJlbiBuZXNuZVxuICAgICAqICAgICAgICAgIEVOOiBPYmplY3QgY29udGFpbmluZyBzdWNjZXNzL2Vycm9yIHN0YXR1cywgZGF0YSwgYW5kIGVycm9yIGRldGFpbHNcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IHJlc3VsdCA9IGZpZWxkLmZyb21JbXBvcnRXaXRoRGV0YWlscyhyYXdWYWx1ZSk7XG4gICAgICpcbiAgICAgKiBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgKiAgIGNvbnNvbGUubG9nKCdWZXJpOicsIHJlc3VsdC5kYXRhKTtcbiAgICAgKiB9IGVsc2Uge1xuICAgICAqICAgY29uc29sZS5lcnJvcignSGF0YTonLCByZXN1bHQuZXJyb3I/Lm1lc3NhZ2UpO1xuICAgICAqICAgY29uc29sZS5lcnJvcignS29udW06JywgcmVzdWx0LmVycm9yPy5wYXRoPy5qb2luKCcuJykpO1xuICAgICAqIH1cbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBmcm9tSW1wb3J0V2l0aERldGFpbHMocmF3OiB1bmtub3duKTogSW1wb3J0UmVzdWx0PFQ+IHtcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UocmF3KTtcblxuICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHtcbiAgICAgICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICAgICAgc3VjY2VzczogdHJ1ZSxcbiAgICAgICAgICAgICAgICBkYXRhOiByZXN1bHQuZGF0YSxcbiAgICAgICAgICAgIH07XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBmaXJzdEVycm9yID0gcmVzdWx0LmVycm9yLmVycm9yc1swXTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIHN1Y2Nlc3M6IGZhbHNlLFxuICAgICAgICAgICAgZGF0YTogbnVsbCxcbiAgICAgICAgICAgIGVycm9yOiB7XG4gICAgICAgICAgICAgICAgbWVzc2FnZTogZmlyc3RFcnJvcj8ubWVzc2FnZSA/PyAnR2Xvt79lcnNpeiB2ZXJpJyxcbiAgICAgICAgICAgICAgICBwYXRoOiBmaXJzdEVycm9yPy5wYXRoLFxuICAgICAgICAgICAgICAgIGNvZGU6IGZpcnN0RXJyb3I/LmNvZGUsXG4gICAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBGaWx0cmVsZW1lIGFyYXnvt796bGVyaW5kZSBrdWxsYW4xbGFjYWsgazFzYSDvt79uaXpsZW1lIG1ldG5pIG9sdV90dXJ1ci5cbiAgICAgKiBBa3RpZiBmaWx0cmUgY2hpcCdsZXJpbmRlIHZleWEg77e/emV0IGfvt79y77e/bu+3v21sZXJkZSBn77e/c3RlcmlsaXIuXG4gICAgICpcbiAgICAgKiBWYXJzYXkxbGFuIGRhdnJhbjFfIGBwcmVzZW50KClgIG1ldG9kdW51IGt1bGxhbjFyLlxuICAgICAqIE51bGwgZGVcdTAwMWZlcmxlciBp77e/aW4gbnVsbCBk77e/bmVyIChmaWx0cmUgY2hpcCdpIGfvt79zdGVyaWxtZXopLlxuICAgICAqXG4gICAgICogRU46IEdlbmVyYXRlcyBzaG9ydCBwcmV2aWV3IHRleHQgZm9yIHVzZSBpbiBmaWx0ZXJpbmcgaW50ZXJmYWNlcy5cbiAgICAgKiBEaXNwbGF5ZWQgaW4gYWN0aXZlIGZpbHRlciBjaGlwcyBvciBzdW1tYXJ5IHZpZXdzLlxuICAgICAqXG4gICAgICogRGVmYXVsdCBiZWhhdmlvciB1c2VzIHRoZSBgcHJlc2VudCgpYCBtZXRob2QuXG4gICAgICogUmV0dXJucyBudWxsIGZvciBudWxsIHZhbHVlcyAoZmlsdGVyIGNoaXAgbm90IHNob3duKS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiDvt79uaXpsZW5lY2VrIGRlXHUwMDFmZXJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gcHJldmlld1xuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IEsxc2Eg77e/bml6bGVtZSBtZXRuaSB2ZXlhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogU2hvcnQgcHJldmlldyB0ZXh0IG9yIG51bGxcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIC8vIERhdGVSYW5nZUZpZWxkIG92ZXJyaWRlIO+3v3JuZVx1MDAxZmlcbiAgICAgKiBmaWx0ZXJQcmV2aWV3KHZhbHVlOiBEYXRlUmFuZ2UgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgICogICBpZiAoIXZhbHVlPy5zdGFydCB8fCAhdmFsdWU/LmVuZCkgcmV0dXJuIG51bGw7XG4gICAgICogICByZXR1cm4gYCR7dGhpcy5mb3JtYXREYXRlKHZhbHVlLnN0YXJ0KX0gLSAke3RoaXMuZm9ybWF0RGF0ZSh2YWx1ZS5lbmQpfWA7XG4gICAgICogfVxuICAgICAqIGBgYFxuICAgICAqL1xuICAgIGZpbHRlclByZXZpZXcodmFsdWU6IFQgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmV0dXJuIHRoaXMucHJlc2VudCh2YWx1ZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IENvbmZpZydkZWtpIGByZXF1aXJlZGAgYXlhcjFuYSBn77e/cmUgX2VtYXkxIG51bGxhYmxlL29wdGlvbmFsIHlhcGFyIHZleWEgb2xkdVx1MDAxZnUgZ2liaSBiMXJhazFyLlxuICAgICAqIEJ1IG1ldG9kIGFsdCBzMW4xZmxhcjFuIHNjaGVtYSgpIG1ldG9kdW5kYSBrdWxsYW4xbG1hayDvt796ZXJlIHRhc2FybGFubTFfdDFyLlxuICAgICAqXG4gICAgICogRGF2cmFuMV86XG4gICAgICogLSBjb25maWcucmVxdWlyZWQgPSB0cnVlIO+3vyBeZW1hIG9sZHVcdTAwMWZ1IGdpYmkgZO+3v25lciAoem9ydW5sdSlcbiAgICAgKiAtIGNvbmZpZy5yZXF1aXJlZCA9IGZhbHNlL3VuZGVmaW5lZCDvt78gXmVtYSBudWxsYWJsZSgpLm9wdGlvbmFsKCkgb2x1clxuICAgICAqXG4gICAgICogRU46IE1ha2VzIHRoZSBzY2hlbWEgbnVsbGFibGUvb3B0aW9uYWwgYmFzZWQgb24gdGhlIGByZXF1aXJlZGAgc2V0dGluZyBpbiBjb25maWcsIG9yIGxlYXZlcyBpdCBhcyBpcy5cbiAgICAgKiBUaGlzIG1ldGhvZCBpcyBkZXNpZ25lZCB0byBiZSB1c2VkIGluIHN1YmNsYXNzZXMnIHNjaGVtYSgpIG1ldGhvZC5cbiAgICAgKlxuICAgICAqIEJlaGF2aW9yOlxuICAgICAqIC0gY29uZmlnLnJlcXVpcmVkID0gdHJ1ZSDvt78gU2NoZW1hIHJldHVybmVkIGFzIGlzIChyZXF1aXJlZClcbiAgICAgKiAtIGNvbmZpZy5yZXF1aXJlZCA9IGZhbHNlL3VuZGVmaW5lZCDvt78gU2NoZW1hIGJlY29tZXMgbnVsbGFibGUoKS5vcHRpb25hbCgpXG4gICAgICpcbiAgICAgKiBAcGFyYW0gc2NoZW1hIC0gVFI6IDBfbGVuZWNlayBab2QgX2VtYXMxXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBab2Qgc2NoZW1hIHRvIHByb2Nlc3NcbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBSZXF1aXJlZCBkdXJ1bXVuYSBn77e/cmUgbW9kaWZpeWUgZWRpbG1pXyBfZW1hXG4gICAgICogICAgICAgICAgRU46IFNjaGVtYSBtb2RpZmllZCBhY2NvcmRpbmcgdG8gcmVxdWlyZWQgc3RhdHVzXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiAvLyBBbHQgczFuMWZ0YSBrdWxsYW4xbVxuICAgICAqIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gICAgICogICBjb25zdCBiYXNlID0gei5zdHJpbmcoKS5taW4oMSwgJ0J1IGFsYW4gem9ydW5sdWR1cicpO1xuICAgICAqICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcbiAgICAgKiB9XG4gICAgICogYGBgXG4gICAgICpcbiAgICAgKiBAcHJvdGVjdGVkXG4gICAgICovXG4gICAgcHJvdGVjdGVkIGFwcGx5UmVxdWlyZWQ8UyBleHRlbmRzIHouWm9kVHlwZT4oc2NoZW1hOiBTKTogUyB7XG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5yZXF1aXJlZCkge1xuICAgICAgICAgICAgcmV0dXJuIHNjaGVtYSBhcyBTO1xuICAgICAgICB9XG4gICAgICAgIC8vIFRSOiBab3J1bmx1IGRlXHUwMDFmaWxzZSBudWxsIHZleWEgdW5kZWZpbmVkIGthYnVsIGVkaWxpclxuICAgICAgICAvLyBFTjogSWYgbm90IHJlcXVpcmVkLCBudWxsIG9yIHVuZGVmaW5lZCBpcyBhY2NlcHRlZFxuICAgICAgICByZXR1cm4gc2NoZW1hLm51bGxhYmxlKCkub3B0aW9uYWwoKSBhcyB1bmtub3duIGFzIFM7XG4gICAgfVxufVxuIl19