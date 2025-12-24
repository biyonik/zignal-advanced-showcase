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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibnVtYmVyLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvbnVtYmVyLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBNEV6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQThDRztBQUNILE1BQU0sT0FBTyxXQUFZLFNBQVEsU0FBaUI7SUFpQmpCO0lBaEJwQixJQUFJLEdBQUcsUUFBUSxDQUFDO0lBQ3pCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQTRCLEVBQUU7UUFFdkQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUF3QjtJQUczRCxDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ0gsTUFBTTtRQUNGLElBQUksSUFBSSxHQUFHLENBQUMsQ0FBQyxNQUFNLENBQUM7WUFDaEIsa0JBQWtCLEVBQUUsQ0FBQyxDQUFDLFNBQVMsQ0FBQztZQUNoQyxjQUFjLEVBQUUsQ0FBQyxDQUFDLFVBQVUsQ0FBQztTQUNoQyxDQUFDLENBQUM7UUFFSCx3QkFBd0I7UUFDeEIsb0JBQW9CO1FBQ3BCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQztZQUN0QixJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsZ0JBQWdCLENBQUMsQ0FBQyxDQUFDO1FBQ3pDLENBQUM7UUFFRCw0QkFBNEI7UUFDNUIsNEJBQTRCO1FBQzVCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVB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QUMsQ0FBQztZQUVuQyxJQUFJLEtBQUssQ0FBQyxHQUFHLENBQUM7Z0JBQUUsT0FBTyxJQUFJLENBQUM7WUFDNUIsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7UUFDN0QsQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFFBQVEsQ0FBQyxLQUFvQjtRQUNsQyxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcclxuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcclxuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBTYXnEsXNhbCBkZcSfZXIgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBOdW1iZXJGaWVsZCBzxLFuxLFmxLEuXHJcbiAqIFRhbSBzYXnEsSB2ZSBvbmRhbMSxa2zEsSBzYXnEsWxhciBpw6dpbiBrdWxsYW7EsWxhYmlsaXIuXHJcbiAqXHJcbiAqIEVOOiBOdW1iZXJGaWVsZCBjbGFzcyB1c2VkIGZvciBudW1lcmljIHZhbHVlIGlucHV0LlxyXG4gKiBDYW4gYmUgdXNlZCBmb3IgaW50ZWdlcnMgYW5kIGRlY2ltYWwgbnVtYmVycy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBOdW1iZXJGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxyXG4gKiBTYXnEsXNhbCBkZcSfZXIgc8SxbsSxcmxhcsSxIHZlIGZvcm1hdCBheWFybGFyxLEgacOnZXJpci5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgTnVtYmVyRmllbGQuXHJcbiAqIENvbnRhaW5zIG51bWVyaWMgdmFsdWUgbGltaXRzIGFuZCBmb3JtYXQgc2V0dGluZ3MuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIE51bWJlckZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWluaW11bSBkZcSfZXIuIERlxJ9lciBidW5kYW4ga8O8w6fDvGsgb2xhbWF6LlxyXG4gICAgICogRU46IE1pbmltdW0gdmFsdWUuIFZhbHVlIGNhbm5vdCBiZSBsZXNzIHRoYW4gdGhpcy5cclxuICAgICAqL1xyXG4gICAgbWluPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1ha3NpbXVtIGRlxJ9lci4gRGXEn2VyIGJ1bmRhbiBiw7x5w7xrIG9sYW1hei5cclxuICAgICAqIEVOOiBNYXhpbXVtIHZhbHVlLiBWYWx1ZSBjYW5ub3QgYmUgZ3JlYXRlciB0aGFuIHRoaXMuXHJcbiAgICAgKi9cclxuICAgIG1heD86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYWRlY2UgdGFtIHNhecSxIGthYnVsIGVkaWxzaW4gbWk/XHJcbiAgICAgKiBFTjogU2hvdWxkIG9ubHkgaW50ZWdlcnMgYmUgYWNjZXB0ZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBpbnRlZ2VyPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYWRlY2UgcG96aXRpZiBkZcSfZXJsZXIga2FidWwgZWRpbHNpbiBtaT9cclxuICAgICAqIEVOOiBTaG91bGQgb25seSBwb3NpdGl2ZSB2YWx1ZXMgYmUgYWNjZXB0ZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBwb3NpdGl2ZT86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2FkZWNlIG5lZ2F0aWYgZGXEn2VybGVyIGthYnVsIGVkaWxzaW4gbWk/XHJcbiAgICAgKiBFTjogU2hvdWxkIG9ubHkgbmVnYXRpdmUgdmFsdWVzIGJlIGFjY2VwdGVkP1xyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgbmVnYXRpdmU/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE9uZGFsxLFrIGJhc2FtYWsgc2F5xLFzxLEgKGfDtnN0ZXJpbSBpw6dpbikuXHJcbiAgICAgKiBFTjogTnVtYmVyIG9mIGRlY2ltYWwgcGxhY2VzIChmb3IgZGlzcGxheSkuXHJcbiAgICAgKiBAZGVmYXVsdCAyXHJcbiAgICAgKi9cclxuICAgIGRlY2ltYWxzPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEFydMSxxZ8vYXphbMSxxZ8gbWlrdGFyxLEgKHN0ZXAgYXR0cmlidXRlIGnDp2luKS5cclxuICAgICAqIEVOOiBJbmNyZW1lbnQvZGVjcmVtZW50IGFtb3VudCAoZm9yIHN0ZXAgYXR0cmlidXRlKS5cclxuICAgICAqL1xyXG4gICAgc3RlcD86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYXnEsSBmb3JtYXTEsSBpw6dpbiBsb2NhbGUgKHRyLVRSLCBlbi1VUyB2Yi4pLlxyXG4gICAgICogRU46IExvY2FsZSBmb3IgbnVtYmVyIGZvcm1hdHRpbmcgKHRyLVRSLCBlbi1VUywgZXRjLikuXHJcbiAgICAgKiBAZGVmYXVsdCAndHItVFInXHJcbiAgICAgKi9cclxuICAgIGxvY2FsZT86IHN0cmluZztcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBTYXnEsXNhbCBkZcSfZXIgZ2lyacWfaSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXHJcbiAqXHJcbiAqIERlc3Rla2xlbmVuIHZhbGlkYXN5b24ga3VyYWxsYXLEsTpcclxuICogLSBgcmVxdWlyZWRgOiBab3J1bmx1IGFsYW4ga29udHJvbMO8XHJcbiAqIC0gYG1pbmA6IE1pbmltdW0gZGXEn2VyIHPEsW7EsXLEsVxyXG4gKiAtIGBtYXhgOiBNYWtzaW11bSBkZcSfZXIgc8SxbsSxcsSxXHJcbiAqIC0gYGludGVnZXJgOiBTYWRlY2UgdGFtIHNhecSxXHJcbiAqIC0gYHBvc2l0aXZlYDogU2FkZWNlIHBveml0aWZcclxuICogLSBgbmVnYXRpdmVgOiBTYWRlY2UgbmVnYXRpZlxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBudW1lcmljIHZhbHVlIGlucHV0LlxyXG4gKlxyXG4gKiBTdXBwb3J0ZWQgdmFsaWRhdGlvbiBydWxlczpcclxuICogLSBgcmVxdWlyZWRgOiBSZXF1aXJlZCBmaWVsZCBjaGVja1xyXG4gKiAtIGBtaW5gOiBNaW5pbXVtIHZhbHVlIGxpbWl0XHJcbiAqIC0gYG1heGA6IE1heGltdW0gdmFsdWUgbGltaXRcclxuICogLSBgaW50ZWdlcmA6IEludGVnZXIgb25seVxyXG4gKiAtIGBwb3NpdGl2ZWA6IFBvc2l0aXZlIG9ubHlcclxuICogLSBgbmVnYXRpdmVgOiBOZWdhdGl2ZSBvbmx5XHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQgc2F5xLEgYWxhbsSxXHJcbiAqIGNvbnN0IGFnZUZpZWxkID0gbmV3IE51bWJlckZpZWxkKCdhZ2UnLCAnWWHFnycsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBtaW46IDAsXHJcbiAqICAgbWF4OiAxNTAsXHJcbiAqICAgaW50ZWdlcjogdHJ1ZVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gT25kYWzEsWtsxLEgZml5YXQgYWxhbsSxXHJcbiAqIGNvbnN0IHByaWNlRmllbGQgPSBuZXcgTnVtYmVyRmllbGQoJ3ByaWNlJywgJ0ZpeWF0Jywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxyXG4gKiAgIG1pbjogMCxcclxuICogICBwb3NpdGl2ZTogdHJ1ZSxcclxuICogICBkZWNpbWFsczogMlxyXG4gKiB9KTtcclxuICpcclxuICogLy8gWcO8emRlIGFsYW7EsVxyXG4gKiBjb25zdCByYXRlRmllbGQgPSBuZXcgTnVtYmVyRmllbGQoJ3JhdGUnLCAnT3JhbicsIHtcclxuICogICBtaW46IDAsXHJcbiAqICAgbWF4OiAxMDAsXHJcbiAqICAgc3RlcDogMC4xXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBOdW1iZXJGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxudW1iZXI+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAnbnVtYmVyJztcclxuICAgIC8qKlxyXG4gICAgICogVFI6IE51bWJlckZpZWxkIGNvbnN0cnVjdG9yJ8SxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBOdW1iZXJGaWVsZCBjb25zdHJ1Y3Rvci5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBOdW1iZXInYSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IE51bWJlci1zcGVjaWZpYyBjb25maWd1cmF0aW9uIG9wdGlvbnNcclxuICAgICAqL1xyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogTnVtYmVyRmllbGRDb25maWcgPSB7fVxyXG4gICAgKSB7XHJcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F5xLFzYWwgdmFsaWRhc3lvbiBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cclxuICAgICAqIENvbmZpZydkZWtpIGF5YXJsYXJhIGfDtnJlIGRpbmFtaWsgb2xhcmFrIHZhbGlkYXN5b24ga3VyYWxsYXLEsSBla2xlci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBudW1lcmljIHZhbGlkYXRpb24uXHJcbiAgICAgKiBEeW5hbWljYWxseSBhZGRzIHZhbGlkYXRpb24gcnVsZXMgYmFzZWQgb24gY29uZmlnIHNldHRpbmdzLlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgbnVtYmVyIMWfZW1hc8SxXHJcbiAgICAgKiAgICAgICAgICBFTjogQ29uZmlndXJlZCBab2QgbnVtYmVyIHNjaGVtYVxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPG51bWJlcj4ge1xyXG4gICAgICAgIGxldCBiYXNlID0gei5udW1iZXIoe1xyXG4gICAgICAgICAgICBpbnZhbGlkX3R5cGVfZXJyb3I6IHQoJ2ludmFsaWQnKSxcclxuICAgICAgICAgICAgcmVxdWlyZWRfZXJyb3I6IHQoJ3JlcXVpcmVkJyksXHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBUYW0gc2F5xLEga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IEludGVnZXIgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcuaW50ZWdlcikge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5pbnQodCgnbnVtYmVyLmludGVnZXInKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogUG96aXRpZiBzYXnEsSBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogUG9zaXRpdmUgbnVtYmVyIGNoZWNrXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnBvc2l0aXZlKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnBvc2l0aXZlKHQoJ251bWJlci5wb3NpdGl2ZScpKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBOZWdhdGlmIHNhecSxIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBOZWdhdGl2ZSBudW1iZXIgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubmVnYXRpdmUpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubmVnYXRpdmUodCgnbnVtYmVyLm5lZ2F0aXZlJykpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IE1pbmltdW0gZGXEn2VyIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBNaW5pbXVtIHZhbHVlIGNoZWNrXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1pbiAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1pbih0aGlzLmNvbmZpZy5taW4sIHQoJ251bWJlci5taW4nLCB7IG1pbjogdGhpcy5jb25maWcubWluIH0pKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSBkZcSfZXIga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IE1heGltdW0gdmFsdWUgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4ICE9PSB1bmRlZmluZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KFxyXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWF4LFxyXG4gICAgICAgICAgICAgICAgdCgnbnVtYmVyLm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXggfSlcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F5xLF5xLEga3VsbGFuxLFjxLEgZG9zdHUgZm9ybWF0dGEgZ8O2c3RlcmlyLlxyXG4gICAgICogTG9jYWxlIGF5YXLEsW5hIGfDtnJlIGJpbmxpayBheXJhY8SxIHZlIG9uZGFsxLFrIGfDtnN0ZXJpbWkgeWFwYXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IERpc3BsYXlzIG51bWJlciBpbiB1c2VyLWZyaWVuZGx5IGZvcm1hdC5cclxuICAgICAqIEFwcGxpZXMgdGhvdXNhbmQgc2VwYXJhdG9ycyBhbmQgZGVjaW1hbCBkaXNwbGF5IGJhc2VkIG9uIGxvY2FsZSBzZXR0aW5nLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBHw7ZzdGVyaWxlY2VrIGRlxJ9lclxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcclxuICAgICAqIEByZXR1cm5zIFRSOiBGb3JtYXRsYW5txLHFnyBzYXnEsSBzdHJpbmcnaVxyXG4gICAgICogICAgICAgICAgRU46IEZvcm1hdHRlZCBudW1iZXIgc3RyaW5nXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IG51bWJlciB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSByZXR1cm4gJy0nO1xyXG5cclxuICAgICAgICBjb25zdCBsb2NhbGUgPSB0aGlzLmNvbmZpZy5sb2NhbGUgPz8gJ3RyLVRSJztcclxuICAgICAgICBjb25zdCBkZWNpbWFscyA9IHRoaXMuY29uZmlnLmRlY2ltYWxzID8/IDI7XHJcblxyXG4gICAgICAgIHJldHVybiBuZXcgSW50bC5OdW1iZXJGb3JtYXQobG9jYWxlLCB7XHJcbiAgICAgICAgICAgIG1pbmltdW1GcmFjdGlvbkRpZ2l0czogdGhpcy5jb25maWcuaW50ZWdlciA/IDAgOiB1bmRlZmluZWQsXHJcbiAgICAgICAgICAgIG1heGltdW1GcmFjdGlvbkRpZ2l0czogdGhpcy5jb25maWcuaW50ZWdlciA/IDAgOiBkZWNpbWFscyxcclxuICAgICAgICB9KS5mb3JtYXQodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IETEscWfIGtheW5ha3RhbiBnZWxlbiB2ZXJpeWkgbnVtYmVyJ2EgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogU3RyaW5nIGRlxJ9lcmxlciBwYXJzZSBlZGlsaXIsIHZpcmfDvGwgbm9rdGEneWEgw6dldnJpbGlyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHRvIG51bWJlci5cclxuICAgICAqIFN0cmluZyB2YWx1ZXMgYXJlIHBhcnNlZCwgY29tbWEgaXMgY29udmVydGVkIHRvIGRvdC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhXHJcbiAgICAgKiBAcmV0dXJucyBUUjogTnVtYmVyIGRlxJ9lciB2ZXlhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBOdW1iZXIgdmFsdWUgb3IgbnVsbFxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IG51bWJlciB8IG51bGwge1xyXG4gICAgICAgIGlmIChyYXcgPT0gbnVsbCkgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgICAgIC8vIFRSOiBaYXRlbiBudW1iZXIgaXNlIGRpcmVrdCBrdWxsYW5cclxuICAgICAgICAvLyBFTjogVXNlIGRpcmVjdGx5IGlmIGFscmVhZHkgbnVtYmVyXHJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdudW1iZXInKSB7XHJcbiAgICAgICAgICAgIGlmIChpc05hTihyYXcpKSByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKHJhdykuc3VjY2VzcyA/IHJhdyA6IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogU3RyaW5nIGlzZSBwYXJzZSBldFxyXG4gICAgICAgIC8vIEVOOiBQYXJzZSBpZiBzdHJpbmdcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcclxuICAgICAgICAgICAgLy8gVFI6IFTDvHJrw6dlIGZvcm1hdCBkZXN0ZcSfaSAodmlyZ8O8bMO8IG5va3RheWEgw6dldmlyKVxyXG4gICAgICAgICAgICAvLyBFTjogVHVya2lzaCBmb3JtYXQgc3VwcG9ydCAoY29udmVydCBjb21tYSB0byBkb3QpXHJcbiAgICAgICAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSByYXcucmVwbGFjZSgnLCcsICcuJykucmVwbGFjZSgvXFxzL2csICcnKTtcclxuICAgICAgICAgICAgY29uc3QgbnVtID0gcGFyc2VGbG9hdChub3JtYWxpemVkKTtcclxuXHJcbiAgICAgICAgICAgIGlmIChpc05hTihudW0pKSByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKG51bSkuc3VjY2VzcyA/IG51bSA6IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYXnEsXnEsSBBUEkvZXhwb3J0IGnDp2luIGhhesSxcmxhci5cclxuICAgICAqIEhlciB6YW1hbiBudW1iZXIgb2xhcmFrIGTDtm5lciwgZm9ybWF0bGFtYSB5YXDEsWxtYXouXHJcbiAgICAgKlxyXG4gICAgICogRU46IFByZXBhcmVzIG51bWJlciBmb3IgQVBJL2V4cG9ydC5cclxuICAgICAqIEFsd2F5cyByZXR1cm5zIGFzIG51bWJlciwgbm8gZm9ybWF0dGluZyBhcHBsaWVkLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgZGXEn2VyXHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gZXhwb3J0XHJcbiAgICAgKiBAcmV0dXJucyBUUjogTnVtYmVyIHZleWEgbnVsbFxyXG4gICAgICogICAgICAgICAgRU46IE51bWJlciBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHRvRXhwb3J0KHZhbHVlOiBudW1iZXIgfCBudWxsKTogbnVtYmVyIHwgbnVsbCB7XHJcbiAgICAgICAgcmV0dXJuIHZhbHVlO1xyXG4gICAgfVxyXG59Il19