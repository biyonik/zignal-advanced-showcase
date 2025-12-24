import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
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
export class MultiselectField extends BaseField {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXVsdGlzZWxlY3QuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9tdWx0aXNlbGVjdC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQWdFekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBcURHO0FBQ0gsTUFBTSxPQUFPLGdCQUE2QixTQUFRLFNBQWM7SUFpQi9CO0lBaEJwQixJQUFJLEdBQUcsYUFBYSxDQUFDO0lBQzlCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLE1BQWlDO1FBRTFELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBMkI7SUFHOUQsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNILE1BQU07UUFDRixNQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU87YUFDbEMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUM7YUFDOUIsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFFN0IsK0NBQStDO1FBQy9DLHVDQUF1QztRQUN2QyxJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsS0FBSyxDQUNkLENBQUMsQ0FBQyxNQUFNLENBQ0osQ0FBQyxHQUFHLEVBQUUsRUFBRSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUMsR0FBUSxDQUFDLEVBQ3ZDLEVBQUUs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QVksQ0FBQyxhQUFxQjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsYUFBYSxLQUFLLFNBQVM7WUFBRSxPQUFPLEtBQUssQ0FBQztRQUMxRCxPQUFPLGFBQWEsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLGFBQWEsQ0FBQztJQUN0RCxDQUFDO0lBRUQ7Ozs7T0FJRztJQUNILFlBQVk7UUFDUixPQUFPLElBQUksQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNELENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xyXG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xyXG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xyXG5pbXBvcnQgeyBTZWxlY3RPcHRpb24gfSBmcm9tICcuL3NlbGVjdC5maWVsZCc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogw4dva2x1IHNlw6dpbSBpw6dpbiBNdWx0aXNlbGVjdEZpZWxkIHPEsW7EsWbEsS5cclxuICogQmlyZGVuIGZhemxhIHNlw6dlbmXEn2luIHNlw6dpbGViaWxlY2XEn2kgZHJvcGRvd24vY2hpcCBiaWxlxZ9lbmkgacOnaW4uXHJcbiAqXHJcbiAqIEVOOiBNdWx0aXNlbGVjdEZpZWxkIGNsYXNzIGZvciBtdWx0aXBsZSBzZWxlY3Rpb24uXHJcbiAqIEZvciBkcm9wZG93bi9jaGlwIGNvbXBvbmVudCB3aGVyZSBtdWx0aXBsZSBvcHRpb25zIGNhbiBiZSBzZWxlY3RlZC5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBNdWx0aXNlbGVjdEZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXHJcbiAqXHJcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIE11bHRpc2VsZWN0RmllbGQuXHJcbiAqXHJcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmxlcmluaW4gdGlwaVxyXG4gKiAgICAgICAgICAgICAgIEVOOiBUeXBlIG9mIG9wdGlvbiB2YWx1ZXNcclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgTXVsdGlzZWxlY3RGaWVsZENvbmZpZzxUID0gdW5rbm93bj4gZXh0ZW5kcyBGaWVsZENvbmZpZyB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnaWxlYmlsaXIgc2XDp2VuZWtsZXIgbGlzdGVzaS5cclxuICAgICAqIEVOOiBMaXN0IG9mIHNlbGVjdGFibGUgb3B0aW9ucy5cclxuICAgICAqL1xyXG4gICAgb3B0aW9uczogU2VsZWN0T3B0aW9uPFQ+W107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWluaW11bSBzZcOnaW0gc2F5xLFzxLEuXHJcbiAgICAgKiBFTjogTWluaW11bSBzZWxlY3Rpb24gY291bnQuXHJcbiAgICAgKi9cclxuICAgIG1pblNlbGVjdGlvbnM/OiBudW1iZXI7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWFrc2ltdW0gc2XDp2ltIHNhecSxc8SxLlxyXG4gICAgICogRU46IE1heGltdW0gc2VsZWN0aW9uIGNvdW50LlxyXG4gICAgICovXHJcbiAgICBtYXhTZWxlY3Rpb25zPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFyYW5hYmlsaXIgbWk/XHJcbiAgICAgKiBFTjogSXMgc2VhcmNoYWJsZT9cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIHNlYXJjaGFibGU/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG3DvG7DvCBzZcOnIGJ1dG9udSBnw7ZzdGVyaWxzaW4gbWk/XHJcbiAgICAgKiBFTjogU2hvdWxkIHNlbGVjdCBhbGwgYnV0dG9uIGJlIHNob3duP1xyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgc2hvd1NlbGVjdEFsbD86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQ2hpcCBvbGFyYWsgbcSxIGfDtnN0ZXJpbHNpbj9cclxuICAgICAqIEVOOiBTaG91bGQgYmUgc2hvd24gYXMgY2hpcHM/XHJcbiAgICAgKiBAZGVmYXVsdCB0cnVlXHJcbiAgICAgKi9cclxuICAgIHNob3dBc0NoaXBzPzogYm9vbGVhbjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiDDh29rbHUgc2XDp2ltIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cclxuICpcclxuICogw5Z6ZWxsaWtsZXI6XHJcbiAqIC0gQmlyZGVuIGZhemxhIHNlw6dlbmVrIHNlw6dtZVxyXG4gKiAtIE1pbi9NYXggc2XDp2ltIHPEsW7EsXLEsVxyXG4gKiAtIEFyYW1hIGRlc3RlxJ9pXHJcbiAqIC0gVMO8bcO8bsO8IHNlw6cgw7Z6ZWxsacSfaVxyXG4gKiAtIENoaXAgdmV5YSBsaXN0ZSBnw7Zyw7xuw7xtw7xcclxuICpcclxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgbXVsdGlwbGUgc2VsZWN0aW9uLlxyXG4gKlxyXG4gKiBGZWF0dXJlczpcclxuICogLSBTZWxlY3QgbXVsdGlwbGUgb3B0aW9uc1xyXG4gKiAtIE1pbi9NYXggc2VsZWN0aW9uIGxpbWl0c1xyXG4gKiAtIFNlYXJjaCBzdXBwb3J0XHJcbiAqIC0gU2VsZWN0IGFsbCBmZWF0dXJlXHJcbiAqIC0gQ2hpcCBvciBsaXN0IHZpZXdcclxuICpcclxuICogQHRlbXBsYXRlIFQgLSBUUjogU2XDp2VuZWsgZGXEn2VybGVyaW5pbiB0aXBpXHJcbiAqICAgICAgICAgICAgICAgRU46IFR5cGUgb2Ygb3B0aW9uIHZhbHVlc1xyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIEJhc2l0IGt1bGxhbsSxbVxyXG4gKiBjb25zdCB0YWdzRmllbGQgPSBuZXcgTXVsdGlzZWxlY3RGaWVsZCgndGFncycsICdFdGlrZXRsZXInLCB7XHJcbiAqICAgb3B0aW9uczogW1xyXG4gKiAgICAgeyB2YWx1ZTogJ2pzJywgbGFiZWw6ICdKYXZhU2NyaXB0JyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogJ3RzJywgbGFiZWw6ICdUeXBlU2NyaXB0JyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogJ25nJywgbGFiZWw6ICdBbmd1bGFyJyB9XHJcbiAqICAgXVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gU8SxbsSxcmzEsSBzZcOnaW1cclxuICogY29uc3Qgc2tpbGxzRmllbGQgPSBuZXcgTXVsdGlzZWxlY3RGaWVsZCgnc2tpbGxzJywgJ1lldGVuZWtsZXInLCB7XHJcbiAqICAgb3B0aW9uczogWy4uLl0sXHJcbiAqICAgbWluU2VsZWN0aW9uczogMSxcclxuICogICBtYXhTZWxlY3Rpb25zOiA1LFxyXG4gKiAgIHJlcXVpcmVkOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBFbnVtIGlsZSBrdWxsYW7EsW1cclxuICogZW51bSBQZXJtaXNzaW9uIHsgUmVhZCA9ICdyZWFkJywgV3JpdGUgPSAnd3JpdGUnLCBEZWxldGUgPSAnZGVsZXRlJyB9XHJcbiAqXHJcbiAqIGNvbnN0IHBlcm1pc3Npb25zRmllbGQgPSBuZXcgTXVsdGlzZWxlY3RGaWVsZDxQZXJtaXNzaW9uPigncGVybWlzc2lvbnMnLCAnxLB6aW5sZXInLCB7XHJcbiAqICAgb3B0aW9uczogW1xyXG4gKiAgICAgeyB2YWx1ZTogUGVybWlzc2lvbi5SZWFkLCBsYWJlbDogJ09rdW1hJyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogUGVybWlzc2lvbi5Xcml0ZSwgbGFiZWw6ICdZYXptYScgfSxcclxuICogICAgIHsgdmFsdWU6IFBlcm1pc3Npb24uRGVsZXRlLCBsYWJlbDogJ1NpbG1lJyB9XHJcbiAqICAgXSxcclxuICogICBzaG93U2VsZWN0QWxsOiB0cnVlXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBNdWx0aXNlbGVjdEZpZWxkPFQgPSBzdHJpbmc+IGV4dGVuZHMgQmFzZUZpZWxkPFRbXT4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdtdWx0aXNlbGVjdCc7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNdWx0aXNlbGVjdEZpZWxkIGNvbnN0cnVjdG9yJ8SxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBNdWx0aXNlbGVjdEZpZWxkIGNvbnN0cnVjdG9yLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW7EsW4gYmVuemVyc2l6IHRhbsSxbWxhecSxY8Sxc8SxXHJcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBVbmlxdWUgaWRlbnRpZmllciBvZiB0aGUgZmllbGRcclxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0XHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogTGFiZWwgdG8gZGlzcGxheSB0byB1c2VyXHJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IE11bHRpc2VsZWN0J2Ugw7Z6Z8O8IHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaVxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBNdWx0aXNlbGVjdC1zcGVjaWZpYyBjb25maWd1cmF0aW9uIG9wdGlvbnNcclxuICAgICAqL1xyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogTXVsdGlzZWxlY3RGaWVsZENvbmZpZzxUPlxyXG4gICAgKSB7XHJcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTXVsdGlzZWxlY3QgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBTZcOnaW0gc2F5xLFzxLEgdmUgZ2XDp2VybGkgZGXEn2VyIGtvbnRyb2zDvCB5YXBhci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBtdWx0aXNlbGVjdCB2YWxpZGF0aW9uLlxyXG4gICAgICogVmFsaWRhdGVzIHNlbGVjdGlvbiBjb3VudCBhbmQgdmFsaWQgdmFsdWVzLlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgYXJyYXkgxZ9lbWFzxLFcclxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBhcnJheSBzY2hlbWFcclxuICAgICAqL1xyXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxUW10+IHtcclxuICAgICAgICBjb25zdCB2YWxpZFZhbHVlcyA9IHRoaXMuY29uZmlnLm9wdGlvbnNcclxuICAgICAgICAgICAgLmZpbHRlcigob3B0KSA9PiAhb3B0LmRpc2FibGVkKVxyXG4gICAgICAgICAgICAubWFwKChvcHQpID0+IG9wdC52YWx1ZSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBIZXIgZWxlbWFuxLFuIGdlw6dlcmxpIG9sZHXEn3VudSBrb250cm9sIGV0XHJcbiAgICAgICAgLy8gRU46IENoZWNrIHRoYXQgZWFjaCBlbGVtZW50IGlzIHZhbGlkXHJcbiAgICAgICAgbGV0IGJhc2UgPSB6LmFycmF5KFxyXG4gICAgICAgICAgICB6LmN1c3RvbTxUPihcclxuICAgICAgICAgICAgICAgICh2YWwpID0+IHZhbGlkVmFsdWVzLmluY2x1ZGVzKHZhbCBhcyBUKSxcclxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogdCgnc2VsZWN0LmludmFsaWQnKSB9XHJcbiAgICAgICAgICAgIClcclxuICAgICAgICApO1xyXG5cclxuICAgICAgICAvLyBUUjogTWluaW11bSBzZcOnaW0gc2F5xLFzxLFcclxuICAgICAgICAvLyBFTjogTWluaW11bSBzZWxlY3Rpb24gY291bnRcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWluU2VsZWN0aW9ucyAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1pbihcclxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLm1pblNlbGVjdGlvbnMsXHJcbiAgICAgICAgICAgICAgICB0KCdtdWx0aXNlbGVjdC5taW4nLCB7IG1pbjogdGhpcy5jb25maWcubWluU2VsZWN0aW9ucyB9KVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IE1ha3NpbXVtIHNlw6dpbSBzYXnEsXPEsVxyXG4gICAgICAgIC8vIEVOOiBNYXhpbXVtIHNlbGVjdGlvbiBjb3VudFxyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zICE9PSB1bmRlZmluZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KFxyXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWF4U2VsZWN0aW9ucyxcclxuICAgICAgICAgICAgICAgIHQoJ211bHRpc2VsZWN0Lm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zIH0pXHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpIGFzIHouWm9kVHlwZTxUW10+O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNlw6dpbGkgZGXEn2VybGVyaW4gbGFiZWwnbGFyxLFuxLEgdmlyZ8O8bGxlIGF5xLFyYXJhayBnw7ZzdGVyaXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IERpc3BsYXlzIGxhYmVscyBvZiBzZWxlY3RlZCB2YWx1ZXMgc2VwYXJhdGVkIGJ5IGNvbW1hLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBTZcOnaWxpIGRlxJ9lcmxlciBkaXppc2lcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBBcnJheSBvZiBzZWxlY3RlZCB2YWx1ZXNcclxuICAgICAqIEByZXR1cm5zIFRSOiBWaXJnw7xsbGUgYXlyxLFsbcSxxZ8gbGFiZWwnbGFyXHJcbiAgICAgKiAgICAgICAgICBFTjogQ29tbWEtc2VwYXJhdGVkIGxhYmVsc1xyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBUW10gfCBudWxsKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZS5sZW5ndGggPT09IDApIHJldHVybiAnLSc7XHJcblxyXG4gICAgICAgIGNvbnN0IGxhYmVscyA9IHZhbHVlLm1hcCgodikgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBvcHRpb24gPSB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbmQoKG9wdCkgPT4gb3B0LnZhbHVlID09PSB2KTtcclxuICAgICAgICAgICAgcmV0dXJuIG9wdGlvbj8ubGFiZWwgPz8gU3RyaW5nKHYpO1xyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICByZXR1cm4gbGFiZWxzLmpvaW4oJywgJyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBUW10gZGl6aXNpbmUgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHRvIFRbXSBhcnJheS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhXHJcbiAgICAgKiBAcmV0dXJucyBUUjogRGXEn2VyIGRpemlzaSB2ZXlhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBWYWx1ZSBhcnJheSBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogVFtdIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgLy8gVFI6IFphdGVuIGRpemkgaXNlXHJcbiAgICAgICAgLy8gRU46IElmIGFscmVhZHkgYXJyYXlcclxuICAgICAgICBpZiAoQXJyYXkuaXNBcnJheShyYXcpKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHZhbGlkVmFsdWVzOiBUW10gPSBbXTtcclxuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIHJhdykge1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgb3B0aW9uID0gdGhpcy5jb25maWcub3B0aW9ucy5maW5kKFxyXG4gICAgICAgICAgICAgICAgICAgIChvcHQpID0+IG9wdC52YWx1ZSA9PT0gaXRlbSB8fCBvcHQubGFiZWwgPT09IGl0ZW1cclxuICAgICAgICAgICAgICAgICk7XHJcbiAgICAgICAgICAgICAgICBpZiAob3B0aW9uKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgdmFsaWRWYWx1ZXMucHVzaChvcHRpb24udmFsdWUpO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIHJldHVybiB2YWxpZFZhbHVlcy5sZW5ndGggPiAwID8gdmFsaWRWYWx1ZXMgOiBudWxsO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IFZpcmfDvGxsZSBheXLEsWxtxLHFnyBzdHJpbmdcclxuICAgICAgICAvLyBFTjogQ29tbWEtc2VwYXJhdGVkIHN0cmluZ1xyXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xyXG4gICAgICAgICAgICBjb25zdCBpdGVtcyA9IHJhdy5zcGxpdCgnLCcpLm1hcCgocykgPT4gcy50cmltKCkpO1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5mcm9tSW1wb3J0KGl0ZW1zKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZpbHRyZWxlbWUgw7ZuaXpsZW1lc2kgacOnaW4ga8Sxc2EgbWV0aW4gb2x1xZ90dXJ1ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBzaG9ydCB0ZXh0IGZvciBmaWx0ZXIgcHJldmlldy5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogU2XDp2lsaSBkZcSfZXJsZXJcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBTZWxlY3RlZCB2YWx1ZXNcclxuICAgICAqIEByZXR1cm5zIFRSOiBLxLFzYSDDtm5pemxlbWUgdmV5YSBudWxsXHJcbiAgICAgKiAgICAgICAgICBFTjogU2hvcnQgcHJldmlldyBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIGZpbHRlclByZXZpZXcodmFsdWU6IFRbXSB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcclxuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZS5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICBpZiAodmFsdWUubGVuZ3RoID09PSAxKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IG9wdGlvbiA9IHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZCgob3B0KSA9PiBvcHQudmFsdWUgPT09IHZhbHVlWzBdKTtcclxuICAgICAgICAgICAgcmV0dXJuIG9wdGlvbj8ubGFiZWwgPz8gU3RyaW5nKHZhbHVlWzBdKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBgJHt2YWx1ZS5sZW5ndGh9IHNlw6dpbGlgO1xyXG4gICAgfVxyXG5cclxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4gICAgLy8gVFI6IFlhcmTEsW1jxLEgTWV0b2RsYXJcclxuICAgIC8vIEVOOiBIZWxwZXIgTWV0aG9kc1xyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVMO8bSBzZcOnZW5la2xlcmkgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgYWxsIG9wdGlvbnMuXHJcbiAgICAgKi9cclxuICAgIGdldE9wdGlvbnMoKTogU2VsZWN0T3B0aW9uPFQ+W10ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5vcHRpb25zO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFrdGlmIChkaXNhYmxlZCBvbG1heWFuKSBzZcOnZW5la2xlcmkgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgYWN0aXZlIChub3QgZGlzYWJsZWQpIG9wdGlvbnMuXHJcbiAgICAgKi9cclxuICAgIGdldEFjdGl2ZU9wdGlvbnMoKTogU2VsZWN0T3B0aW9uPFQ+W10ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbHRlcigob3B0KSA9PiAhb3B0LmRpc2FibGVkKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCZWxpcmxpIGJpciBkZcSfZXJpbiBzZcOnaWxpIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDaGVja3MgaWYgYSBzcGVjaWZpYyB2YWx1ZSBpcyBzZWxlY3RlZC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gc2VsZWN0ZWRWYWx1ZXMgLSBUUjogU2XDp2lsaSBkZcSfZXJsZXJcclxuICAgICAqICAgICAgICAgICAgICAgICAgICAgICAgIEVOOiBTZWxlY3RlZCB2YWx1ZXNcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBLb250cm9sIGVkaWxlY2VrIGRlxJ9lclxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGNoZWNrXHJcbiAgICAgKi9cclxuICAgIGlzU2VsZWN0ZWQoc2VsZWN0ZWRWYWx1ZXM6IFRbXSwgdmFsdWU6IFQpOiBib29sZWFuIHtcclxuICAgICAgICByZXR1cm4gc2VsZWN0ZWRWYWx1ZXMuaW5jbHVkZXModmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1ha3NpbXVtIHNlw6dpbSBzYXnEsXPEsW5hIHVsYcWfxLFsxLFwIHVsYcWfxLFsbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ2hlY2tzIGlmIG1heGltdW0gc2VsZWN0aW9uIGNvdW50IGhhcyBiZWVuIHJlYWNoZWQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHNlbGVjdGVkQ291bnQgLSBUUjogTWV2Y3V0IHNlw6dpbSBzYXnEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICAgICAgICAgICBFTjogQ3VycmVudCBzZWxlY3Rpb24gY291bnRcclxuICAgICAqL1xyXG4gICAgaXNNYXhSZWFjaGVkKHNlbGVjdGVkQ291bnQ6IG51bWJlcik6IGJvb2xlYW4ge1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zID09PSB1bmRlZmluZWQpIHJldHVybiBmYWxzZTtcclxuICAgICAgICByZXR1cm4gc2VsZWN0ZWRDb3VudCA+PSB0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG0gYWt0aWYgc2XDp2VuZWtsZXJpbiBkZcSfZXJsZXJpbmkgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgdmFsdWVzIG9mIGFsbCBhY3RpdmUgb3B0aW9ucy5cclxuICAgICAqL1xyXG4gICAgZ2V0QWxsVmFsdWVzKCk6IFRbXSB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuZ2V0QWN0aXZlT3B0aW9ucygpLm1hcCgob3B0KSA9PiBvcHQudmFsdWUpO1xyXG4gICAgfVxyXG59Il19