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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZ3JvdXAuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9ncm91cC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUMsTUFBTSxFQUFFLFFBQVEsRUFBeUIsTUFBTSxlQUFlLENBQUM7QUFDdkUsT0FBTyxFQUFDLENBQUMsRUFBQyxNQUFNLEtBQUssQ0FBQztBQUN0QixPQUFPLEVBQUMsU0FBUyxFQUFDLE1BQU0sY0FBYyxDQUFDO0FBOEd2Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThDRztBQUNILE1BQU0sT0FBTyxVQUFXLFNBQVEsU0FBa0M7SUFNMUM7SUFDUztJQU5wQixJQUFJLEdBQUcsT0FBTyxDQUFDO0lBRXhCLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxXQUE4QixFQUNyQixTQUEyQixFQUFFO1FBRXRELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBSFgsZ0JBQVcsR0FBWCxXQUFXLENBQW1CO1FBQ3JCLFdBQU0sR0FBTixNQUFNLENBQXVCO0lBRzFELENBQUM7SUFFRDs7O09BR0c7SUFDSCxNQUFNO1FBQ0YsTUFBTSxLQUFLLEdBQWtCLEVBQUUsQ0FBQztRQUVoQyxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksQ0FBQyxXQUFXLEVBQUUsQ0FBQztZQUNuQyxLQUFLLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUN2QyxDQUFDO1FBRUQsTUFBTSxZQUFZLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNyQyxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUF1QyxDQUFDO0lBQ2xGLENBQUM7SUFFRDs7O09BR0c7SUFDTSxPQUFPLENBQUMsS0FBcUM7UUFDbEQsSUFBSSxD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dGVudCI6WyJpbXBvcnQge3NpZ25hbCwgY29tcHV0ZWQsIFNpZ25hbCwgV3JpdGFibGVTaWduYWx9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge3p9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7QmFzZUZpZWxkfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xyXG5pbXBvcnQge0ZpZWxkQ29uZmlnLCBGaWVsZFZhbHVlLCBJRmllbGR9IGZyb20gJy4uL2NvcmUvaW50ZXJmYWNlcyc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogxLDDpyBpw6dlIGZvcm0gZ3J1cGxhcsSxIGnDp2luIGt1bGxhbsSxbGFuIEdyb3VwRmllbGQgc8SxbsSxZsSxLlxyXG4gKiBBZHJlcywga2nFn2kgYmlsZ2lsZXJpIGdpYmkgYmlyZGVuIGZhemxhIGFsYW7EsSBncnVwbGF5YXJhayB5w7ZuZXRpci5cclxuICpcclxuICogRU46IEdyb3VwRmllbGQgY2xhc3MgdXNlZCBmb3IgbmVzdGVkIGZvcm0gZ3JvdXBzLlxyXG4gKiBNYW5hZ2VzIG11bHRpcGxlIGZpZWxkcyBncm91cGVkIHRvZ2V0aGVyIGxpa2UgYWRkcmVzcywgY29udGFjdCBpbmZvLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IEdyb3VwRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgR3JvdXBGaWVsZC5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgR3JvdXBGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IEdydXAgYmHFn2zEscSfxLEgZ8O2c3Rlcmlsc2luIG1pP1xyXG4gICAgICogRU46IFNob3VsZCBncm91cCB0aXRsZSBiZSBzaG93bj9cclxuICAgICAqIEBkZWZhdWx0IHRydWVcclxuICAgICAqL1xyXG4gICAgc2hvd1RpdGxlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHcnVwIGRhcmFsdMSxbGFiaWxpciBtaT9cclxuICAgICAqIEVOOiBJcyBncm91cCBjb2xsYXBzaWJsZT9cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIGNvbGxhcHNpYmxlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCYcWfbGFuZ8Sxw6d0YSBkYXJhbHTEsWxtxLHFnyBtxLE/XHJcbiAgICAgKiBFTjogSXMgY29sbGFwc2VkIGluaXRpYWxseT9cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIGNvbGxhcHNlZD86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR3J1cCBsYXlvdXQndS5cclxuICAgICAqIEVOOiBHcm91cCBsYXlvdXQuXHJcbiAgICAgKiBAZGVmYXVsdCAndmVydGljYWwnXHJcbiAgICAgKi9cclxuICAgIGxheW91dD86ICd2ZXJ0aWNhbCcgfCAnaG9yaXpvbnRhbCcgfCAnZ3JpZCc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR3JpZCBzw7x0dW4gc2F5xLFzxLEgKGxheW91dD0nZ3JpZCcgaXNlKS5cclxuICAgICAqIEVOOiBHcmlkIGNvbHVtbiBjb3VudCAoaWYgbGF5b3V0PSdncmlkJykuXHJcbiAgICAgKiBAZGVmYXVsdCAyXHJcbiAgICAgKi9cclxuICAgIGNvbHVtbnM/OiBudW1iZXI7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogR3J1cCBpw6dpbmRla2kgYWxhbmxhcsSxbiBzdGF0ZSdpbmkgdHV0YW4gaW50ZXJmYWNlLlxyXG4gKiBFTjogSW50ZXJmYWNlIGhvbGRpbmcgc3RhdGUgb2YgZmllbGRzIHdpdGhpbiB0aGUgZ3JvdXAuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEdyb3VwRmllbGRTdGF0ZSB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBbHQgYWxhbmxhcsSxbiBGaWVsZFZhbHVlJ2xhcsSxLlxyXG4gICAgICogRU46IEZpZWxkVmFsdWVzIG9mIHN1Yi1maWVsZHMuXHJcbiAgICAgKi9cclxuICAgIGZpZWxkczogUmVjb3JkPHN0cmluZywgRmllbGRWYWx1ZTx1bmtub3duPj47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVMO8bSBncnVwIGRlxJ9lcmxlcmluaSB0ZWsgbmVzbmUgb2xhcmFrIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgYWxsIGdyb3VwIHZhbHVlcyBhcyBzaW5nbGUgb2JqZWN0LlxyXG4gICAgICovXHJcbiAgICB2YWx1ZXM6IFNpZ25hbDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR3J1YnVuIGdlw6dlcmxpbGlrIGR1cnVtdS5cclxuICAgICAqIEVOOiBWYWxpZGl0eSBzdGF0dXMgb2YgdGhlIGdyb3VwLlxyXG4gICAgICovXHJcbiAgICB2YWxpZDogU2lnbmFsPGJvb2xlYW4+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEdydXAgaGF0YWxhcsSxLlxyXG4gICAgICogRU46IEdyb3VwIGVycm9ycy5cclxuICAgICAqL1xyXG4gICAgZXJyb3JzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVsbD4+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG0gYWxhbmxhcsSxIHRvdWNoZWQgeWFwLlxyXG4gICAgICogRU46IE1hcmsgYWxsIGZpZWxkcyBhcyB0b3VjaGVkLlxyXG4gICAgICovXHJcbiAgICB0b3VjaEFsbDogKCkgPT4gdm9pZDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUw7xtIGFsYW5sYXLEsSBzxLFmxLFybGEuXHJcbiAgICAgKiBFTjogUmVzZXQgYWxsIGZpZWxkcy5cclxuICAgICAqL1xyXG4gICAgcmVzZXQ6ICh2YWx1ZXM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gdm9pZDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUZWsgYWxhbiBkZcSfZXJpIGfDvG5jZWxsZS5cclxuICAgICAqIEVOOiBVcGRhdGUgc2luZ2xlIGZpZWxkIHZhbHVlLlxyXG4gICAgICovXHJcbiAgICBzZXRWYWx1ZTogKG5hbWU6IHN0cmluZywgdmFsdWU6IHVua25vd24pID0+IHZvaWQ7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmlyZGVuIGZhemxhIGFsYW4gZGXEn2VyaSBnw7xuY2VsbGUuXHJcbiAgICAgKiBFTjogVXBkYXRlIG11bHRpcGxlIGZpZWxkIHZhbHVlcy5cclxuICAgICAqL1xyXG4gICAgcGF0Y2hWYWx1ZXM6ICh2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSA9PiB2b2lkO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IMSww6cgacOnZSBmb3JtIGdydXBsYXLEsSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXHJcbiAqXHJcbiAqIEJ1IHPEsW7EsWYgxZ91IMO2emVsbGlrbGVyaSBzYcSfbGFyOlxyXG4gKiAtICoqTmVzdGVkIEZvcm1zKio6IEFsdCBhbGFubGFyxLEgZ3J1cGxheWFyYWsgecO2bmV0aXJcclxuICogLSAqKlRlayBOZXNuZSBPdXRwdXQqKjogVMO8bSBhbHQgYWxhbmxhciB0ZWsgYmlyIG5lc25lIG9sYXJhayBkw7ZuZXJcclxuICogLSAqKkNhc2NhZGUgVmFsaWRhdGlvbioqOiBBbHQgYWxhbiB2YWxpZGFzeW9ubGFyxLEgb3RvbWF0aWsgw6dhbMSxxZ/EsXJcclxuICogLSAqKkxheW91dCBEZXN0ZcSfaSoqOiB2ZXJ0aWNhbCwgaG9yaXpvbnRhbCwgZ3JpZCBsYXlvdXQgc2XDp2VuZWtsZXJpXHJcbiAqXHJcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIG5lc3RlZCBmb3JtIGdyb3Vwcy5cclxuICpcclxuICogVGhpcyBjbGFzcyBwcm92aWRlczpcclxuICogLSAqKk5lc3RlZCBGb3JtcyoqOiBNYW5hZ2VzIHN1Yi1maWVsZHMgZ3JvdXBlZCB0b2dldGhlclxyXG4gKiAtICoqU2luZ2xlIE9iamVjdCBPdXRwdXQqKjogQWxsIHN1Yi1maWVsZHMgcmV0dXJuIGFzIHNpbmdsZSBvYmplY3RcclxuICogLSAqKkNhc2NhZGUgVmFsaWRhdGlvbioqOiBTdWItZmllbGQgdmFsaWRhdGlvbnMgcnVuIGF1dG9tYXRpY2FsbHlcclxuICogLSAqKkxheW91dCBTdXBwb3J0Kio6IHZlcnRpY2FsLCBob3Jpem9udGFsLCBncmlkIGxheW91dCBvcHRpb25zXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQWRyZXMgZ3J1YnVcclxuICogY29uc3QgYWRkcmVzcyA9IG5ldyBHcm91cEZpZWxkKCdhZGRyZXNzJywgJ0FkcmVzIEJpbGdpbGVyaScsIFtcclxuICogICBuZXcgU3RyaW5nRmllbGQoJ3N0cmVldCcsICdTb2thaycsIHsgcmVxdWlyZWQ6IHRydWUgfSksXHJcbiAqICAgbmV3IFN0cmluZ0ZpZWxkKCdjaXR5JywgJ8WeZWhpcicsIHsgcmVxdWlyZWQ6IHRydWUgfSksXHJcbiAqICAgbmV3IFN0cmluZ0ZpZWxkKCd6aXBDb2RlJywgJ1Bvc3RhIEtvZHUnKSxcclxuICogICBuZXcgU2VsZWN0RmllbGQoJ2NvdW50cnknLCAnw5xsa2UnLCB7XHJcbiAqICAgICBvcHRpb25zOiBbXHJcbiAqICAgICAgIHsgdmFsdWU6ICdUUicsIGxhYmVsOiAnVMO8cmtpeWUnIH0sXHJcbiAqICAgICAgIHsgdmFsdWU6ICdVUycsIGxhYmVsOiAnQW1lcmlrYScgfVxyXG4gKiAgICAgXVxyXG4gKiAgIH0pXHJcbiAqIF0sIHtcclxuICogICBsYXlvdXQ6ICdncmlkJyxcclxuICogICBjb2x1bW5zOiAyXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBLdWxsYW7EsW1cclxuICogY29uc3Qgc3RhdGUgPSBhZGRyZXNzLmNyZWF0ZUdyb3VwU3RhdGUoe1xyXG4gKiAgIHN0cmVldDogJ0F0YXTDvHJrIENhZC4gTm86IDEyMycsXHJcbiAqICAgY2l0eTogJ8Swc3RhbmJ1bCcsXHJcbiAqICAgY291bnRyeTogJ1RSJ1xyXG4gKiB9KTtcclxuICpcclxuICogLy8gVMO8bSBkZcSfZXJsZXJpIGFsXHJcbiAqIGNvbnN0IHZhbHVlcyA9IHN0YXRlLnZhbHVlcygpO1xyXG4gKiAvLyB7IHN0cmVldDogJy4uLicsIGNpdHk6ICfEsHN0YW5idWwnLCB6aXBDb2RlOiBudWxsLCBjb3VudHJ5OiAnVFInIH1cclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgR3JvdXBGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdncm91cCc7XHJcblxyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIHJlYWRvbmx5IGdyb3VwRmllbGRzOiBJRmllbGQ8dW5rbm93bj5bXSxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBHcm91cEZpZWxkQ29uZmlnID0ge31cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEdydXAgacOnaW4gYmlybGXFn2lrIFpvZCDFn2VtYXPEsSBvbHXFn3R1cnVyLlxyXG4gICAgICogRU46IENyZWF0ZXMgY29tYmluZWQgWm9kIHNjaGVtYSBmb3IgdGhlIGdyb3VwLlxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPFJlY29yZDxzdHJpbmcsIHVua25vd24+PiB7XHJcbiAgICAgICAgY29uc3Qgc2hhcGU6IHouWm9kUmF3U2hhcGUgPSB7fTtcclxuXHJcbiAgICAgICAgZm9yIChjb25zdCBmaWVsZCBvZiB0aGlzLmdyb3VwRmllbGRzKSB7XHJcbiAgICAgICAgICAgIHNoYXBlW2ZpZWxkLm5hbWVdID0gZmllbGQuc2NoZW1hKCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBjb25zdCBvYmplY3RTY2hlbWEgPSB6Lm9iamVjdChzaGFwZSk7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChvYmplY3RTY2hlbWEpIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR3J1cCBkZcSfZXJsZXJpbmkgw7Z6ZXQgb2xhcmFrIGfDtnN0ZXJpci5cclxuICAgICAqIEVOOiBEaXNwbGF5cyBncm91cCB2YWx1ZXMgYXMgc3VtbWFyeS5cclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAoIXZhbHVlKSByZXR1cm4gJy0nO1xyXG5cclxuICAgICAgICAvLyBUUjogxLBsayAyLTMgYWxhbsSxIGfDtnN0ZXJcclxuICAgICAgICAvLyBFTjogU2hvdyBmaXJzdCAyLTMgZmllbGRzXHJcbiAgICAgICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKHZhbHVlKVxyXG4gICAgICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPSBudWxsICYmIHYgIT09ICcnKVxyXG4gICAgICAgICAgICAuc2xpY2UoMCwgMyk7XHJcblxyXG4gICAgICAgIGlmIChlbnRyaWVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuICctJztcclxuXHJcbiAgICAgICAgcmV0dXJuIGVudHJpZXMubWFwKChbLCB2XSkgPT4gU3RyaW5nKHYpKS5qb2luKCcsICcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEdydXAgc3RhdGUnaW5pIG9sdcWfdHVydXIuXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBncm91cCBzdGF0ZS5cclxuICAgICAqL1xyXG4gICAgY3JlYXRlR3JvdXBTdGF0ZShpbml0aWFsOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KTogR3JvdXBGaWVsZFN0YXRlIHtcclxuICAgICAgICAvLyBUUjogSGVyIGFsYW4gacOnaW4gRmllbGRWYWx1ZSBvbHXFn3R1clxyXG4gICAgICAgIC8vIEVOOiBDcmVhdGUgRmllbGRWYWx1ZSBmb3IgZWFjaCBmaWVsZFxyXG4gICAgICAgIGNvbnN0IGZpZWxkczogUmVjb3JkPHN0cmluZywgRmllbGRWYWx1ZTx1bmtub3duPj4gPSB7fTtcclxuICAgICAgICBjb25zdCBpbml0aWFsRmllbGRWYWx1ZXMgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcclxuXHJcbiAgICAgICAgZm9yIChjb25zdCBmaWVsZCBvZiB0aGlzLmdyb3VwRmllbGRzKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGluaXRWYWx1ZSA9IGluaXRpYWxbZmllbGQubmFtZV0gPz8gbnVsbDtcclxuICAgICAgICAgICAgZmllbGRzW2ZpZWxkLm5hbWVdID0gZmllbGQuY3JlYXRlVmFsdWUoaW5pdFZhbHVlKTtcclxuICAgICAgICAgICAgaW5pdGlhbEZpZWxkVmFsdWVzLnNldChmaWVsZC5uYW1lLCBpbml0VmFsdWUpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IENvbXB1dGVkIHZhbHVlc1xyXG4gICAgICAgIC8vIEVOOiBDb21wdXRlZCB2YWx1ZXNcclxuICAgICAgICBjb25zdCB2YWx1ZXMgPSBjb21wdXRlZCgoKSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fTtcclxuICAgICAgICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZpZWxkcykpIHtcclxuICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LnZhbHVlKCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgY29uc3QgdmFsaWQgPSBjb21wdXRlZCgoKSA9PlxyXG4gICAgICAgICAgICBPYmplY3QudmFsdWVzKGZpZWxkcykuZXZlcnkoZnYgPT4gZnYudmFsaWQoKSlcclxuICAgICAgICApO1xyXG5cclxuICAgICAgICBjb25zdCBlcnJvcnMgPSBjb21wdXRlZCgoKSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVsbD4gPSB7fTtcclxuICAgICAgICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZpZWxkcykpIHtcclxuICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LmVycm9yKCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgLy8gVFI6IEFjdGlvbnNcclxuICAgICAgICAvLyBFTjogQWN0aW9uc1xyXG4gICAgICAgIGNvbnN0IHRvdWNoQWxsID0gKCk6IHZvaWQgPT4ge1xyXG4gICAgICAgICAgICBmb3IgKGNvbnN0IGZ2IG9mIE9iamVjdC52YWx1ZXMoZmllbGRzKSkge1xyXG4gICAgICAgICAgICAgICAgZnYudG91Y2hlZC5zZXQodHJ1ZSk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICBjb25zdCByZXNldCA9IChuZXdWYWx1ZXM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPik6IHZvaWQgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCByZXNldFZhbHVlcyA9IG5ld1ZhbHVlcyA/PyBPYmplY3QuZnJvbUVudHJpZXMoaW5pdGlhbEZpZWxkVmFsdWVzKTtcclxuICAgICAgICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGZpZWxkcykpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHJlc2V0VmFsdWVzW25hbWVdID8/IG51bGw7XHJcbiAgICAgICAgICAgICAgICBmdi52YWx1ZS5zZXQodmFsKTtcclxuICAgICAgICAgICAgICAgIGZ2LnRvdWNoZWQuc2V0KGZhbHNlKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH07XHJcblxyXG4gICAgICAgIGNvbnN0IHNldFZhbHVlID0gKG5hbWU6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkID0+IHtcclxuICAgICAgICAgICAgY29uc3QgZnYgPSBmaWVsZHNbbmFtZV07XHJcbiAgICAgICAgICAgIGlmIChmdikge1xyXG4gICAgICAgICAgICAgICAgZnYudmFsdWUuc2V0KHZhbHVlKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH07XHJcblxyXG4gICAgICAgIGNvbnN0IHBhdGNoVmFsdWVzID0gKHZhbHM6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KTogdm9pZCA9PiB7XHJcbiAgICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIHZhbHVlXSBvZiBPYmplY3QuZW50cmllcyh2YWxzKSkge1xyXG4gICAgICAgICAgICAgICAgc2V0VmFsdWUobmFtZSwgdmFsdWUpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfTtcclxuXHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgZmllbGRzLFxyXG4gICAgICAgICAgICB2YWx1ZXMsXHJcbiAgICAgICAgICAgIHZhbGlkLFxyXG4gICAgICAgICAgICBlcnJvcnMsXHJcbiAgICAgICAgICAgIHRvdWNoQWxsLFxyXG4gICAgICAgICAgICByZXNldCxcclxuICAgICAgICAgICAgc2V0VmFsdWUsXHJcbiAgICAgICAgICAgIHBhdGNoVmFsdWVzLFxyXG4gICAgICAgIH07XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmFzZUZpZWxkLmNyZWF0ZVZhbHVlIG92ZXJyaWRlIC0gR3JvdXBGaWVsZFN0YXRlIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IEJhc2VGaWVsZC5jcmVhdGVWYWx1ZSBvdmVycmlkZSAtIHJldHVybnMgR3JvdXBGaWVsZFN0YXRlLlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBjcmVhdGVWYWx1ZShpbml0aWFsPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pOiBGaWVsZFZhbHVlPFJlY29yZDxzdHJpbmcsIHVua25vd24+PiB7XHJcbiAgICAgICAgY29uc3QgZ3JvdXBTdGF0ZSA9IHRoaXMuY3JlYXRlR3JvdXBTdGF0ZShpbml0aWFsKTtcclxuXHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgdmFsdWU6IGdyb3VwU3RhdGUudmFsdWVzIGFzIHVua25vd24gYXMgV3JpdGFibGVTaWduYWw8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+LFxyXG4gICAgICAgICAgICB0b3VjaGVkOiBzaWduYWwoZmFsc2UpLFxyXG4gICAgICAgICAgICBlcnJvcjogY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgZXJycyA9IE9iamVjdC52YWx1ZXMoZ3JvdXBTdGF0ZS5lcnJvcnMoKSkuZmlsdGVyKEJvb2xlYW4pO1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIGVycnMubGVuZ3RoID4gMCA/IGVycnNbMF0gOiBudWxsO1xyXG4gICAgICAgICAgICB9KSxcclxuICAgICAgICAgICAgdmFsaWQ6IGdyb3VwU3RhdGUudmFsaWQsXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBExLHFn2EgYWt0YXLEsW0gacOnaW4gZ3J1cCBkZcSfZXJsZXJpLlxyXG4gICAgICogRU46IEdyb3VwIHZhbHVlcyBmb3IgZXhwb3J0LlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSB0b0V4cG9ydCh2YWx1ZTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcclxuICAgICAgICBpZiAoIXZhbHVlKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9O1xyXG5cclxuICAgICAgICBmb3IgKGNvbnN0IGZpZWxkIG9mIHRoaXMuZ3JvdXBGaWVsZHMpIHtcclxuICAgICAgICAgICAgY29uc3QgZmllbGRWYWx1ZSA9IHZhbHVlW2ZpZWxkLm5hbWVdO1xyXG4gICAgICAgICAgICByZXN1bHRbZmllbGQubmFtZV0gPSBmaWVsZC50b0V4cG9ydChmaWVsZFZhbHVlKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogxLDDp2UgYWt0YXLEsW0gacOnaW4gZ3J1cCBkZcSfZXJsZXJpLlxyXG4gICAgICogRU46IEdyb3VwIHZhbHVlcyBmb3IgaW1wb3J0LlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICBjb25zdCBpbnB1dCA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcclxuICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge307XHJcblxyXG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5ncm91cEZpZWxkcykge1xyXG4gICAgICAgICAgICBjb25zdCByYXdWYWx1ZSA9IGlucHV0W2ZpZWxkLm5hbWVdO1xyXG4gICAgICAgICAgICByZXN1bHRbZmllbGQubmFtZV0gPSBmaWVsZC5mcm9tSW1wb3J0KHJhd1ZhbHVlKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHcnVwIGnDp2luZGVraSBhbGFubGFyxLEgZMO2bmTDvHLDvHIuXHJcbiAgICAgKiBFTjogUmV0dXJucyBmaWVsZHMgd2l0aGluIHRoZSBncm91cC5cclxuICAgICAqL1xyXG4gICAgZ2V0RmllbGRzKCk6IElGaWVsZDx1bmtub3duPltdIHtcclxuICAgICAgICByZXR1cm4gdGhpcy5ncm91cEZpZWxkcztcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsHNtZSBnw7ZyZSBhbGFuIGJ1bHVyLlxyXG4gICAgICogRU46IEZpbmRzIGZpZWxkIGJ5IG5hbWUuXHJcbiAgICAgKi9cclxuICAgIGdldEZpZWxkKG5hbWU6IHN0cmluZyk6IElGaWVsZDx1bmtub3duPiB8IHVuZGVmaW5lZCB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuZ3JvdXBGaWVsZHMuZmluZChmID0+IGYubmFtZSA9PT0gbmFtZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQWxhbiBpc2ltbGVyaW5pIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgZmllbGQgbmFtZXMuXHJcbiAgICAgKi9cclxuICAgIGdldEZpZWxkTmFtZXMoKTogc3RyaW5nW10ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmdyb3VwRmllbGRzLm1hcChmID0+IGYubmFtZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTGF5b3V0IGF5YXLEsW7EsSBkw7ZuZMO8csO8ci5cclxuICAgICAqIEVOOiBSZXR1cm5zIGxheW91dCBzZXR0aW5nLlxyXG4gICAgICovXHJcbiAgICBnZXQgbGF5b3V0KCk6ICd2ZXJ0aWNhbCcgfCAnaG9yaXpvbnRhbCcgfCAnZ3JpZCcge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5sYXlvdXQgPz8gJ3ZlcnRpY2FsJztcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHcmlkIHPDvHR1biBzYXnEsXPEsW7EsSBkw7ZuZMO8csO8ci5cclxuICAgICAqIEVOOiBSZXR1cm5zIGdyaWQgY29sdW1uIGNvdW50LlxyXG4gICAgICovXHJcbiAgICBnZXQgY29sdW1ucygpOiBudW1iZXIge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5jb2x1bW5zID8/IDI7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR3J1cCBkYXJhbHTEsWxhYmlsaXIgbWk/XHJcbiAgICAgKiBFTjogSXMgZ3JvdXAgY29sbGFwc2libGU/XHJcbiAgICAgKi9cclxuICAgIGdldCBjb2xsYXBzaWJsZSgpOiBib29sZWFuIHtcclxuICAgICAgICByZXR1cm4gdGhpcy5jb25maWcuY29sbGFwc2libGUgPz8gZmFsc2U7XHJcbiAgICB9XHJcbn1cclxuIl19