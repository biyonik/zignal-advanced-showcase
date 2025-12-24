import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: Tarih değerleri için kullanılan DateField sınıfı.
 * Datepicker UI bileşeni ile kullanılmak üzere tasarlanmıştır.
 *
 * EN: DateField class used for date values.
 * Designed to be used with datepicker UI component.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: DateField için genişletilmiş yapılandırma seçenekleri.
 * Tarih sınırları ve format ayarları içerir.
 *
 * EN: Extended configuration options for DateField.
 * Contains date limits and format settings.
 */
export interface DateFieldConfig extends FieldConfig {
    /**
     * TR: Minimum tarih. Bu tarihten önceki tarihler kabul edilmez.
     * EN: Minimum date. Dates before this are not accepted.
     */
    min?: Date;
    /**
     * TR: Maksimum tarih. Bu tarihten sonraki tarihler kabul edilmez.
     * EN: Maximum date. Dates after this are not accepted.
     */
    max?: Date;
    /**
     * TR: Gösterim formatı. Intl.DateTimeFormat options.
     * EN: Display format. Intl.DateTimeFormat options.
     * @default { day: '2-digit', month: '2-digit', year: 'numeric' }
     */
    format?: Intl.DateTimeFormatOptions;
    /**
     * TR: Locale ayarı (tr-TR, en-US vb.).
     * EN: Locale setting (tr-TR, en-US, etc.).
     * @default 'tr-TR'
     */
    locale?: string;
    /**
     * TR: Bugünün tarihi minimum olarak kullanılsın mı?
     * EN: Should today's date be used as minimum?
     * @default false
     */
    minToday?: boolean;
    /**
     * TR: Bugünün tarihi maksimum olarak kullanılsın mı?
     * EN: Should today's date be used as maximum?
     * @default false
     */
    maxToday?: boolean;
}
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
export declare class DateField extends BaseField<Date> {
    readonly config: DateFieldConfig;
    readonly type = "date";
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
    constructor(name: string, label: string, config?: DateFieldConfig);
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
    schema(): z.ZodType<Date>;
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
    present(value: Date | null): string;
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
    toExport(value: Date | null): string | null;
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
    fromImport(raw: unknown): Date | null;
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
    private excelSerialToDate;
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
    private getStartOfDay;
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
    private getEndOfDay;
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
    private formatDate;
}
