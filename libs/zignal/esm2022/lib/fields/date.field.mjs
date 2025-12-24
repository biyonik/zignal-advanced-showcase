import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Tarih değerleri için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `min`: Minimum tarih sınırı
 * - `max`: Maksimum tarih sınırı
 * - `minToday`: Bugün veya sonrası
 * - `maxToday`: Bugün veya öncesi
 *
 * EN: Zignal field implementation for date values.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `min`: Minimum date limit
 * - `max`: Maximum date limit
 * - `minToday`: Today or later
 * - `maxToday`: Today or earlier
 *
 * @example
 * ```typescript
 * // Doğum tarihi (geçmişte olmalı)
 * const birthDate = new DateField('birthDate', 'Doğum Tarihi', {
 *   required: true,
 *   maxToday: true
 * });
 *
 * // Randevu tarihi (gelecekte olmalı)
 * const appointmentDate = new DateField('appointmentDate', 'Randevu Tarihi', {
 *   required: true,
 *   minToday: true
 * });
 *
 * // Belirli tarih aralığı
 * const eventDate = new DateField('eventDate', 'Etkinlik Tarihi', {
 *   min: new Date('2024-01-01'),
 *   max: new Date('2024-12-31')
 * });
 * ```
 */
export class DateField extends BaseField {
    config;
    type = 'date';
    /**
     * TR: DateField constructor'ı.
     *
     * EN: DateField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Date'e özgü yapılandırma seçenekleri
     *                 EN: Date-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Tarih validasyonu için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * EN: Creates Zod schema for date validation.
     * Dynamically adds validation rules based on config settings.
     *
     * @returns TR: Yapılandırılmış Zod date şeması
     *          EN: Configured Zod date schema
     */
    schema() {
        let base = z.date({
            invalid_type_error: t('date.invalid'),
            required_error: t('required'),
        });
        // TR: Minimum tarih kontrolü
        // EN: Minimum date check
        const minDate = this.config.minToday
            ? this.getStartOfDay(new Date())
            : this.config.min;
        if (minDate) {
            base = base.min(minDate, t('date.min', { min: this.formatDate(minDate) }));
        }
        // TR: Maksimum tarih kontrolü
        // EN: Maximum date check
        const maxDate = this.config.maxToday
            ? this.getEndOfDay(new Date())
            : this.config.max;
        if (maxDate) {
            base = base.max(maxDate, t('date.max', { max: this.formatDate(maxDate) }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Tarihi kullanıcı dostu formatta gösterir.
     * Locale ayarına göre formatlar.
     *
     * EN: Displays date in user-friendly format.
     * Formats according to locale setting.
     *
     * @param value - TR: Gösterilecek tarih
     *                EN: Date to display
     * @returns TR: Formatlanmış tarih string'i
     *          EN: Formatted date string
     */
    present(value) {
        if (value == null)
            return '-';
        const locale = this.config.locale ?? 'tr-TR';
        const format = this.config.format ?? {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        };
        return new Intl.DateTimeFormat(locale, format).format(value);
    }
    /**
     * TR: Tarihi API/export için ISO string formatına dönüştürür.
     *
     * EN: Converts date to ISO string format for API/export.
     *
     * @param value - TR: Export edilecek tarih
     *                EN: Date to export
     * @returns TR: ISO 8601 formatında string veya null
     *          EN: ISO 8601 format string or null
     */
    toExport(value) {
        return value?.toISOString() ?? null;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi Date objesine dönüştürür.
     * ISO string, timestamp ve Excel serial date formatlarını destekler.
     *
     * EN: Converts data from external source to Date object.
     * Supports ISO string, timestamp, and Excel serial date formats.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Date objesi veya null
     *          EN: Date object or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten Date ise direkt kullan
        // EN: Use directly if already Date
        if (raw instanceof Date) {
            return isNaN(raw.getTime()) ? null : raw;
        }
        // TR: String ise parse et (ISO 8601 veya locale format)
        // EN: Parse if string (ISO 8601 or locale format)
        if (typeof raw === 'string') {
            const date = new Date(raw);
            if (!isNaN(date.getTime())) {
                return this.schema().safeParse(date).success ? date : null;
            }
            // TR: Türkçe format desteği (DD.MM.YYYY)
            // EN: Turkish format support (DD.MM.YYYY)
            const trMatch = raw.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
            if (trMatch) {
                const [, dayStr, monthStr, yearStr] = trMatch;
                const day = parseInt(dayStr);
                const month = parseInt(monthStr) - 1;
                const year = parseInt(yearStr);
                const parsed = new Date(year, month, day);
                // TR: JavaScript'in otomatik tarih taşmasını (overflow) kontrol et
                // EN: Check for JavaScript's automatic date overflow
                // Örn: 32.01.2024 -> 01.02.2024 olur, bu geçersiz kabul edilmeli
                if (parsed.getDate() !== day ||
                    parsed.getMonth() !== month ||
                    parsed.getFullYear() !== year) {
                    return null;
                }
                if (!isNaN(parsed.getTime())) {
                    return this.schema().safeParse(parsed).success ? parsed : null;
                }
            }
            return null;
        }
        // TR: Sayı ise timestamp veya Excel serial date olarak dene
        // EN: Try as timestamp or Excel serial date if number
        if (typeof raw === 'number') {
            // TR: Excel serial date kontrolü (1900'den itibaren gün sayısı)
            // EN: Excel serial date check (days since 1900)
            if (raw > 0 && raw < 2958466) {
                // 2958466 = 31.12.9999
                const excelDate = this.excelSerialToDate(raw);
                if (excelDate) {
                    return this.schema().safeParse(excelDate).success ? excelDate : null;
                }
            }
            // TR: Unix timestamp (milisaniye)
            // EN: Unix timestamp (milliseconds)
            const date = new Date(raw);
            if (!isNaN(date.getTime())) {
                return this.schema().safeParse(date).success ? date : null;
            }
            return null;
        }
        return null;
    }
    /**
     * TR: Excel serial date'i JavaScript Date'e dönüştürür.
     * Excel'de tarihler 1 Ocak 1900'den itibaren gün sayısı olarak tutulur.
     *
     * EN: Converts Excel serial date to JavaScript Date.
     * Excel stores dates as number of days since January 1, 1900.
     *
     * @param serial - TR: Excel serial date değeri
     *                 EN: Excel serial date value
     * @returns TR: Date objesi veya null
     *          EN: Date object or null
     * @private
     */
    excelSerialToDate(serial) {
        // TR: Excel'in 1900 yılı leap year bug'ı için düzeltme
        // EN: Correction for Excel's 1900 leap year bug
        const excelEpoch = new Date(1899, 11, 30);
        const days = Math.floor(serial);
        const date = new Date(excelEpoch.getTime() + days * 24 * 60 * 60 * 1000);
        return isNaN(date.getTime()) ? null : date;
    }
    /**
     * TR: Günün başlangıcını (00:00:00) döndürür.
     *
     * EN: Returns start of day (00:00:00).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Günün başlangıcı
     *          EN: Start of day
     * @private
     */
    getStartOfDay(date) {
        const result = new Date(date);
        result.setHours(0, 0, 0, 0);
        return result;
    }
    /**
     * TR: Günün sonunu (23:59:59.999) döndürür.
     *
     * EN: Returns end of day (23:59:59.999).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Günün sonu
     *          EN: End of day
     * @private
     */
    getEndOfDay(date) {
        const result = new Date(date);
        result.setHours(23, 59, 59, 999);
        return result;
    }
    /**
     * TR: Tarihi basit formatta string'e çevirir (hata mesajları için).
     *
     * EN: Converts date to simple format string (for error messages).
     *
     * @param date - TR: Tarih
     *               EN: Date
     * @returns TR: Formatlanmış string
     *          EN: Formatted string
     * @private
     */
    formatDate(date) {
        return new Intl.DateTimeFormat(this.config.locale ?? 'tr-TR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        }).format(date);
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGF0ZS5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2RhdGUuZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUErRHpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F1Q0c7QUFDSCxNQUFNLE9BQU8sU0FBVSxTQUFRLFNBQWU7SUFpQmI7SUFoQnBCLElBQUksR0FBRyxNQUFNLENBQUM7SUFDdkI7Ozs7Ozs7Ozs7O09BV0c7SUFDSCxZQUNJLElBQVksRUFDWixLQUFhLEVBQ1ksU0FBMEIsRUFBRTtRQUVyRCxLQUFLLENBQUMsSUFBSSxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsQ0FBQztRQUZGLFdBQU0sR0FBTixNQUFNLENBQXNCO0lBR3pELENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSCxNQUFNO1FBQ0YsSUFBSSxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQztZQUNkLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxjQUFjLENBQUM7WUFDckMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsNkJBQTZCO1FBQzdCLHlCQUF5QjtRQUN6QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFFBQVE7WUFDaEMsQ0FBQyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztZQUNoQyxDQUFDLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUM7UUFFdEIsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNWLElBQUksR0FBRyxJQUFJLENBQUMsR0FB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QUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzVCLE9BQU8sTUFBTSxDQUFDO0lBQ2xCLENBQUM7SUFFRDs7Ozs7Ozs7OztPQVVHO0lBQ0ssV0FBVyxDQUFDLElBQVU7UUFDMUIsTUFBTSxNQUFNLEdBQUcsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDOUIsTUFBTSxDQUFDLFFBQVEsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUNqQyxPQUFPLE1BQU0sQ0FBQztJQUNsQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7T0FVRztJQUNLLFVBQVUsQ0FBQyxJQUFVO1FBQ3pCLE9BQU8sSUFBSSxJQUFJLENBQUMsY0FBYyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxJQUFJLE9BQU8sRUFBRTtZQUMxRCxHQUFHLEVBQUUsU0FBUztZQUNkLEtBQUssRUFBRSxTQUFTO1lBQ2hCLElBQUksRUFBRSxTQUFTO1NBQ2xCLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDcEIsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCB0IH0gZnJvbSAnLi4vY29yZSc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogVGFyaWggZGXEn2VybGVyaSBpw6dpbiBrdWxsYW7EsWxhbiBEYXRlRmllbGQgc8SxbsSxZsSxLlxyXG4gKiBEYXRlcGlja2VyIFVJIGJpbGXFn2VuaSBpbGUga3VsbGFuxLFsbWFrIMO8emVyZSB0YXNhcmxhbm3EscWfdMSxci5cclxuICpcclxuICogRU46IERhdGVGaWVsZCBjbGFzcyB1c2VkIGZvciBkYXRlIHZhbHVlcy5cclxuICogRGVzaWduZWQgdG8gYmUgdXNlZCB3aXRoIGRhdGVwaWNrZXIgVUkgY29tcG9uZW50LlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IERhdGVGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxyXG4gKiBUYXJpaCBzxLFuxLFybGFyxLEgdmUgZm9ybWF0IGF5YXJsYXLEsSBpw6dlcmlyLlxyXG4gKlxyXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBEYXRlRmllbGQuXHJcbiAqIENvbnRhaW5zIGRhdGUgbGltaXRzIGFuZCBmb3JtYXQgc2V0dGluZ3MuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIERhdGVGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1pbmltdW0gdGFyaWguIEJ1IHRhcmlodGVuIMO2bmNla2kgdGFyaWhsZXIga2FidWwgZWRpbG1lei5cclxuICAgICAqIEVOOiBNaW5pbXVtIGRhdGUuIERhdGVzIGJlZm9yZSB0aGlzIGFyZSBub3QgYWNjZXB0ZWQuXHJcbiAgICAgKi9cclxuICAgIG1pbj86IERhdGU7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWFrc2ltdW0gdGFyaWguIEJ1IHRhcmlodGVuIHNvbnJha2kgdGFyaWhsZXIga2FidWwgZWRpbG1lei5cclxuICAgICAqIEVOOiBNYXhpbXVtIGRhdGUuIERhdGVzIGFmdGVyIHRoaXMgYXJlIG5vdCBhY2NlcHRlZC5cclxuICAgICAqL1xyXG4gICAgbWF4PzogRGF0ZTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHw7ZzdGVyaW0gZm9ybWF0xLEuIEludGwuRGF0ZVRpbWVGb3JtYXQgb3B0aW9ucy5cclxuICAgICAqIEVOOiBEaXNwbGF5IGZvcm1hdC4gSW50bC5EYXRlVGltZUZvcm1hdCBvcHRpb25zLlxyXG4gICAgICogQGRlZmF1bHQgeyBkYXk6ICcyLWRpZ2l0JywgbW9udGg6ICcyLWRpZ2l0JywgeWVhcjogJ251bWVyaWMnIH1cclxuICAgICAqL1xyXG4gICAgZm9ybWF0PzogSW50bC5EYXRlVGltZUZvcm1hdE9wdGlvbnM7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTG9jYWxlIGF5YXLEsSAodHItVFIsIGVuLVVTIHZiLikuXHJcbiAgICAgKiBFTjogTG9jYWxlIHNldHRpbmcgKHRyLVRSLCBlbi1VUywgZXRjLikuXHJcbiAgICAgKiBAZGVmYXVsdCAndHItVFInXHJcbiAgICAgKi9cclxuICAgIGxvY2FsZT86IHN0cmluZztcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCdWfDvG7DvG4gdGFyaWhpIG1pbmltdW0gb2xhcmFrIGt1bGxhbsSxbHPEsW4gbcSxP1xyXG4gICAgICogRU46IFNob3VsZCB0b2RheSdzIGRhdGUgYmUgdXNlZCBhcyBtaW5pbXVtP1xyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgbWluVG9kYXk/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJ1Z8O8bsO8biB0YXJpaGkgbWFrc2ltdW0gb2xhcmFrIGt1bGxhbsSxbHPEsW4gbcSxP1xyXG4gICAgICogRU46IFNob3VsZCB0b2RheSdzIGRhdGUgYmUgdXNlZCBhcyBtYXhpbXVtP1xyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgbWF4VG9kYXk/OiBib29sZWFuO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFRhcmloIGRlxJ9lcmxlcmkgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XHJcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxyXG4gKiAtIGBtaW5gOiBNaW5pbXVtIHRhcmloIHPEsW7EsXLEsVxyXG4gKiAtIGBtYXhgOiBNYWtzaW11bSB0YXJpaCBzxLFuxLFyxLFcclxuICogLSBgbWluVG9kYXlgOiBCdWfDvG4gdmV5YSBzb25yYXPEsVxyXG4gKiAtIGBtYXhUb2RheWA6IEJ1Z8O8biB2ZXlhIMO2bmNlc2lcclxuICpcclxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgZGF0ZSB2YWx1ZXMuXHJcbiAqXHJcbiAqIFN1cHBvcnRlZCB2YWxpZGF0aW9uIHJ1bGVzOlxyXG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXHJcbiAqIC0gYG1pbmA6IE1pbmltdW0gZGF0ZSBsaW1pdFxyXG4gKiAtIGBtYXhgOiBNYXhpbXVtIGRhdGUgbGltaXRcclxuICogLSBgbWluVG9kYXlgOiBUb2RheSBvciBsYXRlclxyXG4gKiAtIGBtYXhUb2RheWA6IFRvZGF5IG9yIGVhcmxpZXJcclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiAvLyBEb8SfdW0gdGFyaWhpIChnZcOnbWnFn3RlIG9sbWFsxLEpXHJcbiAqIGNvbnN0IGJpcnRoRGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2JpcnRoRGF0ZScsICdEb8SfdW0gVGFyaWhpJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxyXG4gKiAgIG1heFRvZGF5OiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBSYW5kZXZ1IHRhcmloaSAoZ2VsZWNla3RlIG9sbWFsxLEpXHJcbiAqIGNvbnN0IGFwcG9pbnRtZW50RGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2FwcG9pbnRtZW50RGF0ZScsICdSYW5kZXZ1IFRhcmloaScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBtaW5Ub2RheTogdHJ1ZVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gQmVsaXJsaSB0YXJpaCBhcmFsxLHEn8SxXHJcbiAqIGNvbnN0IGV2ZW50RGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2V2ZW50RGF0ZScsICdFdGtpbmxpayBUYXJpaGknLCB7XHJcbiAqICAgbWluOiBuZXcgRGF0ZSgnMjAyNC0wMS0wMScpLFxyXG4gKiAgIG1heDogbmV3IERhdGUoJzIwMjQtMTItMzEnKVxyXG4gKiB9KTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgRGF0ZUZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPERhdGU+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAnZGF0ZSc7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEYXRlRmllbGQgY29uc3RydWN0b3InxLEuXHJcbiAgICAgKlxyXG4gICAgICogRU46IERhdGVGaWVsZCBjb25zdHJ1Y3Rvci5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBEYXRlJ2Ugw7Z6Z8O8IHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaVxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBEYXRlLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xyXG4gICAgICovXHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBEYXRlRmllbGRDb25maWcgPSB7fVxyXG4gICAgKSB7XHJcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVGFyaWggdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBDb25maWcnZGVraSBheWFybGFyYSBnw7ZyZSBkaW5hbWlrIG9sYXJhayB2YWxpZGFzeW9uIGt1cmFsbGFyxLEgZWtsZXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENyZWF0ZXMgWm9kIHNjaGVtYSBmb3IgZGF0ZSB2YWxpZGF0aW9uLlxyXG4gICAgICogRHluYW1pY2FsbHkgYWRkcyB2YWxpZGF0aW9uIHJ1bGVzIGJhc2VkIG9uIGNvbmZpZyBzZXR0aW5ncy5cclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogWWFwxLFsYW5kxLFyxLFsbcSxxZ8gWm9kIGRhdGUgxZ9lbWFzxLFcclxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBkYXRlIHNjaGVtYVxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPERhdGU+IHtcclxuICAgICAgICBsZXQgYmFzZSA9IHouZGF0ZSh7XHJcbiAgICAgICAgICAgIGludmFsaWRfdHlwZV9lcnJvcjogdCgnZGF0ZS5pbnZhbGlkJyksXHJcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvLyBUUjogTWluaW11bSB0YXJpaCBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTWluaW11bSBkYXRlIGNoZWNrXHJcbiAgICAgICAgY29uc3QgbWluRGF0ZSA9IHRoaXMuY29uZmlnLm1pblRvZGF5XHJcbiAgICAgICAgICAgID8gdGhpcy5nZXRTdGFydE9mRGF5KG5ldyBEYXRlKCkpXHJcbiAgICAgICAgICAgIDogdGhpcy5jb25maWcubWluO1xyXG5cclxuICAgICAgICBpZiAobWluRGF0ZSkge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5taW4obWluRGF0ZSwgdCgnZGF0ZS5taW4nLCB7IG1pbjogdGhpcy5mb3JtYXREYXRlKG1pbkRhdGUpIH0pKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSB0YXJpaCBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTWF4aW11bSBkYXRlIGNoZWNrXHJcbiAgICAgICAgY29uc3QgbWF4RGF0ZSA9IHRoaXMuY29uZmlnLm1heFRvZGF5XHJcbiAgICAgICAgICAgID8gdGhpcy5nZXRFbmRPZkRheShuZXcgRGF0ZSgpKVxyXG4gICAgICAgICAgICA6IHRoaXMuY29uZmlnLm1heDtcclxuXHJcbiAgICAgICAgaWYgKG1heERhdGUpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KG1heERhdGUsIHQoJ2RhdGUubWF4JywgeyBtYXg6IHRoaXMuZm9ybWF0RGF0ZShtYXhEYXRlKSB9KSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFRhcmloaSBrdWxsYW7EsWPEsSBkb3N0dSBmb3JtYXR0YSBnw7ZzdGVyaXIuXHJcbiAgICAgKiBMb2NhbGUgYXlhcsSxbmEgZ8O2cmUgZm9ybWF0bGFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBEaXNwbGF5cyBkYXRlIGluIHVzZXItZnJpZW5kbHkgZm9ybWF0LlxyXG4gICAgICogRm9ybWF0cyBhY2NvcmRpbmcgdG8gbG9jYWxlIHNldHRpbmcuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgdGFyaWhcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBEYXRlIHRvIGRpc3BsYXlcclxuICAgICAqIEByZXR1cm5zIFRSOiBGb3JtYXRsYW5txLHFnyB0YXJpaCBzdHJpbmcnaVxyXG4gICAgICogICAgICAgICAgRU46IEZvcm1hdHRlZCBkYXRlIHN0cmluZ1xyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBEYXRlIHwgbnVsbCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XHJcblxyXG4gICAgICAgIGNvbnN0IGxvY2FsZSA9IHRoaXMuY29uZmlnLmxvY2FsZSA/PyAndHItVFInO1xyXG4gICAgICAgIGNvbnN0IGZvcm1hdCA9IHRoaXMuY29uZmlnLmZvcm1hdCA/PyB7XHJcbiAgICAgICAgICAgIGRheTogJzItZGlnaXQnLFxyXG4gICAgICAgICAgICBtb250aDogJzItZGlnaXQnLFxyXG4gICAgICAgICAgICB5ZWFyOiAnbnVtZXJpYycsXHJcbiAgICAgICAgfTtcclxuXHJcbiAgICAgICAgcmV0dXJuIG5ldyBJbnRsLkRhdGVUaW1lRm9ybWF0KGxvY2FsZSwgZm9ybWF0KS5mb3JtYXQodmFsdWUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFRhcmloaSBBUEkvZXhwb3J0IGnDp2luIElTTyBzdHJpbmcgZm9ybWF0xLFuYSBkw7Zuw7zFn3TDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENvbnZlcnRzIGRhdGUgdG8gSVNPIHN0cmluZyBmb3JtYXQgZm9yIEFQSS9leHBvcnQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEV4cG9ydCBlZGlsZWNlayB0YXJpaFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IERhdGUgdG8gZXhwb3J0XHJcbiAgICAgKiBAcmV0dXJucyBUUjogSVNPIDg2MDEgZm9ybWF0xLFuZGEgc3RyaW5nIHZleWEgbnVsbFxyXG4gICAgICogICAgICAgICAgRU46IElTTyA4NjAxIGZvcm1hdCBzdHJpbmcgb3IgbnVsbFxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSB0b0V4cG9ydCh2YWx1ZTogRGF0ZSB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcclxuICAgICAgICByZXR1cm4gdmFsdWU/LnRvSVNPU3RyaW5nKCkgPz8gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIERhdGUgb2JqZXNpbmUgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogSVNPIHN0cmluZywgdGltZXN0YW1wIHZlIEV4Y2VsIHNlcmlhbCBkYXRlIGZvcm1hdGxhcsSxbsSxIGRlc3Rla2xlci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ29udmVydHMgZGF0YSBmcm9tIGV4dGVybmFsIHNvdXJjZSB0byBEYXRlIG9iamVjdC5cclxuICAgICAqIFN1cHBvcnRzIElTTyBzdHJpbmcsIHRpbWVzdGFtcCwgYW5kIEV4Y2VsIHNlcmlhbCBkYXRlIGZvcm1hdHMuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gdmVyaVxyXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YVxyXG4gICAgICogQHJldHVybnMgVFI6IERhdGUgb2JqZXNpIHZleWEgbnVsbFxyXG4gICAgICogICAgICAgICAgRU46IERhdGUgb2JqZWN0IG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBEYXRlIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgLy8gVFI6IFphdGVuIERhdGUgaXNlIGRpcmVrdCBrdWxsYW5cclxuICAgICAgICAvLyBFTjogVXNlIGRpcmVjdGx5IGlmIGFscmVhZHkgRGF0ZVxyXG4gICAgICAgIGlmIChyYXcgaW5zdGFuY2VvZiBEYXRlKSB7XHJcbiAgICAgICAgICAgIHJldHVybiBpc05hTihyYXcuZ2V0VGltZSgpKSA/IG51bGwgOiByYXc7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogU3RyaW5nIGlzZSBwYXJzZSBldCAoSVNPIDg2MDEgdmV5YSBsb2NhbGUgZm9ybWF0KVxyXG4gICAgICAgIC8vIEVOOiBQYXJzZSBpZiBzdHJpbmcgKElTTyA4NjAxIG9yIGxvY2FsZSBmb3JtYXQpXHJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShyYXcpO1xyXG4gICAgICAgICAgICBpZiAoIWlzTmFOKGRhdGUuZ2V0VGltZSgpKSkge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKGRhdGUpLnN1Y2Nlc3MgPyBkYXRlIDogbnVsbDtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gVFI6IFTDvHJrw6dlIGZvcm1hdCBkZXN0ZcSfaSAoREQuTU0uWVlZWSlcclxuICAgICAgICAgICAgLy8gRU46IFR1cmtpc2ggZm9ybWF0IHN1cHBvcnQgKERELk1NLllZWVkpXHJcbiAgICAgICAgICAgIGNvbnN0IHRyTWF0Y2ggPSByYXcubWF0Y2goL14oXFxkezJ9KVxcLihcXGR7Mn0pXFwuKFxcZHs0fSkkLyk7XHJcbiAgICAgICAgICAgIGlmICh0ck1hdGNoKSB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBbLCBkYXlTdHIsIG1vbnRoU3RyLCB5ZWFyU3RyXSA9IHRyTWF0Y2g7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBkYXkgPSBwYXJzZUludChkYXlTdHIpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgbW9udGggPSBwYXJzZUludChtb250aFN0cikgLSAxO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgeWVhciA9IHBhcnNlSW50KHllYXJTdHIpO1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcGFyc2VkID0gbmV3IERhdGUoeWVhciwgbW9udGgsIGRheSk7XHJcblxyXG4gICAgICAgICAgICAgICAgLy8gVFI6IEphdmFTY3JpcHQnaW4gb3RvbWF0aWsgdGFyaWggdGHFn21hc8SxbsSxIChvdmVyZmxvdykga29udHJvbCBldFxyXG4gICAgICAgICAgICAgICAgLy8gRU46IENoZWNrIGZvciBKYXZhU2NyaXB0J3MgYXV0b21hdGljIGRhdGUgb3ZlcmZsb3dcclxuICAgICAgICAgICAgICAgIC8vIMOWcm46IDMyLjAxLjIwMjQgLT4gMDEuMDIuMjAyNCBvbHVyLCBidSBnZcOnZXJzaXoga2FidWwgZWRpbG1lbGlcclxuICAgICAgICAgICAgICAgIGlmIChcclxuICAgICAgICAgICAgICAgICAgICBwYXJzZWQuZ2V0RGF0ZSgpICE9PSBkYXkgfHxcclxuICAgICAgICAgICAgICAgICAgICBwYXJzZWQuZ2V0TW9udGgoKSAhPT0gbW9udGggfHxcclxuICAgICAgICAgICAgICAgICAgICBwYXJzZWQuZ2V0RnVsbFllYXIoKSAhPT0geWVhclxyXG4gICAgICAgICAgICAgICAgKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgaWYgKCFpc05hTihwYXJzZWQuZ2V0VGltZSgpKSkge1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShwYXJzZWQpLnN1Y2Nlc3MgPyBwYXJzZWQgOiBudWxsO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBTYXnEsSBpc2UgdGltZXN0YW1wIHZleWEgRXhjZWwgc2VyaWFsIGRhdGUgb2xhcmFrIGRlbmVcclxuICAgICAgICAvLyBFTjogVHJ5IGFzIHRpbWVzdGFtcCBvciBFeGNlbCBzZXJpYWwgZGF0ZSBpZiBudW1iZXJcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ251bWJlcicpIHtcclxuICAgICAgICAgICAgLy8gVFI6IEV4Y2VsIHNlcmlhbCBkYXRlIGtvbnRyb2zDvCAoMTkwMCdkZW4gaXRpYmFyZW4gZ8O8biBzYXnEsXPEsSlcclxuICAgICAgICAgICAgLy8gRU46IEV4Y2VsIHNlcmlhbCBkYXRlIGNoZWNrIChkYXlzIHNpbmNlIDE5MDApXHJcbiAgICAgICAgICAgIGlmIChyYXcgPiAwICYmIHJhdyA8IDI5NTg0NjYpIHtcclxuICAgICAgICAgICAgICAgIC8vIDI5NTg0NjYgPSAzMS4xMi45OTk5XHJcbiAgICAgICAgICAgICAgICBjb25zdCBleGNlbERhdGUgPSB0aGlzLmV4Y2VsU2VyaWFsVG9EYXRlKHJhdyk7XHJcbiAgICAgICAgICAgICAgICBpZiAoZXhjZWxEYXRlKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKGV4Y2VsRGF0ZSkuc3VjY2VzcyA/IGV4Y2VsRGF0ZSA6IG51bGw7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIC8vIFRSOiBVbml4IHRpbWVzdGFtcCAobWlsaXNhbml5ZSlcclxuICAgICAgICAgICAgLy8gRU46IFVuaXggdGltZXN0YW1wIChtaWxsaXNlY29uZHMpXHJcbiAgICAgICAgICAgIGNvbnN0IGRhdGUgPSBuZXcgRGF0ZShyYXcpO1xyXG4gICAgICAgICAgICBpZiAoIWlzTmFOKGRhdGUuZ2V0VGltZSgpKSkge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKGRhdGUpLnN1Y2Nlc3MgPyBkYXRlIDogbnVsbDtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBFeGNlbCBzZXJpYWwgZGF0ZSdpIEphdmFTY3JpcHQgRGF0ZSdlIGTDtm7DvMWfdMO8csO8ci5cclxuICAgICAqIEV4Y2VsJ2RlIHRhcmlobGVyIDEgT2NhayAxOTAwJ2RlbiBpdGliYXJlbiBnw7xuIHNhecSxc8SxIG9sYXJhayB0dXR1bHVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyBFeGNlbCBzZXJpYWwgZGF0ZSB0byBKYXZhU2NyaXB0IERhdGUuXHJcbiAgICAgKiBFeGNlbCBzdG9yZXMgZGF0ZXMgYXMgbnVtYmVyIG9mIGRheXMgc2luY2UgSmFudWFyeSAxLCAxOTAwLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBzZXJpYWwgLSBUUjogRXhjZWwgc2VyaWFsIGRhdGUgZGXEn2VyaVxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBFeGNlbCBzZXJpYWwgZGF0ZSB2YWx1ZVxyXG4gICAgICogQHJldHVybnMgVFI6IERhdGUgb2JqZXNpIHZleWEgbnVsbFxyXG4gICAgICogICAgICAgICAgRU46IERhdGUgb2JqZWN0IG9yIG51bGxcclxuICAgICAqIEBwcml2YXRlXHJcbiAgICAgKi9cclxuICAgIHByaXZhdGUgZXhjZWxTZXJpYWxUb0RhdGUoc2VyaWFsOiBudW1iZXIpOiBEYXRlIHwgbnVsbCB7XHJcbiAgICAgICAgLy8gVFI6IEV4Y2VsJ2luIDE5MDAgecSxbMSxIGxlYXAgeWVhciBidWcnxLEgacOnaW4gZMO8emVsdG1lXHJcbiAgICAgICAgLy8gRU46IENvcnJlY3Rpb24gZm9yIEV4Y2VsJ3MgMTkwMCBsZWFwIHllYXIgYnVnXHJcbiAgICAgICAgY29uc3QgZXhjZWxFcG9jaCA9IG5ldyBEYXRlKDE4OTksIDExLCAzMCk7XHJcbiAgICAgICAgY29uc3QgZGF5cyA9IE1hdGguZmxvb3Ioc2VyaWFsKTtcclxuICAgICAgICBjb25zdCBkYXRlID0gbmV3IERhdGUoZXhjZWxFcG9jaC5nZXRUaW1lKCkgKyBkYXlzICogMjQgKiA2MCAqIDYwICogMTAwMCk7XHJcblxyXG4gICAgICAgIHJldHVybiBpc05hTihkYXRlLmdldFRpbWUoKSkgPyBudWxsIDogZGF0ZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHw7xuw7xuIGJhxZ9sYW5nxLFjxLFuxLEgKDAwOjAwOjAwKSBkw7ZuZMO8csO8ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUmV0dXJucyBzdGFydCBvZiBkYXkgKDAwOjAwOjAwKS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gZGF0ZSAtIFRSOiBUYXJpaFxyXG4gICAgICogICAgICAgICAgICAgICBFTjogRGF0ZVxyXG4gICAgICogQHJldHVybnMgVFI6IEfDvG7DvG4gYmHFn2xhbmfEsWPEsVxyXG4gICAgICogICAgICAgICAgRU46IFN0YXJ0IG9mIGRheVxyXG4gICAgICogQHByaXZhdGVcclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBnZXRTdGFydE9mRGF5KGRhdGU6IERhdGUpOiBEYXRlIHtcclxuICAgICAgICBjb25zdCByZXN1bHQgPSBuZXcgRGF0ZShkYXRlKTtcclxuICAgICAgICByZXN1bHQuc2V0SG91cnMoMCwgMCwgMCwgMCk7XHJcbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBHw7xuw7xuIHNvbnVudSAoMjM6NTk6NTkuOTk5KSBkw7ZuZMO8csO8ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUmV0dXJucyBlbmQgb2YgZGF5ICgyMzo1OTo1OS45OTkpLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBkYXRlIC0gVFI6IFRhcmloXHJcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBEYXRlXHJcbiAgICAgKiBAcmV0dXJucyBUUjogR8O8bsO8biBzb251XHJcbiAgICAgKiAgICAgICAgICBFTjogRW5kIG9mIGRheVxyXG4gICAgICogQHByaXZhdGVcclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBnZXRFbmRPZkRheShkYXRlOiBEYXRlKTogRGF0ZSB7XHJcbiAgICAgICAgY29uc3QgcmVzdWx0ID0gbmV3IERhdGUoZGF0ZSk7XHJcbiAgICAgICAgcmVzdWx0LnNldEhvdXJzKDIzLCA1OSwgNTksIDk5OSk7XHJcbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUYXJpaGkgYmFzaXQgZm9ybWF0dGEgc3RyaW5nJ2Ugw6dldmlyaXIgKGhhdGEgbWVzYWpsYXLEsSBpw6dpbikuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENvbnZlcnRzIGRhdGUgdG8gc2ltcGxlIGZvcm1hdCBzdHJpbmcgKGZvciBlcnJvciBtZXNzYWdlcykuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGRhdGUgLSBUUjogVGFyaWhcclxuICAgICAqICAgICAgICAgICAgICAgRU46IERhdGVcclxuICAgICAqIEByZXR1cm5zIFRSOiBGb3JtYXRsYW5txLHFnyBzdHJpbmdcclxuICAgICAqICAgICAgICAgIEVOOiBGb3JtYXR0ZWQgc3RyaW5nXHJcbiAgICAgKiBAcHJpdmF0ZVxyXG4gICAgICovXHJcbiAgICBwcml2YXRlIGZvcm1hdERhdGUoZGF0ZTogRGF0ZSk6IHN0cmluZyB7XHJcbiAgICAgICAgcmV0dXJuIG5ldyBJbnRsLkRhdGVUaW1lRm9ybWF0KHRoaXMuY29uZmlnLmxvY2FsZSA/PyAndHItVFInLCB7XHJcbiAgICAgICAgICAgIGRheTogJzItZGlnaXQnLFxyXG4gICAgICAgICAgICBtb250aDogJzItZGlnaXQnLFxyXG4gICAgICAgICAgICB5ZWFyOiAnbnVtZXJpYycsXHJcbiAgICAgICAgfSkuZm9ybWF0KGRhdGUpO1xyXG4gICAgfVxyXG59Il19