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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZm9ybS1zdGF0ZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mb3JtLXN0YXRlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxRQUFRLEVBQUUsTUFBTSxFQUFVLE1BQU0sZUFBZSxDQUFDO0FBQ3pELE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUErT3hCLGdGQUFnRjtBQUNoRixnREFBZ0Q7QUFDaEQsd0JBQXdCO0FBQ3hCLGdGQUFnRjtBQUVoRjs7Ozs7Ozs7Ozs7OztHQWFHO0FBQ0gsU0FBUyxTQUFTLENBQ2hCLENBQVUsRUFDVixDQUFVLEVBQ1YsVUFBVSxJQUFJLE9BQU8sRUFBdUI7SUFFNUMsMkNBQTJDO0lBQzNDLHVDQUF1QztJQUN2QyxJQUFJLENBQUMsS0FBSyxDQUFDO1FBQUUsT0FBTyxJQUFJLENBQUM7SUFDekIsSUFBSSxDQUFDLElBQUksSUFBSSxJQUFJLENBQUMsSUFBSSxJQUFJO1FBQUUsT0FBTyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNDLElBQUksT0FBTyxDQUFDLEtBQUssT0FBTyxDQUFDO1FBQUUsT0FBTyxLQUFLLENBQUM7SUFFeEMsdUNBQXVDO0lBQ3ZDLHFDQUFxQztJQUNyQyxJQUFJLENBQUMsWUFBWSxJQUFJLElBQUksQ0FBQyxZQUFZLElBQUksRUFBRSxDQUFDO1FBQzNDLE9BQU8sQ0FBQyxDQUFDLE9BQU8sRUFBRSxLQUFLLENBQUMsQ0FBQyxPQUFPLEVBQUUsQ0FBQztJQUNyQyxDQUFDO0lBRUQscURBQXFEO0lBQ3JELGdEQUFnRDtJQUNoRCxJQUFJLE9BQU8sQ0FBQyxLQUFLLFFBQVEsSUFBSSxPQUFPLENBQUMsS0FBSyxRQUFRLEVBQUUsQ0FBQztRQUNuRCxNQUFNLElBQUksR0FBRyxDQUFXLENBQUM7UUFDekIsTUFBTSxJQUFJLEdBQUcsQ0FBVyxDQUFDO1FBRXpCLGtDQUFrQztRQUNsQywrQkFBK0I7UUFDL0Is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O09BZUc7SUFDSCxRQUFRLENBQUMsSUFBWTtRQUNuQixPQUFPLElBQUksQ0FBQyxRQUFRLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxDQUFDO0lBQ2pDLENBQUM7SUFFRDs7Ozs7O09BTUc7SUFDSCxTQUFTO1FBQ1AsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDO0lBQ3JCLENBQUM7SUFFRDs7Ozs7Ozs7T0FRRztJQUNILFNBQVM7UUFDUCxPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDekMsQ0FBQztJQUVEOzs7Ozs7T0FNRztJQUNILFFBQVE7UUFDTixPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDeEMsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsWUFBWTtRQUNWLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQztJQUN4QixDQUFDO0NBQ0Y7QUFFRCxnRkFBZ0Y7QUFDaEYsNENBQTRDO0FBQzVDLHVCQUF1QjtBQUN2QixnRkFBZ0Y7QUFFaEY7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUJHO0FBQ0gsTUFBTSxVQUFVLGdCQUFnQixDQUM5QixNQUF5QjtJQUV6QixPQUFPLElBQUksVUFBVSxDQUFJLE1BQU0sQ0FBQyxDQUFDO0FBQ25DLENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBjb21wdXRlZCwgc2lnbmFsLCBTaWduYWwgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xuaW1wb3J0IHtGaWVsZFZhbHVlLCBJRmllbGR9IGZyb20gXCIuL2ludGVyZmFjZXNcIjtcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogRm9ybSBkdXJ1bXUgKHN0YXRlKSB5w7ZuZXRpbWkgacOnaW4gdGVtZWwgc8SxbsSxZiB2ZSBpbnRlcmZhY2UnbGVyLlxuICogQW5ndWxhciBTaWduYWxzIGt1bGxhbmFyYWsgcmVha3RpZiBmb3JtIHN0YXRlIHnDtm5ldGltaSBzYcSfbGFyLlxuICpcbiAqIEVOOiBCYXNlIGNsYXNzIGFuZCBpbnRlcmZhY2VzIGZvciBmb3JtIHN0YXRlIG1hbmFnZW1lbnQuXG4gKiBQcm92aWRlcyByZWFjdGl2ZSBmb3JtIHN0YXRlIG1hbmFnZW1lbnQgdXNpbmcgQW5ndWxhciBTaWduYWxzLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFR5cGUgRGVmaW5pdGlvbnNcbi8vIEVOOiBUeXBlIERlZmluaXRpb25zXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBGb3JtIHZlcmkgeWFwxLFzxLEgacOnaW4gZXNuZWsgY29uc3RyYWludC5cbiAqIEludGVyZmFjZSdsZXJpbiBba2V5OiBzdHJpbmddOiB1bmtub3duIGdlcmVrdGlybWVzaW5pIMO2bmxlci5cbiAqXG4gKiBFTjogRmxleGlibGUgY29uc3RyYWludCBmb3IgZm9ybSBkYXRhIHN0cnVjdHVyZS5cbiAqIFByZXZlbnRzIGludGVyZmFjZXMgZnJvbSByZXF1aXJpbmcgW2tleTogc3RyaW5nXTogdW5rbm93bi5cbiAqL1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby1leHBsaWNpdC1hbnlcbmV4cG9ydCB0eXBlIEZvcm1EYXRhVHlwZSA9IFJlY29yZDxzdHJpbmcsIGFueT47XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogSW50ZXJmYWNlcyAtIEFyYXnvv716bGVyXG4vLyBFTjogSW50ZXJmYWNlc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogRm9ybSd1biBhbmzEsWsgZHVydW11bnUgKHN0YXRlKSB2ZSB577+9bmV0aW0gbWV0b2RsYXLEsW7EsSBiYXLEsW5kxLFyYW4gYXJhee+/vXouXG4gKiBBbmd1bGFyIFNpZ25hbHMgdGFiYW5sxLFkxLFyOyBmb3JtIGRlXHUwMDFmaV9pa2xpa2xlcmkgYW7EsW5kYSB2ZSBwZXJmb3JtYW5zbMSxIF9la2lsZGVcbiAqIFVJJ2EgeWFuc8SxciAoZmluZS1ncmFpbmVkIHJlYWN0aXZpdHkpLlxuICpcbiAqIEVOOiBJbnRlcmZhY2UgaG9sZGluZyB0aGUgZm9ybSdzIGluc3RhbnQgc3RhdGUgYW5kIG1hbmFnZW1lbnQgbWV0aG9kcy5cbiAqIEJhc2VkIG9uIEFuZ3VsYXIgU2lnbmFsczsgZm9ybSBjaGFuZ2VzIGFyZSByZWZsZWN0ZWQgdG8gVUkgaW5zdGFudGx5XG4gKiBhbmQgcGVyZm9ybWFudGx5IChmaW5lLWdyYWluZWQgcmVhY3Rpdml0eSkuXG4gKlxuICogQHRlbXBsYXRlIFQgLSBUUjogRm9ybSB2ZXJpc2luaW4gdGlwaSAvIEVOOiBUeXBlIG9mIGZvcm0gZGF0YVxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBpbnRlcmZhY2UgTG9naW5Gb3JtIHtcbiAqICAgZW1haWw6IHN0cmluZztcbiAqICAgcGFzc3dvcmQ6IHN0cmluZztcbiAqIH1cbiAqXG4gKiBjb25zdCBmb3JtOiBGb3JtU3RhdGU8TG9naW5Gb3JtPiA9IHNjaGVtYS5jcmVhdGVGb3JtKHtcbiAqICAgZW1haWw6ICcnLFxuICogICBwYXNzd29yZDogJydcbiAqIH0pO1xuICpcbiAqIC8vIFJlYWt0aWYgc3RhdGUgb2t1bWFcbiAqIGNvbnNvbGUubG9nKGZvcm0udmFsdWVzKCkpOyAgICAgICAgLy8geyBlbWFpbDogJycsIHBhc3N3b3JkOiAnJyB9XG4gKiBjb25zb2xlLmxvZyhmb3JtLnZhbGlkKCkpOyAgICAgICAgIC8vIGZhbHNlXG4gKlxuICogLy8gRGVcdTAwMWZlciBn77+9bmNlbGxlbWVcbiAqIGZvcm0uc2V0VmFsdWUoJ2VtYWlsJywgJ3Rlc3RAZXhhbXBsZS5jb20nKTtcbiAqXG4gKiAvLyBTdWJtaXQg77+9bmNlc2lcbiAqIGNvbnN0IGlzVmFsaWQgPSBhd2FpdCBmb3JtLnZhbGlkYXRlQWxsKCk7XG4gKiBpZiAoaXNWYWxpZCkge1xuICogICBjb25zdCBkYXRhID0gZm9ybS5nZXRWYWx1ZXMoKTtcbiAqICAgLy8gQVBJJ3llIGfvv71uZGVyXG4gKiB9XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGludGVyZmFjZSBGb3JtU3RhdGU8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4ge1xuICAvKipcbiAgICogVFI6IEhlciBhbGFuIGnvv71pbiByZWFrdGlmIHN0YXRlIChGaWVsZFZhbHVlKSB0dXRhbiBuZXNuZSBoYXJpdGFzxLEuXG4gICAqIEFsYW4gYWTEsW5hIGfvv71yZSBlcmlfaW0gc2FcdTAwMWZsYXIuXG4gICAqXG4gICAqIEVOOiBPYmplY3QgbWFwIGhvbGRpbmcgcmVhY3RpdmUgc3RhdGUgKEZpZWxkVmFsdWUpIGZvciBlYWNoIGZpZWxkLlxuICAgKiBQcm92aWRlcyBhY2Nlc3MgYnkgZmllbGQgbmFtZS5cbiAgICpcbiAgICogQGV4YW1wbGVcbiAgICogYGBgdHlwZXNjcmlwdFxuICAgKiBmb3JtLmZpZWxkcy5lbWFpbC52YWx1ZSgpOyAgICAgIC8vIE1ldmN1dCBkZVx1MDAxZmVyXG4gICAqIGZvcm0uZmllbGRzLmVtYWlsLmVycm9yKCk7ICAgICAgLy8gSGF0YSBtZXNhasSxIChudWxsIGlzZSBoYXRhIHlvaylcbiAgICogZm9ybS5maWVsZHMuZW1haWwudG91Y2hlZCgpOyAgICAvLyBLdWxsYW7EsWPEsSBkb2t1bmR1IG11P1xuICAgKiBmb3JtLmZpZWxkcy5lbWFpbC52YWxpZCgpOyAgICAgIC8vIEdl77+9ZXJsaSBtaT9cbiAgICogYGBgXG4gICAqL1xuICBmaWVsZHM6IHsgW0sgaW4ga2V5b2YgVF06IEZpZWxkVmFsdWU8VFtLXT4gfTtcblxuICAvKipcbiAgICogVFI6IFTvv71tIGZvcm0gZGVcdTAwMWZlcmxlcmluaSB0ZWsgbmVzbmUgb2xhcmFrIGTvv71uZO+/vXJlbiBjb21wdXRlZCBzaWduYWwuXG4gICAqIEhlcmhhbmdpIGJpciBhbGFuIGRlXHUwMDFmaV90aVx1MDAxZmluZGUgb3RvbWF0aWsgZ++/vW5jZWxsZW5pci5cbiAgICpcbiAgICogRU46IENvbXB1dGVkIHNpZ25hbCByZXR1cm5pbmcgYWxsIGZvcm0gdmFsdWVzIGFzIHNpbmdsZSBvYmplY3QuXG4gICAqIEF1dG9tYXRpY2FsbHkgdXBkYXRlcyB3aGVuIGFueSBmaWVsZCBjaGFuZ2VzLlxuICAgKi9cbiAgdmFsdWVzOiBTaWduYWw8VD47XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtJ3VuIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaW5pIHR1dGFuIHNpZ25hbC5cbiAgICogcmVzZXQoKSDvv71hXHUwMDFmcsSxbGTEsVx1MDAxZsSxbmRhIGJ1IGRlXHUwMDFmZXJsZXJlIGTvv71u77+9bO+/vXIuXG4gICAqXG4gICAqIEVOOiBTaWduYWwgaG9sZGluZyBpbml0aWFsIHZhbHVlcyBvZiB0aGUgZm9ybS5cbiAgICogRm9ybSByZXR1cm5zIHRvIHRoZXNlIHZhbHVlcyB3aGVuIHJlc2V0KCkgaXMgY2FsbGVkLlxuICAgKi9cbiAgaW5pdGlhbFZhbHVlczogU2lnbmFsPFQ+O1xuXG4gIC8qKlxuICAgKiBUUjogRm9ybSd1biBnZW5lbCBnZe+/vWVybGlsaWsgZHVydW11LlxuICAgKiBU77+9bSBhbGFubGFyIGdl77+9ZXJsaXlzZSBgdHJ1ZWAsIGVuIGF6IGJpciBoYXRhIHZhcnNhIGBmYWxzZWAuXG4gICAqXG4gICAqIEVOOiBPdmVyYWxsIHZhbGlkaXR5IHN0YXR1cyBvZiB0aGUgZm9ybS5cbiAgICogYHRydWVgIGlmIGFsbCBmaWVsZHMgdmFsaWQsIGBmYWxzZWAgaWYgYXQgbGVhc3Qgb25lIGVycm9yLlxuICAgKi9cbiAgdmFsaWQ6IFNpZ25hbDxib29sZWFuPjtcblxuICAvKipcbiAgICogVFI6IEFsYW4gYmF6bMSxIGhhdGEgbWVzYWpsYXLEsW7EsSBp77+9ZXJlbiBzaWduYWwuXG4gICAqXG4gICAqIEVOOiBTaWduYWwgY29udGFpbmluZyBmaWVsZC1iYXNlZCBlcnJvciBtZXNzYWdlcy5cbiAgICpcbiAgICogQGV4YW1wbGUgeyBlbWFpbDogXCJHZe+/vWVyc2l6IGZvcm1hdFwiLCBwYXNzd29yZDogbnVsbCB9XG4gICAqL1xuICBlcnJvcnM6IFNpZ25hbDxQYXJ0aWFsPFJlY29yZDxrZXlvZiBULCBzdHJpbmcgfCBudWxsPj4+O1xuXG4gIC8qKlxuICAgKiBUUjogRm9ybSd1biBcImtpcmxpXCIgb2x1cCBvbG1hZMSxXHUwMDFmxLEgLSBiYV9sYW5nxLHvv70gZGVcdTAwMWZlcmluZGVuIGZhcmtsxLEgbcSxP1xuICAgKlxuICAgKiBFTjogV2hldGhlciBmb3JtIGlzIFwiZGlydHlcIiAtIGRpZmZlcmVudCBmcm9tIGluaXRpYWwgdmFsdWVzP1xuICAgKi9cbiAgZGlydHk6IFNpZ25hbDxib29sZWFuPjtcblxuICAvKipcbiAgICogVFI6IEZvcm0ndW4gXCJ0ZW1pelwiIG9sdXAgb2xtYWTEsVx1MDAxZsSxIC0gaGnvv71iaXIgYWxhbmEgZG9rdW51bG1hZMSxIG3EsT9cbiAgICpcbiAgICogRU46IFdoZXRoZXIgZm9ybSBpcyBcInByaXN0aW5lXCIgLSBubyBmaWVsZCBoYXMgYmVlbiB0b3VjaGVkP1xuICAgKi9cbiAgcHJpc3RpbmU6IFNpZ25hbDxib29sZWFuPjtcblxuICAvKipcbiAgICogVFI6IFTvv71tIGFsYW5sYXLEsSBcImRva3VudWxtdV9cIiBvbGFyYWsgaV9hcmV0bGVyLlxuICAgKiBTdWJtaXQg77+9bmNlc2kgdO+/vW0gaGF0YWxhcsSxIGfvv71zdGVybWVrIGnvv71pbiBrdWxsYW7EsWzEsXIuXG4gICAqXG4gICAqIEVOOiBNYXJrcyBhbGwgZmllbGRzIGFzIFwidG91Y2hlZFwiLlxuICAgKiBVc2VkIHRvIHNob3cgYWxsIGVycm9ycyBiZWZvcmUgc3VibWl0LlxuICAgKi9cbiAgdG91Y2hBbGw6ICgpID0+IHZvaWQ7XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtdSBiYV9sYW5nxLHvv70gZGVcdTAwMWZlcmxlcmluZSBzxLFmxLFybGFyLlxuICAgKiBZZW5pIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaSB2ZXJpbGViaWxpci5cbiAgICpcbiAgICogRU46IFJlc2V0cyBmb3JtIHRvIGluaXRpYWwgdmFsdWVzLlxuICAgKiBOZXcgaW5pdGlhbCB2YWx1ZXMgY2FuIGJlIHByb3ZpZGVkLlxuICAgKlxuICAgKiBAcGFyYW0gbmV3SW5pdGlhbCAtIFRSOiBZZW5pIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaSAob3BzaXlvbmVsKVxuICAgKiAgICAgICAgICAgICAgICAgICAgIEVOOiBOZXcgaW5pdGlhbCB2YWx1ZXMgKG9wdGlvbmFsKVxuICAgKi9cbiAgcmVzZXQ6IChuZXdJbml0aWFsPzogUGFydGlhbDxUPikgPT4gdm9pZDtcblxuICAvKipcbiAgICogVFI6IEJlbGlybGkgYmlyIGFsYW7EsW4gZGVcdTAwMWZlcmluaSBn77+9bmNlbGxlci5cbiAgICpcbiAgICogRU46IFVwZGF0ZXMgdmFsdWUgb2Ygc3BlY2lmaWMgZmllbGQuXG4gICAqXG4gICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXG4gICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBZZW5pIGRlXHUwMDFmZXIgLyBFTjogTmV3IHZhbHVlXG4gICAqL1xuICBzZXRWYWx1ZTogPEsgZXh0ZW5kcyBrZXlvZiBUPihuYW1lOiBLLCB2YWx1ZTogVFtLXSkgPT4gdm9pZDtcblxuICAvKipcbiAgICogVFI6IEJpcmRlbiBmYXpsYSBhbGFuIGRlXHUwMDFmZXJpbmkgdGVrIHNlZmVyZGUgZ++/vW5jZWxsZXIuXG4gICAqXG4gICAqIEVOOiBVcGRhdGVzIG11bHRpcGxlIGZpZWxkIHZhbHVlcyBhdCBvbmNlLlxuICAgKlxuICAgKiBAcGFyYW0gdmFsdWVzIC0gVFI6IEfvv71uY2VsbGVuZWNlayBkZVx1MDAxZmVybGVyIC8gRU46IFZhbHVlcyB0byB1cGRhdGVcbiAgICovXG4gIHBhdGNoVmFsdWVzOiAodmFsdWVzOiBQYXJ0aWFsPFQ+KSA9PiB2b2lkO1xuXG4gIC8qKlxuICAgKiBUUjogWm9kIF9lbWFzxLFuZGFuIGdl77+9aXJpbG1pXywgdHlwZS1zYWZlIGZvcm0gZGVcdTAwMWZlcmxlcmluaSBk77+9bmTvv71y77+9ci5cbiAgICpcbiAgICogRU46IFJldHVybnMgdHlwZS1zYWZlIGZvcm0gdmFsdWVzIHBhc3NlZCB0aHJvdWdoIFpvZCBzY2hlbWEuXG4gICAqXG4gICAqIEB0aHJvd3MgVFI6IEZvcm0gZ2Xvv71lcnNpenNlIFpvZCBoYXRhc8SxIGbEsXJsYXTEsXJcbiAgICogICAgICAgICBFTjogVGhyb3dzIFpvZCBlcnJvciBpZiBmb3JtIGlzIGludmFsaWRcbiAgICovXG4gIGdldFZhbHVlczogKCkgPT4gVDtcblxuICAvKipcbiAgICogVFI6IFNhZGVjZSBkZVx1MDAxZmlfZW4gKGRpcnR5KSBhbGFubGFyxLFuIGRlXHUwMDFmZXJsZXJpbmkgZO+/vW5k77+9cu+/vXIuXG4gICAqIFBhdGNoIHVwZGF0ZSBBUEknbGVyaSBp77+9aW4ga3VsbGFuxLFfbMSxZMSxci5cbiAgICpcbiAgICogRU46IFJldHVybnMgb25seSB2YWx1ZXMgb2YgY2hhbmdlZCAoZGlydHkpIGZpZWxkcy5cbiAgICogVXNlZnVsIGZvciBwYXRjaCB1cGRhdGUgQVBJcy5cbiAgICovXG4gIGdldERpcnR5VmFsdWVzOiAoKSA9PiBQYXJ0aWFsPFQ+O1xuXG4gIC8qKlxuICAgKiBUUjogVO+/vW0gYWxhbmxhcsSxIHZhbGlkYXRlIGVkZXIgdmUgc29udWN1IGTvv71uZXIuXG4gICAqIFN1Ym1pdCDvv71uY2VzaSDvv71hXHUwMDFmcsSxbG1hbMSxZMSxci5cbiAgICpcbiAgICogRU46IFZhbGlkYXRlcyBhbGwgZmllbGRzIGFuZCByZXR1cm5zIHJlc3VsdC5cbiAgICogU2hvdWxkIGJlIGNhbGxlZCBiZWZvcmUgc3VibWl0LlxuICAgKlxuICAgKiBAcmV0dXJucyBUUjogRm9ybSBnZe+/vWVybGkgaXNlIHRydWUgLyBFTjogVHJ1ZSBpZiBmb3JtIGlzIHZhbGlkXG4gICAqL1xuICB2YWxpZGF0ZUFsbDogKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuICAvKipcbiAgICogVFI6IEJlbGlybGkgYmlyIGFsYW7EsSBkaXJ0eSBvbGFyYWsgaV9hcmV0bGVyLlxuICAgKlxuICAgKiBFTjogTWFya3Mgc3BlY2lmaWMgZmllbGQgYXMgZGlydHkuXG4gICAqXG4gICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXG4gICAqL1xuICBtYXJrRGlydHk6IChuYW1lOiBrZXlvZiBUKSA9PiB2b2lkO1xuXG4gIC8qKlxuICAgKiBUUjogVO+/vW0gYWxhbmxhcsSxIHRvdWNoZWQ9ZmFsc2UgeWFwYXIuXG4gICAqXG4gICAqIEVOOiBTZXRzIHRvdWNoZWQ9ZmFsc2UgZm9yIGFsbCBmaWVsZHMuXG4gICAqL1xuICBtYXJrUHJpc3RpbmU6ICgpID0+IHZvaWQ7XG5cbiAgLyoqXG4gICAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0aW9uIGhhdGFsYXLEsS5cbiAgICogQWxhbiBiYXpsxLEgZGXEn2lsLCBmb3JtIGdlbmVsaW5kZSB2YWxpZGFzeW9uIGhhdGFsYXLEsS5cbiAgICpcbiAgICogRU46IENyb3NzLWZpZWxkIHZhbGlkYXRpb24gZXJyb3JzLlxuICAgKiBGb3JtLXdpZGUgdmFsaWRhdGlvbiBlcnJvcnMsIG5vdCBmaWVsZC1zcGVjaWZpYy5cbiAgICpcbiAgICogQGV4YW1wbGUgeyBwYXNzd29yZE1hdGNoOiBcIsWeaWZyZWxlciBlxZ9sZcWfbWl5b3JcIiB9XG4gICAqL1xuICBjcm9zc0Vycm9yczogU2lnbmFsPFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+Pjtcbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBVdGlsaXR5IEZ1bmN0aW9ucyAtIFlhcmTEsW1jxLEgRm9ua3NpeW9ubGFyXG4vLyBFTjogVXRpbGl0eSBGdW5jdGlvbnNcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IDBraSBkZVx1MDAxZmVyaW4gZGVyaW4gZV9pdGxpXHUwMDFmaW5pIGtvbnRyb2wgZWRlci5cbiAqIENpcmN1bGFyIHJlZmVyZW5jZSBrb3J1bWFzxLEgaWxlIHN0YWNrIG92ZXJmbG93J3Ug77+9bmxlci5cbiAqXG4gKiBFTjogQ2hlY2tzIGRlZXAgZXF1YWxpdHkgb2YgdHdvIHZhbHVlcy5cbiAqIFByZXZlbnRzIHN0YWNrIG92ZXJmbG93IHdpdGggY2lyY3VsYXIgcmVmZXJlbmNlIHByb3RlY3Rpb24uXG4gKlxuICogQHBhcmFtIGEgLSBUUjogMGxrIGRlXHUwMDFmZXIgLyBFTjogRmlyc3QgdmFsdWVcbiAqIEBwYXJhbSBiIC0gVFI6IDBraW5jaSBkZVx1MDAxZmVyIC8gRU46IFNlY29uZCB2YWx1ZVxuICogQHBhcmFtIHZpc2l0ZWQgLSBUUjogWml5YXJldCBlZGlsZW4gbmVzbmVsZXIgKGRhaGlsaSkgLyBFTjogVmlzaXRlZCBvYmplY3RzIChpbnRlcm5hbClcbiAqIEByZXR1cm5zIFRSOiBFX2l0c2UgdHJ1ZSAvIEVOOiBUcnVlIGlmIGVxdWFsXG4gKlxuICogQGludGVybmFsXG4gKi9cbmZ1bmN0aW9uIGRlZXBFcXVhbChcbiAgYTogdW5rbm93bixcbiAgYjogdW5rbm93bixcbiAgdmlzaXRlZCA9IG5ldyBXZWFrTWFwPG9iamVjdCwgU2V0PG9iamVjdD4+KClcbik6IGJvb2xlYW4ge1xuICAvLyBUUjogUHJpbWl0aWYgZGVcdTAwMWZlcmxlciBp77+9aW4gaMSxemzEsSBrb250cm9sXG4gIC8vIEVOOiBRdWljayBjaGVjayBmb3IgcHJpbWl0aXZlIHZhbHVlc1xuICBpZiAoYSA9PT0gYikgcmV0dXJuIHRydWU7XG4gIGlmIChhID09IG51bGwgfHwgYiA9PSBudWxsKSByZXR1cm4gYSA9PT0gYjtcbiAgaWYgKHR5cGVvZiBhICE9PSB0eXBlb2YgYikgcmV0dXJuIGZhbHNlO1xuXG4gIC8vIFRSOiBEYXRlIG5lc25lbGVyaSBp77+9aW4g77+9emVsIGtvbnRyb2xcbiAgLy8gRU46IFNwZWNpYWwgY2hlY2sgZm9yIERhdGUgb2JqZWN0c1xuICBpZiAoYSBpbnN0YW5jZW9mIERhdGUgJiYgYiBpbnN0YW5jZW9mIERhdGUpIHtcbiAgICByZXR1cm4gYS5nZXRUaW1lKCkgPT09IGIuZ2V0VGltZSgpO1xuICB9XG5cbiAgLy8gVFI6IE9iamVjdCB0aXBsZXIgae+/vWluIGNpcmN1bGFyIHJlZmVyZW5jZSBrb250cm9s77+9XG4gIC8vIEVOOiBDaXJjdWxhciByZWZlcmVuY2UgY2hlY2sgZm9yIG9iamVjdCB0eXBlc1xuICBpZiAodHlwZW9mIGEgPT09ICdvYmplY3QnICYmIHR5cGVvZiBiID09PSAnb2JqZWN0Jykge1xuICAgIGNvbnN0IG9iakEgPSBhIGFzIG9iamVjdDtcbiAgICBjb25zdCBvYmpCID0gYiBhcyBvYmplY3Q7XG5cbiAgICAvLyBUUjogQ2lyY3VsYXIgcmVmZXJlbmNlIGtvbnRyb2zvv71cbiAgICAvLyBFTjogQ2lyY3VsYXIgcmVmZXJlbmNlIGNoZWNrXG4gICAgaWYgKHZpc2l0ZWQuaGFzKG9iakEpKSB7XG4gICAgICBjb25zdCB2aXNpdGVkU2V0ID0gdmlzaXRlZC5nZXQob2JqQSkhO1xuICAgICAgaWYgKHZpc2l0ZWRTZXQuaGFzKG9iakIpKSB7XG4gICAgICAgIHJldHVybiB0cnVlOyAvLyBUUjogU29uc3V6IGTvv71uZ++/vXnvv70g77+9bmxlIC8gRU46IFByZXZlbnQgaW5maW5pdGUgbG9vcFxuICAgICAgfVxuICAgICAgdmlzaXRlZFNldC5hZGQob2JqQik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHZpc2l0ZWQuc2V0KG9iakEsIG5ldyBTZXQoW29iakJdKSk7XG4gICAgfVxuXG4gICAgLy8gVFI6IEFycmF5IGtvbnRyb2zvv71cbiAgICAvLyBFTjogQXJyYXkgY2hlY2tcbiAgICBpZiAoQXJyYXkuaXNBcnJheShhKSAmJiBBcnJheS5pc0FycmF5KGIpKSB7XG4gICAgICBpZiAoYS5sZW5ndGggIT09IGIubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgICByZXR1cm4gYS5ldmVyeSgoaXRlbSwgaW5kZXgpID0+IGRlZXBFcXVhbChpdGVtLCBiW2luZGV4XSwgdmlzaXRlZCkpO1xuICAgIH1cblxuICAgIGlmIChBcnJheS5pc0FycmF5KGEpICE9PSBBcnJheS5pc0FycmF5KGIpKSByZXR1cm4gZmFsc2U7XG5cbiAgICBjb25zdCBrZXlzQSA9IE9iamVjdC5rZXlzKG9iakEpO1xuICAgIGNvbnN0IGtleXNCID0gT2JqZWN0LmtleXMob2JqQik7XG4gICAgaWYgKGtleXNBLmxlbmd0aCAhPT0ga2V5c0IubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG5cbiAgICByZXR1cm4ga2V5c0EuZXZlcnkoXG4gICAgICAoa2V5KSA9PlxuICAgICAgICBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5LmNhbGwob2JqQiwga2V5KSAmJlxuICAgICAgICBkZWVwRXF1YWwoXG4gICAgICAgICAgKG9iakEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2tleV0sXG4gICAgICAgICAgKG9iakIgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2tleV0sXG4gICAgICAgICAgdmlzaXRlZFxuICAgICAgICApXG4gICAgKTtcbiAgfVxuXG4gIHJldHVybiBmYWxzZTtcbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBDcm9zcy1GaWVsZCBWYWxpZGF0aW9uIFR5cGVzXG4vLyBFTjogQ3Jvc3MtRmllbGQgVmFsaWRhdGlvbiBUeXBlc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogQ3Jvc3MtZmllbGQgdmFsaWRhdG9yIHRhbsSxbcSxLlxuICogQmlyZGVuIGZhemxhIGFsYW7EsSBrb250cm9sIGVkZW4gdmFsaWRhc3lvbiBrdXJhbGxhcsSxLlxuICpcbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgZGVmaW5pdGlvbi5cbiAqIFZhbGlkYXRpb24gcnVsZXMgdGhhdCBjaGVjayBtdWx0aXBsZSBmaWVsZHMuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQ3Jvc3NGaWVsZFZhbGlkYXRvcjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XG4gIC8qKlxuICAgKiBUUjogVmFsaWRhdG9yJ8SxbiBiZW56ZXJzaXogYWTEsS5cbiAgICogRU46IFVuaXF1ZSBuYW1lIG9mIHRoZSB2YWxpZGF0b3IuXG4gICAqL1xuICBuYW1lOiBzdHJpbmc7XG5cbiAgLyoqXG4gICAqIFRSOiBCdSB2YWxpZGF0b3InxLFuIGJhxJ9sxLEgb2xkdcSfdSBhbGFubGFyLlxuICAgKiBFTjogRmllbGRzIHRoaXMgdmFsaWRhdG9yIGRlcGVuZHMgb24uXG4gICAqL1xuICBmaWVsZHM6IChrZXlvZiBUKVtdO1xuXG4gIC8qKlxuICAgKiBUUjogVmFsaWRhc3lvbiBmb25rc2l5b251LiBIYXRhIG1lc2FqxLEgZMO2bmVyIHZleWEgbnVsbCAoZ2XDp2VybGkpLlxuICAgKiBFTjogVmFsaWRhdGlvbiBmdW5jdGlvbi4gUmV0dXJucyBlcnJvciBtZXNzYWdlIG9yIG51bGwgKHZhbGlkKS5cbiAgICovXG4gIHZhbGlkYXRlOiAodmFsdWVzOiBUKSA9PiBzdHJpbmcgfCBudWxsO1xufVxuXG4vKipcbiAqIFRSOiBGb3JtU2NoZW1hIGnDp2luIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cbiAqIEVOOiBDb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIEZvcm1TY2hlbWEuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgRm9ybVNjaGVtYU9wdGlvbnM8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4ge1xuICAvKipcbiAgICogVFI6IENyb3NzLWZpZWxkIHZhbGlkYXRvcidsYXIuXG4gICAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3JzLlxuICAgKlxuICAgKiBAZXhhbXBsZVxuICAgKiBgYGB0eXBlc2NyaXB0XG4gICAqIGNyb3NzVmFsaWRhdG9yczogW1xuICAgKiAgIHtcbiAgICogICAgIG5hbWU6ICdwYXNzd29yZE1hdGNoJyxcbiAgICogICAgIGZpZWxkczogWydwYXNzd29yZCcsICdjb25maXJtUGFzc3dvcmQnXSxcbiAgICogICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PlxuICAgKiAgICAgICB2YWx1ZXMucGFzc3dvcmQgIT09IHZhbHVlcy5jb25maXJtUGFzc3dvcmRcbiAgICogICAgICAgICA/ICfFnmlmcmVsZXIgZcWfbGXFn21peW9yJ1xuICAgKiAgICAgICAgIDogbnVsbFxuICAgKiAgIH1cbiAgICogXVxuICAgKiBgYGBcbiAgICovXG4gIGNyb3NzVmFsaWRhdG9ycz86IENyb3NzRmllbGRWYWxpZGF0b3I8VD5bXTtcbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBGb3JtU2NoZW1hIENsYXNzXG4vLyBFTjogRm9ybVNjaGVtYSBDbGFzc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogRm9ybSB5YXDEsXPEsW7EsSB0YW7EsW1sYXlhbiwgee+/vW5ldGVuIHZlIO+/vWFsxLFfbWEgemFtYW7EsW5kYSBpbl9hIGVkZW4gYW5hIHPEsW7EsWYuXG4gKiBCYVx1MDAxZsSxbXPEsXogRmllbGQgdGFuxLFtbGFyxLFuxLEgYmlybGVfdGlyaXIsIG1lcmtlemkgWm9kIHZhbGlkYXN5b24gX2VtYXPEsSBvbHVfdHVydXJcbiAqIHZlIHJlYWt0aWYgRm9ybVN0YXRlIGJhX2xhdMSxci5cbiAqXG4gKiBFTjogTWFpbiBjbGFzcyB0aGF0IGRlZmluZXMsIG1hbmFnZXMsIGFuZCBidWlsZHMgZm9ybSBzdHJ1Y3R1cmUgYXQgcnVudGltZS5cbiAqIENvbWJpbmVzIGluZGVwZW5kZW50IEZpZWxkIGRlZmluaXRpb25zLCBjcmVhdGVzIGNlbnRyYWwgWm9kIHZhbGlkYXRpb24gc2NoZW1hLFxuICogYW5kIGluaXRpYWxpemVzIHJlYWN0aXZlIEZvcm1TdGF0ZS5cbiAqXG4gKiBAdGVtcGxhdGUgVCAtIFRSOiBGb3JtJ3VuIHZlcmkgeWFwxLFzxLEgLyBFTjogRGF0YSBzdHJ1Y3R1cmUgb2YgdGhlIGZvcm1cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gxLEuIEZpZWxkJ2xhcsSxIHRhbsSxbWxhXG4gKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IFN0cmluZ0ZpZWxkKCdlbWFpbCcsICdFLXBvc3RhJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgZW1haWw6IHRydWVcbiAqIH0pO1xuICpcbiAqIGNvbnN0IHBhc3N3b3JkRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ3Bhc3N3b3JkJywgJ15pZnJlJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgbWluTGVuZ3RoOiA4XG4gKiB9KTtcbiAqXG4gKiAvLyAyLiBTY2hlbWEgb2x1X3R1clxuICogY29uc3QgbG9naW5TY2hlbWEgPSBuZXcgRm9ybVNjaGVtYTxMb2dpbkZvcm0+KFtlbWFpbEZpZWxkLCBwYXNzd29yZEZpZWxkXSk7XG4gKlxuICogLy8gMy4gRm9ybSBzdGF0ZSBvbHVfdHVyXG4gKiBjb25zdCBmb3JtID0gbG9naW5TY2hlbWEuY3JlYXRlRm9ybSh7IGVtYWlsOiAnJywgcGFzc3dvcmQ6ICcnIH0pO1xuICpcbiAqIC8vIDQuIENvbXBvbmVudCd0ZSBrdWxsYW5cbiAqIGZvcm0uZmllbGRzLmVtYWlsLnZhbHVlLnNldChpbnB1dFZhbHVlKTtcbiAqIGZvcm0uZmllbGRzLmVtYWlsLnRvdWNoZWQuc2V0KHRydWUpO1xuICpcbiAqIGlmIChhd2FpdCBmb3JtLnZhbGlkYXRlQWxsKCkpIHtcbiAqICAgY29uc3QgZGF0YSA9IGZvcm0uZ2V0VmFsdWVzKCk7XG4gKiAgIC8vIFN1Ym1pdFxuICogfVxuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBGb3JtU2NoZW1hPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+IHtcbiAgLyoqXG4gICAqIFRSOiBBbGFuIGFkxLEgLT4gSUZpZWxkIG1hcHBpbmcgae+/vWluIGjEsXpsxLEgZXJpX2ltIE1hcCdpLlxuICAgKlxuICAgKiBFTjogUXVpY2sgYWNjZXNzIE1hcCBmb3IgZmllbGQgbmFtZSAtPiBJRmllbGQgbWFwcGluZy5cbiAgICpcbiAgICogQHByaXZhdGVcbiAgICovXG4gIHByaXZhdGUgcmVhZG9ubHkgZmllbGRNYXA6IE1hcDxzdHJpbmcsIElGaWVsZDx1bmtub3duPj47XG5cbiAgLyoqXG4gICAqIFRSOiBU77+9bSBhbGFubGFyxLFuIGJpcmxlX2lrIFpvZCBvYmplY3QgX2VtYXPEsS5cbiAgICpcbiAgICogRU46IENvbWJpbmVkIFpvZCBvYmplY3Qgc2NoZW1hIG9mIGFsbCBmaWVsZHMuXG4gICAqXG4gICAqIEBwcml2YXRlXG4gICAqL1xuICBwcml2YXRlIHJlYWRvbmx5IHpvZFNjaGVtYTogei5ab2RPYmplY3Q8ei5ab2RSYXdTaGFwZT47XG5cbiAgLyoqXG4gICAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0b3InbGFyLlxuICAgKiBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdG9ycy5cbiAgICogQHByaXZhdGVcbiAgICovXG4gIHByaXZhdGUgcmVhZG9ubHkgY3Jvc3NWYWxpZGF0b3JzOiBDcm9zc0ZpZWxkVmFsaWRhdG9yPFQ+W107XG5cbiAgLyoqXG4gICAqIFRSOiBGb3JtU2NoZW1hIGNvbnN0cnVjdG9yJ8SxLlxuICAgKlxuICAgKiBFTjogRm9ybVNjaGVtYSBjb25zdHJ1Y3Rvci5cbiAgICpcbiAgICogQHBhcmFtIGZpZWxkcyAtIFRSOiBGb3JtdSBvbHVfdHVyYWNhayBhbGFuIGxpc3Rlc2kuIEhlciBhbGFuIElGaWVsZCBpbnRlcmZhY2UnaW5pXG4gICAqICAgICAgICAgICAgICAgICBpbXBsZW1lbnRlIGV0bWVsaWRpci4gQWxhbiBzxLFyYXPEsSBVSSdkYSBrb3J1bnVyLlxuICAgKiAgICAgICAgICAgICAgICAgRU46IExpc3Qgb2YgZmllbGRzIHRvIGNyZWF0ZSB0aGUgZm9ybS4gRWFjaCBmaWVsZCBtdXN0IGltcGxlbWVudFxuICAgKiAgICAgICAgICAgICAgICAgSUZpZWxkIGludGVyZmFjZS4gRmllbGQgb3JkZXIgaXMgcHJlc2VydmVkIGluIFVJLlxuICAgKlxuICAgKiBAcGFyYW0gb3B0aW9uc1xuICAgKiBAZXhhbXBsZVxuICAgKiBgYGB0eXBlc2NyaXB0XG4gICAqIGNvbnN0IHNjaGVtYSA9IG5ldyBGb3JtU2NoZW1hKFtcbiAgICogICBuZXcgU3RyaW5nRmllbGQoJ25hbWUnLCAnQWQnKSxcbiAgICogICBuZXcgTnVtYmVyRmllbGQoJ2FnZScsICdZYV8nKSxcbiAgICogICBuZXcgRGF0ZUZpZWxkKCdiaXJ0aERhdGUnLCAnRG9cdTAwMWZ1bSBUYXJpaGknKVxuICAgKiBdKTtcbiAgICogYGBgXG4gICAqL1xuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIHJlYWRvbmx5IGZpZWxkczogSUZpZWxkPHVua25vd24+W10sXG4gICAgcHJpdmF0ZSByZWFkb25seSBvcHRpb25zOiBGb3JtU2NoZW1hT3B0aW9uczxUPiA9IHt9XG4gICkge1xuICAgIC8vIFRSOiBIxLF6bMSxIGVyaV9pbSBpw6dpbiBNYXAgb2x1xZ90dXJcbiAgICAvLyBFTjogQ3JlYXRlIE1hcCBmb3IgcXVpY2sgYWNjZXNzXG4gICAgdGhpcy5maWVsZE1hcCA9IG5ldyBNYXAoZmllbGRzLm1hcCgoZikgPT4gW2YubmFtZSwgZl0pKTtcbiAgICB0aGlzLnpvZFNjaGVtYSA9IHRoaXMuYnVpbGRab2RTY2hlbWEoKTtcbiAgICB0aGlzLmNyb3NzVmFsaWRhdG9ycyA9IHRoaXMub3B0aW9ucy5jcm9zc1ZhbGlkYXRvcnMgPz8gW107XG4gIH1cblxuICAvKipcbiAgICogVFI6IFTvv71tIGFsYW5sYXLEsW4gYmlyZXlzZWwgX2VtYWxhcsSxbsSxIGJpcmxlX3RpcmVyZWsgdGVrIFpvZCBPYmplY3QgX2VtYXPEsSBvbHVfdHVydXIuXG4gICAqXG4gICAqIEVOOiBDcmVhdGVzIHNpbmdsZSBab2QgT2JqZWN0IHNjaGVtYSBieSBjb21iaW5pbmcgaW5kaXZpZHVhbCBzY2hlbWFzIG9mIGFsbCBmaWVsZHMuXG4gICAqXG4gICAqIEByZXR1cm5zIFRSOiBCaXJsZV9payBab2Qgb2JqZWN0IF9lbWFzxLFcbiAgICogICAgICAgICAgRU46IENvbWJpbmVkIFpvZCBvYmplY3Qgc2NoZW1hXG4gICAqXG4gICAqIEBwcml2YXRlXG4gICAqL1xuICBwcml2YXRlIGJ1aWxkWm9kU2NoZW1hKCk6IHouWm9kT2JqZWN0PHouWm9kUmF3U2hhcGU+IHtcbiAgICBjb25zdCBzaGFwZTogei5ab2RSYXdTaGFwZSA9IHt9O1xuICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5maWVsZHMpIHtcbiAgICAgIHNoYXBlW2ZpZWxkLm5hbWVdID0gZmllbGQuc2NoZW1hKCk7XG4gICAgfVxuICAgIHJldHVybiB6Lm9iamVjdChzaGFwZSk7XG4gIH1cblxuICAvKipcbiAgICogVFI6IFRhbsSxbWxhbmFuIF9lbWF5YSBn77+9cmUgeWVuaSByZWFrdGlmIGZvcm0gc3RhdGUgKEZvcm1TdGF0ZSkgb2x1X3R1cnVyLlxuICAgKiBIZXIg77+9YVx1MDAxZnLEsWRhIGJhXHUwMDFmxLFtc8SxeiB5ZW5pIGJpciBzdGF0ZSBpbnN0YW5jZSfEsSBk77+9bmVyLlxuICAgKlxuICAgKiBFTjogQ3JlYXRlcyBuZXcgcmVhY3RpdmUgZm9ybSBzdGF0ZSAoRm9ybVN0YXRlKSBiYXNlZCBvbiBkZWZpbmVkIHNjaGVtYS5cbiAgICogUmV0dXJucyBpbmRlcGVuZGVudCBuZXcgc3RhdGUgaW5zdGFuY2Ugb24gZWFjaCBjYWxsLlxuICAgKlxuICAgKiBAcGFyYW0gaW5pdGlhbCAtIFRSOiBGb3JtJ3VuIGJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaS4gQmVsaXJ0aWxtZXllbiBhbGFubGFyIG51bGwgb2x1ci5cbiAgICogICAgICAgICAgICAgICAgICBFTjogSW5pdGlhbCB2YWx1ZXMgb2YgdGhlIGZvcm0uIFVuc3BlY2lmaWVkIGZpZWxkcyBiZWNvbWUgbnVsbC5cbiAgICpcbiAgICogQHJldHVybnMgVFI6IFnvv71uZXRpbGViaWxpciByZWFrdGlmIGZvcm0gc3RhdGUgbmVzbmVzaVxuICAgKiAgICAgICAgICBFTjogTWFuYWdlYWJsZSByZWFjdGl2ZSBmb3JtIHN0YXRlIG9iamVjdFxuICAgKlxuICAgKiBAZXhhbXBsZVxuICAgKiBgYGB0eXBlc2NyaXB0XG4gICAqIC8vIEJvXyBmb3JtXG4gICAqIGNvbnN0IGVtcHR5Rm9ybSA9IHNjaGVtYS5jcmVhdGVGb3JtKCk7XG4gICAqXG4gICAqIC8vIEJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaSBpbGVcbiAgICogY29uc3QgZmlsbGVkRm9ybSA9IHNjaGVtYS5jcmVhdGVGb3JtKHtcbiAgICogICBlbWFpbDogJ3VzZXJAZXhhbXBsZS5jb20nLFxuICAgKiAgIG5hbWU6ICdKb2huIERvZSdcbiAgICogfSk7XG4gICAqXG4gICAqIC8vIEVkaXQgZm9ybXUgKEFQSSdkZW4gZ2VsZW4gdmVyaSBpbGUpXG4gICAqIGNvbnN0IGVkaXRGb3JtID0gc2NoZW1hLmNyZWF0ZUZvcm0oZXhpc3RpbmdEYXRhKTtcbiAgICogYGBgXG4gICAqL1xuICBjcmVhdGVGb3JtKGluaXRpYWw6IFBhcnRpYWw8VD4gPSB7fSk6IEZvcm1TdGF0ZTxUPiB7XG4gICAgLy8gVFI6IEJhX2xhbmfEse+/vSBkZVx1MDAxZmVybGVyaW5pIHNha2xhXG4gICAgLy8gRU46IFN0b3JlIGluaXRpYWwgdmFsdWVzXG4gICAgY29uc3QgaW5pdGlhbFZhbHVlcyA9IHNpZ25hbDxUPih7IC4uLmluaXRpYWwgfSBhcyBUKTtcblxuICAgIC8vIFRSOiBIZXIgYWxhbiBp77+9aW4gRmllbGRWYWx1ZSBvbHVfdHVyXG4gICAgLy8gRU46IENyZWF0ZSBGaWVsZFZhbHVlIGZvciBlYWNoIGZpZWxkXG4gICAgY29uc3QgZmllbGRFbnRyaWVzID0gdGhpcy5maWVsZHMubWFwKChmaWVsZCkgPT4ge1xuICAgICAgY29uc3QgaW5pdFZhbHVlID0gaW5pdGlhbFtmaWVsZC5uYW1lIGFzIGtleW9mIFRdID8/IG51bGw7XG4gICAgICByZXR1cm4gW2ZpZWxkLm5hbWUsIGZpZWxkLmNyZWF0ZVZhbHVlKGluaXRWYWx1ZSldIGFzIGNvbnN0O1xuICAgIH0pO1xuXG4gICAgY29uc3QgZm9ybUZpZWxkcyA9IE9iamVjdC5mcm9tRW50cmllcyhmaWVsZEVudHJpZXMpIGFzIEZvcm1TdGF0ZTxUPlsnZmllbGRzJ107XG5cbiAgICAvLyBUUjogQmFfbGFuZ8Sx77+9IGRlXHUwMDFmZXJsZXJpbmkgaGVyIGFsYW4gae+/vWluIHNha2xhIChkaXJ0eSBoZXNhcGxhbWFzxLEgae+/vWluKVxuICAgIC8vIEVOOiBTdG9yZSBpbml0aWFsIHZhbHVlcyBmb3IgZWFjaCBmaWVsZCAoZm9yIGRpcnR5IGNhbGN1bGF0aW9uKVxuICAgIGNvbnN0IGluaXRpYWxGaWVsZFZhbHVlcyA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuICAgIGZvciAoY29uc3QgW25hbWUsIGZ2XSBvZiBPYmplY3QuZW50cmllcyhmb3JtRmllbGRzKSkge1xuICAgICAgaW5pdGlhbEZpZWxkVmFsdWVzLnNldChuYW1lLCAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikudmFsdWUoKSk7XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIFRSOiBDb21wdXRlZCBTaWduYWxzXG4gICAgLy8gRU46IENvbXB1dGVkIFNpZ25hbHNcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgICAvKipcbiAgICAgKiBUUjogVO+/vW0gZm9ybSBkZVx1MDAxZmVybGVyaW5pIGTvv71uZO+/vXJlbiBjb21wdXRlZCBzaWduYWwuXG4gICAgICogRU46IENvbXB1dGVkIHNpZ25hbCByZXR1cm5pbmcgYWxsIGZvcm0gdmFsdWVzLlxuICAgICAqL1xuICAgIGNvbnN0IHZhbHVlcyA9IGNvbXB1dGVkKCgpID0+IHtcbiAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fTtcbiAgICAgIGZvciAoY29uc3QgW25hbWUsIGZ2XSBvZiBPYmplY3QuZW50cmllcyhmb3JtRmllbGRzKSkge1xuICAgICAgICByZXN1bHRbbmFtZV0gPSAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikudmFsdWUoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQgYXMgVDtcbiAgICB9KTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUw7xtIGhhdGFsYXLEsSB0b3BsYXlhbiBjb21wdXRlZCBzaWduYWwuXG4gICAgICogRU46IENvbXB1dGVkIHNpZ25hbCBjb2xsZWN0aW5nIGFsbCBlcnJvcnMuXG4gICAgICovXG4gICAgY29uc3QgZXJyb3JzID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgY29uc3QgcmVzdWx0OiBQYXJ0aWFsPFJlY29yZDxrZXlvZiBULCBzdHJpbmcgfCBudWxsPj4gPSB7fTtcbiAgICAgIGZvciAoY29uc3QgW25hbWUsIGZ2XSBvZiBPYmplY3QuZW50cmllcyhmb3JtRmllbGRzKSkge1xuICAgICAgICByZXN1bHRbbmFtZSBhcyBrZXlvZiBUXSA9IChmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS5lcnJvcigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9KTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0aW9uIGhhdGFsYXLEsS5cbiAgICAgKiBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBlcnJvcnMuXG4gICAgICovXG4gICAgY29uc3QgY3Jvc3NFcnJvcnMgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+ID0ge307XG4gICAgICBjb25zdCBjdXJyZW50VmFsdWVzID0gdmFsdWVzKCk7XG5cbiAgICAgIGZvciAoY29uc3QgdmFsaWRhdG9yIG9mIHRoaXMuY3Jvc3NWYWxpZGF0b3JzKSB7XG4gICAgICAgIHJlc3VsdFt2YWxpZGF0b3IubmFtZV0gPSB2YWxpZGF0b3IudmFsaWRhdGUoY3VycmVudFZhbHVlcyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSk7XG5cbiAgICAvKipcbiAgICAgKiBUUjogR2VuZWwgZ2XDp2VybGlsaWsgZHVydW11IChjcm9zcy1maWVsZCBkYWhpbCkuXG4gICAgICogRU46IE92ZXJhbGwgdmFsaWRpdHkgc3RhdHVzIChpbmNsdWRpbmcgY3Jvc3MtZmllbGQpLlxuICAgICAqL1xuICAgIGNvbnN0IHZhbGlkID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgLy8gVFI6IEFsYW4gYmF6bMSxIHZhbGlkYXN5b25cbiAgICAgIC8vIEVOOiBGaWVsZC1sZXZlbCB2YWxpZGF0aW9uXG4gICAgICBjb25zdCBmaWVsZHNWYWxpZCA9IE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykuZXZlcnkoXG4gICAgICAgIChmdikgPT4gKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbGlkKClcbiAgICAgICk7XG5cbiAgICAgIC8vIFRSOiBDcm9zcy1maWVsZCB2YWxpZGFzeW9uXG4gICAgICAvLyBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvblxuICAgICAgY29uc3QgY3Jvc3NWYWxpZCA9IE9iamVjdC52YWx1ZXMoY3Jvc3NFcnJvcnMoKSkuZXZlcnkoZXJyID0+IGVyciA9PT0gbnVsbCk7XG5cbiAgICAgIHJldHVybiBmaWVsZHNWYWxpZCAmJiBjcm9zc1ZhbGlkO1xuICAgIH0pO1xuXG4gICAgLyoqXG4gICAgICogVFI6IERpcnR5IGR1cnVtdSAtIGhlcmhhbmdpIGJpciBhbGFuIGRlXHUwMDFmaV90aSBtaT9cbiAgICAgKiBFTjogRGlydHkgc3RhdHVzIC0gaGFzIGFueSBmaWVsZCBjaGFuZ2VkP1xuICAgICAqL1xuICAgIGNvbnN0IGRpcnR5ID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XG4gICAgICAgIGNvbnN0IGN1cnJlbnQgPSAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikudmFsdWUoKTtcbiAgICAgICAgY29uc3QgaW5pdGlhbCA9IGluaXRpYWxGaWVsZFZhbHVlcy5nZXQobmFtZSk7XG4gICAgICAgIGlmICghZGVlcEVxdWFsKGN1cnJlbnQsIGluaXRpYWwpKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9KTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBQcmlzdGluZSBkdXJ1bXUgLSBoae+/vWJpciBhbGFuYSBkb2t1bnVsbWFkxLEgbcSxP1xuICAgICAqIEVOOiBQcmlzdGluZSBzdGF0dXMgLSBubyBmaWVsZCBoYXMgYmVlbiB0b3VjaGVkP1xuICAgICAqL1xuICAgIGNvbnN0IHByaXN0aW5lID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgcmV0dXJuIE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykuZXZlcnkoXG4gICAgICAgIChmdikgPT4gIShmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS50b3VjaGVkKClcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gVFI6IEFjdGlvbiBNZXRob2RzIC0gQWtzaXlvbiBNZXRvZGxhcsSxXG4gICAgLy8gRU46IEFjdGlvbiBNZXRob2RzXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gICAgLyoqXG4gICAgICogVFI6IFTvv71tIGFsYW5sYXLEsSB0b3VjaGVkIHlhcC5cbiAgICAgKiBFTjogTWFyayBhbGwgZmllbGRzIGFzIHRvdWNoZWQuXG4gICAgICovXG4gICAgY29uc3QgdG91Y2hBbGwgPSAoKTogdm9pZCA9PiB7XG4gICAgICBmb3IgKGNvbnN0IGZ2IG9mIE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykpIHtcbiAgICAgICAgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnRvdWNoZWQuc2V0KHRydWUpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvKipcbiAgICAgKiBUUjogRm9ybXUgc8SxZsSxcmxhLlxuICAgICAqIEVOOiBSZXNldCB0aGUgZm9ybS5cbiAgICAgKi9cbiAgICBjb25zdCByZXNldCA9IChuZXdJbml0aWFsPzogUGFydGlhbDxUPik6IHZvaWQgPT4ge1xuICAgICAgY29uc3QgcmVzZXRWYWx1ZXMgPSBuZXdJbml0aWFsID8/IGluaXRpYWxWYWx1ZXMoKTtcbiAgICAgIGluaXRpYWxWYWx1ZXMuc2V0KHsgLi4ucmVzZXRWYWx1ZXMgfSBhcyBUKTtcblxuICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZvcm1GaWVsZHMpKSB7XG4gICAgICAgIGNvbnN0IHZhbCA9IHJlc2V0VmFsdWVzW25hbWUgYXMga2V5b2YgVF0gPz8gbnVsbDtcbiAgICAgICAgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnZhbHVlLnNldCh2YWwpO1xuICAgICAgICAoZnYgYXMgRmllbGRWYWx1ZTx1bmtub3duPikudG91Y2hlZC5zZXQoZmFsc2UpO1xuICAgICAgICBpbml0aWFsRmllbGRWYWx1ZXMuc2V0KG5hbWUsIHZhbCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUZWsgYWxhbiBkZVx1MDAxZmVyaSBn77+9bmNlbGxlLlxuICAgICAqIEVOOiBVcGRhdGUgc2luZ2xlIGZpZWxkIHZhbHVlLlxuICAgICAqL1xuICAgIGNvbnN0IHNldFZhbHVlID0gPEsgZXh0ZW5kcyBrZXlvZiBUPihuYW1lOiBLLCB2YWx1ZTogVFtLXSk6IHZvaWQgPT4ge1xuICAgICAgY29uc3QgZnYgPSBmb3JtRmllbGRzW25hbWVdO1xuICAgICAgaWYgKGZ2KSB7XG4gICAgICAgIGZ2LnZhbHVlLnNldCh2YWx1ZSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBCaXJkZW4gZmF6bGEgYWxhbiBkZVx1MDAxZmVyaSBn77+9bmNlbGxlLlxuICAgICAqIEVOOiBVcGRhdGUgbXVsdGlwbGUgZmllbGQgdmFsdWVzLlxuICAgICAqL1xuICAgIGNvbnN0IHBhdGNoVmFsdWVzID0gKHZhbHM6IFBhcnRpYWw8VD4pOiB2b2lkID0+IHtcbiAgICAgIGZvciAoY29uc3QgW25hbWUsIHZhbHVlXSBvZiBPYmplY3QuZW50cmllcyh2YWxzKSkge1xuICAgICAgICBzZXRWYWx1ZShuYW1lIGFzIGtleW9mIFQsIHZhbHVlIGFzIFRba2V5b2YgVF0pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvKipcbiAgICAgKiBUUjogVmFsaWRhc3lvbmRhbiBnZe+/vW1pXyBkZVx1MDAxZmVybGVyaSBhbC5cbiAgICAgKiBFTjogR2V0IHZhbGlkYXRlZCB2YWx1ZXMuXG4gICAgICovXG4gICAgY29uc3QgZ2V0VmFsdWVzID0gKCk6IFQgPT4ge1xuICAgICAgcmV0dXJuIHRoaXMuem9kU2NoZW1hLnBhcnNlKHZhbHVlcygpKSBhcyBUO1xuICAgIH07XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2FkZWNlIGRlXHUwMDFmaV9lbiBhbGFubGFyxLFuIGRlXHUwMDFmZXJsZXJpbmkgYWwuXG4gICAgICogRU46IEdldCBvbmx5IGNoYW5nZWQgZmllbGQgdmFsdWVzLlxuICAgICAqL1xuICAgIGNvbnN0IGdldERpcnR5VmFsdWVzID0gKCk6IFBhcnRpYWw8VD4gPT4ge1xuICAgICAgY29uc3QgcmVzdWx0OiBQYXJ0aWFsPFQ+ID0ge307XG4gICAgICBmb3IgKGNvbnN0IFtuYW1lLCBmdl0gb2YgT2JqZWN0LmVudHJpZXMoZm9ybUZpZWxkcykpIHtcbiAgICAgICAgY29uc3QgY3VycmVudCA9IChmdiBhcyBGaWVsZFZhbHVlPHVua25vd24+KS52YWx1ZSgpO1xuICAgICAgICBjb25zdCBpbml0aWFsID0gaW5pdGlhbEZpZWxkVmFsdWVzLmdldChuYW1lKTtcbiAgICAgICAgaWYgKCFkZWVwRXF1YWwoY3VycmVudCwgaW5pdGlhbCkpIHtcbiAgICAgICAgICByZXN1bHRbbmFtZSBhcyBrZXlvZiBUXSA9IGN1cnJlbnQgYXMgVFtrZXlvZiBUXTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9O1xuXG4gICAgLyoqXG4gICAgICogVFI6IFTvv71tIGFsYW5sYXLEsSB2YWxpZGF0ZSBldC5cbiAgICAgKiBFTjogVmFsaWRhdGUgYWxsIGZpZWxkcy5cbiAgICAgKi9cbiAgICBjb25zdCB2YWxpZGF0ZUFsbCA9IGFzeW5jICgpOiBQcm9taXNlPGJvb2xlYW4+ID0+IHtcbiAgICAgIHRvdWNoQWxsKCk7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLnpvZFNjaGVtYS5zYWZlUGFyc2VBc3luYyh2YWx1ZXMoKSk7XG4gICAgICByZXR1cm4gcmVzdWx0LnN1Y2Nlc3M7XG4gICAgfTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBCZWxpcmxpIGFsYW7EsSBkaXJ0eSBvbGFyYWsgaV9hcmV0bGUuXG4gICAgICogRU46IE1hcmsgc3BlY2lmaWMgZmllbGQgYXMgZGlydHkuXG4gICAgICovXG4gICAgY29uc3QgbWFya0RpcnR5ID0gKG5hbWU6IGtleW9mIFQpOiB2b2lkID0+IHtcbiAgICAgIGNvbnN0IGZ2ID0gZm9ybUZpZWxkc1tuYW1lXTtcbiAgICAgIGlmIChmdikge1xuICAgICAgICBmdi50b3VjaGVkLnNldCh0cnVlKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLyoqXG4gICAgICogVFI6IFTvv71tIGFsYW5sYXLEsSBwcmlzdGluZSB5YXAuXG4gICAgICogRU46IE1hcmsgYWxsIGZpZWxkcyBhcyBwcmlzdGluZS5cbiAgICAgKi9cbiAgICBjb25zdCBtYXJrUHJpc3RpbmUgPSAoKTogdm9pZCA9PiB7XG4gICAgICBmb3IgKGNvbnN0IGZ2IG9mIE9iamVjdC52YWx1ZXMoZm9ybUZpZWxkcykpIHtcbiAgICAgICAgKGZ2IGFzIEZpZWxkVmFsdWU8dW5rbm93bj4pLnRvdWNoZWQuc2V0KGZhbHNlKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGZpZWxkczogZm9ybUZpZWxkcyxcbiAgICAgIHZhbHVlcyxcbiAgICAgIGluaXRpYWxWYWx1ZXMsXG4gICAgICB2YWxpZCxcbiAgICAgIGVycm9ycyxcbiAgICAgIGNyb3NzRXJyb3JzLFxuICAgICAgZGlydHksXG4gICAgICBwcmlzdGluZSxcbiAgICAgIHRvdWNoQWxsLFxuICAgICAgcmVzZXQsXG4gICAgICBzZXRWYWx1ZSxcbiAgICAgIHBhdGNoVmFsdWVzLFxuICAgICAgZ2V0VmFsdWVzLFxuICAgICAgZ2V0RGlydHlWYWx1ZXMsXG4gICAgICB2YWxpZGF0ZUFsbCxcbiAgICAgIG1hcmtEaXJ0eSxcbiAgICAgIG1hcmtQcmlzdGluZSxcbiAgICB9O1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFRSOiBTY2hlbWEgVXRpbGl0eSBNZXRob2RzIC0gXmVtYSBZYXJkxLFtY8SxIE1ldG9kbGFyxLFcbiAgLy8gRU46IFNjaGVtYSBVdGlsaXR5IE1ldGhvZHNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgLyoqXG4gICAqIFRSOiAwc21lIGfvv71yZSBhbGFuIChGaWVsZCkgdGFuxLFtxLFuxLEgZO+/vW5k77+9cu+/vXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGZpZWxkIGRlZmluaXRpb24gYnkgbmFtZS5cbiAgICpcbiAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbiBhZMSxIC8gRU46IEZpZWxkIG5hbWVcbiAgICogQHJldHVybnMgVFI6IEZpZWxkIHZleWEgdW5kZWZpbmVkIC8gRU46IEZpZWxkIG9yIHVuZGVmaW5lZFxuICAgKlxuICAgKiBAZXhhbXBsZVxuICAgKiBgYGB0eXBlc2NyaXB0XG4gICAqIGNvbnN0IGVtYWlsRmllbGQgPSBzY2hlbWEuZ2V0RmllbGQoJ2VtYWlsJyk7XG4gICAqIGlmIChlbWFpbEZpZWxkKSB7XG4gICAqICAgY29uc29sZS5sb2coZW1haWxGaWVsZC5sYWJlbCk7IC8vIFwiRS1wb3N0YVwiXG4gICAqIH1cbiAgICogYGBgXG4gICAqL1xuICBnZXRGaWVsZChuYW1lOiBzdHJpbmcpOiBJRmllbGQ8dW5rbm93bj4gfCB1bmRlZmluZWQge1xuICAgIHJldHVybiB0aGlzLmZpZWxkTWFwLmdldChuYW1lKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogVO+/vW0gYWxhbiBsaXN0ZXNpbmkgZO+/vW5k77+9cu+/vXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGxpc3Qgb2YgYWxsIGZpZWxkcy5cbiAgICpcbiAgICogQHJldHVybnMgVFI6IEZpZWxkIGRpemlzaSAvIEVOOiBBcnJheSBvZiBmaWVsZHNcbiAgICovXG4gIGdldEZpZWxkcygpOiBJRmllbGQ8dW5rbm93bj5bXSB7XG4gICAgcmV0dXJuIHRoaXMuZmllbGRzO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBU77+9bSBhbGFuIGV0aWtldGxlcmluaSBk77+9bmTvv71y77+9ci5cbiAgICogQ1NWL0V4Y2VsIGV4cG9ydCBiYV9sxLFrbGFyxLEgae+/vWluIGt1bGxhbsSxX2zEsWTEsXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGFsbCBmaWVsZCBsYWJlbHMuXG4gICAqIFVzZWZ1bCBmb3IgQ1NWL0V4Y2VsIGV4cG9ydCBoZWFkZXJzLlxuICAgKlxuICAgKiBAcmV0dXJucyBUUjogRXRpa2V0IGRpemlzaSAvIEVOOiBBcnJheSBvZiBsYWJlbHNcbiAgICovXG4gIGdldExhYmVscygpOiBzdHJpbmdbXSB7XG4gICAgcmV0dXJuIHRoaXMuZmllbGRzLm1hcCgoZikgPT4gZi5sYWJlbCk7XG4gIH1cblxuICAvKipcbiAgICogVFI6IFTvv71tIGFsYW4gYWRsYXLEsW7EsSBk77+9bmTvv71y77+9ci5cbiAgICpcbiAgICogRU46IFJldHVybnMgYWxsIGZpZWxkIG5hbWVzLlxuICAgKlxuICAgKiBAcmV0dXJucyBUUjogQWxhbiBhZMSxIGRpemlzaSAvIEVOOiBBcnJheSBvZiBmaWVsZCBuYW1lc1xuICAgKi9cbiAgZ2V0TmFtZXMoKTogc3RyaW5nW10ge1xuICAgIHJldHVybiB0aGlzLmZpZWxkcy5tYXAoKGYpID0+IGYubmFtZSk7XG4gIH1cblxuICAvKipcbiAgICogVFI6IEJpcmxlX2lrIFpvZCBfZW1hc8SxbsSxIGTvv71uZO+/vXLvv71yLlxuICAgKiAwbGVyaSBzZXZpeWUgdmFsaWRhc3lvbiB2ZXlhIHRpcCDvv73EsWthcsSxbcSxIGnvv71pbiBrdWxsYW7EsWxhYmlsaXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIGNvbWJpbmVkIFpvZCBzY2hlbWEuXG4gICAqIENhbiBiZSB1c2VkIGZvciBhZHZhbmNlZCB2YWxpZGF0aW9uIG9yIHR5cGUgaW5mZXJlbmNlLlxuICAgKlxuICAgKiBAcmV0dXJucyBUUjogWm9kIG9iamVjdCBfZW1hc8SxIC8gRU46IFpvZCBvYmplY3Qgc2NoZW1hXG4gICAqL1xuICBnZXRab2RTY2hlbWEoKTogei5ab2RPYmplY3Q8ei5ab2RSYXdTaGFwZT4ge1xuICAgIHJldHVybiB0aGlzLnpvZFNjaGVtYTtcbiAgfVxufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IEZhY3RvcnkgRnVuY3Rpb24gLSBGYWJyaWthIEZvbmtzaXlvbnVcbi8vIEVOOiBGYWN0b3J5IEZ1bmN0aW9uXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBGb3JtU2NoZW1hIG9sdV90dXJtYWsgae+/vWluIGvEsXNhIHlvbCBmb25rc2l5b251LlxuICpcbiAqIEVOOiBTaG9ydGN1dCBmdW5jdGlvbiB0byBjcmVhdGUgRm9ybVNjaGVtYS5cbiAqXG4gKiBAcGFyYW0gZmllbGRzIC0gVFI6IEFsYW4gbGlzdGVzaSAvIEVOOiBMaXN0IG9mIGZpZWxkc1xuICogQHJldHVybnMgVFI6IEZvcm1TY2hlbWEgaW5zdGFuY2UgLyBFTjogRm9ybVNjaGVtYSBpbnN0YW5jZVxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBjb25zdCBzY2hlbWEgPSBjcmVhdGVGb3JtU2NoZW1hKFtcbiAqICAgbmV3IFN0cmluZ0ZpZWxkKCdlbWFpbCcsICdFLXBvc3RhJywgeyByZXF1aXJlZDogdHJ1ZSwgZW1haWw6IHRydWUgfSksXG4gKiAgIG5ldyBTdHJpbmdGaWVsZCgncGFzc3dvcmQnLCAnXmlmcmUnLCB7IHJlcXVpcmVkOiB0cnVlLCBtaW5MZW5ndGg6IDggfSlcbiAqIF0pO1xuICpcbiAqIGNvbnN0IGZvcm0gPSBzY2hlbWEuY3JlYXRlRm9ybSgpO1xuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGb3JtU2NoZW1hPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICBmaWVsZHM6IElGaWVsZDx1bmtub3duPltdXG4pOiBGb3JtU2NoZW1hPFQ+IHtcbiAgcmV0dXJuIG5ldyBGb3JtU2NoZW1hPFQ+KGZpZWxkcyk7XG59XG5cblxuIl19