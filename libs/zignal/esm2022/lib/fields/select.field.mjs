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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic2VsZWN0LmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvc2VsZWN0LmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBdUZ6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW9ERztBQUNILE1BQU0sT0FBTyxXQUF3QixTQUFRLFNBQVk7SUFpQnhCO0lBaEJwQixJQUFJLEdBQUcsUUFBUSxDQUFDO0lBQ3pCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLE1BQTRCO1FBRXJELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBc0I7SUFHekQsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNILE1BQU07UUFDRixNQUFNLFdBQVcsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU87YUFDbEMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxRQUFRLENBQUM7YUFDOUIsR0FBRyxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7UUFFN0IsMERBQTBEO1FBQzFELGtEQUFrRDtRQUNsRCxNQUFNLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxDQUNqQixDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsV0FBVyxDQUFDLFFBQVEsQ0FBQyxHQUFRLENBQUMsRUFDdkM7WUFDSSxPQUFPLEVBQUUsQ0FBQyxDQUFDLGdCQUFnQixDQUFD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WUFDRCxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssQ0FBRSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsQ0FBQztRQUNyQyxDQUFDO1FBRUQsT0FBTyxPQUFPLENBQUM7SUFDbkIsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogRHJvcGRvd24vc2VsZWN0IGJpbGXFn2VuaSBpw6dpbiBTZWxlY3RGaWVsZCBzxLFuxLFmxLEuXG4gKiDDlm5jZWRlbiB0YW7EsW1sxLEgc2XDp2VuZWtsZXIgYXJhc8SxbmRhbiB0ZWsgc2XDp2ltIHlhcMSxbG1hc8SxbsSxIHNhxJ9sYXIuXG4gKlxuICogRU46IFNlbGVjdEZpZWxkIGNsYXNzIGZvciBkcm9wZG93bi9zZWxlY3QgY29tcG9uZW50LlxuICogQWxsb3dzIHNpbmdsZSBzZWxlY3Rpb24gZnJvbSBwcmVkZWZpbmVkIG9wdGlvbnMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IFNlbGVjdCBhbGFuxLEgacOnaW4gc2XDp2VuZWsgeWFwxLFzxLEuXG4gKiBIZXIgc2XDp2VuZWsgYmlyIHZhbHVlIChkZcSfZXIpIHZlIGxhYmVsIChldGlrZXQpIGnDp2VyaXIuXG4gKlxuICogRU46IE9wdGlvbiBzdHJ1Y3R1cmUgZm9yIHNlbGVjdCBmaWVsZC5cbiAqIEVhY2ggb3B0aW9uIGNvbnRhaW5zIGEgdmFsdWUgYW5kIGxhYmVsLlxuICpcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmluaW4gdGlwaVxuICogICAgICAgICAgICAgICBFTjogVHlwZSBvZiBvcHRpb24gdmFsdWVcbiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZWxlY3RPcHRpb248VCA9IHVua25vd24+IHtcbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2VuZcSfaW4gZGXEn2VyaS4gRm9ybSBzdWJtaXQndGUgYnUgZGXEn2VyIGfDtm5kZXJpbGlyLlxuICAgICAqIEVOOiBWYWx1ZSBvZiB0aGUgb3B0aW9uLiBUaGlzIHZhbHVlIGlzIHNlbnQgb24gZm9ybSBzdWJtaXQuXG4gICAgICovXG4gICAgdmFsdWU6IFQ7XG5cbiAgICAvKipcbiAgICAgKiBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldC5cbiAgICAgKiBFTjogTGFiZWwgdG8gZGlzcGxheSB0byB1c2VyLlxuICAgICAqL1xuICAgIGxhYmVsOiBzdHJpbmc7XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2VuZWsgZGV2cmUgZMSxxZ/EsSBtxLE/XG4gICAgICogRU46IElzIG9wdGlvbiBkaXNhYmxlZD9cbiAgICAgKi9cbiAgICBkaXNhYmxlZD86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2VuZWsgZ3J1YnUgKG9wdGdyb3VwIGnDp2luKS5cbiAgICAgKiBFTjogT3B0aW9uIGdyb3VwIChmb3Igb3B0Z3JvdXApLlxuICAgICAqL1xuICAgIGdyb3VwPzogc3RyaW5nO1xufVxuXG4vKipcbiAqIFRSOiBTZWxlY3RGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIFNlbGVjdEZpZWxkLlxuICpcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmxlcmluaW4gdGlwaVxuICogICAgICAgICAgICAgICBFTjogVHlwZSBvZiBvcHRpb24gdmFsdWVzXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2VsZWN0RmllbGRDb25maWc8VCA9IHVua25vd24+IGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiBTZcOnaWxlYmlsaXIgc2XDp2VuZWtsZXIgbGlzdGVzaS5cbiAgICAgKiBFTjogTGlzdCBvZiBzZWxlY3RhYmxlIG9wdGlvbnMuXG4gICAgICovXG4gICAgb3B0aW9uczogU2VsZWN0T3B0aW9uPFQ+W107XG5cbiAgICAvKipcbiAgICAgKiBUUjogQXJhbmFiaWxpciBzZWxlY3QgbWk/IChhdXRvY29tcGxldGUpXG4gICAgICogRU46IElzIGl0IGEgc2VhcmNoYWJsZSBzZWxlY3Q/IChhdXRvY29tcGxldGUpXG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBzZWFyY2hhYmxlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUZW1pemxlbmViaWxpciBtaT8gKGNsZWFyIGJ1dHRvbilcbiAgICAgKiBFTjogSXMgaXQgY2xlYXJhYmxlPyAoY2xlYXIgYnV0dG9uKVxuICAgICAqIEBkZWZhdWx0IHRydWVcbiAgICAgKi9cbiAgICBjbGVhcmFibGU/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEJvxZ8gc2XDp2VuZWsgacOnaW4gZ8O2c3RlcmlsZWNlayBwbGFjZWhvbGRlci5cbiAgICAgKiBFTjogUGxhY2Vob2xkZXIgdG8gc2hvdyBmb3IgZW1wdHkgc2VsZWN0aW9uLlxuICAgICAqIEBkZWZhdWx0ICdTZcOnaW5pei4uLidcbiAgICAgKi9cbiAgICBlbXB0eUxhYmVsPzogc3RyaW5nO1xufVxuXG4vKipcbiAqIFRSOiBEcm9wZG93bi9TZWxlY3QgYmlsZcWfZW5pIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cbiAqXG4gKiDDlnplbGxpa2xlcjpcbiAqIC0gw5ZuY2VkZW4gdGFuxLFtbMSxIHNlw6dlbmVrbGVyZGVuIHRlayBzZcOnaW1cbiAqIC0gVmFsdWUtTGFiZWwgbWFwcGluZyBpbGUgdHlwZS1zYWZlIGt1bGxhbsSxbVxuICogLSBPcHNpeW9uZWwgYXJhbWEgKGF1dG9jb21wbGV0ZSkgZGVzdGXEn2lcbiAqIC0gR3J1cCAob3B0Z3JvdXApIGRlc3RlxJ9pXG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgZHJvcGRvd24vc2VsZWN0IGNvbXBvbmVudC5cbiAqXG4gKiBGZWF0dXJlczpcbiAqIC0gU2luZ2xlIHNlbGVjdGlvbiBmcm9tIHByZWRlZmluZWQgb3B0aW9uc1xuICogLSBUeXBlLXNhZmUgdXNhZ2Ugd2l0aCB2YWx1ZS1sYWJlbCBtYXBwaW5nXG4gKiAtIE9wdGlvbmFsIHNlYXJjaCAoYXV0b2NvbXBsZXRlKSBzdXBwb3J0XG4gKiAtIEdyb3VwIChvcHRncm91cCkgc3VwcG9ydFxuICpcbiAqIEB0ZW1wbGF0ZSBUIC0gVFI6IFNlw6dlbmVrIGRlxJ9lcmxlcmluaW4gdGlwaSAoc3RyaW5nLCBudW1iZXIsIGVudW0gdmIuKVxuICogICAgICAgICAgICAgICBFTjogVHlwZSBvZiBvcHRpb24gdmFsdWVzIChzdHJpbmcsIG51bWJlciwgZW51bSwgZXRjLilcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gU3RyaW5nIHNlw6dlbmVrbGVyXG4gKiBjb25zdCBjb3VudHJ5RmllbGQgPSBuZXcgU2VsZWN0RmllbGQoJ2NvdW50cnknLCAnw5xsa2UnLCB7XG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxuICogICBvcHRpb25zOiBbXG4gKiAgICAgeyB2YWx1ZTogJ1RSJywgbGFiZWw6ICdUw7xya2l5ZScgfSxcbiAqICAgICB7IHZhbHVlOiAnVVMnLCBsYWJlbDogJ0FtZXJpa2EnIH0sXG4gKiAgICAgeyB2YWx1ZTogJ0RFJywgbGFiZWw6ICdBbG1hbnlhJyB9XG4gKiAgIF0sXG4gKiAgIHNlYXJjaGFibGU6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIEVudW0ga3VsbGFuxLFtxLFcbiAqIGVudW0gU3RhdHVzIHsgQWN0aXZlID0gJ2FjdGl2ZScsIEluYWN0aXZlID0gJ2luYWN0aXZlJyB9XG4gKlxuICogY29uc3Qgc3RhdHVzRmllbGQgPSBuZXcgU2VsZWN0RmllbGQ8U3RhdHVzPignc3RhdHVzJywgJ0R1cnVtJywge1xuICogICBvcHRpb25zOiBbXG4gKiAgICAgeyB2YWx1ZTogU3RhdHVzLkFjdGl2ZSwgbGFiZWw6ICdBa3RpZicgfSxcbiAqICAgICB7IHZhbHVlOiBTdGF0dXMuSW5hY3RpdmUsIGxhYmVsOiAnUGFzaWYnIH1cbiAqICAgXVxuICogfSk7XG4gKlxuICogLy8gR3J1cGx1IHNlw6dlbmVrbGVyXG4gKiBjb25zdCBjaXR5RmllbGQgPSBuZXcgU2VsZWN0RmllbGQoJ2NpdHknLCAnxZ5laGlyJywge1xuICogICBvcHRpb25zOiBbXG4gKiAgICAgeyB2YWx1ZTogJ2lzdCcsIGxhYmVsOiAnxLBzdGFuYnVsJywgZ3JvdXA6ICdNYXJtYXJhJyB9LFxuICogICAgIHsgdmFsdWU6ICdhbmsnLCBsYWJlbDogJ0Fua2FyYScsIGdyb3VwOiAnxLDDpyBBbmFkb2x1JyB9LFxuICogICAgIHsgdmFsdWU6ICdpem0nLCBsYWJlbDogJ8Swem1pcicsIGdyb3VwOiAnRWdlJyB9XG4gKiAgIF1cbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBTZWxlY3RGaWVsZDxUID0gc3RyaW5nPiBleHRlbmRzIEJhc2VGaWVsZDxUPiB7XG4gICAgcmVhZG9ubHkgdHlwZSA9ICdzZWxlY3QnO1xuICAgIC8qKlxuICAgICAqIFRSOiBTZWxlY3RGaWVsZCBjb25zdHJ1Y3RvcifEsS5cbiAgICAgKlxuICAgICAqIEVOOiBTZWxlY3RGaWVsZCBjb25zdHJ1Y3Rvci5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW7EsW4gYmVuemVyc2l6IHRhbsSxbWxhecSxY8Sxc8SxXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXG4gICAgICogQHBhcmFtIGxhYmVsIC0gVFI6IEt1bGxhbsSxY8SxeWEgZ8O2c3RlcmlsZWNlayBldGlrZXRcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogTGFiZWwgdG8gZGlzcGxheSB0byB1c2VyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBTZWxlY3QnZSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBTZWxlY3Qtc3BlY2lmaWMgY29uZmlndXJhdGlvbiBvcHRpb25zXG4gICAgICovXG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIG5hbWU6IHN0cmluZyxcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogU2VsZWN0RmllbGRDb25maWc8VD5cbiAgICApIHtcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFNlbGVjdCB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBTZcOnaWxlbiBkZcSfZXJpbiBvcHRpb25zIGxpc3Rlc2luZGUgb2x1cCBvbG1hZMSxxJ/EsW7EsSBrb250cm9sIGVkZXIuXG4gICAgICpcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBzZWxlY3QgdmFsaWRhdGlvbi5cbiAgICAgKiBDaGVja3MgaWYgc2VsZWN0ZWQgdmFsdWUgZXhpc3RzIGluIG9wdGlvbnMgbGlzdC5cbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgxZ9lbWFzxLFcbiAgICAgKiAgICAgICAgICBFTjogQ29uZmlndXJlZCBab2Qgc2NoZW1hXG4gICAgICovXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxUPiB7XG4gICAgICAgIGNvbnN0IHZhbGlkVmFsdWVzID0gdGhpcy5jb25maWcub3B0aW9uc1xuICAgICAgICAgICAgLmZpbHRlcigob3B0KSA9PiAhb3B0LmRpc2FibGVkKVxuICAgICAgICAgICAgLm1hcCgob3B0KSA9PiBvcHQudmFsdWUpO1xuXG4gICAgICAgIC8vIFRSOiBHZcOnZXJsaSBkZcSfZXJsZXIgbGlzdGVzaXlsZSBlbnVtIGJlbnplcmkgdmFsaWRhc3lvblxuICAgICAgICAvLyBFTjogRW51bS1saWtlIHZhbGlkYXRpb24gd2l0aCB2YWxpZCB2YWx1ZXMgbGlzdFxuICAgICAgICBjb25zdCBiYXNlID0gei5jdXN0b208VD4oXG4gICAgICAgICAgICAodmFsKSA9PiB2YWxpZFZhbHVlcy5pbmNsdWRlcyh2YWwgYXMgVCksXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgbWVzc2FnZTogdCgnc2VsZWN0LmludmFsaWQnKSxcbiAgICAgICAgICAgIH1cbiAgICAgICAgKTtcblxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBTZcOnaWxpIGRlxJ9lcmluIGxhYmVsJ8SxbsSxIGfDtnN0ZXJpci5cbiAgICAgKiBEZcSfZXIgb3B0aW9ucyBsaXN0ZXNpbmRlIGJ1bHVuYW1henNhIGRlxJ9lcmluIGtlbmRpc2luaSBnw7ZzdGVyaXIuXG4gICAgICpcbiAgICAgKiBFTjogRGlzcGxheXMgdGhlIGxhYmVsIG9mIHNlbGVjdGVkIHZhbHVlLlxuICAgICAqIFNob3dzIHRoZSB2YWx1ZSBpdHNlbGYgaWYgbm90IGZvdW5kIGluIG9wdGlvbnMgbGlzdC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBHw7ZzdGVyaWxlY2VrIGRlxJ9lclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBWYWx1ZSB0byBkaXNwbGF5XG4gICAgICogQHJldHVybnMgVFI6IFNlw6dlbmXEn2luIGxhYmVsJ8SxIHZleWEgZGXEn2VyaW4ga2VuZGlzaVxuICAgICAqICAgICAgICAgIEVOOiBPcHRpb24ncyBsYWJlbCBvciB2YWx1ZSBpdHNlbGZcbiAgICAgKi9cbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBUIHwgbnVsbCk6IHN0cmluZyB7XG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSByZXR1cm4gJy0nO1xuXG4gICAgICAgIGNvbnN0IG9wdGlvbiA9IHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZCgob3B0KSA9PiBvcHQudmFsdWUgPT09IHZhbHVlKTtcbiAgICAgICAgcmV0dXJuIG9wdGlvbj8ubGFiZWwgPz8gU3RyaW5nKHZhbHVlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBzZcOnZW5layBkZcSfZXJpbmUgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqIEhlbSB2YWx1ZSBoZW0gZGUgbGFiZWwgaWxlIGXFn2xlxZ9tZSB5YXBhci5cbiAgICAgKlxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHRvIG9wdGlvbiB2YWx1ZS5cbiAgICAgKiBNYXRjaGVzIGJvdGggYnkgdmFsdWUgYW5kIGxhYmVsLlxuICAgICAqXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gdmVyaVxuICAgICAqICAgICAgICAgICAgICBFTjogUmF3IGRhdGFcbiAgICAgKiBAcmV0dXJucyBUUjogRcWfbGXFn2VuIHNlw6dlbmVrIGRlxJ9lcmkgdmV5YSBudWxsXG4gICAgICogICAgICAgICAgRU46IE1hdGNoaW5nIG9wdGlvbiB2YWx1ZSBvciBudWxsXG4gICAgICovXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBUIHwgbnVsbCB7XG4gICAgICAgIGlmIChyYXcgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgLy8gVFI6IERpcmVrdCB2YWx1ZSBlxZ9sZcWfbWVzaVxuICAgICAgICAvLyBFTjogRGlyZWN0IHZhbHVlIG1hdGNoXG4gICAgICAgIGNvbnN0IGJ5VmFsdWUgPSB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbmQoKG9wdCkgPT4gb3B0LnZhbHVlID09PSByYXcpO1xuICAgICAgICBpZiAoYnlWYWx1ZSkgcmV0dXJuIGJ5VmFsdWUudmFsdWU7XG5cbiAgICAgICAgLy8gVFI6IFN0cmluZyBpc2UgbGFiZWwgaWxlIGRlIGXFn2xlxZ90aXJcbiAgICAgICAgLy8gRU46IEFsc28gbWF0Y2ggYnkgbGFiZWwgaWYgc3RyaW5nXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgY29uc3QgYnlMYWJlbCA9IHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZChcbiAgICAgICAgICAgICAgICAob3B0KSA9PiBvcHQubGFiZWwudG9Mb3dlckNhc2UoKSA9PT0gcmF3LnRvTG93ZXJDYXNlKClcbiAgICAgICAgICAgICk7XG4gICAgICAgICAgICBpZiAoYnlMYWJlbCkgcmV0dXJuIGJ5TGFiZWwudmFsdWU7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2VuZcSfaSBmaWx0cmVsZW1lIMO2bml6bGVtZXNpIGnDp2luIGhhesSxcmxhci5cbiAgICAgKlxuICAgICAqIEVOOiBQcmVwYXJlcyBvcHRpb24gZm9yIGZpbHRlciBwcmV2aWV3LlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IMOWbml6bGVuZWNlayBkZcSfZXJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gcHJldmlld1xuICAgICAqIEByZXR1cm5zIFRSOiBTZcOnZW5layBsYWJlbCfEsSB2ZXlhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogT3B0aW9uIGxhYmVsIG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSBmaWx0ZXJQcmV2aWV3KHZhbHVlOiBUIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJldHVybiB0aGlzLnByZXNlbnQodmFsdWUpO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxuICAgIC8vIEVOOiBIZWxwZXIgTWV0aG9kc1xuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAgIC8qKlxuICAgICAqIFRSOiBUw7xtIHNlw6dlbmVrbGVyaSBkw7ZuZMO8csO8ci5cbiAgICAgKlxuICAgICAqIEVOOiBSZXR1cm5zIGFsbCBvcHRpb25zLlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IFNlw6dlbmVrIGxpc3Rlc2lcbiAgICAgKiAgICAgICAgICBFTjogT3B0aW9ucyBsaXN0XG4gICAgICovXG4gICAgZ2V0T3B0aW9ucygpOiBTZWxlY3RPcHRpb248VD5bXSB7XG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5vcHRpb25zO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBBa3RpZiAoZGlzYWJsZWQgb2xtYXlhbikgc2XDp2VuZWtsZXJpIGTDtm5kw7xyw7xyLlxuICAgICAqXG4gICAgICogRU46IFJldHVybnMgYWN0aXZlIChub3QgZGlzYWJsZWQpIG9wdGlvbnMuXG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogQWt0aWYgc2XDp2VuZWsgbGlzdGVzaVxuICAgICAqICAgICAgICAgIEVOOiBBY3RpdmUgb3B0aW9ucyBsaXN0XG4gICAgICovXG4gICAgZ2V0QWN0aXZlT3B0aW9ucygpOiBTZWxlY3RPcHRpb248VD5bXSB7XG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5vcHRpb25zLmZpbHRlcigob3B0KSA9PiAhb3B0LmRpc2FibGVkKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgZGXEn2VyZSBhaXQgc2XDp2VuZcSfaSBkw7ZuZMO8csO8ci5cbiAgICAgKlxuICAgICAqIEVOOiBSZXR1cm5zIG9wdGlvbiBmb3Igc3BlY2lmaWMgdmFsdWUuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogQXJhbmFjYWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIHNlYXJjaFxuICAgICAqIEByZXR1cm5zIFRSOiBCdWx1bmFuIHNlw6dlbmVrIHZleWEgdW5kZWZpbmVkXG4gICAgICogICAgICAgICAgRU46IEZvdW5kIG9wdGlvbiBvciB1bmRlZmluZWRcbiAgICAgKi9cbiAgICBnZXRPcHRpb25CeVZhbHVlKHZhbHVlOiBUKTogU2VsZWN0T3B0aW9uPFQ+IHwgdW5kZWZpbmVkIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuY29uZmlnLm9wdGlvbnMuZmluZCgob3B0KSA9PiBvcHQudmFsdWUgPT09IHZhbHVlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2XDp2VuZWtsZXJpIGdydXBsYXJhIGfDtnJlIGdydXBsYXIuXG4gICAgICpcbiAgICAgKiBFTjogR3JvdXBzIG9wdGlvbnMgYnkgZ3JvdXAuXG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogR3J1cCBhZMSxIC0+IHNlw6dlbmVrbGVyIG1hcCdpXG4gICAgICogICAgICAgICAgRU46IEdyb3VwIG5hbWUgLT4gb3B0aW9ucyBtYXBcbiAgICAgKi9cbiAgICBnZXRHcm91cGVkT3B0aW9ucygpOiBNYXA8c3RyaW5nIHwgdW5kZWZpbmVkLCBTZWxlY3RPcHRpb248VD5bXT4ge1xuICAgICAgICBjb25zdCBncm91cGVkID0gbmV3IE1hcDxzdHJpbmcgfCB1bmRlZmluZWQsIFNlbGVjdE9wdGlvbjxUPltdPigpO1xuXG4gICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIHRoaXMuY29uZmlnLm9wdGlvbnMpIHtcbiAgICAgICAgICAgIGNvbnN0IGdyb3VwID0gb3B0aW9uLmdyb3VwO1xuICAgICAgICAgICAgaWYgKCFncm91cGVkLmhhcyhncm91cCkpIHtcbiAgICAgICAgICAgICAgICBncm91cGVkLnNldChncm91cCwgW10pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgZ3JvdXBlZC5nZXQoZ3JvdXApIS5wdXNoKG9wdGlvbik7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gZ3JvdXBlZDtcbiAgICB9XG59Il19