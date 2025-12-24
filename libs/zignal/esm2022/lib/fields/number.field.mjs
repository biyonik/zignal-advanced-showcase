import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Sayısal değer girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `min`: Minimum değer sınırı
 * - `max`: Maksimum değer sınırı
 * - `integer`: Sadece tam sayı
 * - `positive`: Sadece pozitif
 * - `negative`: Sadece negatif
 *
 * EN: Zignal field implementation for numeric value input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `min`: Minimum value limit
 * - `max`: Maximum value limit
 * - `integer`: Integer only
 * - `positive`: Positive only
 * - `negative`: Negative only
 *
 * @example
 * ```typescript
 * // Basit sayı alanı
 * const ageField = new NumberField('age', 'Yaş', {
 *   required: true,
 *   min: 0,
 *   max: 150,
 *   integer: true
 * });
 *
 * // Ondalıklı fiyat alanı
 * const priceField = new NumberField('price', 'Fiyat', {
 *   required: true,
 *   min: 0,
 *   positive: true,
 *   decimals: 2
 * });
 *
 * // Yüzde alanı
 * const rateField = new NumberField('rate', 'Oran', {
 *   min: 0,
 *   max: 100,
 *   step: 0.1
 * });
 * ```
 */
export class NumberField extends BaseField {
    config;
    type = 'number';
    /**
     * TR: NumberField constructor'ı.
     *
     * EN: NumberField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Number'a özgü yapılandırma seçenekleri
     *                 EN: Number-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Sayısal validasyon için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * EN: Creates Zod schema for numeric validation.
     * Dynamically adds validation rules based on config settings.
     *
     * @returns TR: Yapılandırılmış Zod number şeması
     *          EN: Configured Zod number schema
     */
    schema() {
        let base = z.number({
            invalid_type_error: t('invalid'),
            required_error: t('required'),
        });
        // TR: Tam sayı kontrolü
        // EN: Integer check
        if (this.config.integer) {
            base = base.int(t('number.integer'));
        }
        // TR: Pozitif sayı kontrolü
        // EN: Positive number check
        if (this.config.positive) {
            base = base.positive(t('number.positive'));
        }
        // TR: Negatif sayı kontrolü
        // EN: Negative number check
        if (this.config.negative) {
            base = base.negative(t('number.negative'));
        }
        // TR: Minimum değer kontrolü
        // EN: Minimum value check
        if (this.config.min !== undefined) {
            base = base.min(this.config.min, t('number.min', { min: this.config.min }));
        }
        // TR: Maksimum değer kontrolü
        // EN: Maximum value check
        if (this.config.max !== undefined) {
            base = base.max(this.config.max, t('number.max', { max: this.config.max }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Sayıyı kullanıcı dostu formatta gösterir.
     * Locale ayarına göre binlik ayracı ve ondalık gösterimi yapar.
     *
     * EN: Displays number in user-friendly format.
     * Applies thousand separators and decimal display based on locale setting.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Formatlanmış sayı string'i
     *          EN: Formatted number string
     */
    present(value) {
        if (value == null)
            return '-';
        const locale = this.config.locale ?? 'tr-TR';
        const decimals = this.config.decimals ?? 2;
        return new Intl.NumberFormat(locale, {
            minimumFractionDigits: this.config.integer ? 0 : undefined,
            maximumFractionDigits: this.config.integer ? 0 : decimals,
        }).format(value);
    }
    /**
     * TR: Dış kaynaktan gelen veriyi number'a dönüştürür.
     * String değerler parse edilir, virgül nokta'ya çevrilir.
     *
     * EN: Converts data from external source to number.
     * String values are parsed, comma is converted to dot.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Number değer veya null
     *          EN: Number value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten number ise direkt kullan
        // EN: Use directly if already number
        if (typeof raw === 'number') {
            if (isNaN(raw))
                return null;
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: String ise parse et
        // EN: Parse if string
        if (typeof raw === 'string') {
            // TR: Türkçe format desteği (virgülü noktaya çevir)
            // EN: Turkish format support (convert comma to dot)
            const normalized = raw.replace(',', '.').replace(/\s/g, '');
            const num = parseFloat(normalized);
            if (isNaN(num))
                return null;
            return this.schema().safeParse(num).success ? num : null;
        }
        return null;
    }
    /**
     * TR: Sayıyı API/export için hazırlar.
     * Her zaman number olarak döner, formatlama yapılmaz.
     *
     * EN: Prepares number for API/export.
     * Always returns as number, no formatting applied.
     *
     * @param value - TR: Export edilecek değer
     *                EN: Value to export
     * @returns TR: Number veya null
     *          EN: Number or null
     */
    toExport(value) {
        return value;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibnVtYmVyLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvbnVtYmVyLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBNEV6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThDRztBQUNILE1BQU0sT0FBTyxXQUFZLFNBQVEsU0FBaUI7SUFpQmpCO0lBaEJwQixJQUFJLEdBQUcsUUFBUSxDQUFDO0lBQ3pCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQTRCLEVBQUU7UUFFdkQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUF3QjtJQUczRCxDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ0gsTUFBTTtRQUNGLElBQUksSUFBSSxHQUFHLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDaEIsa0JBQWtCLEVBQUUsQ0FBQyxDQUFDLFNBQVMsQ0FBQztZQUNoQyxjQUFjLEVBQUUsQ0FBQyxDQUFDLFVBQVUsQ0FBQztTQUNoQyxDQUFDLENBQUM7UUFFSCx3QkFBd0I7UUFDeEIsb0JBQW9CO1FBQ3BCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUN0QixJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDO1FBQ3pDLENBQUM7UUFFRCw0QkFBNEI7UUFDNUIsNEJBQTRCO1FBQzVCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVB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QUMsQ0FBQztZQUVuQyxJQUFJLEtBQUssQ0FBQyxHQUFHLENBQUM7Z0JBQUUsT0FBTyxJQUFJLENBQUM7WUFDNUIsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7UUFDN0QsQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFFBQVEsQ0FBQyxLQUFvQjtRQUNsQyxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBTYXnEsXNhbCBkZcSfZXIgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBOdW1iZXJGaWVsZCBzxLFuxLFmxLEuXG4gKiBUYW0gc2F5xLEgdmUgb25kYWzEsWtsxLEgc2F5xLFsYXIgacOnaW4ga3VsbGFuxLFsYWJpbGlyLlxuICpcbiAqIEVOOiBOdW1iZXJGaWVsZCBjbGFzcyB1c2VkIGZvciBudW1lcmljIHZhbHVlIGlucHV0LlxuICogQ2FuIGJlIHVzZWQgZm9yIGludGVnZXJzIGFuZCBkZWNpbWFsIG51bWJlcnMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IE51bWJlckZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXG4gKiBTYXnEsXNhbCBkZcSfZXIgc8SxbsSxcmxhcsSxIHZlIGZvcm1hdCBheWFybGFyxLEgacOnZXJpci5cbiAqXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBOdW1iZXJGaWVsZC5cbiAqIENvbnRhaW5zIG51bWVyaWMgdmFsdWUgbGltaXRzIGFuZCBmb3JtYXQgc2V0dGluZ3MuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgTnVtYmVyRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XG4gICAgLyoqXG4gICAgICogVFI6IE1pbmltdW0gZGXEn2VyLiBEZcSfZXIgYnVuZGFuIGvDvMOnw7xrIG9sYW1hei5cbiAgICAgKiBFTjogTWluaW11bSB2YWx1ZS4gVmFsdWUgY2Fubm90IGJlIGxlc3MgdGhhbiB0aGlzLlxuICAgICAqL1xuICAgIG1pbj86IG51bWJlcjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBNYWtzaW11bSBkZcSfZXIuIERlxJ9lciBidW5kYW4gYsO8ecO8ayBvbGFtYXouXG4gICAgICogRU46IE1heGltdW0gdmFsdWUuIFZhbHVlIGNhbm5vdCBiZSBncmVhdGVyIHRoYW4gdGhpcy5cbiAgICAgKi9cbiAgICBtYXg/OiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2FkZWNlIHRhbSBzYXnEsSBrYWJ1bCBlZGlsc2luIG1pP1xuICAgICAqIEVOOiBTaG91bGQgb25seSBpbnRlZ2VycyBiZSBhY2NlcHRlZD9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIGludGVnZXI/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhZGVjZSBwb3ppdGlmIGRlxJ9lcmxlciBrYWJ1bCBlZGlsc2luIG1pP1xuICAgICAqIEVOOiBTaG91bGQgb25seSBwb3NpdGl2ZSB2YWx1ZXMgYmUgYWNjZXB0ZWQ/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBwb3NpdGl2ZT86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2FkZWNlIG5lZ2F0aWYgZGXEn2VybGVyIGthYnVsIGVkaWxzaW4gbWk/XG4gICAgICogRU46IFNob3VsZCBvbmx5IG5lZ2F0aXZlIHZhbHVlcyBiZSBhY2NlcHRlZD9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIG5lZ2F0aXZlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBPbmRhbMSxayBiYXNhbWFrIHNhecSxc8SxIChnw7ZzdGVyaW0gacOnaW4pLlxuICAgICAqIEVOOiBOdW1iZXIgb2YgZGVjaW1hbCBwbGFjZXMgKGZvciBkaXNwbGF5KS5cbiAgICAgKiBAZGVmYXVsdCAyXG4gICAgICovXG4gICAgZGVjaW1hbHM/OiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogQXJ0xLHFny9hemFsxLHFnyBtaWt0YXLEsSAoc3RlcCBhdHRyaWJ1dGUgacOnaW4pLlxuICAgICAqIEVOOiBJbmNyZW1lbnQvZGVjcmVtZW50IGFtb3VudCAoZm9yIHN0ZXAgYXR0cmlidXRlKS5cbiAgICAgKi9cbiAgICBzdGVwPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhecSxIGZvcm1hdMSxIGnDp2luIGxvY2FsZSAodHItVFIsIGVuLVVTIHZiLikuXG4gICAgICogRU46IExvY2FsZSBmb3IgbnVtYmVyIGZvcm1hdHRpbmcgKHRyLVRSLCBlbi1VUywgZXRjLikuXG4gICAgICogQGRlZmF1bHQgJ3RyLVRSJ1xuICAgICAqL1xuICAgIGxvY2FsZT86IHN0cmluZztcbn1cblxuLyoqXG4gKiBUUjogU2F5xLFzYWwgZGXEn2VyIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxuICpcbiAqIERlc3Rla2xlbmVuIHZhbGlkYXN5b24ga3VyYWxsYXLEsTpcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxuICogLSBgbWluYDogTWluaW11bSBkZcSfZXIgc8SxbsSxcsSxXG4gKiAtIGBtYXhgOiBNYWtzaW11bSBkZcSfZXIgc8SxbsSxcsSxXG4gKiAtIGBpbnRlZ2VyYDogU2FkZWNlIHRhbSBzYXnEsVxuICogLSBgcG9zaXRpdmVgOiBTYWRlY2UgcG96aXRpZlxuICogLSBgbmVnYXRpdmVgOiBTYWRlY2UgbmVnYXRpZlxuICpcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIG51bWVyaWMgdmFsdWUgaW5wdXQuXG4gKlxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXG4gKiAtIGBtaW5gOiBNaW5pbXVtIHZhbHVlIGxpbWl0XG4gKiAtIGBtYXhgOiBNYXhpbXVtIHZhbHVlIGxpbWl0XG4gKiAtIGBpbnRlZ2VyYDogSW50ZWdlciBvbmx5XG4gKiAtIGBwb3NpdGl2ZWA6IFBvc2l0aXZlIG9ubHlcbiAqIC0gYG5lZ2F0aXZlYDogTmVnYXRpdmUgb25seVxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBCYXNpdCBzYXnEsSBhbGFuxLFcbiAqIGNvbnN0IGFnZUZpZWxkID0gbmV3IE51bWJlckZpZWxkKCdhZ2UnLCAnWWHFnycsIHtcbiAqICAgcmVxdWlyZWQ6IHRydWUsXG4gKiAgIG1pbjogMCxcbiAqICAgbWF4OiAxNTAsXG4gKiAgIGludGVnZXI6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIE9uZGFsxLFrbMSxIGZpeWF0IGFsYW7EsVxuICogY29uc3QgcHJpY2VGaWVsZCA9IG5ldyBOdW1iZXJGaWVsZCgncHJpY2UnLCAnRml5YXQnLCB7XG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxuICogICBtaW46IDAsXG4gKiAgIHBvc2l0aXZlOiB0cnVlLFxuICogICBkZWNpbWFsczogMlxuICogfSk7XG4gKlxuICogLy8gWcO8emRlIGFsYW7EsVxuICogY29uc3QgcmF0ZUZpZWxkID0gbmV3IE51bWJlckZpZWxkKCdyYXRlJywgJ09yYW4nLCB7XG4gKiAgIG1pbjogMCxcbiAqICAgbWF4OiAxMDAsXG4gKiAgIHN0ZXA6IDAuMVxuICogfSk7XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGNsYXNzIE51bWJlckZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPG51bWJlcj4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAnbnVtYmVyJztcbiAgICAvKipcbiAgICAgKiBUUjogTnVtYmVyRmllbGQgY29uc3RydWN0b3InxLEuXG4gICAgICpcbiAgICAgKiBFTjogTnVtYmVyRmllbGQgY29uc3RydWN0b3IuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxuICAgICAqICAgICAgICAgICAgICAgRU46IFVuaXF1ZSBpZGVudGlmaWVyIG9mIHRoZSBmaWVsZFxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0XG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxuICAgICAqIEBwYXJhbSBjb25maWcgLSBUUjogTnVtYmVyJ2Egw7Z6Z8O8IHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaVxuICAgICAqICAgICAgICAgICAgICAgICBFTjogTnVtYmVyLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xuICAgICAqL1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IE51bWJlckZpZWxkQ29uZmlnID0ge31cbiAgICApIHtcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFNhecSxc2FsIHZhbGlkYXN5b24gacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXG4gICAgICogQ29uZmlnJ2Rla2kgYXlhcmxhcmEgZ8O2cmUgZGluYW1payBvbGFyYWsgdmFsaWRhc3lvbiBrdXJhbGxhcsSxIGVrbGVyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgWm9kIHNjaGVtYSBmb3IgbnVtZXJpYyB2YWxpZGF0aW9uLlxuICAgICAqIER5bmFtaWNhbGx5IGFkZHMgdmFsaWRhdGlvbiBydWxlcyBiYXNlZCBvbiBjb25maWcgc2V0dGluZ3MuXG4gICAgICpcbiAgICAgKiBAcmV0dXJucyBUUjogWWFwxLFsYW5kxLFyxLFsbcSxxZ8gWm9kIG51bWJlciDFn2VtYXPEsVxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBudW1iZXIgc2NoZW1hXG4gICAgICovXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxudW1iZXI+IHtcbiAgICAgICAgbGV0IGJhc2UgPSB6Lm51bWJlcih7XG4gICAgICAgICAgICBpbnZhbGlkX3R5cGVfZXJyb3I6IHQoJ2ludmFsaWQnKSxcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBUUjogVGFtIHNhecSxIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogSW50ZWdlciBjaGVja1xuICAgICAgICBpZiAodGhpcy5jb25maWcuaW50ZWdlcikge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UuaW50KHQoJ251bWJlci5pbnRlZ2VyJykpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFBveml0aWYgc2F5xLEga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBQb3NpdGl2ZSBudW1iZXIgY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnBvc2l0aXZlKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5wb3NpdGl2ZSh0KCdudW1iZXIucG9zaXRpdmUnKSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogTmVnYXRpZiBzYXnEsSBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE5lZ2F0aXZlIG51bWJlciBjaGVja1xuICAgICAgICBpZiAodGhpcy5jb25maWcubmVnYXRpdmUpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm5lZ2F0aXZlKHQoJ251bWJlci5uZWdhdGl2ZScpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBNaW5pbXVtIGRlxJ9lciBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1pbmltdW0gdmFsdWUgY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1pbiAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5taW4odGhpcy5jb25maWcubWluLCB0KCdudW1iZXIubWluJywgeyBtaW46IHRoaXMuY29uZmlnLm1pbiB9KSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogTWFrc2ltdW0gZGXEn2VyIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogTWF4aW11bSB2YWx1ZSBjaGVja1xuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1heChcbiAgICAgICAgICAgICAgICB0aGlzLmNvbmZpZy5tYXgsXG4gICAgICAgICAgICAgICAgdCgnbnVtYmVyLm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXggfSlcbiAgICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBTYXnEsXnEsSBrdWxsYW7EsWPEsSBkb3N0dSBmb3JtYXR0YSBnw7ZzdGVyaXIuXG4gICAgICogTG9jYWxlIGF5YXLEsW5hIGfDtnJlIGJpbmxpayBheXJhY8SxIHZlIG9uZGFsxLFrIGfDtnN0ZXJpbWkgeWFwYXIuXG4gICAgICpcbiAgICAgKiBFTjogRGlzcGxheXMgbnVtYmVyIGluIHVzZXItZnJpZW5kbHkgZm9ybWF0LlxuICAgICAqIEFwcGxpZXMgdGhvdXNhbmQgc2VwYXJhdG9ycyBhbmQgZGVjaW1hbCBkaXNwbGF5IGJhc2VkIG9uIGxvY2FsZSBzZXR0aW5nLlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogRm9ybWF0bGFubcSxxZ8gc2F5xLEgc3RyaW5nJ2lcbiAgICAgKiAgICAgICAgICBFTjogRm9ybWF0dGVkIG51bWJlciBzdHJpbmdcbiAgICAgKi9cbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBudW1iZXIgfCBudWxsKTogc3RyaW5nIHtcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XG5cbiAgICAgICAgY29uc3QgbG9jYWxlID0gdGhpcy5jb25maWcubG9jYWxlID8/ICd0ci1UUic7XG4gICAgICAgIGNvbnN0IGRlY2ltYWxzID0gdGhpcy5jb25maWcuZGVjaW1hbHMgPz8gMjtcblxuICAgICAgICByZXR1cm4gbmV3IEludGwuTnVtYmVyRm9ybWF0KGxvY2FsZSwge1xuICAgICAgICAgICAgbWluaW11bUZyYWN0aW9uRGlnaXRzOiB0aGlzLmNvbmZpZy5pbnRlZ2VyID8gMCA6IHVuZGVmaW5lZCxcbiAgICAgICAgICAgIG1heGltdW1GcmFjdGlvbkRpZ2l0czogdGhpcy5jb25maWcuaW50ZWdlciA/IDAgOiBkZWNpbWFscyxcbiAgICAgICAgfSkuZm9ybWF0KHZhbHVlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBudW1iZXInYSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICogU3RyaW5nIGRlxJ9lcmxlciBwYXJzZSBlZGlsaXIsIHZpcmfDvGwgbm9rdGEneWEgw6dldnJpbGlyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gbnVtYmVyLlxuICAgICAqIFN0cmluZyB2YWx1ZXMgYXJlIHBhcnNlZCwgY29tbWEgaXMgY29udmVydGVkIHRvIGRvdC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIHZlcmlcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhXG4gICAgICogQHJldHVybnMgVFI6IE51bWJlciBkZcSfZXIgdmV5YSBudWxsXG4gICAgICogICAgICAgICAgRU46IE51bWJlciB2YWx1ZSBvciBudWxsXG4gICAgICovXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBudW1iZXIgfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuICAgICAgICAvLyBUUjogWmF0ZW4gbnVtYmVyIGlzZSBkaXJla3Qga3VsbGFuXG4gICAgICAgIC8vIEVOOiBVc2UgZGlyZWN0bHkgaWYgYWxyZWFkeSBudW1iZXJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgICBpZiAoaXNOYU4ocmF3KSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UocmF3KS5zdWNjZXNzID8gcmF3IDogbnVsbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBTdHJpbmcgaXNlIHBhcnNlIGV0XG4gICAgICAgIC8vIEVOOiBQYXJzZSBpZiBzdHJpbmdcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICAvLyBUUjogVMO8cmvDp2UgZm9ybWF0IGRlc3RlxJ9pICh2aXJnw7xsw7wgbm9rdGF5YSDDp2V2aXIpXG4gICAgICAgICAgICAvLyBFTjogVHVya2lzaCBmb3JtYXQgc3VwcG9ydCAoY29udmVydCBjb21tYSB0byBkb3QpXG4gICAgICAgICAgICBjb25zdCBub3JtYWxpemVkID0gcmF3LnJlcGxhY2UoJywnLCAnLicpLnJlcGxhY2UoL1xccy9nLCAnJyk7XG4gICAgICAgICAgICBjb25zdCBudW0gPSBwYXJzZUZsb2F0KG5vcm1hbGl6ZWQpO1xuXG4gICAgICAgICAgICBpZiAoaXNOYU4obnVtKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UobnVtKS5zdWNjZXNzID8gbnVtIDogbnVsbDtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBTYXnEsXnEsSBBUEkvZXhwb3J0IGnDp2luIGhhesSxcmxhci5cbiAgICAgKiBIZXIgemFtYW4gbnVtYmVyIG9sYXJhayBkw7ZuZXIsIGZvcm1hdGxhbWEgeWFwxLFsbWF6LlxuICAgICAqXG4gICAgICogRU46IFByZXBhcmVzIG51bWJlciBmb3IgQVBJL2V4cG9ydC5cbiAgICAgKiBBbHdheXMgcmV0dXJucyBhcyBudW1iZXIsIG5vIGZvcm1hdHRpbmcgYXBwbGllZC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGV4cG9ydFxuICAgICAqIEByZXR1cm5zIFRSOiBOdW1iZXIgdmV5YSBudWxsXG4gICAgICogICAgICAgICAgRU46IE51bWJlciBvciBudWxsXG4gICAgICovXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IG51bWJlciB8IG51bGwpOiBudW1iZXIgfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHZhbHVlO1xuICAgIH1cbn0iXX0=