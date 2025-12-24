import { signal, computed } from '@angular/core';
import { z } from 'zod';
import { BaseField } from './base.field';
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
export class GroupField extends BaseField {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZ3JvdXAuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9ncm91cC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUMsTUFBTSxFQUFFLFFBQVEsRUFBeUIsTUFBTSxlQUFlLENBQUM7QUFDdkUsT0FBTyxFQUFDLENBQUMsRUFBQyxNQUFNLEtBQUssQ0FBQztBQUN0QixPQUFPLEVBQUMsU0FBUyxFQUFDLE1BQU0sY0FBYyxDQUFDO0FBOEd2Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThDRztBQUNILE1BQU0sT0FBTyxVQUFXLFNBQVEsU0FBa0M7SUFNMUM7SUFDUztJQU5wQixJQUFJLEdBQUcsT0FBTyxDQUFDO0lBRXhCLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxXQUE4QixFQUNyQixTQUEyQixFQUFFO1FBRXRELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBSFgsZ0JBQVcsR0FBWCxXQUFXLENBQW1CO1FBQ3JCLFdBQU0sR0FBTixNQUFNLENBQXVCO0lBRzFELENBQUM7SUFFRDs7O09BR0c7SUFDSCxNQUFNO1FBQ0YsTUFBTSxLQUFLLEdBQWtCLEVBQUUsQ0FBQztRQUVoQyxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUNuQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUN2QyxDQUFDO1FBRUQsTUFBTSxZQUFZLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNyQyxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUF1QyxDQUFDO0lBQ2xGLENBQUM7SUFFRDs7O09BR0c7SUFDTSxPQUFPLENBQUMsS0FBcUM7UUFDbEQsSUFBSSxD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dGVudCI6WyJpbXBvcnQge3NpZ25hbCwgY29tcHV0ZWQsIFNpZ25hbCwgV3JpdGFibGVTaWduYWx9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHt6fSBmcm9tICd6b2QnO1xuaW1wb3J0IHtCYXNlRmllbGR9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQge0ZpZWxkQ29uZmlnLCBGaWVsZFZhbHVlLCBJRmllbGR9IGZyb20gJy4uL2NvcmUvaW50ZXJmYWNlcyc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IMSww6cgacOnZSBmb3JtIGdydXBsYXLEsSBpw6dpbiBrdWxsYW7EsWxhbiBHcm91cEZpZWxkIHPEsW7EsWbEsS5cbiAqIEFkcmVzLCBracWfaSBiaWxnaWxlcmkgZ2liaSBiaXJkZW4gZmF6bGEgYWxhbsSxIGdydXBsYXlhcmFrIHnDtm5ldGlyLlxuICpcbiAqIEVOOiBHcm91cEZpZWxkIGNsYXNzIHVzZWQgZm9yIG5lc3RlZCBmb3JtIGdyb3Vwcy5cbiAqIE1hbmFnZXMgbXVsdGlwbGUgZmllbGRzIGdyb3VwZWQgdG9nZXRoZXIgbGlrZSBhZGRyZXNzLCBjb250YWN0IGluZm8uXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEdyb3VwRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIEdyb3VwRmllbGQuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR3JvdXBGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcbiAgICAvKipcbiAgICAgKiBUUjogR3J1cCBiYcWfbMSxxJ/EsSBnw7ZzdGVyaWxzaW4gbWk/XG4gICAgICogRU46IFNob3VsZCBncm91cCB0aXRsZSBiZSBzaG93bj9cbiAgICAgKiBAZGVmYXVsdCB0cnVlXG4gICAgICovXG4gICAgc2hvd1RpdGxlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBHcnVwIGRhcmFsdMSxbGFiaWxpciBtaT9cbiAgICAgKiBFTjogSXMgZ3JvdXAgY29sbGFwc2libGU/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBjb2xsYXBzaWJsZT86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmHFn2xhbmfEscOndGEgZGFyYWx0xLFsbcSxxZ8gbcSxP1xuICAgICAqIEVOOiBJcyBjb2xsYXBzZWQgaW5pdGlhbGx5P1xuICAgICAqIEBkZWZhdWx0IGZhbHNlXG4gICAgICovXG4gICAgY29sbGFwc2VkPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBHcnVwIGxheW91dCd1LlxuICAgICAqIEVOOiBHcm91cCBsYXlvdXQuXG4gICAgICogQGRlZmF1bHQgJ3ZlcnRpY2FsJ1xuICAgICAqL1xuICAgIGxheW91dD86ICd2ZXJ0aWNhbCcgfCAnaG9yaXpvbnRhbCcgfCAnZ3JpZCc7XG5cbiAgICAvKipcbiAgICAgKiBUUjogR3JpZCBzw7x0dW4gc2F5xLFzxLEgKGxheW91dD0nZ3JpZCcgaXNlKS5cbiAgICAgKiBFTjogR3JpZCBjb2x1bW4gY291bnQgKGlmIGxheW91dD0nZ3JpZCcpLlxuICAgICAqIEBkZWZhdWx0IDJcbiAgICAgKi9cbiAgICBjb2x1bW5zPzogbnVtYmVyO1xufVxuXG4vKipcbiAqIFRSOiBHcnVwIGnDp2luZGVraSBhbGFubGFyxLFuIHN0YXRlJ2luaSB0dXRhbiBpbnRlcmZhY2UuXG4gKiBFTjogSW50ZXJmYWNlIGhvbGRpbmcgc3RhdGUgb2YgZmllbGRzIHdpdGhpbiB0aGUgZ3JvdXAuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR3JvdXBGaWVsZFN0YXRlIHtcbiAgICAvKipcbiAgICAgKiBUUjogQWx0IGFsYW5sYXLEsW4gRmllbGRWYWx1ZSdsYXLEsS5cbiAgICAgKiBFTjogRmllbGRWYWx1ZXMgb2Ygc3ViLWZpZWxkcy5cbiAgICAgKi9cbiAgICBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+O1xuXG4gICAgLyoqXG4gICAgICogVFI6IFTDvG0gZ3J1cCBkZcSfZXJsZXJpbmkgdGVrIG5lc25lIG9sYXJhayBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogUmV0dXJucyBhbGwgZ3JvdXAgdmFsdWVzIGFzIHNpbmdsZSBvYmplY3QuXG4gICAgICovXG4gICAgdmFsdWVzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+O1xuXG4gICAgLyoqXG4gICAgICogVFI6IEdydWJ1biBnZcOnZXJsaWxpayBkdXJ1bXUuXG4gICAgICogRU46IFZhbGlkaXR5IHN0YXR1cyBvZiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgdmFsaWQ6IFNpZ25hbDxib29sZWFuPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBHcnVwIGhhdGFsYXLEsS5cbiAgICAgKiBFTjogR3JvdXAgZXJyb3JzLlxuICAgICAqL1xuICAgIGVycm9yczogU2lnbmFsPFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+PjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUw7xtIGFsYW5sYXLEsSB0b3VjaGVkIHlhcC5cbiAgICAgKiBFTjogTWFyayBhbGwgZmllbGRzIGFzIHRvdWNoZWQuXG4gICAgICovXG4gICAgdG91Y2hBbGw6ICgpID0+IHZvaWQ7XG5cbiAgICAvKipcbiAgICAgKiBUUjogVMO8bSBhbGFubGFyxLEgc8SxZsSxcmxhLlxuICAgICAqIEVOOiBSZXNldCBhbGwgZmllbGRzLlxuICAgICAqL1xuICAgIHJlc2V0OiAodmFsdWVzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pID0+IHZvaWQ7XG5cbiAgICAvKipcbiAgICAgKiBUUjogVGVrIGFsYW4gZGXEn2VyaSBnw7xuY2VsbGUuXG4gICAgICogRU46IFVwZGF0ZSBzaW5nbGUgZmllbGQgdmFsdWUuXG4gICAgICovXG4gICAgc2V0VmFsdWU6IChuYW1lOiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKSA9PiB2b2lkO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEJpcmRlbiBmYXpsYSBhbGFuIGRlxJ9lcmkgZ8O8bmNlbGxlLlxuICAgICAqIEVOOiBVcGRhdGUgbXVsdGlwbGUgZmllbGQgdmFsdWVzLlxuICAgICAqL1xuICAgIHBhdGNoVmFsdWVzOiAodmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBUUjogxLDDpyBpw6dlIGZvcm0gZ3J1cGxhcsSxIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cbiAqXG4gKiBCdSBzxLFuxLFmIMWfdSDDtnplbGxpa2xlcmkgc2HEn2xhcjpcbiAqIC0gKipOZXN0ZWQgRm9ybXMqKjogQWx0IGFsYW5sYXLEsSBncnVwbGF5YXJhayB5w7ZuZXRpclxuICogLSAqKlRlayBOZXNuZSBPdXRwdXQqKjogVMO8bSBhbHQgYWxhbmxhciB0ZWsgYmlyIG5lc25lIG9sYXJhayBkw7ZuZXJcbiAqIC0gKipDYXNjYWRlIFZhbGlkYXRpb24qKjogQWx0IGFsYW4gdmFsaWRhc3lvbmxhcsSxIG90b21hdGlrIMOnYWzEscWfxLFyXG4gKiAtICoqTGF5b3V0IERlc3RlxJ9pKio6IHZlcnRpY2FsLCBob3Jpem9udGFsLCBncmlkIGxheW91dCBzZcOnZW5la2xlcmlcbiAqXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBuZXN0ZWQgZm9ybSBncm91cHMuXG4gKlxuICogVGhpcyBjbGFzcyBwcm92aWRlczpcbiAqIC0gKipOZXN0ZWQgRm9ybXMqKjogTWFuYWdlcyBzdWItZmllbGRzIGdyb3VwZWQgdG9nZXRoZXJcbiAqIC0gKipTaW5nbGUgT2JqZWN0IE91dHB1dCoqOiBBbGwgc3ViLWZpZWxkcyByZXR1cm4gYXMgc2luZ2xlIG9iamVjdFxuICogLSAqKkNhc2NhZGUgVmFsaWRhdGlvbioqOiBTdWItZmllbGQgdmFsaWRhdGlvbnMgcnVuIGF1dG9tYXRpY2FsbHlcbiAqIC0gKipMYXlvdXQgU3VwcG9ydCoqOiB2ZXJ0aWNhbCwgaG9yaXpvbnRhbCwgZ3JpZCBsYXlvdXQgb3B0aW9uc1xuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBBZHJlcyBncnVidVxuICogY29uc3QgYWRkcmVzcyA9IG5ldyBHcm91cEZpZWxkKCdhZGRyZXNzJywgJ0FkcmVzIEJpbGdpbGVyaScsIFtcbiAqICAgbmV3IFN0cmluZ0ZpZWxkKCdzdHJlZXQnLCAnU29rYWsnLCB7IHJlcXVpcmVkOiB0cnVlIH0pLFxuICogICBuZXcgU3RyaW5nRmllbGQoJ2NpdHknLCAnxZ5laGlyJywgeyByZXF1aXJlZDogdHJ1ZSB9KSxcbiAqICAgbmV3IFN0cmluZ0ZpZWxkKCd6aXBDb2RlJywgJ1Bvc3RhIEtvZHUnKSxcbiAqICAgbmV3IFNlbGVjdEZpZWxkKCdjb3VudHJ5JywgJ8OcbGtlJywge1xuICogICAgIG9wdGlvbnM6IFtcbiAqICAgICAgIHsgdmFsdWU6ICdUUicsIGxhYmVsOiAnVMO8cmtpeWUnIH0sXG4gKiAgICAgICB7IHZhbHVlOiAnVVMnLCBsYWJlbDogJ0FtZXJpa2EnIH1cbiAqICAgICBdXG4gKiAgIH0pXG4gKiBdLCB7XG4gKiAgIGxheW91dDogJ2dyaWQnLFxuICogICBjb2x1bW5zOiAyXG4gKiB9KTtcbiAqXG4gKiAvLyBLdWxsYW7EsW1cbiAqIGNvbnN0IHN0YXRlID0gYWRkcmVzcy5jcmVhdGVHcm91cFN0YXRlKHtcbiAqICAgc3RyZWV0OiAnQXRhdMO8cmsgQ2FkLiBObzogMTIzJyxcbiAqICAgY2l0eTogJ8Swc3RhbmJ1bCcsXG4gKiAgIGNvdW50cnk6ICdUUidcbiAqIH0pO1xuICpcbiAqIC8vIFTDvG0gZGXEn2VybGVyaSBhbFxuICogY29uc3QgdmFsdWVzID0gc3RhdGUudmFsdWVzKCk7XG4gKiAvLyB7IHN0cmVldDogJy4uLicsIGNpdHk6ICfEsHN0YW5idWwnLCB6aXBDb2RlOiBudWxsLCBjb3VudHJ5OiAnVFInIH1cbiAqIGBgYFxuICovXG5leHBvcnQgY2xhc3MgR3JvdXBGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAnZ3JvdXAnO1xuXG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIG5hbWU6IHN0cmluZyxcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgICAgcHVibGljIHJlYWRvbmx5IGdyb3VwRmllbGRzOiBJRmllbGQ8dW5rbm93bj5bXSxcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogR3JvdXBGaWVsZENvbmZpZyA9IHt9XG4gICAgKSB7XG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBHcnVwIGnDp2luIGJpcmxlxZ9payBab2QgxZ9lbWFzxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBFTjogQ3JlYXRlcyBjb21iaW5lZCBab2Qgc2NoZW1hIGZvciB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xuICAgICAgICBjb25zdCBzaGFwZTogei5ab2RSYXdTaGFwZSA9IHt9O1xuXG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5ncm91cEZpZWxkcykge1xuICAgICAgICAgICAgc2hhcGVbZmllbGQubmFtZV0gPSBmaWVsZC5zY2hlbWEoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IG9iamVjdFNjaGVtYSA9IHoub2JqZWN0KHNoYXBlKTtcbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChvYmplY3RTY2hlbWEpIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEdydXAgZGXEn2VybGVyaW5pIMO2emV0IG9sYXJhayBnw7ZzdGVyaXIuXG4gICAgICogRU46IERpc3BsYXlzIGdyb3VwIHZhbHVlcyBhcyBzdW1tYXJ5LlxuICAgICAqL1xuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCk6IHN0cmluZyB7XG4gICAgICAgIGlmICghdmFsdWUpIHJldHVybiAnLSc7XG5cbiAgICAgICAgLy8gVFI6IMSwbGsgMi0zIGFsYW7EsSBnw7ZzdGVyXG4gICAgICAgIC8vIEVOOiBTaG93IGZpcnN0IDItMyBmaWVsZHNcbiAgICAgICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKHZhbHVlKVxuICAgICAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT0gbnVsbCAmJiB2ICE9PSAnJylcbiAgICAgICAgICAgIC5zbGljZSgwLCAzKTtcblxuICAgICAgICBpZiAoZW50cmllcy5sZW5ndGggPT09IDApIHJldHVybiAnLSc7XG5cbiAgICAgICAgcmV0dXJuIGVudHJpZXMubWFwKChbLCB2XSkgPT4gU3RyaW5nKHYpKS5qb2luKCcsICcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBHcnVwIHN0YXRlJ2luaSBvbHXFn3R1cnVyLlxuICAgICAqIEVOOiBDcmVhdGVzIGdyb3VwIHN0YXRlLlxuICAgICAqL1xuICAgIGNyZWF0ZUdyb3VwU3RhdGUoaW5pdGlhbDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSk6IEdyb3VwRmllbGRTdGF0ZSB7XG4gICAgICAgIC8vIFRSOiBIZXIgYWxhbiBpw6dpbiBGaWVsZFZhbHVlIG9sdcWfdHVyXG4gICAgICAgIC8vIEVOOiBDcmVhdGUgRmllbGRWYWx1ZSBmb3IgZWFjaCBmaWVsZFxuICAgICAgICBjb25zdCBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+ID0ge307XG4gICAgICAgIGNvbnN0IGluaXRpYWxGaWVsZFZhbHVlcyA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5ncm91cEZpZWxkcykge1xuICAgICAgICAgICAgY29uc3QgaW5pdFZhbHVlID0gaW5pdGlhbFtmaWVsZC5uYW1lXSA/PyBudWxsO1xuICAgICAgICAgICAgZmllbGRzW2ZpZWxkLm5hbWVdID0gZmllbGQuY3JlYXRlVmFsdWUoaW5pdFZhbHVlKTtcbiAgICAgICAgICAgIGluaXRpYWxGaWVsZFZhbHVlcy5zZXQoZmllbGQubmFtZSwgaW5pdFZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBDb21wdXRlZCB2YWx1ZXNcbiAgICAgICAgLy8gRU46IENvbXB1dGVkIHZhbHVlc1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge307XG4gICAgICAgICAgICBmb3IgKGNvbnN0IFtuYW1lLCBmdl0gb2YgT2JqZWN0LmVudHJpZXMoZmllbGRzKSkge1xuICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LnZhbHVlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCB2YWxpZCA9IGNvbXB1dGVkKCgpID0+XG4gICAgICAgICAgICBPYmplY3QudmFsdWVzKGZpZWxkcykuZXZlcnkoZnYgPT4gZnYudmFsaWQoKSlcbiAgICAgICAgKTtcblxuICAgICAgICBjb25zdCBlcnJvcnMgPSBjb21wdXRlZCgoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+ID0ge307XG4gICAgICAgICAgICBmb3IgKGNvbnN0IFtuYW1lLCBmdl0gb2YgT2JqZWN0LmVudHJpZXMoZmllbGRzKSkge1xuICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LmVycm9yKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgICAgICB9KTtcblxuICAgICAgICAvLyBUUjogQWN0aW9uc1xuICAgICAgICAvLyBFTjogQWN0aW9uc1xuICAgICAgICBjb25zdCB0b3VjaEFsbCA9ICgpOiB2b2lkID0+IHtcbiAgICAgICAgICAgIGZvciAoY29uc3QgZnYgb2YgT2JqZWN0LnZhbHVlcyhmaWVsZHMpKSB7XG4gICAgICAgICAgICAgICAgZnYudG91Y2hlZC5zZXQodHJ1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgY29uc3QgcmVzZXQgPSAobmV3VmFsdWVzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiB2b2lkID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHJlc2V0VmFsdWVzID0gbmV3VmFsdWVzID8/IE9iamVjdC5mcm9tRW50cmllcyhpbml0aWFsRmllbGRWYWx1ZXMpO1xuICAgICAgICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZpZWxkcykpIHtcbiAgICAgICAgICAgICAgICBjb25zdCB2YWwgPSByZXNldFZhbHVlc1tuYW1lXSA/PyBudWxsO1xuICAgICAgICAgICAgICAgIGZ2LnZhbHVlLnNldCh2YWwpO1xuICAgICAgICAgICAgICAgIGZ2LnRvdWNoZWQuc2V0KGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBjb25zdCBzZXRWYWx1ZSA9IChuYW1lOiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCA9PiB7XG4gICAgICAgICAgICBjb25zdCBmdiA9IGZpZWxkc1tuYW1lXTtcbiAgICAgICAgICAgIGlmIChmdikge1xuICAgICAgICAgICAgICAgIGZ2LnZhbHVlLnNldCh2YWx1ZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgY29uc3QgcGF0Y2hWYWx1ZXMgPSAodmFsczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiB2b2lkID0+IHtcbiAgICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIHZhbHVlXSBvZiBPYmplY3QuZW50cmllcyh2YWxzKSkge1xuICAgICAgICAgICAgICAgIHNldFZhbHVlKG5hbWUsIHZhbHVlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgZmllbGRzLFxuICAgICAgICAgICAgdmFsdWVzLFxuICAgICAgICAgICAgdmFsaWQsXG4gICAgICAgICAgICBlcnJvcnMsXG4gICAgICAgICAgICB0b3VjaEFsbCxcbiAgICAgICAgICAgIHJlc2V0LFxuICAgICAgICAgICAgc2V0VmFsdWUsXG4gICAgICAgICAgICBwYXRjaFZhbHVlcyxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmFzZUZpZWxkLmNyZWF0ZVZhbHVlIG92ZXJyaWRlIC0gR3JvdXBGaWVsZFN0YXRlIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBCYXNlRmllbGQuY3JlYXRlVmFsdWUgb3ZlcnJpZGUgLSByZXR1cm5zIEdyb3VwRmllbGRTdGF0ZS5cbiAgICAgKi9cbiAgICBvdmVycmlkZSBjcmVhdGVWYWx1ZShpbml0aWFsPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiBGaWVsZFZhbHVlPFJlY29yZDxzdHJpbmcsIHVua25vd24+PiB7XG4gICAgICAgIGNvbnN0IGdyb3VwU3RhdGUgPSB0aGlzLmNyZWF0ZUdyb3VwU3RhdGUoaW5pdGlhbCk7XG5cbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIHZhbHVlOiBncm91cFN0YXRlLnZhbHVlcyBhcyB1bmtub3duIGFzIFdyaXRhYmxlU2lnbmFsPFJlY29yZDxzdHJpbmcsIHVua25vd24+PixcbiAgICAgICAgICAgIHRvdWNoZWQ6IHNpZ25hbChmYWxzZSksXG4gICAgICAgICAgICBlcnJvcjogY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IGVycnMgPSBPYmplY3QudmFsdWVzKGdyb3VwU3RhdGUuZXJyb3JzKCkpLmZpbHRlcihCb29sZWFuKTtcbiAgICAgICAgICAgICAgICByZXR1cm4gZXJycy5sZW5ndGggPiAwID8gZXJyc1swXSA6IG51bGw7XG4gICAgICAgICAgICB9KSxcbiAgICAgICAgICAgIHZhbGlkOiBncm91cFN0YXRlLnZhbGlkLFxuICAgICAgICB9O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFn2EgYWt0YXLEsW0gacOnaW4gZ3J1cCBkZcSfZXJsZXJpLlxuICAgICAqIEVOOiBHcm91cCB2YWx1ZXMgZm9yIGV4cG9ydC5cbiAgICAgKi9cbiAgICBvdmVycmlkZSB0b0V4cG9ydCh2YWx1ZTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcbiAgICAgICAgaWYgKCF2YWx1ZSkgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9O1xuXG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5ncm91cEZpZWxkcykge1xuICAgICAgICAgICAgY29uc3QgZmllbGRWYWx1ZSA9IHZhbHVlW2ZpZWxkLm5hbWVdO1xuICAgICAgICAgICAgcmVzdWx0W2ZpZWxkLm5hbWVdID0gZmllbGQudG9FeHBvcnQoZmllbGRWYWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiDEsMOnZSBha3RhcsSxbSBpw6dpbiBncnVwIGRlxJ9lcmxlcmkuXG4gICAgICogRU46IEdyb3VwIHZhbHVlcyBmb3IgaW1wb3J0LlxuICAgICAqL1xuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4gbnVsbDtcblxuICAgICAgICBjb25zdCBpbnB1dCA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgICAgICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9O1xuXG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5ncm91cEZpZWxkcykge1xuICAgICAgICAgICAgY29uc3QgcmF3VmFsdWUgPSBpbnB1dFtmaWVsZC5uYW1lXTtcbiAgICAgICAgICAgIHJlc3VsdFtmaWVsZC5uYW1lXSA9IGZpZWxkLmZyb21JbXBvcnQocmF3VmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxuICAgIC8vIEVOOiBIZWxwZXIgTWV0aG9kc1xuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gICAgLyoqXG4gICAgICogVFI6IEdydXAgacOnaW5kZWtpIGFsYW5sYXLEsSBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogUmV0dXJucyBmaWVsZHMgd2l0aGluIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBnZXRGaWVsZHMoKTogSUZpZWxkPHVua25vd24+W10ge1xuICAgICAgICByZXR1cm4gdGhpcy5ncm91cEZpZWxkcztcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogxLBzbWUgZ8O2cmUgYWxhbiBidWx1ci5cbiAgICAgKiBFTjogRmluZHMgZmllbGQgYnkgbmFtZS5cbiAgICAgKi9cbiAgICBnZXRGaWVsZChuYW1lOiBzdHJpbmcpOiBJRmllbGQ8dW5rbm93bj4gfCB1bmRlZmluZWQge1xuICAgICAgICByZXR1cm4gdGhpcy5ncm91cEZpZWxkcy5maW5kKGYgPT4gZi5uYW1lID09PSBuYW1lKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQWxhbiBpc2ltbGVyaW5pIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIGZpZWxkIG5hbWVzLlxuICAgICAqL1xuICAgIGdldEZpZWxkTmFtZXMoKTogc3RyaW5nW10ge1xuICAgICAgICByZXR1cm4gdGhpcy5ncm91cEZpZWxkcy5tYXAoZiA9PiBmLm5hbWUpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBMYXlvdXQgYXlhcsSxbsSxIGTDtm5kw7xyw7xyLlxuICAgICAqIEVOOiBSZXR1cm5zIGxheW91dCBzZXR0aW5nLlxuICAgICAqL1xuICAgIGdldCBsYXlvdXQoKTogJ3ZlcnRpY2FsJyB8ICdob3Jpem9udGFsJyB8ICdncmlkJyB7XG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5sYXlvdXQgPz8gJ3ZlcnRpY2FsJztcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogR3JpZCBzw7x0dW4gc2F5xLFzxLFuxLEgZMO2bmTDvHLDvHIuXG4gICAgICogRU46IFJldHVybnMgZ3JpZCBjb2x1bW4gY291bnQuXG4gICAgICovXG4gICAgZ2V0IGNvbHVtbnMoKTogbnVtYmVyIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLmNvbHVtbnMgPz8gMjtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogR3J1cCBkYXJhbHTEsWxhYmlsaXIgbWk/XG4gICAgICogRU46IElzIGdyb3VwIGNvbGxhcHNpYmxlP1xuICAgICAqL1xuICAgIGdldCBjb2xsYXBzaWJsZSgpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLmNvbGxhcHNpYmxlID8/IGZhbHNlO1xuICAgIH1cbn1cbiJdfQ==