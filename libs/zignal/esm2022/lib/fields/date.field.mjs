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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZGF0ZS5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2RhdGUuZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUErRHpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F1Q0c7QUFDSCxNQUFNLE9BQU8sU0FBVSxTQUFRLFNBQWU7SUFpQmI7SUFoQnBCLElBQUksR0FBRyxNQUFNLENBQUM7SUFDdkI7Ozs7Ozs7Ozs7O09BV0c7SUFDSCxZQUNJLElBQVksRUFDWixLQUFhLEVBQ1ksU0FBMEIsRUFBRTtRQUVyRCxLQUFLLENBQUMsSUFBSSxFQUFFLEtBQUssRUFBRSxNQUFNLENBQUMsQ0FBQztRQUZGLFdBQU0sR0FBTixNQUFNLENBQXNCO0lBR3pELENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSCxNQUFNO1FBQ0YsSUFBSSxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUksQ0FBQztZQUNkLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxjQUFjLENBQUM7WUFDckMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsNkJBQTZCO1FBQzdCLHlCQUF5QjtRQUN6QixNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFFBQVE7WUFDaEMsQ0FBQyxDQUFDLElBQUksQ0FBQyxhQUFhLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztZQUNoQyxDQUFDLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxHQUFHLENBQUM7UUFFdEIsSUFBSSxPQUFPLEVBQUUsQ0FBQztZQUNWLElBQUksR0FBRyxJQUFJLENBQUMsR0FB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QUUsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzVCLE9BQU8sTUFBTSxDQUFDO0lBQ2xCLENBQUM7SUFFRDs7Ozs7Ozs7OztPQVVHO0lBQ0ssV0FBVyxDQUFDLElBQVU7UUFDMUIsTUFBTSxNQUFNLEdBQUcsSUFBSSxJQUFJLENBQUMsSUFBSSxDQUFDLENBQUM7UUFDOUIsTUFBTSxDQUFDLFFBQVEsQ0FBQyxFQUFFLEVBQUUsRUFBRSxFQUFFLEVBQUUsRUFBRSxHQUFHLENBQUMsQ0FBQztRQUNqQyxPQUFPLE1BQU0sQ0FBQztJQUNsQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7T0FVRztJQUNLLFVBQVUsQ0FBQyxJQUFVO1FBQ3pCLE9BQU8sSUFBSSxJQUFJLENBQUMsY0FBYyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBTSxJQUFJLE9BQU8sRUFBRTtZQUMxRCxHQUFHLEVBQUUsU0FBUztZQUNkLEtBQUssRUFBRSxTQUFTO1lBQ2hCLElBQUksRUFBRSxTQUFTO1NBQ2xCLENBQUMsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDcEIsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogVGFyaWggZGXEn2VybGVyaSBpw6dpbiBrdWxsYW7EsWxhbiBEYXRlRmllbGQgc8SxbsSxZsSxLlxuICogRGF0ZXBpY2tlciBVSSBiaWxlxZ9lbmkgaWxlIGt1bGxhbsSxbG1hayDDvHplcmUgdGFzYXJsYW5txLHFn3TEsXIuXG4gKlxuICogRU46IERhdGVGaWVsZCBjbGFzcyB1c2VkIGZvciBkYXRlIHZhbHVlcy5cbiAqIERlc2lnbmVkIHRvIGJlIHVzZWQgd2l0aCBkYXRlcGlja2VyIFVJIGNvbXBvbmVudC5cbiAqXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXG4gKi9cblxuLyoqXG4gKiBUUjogRGF0ZUZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXG4gKiBUYXJpaCBzxLFuxLFybGFyxLEgdmUgZm9ybWF0IGF5YXJsYXLEsSBpw6dlcmlyLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIERhdGVGaWVsZC5cbiAqIENvbnRhaW5zIGRhdGUgbGltaXRzIGFuZCBmb3JtYXQgc2V0dGluZ3MuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgRGF0ZUZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiBNaW5pbXVtIHRhcmloLiBCdSB0YXJpaHRlbiDDtm5jZWtpIHRhcmlobGVyIGthYnVsIGVkaWxtZXouXG4gICAgICogRU46IE1pbmltdW0gZGF0ZS4gRGF0ZXMgYmVmb3JlIHRoaXMgYXJlIG5vdCBhY2NlcHRlZC5cbiAgICAgKi9cbiAgICBtaW4/OiBEYXRlO1xuXG4gICAgLyoqXG4gICAgICogVFI6IE1ha3NpbXVtIHRhcmloLiBCdSB0YXJpaHRlbiBzb25yYWtpIHRhcmlobGVyIGthYnVsIGVkaWxtZXouXG4gICAgICogRU46IE1heGltdW0gZGF0ZS4gRGF0ZXMgYWZ0ZXIgdGhpcyBhcmUgbm90IGFjY2VwdGVkLlxuICAgICAqL1xuICAgIG1heD86IERhdGU7XG5cbiAgICAvKipcbiAgICAgKiBUUjogR8O2c3RlcmltIGZvcm1hdMSxLiBJbnRsLkRhdGVUaW1lRm9ybWF0IG9wdGlvbnMuXG4gICAgICogRU46IERpc3BsYXkgZm9ybWF0LiBJbnRsLkRhdGVUaW1lRm9ybWF0IG9wdGlvbnMuXG4gICAgICogQGRlZmF1bHQgeyBkYXk6ICcyLWRpZ2l0JywgbW9udGg6ICcyLWRpZ2l0JywgeWVhcjogJ251bWVyaWMnIH1cbiAgICAgKi9cbiAgICBmb3JtYXQ/OiBJbnRsLkRhdGVUaW1lRm9ybWF0T3B0aW9ucztcblxuICAgIC8qKlxuICAgICAqIFRSOiBMb2NhbGUgYXlhcsSxICh0ci1UUiwgZW4tVVMgdmIuKS5cbiAgICAgKiBFTjogTG9jYWxlIHNldHRpbmcgKHRyLVRSLCBlbi1VUywgZXRjLikuXG4gICAgICogQGRlZmF1bHQgJ3RyLVRSJ1xuICAgICAqL1xuICAgIGxvY2FsZT86IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiBCdWfDvG7DvG4gdGFyaWhpIG1pbmltdW0gb2xhcmFrIGt1bGxhbsSxbHPEsW4gbcSxP1xuICAgICAqIEVOOiBTaG91bGQgdG9kYXkncyBkYXRlIGJlIHVzZWQgYXMgbWluaW11bT9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIG1pblRvZGF5PzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBCdWfDvG7DvG4gdGFyaWhpIG1ha3NpbXVtIG9sYXJhayBrdWxsYW7EsWxzxLFuIG3EsT9cbiAgICAgKiBFTjogU2hvdWxkIHRvZGF5J3MgZGF0ZSBiZSB1c2VkIGFzIG1heGltdW0/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBtYXhUb2RheT86IGJvb2xlYW47XG59XG5cbi8qKlxuICogVFI6IFRhcmloIGRlxJ9lcmxlcmkgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxuICpcbiAqIERlc3Rla2xlbmVuIHZhbGlkYXN5b24ga3VyYWxsYXLEsTpcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxuICogLSBgbWluYDogTWluaW11bSB0YXJpaCBzxLFuxLFyxLFcbiAqIC0gYG1heGA6IE1ha3NpbXVtIHRhcmloIHPEsW7EsXLEsVxuICogLSBgbWluVG9kYXlgOiBCdWfDvG4gdmV5YSBzb25yYXPEsVxuICogLSBgbWF4VG9kYXlgOiBCdWfDvG4gdmV5YSDDtm5jZXNpXG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgZGF0ZSB2YWx1ZXMuXG4gKlxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXG4gKiAtIGBtaW5gOiBNaW5pbXVtIGRhdGUgbGltaXRcbiAqIC0gYG1heGA6IE1heGltdW0gZGF0ZSBsaW1pdFxuICogLSBgbWluVG9kYXlgOiBUb2RheSBvciBsYXRlclxuICogLSBgbWF4VG9kYXlgOiBUb2RheSBvciBlYXJsaWVyXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIERvxJ91bSB0YXJpaGkgKGdlw6dtacWfdGUgb2xtYWzEsSlcbiAqIGNvbnN0IGJpcnRoRGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2JpcnRoRGF0ZScsICdEb8SfdW0gVGFyaWhpJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgbWF4VG9kYXk6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIFJhbmRldnUgdGFyaWhpIChnZWxlY2VrdGUgb2xtYWzEsSlcbiAqIGNvbnN0IGFwcG9pbnRtZW50RGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2FwcG9pbnRtZW50RGF0ZScsICdSYW5kZXZ1IFRhcmloaScsIHtcbiAqICAgcmVxdWlyZWQ6IHRydWUsXG4gKiAgIG1pblRvZGF5OiB0cnVlXG4gKiB9KTtcbiAqXG4gKiAvLyBCZWxpcmxpIHRhcmloIGFyYWzEscSfxLFcbiAqIGNvbnN0IGV2ZW50RGF0ZSA9IG5ldyBEYXRlRmllbGQoJ2V2ZW50RGF0ZScsICdFdGtpbmxpayBUYXJpaGknLCB7XG4gKiAgIG1pbjogbmV3IERhdGUoJzIwMjQtMDEtMDEnKSxcbiAqICAgbWF4OiBuZXcgRGF0ZSgnMjAyNC0xMi0zMScpXG4gKiB9KTtcbiAqIGBgYFxuICovXG5leHBvcnQgY2xhc3MgRGF0ZUZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPERhdGU+IHtcbiAgICByZWFkb25seSB0eXBlID0gJ2RhdGUnO1xuICAgIC8qKlxuICAgICAqIFRSOiBEYXRlRmllbGQgY29uc3RydWN0b3InxLEuXG4gICAgICpcbiAgICAgKiBFTjogRGF0ZUZpZWxkIGNvbnN0cnVjdG9yLlxuICAgICAqXG4gICAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbsSxbiBiZW56ZXJzaXogdGFuxLFtbGF5xLFjxLFzxLFcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBVbmlxdWUgaWRlbnRpZmllciBvZiB0aGUgZmllbGRcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBMYWJlbCB0byBkaXNwbGF5IHRvIHVzZXJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IERhdGUnZSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBEYXRlLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xuICAgICAqL1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IERhdGVGaWVsZENvbmZpZyA9IHt9XG4gICAgKSB7XG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBUYXJpaCB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBDb25maWcnZGVraSBheWFybGFyYSBnw7ZyZSBkaW5hbWlrIG9sYXJhayB2YWxpZGFzeW9uIGt1cmFsbGFyxLEgZWtsZXIuXG4gICAgICpcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBkYXRlIHZhbGlkYXRpb24uXG4gICAgICogRHluYW1pY2FsbHkgYWRkcyB2YWxpZGF0aW9uIHJ1bGVzIGJhc2VkIG9uIGNvbmZpZyBzZXR0aW5ncy5cbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgZGF0ZSDFn2VtYXPEsVxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBkYXRlIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8RGF0ZT4ge1xuICAgICAgICBsZXQgYmFzZSA9IHouZGF0ZSh7XG4gICAgICAgICAgICBpbnZhbGlkX3R5cGVfZXJyb3I6IHQoJ2RhdGUuaW52YWxpZCcpLFxuICAgICAgICAgICAgcmVxdWlyZWRfZXJyb3I6IHQoJ3JlcXVpcmVkJyksXG4gICAgICAgIH0pO1xuXG4gICAgICAgIC8vIFRSOiBNaW5pbXVtIHRhcmloIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogTWluaW11bSBkYXRlIGNoZWNrXG4gICAgICAgIGNvbnN0IG1pbkRhdGUgPSB0aGlzLmNvbmZpZy5taW5Ub2RheVxuICAgICAgICAgICAgPyB0aGlzLmdldFN0YXJ0T2ZEYXkobmV3IERhdGUoKSlcbiAgICAgICAgICAgIDogdGhpcy5jb25maWcubWluO1xuXG4gICAgICAgIGlmIChtaW5EYXRlKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5taW4obWluRGF0ZSwgdCgnZGF0ZS5taW4nLCB7IG1pbjogdGhpcy5mb3JtYXREYXRlKG1pbkRhdGUpIH0pKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSB0YXJpaCBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1heGltdW0gZGF0ZSBjaGVja1xuICAgICAgICBjb25zdCBtYXhEYXRlID0gdGhpcy5jb25maWcubWF4VG9kYXlcbiAgICAgICAgICAgID8gdGhpcy5nZXRFbmRPZkRheShuZXcgRGF0ZSgpKVxuICAgICAgICAgICAgOiB0aGlzLmNvbmZpZy5tYXg7XG5cbiAgICAgICAgaWYgKG1heERhdGUpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1heChtYXhEYXRlLCB0KCdkYXRlLm1heCcsIHsgbWF4OiB0aGlzLmZvcm1hdERhdGUobWF4RGF0ZSkgfSkpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogVGFyaWhpIGt1bGxhbsSxY8SxIGRvc3R1IGZvcm1hdHRhIGfDtnN0ZXJpci5cbiAgICAgKiBMb2NhbGUgYXlhcsSxbmEgZ8O2cmUgZm9ybWF0bGFyLlxuICAgICAqXG4gICAgICogRU46IERpc3BsYXlzIGRhdGUgaW4gdXNlci1mcmllbmRseSBmb3JtYXQuXG4gICAgICogRm9ybWF0cyBhY2NvcmRpbmcgdG8gbG9jYWxlIHNldHRpbmcuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogR8O2c3RlcmlsZWNlayB0YXJpaFxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBEYXRlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogRm9ybWF0bGFubcSxxZ8gdGFyaWggc3RyaW5nJ2lcbiAgICAgKiAgICAgICAgICBFTjogRm9ybWF0dGVkIGRhdGUgc3RyaW5nXG4gICAgICovXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogRGF0ZSB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcblxuICAgICAgICBjb25zdCBsb2NhbGUgPSB0aGlzLmNvbmZpZy5sb2NhbGUgPz8gJ3RyLVRSJztcbiAgICAgICAgY29uc3QgZm9ybWF0ID0gdGhpcy5jb25maWcuZm9ybWF0ID8/IHtcbiAgICAgICAgICAgIGRheTogJzItZGlnaXQnLFxuICAgICAgICAgICAgbW9udGg6ICcyLWRpZ2l0JyxcbiAgICAgICAgICAgIHllYXI6ICdudW1lcmljJyxcbiAgICAgICAgfTtcblxuICAgICAgICByZXR1cm4gbmV3IEludGwuRGF0ZVRpbWVGb3JtYXQobG9jYWxlLCBmb3JtYXQpLmZvcm1hdCh2YWx1ZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFRhcmloaSBBUEkvZXhwb3J0IGnDp2luIElTTyBzdHJpbmcgZm9ybWF0xLFuYSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogQ29udmVydHMgZGF0ZSB0byBJU08gc3RyaW5nIGZvcm1hdCBmb3IgQVBJL2V4cG9ydC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgdGFyaWhcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogRGF0ZSB0byBleHBvcnRcbiAgICAgKiBAcmV0dXJucyBUUjogSVNPIDg2MDEgZm9ybWF0xLFuZGEgc3RyaW5nIHZleWEgbnVsbFxuICAgICAqICAgICAgICAgIEVOOiBJU08gODYwMSBmb3JtYXQgc3RyaW5nIG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSB0b0V4cG9ydCh2YWx1ZTogRGF0ZSB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHZhbHVlPy50b0lTT1N0cmluZygpID8/IG51bGw7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IETEscWfIGtheW5ha3RhbiBnZWxlbiB2ZXJpeWkgRGF0ZSBvYmplc2luZSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICogSVNPIHN0cmluZywgdGltZXN0YW1wIHZlIEV4Y2VsIHNlcmlhbCBkYXRlIGZvcm1hdGxhcsSxbsSxIGRlc3Rla2xlci5cbiAgICAgKlxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHRvIERhdGUgb2JqZWN0LlxuICAgICAqIFN1cHBvcnRzIElTTyBzdHJpbmcsIHRpbWVzdGFtcCwgYW5kIEV4Y2VsIHNlcmlhbCBkYXRlIGZvcm1hdHMuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YVxuICAgICAqIEByZXR1cm5zIFRSOiBEYXRlIG9iamVzaSB2ZXlhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogRGF0ZSBvYmplY3Qgb3IgbnVsbFxuICAgICAqL1xuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogRGF0ZSB8IG51bGwge1xuICAgICAgICBpZiAocmF3ID09IG51bGwpIHJldHVybiBudWxsO1xuXG4gICAgICAgIC8vIFRSOiBaYXRlbiBEYXRlIGlzZSBkaXJla3Qga3VsbGFuXG4gICAgICAgIC8vIEVOOiBVc2UgZGlyZWN0bHkgaWYgYWxyZWFkeSBEYXRlXG4gICAgICAgIGlmIChyYXcgaW5zdGFuY2VvZiBEYXRlKSB7XG4gICAgICAgICAgICByZXR1cm4gaXNOYU4ocmF3LmdldFRpbWUoKSkgPyBudWxsIDogcmF3O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFN0cmluZyBpc2UgcGFyc2UgZXQgKElTTyA4NjAxIHZleWEgbG9jYWxlIGZvcm1hdClcbiAgICAgICAgLy8gRU46IFBhcnNlIGlmIHN0cmluZyAoSVNPIDg2MDEgb3IgbG9jYWxlIGZvcm1hdClcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBjb25zdCBkYXRlID0gbmV3IERhdGUocmF3KTtcbiAgICAgICAgICAgIGlmICghaXNOYU4oZGF0ZS5nZXRUaW1lKCkpKSB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKGRhdGUpLnN1Y2Nlc3MgPyBkYXRlIDogbnVsbDtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gVFI6IFTDvHJrw6dlIGZvcm1hdCBkZXN0ZcSfaSAoREQuTU0uWVlZWSlcbiAgICAgICAgICAgIC8vIEVOOiBUdXJraXNoIGZvcm1hdCBzdXBwb3J0IChERC5NTS5ZWVlZKVxuICAgICAgICAgICAgY29uc3QgdHJNYXRjaCA9IHJhdy5tYXRjaCgvXihcXGR7Mn0pXFwuKFxcZHsyfSlcXC4oXFxkezR9KSQvKTtcbiAgICAgICAgICAgIGlmICh0ck1hdGNoKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgWywgZGF5U3RyLCBtb250aFN0ciwgeWVhclN0cl0gPSB0ck1hdGNoO1xuICAgICAgICAgICAgICAgIGNvbnN0IGRheSA9IHBhcnNlSW50KGRheVN0cik7XG4gICAgICAgICAgICAgICAgY29uc3QgbW9udGggPSBwYXJzZUludChtb250aFN0cikgLSAxO1xuICAgICAgICAgICAgICAgIGNvbnN0IHllYXIgPSBwYXJzZUludCh5ZWFyU3RyKTtcbiAgICAgICAgICAgICAgICBjb25zdCBwYXJzZWQgPSBuZXcgRGF0ZSh5ZWFyLCBtb250aCwgZGF5KTtcblxuICAgICAgICAgICAgICAgIC8vIFRSOiBKYXZhU2NyaXB0J2luIG90b21hdGlrIHRhcmloIHRhxZ9tYXPEsW7EsSAob3ZlcmZsb3cpIGtvbnRyb2wgZXRcbiAgICAgICAgICAgICAgICAvLyBFTjogQ2hlY2sgZm9yIEphdmFTY3JpcHQncyBhdXRvbWF0aWMgZGF0ZSBvdmVyZmxvd1xuICAgICAgICAgICAgICAgIC8vIMOWcm46IDMyLjAxLjIwMjQgLT4gMDEuMDIuMjAyNCBvbHVyLCBidSBnZcOnZXJzaXoga2FidWwgZWRpbG1lbGlcbiAgICAgICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgICAgICAgIHBhcnNlZC5nZXREYXRlKCkgIT09IGRheSB8fFxuICAgICAgICAgICAgICAgICAgICBwYXJzZWQuZ2V0TW9udGgoKSAhPT0gbW9udGggfHxcbiAgICAgICAgICAgICAgICAgICAgcGFyc2VkLmdldEZ1bGxZZWFyKCkgIT09IHllYXJcbiAgICAgICAgICAgICAgICApIHtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgaWYgKCFpc05hTihwYXJzZWQuZ2V0VGltZSgpKSkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UocGFyc2VkKS5zdWNjZXNzID8gcGFyc2VkIDogbnVsbDtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFNhecSxIGlzZSB0aW1lc3RhbXAgdmV5YSBFeGNlbCBzZXJpYWwgZGF0ZSBvbGFyYWsgZGVuZVxuICAgICAgICAvLyBFTjogVHJ5IGFzIHRpbWVzdGFtcCBvciBFeGNlbCBzZXJpYWwgZGF0ZSBpZiBudW1iZXJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgICAvLyBUUjogRXhjZWwgc2VyaWFsIGRhdGUga29udHJvbMO8ICgxOTAwJ2RlbiBpdGliYXJlbiBnw7xuIHNhecSxc8SxKVxuICAgICAgICAgICAgLy8gRU46IEV4Y2VsIHNlcmlhbCBkYXRlIGNoZWNrIChkYXlzIHNpbmNlIDE5MDApXG4gICAgICAgICAgICBpZiAocmF3ID4gMCAmJiByYXcgPCAyOTU4NDY2KSB7XG4gICAgICAgICAgICAgICAgLy8gMjk1ODQ2NiA9IDMxLjEyLjk5OTlcbiAgICAgICAgICAgICAgICBjb25zdCBleGNlbERhdGUgPSB0aGlzLmV4Y2VsU2VyaWFsVG9EYXRlKHJhdyk7XG4gICAgICAgICAgICAgICAgaWYgKGV4Y2VsRGF0ZSkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2UoZXhjZWxEYXRlKS5zdWNjZXNzID8gZXhjZWxEYXRlIDogbnVsbDtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFRSOiBVbml4IHRpbWVzdGFtcCAobWlsaXNhbml5ZSlcbiAgICAgICAgICAgIC8vIEVOOiBVbml4IHRpbWVzdGFtcCAobWlsbGlzZWNvbmRzKVxuICAgICAgICAgICAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKHJhdyk7XG4gICAgICAgICAgICBpZiAoIWlzTmFOKGRhdGUuZ2V0VGltZSgpKSkge1xuICAgICAgICAgICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShkYXRlKS5zdWNjZXNzID8gZGF0ZSA6IG51bGw7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEV4Y2VsIHNlcmlhbCBkYXRlJ2kgSmF2YVNjcmlwdCBEYXRlJ2UgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqIEV4Y2VsJ2RlIHRhcmlobGVyIDEgT2NhayAxOTAwJ2RlbiBpdGliYXJlbiBnw7xuIHNhecSxc8SxIG9sYXJhayB0dXR1bHVyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIEV4Y2VsIHNlcmlhbCBkYXRlIHRvIEphdmFTY3JpcHQgRGF0ZS5cbiAgICAgKiBFeGNlbCBzdG9yZXMgZGF0ZXMgYXMgbnVtYmVyIG9mIGRheXMgc2luY2UgSmFudWFyeSAxLCAxOTAwLlxuICAgICAqXG4gICAgICogQHBhcmFtIHNlcmlhbCAtIFRSOiBFeGNlbCBzZXJpYWwgZGF0ZSBkZcSfZXJpXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBFeGNlbCBzZXJpYWwgZGF0ZSB2YWx1ZVxuICAgICAqIEByZXR1cm5zIFRSOiBEYXRlIG9iamVzaSB2ZXlhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogRGF0ZSBvYmplY3Qgb3IgbnVsbFxuICAgICAqIEBwcml2YXRlXG4gICAgICovXG4gICAgcHJpdmF0ZSBleGNlbFNlcmlhbFRvRGF0ZShzZXJpYWw6IG51bWJlcik6IERhdGUgfCBudWxsIHtcbiAgICAgICAgLy8gVFI6IEV4Y2VsJ2luIDE5MDAgecSxbMSxIGxlYXAgeWVhciBidWcnxLEgacOnaW4gZMO8emVsdG1lXG4gICAgICAgIC8vIEVOOiBDb3JyZWN0aW9uIGZvciBFeGNlbCdzIDE5MDAgbGVhcCB5ZWFyIGJ1Z1xuICAgICAgICBjb25zdCBleGNlbEVwb2NoID0gbmV3IERhdGUoMTg5OSwgMTEsIDMwKTtcbiAgICAgICAgY29uc3QgZGF5cyA9IE1hdGguZmxvb3Ioc2VyaWFsKTtcbiAgICAgICAgY29uc3QgZGF0ZSA9IG5ldyBEYXRlKGV4Y2VsRXBvY2guZ2V0VGltZSgpICsgZGF5cyAqIDI0ICogNjAgKiA2MCAqIDEwMDApO1xuXG4gICAgICAgIHJldHVybiBpc05hTihkYXRlLmdldFRpbWUoKSkgPyBudWxsIDogZGF0ZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogR8O8bsO8biBiYcWfbGFuZ8SxY8SxbsSxICgwMDowMDowMCkgZMO2bmTDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogUmV0dXJucyBzdGFydCBvZiBkYXkgKDAwOjAwOjAwKS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBkYXRlIC0gVFI6IFRhcmloXG4gICAgICogICAgICAgICAgICAgICBFTjogRGF0ZVxuICAgICAqIEByZXR1cm5zIFRSOiBHw7xuw7xuIGJhxZ9sYW5nxLFjxLFcbiAgICAgKiAgICAgICAgICBFTjogU3RhcnQgb2YgZGF5XG4gICAgICogQHByaXZhdGVcbiAgICAgKi9cbiAgICBwcml2YXRlIGdldFN0YXJ0T2ZEYXkoZGF0ZTogRGF0ZSk6IERhdGUge1xuICAgICAgICBjb25zdCByZXN1bHQgPSBuZXcgRGF0ZShkYXRlKTtcbiAgICAgICAgcmVzdWx0LnNldEhvdXJzKDAsIDAsIDAsIDApO1xuICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBHw7xuw7xuIHNvbnVudSAoMjM6NTk6NTkuOTk5KSBkw7ZuZMO8csO8ci5cbiAgICAgKlxuICAgICAqIEVOOiBSZXR1cm5zIGVuZCBvZiBkYXkgKDIzOjU5OjU5Ljk5OSkuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gZGF0ZSAtIFRSOiBUYXJpaFxuICAgICAqICAgICAgICAgICAgICAgRU46IERhdGVcbiAgICAgKiBAcmV0dXJucyBUUjogR8O8bsO8biBzb251XG4gICAgICogICAgICAgICAgRU46IEVuZCBvZiBkYXlcbiAgICAgKiBAcHJpdmF0ZVxuICAgICAqL1xuICAgIHByaXZhdGUgZ2V0RW5kT2ZEYXkoZGF0ZTogRGF0ZSk6IERhdGUge1xuICAgICAgICBjb25zdCByZXN1bHQgPSBuZXcgRGF0ZShkYXRlKTtcbiAgICAgICAgcmVzdWx0LnNldEhvdXJzKDIzLCA1OSwgNTksIDk5OSk7XG4gICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFRhcmloaSBiYXNpdCBmb3JtYXR0YSBzdHJpbmcnZSDDp2V2aXJpciAoaGF0YSBtZXNhamxhcsSxIGnDp2luKS5cbiAgICAgKlxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRlIHRvIHNpbXBsZSBmb3JtYXQgc3RyaW5nIChmb3IgZXJyb3IgbWVzc2FnZXMpLlxuICAgICAqXG4gICAgICogQHBhcmFtIGRhdGUgLSBUUjogVGFyaWhcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBEYXRlXG4gICAgICogQHJldHVybnMgVFI6IEZvcm1hdGxhbm3EscWfIHN0cmluZ1xuICAgICAqICAgICAgICAgIEVOOiBGb3JtYXR0ZWQgc3RyaW5nXG4gICAgICogQHByaXZhdGVcbiAgICAgKi9cbiAgICBwcml2YXRlIGZvcm1hdERhdGUoZGF0ZTogRGF0ZSk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiBuZXcgSW50bC5EYXRlVGltZUZvcm1hdCh0aGlzLmNvbmZpZy5sb2NhbGUgPz8gJ3RyLVRSJywge1xuICAgICAgICAgICAgZGF5OiAnMi1kaWdpdCcsXG4gICAgICAgICAgICBtb250aDogJzItZGlnaXQnLFxuICAgICAgICAgICAgeWVhcjogJ251bWVyaWMnLFxuICAgICAgICB9KS5mb3JtYXQoZGF0ZSk7XG4gICAgfVxufSJdfQ==