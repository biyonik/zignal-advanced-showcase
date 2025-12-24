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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibXVsdGlzZWxlY3QuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9tdWx0aXNlbGVjdC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQWdFekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBcURHO0FBQ0gsTUFBTSxPQUFPLGdCQUE2QixTQUFRLFNBQWM7SUFpQi9CO0lBaEJwQixJQUFJLEdBQUcsYUFBYSxDQUFDO0lBQzlCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLE1BQWlDO1FBRTFELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBMkI7SUFHOUQsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNILE1BQU07UUFDRixNQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU87YUFDbEMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUM7YUFDOUIsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFFN0IsK0NBQStDO1FBQy9DLHVDQUF1QztRQUN2QyxJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsS0FBSyxDQUNkLENBQUMsQ0FBQyxNQUFNLENBQ0osQ0FBQyxHQUFHLEVBQUUsRUFBRSxDQUFDLFdBQVcsQ0FBQyxRQUFRLENBQUMsR0FBUSxDQUFDLEVBQ3ZDLEVBQUUsT0FBTyxFQUFFLENBQUMsQ0FBQyxnQkFBZ0IsQ0FBQyxFQUFFLENBQ25DLENBQ0osQ0FBQztRQUVGLDJCQUEyQjtRQUMzQiw4QkFBOEI7UUFDOUIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLGFBQWEsS0FBSyxTQUFTLEVBQUUsQ0FBQztZQUMxQyxJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FDWCxJQUFJLENBQUMsTUFBTSxDQUFDLGFBQWEsRUFDekIsQ0FBQyxDQUFDLGlCQUFpQixFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsYUFBYSxFQUFFLENBQUMsQ0FDM0QsQ0FBQztRQUNOLENBQUM7UUFFRCw0QkFBNEI7UUFDNUIsOEJBQThCO1FBQzlCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxhQUFhLEtBQUssU0FBUyxFQUFFLENBQUM7WUFDMUMsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQ1gsSUFBSSxDQUFDLE1BQU0sQ0FBQyxhQUFhLEVBQ3pCLENBQUMsQ0FBQyxpQkFBaUIsRUFBRSxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLGFBQWEsRUFBRSxDQUFDLENBQzNELENBQUM7UUFDTixDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUMsYUFBYSxDQUFDLElBQUksQ0FBbUIsQ0FBQztJQUN0RCxDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ00sT0FBTyxDQUFDLEtBQWlCO1FBQzlCLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxLQUFLLENBQUMsTUFBTSxLQUFLLENBQUM7WUFBRSxPQUFPLEdBQUcsQ0FBQztRQUVwRCxNQUFNLE1BQU0sR0FBRyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLEVBQUU7WUFDM0IsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDO1lBQ2xFLE9BQU8sTUFBTSxFQUFFLEtBQUssSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDdEMsQ0FBQyxDQUFDLENBQUM7UUFFSCxPQUFPLE1BQU0sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDN0IsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUk7WUFBRSxPQUFPLElBQUksQ0FBQztRQUU3QixxQkFBcUI7UUFDckIsdUJBQXVCO1FBQ3ZCLElBQUksS0FBSyxDQUFDLE9BQU8sQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDO1lBQ3JCLE1BQU0sV0FBVyxHQUFRLEVBQUUsQ0FBQztZQUM1QixLQUFLLE1BQU0sSUFBSSxJQUFJLEdBQUcsRUFBRSxDQUFDO2dCQUNyQixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxJQUFJLENBQ25DLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxLQUFLLElBQUksSUFBSSxHQUFHLENBQUMsS0FBSyxLQUFLLElBQUksQ0FDcEQsQ0FBQztnQkFDRixJQUFJLE1BQU0sRUFBRSxDQUFDO29CQUNULFdBQVcsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO2dCQUNuQyxDQUFDO1lBQ0wsQ0FBQztZQUNELE9BQU8sV0FBVyxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsQ0FBQyxDQUFDLFdBQVcsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1FBQ3ZELENBQUM7UUFFRCwrQkFBK0I7UUFDL0IsNkJBQTZCO1FBQzdCLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDMUIsTUFBTSxLQUFLLEdBQUcsR0FBRyxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxDQUFDO1lBQ2xELE9BQU8sSUFBSSxDQUFDLFVBQVUsQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNsQyxDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDaEIsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLGFBQWEsQ0FBQyxLQUFpQjtRQUNwQyxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxDQUFDLE1BQU0sS0FBSyxDQUFDO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFFckQsSUFBSSxLQUFLLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRSxDQUFDO1lBQ3JCLE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssS0FBSyxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsQ0FBQztZQUN6RSxPQUFPLE1BQU0sRUFBRSxLQUFLLElBQUksTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsQ0FBQyxDQUFDO1FBQzdDLENBQUM7UUFFRCxPQUFPLEdBQUcsS0FBSyxDQUFDLE1BQU0sU0FBUyxDQUFDO0lBQ3BDLENBQUM7SUFFRCw4RUFBOEU7SUFDOUUsd0JBQXdCO0lBQ3hCLHFCQUFxQjtJQUNyQiw4RUFBOEU7SUFFOUU7Ozs7T0FJRztJQUNILFVBQVU7UUFDTixPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDO0lBQy9CLENBQUM7SUFFRDs7OztPQUlHO0lBQ0gsZ0JBQWdCO1FBQ1osT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsQ0FBQyxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQzlELENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSCxVQUFVLENBQUMsY0FBbUIsRUFBRSxLQUFRO1FBQ3BDLE9BQU8sY0FBYyxDQUFDLFFBQVEsQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMxQyxDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILFlBQVksQ0FBQyxhQUFxQjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsYUFBYSxLQUFLLFNBQVM7WUFBRSxPQUFPLEtBQUssQ0FBQztRQUMxRCxPQUFPLGFBQWEsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLGFBQWEsQ0FBQztJQUN0RCxDQUFDO0lBRUQ7Ozs7T0FJRztJQUNILFlBQVk7UUFDUixPQUFPLElBQUksQ0FBQyxnQkFBZ0IsRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBQzNELENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCB0IH0gZnJvbSAnLi4vY29yZSc7XG5pbXBvcnQgeyBTZWxlY3RPcHRpb24gfSBmcm9tICcuL3NlbGVjdC5maWVsZCc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IMOHb2tsdSBzZcOnaW0gacOnaW4gTXVsdGlzZWxlY3RGaWVsZCBzxLFuxLFmxLEuXG4gKiBCaXJkZW4gZmF6bGEgc2XDp2VuZcSfaW4gc2XDp2lsZWJpbGVjZcSfaSBkcm9wZG93bi9jaGlwIGJpbGXFn2VuaSBpw6dpbi5cbiAqXG4gKiBFTjogTXVsdGlzZWxlY3RGaWVsZCBjbGFzcyBmb3IgbXVsdGlwbGUgc2VsZWN0aW9uLlxuICogRm9yIGRyb3Bkb3duL2NoaXAgY29tcG9uZW50IHdoZXJlIG11bHRpcGxlIG9wdGlvbnMgY2FuIGJlIHNlbGVjdGVkLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBNdWx0aXNlbGVjdEZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXG4gKlxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgTXVsdGlzZWxlY3RGaWVsZC5cbiAqXG4gKiBAdGVtcGxhdGUgVCAtIFRSOiBTZcOnZW5layBkZcSfZXJsZXJpbmluIHRpcGlcbiAqICAgICAgICAgICAgICAgRU46IFR5cGUgb2Ygb3B0aW9uIHZhbHVlc1xuICovXG5leHBvcnQgaW50ZXJmYWNlIE11bHRpc2VsZWN0RmllbGRDb25maWc8VCA9IHVua25vd24+IGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiBTZcOnaWxlYmlsaXIgc2XDp2VuZWtsZXIgbGlzdGVzaS5cbiAgICAgKiBFTjogTGlzdCBvZiBzZWxlY3RhYmxlIG9wdGlvbnMuXG4gICAgICovXG4gICAgb3B0aW9uczogU2VsZWN0T3B0aW9uPFQ+W107XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWluaW11bSBzZcOnaW0gc2F5xLFzxLEuXG4gICAgICogRU46IE1pbmltdW0gc2VsZWN0aW9uIGNvdW50LlxuICAgICAqL1xuICAgIG1pblNlbGVjdGlvbnM/OiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWFrc2ltdW0gc2XDp2ltIHNhecSxc8SxLlxuICAgICAqIEVOOiBNYXhpbXVtIHNlbGVjdGlvbiBjb3VudC5cbiAgICAgKi9cbiAgICBtYXhTZWxlY3Rpb25zPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEFyYW5hYmlsaXIgbWk/XG4gICAgICogRU46IElzIHNlYXJjaGFibGU/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBzZWFyY2hhYmxlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUw7xtw7xuw7wgc2XDpyBidXRvbnUgZ8O2c3Rlcmlsc2luIG1pP1xuICAgICAqIEVOOiBTaG91bGQgc2VsZWN0IGFsbCBidXR0b24gYmUgc2hvd24/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBzaG93U2VsZWN0QWxsPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBDaGlwIG9sYXJhayBtxLEgZ8O2c3Rlcmlsc2luP1xuICAgICAqIEVOOiBTaG91bGQgYmUgc2hvd24gYXMgY2hpcHM/XG4gICAgICogQGRlZmF1bHQgdHJ1ZVxuICAgICAqL1xuICAgIHNob3dBc0NoaXBzPzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBUUjogw4dva2x1IHNlw6dpbSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXG4gKlxuICogw5Z6ZWxsaWtsZXI6XG4gKiAtIEJpcmRlbiBmYXpsYSBzZcOnZW5layBzZcOnbWVcbiAqIC0gTWluL01heCBzZcOnaW0gc8SxbsSxcsSxXG4gKiAtIEFyYW1hIGRlc3RlxJ9pXG4gKiAtIFTDvG3DvG7DvCBzZcOnIMO2emVsbGnEn2lcbiAqIC0gQ2hpcCB2ZXlhIGxpc3RlIGfDtnLDvG7DvG3DvFxuICpcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIG11bHRpcGxlIHNlbGVjdGlvbi5cbiAqXG4gKiBGZWF0dXJlczpcbiAqIC0gU2VsZWN0IG11bHRpcGxlIG9wdGlvbnNcbiAqIC0gTWluL01heCBzZWxlY3Rpb24gbGltaXRzXG4gKiAtIFNlYXJjaCBzdXBwb3J0XG4gKiAtIFNlbGVjdCBhbGwgZmVhdHVyZVxuICogLSBDaGlwIG9yIGxpc3Qgdmlld1xuICpcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmxlcmluaW4gdGlwaVxuICogICAgICAgICAgICAgICBFTjogVHlwZSBvZiBvcHRpb24gdmFsdWVzXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIEJhc2l0IGt1bGxhbsSxbVxuICogY29uc3QgdGFnc0ZpZWxkID0gbmV3IE11bHRpc2VsZWN0RmllbGQoJ3RhZ3MnLCAnRXRpa2V0bGVyJywge1xuICogICBvcHRpb25zOiBbXG4gKiAgICAgeyB2YWx1ZTogJ2pzJywgbGFiZWw6ICdKYXZhU2NyaXB0JyB9LFxuICogICAgIHsgdmFsdWU6ICd0cycsIGxhYmVsOiAnVHlwZVNjcmlwdCcgfSxcbiAqICAgICB7IHZhbHVlOiAnbmcnLCBsYWJlbDogJ0FuZ3VsYXInIH1cbiAqICAgXVxuICogfSk7XG4gKlxuICogLy8gU8SxbsSxcmzEsSBzZcOnaW1cbiAqIGNvbnN0IHNraWxsc0ZpZWxkID0gbmV3IE11bHRpc2VsZWN0RmllbGQoJ3NraWxscycsICdZZXRlbmVrbGVyJywge1xuICogICBvcHRpb25zOiBbLi4uXSxcbiAqICAgbWluU2VsZWN0aW9uczogMSxcbiAqICAgbWF4U2VsZWN0aW9uczogNSxcbiAqICAgcmVxdWlyZWQ6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIEVudW0gaWxlIGt1bGxhbsSxbVxuICogZW51bSBQZXJtaXNzaW9uIHsgUmVhZCA9ICdyZWFkJywgV3JpdGUgPSAnd3JpdGUnLCBEZWxldGUgPSAnZGVsZXRlJyB9XG4gKlxuICogY29uc3QgcGVybWlzc2lvbnNGaWVsZCA9IG5ldyBNdWx0aXNlbGVjdEZpZWxkPFBlcm1pc3Npb24+KCdwZXJtaXNzaW9ucycsICfEsHppbmxlcicsIHtcbiAqICAgb3B0aW9uczogW1xuICogICAgIHsgdmFsdWU6IFBlcm1pc3Npb24uUmVhZCwgbGFiZWw6ICdPa3VtYScgfSxcbiAqICAgICB7IHZhbHVlOiBQZXJtaXNzaW9uLldyaXRlLCBsYWJlbDogJ1lhem1hJyB9LFxuICogICAgIHsgdmFsdWU6IFBlcm1pc3Npb24uRGVsZXRlLCBsYWJlbDogJ1NpbG1lJyB9XG4gKiAgIF0sXG4gKiAgIHNob3dTZWxlY3RBbGw6IHRydWVcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBNdWx0aXNlbGVjdEZpZWxkPFQgPSBzdHJpbmc+IGV4dGVuZHMgQmFzZUZpZWxkPFRbXT4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAnbXVsdGlzZWxlY3QnO1xuICAgIC8qKlxuICAgICAqIFRSOiBNdWx0aXNlbGVjdEZpZWxkIGNvbnN0cnVjdG9yJ8SxLlxuICAgICAqXG4gICAgICogRU46IE11bHRpc2VsZWN0RmllbGQgY29uc3RydWN0b3IuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxuICAgICAqICAgICAgICAgICAgICAgRU46IFVuaXF1ZSBpZGVudGlmaWVyIG9mIHRoZSBmaWVsZFxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0XG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxuICAgICAqIEBwYXJhbSBjb25maWcgLSBUUjogTXVsdGlzZWxlY3QnZSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBNdWx0aXNlbGVjdC1zcGVjaWZpYyBjb25maWd1cmF0aW9uIG9wdGlvbnNcbiAgICAgKi9cbiAgICBjb25zdHJ1Y3RvcihcbiAgICAgICAgbmFtZTogc3RyaW5nLFxuICAgICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBNdWx0aXNlbGVjdEZpZWxkQ29uZmlnPFQ+XG4gICAgKSB7XG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBNdWx0aXNlbGVjdCB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBTZcOnaW0gc2F5xLFzxLEgdmUgZ2XDp2VybGkgZGXEn2VyIGtvbnRyb2zDvCB5YXBhci5cbiAgICAgKlxuICAgICAqIEVOOiBDcmVhdGVzIFpvZCBzY2hlbWEgZm9yIG11bHRpc2VsZWN0IHZhbGlkYXRpb24uXG4gICAgICogVmFsaWRhdGVzIHNlbGVjdGlvbiBjb3VudCBhbmQgdmFsaWQgdmFsdWVzLlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IFlhcMSxbGFuZMSxcsSxbG3EscWfIFpvZCBhcnJheSDFn2VtYXPEsVxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBhcnJheSBzY2hlbWFcbiAgICAgKi9cbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPFRbXT4ge1xuICAgICAgICBjb25zdCB2YWxpZFZhbHVlcyA9IHRoaXMuY29uZmlnLm9wdGlvbnNcbiAgICAgICAgICAgIC5maWx0ZXIoKG9wdCkgPT4gIW9wdC5kaXNhYmxlZClcbiAgICAgICAgICAgIC5tYXAoKG9wdCkgPT4gb3B0LnZhbHVlKTtcblxuICAgICAgICAvLyBUUjogSGVyIGVsZW1hbsSxbiBnZcOnZXJsaSBvbGR1xJ91bnUga29udHJvbCBldFxuICAgICAgICAvLyBFTjogQ2hlY2sgdGhhdCBlYWNoIGVsZW1lbnQgaXMgdmFsaWRcbiAgICAgICAgbGV0IGJhc2UgPSB6LmFycmF5KFxuICAgICAgICAgICAgei5jdXN0b208VD4oXG4gICAgICAgICAgICAgICAgKHZhbCkgPT4gdmFsaWRWYWx1ZXMuaW5jbHVkZXModmFsIGFzIFQpLFxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogdCgnc2VsZWN0LmludmFsaWQnKSB9XG4gICAgICAgICAgICApXG4gICAgICAgICk7XG5cbiAgICAgICAgLy8gVFI6IE1pbmltdW0gc2XDp2ltIHNhecSxc8SxXG4gICAgICAgIC8vIEVOOiBNaW5pbXVtIHNlbGVjdGlvbiBjb3VudFxuICAgICAgICBpZiAodGhpcy5jb25maWcubWluU2VsZWN0aW9ucyAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5taW4oXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWluU2VsZWN0aW9ucyxcbiAgICAgICAgICAgICAgICB0KCdtdWx0aXNlbGVjdC5taW4nLCB7IG1pbjogdGhpcy5jb25maWcubWluU2VsZWN0aW9ucyB9KVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSBzZcOnaW0gc2F5xLFzxLFcbiAgICAgICAgLy8gRU46IE1heGltdW0gc2VsZWN0aW9uIGNvdW50XG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1heChcbiAgICAgICAgICAgICAgICB0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zLFxuICAgICAgICAgICAgICAgIHQoJ211bHRpc2VsZWN0Lm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXhTZWxlY3Rpb25zIH0pXG4gICAgICAgICAgICApO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKSBhcyB6LlpvZFR5cGU8VFtdPjtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2lsaSBkZcSfZXJsZXJpbiBsYWJlbCdsYXLEsW7EsSB2aXJnw7xsbGUgYXnEsXJhcmFrIGfDtnN0ZXJpci5cbiAgICAgKlxuICAgICAqIEVOOiBEaXNwbGF5cyBsYWJlbHMgb2Ygc2VsZWN0ZWQgdmFsdWVzIHNlcGFyYXRlZCBieSBjb21tYS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBTZcOnaWxpIGRlxJ9lcmxlciBkaXppc2lcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogQXJyYXkgb2Ygc2VsZWN0ZWQgdmFsdWVzXG4gICAgICogQHJldHVybnMgVFI6IFZpcmfDvGxsZSBheXLEsWxtxLHFnyBsYWJlbCdsYXJcbiAgICAgKiAgICAgICAgICBFTjogQ29tbWEtc2VwYXJhdGVkIGxhYmVsc1xuICAgICAqL1xuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IFRbXSB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZS5sZW5ndGggPT09IDApIHJldHVybiAnLSc7XG5cbiAgICAgICAgY29uc3QgbGFiZWxzID0gdmFsdWUubWFwKCh2KSA9PiB7XG4gICAgICAgICAgICBjb25zdCBvcHRpb24gPSB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbmQoKG9wdCkgPT4gb3B0LnZhbHVlID09PSB2KTtcbiAgICAgICAgICAgIHJldHVybiBvcHRpb24/LmxhYmVsID8/IFN0cmluZyh2KTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIGxhYmVscy5qb2luKCcsICcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIFRbXSBkaXppc2luZSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogQ29udmVydHMgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZSB0byBUW10gYXJyYXkuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YVxuICAgICAqIEByZXR1cm5zIFRSOiBEZcSfZXIgZGl6aXNpIHZleWEgbnVsbFxuICAgICAqICAgICAgICAgIEVOOiBWYWx1ZSBhcnJheSBvciBudWxsXG4gICAgICovXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBUW10gfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuICAgICAgICAvLyBUUjogWmF0ZW4gZGl6aSBpc2VcbiAgICAgICAgLy8gRU46IElmIGFscmVhZHkgYXJyYXlcbiAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkocmF3KSkge1xuICAgICAgICAgICAgY29uc3QgdmFsaWRWYWx1ZXM6IFRbXSA9IFtdO1xuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIHJhdykge1xuICAgICAgICAgICAgICAgIGNvbnN0IG9wdGlvbiA9IHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZChcbiAgICAgICAgICAgICAgICAgICAgKG9wdCkgPT4gb3B0LnZhbHVlID09PSBpdGVtIHx8IG9wdC5sYWJlbCA9PT0gaXRlbVxuICAgICAgICAgICAgICAgICk7XG4gICAgICAgICAgICAgICAgaWYgKG9wdGlvbikge1xuICAgICAgICAgICAgICAgICAgICB2YWxpZFZhbHVlcy5wdXNoKG9wdGlvbi52YWx1ZSk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmV0dXJuIHZhbGlkVmFsdWVzLmxlbmd0aCA+IDAgPyB2YWxpZFZhbHVlcyA6IG51bGw7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogVmlyZ8O8bGxlIGF5csSxbG3EscWfIHN0cmluZ1xuICAgICAgICAvLyBFTjogQ29tbWEtc2VwYXJhdGVkIHN0cmluZ1xuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIGNvbnN0IGl0ZW1zID0gcmF3LnNwbGl0KCcsJykubWFwKChzKSA9PiBzLnRyaW0oKSk7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5mcm9tSW1wb3J0KGl0ZW1zKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBGaWx0cmVsZW1lIMO2bml6bGVtZXNpIGnDp2luIGvEsXNhIG1ldGluIG9sdcWfdHVydXIuXG4gICAgICpcbiAgICAgKiBFTjogQ3JlYXRlcyBzaG9ydCB0ZXh0IGZvciBmaWx0ZXIgcHJldmlldy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBTZcOnaWxpIGRlxJ9lcmxlclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBTZWxlY3RlZCB2YWx1ZXNcbiAgICAgKiBAcmV0dXJucyBUUjogS8Sxc2Egw7ZuaXpsZW1lIHZleWEgbnVsbFxuICAgICAqICAgICAgICAgIEVOOiBTaG9ydCBwcmV2aWV3IG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSBmaWx0ZXJQcmV2aWV3KHZhbHVlOiBUW10gfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsIHx8IHZhbHVlLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgaWYgKHZhbHVlLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAgICAgY29uc3Qgb3B0aW9uID0gdGhpcy5jb25maWcub3B0aW9ucy5maW5kKChvcHQpID0+IG9wdC52YWx1ZSA9PT0gdmFsdWVbMF0pO1xuICAgICAgICAgICAgcmV0dXJuIG9wdGlvbj8ubGFiZWwgPz8gU3RyaW5nKHZhbHVlWzBdKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBgJHt2YWx1ZS5sZW5ndGh9IHNlw6dpbGlgO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIFRSOiBZYXJkxLFtY8SxIE1ldG9kbGFyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgICAvKipcbiAgICAgKiBUUjogVMO8bSBzZcOnZW5la2xlcmkgZMO2bmTDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogUmV0dXJucyBhbGwgb3B0aW9ucy5cbiAgICAgKi9cbiAgICBnZXRPcHRpb25zKCk6IFNlbGVjdE9wdGlvbjxUPltdIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnM7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEFrdGlmIChkaXNhYmxlZCBvbG1heWFuKSBzZcOnZW5la2xlcmkgZMO2bmTDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogUmV0dXJucyBhY3RpdmUgKG5vdCBkaXNhYmxlZCkgb3B0aW9ucy5cbiAgICAgKi9cbiAgICBnZXRBY3RpdmVPcHRpb25zKCk6IFNlbGVjdE9wdGlvbjxUPltdIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnMuZmlsdGVyKChvcHQpID0+ICFvcHQuZGlzYWJsZWQpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBCZWxpcmxpIGJpciBkZcSfZXJpbiBzZcOnaWxpIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxuICAgICAqXG4gICAgICogRU46IENoZWNrcyBpZiBhIHNwZWNpZmljIHZhbHVlIGlzIHNlbGVjdGVkLlxuICAgICAqXG4gICAgICogQHBhcmFtIHNlbGVjdGVkVmFsdWVzIC0gVFI6IFNlw6dpbGkgZGXEn2VybGVyXG4gICAgICogICAgICAgICAgICAgICAgICAgICAgICAgRU46IFNlbGVjdGVkIHZhbHVlc1xuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBLb250cm9sIGVkaWxlY2VrIGRlxJ9lclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBWYWx1ZSB0byBjaGVja1xuICAgICAqL1xuICAgIGlzU2VsZWN0ZWQoc2VsZWN0ZWRWYWx1ZXM6IFRbXSwgdmFsdWU6IFQpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHNlbGVjdGVkVmFsdWVzLmluY2x1ZGVzKHZhbHVlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWFrc2ltdW0gc2XDp2ltIHNhecSxc8SxbmEgdWxhxZ/EsWzEsXAgdWxhxZ/EsWxtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxuICAgICAqXG4gICAgICogRU46IENoZWNrcyBpZiBtYXhpbXVtIHNlbGVjdGlvbiBjb3VudCBoYXMgYmVlbiByZWFjaGVkLlxuICAgICAqXG4gICAgICogQHBhcmFtIHNlbGVjdGVkQ291bnQgLSBUUjogTWV2Y3V0IHNlw6dpbSBzYXnEsXPEsVxuICAgICAqICAgICAgICAgICAgICAgICAgICAgICAgRU46IEN1cnJlbnQgc2VsZWN0aW9uIGNvdW50XG4gICAgICovXG4gICAgaXNNYXhSZWFjaGVkKHNlbGVjdGVkQ291bnQ6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4U2VsZWN0aW9ucyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZmFsc2U7XG4gICAgICAgIHJldHVybiBzZWxlY3RlZENvdW50ID49IHRoaXMuY29uZmlnLm1heFNlbGVjdGlvbnM7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFTDvG0gYWt0aWYgc2XDp2VuZWtsZXJpbiBkZcSfZXJsZXJpbmkgZMO2bmTDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogUmV0dXJucyB2YWx1ZXMgb2YgYWxsIGFjdGl2ZSBvcHRpb25zLlxuICAgICAqL1xuICAgIGdldEFsbFZhbHVlcygpOiBUW10ge1xuICAgICAgICByZXR1cm4gdGhpcy5nZXRBY3RpdmVPcHRpb25zKCkubWFwKChvcHQpID0+IG9wdC52YWx1ZSk7XG4gICAgfVxufSJdfQ==