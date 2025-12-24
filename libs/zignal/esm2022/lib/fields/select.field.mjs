import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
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
export class SelectField extends BaseField {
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VsZWN0LmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvc2VsZWN0LmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBdUZ6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW9ERztBQUNILE1BQU0sT0FBTyxXQUF3QixTQUFRLFNBQVk7SUFpQnhCO0lBaEJwQixJQUFJLEdBQUcsUUFBUSxDQUFDO0lBQ3pCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLE1BQTRCO1FBRXJELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBc0I7SUFHekQsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNILE1BQU07UUFDRixNQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU87YUFDbEMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUM7YUFDOUIsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFFN0IsMERBQTBEO1FBQzFELGtEQUFrRDtRQUNsRCxNQUFNLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxDQUNqQixDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQyxHQUFRLENBQUMsRUFDdkM7WUFDSSxPQUFPLEVBQUUsQ0FBQyxDQUFDLGdCQUFnQixDQUFDO1NBQy9CLENBQ0osQ0FBQztRQUVGLE9BQU8sSUFBSSxDQUFDLGFBQWEsQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNwQyxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxPQUFPLENBQUMsS0FBZTtRQUM1QixJQUFJLEtBQUssSUFBSSxJQUFJO1lBQUUsT0FBTyxHQUFHLENBQUM7UUFFOUIsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxLQUFLLEtBQUssQ0FBQyxDQUFDO1FBQ3RFLE9BQU8sTUFBTSxFQUFFLEtBQUssSUFBSSxNQUFNLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDMUMsQ0FBQztJQUVEOzs7Ozs7Ozs7OztPQVdHO0lBQ00sVUFBVSxDQUFDLEdBQVk7UUFDNUIsSUFBSSxHQUFHLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBRTdCLDZCQUE2QjtRQUM3Qix5QkFBeUI7UUFDekIsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxLQUFLLEdBQUcsQ0FBQyxDQUFDO1FBQ3JFLElBQUksT0FBTztZQUFFLE9BQU8sT0FBTyxDQUFDLEtBQUssQ0FBQztRQUVsQyx1Q0FBdUM7UUFDdkMsb0NBQW9DO1FBQ3BDLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDMUIsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUNwQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxXQUFXLEVBQUUsS0FBSyxHQUFHLENBQUMsV0FBVyxFQUFFLENBQ3pELENBQUM7WUFDRixJQUFJLE9BQU87Z0JBQUUsT0FBTyxPQUFPLENBQUMsS0FBSyxDQUFDO1FBQ3RDLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ00sYUFBYSxDQUFDLEtBQWU7UUFDbEMsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQy9CLE9BQU8sSUFBSSxDQUFDLE9BQU8sQ0FBQyxLQUFLLENBQUMsQ0FBQztJQUMvQixDQUFDO0lBRUQsNEVBQTRFO0lBQzVFLHdCQUF3QjtJQUN4QixxQkFBcUI7SUFDckIsNEVBQTRFO0lBRTVFOzs7Ozs7O09BT0c7SUFDSCxVQUFVO1FBQ04sT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sQ0FBQztJQUMvQixDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILGdCQUFnQjtRQUNaLE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUM5RCxDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ0gsZ0JBQWdCLENBQUMsS0FBUTtRQUNyQixPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxDQUFDLElBQUksQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxDQUFDLEtBQUssS0FBSyxLQUFLLENBQUMsQ0FBQztJQUNsRSxDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILGlCQUFpQjtRQUNiLE1BQU0sT0FBTyxHQUFHLElBQUksR0FBRyxFQUF5QyxDQUFDO1FBRWpFLEtBQUssTUFBTSxNQUFNLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUN2QyxNQUFNLEtBQUssR0FBRyxNQUFNLENBQUMsS0FBSyxDQUFDO1lBQzNCLElBQUksQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBQyxFQUFFLENBQUM7Z0JBQ3RCLE9BQU8sQ0FBQyxHQUFHLENBQUMsS0FBSyxFQUFFLEVBQUUsQ0FBQyxDQUFDO1lBQzNCLENBQUM7WUFDRCxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBRSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUNyQyxDQUFDO1FBRUQsT0FBTyxPQUFPLENBQUM7SUFDbkIsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCB0IH0gZnJvbSAnLi4vY29yZSc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogRHJvcGRvd24vc2VsZWN0IGJpbGXFn2VuaSBpw6dpbiBTZWxlY3RGaWVsZCBzxLFuxLFmxLEuXHJcbiAqIMOWbmNlZGVuIHRhbsSxbWzEsSBzZcOnZW5la2xlciBhcmFzxLFuZGFuIHRlayBzZcOnaW0geWFwxLFsbWFzxLFuxLEgc2HEn2xhci5cclxuICpcclxuICogRU46IFNlbGVjdEZpZWxkIGNsYXNzIGZvciBkcm9wZG93bi9zZWxlY3QgY29tcG9uZW50LlxyXG4gKiBBbGxvd3Mgc2luZ2xlIHNlbGVjdGlvbiBmcm9tIHByZWRlZmluZWQgb3B0aW9ucy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBTZWxlY3QgYWxhbsSxIGnDp2luIHNlw6dlbmVrIHlhcMSxc8SxLlxyXG4gKiBIZXIgc2XDp2VuZWsgYmlyIHZhbHVlIChkZcSfZXIpIHZlIGxhYmVsIChldGlrZXQpIGnDp2VyaXIuXHJcbiAqXHJcbiAqIEVOOiBPcHRpb24gc3RydWN0dXJlIGZvciBzZWxlY3QgZmllbGQuXHJcbiAqIEVhY2ggb3B0aW9uIGNvbnRhaW5zIGEgdmFsdWUgYW5kIGxhYmVsLlxyXG4gKlxyXG4gKiBAdGVtcGxhdGUgVCAtIFRSOiBTZcOnZW5layBkZcSfZXJpbmluIHRpcGlcclxuICogICAgICAgICAgICAgICBFTjogVHlwZSBvZiBvcHRpb24gdmFsdWVcclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgU2VsZWN0T3B0aW9uPFQgPSB1bmtub3duPiB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnZW5lxJ9pbiBkZcSfZXJpLiBGb3JtIHN1Ym1pdCd0ZSBidSBkZcSfZXIgZ8O2bmRlcmlsaXIuXHJcbiAgICAgKiBFTjogVmFsdWUgb2YgdGhlIG9wdGlvbi4gVGhpcyB2YWx1ZSBpcyBzZW50IG9uIGZvcm0gc3VibWl0LlxyXG4gICAgICovXHJcbiAgICB2YWx1ZTogVDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0LlxyXG4gICAgICogRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlci5cclxuICAgICAqL1xyXG4gICAgbGFiZWw6IHN0cmluZztcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnZW5layBkZXZyZSBkxLHFn8SxIG3EsT9cclxuICAgICAqIEVOOiBJcyBvcHRpb24gZGlzYWJsZWQ/XHJcbiAgICAgKi9cclxuICAgIGRpc2FibGVkPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnZW5layBncnVidSAob3B0Z3JvdXAgacOnaW4pLlxyXG4gICAgICogRU46IE9wdGlvbiBncm91cCAoZm9yIG9wdGdyb3VwKS5cclxuICAgICAqL1xyXG4gICAgZ3JvdXA/OiBzdHJpbmc7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogU2VsZWN0RmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgU2VsZWN0RmllbGQuXHJcbiAqXHJcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmxlcmluaW4gdGlwaVxyXG4gKiAgICAgICAgICAgICAgIEVOOiBUeXBlIG9mIG9wdGlvbiB2YWx1ZXNcclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgU2VsZWN0RmllbGRDb25maWc8VCA9IHVua25vd24+IGV4dGVuZHMgRmllbGRDb25maWcge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2XDp2lsZWJpbGlyIHNlw6dlbmVrbGVyIGxpc3Rlc2kuXHJcbiAgICAgKiBFTjogTGlzdCBvZiBzZWxlY3RhYmxlIG9wdGlvbnMuXHJcbiAgICAgKi9cclxuICAgIG9wdGlvbnM6IFNlbGVjdE9wdGlvbjxUPltdO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFyYW5hYmlsaXIgc2VsZWN0IG1pPyAoYXV0b2NvbXBsZXRlKVxyXG4gICAgICogRU46IElzIGl0IGEgc2VhcmNoYWJsZSBzZWxlY3Q/IChhdXRvY29tcGxldGUpXHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBzZWFyY2hhYmxlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUZW1pemxlbmViaWxpciBtaT8gKGNsZWFyIGJ1dHRvbilcclxuICAgICAqIEVOOiBJcyBpdCBjbGVhcmFibGU/IChjbGVhciBidXR0b24pXHJcbiAgICAgKiBAZGVmYXVsdCB0cnVlXHJcbiAgICAgKi9cclxuICAgIGNsZWFyYWJsZT86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQm/FnyBzZcOnZW5layBpw6dpbiBnw7ZzdGVyaWxlY2VrIHBsYWNlaG9sZGVyLlxyXG4gICAgICogRU46IFBsYWNlaG9sZGVyIHRvIHNob3cgZm9yIGVtcHR5IHNlbGVjdGlvbi5cclxuICAgICAqIEBkZWZhdWx0ICdTZcOnaW5pei4uLidcclxuICAgICAqL1xyXG4gICAgZW1wdHlMYWJlbD86IHN0cmluZztcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBEcm9wZG93bi9TZWxlY3QgYmlsZcWfZW5pIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cclxuICpcclxuICogw5Z6ZWxsaWtsZXI6XHJcbiAqIC0gw5ZuY2VkZW4gdGFuxLFtbMSxIHNlw6dlbmVrbGVyZGVuIHRlayBzZcOnaW1cclxuICogLSBWYWx1ZS1MYWJlbCBtYXBwaW5nIGlsZSB0eXBlLXNhZmUga3VsbGFuxLFtXHJcbiAqIC0gT3BzaXlvbmVsIGFyYW1hIChhdXRvY29tcGxldGUpIGRlc3RlxJ9pXHJcbiAqIC0gR3J1cCAob3B0Z3JvdXApIGRlc3RlxJ9pXHJcbiAqXHJcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIGRyb3Bkb3duL3NlbGVjdCBjb21wb25lbnQuXHJcbiAqXHJcbiAqIEZlYXR1cmVzOlxyXG4gKiAtIFNpbmdsZSBzZWxlY3Rpb24gZnJvbSBwcmVkZWZpbmVkIG9wdGlvbnNcclxuICogLSBUeXBlLXNhZmUgdXNhZ2Ugd2l0aCB2YWx1ZS1sYWJlbCBtYXBwaW5nXHJcbiAqIC0gT3B0aW9uYWwgc2VhcmNoIChhdXRvY29tcGxldGUpIHN1cHBvcnRcclxuICogLSBHcm91cCAob3B0Z3JvdXApIHN1cHBvcnRcclxuICpcclxuICogQHRlbXBsYXRlIFQgLSBUUjogU2XDp2VuZWsgZGXEn2VybGVyaW5pbiB0aXBpIChzdHJpbmcsIG51bWJlciwgZW51bSB2Yi4pXHJcbiAqICAgICAgICAgICAgICAgRU46IFR5cGUgb2Ygb3B0aW9uIHZhbHVlcyAoc3RyaW5nLCBudW1iZXIsIGVudW0sIGV0Yy4pXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gU3RyaW5nIHNlw6dlbmVrbGVyXHJcbiAqIGNvbnN0IGNvdW50cnlGaWVsZCA9IG5ldyBTZWxlY3RGaWVsZCgnY291bnRyeScsICfDnGxrZScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBvcHRpb25zOiBbXHJcbiAqICAgICB7IHZhbHVlOiAnVFInLCBsYWJlbDogJ1TDvHJraXllJyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogJ1VTJywgbGFiZWw6ICdBbWVyaWthJyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogJ0RFJywgbGFiZWw6ICdBbG1hbnlhJyB9XHJcbiAqICAgXSxcclxuICogICBzZWFyY2hhYmxlOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBFbnVtIGt1bGxhbsSxbcSxXHJcbiAqIGVudW0gU3RhdHVzIHsgQWN0aXZlID0gJ2FjdGl2ZScsIEluYWN0aXZlID0gJ2luYWN0aXZlJyB9XHJcbiAqXHJcbiAqIGNvbnN0IHN0YXR1c0ZpZWxkID0gbmV3IFNlbGVjdEZpZWxkPFN0YXR1cz4oJ3N0YXR1cycsICdEdXJ1bScsIHtcclxuICogICBvcHRpb25zOiBbXHJcbiAqICAgICB7IHZhbHVlOiBTdGF0dXMuQWN0aXZlLCBsYWJlbDogJ0FrdGlmJyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogU3RhdHVzLkluYWN0aXZlLCBsYWJlbDogJ1Bhc2lmJyB9XHJcbiAqICAgXVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gR3J1cGx1IHNlw6dlbmVrbGVyXHJcbiAqIGNvbnN0IGNpdHlGaWVsZCA9IG5ldyBTZWxlY3RGaWVsZCgnY2l0eScsICfFnmVoaXInLCB7XHJcbiAqICAgb3B0aW9uczogW1xyXG4gKiAgICAgeyB2YWx1ZTogJ2lzdCcsIGxhYmVsOiAnxLBzdGFuYnVsJywgZ3JvdXA6ICdNYXJtYXJhJyB9LFxyXG4gKiAgICAgeyB2YWx1ZTogJ2FuaycsIGxhYmVsOiAnQW5rYXJhJywgZ3JvdXA6ICfEsMOnIEFuYWRvbHUnIH0sXHJcbiAqICAgICB7IHZhbHVlOiAnaXptJywgbGFiZWw6ICfEsHptaXInLCBncm91cDogJ0VnZScgfVxyXG4gKiAgIF1cclxuICogfSk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIFNlbGVjdEZpZWxkPFQgPSBzdHJpbmc+IGV4dGVuZHMgQmFzZUZpZWxkPFQ+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAnc2VsZWN0JztcclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNlbGVjdEZpZWxkIGNvbnN0cnVjdG9yJ8SxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBTZWxlY3RGaWVsZCBjb25zdHJ1Y3Rvci5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBTZWxlY3QnZSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IFNlbGVjdC1zcGVjaWZpYyBjb25maWd1cmF0aW9uIG9wdGlvbnNcclxuICAgICAqL1xyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogU2VsZWN0RmllbGRDb25maWc8VD5cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNlbGVjdCB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cclxuICAgICAqIFNlw6dpbGVuIGRlxJ9lcmluIG9wdGlvbnMgbGlzdGVzaW5kZSBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBzZWxlY3QgdmFsaWRhdGlvbi5cclxuICAgICAqIENoZWNrcyBpZiBzZWxlY3RlZCB2YWx1ZSBleGlzdHMgaW4gb3B0aW9ucyBsaXN0LlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgxZ9lbWFzxLFcclxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBzY2hlbWFcclxuICAgICAqL1xyXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxUPiB7XHJcbiAgICAgICAgY29uc3QgdmFsaWRWYWx1ZXMgPSB0aGlzLmNvbmZpZy5vcHRpb25zXHJcbiAgICAgICAgICAgIC5maWx0ZXIoKG9wdCkgPT4gIW9wdC5kaXNhYmxlZClcclxuICAgICAgICAgICAgLm1hcCgob3B0KSA9PiBvcHQudmFsdWUpO1xyXG5cclxuICAgICAgICAvLyBUUjogR2XDp2VybGkgZGXEn2VybGVyIGxpc3Rlc2l5bGUgZW51bSBiZW56ZXJpIHZhbGlkYXN5b25cclxuICAgICAgICAvLyBFTjogRW51bS1saWtlIHZhbGlkYXRpb24gd2l0aCB2YWxpZCB2YWx1ZXMgbGlzdFxyXG4gICAgICAgIGNvbnN0IGJhc2UgPSB6LmN1c3RvbTxUPihcclxuICAgICAgICAgICAgKHZhbCkgPT4gdmFsaWRWYWx1ZXMuaW5jbHVkZXModmFsIGFzIFQpLFxyXG4gICAgICAgICAgICB7XHJcbiAgICAgICAgICAgICAgICBtZXNzYWdlOiB0KCdzZWxlY3QuaW52YWxpZCcpLFxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgKTtcclxuXHJcbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnaWxpIGRlxJ9lcmluIGxhYmVsJ8SxbsSxIGfDtnN0ZXJpci5cclxuICAgICAqIERlxJ9lciBvcHRpb25zIGxpc3Rlc2luZGUgYnVsdW5hbWF6c2EgZGXEn2VyaW4ga2VuZGlzaW5pIGfDtnN0ZXJpci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogRGlzcGxheXMgdGhlIGxhYmVsIG9mIHNlbGVjdGVkIHZhbHVlLlxyXG4gICAgICogU2hvd3MgdGhlIHZhbHVlIGl0c2VsZiBpZiBub3QgZm91bmQgaW4gb3B0aW9ucyBsaXN0LlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBHw7ZzdGVyaWxlY2VrIGRlxJ9lclxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcclxuICAgICAqIEByZXR1cm5zIFRSOiBTZcOnZW5lxJ9pbiBsYWJlbCfEsSB2ZXlhIGRlxJ9lcmluIGtlbmRpc2lcclxuICAgICAqICAgICAgICAgIEVOOiBPcHRpb24ncyBsYWJlbCBvciB2YWx1ZSBpdHNlbGZcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogVCB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSByZXR1cm4gJy0nO1xyXG5cclxuICAgICAgICBjb25zdCBvcHRpb24gPSB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbmQoKG9wdCkgPT4gb3B0LnZhbHVlID09PSB2YWx1ZSk7XHJcbiAgICAgICAgcmV0dXJuIG9wdGlvbj8ubGFiZWwgPz8gU3RyaW5nKHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIHNlw6dlbmVrIGRlxJ9lcmluZSBkw7Zuw7zFn3TDvHLDvHIuXHJcbiAgICAgKiBIZW0gdmFsdWUgaGVtIGRlIGxhYmVsIGlsZSBlxZ9sZcWfbWUgeWFwYXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gb3B0aW9uIHZhbHVlLlxyXG4gICAgICogTWF0Y2hlcyBib3RoIGJ5IHZhbHVlIGFuZCBsYWJlbC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhXHJcbiAgICAgKiBAcmV0dXJucyBUUjogRcWfbGXFn2VuIHNlw6dlbmVrIGRlxJ9lcmkgdmV5YSBudWxsXHJcbiAgICAgKiAgICAgICAgICBFTjogTWF0Y2hpbmcgb3B0aW9uIHZhbHVlIG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBUIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgLy8gVFI6IERpcmVrdCB2YWx1ZSBlxZ9sZcWfbWVzaVxyXG4gICAgICAgIC8vIEVOOiBEaXJlY3QgdmFsdWUgbWF0Y2hcclxuICAgICAgICBjb25zdCBieVZhbHVlID0gdGhpcy5jb25maWcub3B0aW9ucy5maW5kKChvcHQpID0+IG9wdC52YWx1ZSA9PT0gcmF3KTtcclxuICAgICAgICBpZiAoYnlWYWx1ZSkgcmV0dXJuIGJ5VmFsdWUudmFsdWU7XHJcblxyXG4gICAgICAgIC8vIFRSOiBTdHJpbmcgaXNlIGxhYmVsIGlsZSBkZSBlxZ9sZcWfdGlyXHJcbiAgICAgICAgLy8gRU46IEFsc28gbWF0Y2ggYnkgbGFiZWwgaWYgc3RyaW5nXHJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGJ5TGFiZWwgPSB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbmQoXHJcbiAgICAgICAgICAgICAgICAob3B0KSA9PiBvcHQubGFiZWwudG9Mb3dlckNhc2UoKSA9PT0gcmF3LnRvTG93ZXJDYXNlKClcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICAgICAgaWYgKGJ5TGFiZWwpIHJldHVybiBieUxhYmVsLnZhbHVlO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2XDp2VuZcSfaSBmaWx0cmVsZW1lIMO2bml6bGVtZXNpIGnDp2luIGhhesSxcmxhci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUHJlcGFyZXMgb3B0aW9uIGZvciBmaWx0ZXIgcHJldmlldy5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogw5ZuaXpsZW5lY2VrIGRlxJ9lclxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIHByZXZpZXdcclxuICAgICAqIEByZXR1cm5zIFRSOiBTZcOnZW5layBsYWJlbCfEsSB2ZXlhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBPcHRpb24gbGFiZWwgb3IgbnVsbFxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmaWx0ZXJQcmV2aWV3KHZhbHVlOiBUIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuICAgICAgICByZXR1cm4gdGhpcy5wcmVzZW50KHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVMO8bSBzZcOnZW5la2xlcmkgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgYWxsIG9wdGlvbnMuXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IFNlw6dlbmVrIGxpc3Rlc2lcclxuICAgICAqICAgICAgICAgIEVOOiBPcHRpb25zIGxpc3RcclxuICAgICAqL1xyXG4gICAgZ2V0T3B0aW9ucygpOiBTZWxlY3RPcHRpb248VD5bXSB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnM7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQWt0aWYgKGRpc2FibGVkIG9sbWF5YW4pIHNlw6dlbmVrbGVyaSBkw7ZuZMO8csO8ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUmV0dXJucyBhY3RpdmUgKG5vdCBkaXNhYmxlZCkgb3B0aW9ucy5cclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogQWt0aWYgc2XDp2VuZWsgbGlzdGVzaVxyXG4gICAgICogICAgICAgICAgRU46IEFjdGl2ZSBvcHRpb25zIGxpc3RcclxuICAgICAqL1xyXG4gICAgZ2V0QWN0aXZlT3B0aW9ucygpOiBTZWxlY3RPcHRpb248VD5bXSB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnMuZmlsdGVyKChvcHQpID0+ICFvcHQuZGlzYWJsZWQpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJlbGlybGkgYmlyIGRlxJ9lcmUgYWl0IHNlw6dlbmXEn2kgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgb3B0aW9uIGZvciBzcGVjaWZpYyB2YWx1ZS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogQXJhbmFjYWsgZGXEn2VyXHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gc2VhcmNoXHJcbiAgICAgKiBAcmV0dXJucyBUUjogQnVsdW5hbiBzZcOnZW5layB2ZXlhIHVuZGVmaW5lZFxyXG4gICAgICogICAgICAgICAgRU46IEZvdW5kIG9wdGlvbiBvciB1bmRlZmluZWRcclxuICAgICAqL1xyXG4gICAgZ2V0T3B0aW9uQnlWYWx1ZSh2YWx1ZTogVCk6IFNlbGVjdE9wdGlvbjxUPiB8IHVuZGVmaW5lZCB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZCgob3B0KSA9PiBvcHQudmFsdWUgPT09IHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTZcOnZW5la2xlcmkgZ3J1cGxhcmEgZ8O2cmUgZ3J1cGxhci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogR3JvdXBzIG9wdGlvbnMgYnkgZ3JvdXAuXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEdydXAgYWTEsSAtPiBzZcOnZW5la2xlciBtYXAnaVxyXG4gICAgICogICAgICAgICAgRU46IEdyb3VwIG5hbWUgLT4gb3B0aW9ucyBtYXBcclxuICAgICAqL1xyXG4gICAgZ2V0R3JvdXBlZE9wdGlvbnMoKTogTWFwPHN0cmluZyB8IHVuZGVmaW5lZCwgU2VsZWN0T3B0aW9uPFQ+W10+IHtcclxuICAgICAgICBjb25zdCBncm91cGVkID0gbmV3IE1hcDxzdHJpbmcgfCB1bmRlZmluZWQsIFNlbGVjdE9wdGlvbjxUPltdPigpO1xyXG5cclxuICAgICAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiB0aGlzLmNvbmZpZy5vcHRpb25zKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGdyb3VwID0gb3B0aW9uLmdyb3VwO1xyXG4gICAgICAgICAgICBpZiAoIWdyb3VwZWQuaGFzKGdyb3VwKSkge1xyXG4gICAgICAgICAgICAgICAgZ3JvdXBlZC5zZXQoZ3JvdXAsIFtdKTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICBncm91cGVkLmdldChncm91cCkhLnB1c2gob3B0aW9uKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBncm91cGVkO1xyXG4gICAgfVxyXG59Il19