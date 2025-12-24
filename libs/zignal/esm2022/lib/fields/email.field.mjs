import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Yaygın tek kullanımlık e-posta domainleri.
 * EN: Common disposable email domains.
 */
const DISPOSABLE_DOMAINS = [
    'tempmail.com',
    'throwaway.com',
    'guerrillamail.com',
    'mailinator.com',
    '10minutemail.com',
    'temp-mail.org',
    'fakeinbox.com',
    'trashmail.com',
    'yopmail.com',
    'getnada.com',
];
/**
 * TR: E-posta girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - E-posta format validasyonu (otomatik)
 * - `allowedDomains`: Sadece belirli domainleri kabul et
 * - `blockedDomains`: Belirli domainleri engelle
 * - `blockDisposable`: Tek kullanımlık e-postaları engelle
 *
 * EN: Zignal field implementation for email input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - Email format validation (automatic)
 * - `allowedDomains`: Accept only specific domains
 * - `blockedDomains`: Block specific domains
 * - `blockDisposable`: Block disposable emails
 *
 * @example
 * ```typescript
 * // Basit e-posta alanı
 * const email = new EmailField('email', 'E-posta', {
 *   required: true
 * });
 *
 * // Kurumsal e-posta zorunlu
 * const workEmail = new EmailField('workEmail', 'İş E-postası', {
 *   required: true,
 *   allowedDomains: ['company.com', 'company.org'],
 *   blockDisposable: true
 * });
 * ```
 */
export class EmailField extends BaseField {
    config;
    type = 'email';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: E-posta validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for email validation.
     */
    schema() {
        let base = z.string().email(t('string.email'));
        if (this.config.required) {
            base = base.refine((email) => email.trim().length > 0, { message: t('required') });
        }
        // TR: Domain kontrolü
        // EN: Domain check
        if (this.config.allowedDomains?.length) {
            const allowed = this.config.allowedDomains;
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? allowed.includes(domain.toLowerCase()) : false;
            }, {
                message: t('email.allowedDomains', { domains: allowed.join(', ') })
            });
        }
        if (this.config.blockedDomains?.length) {
            const blocked = this.config.blockedDomains;
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? !blocked.includes(domain.toLowerCase()) : true;
            }, { message: t('email.blockedDomain') });
        }
        if (this.config.blockDisposable) {
            base = base.refine((email) => {
                const domain = this.extractDomain(email);
                return domain ? !DISPOSABLE_DOMAINS.includes(domain.toLowerCase()) : true;
            }, { message: t('email.blockDisposable') });
        }
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
    }
    /**
     * TR: E-posta adresinden domain'i çıkarır.
     * EN: Extracts domain from email address.
     */
    extractDomain(email) {
        const parts = email.split('@');
        return parts.length === 2 ? parts[1] : null;
    }
    /**
     * TR: E-postayı normalize eder (küçük harf).
     * EN: Normalizes email (lowercase).
     */
    normalize(value) {
        if (!value)
            return null;
        return this.config.lowercase !== false ? value.toLowerCase().trim() : value.trim();
    }
    /**
     * TR: Dışa aktarım için e-postayı normalize eder.
     * EN: Normalizes email for export.
     */
    toExport(value) {
        return this.normalize(value);
    }
    /**
     * TR: İçe aktarımda e-postayı normalize eder.
     * EN: Normalizes email on import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw !== 'string')
            return null;
        const normalized = this.normalize(raw);
        if (!normalized)
            return null;
        return this.schema().safeParse(normalized).success ? normalized : null;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW1haWwuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9lbWFpbC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFjLENBQUMsRUFBQyxNQUFNLFNBQVMsQ0FBQztBQWtEdkM7OztHQUdHO0FBQ0gsTUFBTSxrQkFBa0IsR0FBRztJQUN2QixjQUFjO0lBQ2QsZUFBZTtJQUNmLG1CQUFtQjtJQUNuQixnQkFBZ0I7SUFDaEIsa0JBQWtCO0lBQ2xCLGVBQWU7SUFDZixlQUFlO0lBQ2YsZUFBZTtJQUNmLGFBQWE7SUFDYixhQUFhO0NBQ2hCLENBQUM7QUFFRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUNHO0FBQ0gsTUFBTSxPQUFPLFVBQVcsU0FBUSxTQUFpQjtJQUtoQjtJQUpwQixJQUFJLEdBQUcsT0FBTyxDQUFDO0lBQ3hCLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUEyQixFQUFFO1FBRXRELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBdUI7SUFHMUQsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBc0IsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQztRQUVsRSxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDdkIsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQ2QsQ0FBQyxLQUFLLEVBQUUsRUFBRSxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyxNQUFNLEdBQUcsQ0FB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UyxLQUFLLEtBQUssQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDLFdBQVcsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLENBQUMsQ0FBQyxLQUFLLENBQUMsSUFBSSxFQUFFLENBQUM7SUFDdkYsQ0FBQztJQUVEOzs7T0FHRztJQUNNLFFBQVEsQ0FBQyxLQUFvQjtRQUNsQyxPQUFPLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDakMsQ0FBQztJQUVEOzs7T0FHRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUk7WUFBRSxPQUFPLElBQUksQ0FBQztRQUM3QixJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVE7WUFBRSxPQUFPLElBQUksQ0FBQztRQUV6QyxNQUFNLFVBQVUsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1FBQ3ZDLElBQUksQ0FBQyxVQUFVO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFFN0IsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLFVBQVUsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDM0UsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7RmllbGRDb25maWcsIHR9IGZyb20gJy4uL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IEUtcG9zdGEgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBFbWFpbEZpZWxkIHPEsW7EsWbEsS5cclxuICogT3RvbWF0aWsgZS1wb3N0YSBmb3JtYXTEsSB2YWxpZGFzeW9udSB2ZSBvcHNpeW9uZWwgZG9tYWluIGtvbnRyb2zDvCBzYcSfbGFyLlxyXG4gKlxyXG4gKiBFTjogRW1haWxGaWVsZCBjbGFzcyB1c2VkIGZvciBlbWFpbCBpbnB1dC5cclxuICogUHJvdmlkZXMgYXV0b21hdGljIGVtYWlsIGZvcm1hdCB2YWxpZGF0aW9uIGFuZCBvcHRpb25hbCBkb21haW4gY29udHJvbC5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBFbWFpbEZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXHJcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIEVtYWlsRmllbGQuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEVtYWlsRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsHppbiB2ZXJpbGVuIGRvbWFpbiBsaXN0ZXNpLiBCZWxpcnRpbGlyc2Ugc2FkZWNlIGJ1IGRvbWFpbmxlciBrYWJ1bCBlZGlsaXIuXHJcbiAgICAgKiBFTjogTGlzdCBvZiBhbGxvd2VkIGRvbWFpbnMuIElmIHNwZWNpZmllZCwgb25seSB0aGVzZSBkb21haW5zIGFyZSBhY2NlcHRlZC5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZSBbJ2dtYWlsLmNvbScsICdvdXRsb29rLmNvbScsICdjb21wYW55LmNvbSddXHJcbiAgICAgKi9cclxuICAgIGFsbG93ZWREb21haW5zPzogc3RyaW5nW107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRW5nZWxsZW5lbiBkb21haW4gbGlzdGVzaS5cclxuICAgICAqIEVOOiBMaXN0IG9mIGJsb2NrZWQgZG9tYWlucy5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZSBbJ3RlbXBtYWlsLmNvbScsICd0aHJvd2F3YXkuY29tJ11cclxuICAgICAqL1xyXG4gICAgYmxvY2tlZERvbWFpbnM/OiBzdHJpbmdbXTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUZWsga3VsbGFuxLFtbMSxayAoZGlzcG9zYWJsZSkgZS1wb3N0YSBhZHJlc2xlcmluaSBlbmdlbGxlLlxyXG4gICAgICogRU46IEJsb2NrIGRpc3Bvc2FibGUgZW1haWwgYWRkcmVzc2VzLlxyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgYmxvY2tEaXNwb3NhYmxlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBFLXBvc3RhecSxIGvDvMOnw7xrIGhhcmZlIGTDtm7DvMWfdMO8ci5cclxuICAgICAqIEVOOiBDb252ZXJ0IGVtYWlsIHRvIGxvd2VyY2FzZS5cclxuICAgICAqIEBkZWZhdWx0IHRydWVcclxuICAgICAqL1xyXG4gICAgbG93ZXJjYXNlPzogYm9vbGVhbjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBZYXlnxLFuIHRlayBrdWxsYW7EsW1sxLFrIGUtcG9zdGEgZG9tYWlubGVyaS5cclxuICogRU46IENvbW1vbiBkaXNwb3NhYmxlIGVtYWlsIGRvbWFpbnMuXHJcbiAqL1xyXG5jb25zdCBESVNQT1NBQkxFX0RPTUFJTlMgPSBbXHJcbiAgICAndGVtcG1haWwuY29tJyxcclxuICAgICd0aHJvd2F3YXkuY29tJyxcclxuICAgICdndWVycmlsbGFtYWlsLmNvbScsXHJcbiAgICAnbWFpbGluYXRvci5jb20nLFxyXG4gICAgJzEwbWludXRlbWFpbC5jb20nLFxyXG4gICAgJ3RlbXAtbWFpbC5vcmcnLFxyXG4gICAgJ2Zha2VpbmJveC5jb20nLFxyXG4gICAgJ3RyYXNobWFpbC5jb20nLFxyXG4gICAgJ3lvcG1haWwuY29tJyxcclxuICAgICdnZXRuYWRhLmNvbScsXHJcbl07XHJcblxyXG4vKipcclxuICogVFI6IEUtcG9zdGEgZ2lyacWfaSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXHJcbiAqXHJcbiAqIERlc3Rla2xlbmVuIHZhbGlkYXN5b24ga3VyYWxsYXLEsTpcclxuICogLSBgcmVxdWlyZWRgOiBab3J1bmx1IGFsYW4ga29udHJvbMO8XHJcbiAqIC0gRS1wb3N0YSBmb3JtYXQgdmFsaWRhc3lvbnUgKG90b21hdGlrKVxyXG4gKiAtIGBhbGxvd2VkRG9tYWluc2A6IFNhZGVjZSBiZWxpcmxpIGRvbWFpbmxlcmkga2FidWwgZXRcclxuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCZWxpcmxpIGRvbWFpbmxlcmkgZW5nZWxsZVxyXG4gKiAtIGBibG9ja0Rpc3Bvc2FibGVgOiBUZWsga3VsbGFuxLFtbMSxayBlLXBvc3RhbGFyxLEgZW5nZWxsZVxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBlbWFpbCBpbnB1dC5cclxuICpcclxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XHJcbiAqIC0gYHJlcXVpcmVkYDogUmVxdWlyZWQgZmllbGQgY2hlY2tcclxuICogLSBFbWFpbCBmb3JtYXQgdmFsaWRhdGlvbiAoYXV0b21hdGljKVxyXG4gKiAtIGBhbGxvd2VkRG9tYWluc2A6IEFjY2VwdCBvbmx5IHNwZWNpZmljIGRvbWFpbnNcclxuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCbG9jayBzcGVjaWZpYyBkb21haW5zXHJcbiAqIC0gYGJsb2NrRGlzcG9zYWJsZWA6IEJsb2NrIGRpc3Bvc2FibGUgZW1haWxzXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQgZS1wb3N0YSBhbGFuxLFcclxuICogY29uc3QgZW1haWwgPSBuZXcgRW1haWxGaWVsZCgnZW1haWwnLCAnRS1wb3N0YScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gS3VydW1zYWwgZS1wb3N0YSB6b3J1bmx1XHJcbiAqIGNvbnN0IHdvcmtFbWFpbCA9IG5ldyBFbWFpbEZpZWxkKCd3b3JrRW1haWwnLCAnxLDFnyBFLXBvc3Rhc8SxJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxyXG4gKiAgIGFsbG93ZWREb21haW5zOiBbJ2NvbXBhbnkuY29tJywgJ2NvbXBhbnkub3JnJ10sXHJcbiAqICAgYmxvY2tEaXNwb3NhYmxlOiB0cnVlXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBFbWFpbEZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPHN0cmluZz4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdlbWFpbCc7XHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBFbWFpbEZpZWxkQ29uZmlnID0ge31cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEUtcG9zdGEgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBlbWFpbCB2YWxpZGF0aW9uLlxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPHN0cmluZz4ge1xyXG4gICAgICAgIGxldCBiYXNlOiB6LlpvZFR5cGU8c3RyaW5nPiA9IHouc3RyaW5nKCkuZW1haWwodCgnc3RyaW5nLmVtYWlsJykpO1xyXG5cclxuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKGVtYWlsKSA9PiBlbWFpbC50cmltKCkubGVuZ3RoID4gMCxcclxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogdCgncmVxdWlyZWQnKSB9XHJcbiAgICAgICAgICAgIClcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBEb21haW4ga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IERvbWFpbiBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucz8ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGFsbG93ZWQgPSB0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucztcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKGVtYWlsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKGVtYWlsKTtcclxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gZG9tYWluID8gYWxsb3dlZC5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiBmYWxzZTtcclxuICAgICAgICAgICAgICAgIH0sXHJcbiAgICAgICAgICAgICAgICB7XHJcbiAgICAgICAgICAgICAgICAgICAgbWVzc2FnZTogdCgnZW1haWwuYWxsb3dlZERvbWFpbnMnLCB7IGRvbWFpbnM6IGFsbG93ZWQuam9pbignLCAnKSB9KVxyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmJsb2NrZWREb21haW5zPy5sZW5ndGgpIHtcclxuICAgICAgICAgICAgY29uc3QgYmxvY2tlZCA9IHRoaXMuY29uZmlnLmJsb2NrZWREb21haW5zO1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5yZWZpbmUoXHJcbiAgICAgICAgICAgICAgICAoZW1haWwpID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBkb21haW4gPSB0aGlzLmV4dHJhY3REb21haW4oZW1haWwpO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBkb21haW4gPyAhYmxvY2tlZC5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiB0cnVlO1xyXG4gICAgICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogdCgnZW1haWwuYmxvY2tlZERvbWFpbicpIH1cclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5ibG9ja0Rpc3Bvc2FibGUpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKGVtYWlsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKGVtYWlsKTtcclxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gZG9tYWluID8gIURJU1BPU0FCTEVfRE9NQUlOUy5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiB0cnVlO1xyXG4gICAgICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogdCgnZW1haWwuYmxvY2tEaXNwb3NhYmxlJykgfVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgY29uc3QgcHJvY2Vzc2VkID0gei5wcmVwcm9jZXNzKFxyXG4gICAgICAgICAgICAodmFsKSA9PiB2YWwgPT09IG51bGwgPyAnJyA6IHZhbCxcclxuICAgICAgICAgICAgYmFzZVxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQocHJvY2Vzc2VkKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBFLXBvc3RhIGFkcmVzaW5kZW4gZG9tYWluJ2kgw6fEsWthcsSxci5cclxuICAgICAqIEVOOiBFeHRyYWN0cyBkb21haW4gZnJvbSBlbWFpbCBhZGRyZXNzLlxyXG4gICAgICovXHJcbiAgICBwcml2YXRlIGV4dHJhY3REb21haW4oZW1haWw6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIGNvbnN0IHBhcnRzID0gZW1haWwuc3BsaXQoJ0AnKTtcclxuICAgICAgICByZXR1cm4gcGFydHMubGVuZ3RoID09PSAyID8gcGFydHNbMV0gOiBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEUtcG9zdGF5xLEgbm9ybWFsaXplIGVkZXIgKGvDvMOnw7xrIGhhcmYpLlxyXG4gICAgICogRU46IE5vcm1hbGl6ZXMgZW1haWwgKGxvd2VyY2FzZSkuXHJcbiAgICAgKi9cclxuICAgIG5vcm1hbGl6ZSh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIGlmICghdmFsdWUpIHJldHVybiBudWxsO1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5sb3dlcmNhc2UgIT09IGZhbHNlID8gdmFsdWUudG9Mb3dlckNhc2UoKS50cmltKCkgOiB2YWx1ZS50cmltKCk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ9hIGFrdGFyxLFtIGnDp2luIGUtcG9zdGF5xLEgbm9ybWFsaXplIGVkZXIuXHJcbiAgICAgKiBFTjogTm9ybWFsaXplcyBlbWFpbCBmb3IgZXhwb3J0LlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSB0b0V4cG9ydCh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIHJldHVybiB0aGlzLm5vcm1hbGl6ZSh2YWx1ZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogxLDDp2UgYWt0YXLEsW1kYSBlLXBvc3RhecSxIG5vcm1hbGl6ZSBlZGVyLlxyXG4gICAgICogRU46IE5vcm1hbGl6ZXMgZW1haWwgb24gaW1wb3J0LlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIGlmIChyYXcgPT0gbnVsbCkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgIT09ICdzdHJpbmcnKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgY29uc3Qgbm9ybWFsaXplZCA9IHRoaXMubm9ybWFsaXplKHJhdyk7XHJcbiAgICAgICAgaWYgKCFub3JtYWxpemVkKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKG5vcm1hbGl6ZWQpLnN1Y2Nlc3MgPyBub3JtYWxpemVkIDogbnVsbDtcclxuICAgIH1cclxufSJdfQ==