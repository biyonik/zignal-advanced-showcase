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
        return this.applyRequired(base);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZW1haWwuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9lbWFpbC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFjLENBQUMsRUFBQyxNQUFNLFNBQVMsQ0FBQztBQWtEdkM7OztHQUdHO0FBQ0gsTUFBTSxrQkFBa0IsR0FBRztJQUN2QixjQUFjO0lBQ2QsZUFBZTtJQUNmLG1CQUFtQjtJQUNuQixnQkFBZ0I7SUFDaEIsa0JBQWtCO0lBQ2xCLGVBQWU7SUFDZixlQUFlO0lBQ2YsZUFBZTtJQUNmLGFBQWE7SUFDYixhQUFhO0NBQ2hCLENBQUM7QUFFRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBaUNHO0FBQ0gsTUFBTSxPQUFPLFVBQVcsU0FBUSxTQUFpQjtJQUtoQjtJQUpwQixJQUFJLEdBQUcsT0FBTyxDQUFDO0lBQ3hCLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUEyQixFQUFFO1FBRXRELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBdUI7SUFHMUQsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBc0IsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQztRQUVsRSxzQkFBc0I7UUFDdEIsbUJBQW1CO1FBQ25CLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjLEVBQUUsTUFBTSxFQUFFLENBQUM7WUFDckMsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUM7WUFDM0MsSUFBSSxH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QUksQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDdkMsSUFBSSxDQUFDLFVBQVU7WUFBRSxPQUFPLElBQUksQ0FBQztRQUU3QixPQUFPLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsVUFBVSxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxVQUFVLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztJQUMzRSxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQge0ZpZWxkQ29uZmlnLCB0fSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogRS1wb3N0YSBnaXJpxZ9pIGnDp2luIGt1bGxhbsSxbGFuIEVtYWlsRmllbGQgc8SxbsSxZsSxLlxuICogT3RvbWF0aWsgZS1wb3N0YSBmb3JtYXTEsSB2YWxpZGFzeW9udSB2ZSBvcHNpeW9uZWwgZG9tYWluIGtvbnRyb2zDvCBzYcSfbGFyLlxuICpcbiAqIEVOOiBFbWFpbEZpZWxkIGNsYXNzIHVzZWQgZm9yIGVtYWlsIGlucHV0LlxuICogUHJvdmlkZXMgYXV0b21hdGljIGVtYWlsIGZvcm1hdCB2YWxpZGF0aW9uIGFuZCBvcHRpb25hbCBkb21haW4gY29udHJvbC5cbiAqXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXG4gKi9cblxuLyoqXG4gKiBUUjogRW1haWxGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgRW1haWxGaWVsZC5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBFbWFpbEZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiDEsHppbiB2ZXJpbGVuIGRvbWFpbiBsaXN0ZXNpLiBCZWxpcnRpbGlyc2Ugc2FkZWNlIGJ1IGRvbWFpbmxlciBrYWJ1bCBlZGlsaXIuXG4gICAgICogRU46IExpc3Qgb2YgYWxsb3dlZCBkb21haW5zLiBJZiBzcGVjaWZpZWQsIG9ubHkgdGhlc2UgZG9tYWlucyBhcmUgYWNjZXB0ZWQuXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZSBbJ2dtYWlsLmNvbScsICdvdXRsb29rLmNvbScsICdjb21wYW55LmNvbSddXG4gICAgICovXG4gICAgYWxsb3dlZERvbWFpbnM/OiBzdHJpbmdbXTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBFbmdlbGxlbmVuIGRvbWFpbiBsaXN0ZXNpLlxuICAgICAqIEVOOiBMaXN0IG9mIGJsb2NrZWQgZG9tYWlucy5cbiAgICAgKlxuICAgICAqIEBleGFtcGxlIFsndGVtcG1haWwuY29tJywgJ3Rocm93YXdheS5jb20nXVxuICAgICAqL1xuICAgIGJsb2NrZWREb21haW5zPzogc3RyaW5nW107XG5cbiAgICAvKipcbiAgICAgKiBUUjogVGVrIGt1bGxhbsSxbWzEsWsgKGRpc3Bvc2FibGUpIGUtcG9zdGEgYWRyZXNsZXJpbmkgZW5nZWxsZS5cbiAgICAgKiBFTjogQmxvY2sgZGlzcG9zYWJsZSBlbWFpbCBhZGRyZXNzZXMuXG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBibG9ja0Rpc3Bvc2FibGU/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEUtcG9zdGF5xLEga8O8w6fDvGsgaGFyZmUgZMO2bsO8xZ90w7xyLlxuICAgICAqIEVOOiBDb252ZXJ0IGVtYWlsIHRvIGxvd2VyY2FzZS5cbiAgICAgKiBAZGVmYXVsdCB0cnVlXG4gICAgICovXG4gICAgbG93ZXJjYXNlPzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBUUjogWWF5Z8SxbiB0ZWsga3VsbGFuxLFtbMSxayBlLXBvc3RhIGRvbWFpbmxlcmkuXG4gKiBFTjogQ29tbW9uIGRpc3Bvc2FibGUgZW1haWwgZG9tYWlucy5cbiAqL1xuY29uc3QgRElTUE9TQUJMRV9ET01BSU5TID0gW1xuICAgICd0ZW1wbWFpbC5jb20nLFxuICAgICd0aHJvd2F3YXkuY29tJyxcbiAgICAnZ3VlcnJpbGxhbWFpbC5jb20nLFxuICAgICdtYWlsaW5hdG9yLmNvbScsXG4gICAgJzEwbWludXRlbWFpbC5jb20nLFxuICAgICd0ZW1wLW1haWwub3JnJyxcbiAgICAnZmFrZWluYm94LmNvbScsXG4gICAgJ3RyYXNobWFpbC5jb20nLFxuICAgICd5b3BtYWlsLmNvbScsXG4gICAgJ2dldG5hZGEuY29tJyxcbl07XG5cbi8qKlxuICogVFI6IEUtcG9zdGEgZ2lyacWfaSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXG4gKlxuICogRGVzdGVrbGVuZW4gdmFsaWRhc3lvbiBrdXJhbGxhcsSxOlxuICogLSBgcmVxdWlyZWRgOiBab3J1bmx1IGFsYW4ga29udHJvbMO8XG4gKiAtIEUtcG9zdGEgZm9ybWF0IHZhbGlkYXN5b251IChvdG9tYXRpaylcbiAqIC0gYGFsbG93ZWREb21haW5zYDogU2FkZWNlIGJlbGlybGkgZG9tYWlubGVyaSBrYWJ1bCBldFxuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCZWxpcmxpIGRvbWFpbmxlcmkgZW5nZWxsZVxuICogLSBgYmxvY2tEaXNwb3NhYmxlYDogVGVrIGt1bGxhbsSxbWzEsWsgZS1wb3N0YWxhcsSxIGVuZ2VsbGVcbiAqXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBlbWFpbCBpbnB1dC5cbiAqXG4gKiBTdXBwb3J0ZWQgdmFsaWRhdGlvbiBydWxlczpcbiAqIC0gYHJlcXVpcmVkYDogUmVxdWlyZWQgZmllbGQgY2hlY2tcbiAqIC0gRW1haWwgZm9ybWF0IHZhbGlkYXRpb24gKGF1dG9tYXRpYylcbiAqIC0gYGFsbG93ZWREb21haW5zYDogQWNjZXB0IG9ubHkgc3BlY2lmaWMgZG9tYWluc1xuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCbG9jayBzcGVjaWZpYyBkb21haW5zXG4gKiAtIGBibG9ja0Rpc3Bvc2FibGVgOiBCbG9jayBkaXNwb3NhYmxlIGVtYWlsc1xuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBCYXNpdCBlLXBvc3RhIGFsYW7EsVxuICogY29uc3QgZW1haWwgPSBuZXcgRW1haWxGaWVsZCgnZW1haWwnLCAnRS1wb3N0YScsIHtcbiAqICAgcmVxdWlyZWQ6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIEt1cnVtc2FsIGUtcG9zdGEgem9ydW5sdVxuICogY29uc3Qgd29ya0VtYWlsID0gbmV3IEVtYWlsRmllbGQoJ3dvcmtFbWFpbCcsICfEsMWfIEUtcG9zdGFzxLEnLCB7XG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxuICogICBhbGxvd2VkRG9tYWluczogWydjb21wYW55LmNvbScsICdjb21wYW55Lm9yZyddLFxuICogICBibG9ja0Rpc3Bvc2FibGU6IHRydWVcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBFbWFpbEZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPHN0cmluZz4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAnZW1haWwnO1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IEVtYWlsRmllbGRDb25maWcgPSB7fVxuICAgICkge1xuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRS1wb3N0YSB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBlbWFpbCB2YWxpZGF0aW9uLlxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gICAgICAgIGxldCBiYXNlOiB6LlpvZFR5cGU8c3RyaW5nPiA9IHouc3RyaW5nKCkuZW1haWwodCgnc3RyaW5nLmVtYWlsJykpO1xuXG4gICAgICAgIC8vIFRSOiBEb21haW4ga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBEb21haW4gY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmFsbG93ZWREb21haW5zPy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnN0IGFsbG93ZWQgPSB0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucztcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZmluZShcbiAgICAgICAgICAgICAgICAoZW1haWwpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKGVtYWlsKTtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGRvbWFpbiA/IGFsbG93ZWQuaW5jbHVkZXMoZG9tYWluLnRvTG93ZXJDYXNlKCkpIDogZmFsc2U7XG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICAgIG1lc3NhZ2U6IHQoJ2VtYWlsLmFsbG93ZWREb21haW5zJywgeyBkb21haW5zOiBhbGxvd2VkLmpvaW4oJywgJykgfSlcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmJsb2NrZWREb21haW5zPy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnN0IGJsb2NrZWQgPSB0aGlzLmNvbmZpZy5ibG9ja2VkRG9tYWlucztcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZmluZShcbiAgICAgICAgICAgICAgICAoZW1haWwpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKGVtYWlsKTtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGRvbWFpbiA/ICFibG9ja2VkLmluY2x1ZGVzKGRvbWFpbi50b0xvd2VyQ2FzZSgpKSA6IHRydWU7XG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7IG1lc3NhZ2U6IHQoJ2VtYWlsLmJsb2NrZWREb21haW4nKSB9XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmJsb2NrRGlzcG9zYWJsZSkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxuICAgICAgICAgICAgICAgIChlbWFpbCkgPT4ge1xuICAgICAgICAgICAgICAgICAgICBjb25zdCBkb21haW4gPSB0aGlzLmV4dHJhY3REb21haW4oZW1haWwpO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gZG9tYWluID8gIURJU1BPU0FCTEVfRE9NQUlOUy5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiB0cnVlO1xuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgeyBtZXNzYWdlOiB0KCdlbWFpbC5ibG9ja0Rpc3Bvc2FibGUnKSB9XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHRoaXMuYXBwbHlSZXF1aXJlZChiYXNlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRS1wb3N0YSBhZHJlc2luZGVuIGRvbWFpbidpIMOnxLFrYXLEsXIuXG4gICAgICogRU46IEV4dHJhY3RzIGRvbWFpbiBmcm9tIGVtYWlsIGFkZHJlc3MuXG4gICAgICovXG4gICAgcHJpdmF0ZSBleHRyYWN0RG9tYWluKGVtYWlsOiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgICAgY29uc3QgcGFydHMgPSBlbWFpbC5zcGxpdCgnQCcpO1xuICAgICAgICByZXR1cm4gcGFydHMubGVuZ3RoID09PSAyID8gcGFydHNbMV0gOiBudWxsO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBFLXBvc3RhecSxIG5vcm1hbGl6ZSBlZGVyIChrw7zDp8O8ayBoYXJmKS5cbiAgICAgKiBFTjogTm9ybWFsaXplcyBlbWFpbCAobG93ZXJjYXNlKS5cbiAgICAgKi9cbiAgICBub3JtYWxpemUodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgICAgaWYgKCF2YWx1ZSkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5sb3dlcmNhc2UgIT09IGZhbHNlID8gdmFsdWUudG9Mb3dlckNhc2UoKS50cmltKCkgOiB2YWx1ZS50cmltKCk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IETEscWfYSBha3RhcsSxbSBpw6dpbiBlLXBvc3RhecSxIG5vcm1hbGl6ZSBlZGVyLlxuICAgICAqIEVOOiBOb3JtYWxpemVzIGVtYWlsIGZvciBleHBvcnQuXG4gICAgICovXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgICAgcmV0dXJuIHRoaXMubm9ybWFsaXplKHZhbHVlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogxLDDp2UgYWt0YXLEsW1kYSBlLXBvc3RhecSxIG5vcm1hbGl6ZSBlZGVyLlxuICAgICAqIEVOOiBOb3JtYWxpemVzIGVtYWlsIG9uIGltcG9ydC5cbiAgICAgKi9cbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IHN0cmluZyB8IG51bGwge1xuICAgICAgICBpZiAocmF3ID09IG51bGwpIHJldHVybiBudWxsO1xuICAgICAgICBpZiAodHlwZW9mIHJhdyAhPT0gJ3N0cmluZycpIHJldHVybiBudWxsO1xuXG4gICAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSB0aGlzLm5vcm1hbGl6ZShyYXcpO1xuICAgICAgICBpZiAoIW5vcm1hbGl6ZWQpIHJldHVybiBudWxsO1xuXG4gICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShub3JtYWxpemVkKS5zdWNjZXNzID8gbm9ybWFsaXplZCA6IG51bGw7XG4gICAgfVxufSJdfQ==