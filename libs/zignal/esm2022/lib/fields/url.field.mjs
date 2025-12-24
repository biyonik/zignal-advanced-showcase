import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: URL girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - URL format validasyonu (otomatik)
 * - `allowedProtocols`: İzin verilen protokoller
 * - `requireHttps`: HTTPS zorunluluğu
 * - `allowedDomains`: Sadece belirli domainleri kabul et
 * - `blockedDomains`: Belirli domainleri engelle
 * - `requirePath`: Path zorunluluğu
 *
 * EN: Zignal field implementation for URL input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - URL format validation (automatic)
 * - `allowedProtocols`: Allowed protocols
 * - `requireHttps`: HTTPS requirement
 * - `allowedDomains`: Accept only specific domains
 * - `blockedDomains`: Block specific domains
 * - `requirePath`: Path requirement
 *
 * @example
 * ```typescript
 * // Basit URL alanı
 * const website = new UrlField('website', 'Web Sitesi', {
 *   required: true
 * });
 *
 * // Güvenli URL zorunlu
 * const secureUrl = new UrlField('apiEndpoint', 'API Endpoint', {
 *   required: true,
 *   requireHttps: true
 * });
 *
 * // Sadece belirli domainler
 * const socialUrl = new UrlField('linkedin', 'LinkedIn Profili', {
 *   allowedDomains: ['linkedin.com', 'www.linkedin.com']
 * });
 * ```
 */
export class UrlField extends BaseField {
    config;
    type = 'url';
    DEFAULT_PROTOCOLS = ['http', 'https'];
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: URL validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for URL validation.
     */
    schema() {
        let base = z.string().url(t('string.url'));
        // TR: Protokol kontrolü
        // EN: Protocol check
        const allowedProtocols = this.config.requireHttps
            ? ['https']
            : (this.config.allowedProtocols ?? this.DEFAULT_PROTOCOLS);
        base = base.refine((url) => {
            try {
                const parsed = new URL(url);
                const protocol = parsed.protocol.replace(':', '');
                return allowedProtocols.includes(protocol);
            }
            catch {
                return false;
            }
        }, {
            message: this.config.requireHttps
                ? 'URL HTTPS olmalıdır'
                : `İzin verilen protokoller: ${allowedProtocols.join(', ')}`
        });
        // TR: Domain kontrolü
        // EN: Domain check
        if (this.config.allowedDomains?.length) {
            const allowed = this.config.allowedDomains.map(d => d.toLowerCase());
            base = base.refine((url) => {
                const domain = this.extractDomain(url);
                return domain ? allowed.includes(domain.toLowerCase()) : false;
            }, { message: `İzin verilen domainler: ${this.config.allowedDomains.join(', ')}` });
        }
        if (this.config.blockedDomains?.length) {
            const blocked = this.config.blockedDomains.map(d => d.toLowerCase());
            base = base.refine((url) => {
                const domain = this.extractDomain(url);
                return domain ? !blocked.includes(domain.toLowerCase()) : true;
            }, { message: 'Bu domain kabul edilmiyor' });
        }
        // TR: Path kontrolü
        // EN: Path check
        if (this.config.requirePath) {
            base = base.refine((url) => {
                try {
                    const parsed = new URL(url);
                    return parsed.pathname.length > 1; // "/" dışında bir path olmalı
                }
                catch {
                    return false;
                }
            }, { message: 'URL bir path içermelidir' });
        }
        return this.applyRequired(base);
    }
    /**
     * TR: URL'den domain'i çıkarır.
     * EN: Extracts domain from URL.
     */
    extractDomain(url) {
        try {
            const parsed = new URL(url);
            return parsed.hostname;
        }
        catch {
            return null;
        }
    }
    /**
     * TR: URL'i normalize eder (trailing slash kaldır).
     * EN: Normalizes URL (remove trailing slash).
     */
    normalize(value) {
        if (!value)
            return null;
        let url = value.trim();
        // TR: Trailing slash kaldır (path yoksa)
        // EN: Remove trailing slash (if no path)
        try {
            const parsed = new URL(url);
            if (parsed.pathname === '/') {
                url = url.replace(/\/$/, '');
            }
        }
        catch {
            // Invalid URL, return as is
        }
        return url;
    }
    /**
     * TR: URL'in kısa gösterimini döndürür.
     * EN: Returns short display of URL.
     */
    present(value) {
        if (!value)
            return '-';
        try {
            const parsed = new URL(value);
            // TR: Protokol olmadan göster
            // EN: Display without protocol
            return parsed.hostname + (parsed.pathname !== '/' ? parsed.pathname : '');
        }
        catch {
            return value;
        }
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidXJsLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvdXJsLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBcUR6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F5Q0c7QUFDSCxNQUFNLE9BQU8sUUFBUyxTQUFRLFNBQWlCO0lBT2Q7SUFOcEIsSUFBSSxHQUFHLEtBQUssQ0FBQztJQUNMLGlCQUFpQixHQUFHLENBQUMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxDQUFDO0lBRXZELFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUF5QixFQUFFO1FBRXBELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBcUI7SUFHeEQsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBc0IsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQztRQUU5RCx3QkFBd0I7UUFDeEIscUJBQXFCO1FBQ3JCLE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZO1lBQzdDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQztZQUNYLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsZ0JBQWdCLElBQUksSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUM7UUFFL0QsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQ2QsQ0FBQyxHQUFHLEVBQUUsRUFBRTtZQUNKLElBQUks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UUFDOUUsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLE9BQU8sS0FBSyxDQUFDO1FBQ2pCLENBQUM7SUFDTCxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBVUkwgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBVcmxGaWVsZCBzxLFuxLFmxLEuXG4gKiBQcm90b2tvbCBrb250cm9sw7wgdmUgZG9tYWluIGvEsXPEsXRsYW1hbGFyxLEgc2HEn2xhci5cbiAqXG4gKiBFTjogVXJsRmllbGQgY2xhc3MgdXNlZCBmb3IgVVJMIGlucHV0LlxuICogUHJvdmlkZXMgcHJvdG9jb2wgY2hlY2tpbmcgYW5kIGRvbWFpbiByZXN0cmljdGlvbnMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IFVybEZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBVcmxGaWVsZC5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBVcmxGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcbiAgICAvKipcbiAgICAgKiBUUjogxLB6aW4gdmVyaWxlbiBwcm90b2tvbGxlci5cbiAgICAgKiBFTjogQWxsb3dlZCBwcm90b2NvbHMuXG4gICAgICogQGRlZmF1bHQgWydodHRwJywgJ2h0dHBzJ11cbiAgICAgKi9cbiAgICBhbGxvd2VkUHJvdG9jb2xzPzogc3RyaW5nW107XG5cbiAgICAvKipcbiAgICAgKiBUUjogSFRUUFMgem9ydW5sdSBtdT9cbiAgICAgKiBFTjogSXMgSFRUUFMgcmVxdWlyZWQ/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICByZXF1aXJlSHR0cHM/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IMSwemluIHZlcmlsZW4gZG9tYWlubGVyLiBCZWxpcnRpbGlyc2Ugc2FkZWNlIGJ1IGRvbWFpbmxlciBrYWJ1bCBlZGlsaXIuXG4gICAgICogRU46IEFsbG93ZWQgZG9tYWlucy4gSWYgc3BlY2lmaWVkLCBvbmx5IHRoZXNlIGRvbWFpbnMgYXJlIGFjY2VwdGVkLlxuICAgICAqL1xuICAgIGFsbG93ZWREb21haW5zPzogc3RyaW5nW107XG5cbiAgICAvKipcbiAgICAgKiBUUjogRW5nZWxsZW5lbiBkb21haW5sZXIuXG4gICAgICogRU46IEJsb2NrZWQgZG9tYWlucy5cbiAgICAgKi9cbiAgICBibG9ja2VkRG9tYWlucz86IHN0cmluZ1tdO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFBhdGggem9ydW5sdSBtdT8gKMO2cm46IGV4YW1wbGUuY29tL3BhdGgpXG4gICAgICogRU46IElzIHBhdGggcmVxdWlyZWQ/IChlLmcuLCBleGFtcGxlLmNvbS9wYXRoKVxuICAgICAqIEBkZWZhdWx0IGZhbHNlXG4gICAgICovXG4gICAgcmVxdWlyZVBhdGg/OiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRSOiBVUkwgZ2lyacWfaSBpw6dpbiBaaWduYWwgYWxhbiBpbXBsZW1lbnRhc3lvbnUuXG4gKlxuICogRGVzdGVrbGVuZW4gdmFsaWRhc3lvbiBrdXJhbGxhcsSxOlxuICogLSBgcmVxdWlyZWRgOiBab3J1bmx1IGFsYW4ga29udHJvbMO8XG4gKiAtIFVSTCBmb3JtYXQgdmFsaWRhc3lvbnUgKG90b21hdGlrKVxuICogLSBgYWxsb3dlZFByb3RvY29sc2A6IMSwemluIHZlcmlsZW4gcHJvdG9rb2xsZXJcbiAqIC0gYHJlcXVpcmVIdHRwc2A6IEhUVFBTIHpvcnVubHVsdcSfdVxuICogLSBgYWxsb3dlZERvbWFpbnNgOiBTYWRlY2UgYmVsaXJsaSBkb21haW5sZXJpIGthYnVsIGV0XG4gKiAtIGBibG9ja2VkRG9tYWluc2A6IEJlbGlybGkgZG9tYWlubGVyaSBlbmdlbGxlXG4gKiAtIGByZXF1aXJlUGF0aGA6IFBhdGggem9ydW5sdWx1xJ91XG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgVVJMIGlucHV0LlxuICpcbiAqIFN1cHBvcnRlZCB2YWxpZGF0aW9uIHJ1bGVzOlxuICogLSBgcmVxdWlyZWRgOiBSZXF1aXJlZCBmaWVsZCBjaGVja1xuICogLSBVUkwgZm9ybWF0IHZhbGlkYXRpb24gKGF1dG9tYXRpYylcbiAqIC0gYGFsbG93ZWRQcm90b2NvbHNgOiBBbGxvd2VkIHByb3RvY29sc1xuICogLSBgcmVxdWlyZUh0dHBzYDogSFRUUFMgcmVxdWlyZW1lbnRcbiAqIC0gYGFsbG93ZWREb21haW5zYDogQWNjZXB0IG9ubHkgc3BlY2lmaWMgZG9tYWluc1xuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCbG9jayBzcGVjaWZpYyBkb21haW5zXG4gKiAtIGByZXF1aXJlUGF0aGA6IFBhdGggcmVxdWlyZW1lbnRcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gQmFzaXQgVVJMIGFsYW7EsVxuICogY29uc3Qgd2Vic2l0ZSA9IG5ldyBVcmxGaWVsZCgnd2Vic2l0ZScsICdXZWIgU2l0ZXNpJywge1xuICogICByZXF1aXJlZDogdHJ1ZVxuICogfSk7XG4gKlxuICogLy8gR8O8dmVubGkgVVJMIHpvcnVubHVcbiAqIGNvbnN0IHNlY3VyZVVybCA9IG5ldyBVcmxGaWVsZCgnYXBpRW5kcG9pbnQnLCAnQVBJIEVuZHBvaW50Jywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgcmVxdWlyZUh0dHBzOiB0cnVlXG4gKiB9KTtcbiAqXG4gKiAvLyBTYWRlY2UgYmVsaXJsaSBkb21haW5sZXJcbiAqIGNvbnN0IHNvY2lhbFVybCA9IG5ldyBVcmxGaWVsZCgnbGlua2VkaW4nLCAnTGlua2VkSW4gUHJvZmlsaScsIHtcbiAqICAgYWxsb3dlZERvbWFpbnM6IFsnbGlua2VkaW4uY29tJywgJ3d3dy5saW5rZWRpbi5jb20nXVxuICogfSk7XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGNsYXNzIFVybEZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPHN0cmluZz4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAndXJsJztcbiAgICBwcml2YXRlIHJlYWRvbmx5IERFRkFVTFRfUFJPVE9DT0xTID0gWydodHRwJywgJ2h0dHBzJ107XG5cbiAgICBjb25zdHJ1Y3RvcihcbiAgICAgICAgbmFtZTogc3RyaW5nLFxuICAgICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBVcmxGaWVsZENvbmZpZyA9IHt9XG4gICAgKSB7XG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBVUkwgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXG4gICAgICogRU46IENyZWF0ZXMgWm9kIHNjaGVtYSBmb3IgVVJMIHZhbGlkYXRpb24uXG4gICAgICovXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxzdHJpbmc+IHtcbiAgICAgICAgbGV0IGJhc2U6IHouWm9kVHlwZTxzdHJpbmc+ID0gei5zdHJpbmcoKS51cmwodCgnc3RyaW5nLnVybCcpKTtcblxuICAgICAgICAvLyBUUjogUHJvdG9rb2wga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBQcm90b2NvbCBjaGVja1xuICAgICAgICBjb25zdCBhbGxvd2VkUHJvdG9jb2xzID0gdGhpcy5jb25maWcucmVxdWlyZUh0dHBzXG4gICAgICAgICAgICA/IFsnaHR0cHMnXVxuICAgICAgICAgICAgOiAodGhpcy5jb25maWcuYWxsb3dlZFByb3RvY29scyA/PyB0aGlzLkRFRkFVTFRfUFJPVE9DT0xTKTtcblxuICAgICAgICBiYXNlID0gYmFzZS5yZWZpbmUoXG4gICAgICAgICAgICAodXJsKSA9PiB7XG4gICAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgcGFyc2VkID0gbmV3IFVSTCh1cmwpO1xuICAgICAgICAgICAgICAgICAgICBjb25zdCBwcm90b2NvbCA9IHBhcnNlZC5wcm90b2NvbC5yZXBsYWNlKCc6JywgJycpO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gYWxsb3dlZFByb3RvY29scy5pbmNsdWRlcyhwcm90b2NvbCk7XG4gICAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgIG1lc3NhZ2U6IHRoaXMuY29uZmlnLnJlcXVpcmVIdHRwc1xuICAgICAgICAgICAgICAgICAgICA/ICdVUkwgSFRUUFMgb2xtYWzEsWTEsXInXG4gICAgICAgICAgICAgICAgICAgIDogYMSwemluIHZlcmlsZW4gcHJvdG9rb2xsZXI6ICR7YWxsb3dlZFByb3RvY29scy5qb2luKCcsICcpfWBcbiAgICAgICAgICAgIH1cbiAgICAgICAgKTtcblxuICAgICAgICAvLyBUUjogRG9tYWluIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogRG9tYWluIGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucz8ubGVuZ3RoKSB7XG4gICAgICAgICAgICBjb25zdCBhbGxvd2VkID0gdGhpcy5jb25maWcuYWxsb3dlZERvbWFpbnMubWFwKGQgPT4gZC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZmluZShcbiAgICAgICAgICAgICAgICAodXJsKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IGRvbWFpbiA9IHRoaXMuZXh0cmFjdERvbWFpbih1cmwpO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gZG9tYWluID8gYWxsb3dlZC5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiBmYWxzZTtcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHsgbWVzc2FnZTogYMSwemluIHZlcmlsZW4gZG9tYWlubGVyOiAke3RoaXMuY29uZmlnLmFsbG93ZWREb21haW5zLmpvaW4oJywgJyl9YCB9XG4gICAgICAgICAgICApO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmJsb2NrZWREb21haW5zPy5sZW5ndGgpIHtcbiAgICAgICAgICAgIGNvbnN0IGJsb2NrZWQgPSB0aGlzLmNvbmZpZy5ibG9ja2VkRG9tYWlucy5tYXAoZCA9PiBkLnRvTG93ZXJDYXNlKCkpO1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxuICAgICAgICAgICAgICAgICh1cmwpID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKHVybCk7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBkb21haW4gPyAhYmxvY2tlZC5pbmNsdWRlcyhkb21haW4udG9Mb3dlckNhc2UoKSkgOiB0cnVlO1xuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgeyBtZXNzYWdlOiAnQnUgZG9tYWluIGthYnVsIGVkaWxtaXlvcicgfVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBQYXRoIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogUGF0aCBjaGVja1xuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZVBhdGgpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZmluZShcbiAgICAgICAgICAgICAgICAodXJsKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgICAgICAgICBjb25zdCBwYXJzZWQgPSBuZXcgVVJMKHVybCk7XG4gICAgICAgICAgICAgICAgICAgICAgICByZXR1cm4gcGFyc2VkLnBhdGhuYW1lLmxlbmd0aCA+IDE7IC8vIFwiL1wiIGTEscWfxLFuZGEgYmlyIHBhdGggb2xtYWzEsVxuICAgICAgICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgeyBtZXNzYWdlOiAnVVJMIGJpciBwYXRoIGnDp2VybWVsaWRpcicgfVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFVSTCdkZW4gZG9tYWluJ2kgw6fEsWthcsSxci5cbiAgICAgKiBFTjogRXh0cmFjdHMgZG9tYWluIGZyb20gVVJMLlxuICAgICAqL1xuICAgIHByaXZhdGUgZXh0cmFjdERvbWFpbih1cmw6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICAgICAgICB0cnkge1xuICAgICAgICAgICAgY29uc3QgcGFyc2VkID0gbmV3IFVSTCh1cmwpO1xuICAgICAgICAgICAgcmV0dXJuIHBhcnNlZC5ob3N0bmFtZTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBVUkwnaSBub3JtYWxpemUgZWRlciAodHJhaWxpbmcgc2xhc2gga2FsZMSxcikuXG4gICAgICogRU46IE5vcm1hbGl6ZXMgVVJMIChyZW1vdmUgdHJhaWxpbmcgc2xhc2gpLlxuICAgICAqL1xuICAgIG5vcm1hbGl6ZSh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xuICAgICAgICBpZiAoIXZhbHVlKSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IHVybCA9IHZhbHVlLnRyaW0oKTtcblxuICAgICAgICAvLyBUUjogVHJhaWxpbmcgc2xhc2gga2FsZMSxciAocGF0aCB5b2tzYSlcbiAgICAgICAgLy8gRU46IFJlbW92ZSB0cmFpbGluZyBzbGFzaCAoaWYgbm8gcGF0aClcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsKTtcbiAgICAgICAgICAgIGlmIChwYXJzZWQucGF0aG5hbWUgPT09ICcvJykge1xuICAgICAgICAgICAgICAgIHVybCA9IHVybC5yZXBsYWNlKC9cXC8kLywgJycpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgIC8vIEludmFsaWQgVVJMLCByZXR1cm4gYXMgaXNcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB1cmw7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFVSTCdpbiBrxLFzYSBnw7ZzdGVyaW1pbmkgZMO2bmTDvHLDvHIuXG4gICAgICogRU46IFJldHVybnMgc2hvcnQgZGlzcGxheSBvZiBVUkwuXG4gICAgICovXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB7XG4gICAgICAgIGlmICghdmFsdWUpIHJldHVybiAnLSc7XG5cbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodmFsdWUpO1xuICAgICAgICAgICAgLy8gVFI6IFByb3Rva29sIG9sbWFkYW4gZ8O2c3RlclxuICAgICAgICAgICAgLy8gRU46IERpc3BsYXkgd2l0aG91dCBwcm90b2NvbFxuICAgICAgICAgICAgcmV0dXJuIHBhcnNlZC5ob3N0bmFtZSArIChwYXJzZWQucGF0aG5hbWUgIT09ICcvJyA/IHBhcnNlZC5wYXRobmFtZSA6ICcnKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICByZXR1cm4gdmFsdWU7XG4gICAgICAgIH1cbiAgICB9XG59Il19