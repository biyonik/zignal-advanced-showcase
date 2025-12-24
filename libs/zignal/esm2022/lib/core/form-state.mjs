import { computed, signal } from '@angular/core';
import { z } from 'zod';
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
export class FormSchema {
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
export function createFormSchema(fields) {
    return new FormSchema(fields);
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZm9ybS1zdGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mb3JtLXN0YXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxRQUFRLEVBQUUsTUFBTSxFQUFVLE1BQU0sZUFBZSxDQUFDO0FBQ3pELE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUErT3hCLGdGQUFnRjtBQUNoRixnREFBZ0Q7QUFDaEQsd0JBQXdCO0FBQ3hCLGdGQUFnRjtBQUVoRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBQ0gsU0FBUyxTQUFTLENBQ2hCLENBQVUsRUFDVixDQUFVLEVBQ1YsVUFBVSxJQUFJLE9BQU8sRUFBdUI7SUFFNUMsMkNBQTJDO0lBQzNDLHVDQUF1QztJQUN2QyxJQUFJLENBQUMsS0FBSyxDQUFDO1FBQUUsT0FBTyxJQUFJLENBQUM7SUFDekIsSUFBSSxDQUFDLElBQUksSUFBSSxJQUFJLENBQUMsSUFBSSxJQUFJO1FBQUUsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNDLElBQUksT0FBTyxDQUFDLEtBQUssT0FBTyxDQUFDO1FBQUUsT0FBTyxLQUFLLENBQUM7SUFFeEMsdUNBQXVDO0lBQ3ZDLHFDQUFxQztJQUNyQyxJQUFJLENBQUMsWUFBWSxJQUFJLElBQUksQ0FBQyxZQUFZLElBQUksRUFBRSxDQUFDO1FBQzNDLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztJQUNyQyxDQUFDO0lBRUQscURBQXFEO0lBQ3JELGdEQUFnRDtJQUNoRCxJQUFJLE9BQU8sQ0FBQyxLQUFLLFFBQVEsSUFBSSxPQUFPLENBQUMsS0FBSyxRQUFRLEVBQUUsQ0FBQztRQUNuRCxNQUFNLElBQUksR0FBRyxDQUFXLENBQUM7UUFDekIsTUFBTSxJQUFJLEdBQUcsQ0FBVyxDQUFDO1FBRXpCLGtDQUFrQztRQUNsQywrQkFBK0I7UUFDL0Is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O09BZUc7SUFDSCxRQUFRLENBQUMsSUFBWTtRQUNuQixPQUFPLElBQUksQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2pDLENBQUM7SUFFRDs7Ozs7O09BTUc7SUFDSCxTQUFTO1FBQ1AsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDO0lBQ3JCLENBQUM7SUFFRDs7Ozs7Ozs7T0FRRztJQUNILFNBQVM7UUFDUCxPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekMsQ0FBQztJQUVEOzs7Ozs7T0FNRztJQUNILFFBQVE7UUFDTixPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDeEMsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsWUFBWTtRQUNWLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQztJQUN4QixDQUFDO0NBQ0Y7QUFFRCxnRkFBZ0Y7QUFDaEYsNENBQTRDO0FBQzVDLHVCQUF1QjtBQUN2QixnRkFBZ0Y7QUFFaEY7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUJHO0FBQ0gsTUFBTSxVQUFVLGdCQUFnQixDQUM5QixNQUF5QjtJQUV6QixPQUFPLElBQUksVUFBVSxDQUFJLE1BQU0sQ0FBQyxDQUFDO0FBQ25DLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBjb21wdXRlZCwgc2lnbmFsLCBTaWduYWwgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7RmllbGRWYWx1ZSwgSUZpZWxkfSBmcm9tIFwiLi9pbnRlcmZhY2VzXCI7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogRm9ybSBkdXJ1bXUgKHN0YXRlKSB5w7ZuZXRpbWkgacOnaW4gdGVtZWwgc8SxbsSxZiB2ZSBpbnRlcmZhY2UnbGVyLlxyXG4gKiBBbmd1bGFyIFNpZ25hbHMga3VsbGFuYXJhayByZWFrdGlmIGZvcm0gc3RhdGUgecO2bmV0aW1pIHNhxJ9sYXIuXHJcbiAqXHJcbiAqIEVOOiBCYXNlIGNsYXNzIGFuZCBpbnRlcmZhY2VzIGZvciBmb3JtIHN0YXRlIG1hbmFnZW1lbnQuXHJcbiAqIFByb3ZpZGVzIHJlYWN0aXZlIGZvcm0gc3RhdGUgbWFuYWdlbWVudCB1c2luZyBBbmd1bGFyIFNpZ25hbHMuXHJcbiAqXHJcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxyXG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxyXG4gKi9cclxuXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbi8vIFRSOiBUeXBlIERlZmluaXRpb25zXHJcbi8vIEVOOiBUeXBlIERlZmluaXRpb25zXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IEZvcm0gdmVyaSB5YXDEsXPEsSBpw6dpbiBlc25layBjb25zdHJhaW50LlxyXG4gKiBJbnRlcmZhY2UnbGVyaW4gW2tleTogc3RyaW5nXTogdW5rbm93biBnZXJla3Rpcm1lc2luaSDDtm5sZXIuXHJcbiAqXHJcbiAqIEVOOiBGbGV4aWJsZSBjb25zdHJhaW50IGZvciBmb3JtIGRhdGEgc3RydWN0dXJlLlxyXG4gKiBQcmV2ZW50cyBpbnRlcmZhY2VzIGZyb20gcmVxdWlyaW5nIFtrZXk6IHN0cmluZ106IHVua25vd24uXHJcbiAqL1xyXG4vLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLWV4cGxpY2l0LWFueVxyXG5leHBvcnQgdHlwZSBGb3JtRGF0YVR5cGUgPSBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IEludGVyZmFjZXMgLSBBcmF577+9emxlclxyXG4vLyBFTjogSW50ZXJmYWNlc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtJ3VuIGFubMSxayBkdXJ1bXVudSAoc3RhdGUpIHZlIHnvv71uZXRpbSBtZXRvZGxhcsSxbsSxIGJhcsSxbmTEsXJhbiBhcmF577+9ei5cclxuICogQW5ndWxhciBTaWduYWxzIHRhYmFubMSxZMSxcjsgZm9ybSBkZVx1MDAxZmlfaWtsaWtsZXJpIGFuxLFuZGEgdmUgcGVyZm9ybWFuc2zEsSBfZWtpbGRlXHJcbiAqIFVJJ2EgeWFuc8SxciAoZmluZS1ncmFpbmVkIHJlYWN0aXZpdHkpLlxyXG4gKlxyXG4gKiBFTjogSW50ZXJmYWNlIGhvbGRpbmcgdGhlIGZvcm0ncyBpbnN0YW50IHN0YXRlIGFuZCBtYW5hZ2VtZW50IG1ldGhvZHMuXHJcbiAqIEJhc2VkIG9uIEFuZ3VsYXIgU2lnbmFsczsgZm9ybSBjaGFuZ2VzIGFyZSByZWZsZWN0ZWQgdG8gVUkgaW5zdGFudGx5XHJcbiAqIGFuZCBwZXJmb3JtYW50bHkgKGZpbmUtZ3JhaW5lZCByZWFjdGl2aXR5KS5cclxuICpcclxuICogQHRlbXBsYXRlIFQgLSBUUjogRm9ybSB2ZXJpc2luaW4gdGlwaSAvIEVOOiBUeXBlIG9mIGZvcm0gZGF0YVxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIGludGVyZmFjZSBMb2dpbkZvcm0ge1xyXG4gKiAgIGVtYWlsOiBzdHJpbmc7XHJcbiAqICAgcGFzc3dvcmQ6IHN0cmluZztcclxuICogfVxyXG4gKlxyXG4gKiBjb25zdCBmb3JtOiBGb3JtU3RhdGU8TG9naW5Gb3JtPiA9IHNjaGVtYS5jcmVhdGVGb3JtKHtcclxuICogICBlbWFpbDogJycsXHJcbiAqICAgcGFzc3dvcmQ6ICcnXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBSZWFrdGlmIHN0YXRlIG9rdW1hXHJcbiAqIGNvbnNvbGUubG9nKGZvcm0udmFsdWVzKCkpOyAgICAgICAgLy8geyBlbWFpbDogJycsIHBhc3N3b3JkOiAnJyB9XHJcbiAqIGNvbnNvbGUubG9nKGZvcm0udmFsaWQoKSk7ICAgICAgICAgLy8gZmFsc2VcclxuICpcclxuICogLy8gRGVcdTAwMWZlciBn77+9bmNlbGxlbWVcclxuICogZm9ybS5zZXRWYWx1ZSgnZW1haWwnLCAndGVzdEBleGFtcGxlLmNvbScpO1xyXG4gKlxyXG4gKiAvLyBTdWJtaXQg77+9bmNlc2lcclxuICogY29uc3QgaXNWYWxpZCA9IGF3YWl0IGZvcm0udmFsaWRhdGVBbGwoKTtcclxuICogaWYgKGlzVmFsaWQpIHtcclxuICogICBjb25zdCBkYXRhID0gZm9ybS5nZXRWYWx1ZXMoKTtcclxuICogICAvLyBBUEkneWUgZ++/vW5kZXJcclxuICogfVxyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgRm9ybVN0YXRlPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+IHtcclxuICAvKipcclxuICAgKiBUUjogSGVyIGFsYW4gae+/vWluIHJlYWt0aWYgc3RhdGUgKEZpZWxkVmFsdWUpIHR1dGFuIG5lc25lIGhhcml0YXPEsS5cclxuICAgKiBBbGFuIGFkxLFuYSBn77+9cmUgZXJpX2ltIHNhXHUwMDFmbGFyLlxyXG4gICAqXHJcbiAgICogRU46IE9iamVjdCBtYXAgaG9sZGluZyByZWFjdGl2ZSBzdGF0ZSAoRmllbGRWYWx1ZSkgZm9yIGVhY2ggZmllbGQuXHJcbiAgICogUHJvdmlkZXMgYWNjZXNzIGJ5IGZpZWxkIG5hbWUuXHJcbiAgICpcclxuICAgKiBAZXhhbXBsZVxyXG4gICAqIGBgYHR5cGVzY3JpcHRcclxuICAgKiBmb3JtLmZpZWxkcy5lbWFpbC52YWx1ZSgpOyAgICAgIC8vIE1ldmN1dCBkZVx1MDAxZmVyXHJcbiAgICogZm9ybS5maWVsZHMuZW1haWwuZXJyb3IoKTsgICAgICAvLyBIYXRhIG1lc2FqxLEgKG51bGwgaXNlIGhhdGEgeW9rKVxyXG4gICAqIGZvcm0uZmllbGRzLmVtYWlsLnRvdWNoZWQoKTsgICAgLy8gS3VsbGFuxLFjxLEgZG9rdW5kdSBtdT9cclxuICAgKiBmb3JtLmZpZWxkcy5lbWFpbC52YWxpZCgpOyAgICAgIC8vIEdl77+9ZXJsaSBtaT9cclxuICAgKiBgYGBcclxuICAgKi9cclxuICBmaWVsZHM6IHsgW0sgaW4ga2V5b2YgVF06IEZpZWxkVmFsdWU8VFtLXT4gfTtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IFTvv71tIGZvcm0gZGVcdTAwMWZlcmxlcmluaSB0ZWsgbmVzbmUgb2xhcmFrIGTvv71uZO+/vXJlbiBjb21wdXRlZCBzaWduYWwuXHJcbiAgICogSGVyaGFuZ2kgYmlyIGFsYW4gZGVcdTAwMWZpX3RpXHUwMDFmaW5kZSBvdG9tYXRpayBn77+9bmNlbGxlbmlyLlxyXG4gICAqXHJcbiAgICogRU46IENvbXB1dGVkIHNpZ25hbCByZXR1cm5pbmcgYWxsIGZvcm0gdmFsdWVzIGFzIHNpbmdsZSBvYmplY3QuXHJcbiAgICogQXV0b21hdGljYWxseSB1cGRhdGVzIHdoZW4gYW55IGZpZWxkIGNoYW5nZXMuXHJcbiAgICovXHJcbiAgdmFsdWVzOiBTaWduYWw8VD47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBGb3JtJ3VuIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaW5pIHR1dGFuIHNpZ25hbC5cclxuICAgKiByZXNldCgpIO+/vWFcdTAwMWZyxLFsZMSxXHUwMDFmxLFuZGEgYnUgZGVcdTAwMWZlcmxlcmUgZO+/vW7vv71s77+9ci5cclxuICAgKlxyXG4gICAqIEVOOiBTaWduYWwgaG9sZGluZyBpbml0aWFsIHZhbHVlcyBvZiB0aGUgZm9ybS5cclxuICAgKiBGb3JtIHJldHVybnMgdG8gdGhlc2UgdmFsdWVzIHdoZW4gcmVzZXQoKSBpcyBjYWxsZWQuXHJcbiAgICovXHJcbiAgaW5pdGlhbFZhbHVlczogU2lnbmFsPFQ+O1xyXG5cclxuICAvKipcclxuICAgKiBUUjogRm9ybSd1biBnZW5lbCBnZe+/vWVybGlsaWsgZHVydW11LlxyXG4gICAqIFTvv71tIGFsYW5sYXIgZ2Xvv71lcmxpeXNlIGB0cnVlYCwgZW4gYXogYmlyIGhhdGEgdmFyc2EgYGZhbHNlYC5cclxuICAgKlxyXG4gICAqIEVOOiBPdmVyYWxsIHZhbGlkaXR5IHN0YXR1cyBvZiB0aGUgZm9ybS5cclxuICAgKiBgdHJ1ZWAgaWYgYWxsIGZpZWxkcyB2YWxpZCwgYGZhbHNlYCBpZiBhdCBsZWFzdCBvbmUgZXJyb3IuXHJcbiAgICovXHJcbiAgdmFsaWQ6IFNpZ25hbDxib29sZWFuPjtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEFsYW4gYmF6bMSxIGhhdGEgbWVzYWpsYXLEsW7EsSBp77+9ZXJlbiBzaWduYWwuXHJcbiAgICpcclxuICAgKiBFTjogU2lnbmFsIGNvbnRhaW5pbmcgZmllbGQtYmFzZWQgZXJyb3IgbWVzc2FnZXMuXHJcbiAgICpcclxuICAgKiBAZXhhbXBsZSB7IGVtYWlsOiBcIkdl77+9ZXJzaXogZm9ybWF0XCIsIHBhc3N3b3JkOiBudWxsIH1cclxuICAgKi9cclxuICBlcnJvcnM6IFNpZ25hbDxQYXJ0aWFsPFJlY29yZDxrZXlvZiBULCBzdHJpbmcgfCBudWxsPj4+O1xyXG5cclxuICAvKipcclxuICAgKiBUUjogRm9ybSd1biBcImtpcmxpXCIgb2x1cCBvbG1hZMSxXHUwMDFmxLEgLSBiYV9sYW5nxLHvv70gZGVcdTAwMWZlcmluZGVuIGZhcmtsxLEgbcSxP1xyXG4gICAqXHJcbiAgICogRU46IFdoZXRoZXIgZm9ybSBpcyBcImRpcnR5XCIgLSBkaWZmZXJlbnQgZnJvbSBpbml0aWFsIHZhbHVlcz9cclxuICAgKi9cclxuICBkaXJ0eTogU2lnbmFsPGJvb2xlYW4+O1xyXG5cclxuICAvKipcclxuICAgKiBUUjogRm9ybSd1biBcInRlbWl6XCIgb2x1cCBvbG1hZMSxXHUwMDFmxLEgLSBoae+/vWJpciBhbGFuYSBkb2t1bnVsbWFkxLEgbcSxP1xyXG4gICAqXHJcbiAgICogRU46IFdoZXRoZXIgZm9ybSBpcyBcInByaXN0aW5lXCIgLSBubyBmaWVsZCBoYXMgYmVlbiB0b3VjaGVkP1xyXG4gICAqL1xyXG4gIHByaXN0aW5lOiBTaWduYWw8Ym9vbGVhbj47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBU77+9bSBhbGFubGFyxLEgXCJkb2t1bnVsbXVfXCIgb2xhcmFrIGlfYXJldGxlci5cclxuICAgKiBTdWJtaXQg77+9bmNlc2kgdO+/vW0gaGF0YWxhcsSxIGfvv71zdGVybWVrIGnvv71pbiBrdWxsYW7EsWzEsXIuXHJcbiAgICpcclxuICAgKiBFTjogTWFya3MgYWxsIGZpZWxkcyBhcyBcInRvdWNoZWRcIi5cclxuICAgKiBVc2VkIHRvIHNob3cgYWxsIGVycm9ycyBiZWZvcmUgc3VibWl0LlxyXG4gICAqL1xyXG4gIHRvdWNoQWxsOiAoKSA9PiB2b2lkO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogRm9ybXUgYmFfbGFuZ8Sx77+9IGRlXHUwMDFmZXJsZXJpbmUgc8SxZsSxcmxhci5cclxuICAgKiBZZW5pIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaSB2ZXJpbGViaWxpci5cclxuICAgKlxyXG4gICAqIEVOOiBSZXNldHMgZm9ybSB0byBpbml0aWFsIHZhbHVlcy5cclxuICAgKiBOZXcgaW5pdGlhbCB2YWx1ZXMgY2FuIGJlIHByb3ZpZGVkLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIG5ld0luaXRpYWwgLSBUUjogWWVuaSBiYV9sYW5nxLHvv70gZGVcdTAwMWZlcmxlcmkgKG9wc2l5b25lbClcclxuICAgKiAgICAgICAgICAgICAgICAgICAgIEVOOiBOZXcgaW5pdGlhbCB2YWx1ZXMgKG9wdGlvbmFsKVxyXG4gICAqL1xyXG4gIHJlc2V0OiAobmV3SW5pdGlhbD86IFBhcnRpYWw8VD4pID0+IHZvaWQ7XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBCZWxpcmxpIGJpciBhbGFuxLFuIGRlXHUwMDFmZXJpbmkgZ++/vW5jZWxsZXIuXHJcbiAgICpcclxuICAgKiBFTjogVXBkYXRlcyB2YWx1ZSBvZiBzcGVjaWZpYyBmaWVsZC5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXHJcbiAgICogQHBhcmFtIHZhbHVlIC0gVFI6IFllbmkgZGVcdTAwMWZlciAvIEVOOiBOZXcgdmFsdWVcclxuICAgKi9cclxuICBzZXRWYWx1ZTogPEsgZXh0ZW5kcyBrZXlvZiBUPihuYW1lOiBLLCB2YWx1ZTogVFtLXSkgPT4gdm9pZDtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJpcmRlbiBmYXpsYSBhbGFuIGRlXHUwMDFmZXJpbmkgdGVrIHNlZmVyZGUgZ++/vW5jZWxsZXIuXHJcbiAgICpcclxuICAgKiBFTjogVXBkYXRlcyBtdWx0aXBsZSBmaWVsZCB2YWx1ZXMgYXQgb25jZS5cclxuICAgKlxyXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogR++/vW5jZWxsZW5lY2VrIGRlXHUwMDFmZXJsZXIgLyBFTjogVmFsdWVzIHRvIHVwZGF0ZVxyXG4gICAqL1xyXG4gIHBhdGNoVmFsdWVzOiAodmFsdWVzOiBQYXJ0aWFsPFQ+KSA9PiB2b2lkO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogWm9kIF9lbWFzxLFuZGFuIGdl77+9aXJpbG1pXywgdHlwZS1zYWZlIGZvcm0gZGVcdTAwMWZlcmxlcmluaSBk77+9bmTvv71y77+9ci5cclxuICAgKlxyXG4gICAqIEVOOiBSZXR1cm5zIHR5cGUtc2FmZSBmb3JtIHZhbHVlcyBwYXNzZWQgdGhyb3VnaCBab2Qgc2NoZW1hLlxyXG4gICAqXHJcbiAgICogQHRocm93cyBUUjogRm9ybSBnZe+/vWVyc2l6c2UgWm9kIGhhdGFzxLEgZsSxcmxhdMSxclxyXG4gICAqICAgICAgICAgRU46IFRocm93cyBab2QgZXJyb3IgaWYgZm9ybSBpcyBpbnZhbGlkXHJcbiAgICovXHJcbiAgZ2V0VmFsdWVzOiAoKSA9PiBUO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogU2FkZWNlIGRlXHUwMDFmaV9lbiAoZGlydHkpIGFsYW5sYXLEsW4gZGVcdTAwMWZlcmxlcmluaSBk77+9bmTvv71y77+9ci5cclxuICAgKiBQYXRjaCB1cGRhdGUgQVBJJ2xlcmkgae+/vWluIGt1bGxhbsSxX2zEsWTEsXIuXHJcbiAgICpcclxuICAgKiBFTjogUmV0dXJucyBvbmx5IHZhbHVlcyBvZiBjaGFuZ2VkIChkaXJ0eSkgZmllbGRzLlxyXG4gICAqIFVzZWZ1bCBmb3IgcGF0Y2ggdXBkYXRlIEFQSXMuXHJcbiAgICovXHJcbiAgZ2V0RGlydHlWYWx1ZXM6ICgpID0+IFBhcnRpYWw8VD47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBU77+9bSBhbGFubGFyxLEgdmFsaWRhdGUgZWRlciB2ZSBzb251Y3UgZO+/vW5lci5cclxuICAgKiBTdWJtaXQg77+9bmNlc2kg77+9YVx1MDAxZnLEsWxtYWzEsWTEsXIuXHJcbiAgICpcclxuICAgKiBFTjogVmFsaWRhdGVzIGFsbCBmaWVsZHMgYW5kIHJldHVybnMgcmVzdWx0LlxyXG4gICAqIFNob3VsZCBiZSBjYWxsZWQgYmVmb3JlIHN1Ym1pdC5cclxuICAgKlxyXG4gICAqIEByZXR1cm5zIFRSOiBGb3JtIGdl77+9ZXJsaSBpc2UgdHJ1ZSAvIEVOOiBUcnVlIGlmIGZvcm0gaXMgdmFsaWRcclxuICAgKi9cclxuICB2YWxpZGF0ZUFsbDogKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJlbGlybGkgYmlyIGFsYW7EsSBkaXJ0eSBvbGFyYWsgaV9hcmV0bGVyLlxyXG4gICAqXHJcbiAgICogRU46IE1hcmtzIHNwZWNpZmljIGZpZWxkIGFzIGRpcnR5LlxyXG4gICAqXHJcbiAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbiBhZMSxIC8gRU46IEZpZWxkIG5hbWVcclxuICAgKi9cclxuICBtYXJrRGlydHk6IChuYW1lOiBrZXlvZiBUKSA9PiB2b2lkO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogVO+/vW0gYWxhbmxhcsSxIHRvdWNoZWQ9ZmFsc2UgeWFwYXIuXHJcbiAgICpcclxuICAgKiBFTjogU2V0cyB0b3VjaGVkPWZhbHNlIGZvciBhbGwgZmllbGRzLlxyXG4gICAqL1xyXG4gIG1hcmtQcmlzdGluZTogKCkgPT4gdm9pZDtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IENyb3NzLWZpZWxkIHZhbGlkYXRpb24gaGF0YWxhcsSxLlxyXG4gICAqIEFsYW4gYmF6bMSxIGRlxJ9pbCwgZm9ybSBnZW5lbGluZGUgdmFsaWRhc3lvbiBoYXRhbGFyxLEuXHJcbiAgICpcclxuICAgKiBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBlcnJvcnMuXHJcbiAgICogRm9ybS13aWRlIHZhbGlkYXRpb24gZXJyb3JzLCBub3QgZmllbGQtc3BlY2lmaWMuXHJcbiAgICpcclxuICAgKiBAZXhhbXBsZSB7IHBhc3N3b3JkTWF0Y2g6IFwixZ5pZnJlbGVyIGXFn2xlxZ9taXlvclwiIH1cclxuICAgKi9cclxuICBjcm9zc0Vycm9yczogU2lnbmFsPFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+PjtcclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IFV0aWxpdHkgRnVuY3Rpb25zIC0gWWFyZMSxbWPEsSBGb25rc2l5b25sYXJcclxuLy8gRU46IFV0aWxpdHkgRnVuY3Rpb25zXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IDBraSBkZVx1MDAxZmVyaW4gZGVyaW4gZV9pdGxpXHUwMDFmaW5pIGtvbnRyb2wgZWRlci5cclxuICogQ2lyY3VsYXIgcmVmZXJlbmNlIGtvcnVtYXPEsSBpbGUgc3RhY2sgb3ZlcmZsb3cndSDvv71ubGVyLlxyXG4gKlxyXG4gKiBFTjogQ2hlY2tzIGRlZXAgZXF1YWxpdHkgb2YgdHdvIHZhbHVlcy5cclxuICogUHJldmVudHMgc3RhY2sgb3ZlcmZsb3cgd2l0aCBjaXJjdWxhciByZWZlcmVuY2UgcHJvdGVjdGlvbi5cclxuICpcclxuICogQHBhcmFtIGEgLSBUUjogMGxrIGRlXHUwMDFmZXIgLyBFTjogRmlyc3QgdmFsdWVcclxuICogQHBhcmFtIGIgLSBUUjogMGtpbmNpIGRlXHUwMDFmZXIgLyBFTjogU2Vjb25kIHZhbHVlXHJcbiAqIEBwYXJhbSB2aXNpdGVkIC0gVFI6IFppeWFyZXQgZWRpbGVuIG5lc25lbGVyIChkYWhpbGkpIC8gRU46IFZpc2l0ZWQgb2JqZWN0cyAoaW50ZXJuYWwpXHJcbiAqIEByZXR1cm5zIFRSOiBFX2l0c2UgdHJ1ZSAvIEVOOiBUcnVlIGlmIGVxdWFsXHJcbiAqXHJcbiAqIEBpbnRlcm5hbFxyXG4gKi9cclxuZnVuY3Rpb24gZGVlcEVxdWFsKFxyXG4gIGE6IHVua25vd24sXHJcbiAgYjogdW5rbm93bixcclxuICB2aXNpdGVkID0gbmV3IFdlYWtNYXA8b2JqZWN0LCBTZXQ8b2JqZWN0Pj4oKVxyXG4pOiBib29sZWFuIHtcclxuICAvLyBUUjogUHJpbWl0aWYgZGVcdTAwMWZlcmxlciBp77+9aW4gaMSxemzEsSBrb250cm9sXHJcbiAgLy8gRU46IFF1aWNrIGNoZWNrIGZvciBwcmltaXRpdmUgdmFsdWVzXHJcbiAgaWYgKGEgPT09IGIpIHJldHVybiB0cnVlO1xyXG4gIGlmIChhID09IG51bGwgfHwgYiA9PSBudWxsKSByZXR1cm4gYSA9PT0gYjtcclxuICBpZiAodHlwZW9mIGEgIT09IHR5cGVvZiBiKSByZXR1cm4gZmFsc2U7XHJcblxyXG4gIC8vIFRSOiBEYXRlIG5lc25lbGVyaSBp77+9aW4g77+9emVsIGtvbnRyb2xcclxuICAvLyBFTjogU3BlY2lhbCBjaGVjayBmb3IgRGF0ZSBvYmplY3RzXHJcbiAgaWYgKGEgaW5zdGFuY2VvZiBEYXRlICYmIGIgaW5zdGFuY2VvZiBEYXRlKSB7XHJcbiAgICByZXR1cm4gYS5nZXRUaW1lKCkgPT09IGIuZ2V0VGltZSgpO1xyXG4gIH1cclxuXHJcbiAgLy8gVFI6IE9iamVjdCB0aXBsZXIgae+/vWluIGNpcmN1bGFyIHJlZmVyZW5jZSBrb250cm9s77+9XHJcbiAgLy8gRU46IENpcmN1bGFyIHJlZmVyZW5jZSBjaGVjayBmb3Igb2JqZWN0IHR5cGVzXHJcbiAgaWYgKHR5cGVvZiBhID09PSAnb2JqZWN0JyAmJiB0eXBlb2YgYiA9PT0gJ29iamVjdCcpIHtcclxuICAgIGNvbnN0IG9iakEgPSBhIGFzIG9iamVjdDtcclxuICAgIGNvbnN0IG9iakIgPSBiIGFzIG9iamVjdDtcclxuXHJcbiAgICAvLyBUUjogQ2lyY3VsYXIgcmVmZXJlbmNlIGtvbnRyb2zvv71cclxuICAgIC8vIEVOOiBDaXJjdWxhciByZWZlcmVuY2UgY2hlY2tcclxuICAgIGlmICh2aXNpdGVkLmhhcyhvYmpBKSkge1xyXG4gICAgICBjb25zdCB2aXNpdGVkU2V0ID0gdmlzaXRlZC5nZXQob2JqQSkhO1xyXG4gICAgICBpZiAodmlzaXRlZFNldC5oYXMob2JqQikpIHtcclxuICAgICAgICByZXR1cm4gdHJ1ZTsgLy8gVFI6IFNvbnN1eiBk77+9bmfvv71577+9IO+/vW5sZSAvIEVOOiBQcmV2ZW50IGluZmluaXRlIGxvb3BcclxuICAgICAgfVxyXG4gICAgICB2aXNpdGVkU2V0LmFkZChvYmpCKTtcclxuICAgIH0gZWxzZSB7XHJcbiAgICAgIHZpc2l0ZWQuc2V0KG9iakEsIG5ldyBTZXQoW29iakJdKSk7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gVFI6IEFycmF5IGtvbnRyb2zvv71cclxuICAgIC8vIEVOOiBBcnJheSBjaGVja1xyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkoYSkgJiYgQXJyYXkuaXNBcnJheShiKSkge1xyXG4gICAgICBpZiAoYS5sZW5ndGggIT09IGIubGVuZ3RoKSByZXR1cm4gZmFsc2U7XHJcbiAgICAgIHJldHVybiBhLmV2ZXJ5KChpdGVtLCBpbmRleCkgPT4gZGVlcEVxdWFsKGl0ZW0sIGJbaW5kZXhdLCB2aXNpdGVkKSk7XHJcbiAgICB9XHJcblxyXG4gICAgaWYgKEFycmF5LmlzQXJyYXkoYSkgIT09IEFycmF5LmlzQXJyYXkoYikpIHJldHVybiBmYWxzZTtcclxuXHJcbiAgICBjb25zdCBrZXlzQSA9IE9iamVjdC5rZXlzKG9iakEpO1xyXG4gICAgY29uc3Qga2V5c0IgPSBPYmplY3Qua2V5cyhvYmpCKTtcclxuICAgIGlmIChrZXlzQS5sZW5ndGggIT09IGtleXNCLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xyXG5cclxuICAgIHJldHVybiBrZXlzQS5ldmVyeShcclxuICAgICAgKGtleSkgPT5cclxuICAgICAgICBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwob2JqQiwga2V5KSAmJlxyXG4gICAgICAgIGRlZXBFcXVhbChcclxuICAgICAgICAgIChvYmpBIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVtrZXldLFxyXG4gICAgICAgICAgKG9iakIgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2tleV0sXHJcbiAgICAgICAgICB2aXNpdGVkXHJcbiAgICAgICAgKVxyXG4gICAgKTtcclxuICB9XHJcblxyXG4gIHJldHVybiBmYWxzZTtcclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IENyb3NzLUZpZWxkIFZhbGlkYXRpb24gVHlwZXNcclxuLy8gRU46IENyb3NzLUZpZWxkIFZhbGlkYXRpb24gVHlwZXNcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8qKlxyXG4gKiBUUjogQ3Jvc3MtZmllbGQgdmFsaWRhdG9yIHRhbsSxbcSxLlxyXG4gKiBCaXJkZW4gZmF6bGEgYWxhbsSxIGtvbnRyb2wgZWRlbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLEuXHJcbiAqXHJcbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgZGVmaW5pdGlvbi5cclxuICogVmFsaWRhdGlvbiBydWxlcyB0aGF0IGNoZWNrIG11bHRpcGxlIGZpZWxkcy5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgQ3Jvc3NGaWVsZFZhbGlkYXRvcjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XHJcbiAgLyoqXHJcbiAgICogVFI6IFZhbGlkYXRvcifEsW4gYmVuemVyc2l6IGFkxLEuXHJcbiAgICogRU46IFVuaXF1ZSBuYW1lIG9mIHRoZSB2YWxpZGF0b3IuXHJcbiAgICovXHJcbiAgbmFtZTogc3RyaW5nO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogQnUgdmFsaWRhdG9yJ8SxbiBiYcSfbMSxIG9sZHXEn3UgYWxhbmxhci5cclxuICAgKiBFTjogRmllbGRzIHRoaXMgdmFsaWRhdG9yIGRlcGVuZHMgb24uXHJcbiAgICovXHJcbiAgZmllbGRzOiAoa2V5b2YgVClbXTtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IFZhbGlkYXN5b24gZm9ua3NpeW9udS4gSGF0YSBtZXNhasSxIGTDtm5lciB2ZXlhIG51bGwgKGdlw6dlcmxpKS5cclxuICAgKiBFTjogVmFsaWRhdGlvbiBmdW5jdGlvbi4gUmV0dXJucyBlcnJvciBtZXNzYWdlIG9yIG51bGwgKHZhbGlkKS5cclxuICAgKi9cclxuICB2YWxpZGF0ZTogKHZhbHVlczogVCkgPT4gc3RyaW5nIHwgbnVsbDtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtU2NoZW1hIGnDp2luIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cclxuICogRU46IENvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgRm9ybVNjaGVtYS5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgRm9ybVNjaGVtYU9wdGlvbnM8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4ge1xyXG4gIC8qKlxyXG4gICAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0b3InbGFyLlxyXG4gICAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3JzLlxyXG4gICAqXHJcbiAgICogQGV4YW1wbGVcclxuICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICogY3Jvc3NWYWxpZGF0b3JzOiBbXHJcbiAgICogICB7XHJcbiAgICogICAgIG5hbWU6ICdwYXNzd29yZE1hdGNoJyxcclxuICAgKiAgICAgZmllbGRzOiBbJ3Bhc3N3b3JkJywgJ2NvbmZpcm1QYXNzd29yZCddLFxyXG4gICAqICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT5cclxuICAgKiAgICAgICB2YWx1ZXMucGFzc3dvcmQgIT09IHZhbHVlcy5jb25maXJtUGFzc3dvcmRcclxuICAgKiAgICAgICAgID8gJ8WeaWZyZWxlciBlxZ9sZcWfbWl5b3InXHJcbiAgICogICAgICAgICA6IG51bGxcclxuICAgKiAgIH1cclxuICAgKiBdXHJcbiAgICogYGBgXHJcbiAgICovXHJcbiAgY3Jvc3NWYWxpZGF0b3JzPzogQ3Jvc3NGaWVsZFZhbGlkYXRvcjxUPltdO1xyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogRm9ybVNjaGVtYSBDbGFzc1xyXG4vLyBFTjogRm9ybVNjaGVtYSBDbGFzc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtIHlhcMSxc8SxbsSxIHRhbsSxbWxheWFuLCB577+9bmV0ZW4gdmUg77+9YWzEsV9tYSB6YW1hbsSxbmRhIGluX2EgZWRlbiBhbmEgc8SxbsSxZi5cclxuICogQmFcdTAwMWbEsW1zxLF6IEZpZWxkIHRhbsSxbWxhcsSxbsSxIGJpcmxlX3RpcmlyLCBtZXJrZXppIFpvZCB2YWxpZGFzeW9uIF9lbWFzxLEgb2x1X3R1cnVyXHJcbiAqIHZlIHJlYWt0aWYgRm9ybVN0YXRlIGJhX2xhdMSxci5cclxuICpcclxuICogRU46IE1haW4gY2xhc3MgdGhhdCBkZWZpbmVzLCBtYW5hZ2VzLCBhbmQgYnVpbGRzIGZvcm0gc3RydWN0dXJlIGF0IHJ1bnRpbWUuXHJcbiAqIENvbWJpbmVzIGluZGVwZW5kZW50IEZpZWxkIGRlZmluaXRpb25zLCBjcmVhdGVzIGNlbnRyYWwgWm9kIHZhbGlkYXRpb24gc2NoZW1hLFxyXG4gKiBhbmQgaW5pdGlhbGl6ZXMgcmVhY3RpdmUgRm9ybVN0YXRlLlxyXG4gKlxyXG4gKiBAdGVtcGxhdGUgVCAtIFRSOiBGb3JtJ3VuIHZlcmkgeWFwxLFzxLEgLyBFTjogRGF0YSBzdHJ1Y3R1cmUgb2YgdGhlIGZvcm1cclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiAvLyDEsS4gRmllbGQnbGFyxLEgdGFuxLFtbGFcclxuICogY29uc3QgZW1haWxGaWVsZCA9IG5ldyBTdHJpbmdGaWVsZCgnZW1haWwnLCAnRS1wb3N0YScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBlbWFpbDogdHJ1ZVxyXG4gKiB9KTtcclxuICpcclxuICogY29uc3QgcGFzc3dvcmRGaWVsZCA9IG5ldyBTdHJpbmdGaWVsZCgncGFzc3dvcmQnLCAnXmlmcmUnLCB7XHJcbiAqICAgcmVxdWlyZWQ6IHRydWUsXHJcbiAqICAgbWluTGVuZ3RoOiA4XHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyAyLiBTY2hlbWEgb2x1X3R1clxyXG4gKiBjb25zdCBsb2dpblNjaGVtYSA9IG5ldyBGb3JtU2NoZW1hPExvZ2luRm9ybT4oW2VtYWlsRmllbGQsIHBhc3N3b3JkRmllbGRdKTtcclxuICpcclxuICogLy8gMy4gRm9ybSBzdGF0ZSBvbHVfdHVyXHJcbiAqIGNvbnN0IGZvcm0gPSBsb2dpblNjaGVtYS5jcmVhdGVGb3JtKHsgZW1haWw6ICcnLCBwYXNzd29yZDogJycgfSk7XHJcbiAqXHJcbiAqIC8vIDQuIENvbXBvbmVudCd0ZSBrdWxsYW5cclxuICogZm9ybS5maWVsZHMuZW1haWwudmFsdWUuc2V0KGlucHV0VmFsdWUpO1xyXG4gKiBmb3JtLmZpZWxkcy5lbWFpbC50b3VjaGVkLnNldCh0cnVlKTtcclxuICpcclxuICogaWYgKGF3YWl0IGZvcm0udmFsaWRhdGVBbGwoKSkge1xyXG4gKiAgIGNvbnN0IGRhdGEgPSBmb3JtLmdldFZhbHVlcygpO1xyXG4gKiAgIC8vIFN1Ym1pdFxyXG4gKiB9XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIEZvcm1TY2hlbWE8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4ge1xyXG4gIC8qKlxyXG4gICAqIFRSOiBBbGFuIGFkxLEgLT4gSUZpZWxkIG1hcHBpbmcgae+/vWluIGjEsXpsxLEgZXJpX2ltIE1hcCdpLlxyXG4gICAqXHJcbiAgICogRU46IFF1aWNrIGFjY2VzcyBNYXAgZm9yIGZpZWxkIG5hbWUgLT4gSUZpZWxkIG1hcHBpbmcuXHJcbiAgICpcclxuICAgKiBAcHJpdmF0ZVxyXG4gICAqL1xyXG4gIHByaXZhdGUgcmVhZG9ubHkgZmllbGRNYXA6IE1hcDxzdHJpbmcsIElGaWVsZDx1bmtub3duPj47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBU77+9bSBhbGFubGFyxLFuIGJpcmxlX2lrIFpvZCBvYmplY3QgX2VtYXPEsS5cclxuICAgKlxyXG4gICAqIEVOOiBDb21iaW5lZCBab2Qgb2JqZWN0IHNjaGVtYSBvZiBhbGwgZmllbGRzLlxyXG4gICAqXHJcbiAgICogQHByaXZhdGVcclxuICAgKi9cclxuICBwcml2YXRlIHJlYWRvbmx5IHpvZFNjaGVtYTogei5ab2RPYmplY3Q8ei5ab2RSYXdTaGFwZT47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0b3InbGFyLlxyXG4gICAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3JzLlxyXG4gICAqIEBwcml2YXRlXHJcbiAgICovXHJcbiAgcHJpdmF0ZSByZWFkb25seSBjcm9zc1ZhbGlkYXRvcnM6IENyb3NzRmllbGRWYWxpZGF0b3I8VD5bXTtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEZvcm1TY2hlbWEgY29uc3RydWN0b3InxLEuXHJcbiAgICpcclxuICAgKiBFTjogRm9ybVNjaGVtYSBjb25zdHJ1Y3Rvci5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBmaWVsZHMgLSBUUjogRm9ybXUgb2x1X3R1cmFjYWsgYWxhbiBsaXN0ZXNpLiBIZXIgYWxhbiBJRmllbGQgaW50ZXJmYWNlJ2luaVxyXG4gICAqICAgICAgICAgICAgICAgICBpbXBsZW1lbnRlIGV0bWVsaWRpci4gQWxhbiBzxLFyYXPEsSBVSSdkYSBrb3J1bnVyLlxyXG4gICAqICAgICAgICAgICAgICAgICBFTjogTGlzdCBvZiBmaWVsZHMgdG8gY3JlYXRlIHRoZSBmb3JtLiBFYWNoIGZpZWxkIG11c3QgaW1wbGVtZW50XHJcbiAgICogICAgICAgICAgICAgICAgIElGaWVsZCBpbnRlcmZhY2UuIEZpZWxkIG9yZGVyIGlzIHByZXNlcnZlZCBpbiBVSS5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBvcHRpb25zXHJcbiAgICogQGV4YW1wbGVcclxuICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICogY29uc3Qgc2NoZW1hID0gbmV3IEZvcm1TY2hlbWEoW1xyXG4gICAqICAgbmV3IFN0cmluZ0ZpZWxkKCduYW1lJywgJ0FkJyksXHJcbiAgICogICBuZXcgTnVtYmVyRmllbGQoJ2FnZScsICdZYV8nKSxcclxuICAgKiAgIG5ldyBEYXRlRmllbGQoJ2JpcnRoRGF0ZScsICdEb1x1MDAxZnVtIFRhcmloaScpXHJcbiAgICogXSk7XHJcbiAgICogYGBgXHJcbiAgICovXHJcbiAgY29uc3RydWN0b3IoXHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IGZpZWxkczogSUZpZWxkPHVua25vd24+W10sXHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IG9wdGlvbnM6IEZvcm1TY2hlbWFPcHRpb25zPFQ+ID0ge31cclxuICApIHtcclxuICAgIC8vIFRSOiBIxLF6bMSxIGVyaV9pbSBpw6dpbiBNYXAgb2x1xZ90dXJcclxuICAgIC8vIEVOOiBDcmVhdGUgTWFwIGZvciBxdWljayBhY2Nlc3NcclxuICAgIHRoaXMuZmllbGRNYXAgPSBuZXcgTWFwKGZpZWxkcy5tYXAoKGYpID0+IFtmLm5hbWUsIGZdKSk7XHJcbiAgICB0aGlzLnpvZFNjaGVtYSA9IHRoaXMuYnVpbGRab2RTY2hlbWEoKTtcclxuICAgIHRoaXMuY3Jvc3NWYWxpZGF0b3JzID0gdGhpcy5vcHRpb25zLmNyb3NzVmFsaWRhdG9ycyA/PyBbXTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBU77+9bSBhbGFubGFyxLFuIGJpcmV5c2VsIF9lbWFsYXLEsW7EsSBiaXJsZV90aXJlcmVrIHRlayBab2QgT2JqZWN0IF9lbWFzxLEgb2x1X3R1cnVyLlxyXG4gICAqXHJcbiAgICogRU46IENyZWF0ZXMgc2luZ2xlIFpvZCBPYmplY3Qgc2NoZW1hIGJ5IGNvbWJpbmluZyBpbmRpdmlkdWFsIHNjaGVtYXMgb2YgYWxsIGZpZWxkcy5cclxuICAgKlxyXG4gICAqIEByZXR1cm5zIFRSOiBCaXJsZV9payBab2Qgb2JqZWN0IF9lbWFzxLFcclxuICAgKiAgICAgICAgICBFTjogQ29tYmluZWQgWm9kIG9iamVjdCBzY2hlbWFcclxuICAgKlxyXG4gICAqIEBwcml2YXRlXHJcbiAgICovXHJcbiAgcHJpdmF0ZSBidWlsZFpvZFNjaGVtYSgpOiB6LlpvZE9iamVjdDx6LlpvZFJhd1NoYXBlPiB7XHJcbiAgICBjb25zdCBzaGFwZTogei5ab2RSYXdTaGFwZSA9IHt9O1xyXG4gICAgZm9yIChjb25zdCBmaWVsZCBvZiB0aGlzLmZpZWxkcykge1xyXG4gICAgICBzaGFwZVtmaWVsZC5uYW1lXSA9IGZpZWxkLnNjaGVtYSgpO1xyXG4gICAgfVxyXG4gICAgcmV0dXJuIHoub2JqZWN0KHNoYXBlKTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBUYW7EsW1sYW5hbiBfZW1heWEgZ++/vXJlIHllbmkgcmVha3RpZiBmb3JtIHN0YXRlIChGb3JtU3RhdGUpIG9sdV90dXJ1ci5cclxuICAgKiBIZXIg77+9YVx1MDAxZnLEsWRhIGJhXHUwMDFmxLFtc8SxeiB5ZW5pIGJpciBzdGF0ZSBpbnN0YW5jZSfEsSBk77+9bmVyLlxyXG4gICAqXHJcbiAgICogRU46IENyZWF0ZXMgbmV3IHJlYWN0aXZlIGZvcm0gc3RhdGUgKEZvcm1TdGF0ZSkgYmFzZWQgb24gZGVmaW5lZCBzY2hlbWEuXHJcbiAgICogUmV0dXJucyBpbmRlcGVuZGVudCBuZXcgc3RhdGUgaW5zdGFuY2Ugb24gZWFjaCBjYWxsLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIGluaXRpYWwgLSBUUjogRm9ybSd1biBiYV9sYW5nxLHvv70gZGVcdTAwMWZlcmxlcmkuIEJlbGlydGlsbWV5ZW4gYWxhbmxhciBudWxsIG9sdXIuXHJcbiAgICogICAgICAgICAgICAgICAgICBFTjogSW5pdGlhbCB2YWx1ZXMgb2YgdGhlIGZvcm0uIFVuc3BlY2lmaWVkIGZpZWxkcyBiZWNvbWUgbnVsbC5cclxuICAgKlxyXG4gICAqIEByZXR1cm5zIFRSOiBZ77+9bmV0aWxlYmlsaXIgcmVha3RpZiBmb3JtIHN0YXRlIG5lc25lc2lcclxuICAgKiAgICAgICAgICBFTjogTWFuYWdlYWJsZSByZWFjdGl2ZSBmb3JtIHN0YXRlIG9iamVjdFxyXG4gICAqXHJcbiAgICogQGV4YW1wbGVcclxuICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICogLy8gQm9fIGZvcm1cclxuICAgKiBjb25zdCBlbXB0eUZvcm0gPSBzY2hlbWEuY3JlYXRlRm9ybSgpO1xyXG4gICAqXHJcbiAgICogLy8gQmFfbGFuZ8Sx77+9IGRlXHUwMDFmZXJsZXJpIGlsZVxyXG4gICAqIGNvbnN0IGZpbGxlZEZvcm0gPSBzY2hlbWEuY3JlYXRlRm9ybSh7XHJcbiAgICogICBlbWFpbDogJ3VzZXJAZXhhbXBsZS5jb20nLFxyXG4gICAqICAgbmFtZTogJ0pvaG4gRG9lJ1xyXG4gICAqIH0pO1xyXG4gICAqXHJcbiAgICogLy8gRWRpdCBmb3JtdSAoQVBJJ2RlbiBnZWxlbiB2ZXJpIGlsZSlcclxuICAgKiBjb25zdCBlZGl0Rm9ybSA9IHNjaGVtYS5jcmVhdGVGb3JtKGV4aXN0aW5nRGF0YSk7XHJcbiAgICogYGBgXHJcbiAgICovXHJcbiAgY3JlYXRlRm9ybShpbml0aWFsOiBQYXJ0aWFsPFQ+ID0ge30pOiBGb3JtU3RhdGU8VD4ge1xyXG4gICAgLy8gVFI6IEJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaW5pIHNha2xhXHJcbiAgICAvLyBFTjogU3RvcmUgaW5pdGlhbCB2YWx1ZXNcclxuICAgIGNvbnN0IGluaXRpYWxWYWx1ZXMgPSBzaWduYWw8VD4oeyAuLi5pbml0aWFsIH0gYXMgVCk7XHJcblxyXG4gICAgLy8gVFI6IEhlciBhbGFuIGnvv71pbiBGaWVsZFZhbHVlIG9sdV90dXJcclxuICAgIC8vIEVOOiBDcmVhdGUgRmllbGRWYWx1ZSBmb3IgZWFjaCBmaWVsZFxyXG4gICAgY29uc3QgZmllbGRFbnRyaWVzID0gdGhpcy5maWVsZHMubWFwKChmaWVsZCkgPT4ge1xyXG4gICAgICBjb25zdCBpbml0VmFsdWUgPSBpbml0aWFsW2ZpZWxkLm5hbWUgYXMga2V5b2YgVF0gPz8gbnVsbDtcclxuICAgICAgcmV0dXJuIFtmaWVsZC5uYW1lLCBmaWVsZC5jcmVhdGVWYWx1ZShpbml0VmFsdWUpXSBhcyBjb25zdDtcclxuICAgIH0pO1xyXG5cclxuICAgIGNvbnN0IGZvcm1GaWVsZHMgPSBPYmplY3QuZnJvbUVudHJpZXMoZmllbGRFbnRyaWVzKSBhcyBGb3JtU3RhdGU8VD5bJ2ZpZWxkcyddO1xyXG5cclxuICAgIC8vIFRSOiBCYV9sYW5nxLHvv70gZGVcdTAwMWZlcmxlcmluaSBoZXIgYWxhbiBp77+9aW4gc2FrbGEgKGRpcnR5IGhlc2FwbGFtYXPEsSBp77+9aW4pXHJcbiAgICAvLyBFTjogU3RvcmUgaW5pdGlhbCB2YWx1ZXMgZm9yIGVhY2ggZmllbGQgKGZvciBkaXJ0eSBjYWxjdWxhdGlvbilcclxuICAgIGNvbnN0IGluaXRpYWxGaWVsZFZhbHVlcyA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xyXG4gICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgIGluaXRpYWxGaWVsZFZhbHVlcy5zZXQobmFtZSwgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbHVlKCkpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuICAgIC8vIFRSOiBDb21wdXRlZCBTaWduYWxzXHJcbiAgICAvLyBFTjogQ29tcHV0ZWQgU2lnbmFsc1xyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTvv71tIGZvcm0gZGVcdTAwMWZlcmxlcmluaSBk77+9bmTvv71yZW4gY29tcHV0ZWQgc2lnbmFsLlxyXG4gICAgICogRU46IENvbXB1dGVkIHNpZ25hbCByZXR1cm5pbmcgYWxsIGZvcm0gdmFsdWVzLlxyXG4gICAgICovXHJcbiAgICBjb25zdCB2YWx1ZXMgPSBjb21wdXRlZCgoKSA9PiB7XHJcbiAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fTtcclxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgICAgcmVzdWx0W25hbWVdID0gKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbHVlKCk7XHJcbiAgICAgIH1cclxuICAgICAgcmV0dXJuIHJlc3VsdCBhcyBUO1xyXG4gICAgfSk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVMO8bSBoYXRhbGFyxLEgdG9wbGF5YW4gY29tcHV0ZWQgc2lnbmFsLlxyXG4gICAgICogRU46IENvbXB1dGVkIHNpZ25hbCBjb2xsZWN0aW5nIGFsbCBlcnJvcnMuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IGVycm9ycyA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgY29uc3QgcmVzdWx0OiBQYXJ0aWFsPFJlY29yZDxrZXlvZiBULCBzdHJpbmcgfCBudWxsPj4gPSB7fTtcclxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgICAgcmVzdWx0W25hbWUgYXMga2V5b2YgVF0gPSAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikuZXJyb3IoKTtcclxuICAgICAgfVxyXG4gICAgICByZXR1cm4gcmVzdWx0O1xyXG4gICAgfSk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBoYXRhbGFyxLEuXHJcbiAgICAgKiBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBlcnJvcnMuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IGNyb3NzRXJyb3JzID0gY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+ID0ge307XHJcbiAgICAgIGNvbnN0IGN1cnJlbnRWYWx1ZXMgPSB2YWx1ZXMoKTtcclxuXHJcbiAgICAgIGZvciAoY29uc3QgdmFsaWRhdG9yIG9mIHRoaXMuY3Jvc3NWYWxpZGF0b3JzKSB7XHJcbiAgICAgICAgcmVzdWx0W3ZhbGlkYXRvci5uYW1lXSA9IHZhbGlkYXRvci52YWxpZGF0ZShjdXJyZW50VmFsdWVzKTtcclxuICAgICAgfVxyXG5cclxuICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH0pO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEdlbmVsIGdlw6dlcmxpbGlrIGR1cnVtdSAoY3Jvc3MtZmllbGQgZGFoaWwpLlxyXG4gICAgICogRU46IE92ZXJhbGwgdmFsaWRpdHkgc3RhdHVzIChpbmNsdWRpbmcgY3Jvc3MtZmllbGQpLlxyXG4gICAgICovXHJcbiAgICBjb25zdCB2YWxpZCA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgLy8gVFI6IEFsYW4gYmF6bMSxIHZhbGlkYXN5b25cclxuICAgICAgLy8gRU46IEZpZWxkLWxldmVsIHZhbGlkYXRpb25cclxuICAgICAgY29uc3QgZmllbGRzVmFsaWQgPSBPYmplY3QudmFsdWVzKGZvcm1GaWVsZHMpLmV2ZXJ5KFxyXG4gICAgICAgIChmdikgPT4gKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbGlkKClcclxuICAgICAgKTtcclxuXHJcbiAgICAgIC8vIFRSOiBDcm9zcy1maWVsZCB2YWxpZGFzeW9uXHJcbiAgICAgIC8vIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0aW9uXHJcbiAgICAgIGNvbnN0IGNyb3NzVmFsaWQgPSBPYmplY3QudmFsdWVzKGNyb3NzRXJyb3JzKCkpLmV2ZXJ5KGVyciA9PiBlcnIgPT09IG51bGwpO1xyXG5cclxuICAgICAgcmV0dXJuIGZpZWxkc1ZhbGlkICYmIGNyb3NzVmFsaWQ7XHJcbiAgICB9KTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEaXJ0eSBkdXJ1bXUgLSBoZXJoYW5naSBiaXIgYWxhbiBkZVx1MDAxZmlfdGkgbWk/XHJcbiAgICAgKiBFTjogRGlydHkgc3RhdHVzIC0gaGFzIGFueSBmaWVsZCBjaGFuZ2VkP1xyXG4gICAgICovXHJcbiAgICBjb25zdCBkaXJ0eSA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgICAgY29uc3QgY3VycmVudCA9IChmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS52YWx1ZSgpO1xyXG4gICAgICAgIGNvbnN0IGluaXRpYWwgPSBpbml0aWFsRmllbGRWYWx1ZXMuZ2V0KG5hbWUpO1xyXG4gICAgICAgIGlmICghZGVlcEVxdWFsKGN1cnJlbnQsIGluaXRpYWwpKSB7XHJcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcclxuICAgICAgICB9XHJcbiAgICAgIH1cclxuICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfSk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogUHJpc3RpbmUgZHVydW11IC0gaGnvv71iaXIgYWxhbmEgZG9rdW51bG1hZMSxIG3EsT9cclxuICAgICAqIEVOOiBQcmlzdGluZSBzdGF0dXMgLSBubyBmaWVsZCBoYXMgYmVlbiB0b3VjaGVkP1xyXG4gICAgICovXHJcbiAgICBjb25zdCBwcmlzdGluZSA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgcmV0dXJuIE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykuZXZlcnkoXHJcbiAgICAgICAgKGZ2KSA9PiAhKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnRvdWNoZWQoKVxyXG4gICAgICApO1xyXG4gICAgfSk7XHJcblxyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4gICAgLy8gVFI6IEFjdGlvbiBNZXRob2RzIC0gQWtzaXlvbiBNZXRvZGxhcsSxXHJcbiAgICAvLyBFTjogQWN0aW9uIE1ldGhvZHNcclxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBU77+9bSBhbGFubGFyxLEgdG91Y2hlZCB5YXAuXHJcbiAgICAgKiBFTjogTWFyayBhbGwgZmllbGRzIGFzIHRvdWNoZWQuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IHRvdWNoQWxsID0gKCk6IHZvaWQgPT4ge1xyXG4gICAgICBmb3IgKGNvbnN0IGZ2IG9mIE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykpIHtcclxuICAgICAgICAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikudG91Y2hlZC5zZXQodHJ1ZSk7XHJcbiAgICAgIH1cclxuICAgIH07XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRm9ybXUgc8SxZsSxcmxhLlxyXG4gICAgICogRU46IFJlc2V0IHRoZSBmb3JtLlxyXG4gICAgICovXHJcbiAgICBjb25zdCByZXNldCA9IChuZXdJbml0aWFsPzogUGFydGlhbDxUPik6IHZvaWQgPT4ge1xyXG4gICAgICBjb25zdCByZXNldFZhbHVlcyA9IG5ld0luaXRpYWwgPz8gaW5pdGlhbFZhbHVlcygpO1xyXG4gICAgICBpbml0aWFsVmFsdWVzLnNldCh7IC4uLnJlc2V0VmFsdWVzIH0gYXMgVCk7XHJcblxyXG4gICAgICBmb3IgKGNvbnN0IFtuYW1lLCBmdl0gb2YgT2JqZWN0LmVudHJpZXMoZm9ybUZpZWxkcykpIHtcclxuICAgICAgICBjb25zdCB2YWwgPSByZXNldFZhbHVlc1tuYW1lIGFzIGtleW9mIFRdID8/IG51bGw7XHJcbiAgICAgICAgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbHVlLnNldCh2YWwpO1xyXG4gICAgICAgIChmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS50b3VjaGVkLnNldChmYWxzZSk7XHJcbiAgICAgICAgaW5pdGlhbEZpZWxkVmFsdWVzLnNldChuYW1lLCB2YWwpO1xyXG4gICAgICB9XHJcbiAgICB9O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFRlayBhbGFuIGRlXHUwMDFmZXJpIGfvv71uY2VsbGUuXHJcbiAgICAgKiBFTjogVXBkYXRlIHNpbmdsZSBmaWVsZCB2YWx1ZS5cclxuICAgICAqL1xyXG4gICAgY29uc3Qgc2V0VmFsdWUgPSA8SyBleHRlbmRzIGtleW9mIFQ+KG5hbWU6IEssIHZhbHVlOiBUW0tdKTogdm9pZCA9PiB7XHJcbiAgICAgIGNvbnN0IGZ2ID0gZm9ybUZpZWxkc1tuYW1lXTtcclxuICAgICAgaWYgKGZ2KSB7XHJcbiAgICAgICAgZnYudmFsdWUuc2V0KHZhbHVlKTtcclxuICAgICAgfVxyXG4gICAgfTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCaXJkZW4gZmF6bGEgYWxhbiBkZVx1MDAxZmVyaSBn77+9bmNlbGxlLlxyXG4gICAgICogRU46IFVwZGF0ZSBtdWx0aXBsZSBmaWVsZCB2YWx1ZXMuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IHBhdGNoVmFsdWVzID0gKHZhbHM6IFBhcnRpYWw8VD4pOiB2b2lkID0+IHtcclxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgdmFsdWVdIG9mIE9iamVjdC5lbnRyaWVzKHZhbHMpKSB7XHJcbiAgICAgICAgc2V0VmFsdWUobmFtZSBhcyBrZXlvZiBULCB2YWx1ZSBhcyBUW2tleW9mIFRdKTtcclxuICAgICAgfVxyXG4gICAgfTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWYWxpZGFzeW9uZGFuIGdl77+9bWlfIGRlXHUwMDFmZXJsZXJpIGFsLlxyXG4gICAgICogRU46IEdldCB2YWxpZGF0ZWQgdmFsdWVzLlxyXG4gICAgICovXHJcbiAgICBjb25zdCBnZXRWYWx1ZXMgPSAoKTogVCA9PiB7XHJcbiAgICAgIHJldHVybiB0aGlzLnpvZFNjaGVtYS5wYXJzZSh2YWx1ZXMoKSkgYXMgVDtcclxuICAgIH07XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2FkZWNlIGRlXHUwMDFmaV9lbiBhbGFubGFyxLFuIGRlXHUwMDFmZXJsZXJpbmkgYWwuXHJcbiAgICAgKiBFTjogR2V0IG9ubHkgY2hhbmdlZCBmaWVsZCB2YWx1ZXMuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IGdldERpcnR5VmFsdWVzID0gKCk6IFBhcnRpYWw8VD4gPT4ge1xyXG4gICAgICBjb25zdCByZXN1bHQ6IFBhcnRpYWw8VD4gPSB7fTtcclxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgICAgY29uc3QgY3VycmVudCA9IChmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS52YWx1ZSgpO1xyXG4gICAgICAgIGNvbnN0IGluaXRpYWwgPSBpbml0aWFsRmllbGRWYWx1ZXMuZ2V0KG5hbWUpO1xyXG4gICAgICAgIGlmICghZGVlcEVxdWFsKGN1cnJlbnQsIGluaXRpYWwpKSB7XHJcbiAgICAgICAgICByZXN1bHRbbmFtZSBhcyBrZXlvZiBUXSA9IGN1cnJlbnQgYXMgVFtrZXlvZiBUXTtcclxuICAgICAgICB9XHJcbiAgICAgIH1cclxuICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH07XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVO+/vW0gYWxhbmxhcsSxIHZhbGlkYXRlIGV0LlxyXG4gICAgICogRU46IFZhbGlkYXRlIGFsbCBmaWVsZHMuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IHZhbGlkYXRlQWxsID0gYXN5bmMgKCk6IFByb21pc2U8Ym9vbGVhbj4gPT4ge1xyXG4gICAgICB0b3VjaEFsbCgpO1xyXG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLnpvZFNjaGVtYS5zYWZlUGFyc2VBc3luYyh2YWx1ZXMoKSk7XHJcbiAgICAgIHJldHVybiByZXN1bHQuc3VjY2VzcztcclxuICAgIH07XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBhbGFuxLEgZGlydHkgb2xhcmFrIGlfYXJldGxlLlxyXG4gICAgICogRU46IE1hcmsgc3BlY2lmaWMgZmllbGQgYXMgZGlydHkuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IG1hcmtEaXJ0eSA9IChuYW1lOiBrZXlvZiBUKTogdm9pZCA9PiB7XHJcbiAgICAgIGNvbnN0IGZ2ID0gZm9ybUZpZWxkc1tuYW1lXTtcclxuICAgICAgaWYgKGZ2KSB7XHJcbiAgICAgICAgZnYudG91Y2hlZC5zZXQodHJ1ZSk7XHJcbiAgICAgIH1cclxuICAgIH07XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVO+/vW0gYWxhbmxhcsSxIHByaXN0aW5lIHlhcC5cclxuICAgICAqIEVOOiBNYXJrIGFsbCBmaWVsZHMgYXMgcHJpc3RpbmUuXHJcbiAgICAgKi9cclxuICAgIGNvbnN0IG1hcmtQcmlzdGluZSA9ICgpOiB2b2lkID0+IHtcclxuICAgICAgZm9yIChjb25zdCBmdiBvZiBPYmplY3QudmFsdWVzKGZvcm1GaWVsZHMpKSB7XHJcbiAgICAgICAgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnRvdWNoZWQuc2V0KGZhbHNlKTtcclxuICAgICAgfVxyXG4gICAgfTtcclxuXHJcbiAgICByZXR1cm4ge1xyXG4gICAgICBmaWVsZHM6IGZvcm1GaWVsZHMsXHJcbiAgICAgIHZhbHVlcyxcclxuICAgICAgaW5pdGlhbFZhbHVlcyxcclxuICAgICAgdmFsaWQsXHJcbiAgICAgIGVycm9ycyxcclxuICAgICAgY3Jvc3NFcnJvcnMsXHJcbiAgICAgIGRpcnR5LFxyXG4gICAgICBwcmlzdGluZSxcclxuICAgICAgdG91Y2hBbGwsXHJcbiAgICAgIHJlc2V0LFxyXG4gICAgICBzZXRWYWx1ZSxcclxuICAgICAgcGF0Y2hWYWx1ZXMsXHJcbiAgICAgIGdldFZhbHVlcyxcclxuICAgICAgZ2V0RGlydHlWYWx1ZXMsXHJcbiAgICAgIHZhbGlkYXRlQWxsLFxyXG4gICAgICBtYXJrRGlydHksXHJcbiAgICAgIG1hcmtQcmlzdGluZSxcclxuICAgIH07XHJcbiAgfVxyXG5cclxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuICAvLyBUUjogU2NoZW1hIFV0aWxpdHkgTWV0aG9kcyAtIF5lbWEgWWFyZMSxbWPEsSBNZXRvZGxhcsSxXHJcbiAgLy8gRU46IFNjaGVtYSBVdGlsaXR5IE1ldGhvZHNcclxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IDBzbWUgZ++/vXJlIGFsYW4gKEZpZWxkKSB0YW7EsW3EsW7EsSBk77+9bmTvv71y77+9ci5cclxuICAgKlxyXG4gICAqIEVOOiBSZXR1cm5zIGZpZWxkIGRlZmluaXRpb24gYnkgbmFtZS5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXHJcbiAgICogQHJldHVybnMgVFI6IEZpZWxkIHZleWEgdW5kZWZpbmVkIC8gRU46IEZpZWxkIG9yIHVuZGVmaW5lZFxyXG4gICAqXHJcbiAgICogQGV4YW1wbGVcclxuICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICogY29uc3QgZW1haWxGaWVsZCA9IHNjaGVtYS5nZXRGaWVsZCgnZW1haWwnKTtcclxuICAgKiBpZiAoZW1haWxGaWVsZCkge1xyXG4gICAqICAgY29uc29sZS5sb2coZW1haWxGaWVsZC5sYWJlbCk7IC8vIFwiRS1wb3N0YVwiXHJcbiAgICogfVxyXG4gICAqIGBgYFxyXG4gICAqL1xyXG4gIGdldEZpZWxkKG5hbWU6IHN0cmluZyk6IElGaWVsZDx1bmtub3duPiB8IHVuZGVmaW5lZCB7XHJcbiAgICByZXR1cm4gdGhpcy5maWVsZE1hcC5nZXQobmFtZSk7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogVO+/vW0gYWxhbiBsaXN0ZXNpbmkgZO+/vW5k77+9cu+/vXIuXHJcbiAgICpcclxuICAgKiBFTjogUmV0dXJucyBsaXN0IG9mIGFsbCBmaWVsZHMuXHJcbiAgICpcclxuICAgKiBAcmV0dXJucyBUUjogRmllbGQgZGl6aXNpIC8gRU46IEFycmF5IG9mIGZpZWxkc1xyXG4gICAqL1xyXG4gIGdldEZpZWxkcygpOiBJRmllbGQ8dW5rbm93bj5bXSB7XHJcbiAgICByZXR1cm4gdGhpcy5maWVsZHM7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogVO+/vW0gYWxhbiBldGlrZXRsZXJpbmkgZO+/vW5k77+9cu+/vXIuXHJcbiAgICogQ1NWL0V4Y2VsIGV4cG9ydCBiYV9sxLFrbGFyxLEgae+/vWluIGt1bGxhbsSxX2zEsWTEsXIuXHJcbiAgICpcclxuICAgKiBFTjogUmV0dXJucyBhbGwgZmllbGQgbGFiZWxzLlxyXG4gICAqIFVzZWZ1bCBmb3IgQ1NWL0V4Y2VsIGV4cG9ydCBoZWFkZXJzLlxyXG4gICAqXHJcbiAgICogQHJldHVybnMgVFI6IEV0aWtldCBkaXppc2kgLyBFTjogQXJyYXkgb2YgbGFiZWxzXHJcbiAgICovXHJcbiAgZ2V0TGFiZWxzKCk6IHN0cmluZ1tdIHtcclxuICAgIHJldHVybiB0aGlzLmZpZWxkcy5tYXAoKGYpID0+IGYubGFiZWwpO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IFTvv71tIGFsYW4gYWRsYXLEsW7EsSBk77+9bmTvv71y77+9ci5cclxuICAgKlxyXG4gICAqIEVOOiBSZXR1cm5zIGFsbCBmaWVsZCBuYW1lcy5cclxuICAgKlxyXG4gICAqIEByZXR1cm5zIFRSOiBBbGFuIGFkxLEgZGl6aXNpIC8gRU46IEFycmF5IG9mIGZpZWxkIG5hbWVzXHJcbiAgICovXHJcbiAgZ2V0TmFtZXMoKTogc3RyaW5nW10ge1xyXG4gICAgcmV0dXJuIHRoaXMuZmllbGRzLm1hcCgoZikgPT4gZi5uYW1lKTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBCaXJsZV9payBab2QgX2VtYXPEsW7EsSBk77+9bmTvv71y77+9ci5cclxuICAgKiAwbGVyaSBzZXZpeWUgdmFsaWRhc3lvbiB2ZXlhIHRpcCDvv73EsWthcsSxbcSxIGnvv71pbiBrdWxsYW7EsWxhYmlsaXIuXHJcbiAgICpcclxuICAgKiBFTjogUmV0dXJucyBjb21iaW5lZCBab2Qgc2NoZW1hLlxyXG4gICAqIENhbiBiZSB1c2VkIGZvciBhZHZhbmNlZCB2YWxpZGF0aW9uIG9yIHR5cGUgaW5mZXJlbmNlLlxyXG4gICAqXHJcbiAgICogQHJldHVybnMgVFI6IFpvZCBvYmplY3QgX2VtYXPEsSAvIEVOOiBab2Qgb2JqZWN0IHNjaGVtYVxyXG4gICAqL1xyXG4gIGdldFpvZFNjaGVtYSgpOiB6LlpvZE9iamVjdDx6LlpvZFJhd1NoYXBlPiB7XHJcbiAgICByZXR1cm4gdGhpcy56b2RTY2hlbWE7XHJcbiAgfVxyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogRmFjdG9yeSBGdW5jdGlvbiAtIEZhYnJpa2EgRm9ua3NpeW9udVxyXG4vLyBFTjogRmFjdG9yeSBGdW5jdGlvblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtU2NoZW1hIG9sdV90dXJtYWsgae+/vWluIGvEsXNhIHlvbCBmb25rc2l5b251LlxyXG4gKlxyXG4gKiBFTjogU2hvcnRjdXQgZnVuY3Rpb24gdG8gY3JlYXRlIEZvcm1TY2hlbWEuXHJcbiAqXHJcbiAqIEBwYXJhbSBmaWVsZHMgLSBUUjogQWxhbiBsaXN0ZXNpIC8gRU46IExpc3Qgb2YgZmllbGRzXHJcbiAqIEByZXR1cm5zIFRSOiBGb3JtU2NoZW1hIGluc3RhbmNlIC8gRU46IEZvcm1TY2hlbWEgaW5zdGFuY2VcclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiBjb25zdCBzY2hlbWEgPSBjcmVhdGVGb3JtU2NoZW1hKFtcclxuICogICBuZXcgU3RyaW5nRmllbGQoJ2VtYWlsJywgJ0UtcG9zdGEnLCB7IHJlcXVpcmVkOiB0cnVlLCBlbWFpbDogdHJ1ZSB9KSxcclxuICogICBuZXcgU3RyaW5nRmllbGQoJ3Bhc3N3b3JkJywgJ15pZnJlJywgeyByZXF1aXJlZDogdHJ1ZSwgbWluTGVuZ3RoOiA4IH0pXHJcbiAqIF0pO1xyXG4gKlxyXG4gKiBjb25zdCBmb3JtID0gc2NoZW1hLmNyZWF0ZUZvcm0oKTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRm9ybVNjaGVtYTxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICBmaWVsZHM6IElGaWVsZDx1bmtub3duPltdXHJcbik6IEZvcm1TY2hlbWE8VD4ge1xyXG4gIHJldHVybiBuZXcgRm9ybVNjaGVtYTxUPihmaWVsZHMpO1xyXG59XHJcblxyXG5cclxuIl19