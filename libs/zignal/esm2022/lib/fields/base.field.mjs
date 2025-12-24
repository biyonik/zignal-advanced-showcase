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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYmFzZS5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2Jhc2UuZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFDLE1BQU0sRUFBRSxRQUFRLEVBQUMsTUFBTSxlQUFlLENBQUM7QUFTL0M7Ozs7Ozs7Ozs7OztHQVlHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0EyQ0c7QUFDSCxNQUFNLE9BQWdCLFNBQVM7SUFnRFA7SUFDQTtJQUNBO0lBeENwQjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09Bb0NHO0lBQ0gsWUFDb0IsSUFBWSxFQUNaLEtBQWEsRUFDYixTQUFzQixFQUFFO1FBRnhCLFNBQUksR0FBSixJQUFJLENBQVE7UUFDWixVQUFLLEdBQUwsS0FBSyxDQUFRO1FBQ2IsV0FBTSxHQUFOLE1BQU0sQ0FBa0I7SUFFNUMsQ0FBQztJQWlERDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BNkNHO0lBQ0gsV0FBVyxDQUFDLE9BQVc7UUFDbkIsTUFBTSxLQUFLLEdBQUcsTUFBTSxDQUFJLE9BQVksQ0FBQyxDQUFDO1FBQ3RDLE1BQU0sT0FBTyxHQUFHLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUU5Qjs7Ozs7Ozs7V0FRRztRQUNILE1BQU0sZ0JBQWdCLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtZQUNuQyxNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEtBQUssRUFBRSxDQUFDLENBQUM7WUFDbkQsTUFBTSxTQUFTLEdBQUcsU0FBUyxDQUFDLEtBQUssRUFBRSxNQUFNLElBQUksRUFBRSxDQUFDO1lBRWhELElBQUksQ0FBQyxTQUFTLENBQUMsT0FBTyxFQUFFLENBQUM7Z0JBQ3JCLDRGQUE0RjtnQkFDNUYsS0FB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LE1BQU0sQ0FBQyxLQUFLLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQzFDLE9BQU87WUFDSCxPQUFPLEVBQUUsS0FBSztZQUNkLElBQUksRUFBRSxJQUFJO1lBQ1YsS0FBSyxFQUFFO2dCQUNILE9BQU8sRUFBRSxVQUFVLEVBQUUsT0FBTyxJQUFJLGVBQWU7Z0JBQy9DLElBQUksRUFBRSxVQUFVLEVBQUUsSUFBSTtnQkFDdEIsSUFBSSxFQUFFLFVBQVUsRUFBRSxJQUFJO2FBQ3pCO1NBQ0osQ0FBQztJQUNOLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BMkJHO0lBQ0gsYUFBYSxDQUFDLEtBQWU7UUFDekIsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQy9CLE9BQU8sSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMvQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0ErQkc7SUFDTyxhQUFhLENBQXNCLE1BQVM7UUFDbEQsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDO1lBQ3ZCLE9BQU8sTUFBVyxDQUFDO1FBQ3ZCLENBQUM7UUFDRCx1REFBdUQ7UUFDdkQscURBQXFEO1FBQ3JELE9BQU8sTUFBTSxDQUFDLFFBQVEsRUFBRSxDQUFDLFFBQVEsRUFBMkIsQ0FBQztJQUNqRSxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge3NpZ25hbCwgY29tcHV0ZWR9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge1R5cGVPZiwgeiwgWm9kVHlwZX0gZnJvbSAnem9kJztcclxuaW1wb3J0IHtcclxuICAgIElGaWVsZCxcclxuICAgIEZpZWxkQ29uZmlnLFxyXG4gICAgRmllbGRWYWx1ZSxcclxuICAgIEltcG9ydFJlc3VsdFxyXG59IGZyb20gJy4uL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IFTvt79tIGZvcm0gYWxhbjEgdO+3v3JsZXJpbmluIHTvt79yZXRpbGRpXHUwMDFmaSBzb3l1dCB0ZW1lbCBzMW4xZi5cclxuICogSUZpZWxkIGFyYXnvt79677e/bu+3vyBpbXBsZW1lbnRlIGVkZXIgdmUgb3J0YWsgaV9sZXZzZWxsaVx1MDAxZmkgbWVya2V6aSBvbGFyYWsgc2FcdTAwMWZsYXIuXHJcbiAqIEFsdCBzMW4xZmxhciBzYWRlY2Uga2VuZGlsZXJpbmUg77e/emfvt78gc2NoZW1hKCkgbWV0b2R1bnUgaW1wbGVtZW50ZSBlZGVyLlxyXG4gKlxyXG4gKiBFTjogQWJzdHJhY3QgYmFzZSBjbGFzcyBmcm9tIHdoaWNoIGFsbCBmb3JtIGZpZWxkIHR5cGVzIGFyZSBkZXJpdmVkLlxyXG4gKiBJbXBsZW1lbnRzIHRoZSBJRmllbGQgaW50ZXJmYWNlIGFuZCBwcm92aWRlcyBjb21tb24gZnVuY3Rpb25hbGl0eSBjZW50cmFsbHkuXHJcbiAqIFN1YmNsYXNzZXMgb25seSBpbXBsZW1lbnQgdGhlaXIgc3BlY2lmaWMgc2NoZW1hKCkgbWV0aG9kLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IFTvt79tIFppZ25hbCBmb3JtIGFsYW5sYXIxbjFuIHRlbWVsIHMxbjFmMS5cclxuICogQnUgYWJzdHJhY3QgY2xhc3MsIGZvcm0gYWxhbmxhcjEgae+3v2luIGdlcmVrbGkgdO+3v20gb3J0YWsgaV9sZXZzZWxsaVx1MDAxZmkgc2FcdTAwMWZsYXI6XHJcbiAqXHJcbiAqIC0gKipSZWFrdGlmIFN0YXRlIFnvt79uZXRpbWkqKjogQW5ndWxhciBTaWduYWxzIGlsZSBmaW5lLWdyYWluZWQgcmVhY3Rpdml0eVxyXG4gKiAtICoqVmFsaWRhc3lvbioqOiBab2Qgc2NoZW1hIGVudGVncmFzeW9udSBpbGUgdHlwZS1zYWZlIGRvXHUwMDFmcnVsYW1hXHJcbiAqIC0gKipWZXJpIETvt79u77e/X++3v23vt78qKjogSW1wb3J0L0V4cG9ydCBpX2xlbWxlcmkgae+3v2luIHN0YW5kYXJ0IG1ldG9kbGFyXHJcbiAqIC0gKipVSSBTdW51bXUqKjogRGVcdTAwMWZlcmxlcmluIGt1bGxhbjFjMSBkb3N0dSBn77e/c3RlcmltaVxyXG4gKlxyXG4gKiBBbHQgczFuMWZsYXIgKFN0cmluZ0ZpZWxkLCBOdW1iZXJGaWVsZCB2Yi4pIHNhZGVjZSBgc2NoZW1hKClgIG1ldG9kdW51XHJcbiAqIG92ZXJyaWRlIGVkZXJlayBrZW5kaSB2YWxpZGFzeW9uIGt1cmFsbGFyMW4xIHRhbjFtbGFyLlxyXG4gKlxyXG4gKiBFTjogQmFzZSBjbGFzcyBmb3IgYWxsIFppZ25hbCBmb3JtIGZpZWxkcy5cclxuICogVGhpcyBhYnN0cmFjdCBjbGFzcyBwcm92aWRlcyBhbGwgY29tbW9uIGZ1bmN0aW9uYWxpdHkgcmVxdWlyZWQgZm9yIGZvcm0gZmllbGRzOlxyXG4gKlxyXG4gKiAtICoqUmVhY3RpdmUgU3RhdGUgTWFuYWdlbWVudCoqOiBGaW5lLWdyYWluZWQgcmVhY3Rpdml0eSB3aXRoIEFuZ3VsYXIgU2lnbmFsc1xyXG4gKiAtICoqVmFsaWRhdGlvbioqOiBUeXBlLXNhZmUgdmFsaWRhdGlvbiB3aXRoIFpvZCBzY2hlbWEgaW50ZWdyYXRpb25cclxuICogLSAqKkRhdGEgVHJhbnNmb3JtYXRpb24qKjogU3RhbmRhcmQgbWV0aG9kcyBmb3IgSW1wb3J0L0V4cG9ydCBvcGVyYXRpb25zXHJcbiAqIC0gKipVSSBQcmVzZW50YXRpb24qKjogVXNlci1mcmllbmRseSBkaXNwbGF5IG9mIHZhbHVlc1xyXG4gKlxyXG4gKiBTdWJjbGFzc2VzIChTdHJpbmdGaWVsZCwgTnVtYmVyRmllbGQsIGV0Yy4pIG9ubHkgb3ZlcnJpZGUgdGhlIGBzY2hlbWEoKWAgbWV0aG9kXHJcbiAqIHRvIGRlZmluZSB0aGVpciBvd24gdmFsaWRhdGlvbiBydWxlcy5cclxuICpcclxuICogQHRlbXBsYXRlIFQgLSBUUjogQWxhbjFuIHRhXzFkMVx1MDAxZjEgdmVyaSB0aXBpIChzdHJpbmcsIG51bWJlciwgRGF0ZSB2Yi4pXHJcbiAqICAgICAgICAgICAgICAgRU46IERhdGEgdHlwZSBoZWxkIGJ5IHRoZSBmaWVsZCAoc3RyaW5nLCBudW1iZXIsIERhdGUsIGV0Yy4pXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gWWVuaSBiaXIgZmllbGQgdGlwaSBvbHVfdHVybWFcclxuICogY2xhc3MgRW1haWxGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxzdHJpbmc+IHtcclxuICogICBzY2hlbWEoKTogei5ab2RUeXBlPHN0cmluZz4ge1xyXG4gKiAgICAgY29uc3QgYmFzZSA9IHouc3RyaW5nKCkuZW1haWwoJ0dl77e/ZXJsaSBiaXIgZS1wb3N0YSBnaXJpbml6Jyk7XHJcbiAqICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xyXG4gKiAgIH1cclxuICogfVxyXG4gKlxyXG4gKiAvLyBLdWxsYW4xbVxyXG4gKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IEVtYWlsRmllbGQoJ2VtYWlsJywgJ0UtcG9zdGEgQWRyZXNpJywgeyByZXF1aXJlZDogdHJ1ZSB9KTtcclxuICogY29uc3Qgc3RhdGUgPSBlbWFpbEZpZWxkLmNyZWF0ZVZhbHVlKCcnKTtcclxuICpcclxuICogc3RhdGUudmFsdWUuc2V0KCd0ZXN0QGV4YW1wbGUuY29tJyk7XHJcbiAqIGNvbnNvbGUubG9nKHN0YXRlLnZhbGlkKCkpOyAvLyB0cnVlXHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGFic3RyYWN0IGNsYXNzIEJhc2VGaWVsZDxUPiBpbXBsZW1lbnRzIElGaWVsZDxUPiB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBbGFuIHTvt79yMW4xIGJlbGlydGVuIHNhYml0IGRlXHUwMDFmZXIuXHJcbiAgICAgKiBBbHQgczFuMWZsYXIgdGFyYWYxbmRhbiBvdmVycmlkZSBlZGlsbWVsaWRpci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ29uc3RhbnQgdmFsdWUgaW5kaWNhdGluZyB0aGUgZmllbGQgdHlwZS5cclxuICAgICAqIFNob3VsZCBiZSBvdmVycmlkZGVuIGJ5IHN1YmNsYXNzZXMuXHJcbiAgICAgKi9cclxuICAgIGFic3RyYWN0IHJlYWRvbmx5IHR5cGU6IHN0cmluZztcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCYXNlRmllbGQgY29uc3RydWN0b3InMS4gVO+3v20gZmllbGQnbGFyIGnvt79pbiBvcnRhayBiYV9sYXRtYSBpX2xlbWxlcmluaSB5YXBhci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQmFzZUZpZWxkIGNvbnN0cnVjdG9yLiBQZXJmb3JtcyBjb21tb24gaW5pdGlhbGl6YXRpb24gZm9yIGFsbCBmaWVsZHMuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbjFuIGJlbnplcnNpeiB0YW4xbWxheTFjMXMxLiBGb3JtIHN0YXRlJ2luZGUga2V5IG9sYXJhayBrdWxsYW4xbDFyLlxyXG4gICAgICogICAgICAgICAgICAgICBjYW1lbENhc2UgZm9ybWF0MW5kYSBvbG1hbDEgKO+3v3JuOiAnZmlyc3ROYW1lJywgJ2VtYWlsQWRkcmVzcycpLlxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkLiBVc2VkIGFzIGtleSBpbiBmb3JtIHN0YXRlLlxyXG4gICAgICogICAgICAgICAgICAgICBTaG91bGQgYmUgaW4gY2FtZWxDYXNlIGZvcm1hdCAoZS5nLiwgJ2ZpcnN0TmFtZScsICdlbWFpbEFkZHJlc3MnKS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuMWMxIGFyYXnvt79677e/bmRlIGfvt79zdGVyaWxlY2VrIGV0aWtldC5cclxuICAgICAqICAgICAgICAgICAgICAgIElucHV0IO+3v3N077e/bmRlLCB0YWJsbyBiYV9sMVx1MDAxZjFuZGEgdmV5YSBoYXRhIG1lc2FqbGFyMW5kYSBrdWxsYW4xbDFyLlxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGJlIGRpc3BsYXllZCBpbiB1c2VyIGludGVyZmFjZS5cclxuICAgICAqICAgICAgICAgICAgICAgIFVzZWQgYWJvdmUgaW5wdXRzLCBpbiB0YWJsZSBoZWFkZXJzLCBvciBpbiBlcnJvciBtZXNzYWdlcy5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IE9wc2l5b25lbCBhbGFuIHlhcDFsYW5kMXJtYXMxLlxyXG4gICAgICogICAgICAgICAgICAgICAgIHJlcXVpcmVkLCBoaW50LCBwbGFjZWhvbGRlciBnaWJpIG9ydGFrIGF5YXJsYXIxIGnvt79lcmlyLlxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBPcHRpb25hbCBmaWVsZCBjb25maWd1cmF0aW9uLlxyXG4gICAgICogICAgICAgICAgICAgICAgIENvbnRhaW5zIGNvbW1vbiBzZXR0aW5ncyBsaWtlIHJlcXVpcmVkLCBoaW50LCBwbGFjZWhvbGRlci5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogY2xhc3MgQ3VzdG9tRmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8c3RyaW5nPiB7XHJcbiAgICAgKiAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgbGFiZWw6IHN0cmluZywgY29uZmlnPzogRmllbGRDb25maWcpIHtcclxuICAgICAqICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcclxuICAgICAqICAgfVxyXG4gICAgICpcclxuICAgICAqICAgc2NoZW1hKCkgeyByZXR1cm4gei5zdHJpbmcoKTsgfVxyXG4gICAgICogfVxyXG4gICAgICpcclxuICAgICAqIGNvbnN0IGZpZWxkID0gbmV3IEN1c3RvbUZpZWxkKCd1c2VybmFtZScsICdLdWxsYW4xYzEgQWQxJywge1xyXG4gICAgICogICByZXF1aXJlZDogdHJ1ZSxcclxuICAgICAqICAgcGxhY2Vob2xkZXI6ICdqb2huZG9lJyxcclxuICAgICAqICAgaGludDogJ0VuIGF6IDMga2FyYWt0ZXIgb2xtYWwxZDFyJ1xyXG4gICAgICogfSk7XHJcbiAgICAgKiBgYGBcclxuICAgICAqL1xyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgcHVibGljIHJlYWRvbmx5IG5hbWU6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgcmVhZG9ubHkgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgcmVhZG9ubHkgY29uZmlnOiBGaWVsZENvbmZpZyA9IHt9XHJcbiAgICApIHtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBbHQgczFuMWZsYXIgdGFyYWYxbmRhbiBpbXBsZW1lbnRlIGVkaWxtZXNpIFpPUlVOTFUgb2xhbiBhYnN0cmFjdCBtZXRvZC5cclxuICAgICAqIEhlciBhbGFuIHRpcGksIGtlbmRpIHZlcmkgeWFwMXMxbmEgdXlndW4gWm9kIHZhbGlkYXN5b24gX2VtYXMxbjEgYnVyYWRhIHRhbjFtbGFyLlxyXG4gICAgICpcclxuICAgICAqIEJ1IG1ldG9kdW4gZO+3v25k77e/cmTvt79cdTAwMWbvt78gX2VtYTpcclxuICAgICAqIC0gUnVudGltZSdkYSB2ZXJpIHZhbGlkYXN5b251IGnvt79pbiBrdWxsYW4xbDFyXHJcbiAgICAgKiAtIFR5cGVTY3JpcHQgdGlwIO+3vzFrYXIxbTEgc2FcdTAwMWZsYXJcclxuICAgICAqIC0gSGF0YSBtZXNhamxhcjEg77e/cmV0aXJcclxuICAgICAqXHJcbiAgICAgKiBFTjogQWJzdHJhY3QgbWV0aG9kIHRoYXQgTVVTVCBiZSBpbXBsZW1lbnRlZCBieSBzdWJjbGFzc2VzLlxyXG4gICAgICogRWFjaCBmaWVsZCB0eXBlIGRlZmluZXMgdGhlIFpvZCB2YWxpZGF0aW9uIHNjaGVtYSBhcHByb3ByaWF0ZSBmb3IgaXRzIGRhdGEgc3RydWN0dXJlIGhlcmUuXHJcbiAgICAgKlxyXG4gICAgICogVGhlIHNjaGVtYSByZXR1cm5lZCBieSB0aGlzIG1ldGhvZDpcclxuICAgICAqIC0gSXMgdXNlZCBmb3IgcnVudGltZSBkYXRhIHZhbGlkYXRpb25cclxuICAgICAqIC0gUHJvdmlkZXMgVHlwZVNjcmlwdCB0eXBlIGluZmVyZW5jZVxyXG4gICAgICogLSBHZW5lcmF0ZXMgZXJyb3IgbWVzc2FnZXNcclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogWm9kIF9lbWFzMS4gVmFsaWRhc3lvbiBrdXJhbGxhcjEgdmUgaGF0YSBtZXNhamxhcjEgae+3v2VyaXIuXHJcbiAgICAgKiAgICAgICAgICBFTjogWm9kIHNjaGVtYS4gQ29udGFpbnMgdmFsaWRhdGlvbiBydWxlcyBhbmQgZXJyb3IgbWVzc2FnZXMuXHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIC8vIFN0cmluZ0ZpZWxkIGnvt79pblxyXG4gICAgICogc2NoZW1hKCk6IHouWm9kVHlwZTxzdHJpbmc+IHtcclxuICAgICAqICAgbGV0IGJhc2UgPSB6LnN0cmluZygpO1xyXG4gICAgICpcclxuICAgICAqICAgaWYgKHRoaXMubWluTGVuZ3RoKSB7XHJcbiAgICAgKiAgICAgYmFzZSA9IGJhc2UubWluKHRoaXMubWluTGVuZ3RoLCBgRW4gYXogJHt0aGlzLm1pbkxlbmd0aH0ga2FyYWt0ZXJgKTtcclxuICAgICAqICAgfVxyXG4gICAgICpcclxuICAgICAqICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcclxuICAgICAqIH1cclxuICAgICAqXHJcbiAgICAgKiAvLyBOdW1iZXJGaWVsZCBp77e/aW5cclxuICAgICAqIHNjaGVtYSgpOiB6LlpvZFR5cGU8bnVtYmVyPiB7XHJcbiAgICAgKiAgIGxldCBiYXNlID0gei5udW1iZXIoKTtcclxuICAgICAqXHJcbiAgICAgKiAgIGlmICh0aGlzLm1pbiAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgKiAgICAgYmFzZSA9IGJhc2UubWluKHRoaXMubWluKTtcclxuICAgICAqICAgfVxyXG4gICAgICpcclxuICAgICAqICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcclxuICAgICAqIH1cclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBhYnN0cmFjdCBzY2hlbWEoKTogei5ab2RUeXBlPFQ+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFsYW4gae+3v2luIHJlYWt0aWYgc3RhdGUgbmVzbmVzaW5pIChGaWVsZFZhbHVlKSBvbHVfdHVydXIgdmUgZO+3v25k77e/cu+3v3IuXHJcbiAgICAgKlxyXG4gICAgICogQnUgbWV0b2QgQW5ndWxhciBTaWduYWxzIGt1bGxhbmFyYWsgX3UgeWFwMXkxIG9sdV90dXJ1cjpcclxuICAgICAqIC0gYHZhbHVlYDogWWF6MWxhYmlsaXIgc2lueWFsIC0gYWxhbjFuIGFubDFrIGRlXHUwMDFmZXJpXHJcbiAgICAgKiAtIGB0b3VjaGVkYDogWWF6MWxhYmlsaXIgc2lueWFsIC0ga3VsbGFuMWMxIGV0a2lsZV9pbSBkdXJ1bXVcclxuICAgICAqIC0gYGVycm9yYDogQ29tcHV0ZWQgc2lueWFsIC0gdmFsaWRhc3lvbiBoYXRhIG1lc2FqMSAoc2FkZWNlIHRvdWNoZWQgaXNlKVxyXG4gICAgICogLSBgdmFsaWRgOiBDb21wdXRlZCBzaW55YWwgLSBnZe+3v2VybGlsaWsgZHVydW11ICh0b3VjaGVkJ2RhbiBiYVx1MDAxZjFtczF6KVxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIGFuZCByZXR1cm5zIHRoZSByZWFjdGl2ZSBzdGF0ZSBvYmplY3QgKEZpZWxkVmFsdWUpIGZvciB0aGUgZmllbGQuXHJcbiAgICAgKlxyXG4gICAgICogVGhpcyBtZXRob2QgY3JlYXRlcyB0aGUgZm9sbG93aW5nIHN0cnVjdHVyZSB1c2luZyBBbmd1bGFyIFNpZ25hbHM6XHJcbiAgICAgKiAtIGB2YWx1ZWA6IFdyaXRhYmxlIHNpZ25hbCAtIGN1cnJlbnQgdmFsdWUgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiAtIGB0b3VjaGVkYDogV3JpdGFibGUgc2lnbmFsIC0gdXNlciBpbnRlcmFjdGlvbiBzdGF0dXNcclxuICAgICAqIC0gYGVycm9yYDogQ29tcHV0ZWQgc2lnbmFsIC0gdmFsaWRhdGlvbiBlcnJvciBtZXNzYWdlIChvbmx5IGlmIHRvdWNoZWQpXHJcbiAgICAgKiAtIGB2YWxpZGA6IENvbXB1dGVkIHNpZ25hbCAtIHZhbGlkaXR5IHN0YXR1cyAoaW5kZXBlbmRlbnQgb2YgdG91Y2hlZClcclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gaW5pdGlhbCAtIFRSOiBCYV9sYW5nMe+3vyBkZVx1MDAxZmVyaS4gQmVsaXJ0aWxtZXpzZSB1bmRlZmluZWQga3VsbGFuMWwxci5cclxuICAgICAqICAgICAgICAgICAgICAgICAgRU46IEluaXRpYWwgdmFsdWUuIFVzZXMgdW5kZWZpbmVkIGlmIG5vdCBzcGVjaWZpZWQuXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IFNpZ25hbCB0YWJhbmwxIHJlYWt0aWYgYWxhbiBzdGF0ZSdpXHJcbiAgICAgKiAgICAgICAgICBFTjogU2lnbmFsLWJhc2VkIHJlYWN0aXZlIGZpZWxkIHN0YXRlXHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIGNvbnN0IGVtYWlsRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ2VtYWlsJywgJ0UtcG9zdGEnKTtcclxuICAgICAqIGNvbnN0IHN0YXRlID0gZW1haWxGaWVsZC5jcmVhdGVWYWx1ZSgnJyk7XHJcbiAgICAgKlxyXG4gICAgICogLy8gVUknZGEgaW5wdXQgZGVcdTAwMWZpX3RpXHUwMDFmaW5kZVxyXG4gICAgICogc3RhdGUudmFsdWUuc2V0KGlucHV0RWxlbWVudC52YWx1ZSk7XHJcbiAgICAgKlxyXG4gICAgICogLy8gQmx1ciBldmVudCdpbmRlIHRvdWNoZWQgaV9hcmV0bGVcclxuICAgICAqIHN0YXRlLnRvdWNoZWQuc2V0KHRydWUpO1xyXG4gICAgICpcclxuICAgICAqIC8vIFRlbXBsYXRlJ2RlIGVycm9yIGfvt79zdGVyXHJcbiAgICAgKiBAaWYgKHN0YXRlLmVycm9yKCkpIHtcclxuICAgICAqICAgPG1hdC1lcnJvcj57eyBzdGF0ZS5lcnJvcigpIH19PC9tYXQtZXJyb3I+XHJcbiAgICAgKiB9XHJcbiAgICAgKlxyXG4gICAgICogLy8gRm9ybSBzdWJtaXQg77e/bmNlc2kgdmFsaWQga29udHJvbFxyXG4gICAgICogaWYgKCFzdGF0ZS52YWxpZCgpKSB7XHJcbiAgICAgKiAgIHN0YXRlLnRvdWNoZWQuc2V0KHRydWUpOyAvLyBIYXRhbGFyMSBn77e/c3RlclxyXG4gICAgICogICByZXR1cm47XHJcbiAgICAgKiB9XHJcbiAgICAgKiBgYGBcclxuICAgICAqL1xyXG4gICAgY3JlYXRlVmFsdWUoaW5pdGlhbD86IFQpOiBGaWVsZFZhbHVlPFQ+IHtcclxuICAgICAgICBjb25zdCB2YWx1ZSA9IHNpZ25hbDxUPihpbml0aWFsIGFzIFQpO1xyXG4gICAgICAgIGNvbnN0IHRvdWNoZWQgPSBzaWduYWwoZmFsc2UpO1xyXG5cclxuICAgICAgICAvKipcclxuICAgICAgICAgKiBUUjogVmFsaWRhc3lvbiBzb251Y3VudSBoZXNhcGxheWFuIHNhZiAocHVyZSkgY29tcHV0ZWQgc2lueWFsLlxyXG4gICAgICAgICAqIHRvdWNoZWQgZHVydW11bmRhbiBiYVx1MDAxZjFtczF6IG9sYXJhayB2ZXJpbmluIGdl77e/ZXJsaWxpXHUwMDFmaW5pIGtvbnRyb2wgZWRlci5cclxuICAgICAgICAgKiBIZXIgdmFsdWUgZGVcdTAwMWZpX2ltaW5kZSBvdG9tYXRpayB5ZW5pZGVuIGhlc2FwbGFuMXIuXHJcbiAgICAgICAgICpcclxuICAgICAgICAgKiBFTjogUHVyZSBjb21wdXRlZCBzaWduYWwgdGhhdCBjYWxjdWxhdGVzIHZhbGlkYXRpb24gcmVzdWx0LlxyXG4gICAgICAgICAqIENoZWNrcyBkYXRhIHZhbGlkaXR5IGluZGVwZW5kZW50IG9mIHRvdWNoZWQgc3RhdGUuXHJcbiAgICAgICAgICogQXV0b21hdGljYWxseSByZWNhbGN1bGF0ZWQgb24gZWFjaCB2YWx1ZSBjaGFuZ2UuXHJcbiAgICAgICAgICovXHJcbiAgICAgICAgY29uc3QgdmFsaWRhdGlvblJlc3VsdCA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICAgICAgY29uc3Qgem9kUmVzdWx0ID0gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UodmFsdWUoKSk7XHJcbiAgICAgICAgICAgIGNvbnN0IHpvZElzc3VlcyA9IHpvZFJlc3VsdC5lcnJvcj8uaXNzdWVzID8/IFtdO1xyXG5cclxuICAgICAgICAgICAgaWYgKCF6b2RSZXN1bHQuc3VjY2Vzcykge1xyXG4gICAgICAgICAgICAgICAgLy8gcmV0dXJuIHsgc3VjY2VzczogZmFsc2UsIGVycm9yOiB6b2RSZXN1bHQuZXJyb3IuZXJyb3JzWzBdPy5tZXNzYWdlID8/ICdHZcOnZXJzaXogZGXEn2VyJyB9O1xyXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBpc3N1ZSBvZiB6b2RJc3N1ZXMpIHtcclxuICAgICAgICAgICAgICAgICAgICBpZiAoaXNzdWUubWVzc2FnZSkge1xyXG4gICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4geyBzdWNjZXNzOiBmYWxzZSwgZXJyb3I6IGlzc3VlLm1lc3NhZ2UgfTtcclxuICAgICAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICByZXR1cm4geyBzdWNjZXNzOiBmYWxzZSwgZXJyb3I6ICdHZcOnZXJzaXogZGXEn2VyJyB9O1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBDdXN0b20gdmFsaWRhdG9yIGNoZWNrXHJcbiAgICAgICAgICAgIGlmICh0aGlzLmNvbmZpZy5jdXN0b21WYWxpZGF0b3IpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IGN1c3RvbUVycm9yID0gdGhpcy5jb25maWcuY3VzdG9tVmFsaWRhdG9yKHZhbHVlKCkpO1xyXG4gICAgICAgICAgICAgICAgaWYgKGN1c3RvbUVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHsgc3VjY2VzczogZmFsc2UsIGVycm9yOiBjdXN0b21FcnJvciB9O1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICByZXR1cm4geyBzdWNjZXNzOiB0cnVlLCBlcnJvcjogbnVsbCB9O1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvKipcclxuICAgICAgICAgKiBUUjogR2Xvt79lcmxpbGlrIGR1cnVtdSBjb21wdXRlZCBzaW55YWxpLlxyXG4gICAgICAgICAqIFNhZGVjZSB2ZXJpbmluIHZhbGlkIG9sdXAgb2xtYWQxXHUwMDFmMW5hIGJha2FyLCB0b3VjaGVkIGR1cnVtdSDvt79uZW1zaXpkaXIuXHJcbiAgICAgICAgICogRm9ybSBzdWJtaXQga29udHJvbGxlcmluZGUgYnUgc2lnbmFsIGt1bGxhbjFsbWFsMWQxci5cclxuICAgICAgICAgKlxyXG4gICAgICAgICAqIEVOOiBWYWxpZGl0eSBzdGF0dXMgY29tcHV0ZWQgc2lnbmFsLlxyXG4gICAgICAgICAqIE9ubHkgY2hlY2tzIGlmIGRhdGEgaXMgdmFsaWQsIHRvdWNoZWQgc3RhdGUgaXMgaXJyZWxldmFudC5cclxuICAgICAgICAgKiBUaGlzIHNpZ25hbCBzaG91bGQgYmUgdXNlZCBmb3IgZm9ybSBzdWJtaXQgY2hlY2tzLlxyXG4gICAgICAgICAqL1xyXG4gICAgICAgIGNvbnN0IHZhbGlkID0gY29tcHV0ZWQoKCkgPT4gdmFsaWRhdGlvblJlc3VsdCgpLnN1Y2Nlc3MpO1xyXG5cclxuICAgICAgICAvKipcclxuICAgICAgICAgKiBUUjogSGF0YSBtZXNhajEgY29tcHV0ZWQgc2lueWFsaS5cclxuICAgICAgICAgKiBTYWRlY2UgdG91Y2hlZD10cnVlIGlzZSBoYXRhIG1lc2FqMSBk77e/bmVyLCBha3NpIGhhbGRlIG51bGwuXHJcbiAgICAgICAgICogQnUgc2F5ZWRlIGt1bGxhbjFjMSBoZW7vt796IHlhem1heWEgYmFfbGFtMV9rZW4gaGF0YSBn77e/cm1lei5cclxuICAgICAgICAgKlxyXG4gICAgICAgICAqIEVOOiBFcnJvciBtZXNzYWdlIGNvbXB1dGVkIHNpZ25hbC5cclxuICAgICAgICAgKiBSZXR1cm5zIGVycm9yIG1lc3NhZ2Ugb25seSBpZiB0b3VjaGVkPXRydWUsIG90aGVyd2lzZSBudWxsLlxyXG4gICAgICAgICAqIFRoaXMgd2F5IHVzZXIgZG9lc24ndCBzZWUgZXJyb3JzIHdoaWxlIHN0aWxsIHR5cGluZy5cclxuICAgICAgICAgKi9cclxuICAgICAgICBjb25zdCBlcnJvciA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICAgICAgLy8gVFI6IERva3VudWxtYWQxeXNhIGhhdGEgZ++3v3N0ZXJtZSAoVVggYmVzdCBwcmFjdGljZSlcclxuICAgICAgICAgICAgLy8gRU46IERvbid0IHNob3cgZXJyb3IgaWYgbm90IHRvdWNoZWQgKFVYIGJlc3QgcHJhY3RpY2UpXHJcbiAgICAgICAgICAgIGlmICghdG91Y2hlZCgpKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdCA9IHZhbGlkYXRpb25SZXN1bHQoKTtcclxuXHJcbiAgICAgICAgICAgIC8vIFRSOiBWZXJpIGdl77e/ZXJsaXlzZSBoYXRhIHlva1xyXG4gICAgICAgICAgICAvLyBFTjogTm8gZXJyb3IgaWYgZGF0YSBpcyB2YWxpZFxyXG4gICAgICAgICAgICBpZiAocmVzdWx0LnN1Y2Nlc3MpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICAgICAgLy8gVFI6IDBsayBoYXRhIG1lc2FqMW4xIGTvt79uXHJcbiAgICAgICAgICAgIC8vIEVOOiBSZXR1cm4gZmlyc3QgZXJyb3IgbWVzc2FnZVxyXG4gICAgICAgICAgICByZXR1cm4gdmFsaWRhdGlvblJlc3VsdCgpLmVycm9yO1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICByZXR1cm4ge3ZhbHVlLCBlcnJvciwgdG91Y2hlZCwgdmFsaWR9O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEhhbSB2ZXJpeWkga3VsbGFuMWMxIGFyYXnvt79677e/bmRlIGfvt79zdGVyaWxtZWsg77e/emVyZSBmb3JtYXRsYXIuXHJcbiAgICAgKiBUYWJsbyBo77e/Y3JlbGVyaSwg77e/emV0IGthcnRsYXIxIHZleWEgcmVhZG9ubHkgZ++3v3Lvt79u77e/bWxlcmRlIGt1bGxhbjFsMXIuXHJcbiAgICAgKlxyXG4gICAgICogVmFyc2F5MWxhbiBkYXZyYW4xXzpcclxuICAgICAqIC0gbnVsbC91bmRlZmluZWQg77e/IHRpcmUgKC0pIGlfYXJldGlcclxuICAgICAqIC0gRGlcdTAwMWZlciBkZVx1MDAxZmVybGVyIO+3vyBTdHJpbmcgZO+3v27vt79f77e/be+3v1xyXG4gICAgICpcclxuICAgICAqIEFsdCBzMW4xZmxhciBkYWhhIHNwZXNpZmlrIGZvcm1hdGxhbWEgae+3v2luIG92ZXJyaWRlIGVkZWJpbGlyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBGb3JtYXRzIHJhdyBkYXRhIGZvciBkaXNwbGF5IGluIHRoZSB1c2VyIGludGVyZmFjZS5cclxuICAgICAqIFVzZWQgaW4gdGFibGUgY2VsbHMsIHN1bW1hcnkgY2FyZHMsIG9yIHJlYWRvbmx5IHZpZXdzLlxyXG4gICAgICpcclxuICAgICAqIERlZmF1bHQgYmVoYXZpb3I6XHJcbiAgICAgKiAtIG51bGwvdW5kZWZpbmVkIO+3vyBkYXNoICgtKSBjaGFyYWN0ZXJcclxuICAgICAqIC0gT3RoZXIgdmFsdWVzIO+3vyBTdHJpbmcgY29udmVyc2lvblxyXG4gICAgICpcclxuICAgICAqIFN1YmNsYXNzZXMgY2FuIG92ZXJyaWRlIGZvciBtb3JlIHNwZWNpZmljIGZvcm1hdHRpbmcuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEZvcm1hdGxhbmFjYWsgaGFtIGRlXHUwMDFmZXJcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBSYXcgdmFsdWUgdG8gZm9ybWF0XHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEt1bGxhbjFjMSBkb3N0dSBzdHJpbmcgZ++3v3N0ZXJpbWlcclxuICAgICAqICAgICAgICAgIEVOOiBVc2VyLWZyaWVuZGx5IHN0cmluZyByZXByZXNlbnRhdGlvblxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiAvLyBEYXRlRmllbGQgb3ZlcnJpZGUg77e/cm5lXHUwMDFmaVxyXG4gICAgICogcHJlc2VudCh2YWx1ZTogRGF0ZSB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICogICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcclxuICAgICAqICAgcmV0dXJuIG5ldyBJbnRsLkRhdGVUaW1lRm9ybWF0KCd0ci1UUicpLmZvcm1hdCh2YWx1ZSk7XHJcbiAgICAgKiB9XHJcbiAgICAgKlxyXG4gICAgICogLy8gQ3VycmVuY3lGaWVsZCBvdmVycmlkZSDvt79ybmVcdTAwMWZpXHJcbiAgICAgKiBwcmVzZW50KHZhbHVlOiBudW1iZXIgfCBudWxsKTogc3RyaW5nIHtcclxuICAgICAqICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XHJcbiAgICAgKiAgIHJldHVybiBuZXcgSW50bC5OdW1iZXJGb3JtYXQoJ3RyLVRSJywge1xyXG4gICAgICogICAgIHN0eWxlOiAnY3VycmVuY3knLFxyXG4gICAgICogICAgIGN1cnJlbmN5OiAnVFJZJ1xyXG4gICAgICogICB9KS5mb3JtYXQodmFsdWUpO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIHByZXNlbnQodmFsdWU6IFQgfCBudWxsKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcclxuICAgICAgICByZXR1cm4gU3RyaW5nKHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBVeWd1bGFtYSBp77e/aSB2ZXJpeWkgZDFfYSBha3RhcjFtIGZvcm1hdDFuYSBk77e/bu+3v19077e/cu+3v3IuXHJcbiAgICAgKiBBUEkgZ++3v25kZXJpbWksIEpTT04gZXhwb3J0IHZleWEgRXhjZWwgZXhwb3J0IGnvt79pbiBrdWxsYW4xbDFyLlxyXG4gICAgICpcclxuICAgICAqIFZhcnNheTFsYW4gZGF2cmFuMV8gZGVcdTAwMWZlcmkgb2xkdVx1MDAxZnUgZ2liaSBk77e/bmTvt79y77e/ci5cclxuICAgICAqIO+3v3plbCB0aXBsZXIgKERhdGUsIEZpbGUgdmIuKSBp77e/aW4gYWx0IHMxbjFmbGFyIG92ZXJyaWRlIGV0bWVsaWRpci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ29udmVydHMgaW4tYXBwIGRhdGEgdG8gZXhwb3J0IGZvcm1hdC5cclxuICAgICAqIFVzZWQgZm9yIEFQSSBzdWJtaXNzaW9uLCBKU09OIGV4cG9ydCwgb3IgRXhjZWwgZXhwb3J0LlxyXG4gICAgICpcclxuICAgICAqIERlZmF1bHQgYmVoYXZpb3IgcmV0dXJucyB0aGUgdmFsdWUgYXMgaXMuXHJcbiAgICAgKiBTdWJjbGFzc2VzIHNob3VsZCBvdmVycmlkZSBmb3Igc3BlY2lhbCB0eXBlcyAoRGF0ZSwgRmlsZSwgZXRjLikuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEQxX2EgYWt0YXIxbGFjYWsgdXlndWxhbWEgae+3v2kgZGVcdTAwMWZlclxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IEluLWFwcCB2YWx1ZSB0byBleHBvcnRcclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogU2VyaWFsaXplIGVkaWxtaV8gdmVyaVxyXG4gICAgICogICAgICAgICAgRU46IFNlcmlhbGl6ZWQgZGF0YVxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiAvLyBEYXRlRmllbGQgb3ZlcnJpZGUg77e/cm5lXHUwMDFmaVxyXG4gICAgICogdG9FeHBvcnQodmFsdWU6IERhdGUgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgKiAgIHJldHVybiB2YWx1ZT8udG9JU09TdHJpbmcoKSA/PyBudWxsO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIHRvRXhwb3J0KHZhbHVlOiBUIHwgbnVsbCk6IHVua25vd24ge1xyXG4gICAgICAgIHJldHVybiB2YWx1ZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIGhhbSB2ZXJpeWkgdXlndWxhbWEgdGlwaW5lIGTvt79u77e/X3Tvt79y77e/ci5cclxuICAgICAqIFpvZCBzY2hlbWEgaWxlIHBhcnNlIGVkZXJlayB0aXAgZ++3v3ZlbmxpXHUwMDFmaSBzYVx1MDAxZmxhci5cclxuICAgICAqXHJcbiAgICAgKiBCYV9hcjFzMXogcGFyc2UgZHVydW11bmRhIG51bGwgZO+3v25lciAoc2Vzc2l6IGhhdGEpLlxyXG4gICAgICogRGV0YXlsMSBoYXRhIGJpbGdpc2kgae+3v2luIGBmcm9tSW1wb3J0V2l0aERldGFpbHNgIGt1bGxhbjFuLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyByYXcgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZSB0byBhcHBsaWNhdGlvbiB0eXBlLlxyXG4gICAgICogUHJvdmlkZXMgdHlwZSBzYWZldHkgYnkgcGFyc2luZyB3aXRoIFpvZCBzY2hlbWEuXHJcbiAgICAgKlxyXG4gICAgICogUmV0dXJucyBudWxsIG9uIGZhaWxlZCBwYXJzZSAoc2lsZW50IGVycm9yKS5cclxuICAgICAqIFVzZSBgZnJvbUltcG9ydFdpdGhEZXRhaWxzYCBmb3IgZGV0YWlsZWQgZXJyb3IgaW5mb3JtYXRpb24uXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIGhhbSB2ZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IFBhcnNlIGVkaWxtaV8gZGVcdTAwMWZlciB2ZXlhIGhhdGEgZHVydW11bmRhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBQYXJzZWQgdmFsdWUgb3IgbnVsbCBvbiBlcnJvclxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiBjb25zdCBkYXRlRmllbGQgPSBuZXcgRGF0ZUZpZWxkKCdzdGFydERhdGUnLCAnQmFfbGFuZzHvt78nKTtcclxuICAgICAqXHJcbiAgICAgKiAvLyBBUEknZGVuIGdlbGVuIElTTyBzdHJpbmdcclxuICAgICAqIGNvbnN0IGRhdGUgPSBkYXRlRmllbGQuZnJvbUltcG9ydCgnMjAyNC0wMS0xNVQxMDozMDowMFonKTtcclxuICAgICAqIC8vIGRhdGUgPSBEYXRlIG9iamVjdCB2ZXlhIG51bGxcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IFQgfCBudWxsIHtcclxuICAgICAgICBjb25zdCByZXN1bHQgPSB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShyYXcpO1xyXG4gICAgICAgIHJldHVybiByZXN1bHQuc3VjY2VzcyA/IHJlc3VsdC5kYXRhIDogbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBkZXRheWwxIHNvbnXvt79sYSBiaXJsaWt0ZSBwYXJzZSBlZGVyLlxyXG4gICAgICogZnJvbUltcG9ydCd0YW4gZmFyazE6IEhhdGEgZHVydW11bmRhIGRldGF5bDEgaGF0YSBiaWxnaXNpIGTvt79uZXIuXHJcbiAgICAgKlxyXG4gICAgICogS3VsbGFuMW0gc2VuYXJ5b2xhcjE6XHJcbiAgICAgKiAtIFRvcGx1IGltcG9ydCBpX2xlbWxlcmluZGUgaGF0YSByYXBvcmxhbWFcclxuICAgICAqIC0gS3VsbGFuMWMxeWEgc3Blc2lmaWsgaGF0YSBtZXNhajEgZ++3v3N0ZXJtZVxyXG4gICAgICogLSBIYXRhIGxvZ2xhbWFzMVxyXG4gICAgICpcclxuICAgICAqIEVOOiBQYXJzZXMgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZSB3aXRoIGRldGFpbGVkIHJlc3VsdC5cclxuICAgICAqIERpZmZlcnMgZnJvbSBmcm9tSW1wb3J0OiBSZXR1cm5zIGRldGFpbGVkIGVycm9yIGluZm8gb24gZmFpbHVyZS5cclxuICAgICAqXHJcbiAgICAgKiBVc2FnZSBzY2VuYXJpb3M6XHJcbiAgICAgKiAtIEVycm9yIHJlcG9ydGluZyBpbiBidWxrIGltcG9ydCBvcGVyYXRpb25zXHJcbiAgICAgKiAtIFNob3dpbmcgc3BlY2lmaWMgZXJyb3IgbWVzc2FnZXMgdG8gdXNlclxyXG4gICAgICogLSBFcnJvciBsb2dnaW5nXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBEMV8ga2F5bmFrdGFuIGdlbGVuIGhhbSB2ZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEJhX2FyMS9oYXRhIGR1cnVtdSwgdmVyaSB2ZSBoYXRhIGRldGF5bGFyMW4xIGnvt79lcmVuIG5lc25lXHJcbiAgICAgKiAgICAgICAgICBFTjogT2JqZWN0IGNvbnRhaW5pbmcgc3VjY2Vzcy9lcnJvciBzdGF0dXMsIGRhdGEsIGFuZCBlcnJvciBkZXRhaWxzXHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIGNvbnN0IHJlc3VsdCA9IGZpZWxkLmZyb21JbXBvcnRXaXRoRGV0YWlscyhyYXdWYWx1ZSk7XHJcbiAgICAgKlxyXG4gICAgICogaWYgKHJlc3VsdC5zdWNjZXNzKSB7XHJcbiAgICAgKiAgIGNvbnNvbGUubG9nKCdWZXJpOicsIHJlc3VsdC5kYXRhKTtcclxuICAgICAqIH0gZWxzZSB7XHJcbiAgICAgKiAgIGNvbnNvbGUuZXJyb3IoJ0hhdGE6JywgcmVzdWx0LmVycm9yPy5tZXNzYWdlKTtcclxuICAgICAqICAgY29uc29sZS5lcnJvcignS29udW06JywgcmVzdWx0LmVycm9yPy5wYXRoPy5qb2luKCcuJykpO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIGZyb21JbXBvcnRXaXRoRGV0YWlscyhyYXc6IHVua25vd24pOiBJbXBvcnRSZXN1bHQ8VD4ge1xyXG4gICAgICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKHJhdyk7XHJcblxyXG4gICAgICAgIGlmIChyZXN1bHQuc3VjY2Vzcykge1xyXG4gICAgICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICAgICAgc3VjY2VzczogdHJ1ZSxcclxuICAgICAgICAgICAgICAgIGRhdGE6IHJlc3VsdC5kYXRhLFxyXG4gICAgICAgICAgICB9O1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgY29uc3QgZmlyc3RFcnJvciA9IHJlc3VsdC5lcnJvci5lcnJvcnNbMF07XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgc3VjY2VzczogZmFsc2UsXHJcbiAgICAgICAgICAgIGRhdGE6IG51bGwsXHJcbiAgICAgICAgICAgIGVycm9yOiB7XHJcbiAgICAgICAgICAgICAgICBtZXNzYWdlOiBmaXJzdEVycm9yPy5tZXNzYWdlID8/ICdHZe+3v2Vyc2l6IHZlcmknLFxyXG4gICAgICAgICAgICAgICAgcGF0aDogZmlyc3RFcnJvcj8ucGF0aCxcclxuICAgICAgICAgICAgICAgIGNvZGU6IGZpcnN0RXJyb3I/LmNvZGUsXHJcbiAgICAgICAgICAgIH0sXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBGaWx0cmVsZW1lIGFyYXnvt796bGVyaW5kZSBrdWxsYW4xbGFjYWsgazFzYSDvt79uaXpsZW1lIG1ldG5pIG9sdV90dXJ1ci5cclxuICAgICAqIEFrdGlmIGZpbHRyZSBjaGlwJ2xlcmluZGUgdmV5YSDvt796ZXQgZ++3v3Lvt79u77e/bWxlcmRlIGfvt79zdGVyaWxpci5cclxuICAgICAqXHJcbiAgICAgKiBWYXJzYXkxbGFuIGRhdnJhbjFfIGBwcmVzZW50KClgIG1ldG9kdW51IGt1bGxhbjFyLlxyXG4gICAgICogTnVsbCBkZVx1MDAxZmVybGVyIGnvt79pbiBudWxsIGTvt79uZXIgKGZpbHRyZSBjaGlwJ2kgZ++3v3N0ZXJpbG1leikuXHJcbiAgICAgKlxyXG4gICAgICogRU46IEdlbmVyYXRlcyBzaG9ydCBwcmV2aWV3IHRleHQgZm9yIHVzZSBpbiBmaWx0ZXJpbmcgaW50ZXJmYWNlcy5cclxuICAgICAqIERpc3BsYXllZCBpbiBhY3RpdmUgZmlsdGVyIGNoaXBzIG9yIHN1bW1hcnkgdmlld3MuXHJcbiAgICAgKlxyXG4gICAgICogRGVmYXVsdCBiZWhhdmlvciB1c2VzIHRoZSBgcHJlc2VudCgpYCBtZXRob2QuXHJcbiAgICAgKiBSZXR1cm5zIG51bGwgZm9yIG51bGwgdmFsdWVzIChmaWx0ZXIgY2hpcCBub3Qgc2hvd24pLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiDvt79uaXpsZW5lY2VrIGRlXHUwMDFmZXJcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBWYWx1ZSB0byBwcmV2aWV3XHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEsxc2Eg77e/bml6bGVtZSBtZXRuaSB2ZXlhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBTaG9ydCBwcmV2aWV3IHRleHQgb3IgbnVsbFxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiAvLyBEYXRlUmFuZ2VGaWVsZCBvdmVycmlkZSDvt79ybmVcdTAwMWZpXHJcbiAgICAgKiBmaWx0ZXJQcmV2aWV3KHZhbHVlOiBEYXRlUmFuZ2UgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgKiAgIGlmICghdmFsdWU/LnN0YXJ0IHx8ICF2YWx1ZT8uZW5kKSByZXR1cm4gbnVsbDtcclxuICAgICAqICAgcmV0dXJuIGAke3RoaXMuZm9ybWF0RGF0ZSh2YWx1ZS5zdGFydCl9IC0gJHt0aGlzLmZvcm1hdERhdGUodmFsdWUuZW5kKX1gO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIGZpbHRlclByZXZpZXcodmFsdWU6IFQgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiBudWxsO1xyXG4gICAgICAgIHJldHVybiB0aGlzLnByZXNlbnQodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IENvbmZpZydkZWtpIGByZXF1aXJlZGAgYXlhcjFuYSBn77e/cmUgX2VtYXkxIG51bGxhYmxlL29wdGlvbmFsIHlhcGFyIHZleWEgb2xkdVx1MDAxZnUgZ2liaSBiMXJhazFyLlxyXG4gICAgICogQnUgbWV0b2QgYWx0IHMxbjFmbGFyMW4gc2NoZW1hKCkgbWV0b2R1bmRhIGt1bGxhbjFsbWFrIO+3v3plcmUgdGFzYXJsYW5tMV90MXIuXHJcbiAgICAgKlxyXG4gICAgICogRGF2cmFuMV86XHJcbiAgICAgKiAtIGNvbmZpZy5yZXF1aXJlZCA9IHRydWUg77e/IF5lbWEgb2xkdVx1MDAxZnUgZ2liaSBk77e/bmVyICh6b3J1bmx1KVxyXG4gICAgICogLSBjb25maWcucmVxdWlyZWQgPSBmYWxzZS91bmRlZmluZWQg77e/IF5lbWEgbnVsbGFibGUoKS5vcHRpb25hbCgpIG9sdXJcclxuICAgICAqXHJcbiAgICAgKiBFTjogTWFrZXMgdGhlIHNjaGVtYSBudWxsYWJsZS9vcHRpb25hbCBiYXNlZCBvbiB0aGUgYHJlcXVpcmVkYCBzZXR0aW5nIGluIGNvbmZpZywgb3IgbGVhdmVzIGl0IGFzIGlzLlxyXG4gICAgICogVGhpcyBtZXRob2QgaXMgZGVzaWduZWQgdG8gYmUgdXNlZCBpbiBzdWJjbGFzc2VzJyBzY2hlbWEoKSBtZXRob2QuXHJcbiAgICAgKlxyXG4gICAgICogQmVoYXZpb3I6XHJcbiAgICAgKiAtIGNvbmZpZy5yZXF1aXJlZCA9IHRydWUg77e/IFNjaGVtYSByZXR1cm5lZCBhcyBpcyAocmVxdWlyZWQpXHJcbiAgICAgKiAtIGNvbmZpZy5yZXF1aXJlZCA9IGZhbHNlL3VuZGVmaW5lZCDvt78gU2NoZW1hIGJlY29tZXMgbnVsbGFibGUoKS5vcHRpb25hbCgpXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHNjaGVtYSAtIFRSOiAwX2xlbmVjZWsgWm9kIF9lbWFzMVxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBab2Qgc2NoZW1hIHRvIHByb2Nlc3NcclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogUmVxdWlyZWQgZHVydW11bmEgZ++3v3JlIG1vZGlmaXllIGVkaWxtaV8gX2VtYVxyXG4gICAgICogICAgICAgICAgRU46IFNjaGVtYSBtb2RpZmllZCBhY2NvcmRpbmcgdG8gcmVxdWlyZWQgc3RhdHVzXHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIC8vIEFsdCBzMW4xZnRhIGt1bGxhbjFtXHJcbiAgICAgKiBzY2hlbWEoKTogei5ab2RUeXBlPHN0cmluZz4ge1xyXG4gICAgICogICBjb25zdCBiYXNlID0gei5zdHJpbmcoKS5taW4oMSwgJ0J1IGFsYW4gem9ydW5sdWR1cicpO1xyXG4gICAgICogICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKlxyXG4gICAgICogQHByb3RlY3RlZFxyXG4gICAgICovXHJcbiAgICBwcm90ZWN0ZWQgYXBwbHlSZXF1aXJlZDxTIGV4dGVuZHMgei5ab2RUeXBlPihzY2hlbWE6IFMpOiBab2RUeXBlPFR5cGVPZjxTPj4ge1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5yZXF1aXJlZCkge1xyXG4gICAgICAgICAgICByZXR1cm4gc2NoZW1hIGFzIFM7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIC8vIFRSOiBab3J1bmx1IGRlXHUwMDFmaWxzZSBudWxsIHZleWEgdW5kZWZpbmVkIGthYnVsIGVkaWxpclxyXG4gICAgICAgIC8vIEVOOiBJZiBub3QgcmVxdWlyZWQsIG51bGwgb3IgdW5kZWZpbmVkIGlzIGFjY2VwdGVkXHJcbiAgICAgICAgcmV0dXJuIHNjaGVtYS5udWxsYWJsZSgpLm9wdGlvbmFsKCkgYXMgei5ab2RUeXBlPHouaW5mZXI8Uz4+O1xyXG4gICAgfVxyXG59XHJcbiJdfQ==