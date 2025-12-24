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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidXJsLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvdXJsLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBcUR6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F5Q0c7QUFDSCxNQUFNLE9BQU8sUUFBUyxTQUFRLFNBQWlCO0lBT2Q7SUFOcEIsSUFBSSxHQUFHLEtBQUssQ0FBQztJQUNMLGlCQUFpQixHQUFHLENBQUMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxDQUFDO0lBRXZELFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUF5QixFQUFFO1FBRXBELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBcUI7SUFHeEQsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBc0IsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDLENBQUMsQ0FBQztRQUU5RCx3QkFBd0I7UUFDeEIscUJBQXFCO1FBQ3JCLE1BQU0sZ0JBQWdCLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZO1lBQzdDLENBQUMsQ0FBQyxDQUFDLE9BQU8sQ0FBQztZQUNYLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsZ0JBQWdCLElBQUksSUFBSSxDQUFDLGlCQUFpQixDQUFDLENBQUM7UUFFL0QsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQ2QsQ0FBQyxHQUFHLEVBQUUsRUFBRTtZQUNKLElBQUksQ0FBQztnQkFDRCxNQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDNUIsTUFBTSxRQUFRLEdBQUcsTUFBTSxDQUFDLFFBQVEsQ0FBQyxPQUFPLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxDQUFDO2dCQUNsRCxPQUFPLGdCQUFnQixDQUFDLFFBQVEsQ0FBQyxRQUFRLENBQUMsQ0FBQztZQUMvQyxDQUFDO1lBQUMsTUFBTSxDQUFDO2dCQUNMLE9BQU8sS0FBSyxDQUFDO1lBQ2pCLENBQUM7UUFDTCxDQUFDLEVBQ0Q7WUFDSSxPQUFPLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZO2dCQUM3QixDQUFDLENBQUMscUJBQXFCO2dCQUN2QixDQUFDLENBQUMsNkJBQTZCLGdCQUFnQixDQUFDLElBQUksQ0FBQyxJQUFJLENBQUMsRUFBRTtTQUNuRSxDQUNKLENBQUM7UUFFRixzQkFBc0I7UUFDdEIsbUJBQW1CO1FBQ25CLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjLEVBQUUsTUFBTSxFQUFFLENBQUM7WUFDckMsTUFBTSxPQUFPLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLFdBQVcsRUFBRSxDQUFDLENBQUM7WUFDckUsSUFBSSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQ2QsQ0FBQyxHQUFHLEVBQUUsRUFBRTtnQkFDSixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsYUFBYSxDQUFDLEdBQUcsQ0FBQyxDQUFDO2dCQUN2QyxPQUFPLE1BQU0sQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsS0FBSyxDQUFDO1lBQ25FLENBQUMsRUFDRCxFQUFFLE9BQU8sRUFBRSwyQkFBMkIsSUFBSSxDQUFDLE1BQU0sQ0FBQyxjQUFjLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxFQUFFLEVBQUUsQ0FDbEYsQ0FBQztRQUNOLENBQUM7UUFFRCxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsY0FBYyxFQUFFLE1BQU0sRUFBRSxDQUFDO1lBQ3JDLE1BQU0sT0FBTyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsY0FBYyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxDQUFDO1lBQ3JFLElBQUksR0FBRyxJQUFJLENBQUMsTUFBTSxDQUNkLENBQUMsR0FBRyxFQUFFLEVBQUU7Z0JBQ0osTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLGFBQWEsQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDdkMsT0FBTyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUMsT0FBTyxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsV0FBVyxFQUFFLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1lBQ25FLENBQUMsRUFDRCxFQUFFLE9BQU8sRUFBRSwyQkFBMkIsRUFBRSxDQUMzQyxDQUFDO1FBQ04sQ0FBQztRQUVELG9CQUFvQjtRQUNwQixpQkFBaUI7UUFDakIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLFdBQVcsRUFBRSxDQUFDO1lBQzFCLElBQUksR0FBRyxJQUFJLENBQUMsTUFBTSxDQUNkLENBQUMsR0FBRyxFQUFFLEVBQUU7Z0JBQ0osSUFBSSxDQUFDO29CQUNELE1BQU0sTUFBTSxHQUFHLElBQUksR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO29CQUM1QixPQUFPLE1BQU0sQ0FBQyxRQUFRLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBQyxDQUFDLDhCQUE4QjtnQkFDckUsQ0FBQztnQkFBQyxNQUFNLENBQUM7b0JBQ0wsT0FBTyxLQUFLLENBQUM7Z0JBQ2pCLENBQUM7WUFDTCxDQUFDLEVBQ0QsRUFBRSxPQUFPLEVBQUUsMEJBQTBCLEVBQUUsQ0FDMUMsQ0FBQztRQUNOLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUVEOzs7T0FHRztJQUNLLGFBQWEsQ0FBQyxHQUFXO1FBQzdCLElBQUksQ0FBQztZQUNELE1BQU0sTUFBTSxHQUFHLElBQUksR0FBRyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQzVCLE9BQU8sTUFBTSxDQUFDLFFBQVEsQ0FBQztRQUMzQixDQUFDO1FBQUMsTUFBTSxDQUFDO1lBQ0wsT0FBTyxJQUFJLENBQUM7UUFDaEIsQ0FBQztJQUNMLENBQUM7SUFFRDs7O09BR0c7SUFDSCxTQUFTLENBQUMsS0FBb0I7UUFDMUIsSUFBSSxDQUFDLEtBQUs7WUFBRSxPQUFPLElBQUksQ0FBQztRQUN4QixJQUFJLEdBQUcsR0FBRyxLQUFLLENBQUMsSUFBSSxFQUFFLENBQUM7UUFFdkIseUNBQXlDO1FBQ3pDLHlDQUF5QztRQUN6QyxJQUFJLENBQUM7WUFDRCxNQUFNLE1BQU0sR0FBRyxJQUFJLEdBQUcsQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUM1QixJQUFJLE1BQU0sQ0FBQyxRQUFRLEtBQUssR0FBRyxFQUFFLENBQUM7Z0JBQzFCLEdBQUcsR0FBRyxHQUFHLENBQUMsT0FBTyxDQUFDLEtBQUssRUFBRSxFQUFFLENBQUMsQ0FBQztZQUNqQyxDQUFDO1FBQ0wsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLDRCQUE0QjtRQUNoQyxDQUFDO1FBRUQsT0FBTyxHQUFHLENBQUM7SUFDZixDQUFDO0lBRUQ7OztPQUdHO0lBQ00sT0FBTyxDQUFDLEtBQW9CO1FBQ2pDLElBQUksQ0FBQyxLQUFLO1lBQUUsT0FBTyxHQUFHLENBQUM7UUFFdkIsSUFBSSxDQUFDO1lBQ0QsTUFBTSxNQUFNLEdBQUcsSUFBSSxHQUFHLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDOUIsOEJBQThCO1lBQzlCLCtCQUErQjtZQUMvQixPQUFPLE1BQU0sQ0FBQyxRQUFRLEdBQUcsQ0FBQyxNQUFNLENBQUMsUUFBUSxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsTUFBTSxDQUFDLFFBQVEsQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUM7UUFDOUUsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLE9BQU8sS0FBSyxDQUFDO1FBQ2pCLENBQUM7SUFDTCxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcclxuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcclxuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBVUkwgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBVcmxGaWVsZCBzxLFuxLFmxLEuXHJcbiAqIFByb3Rva29sIGtvbnRyb2zDvCB2ZSBkb21haW4ga8Sxc8SxdGxhbWFsYXLEsSBzYcSfbGFyLlxyXG4gKlxyXG4gKiBFTjogVXJsRmllbGQgY2xhc3MgdXNlZCBmb3IgVVJMIGlucHV0LlxyXG4gKiBQcm92aWRlcyBwcm90b2NvbCBjaGVja2luZyBhbmQgZG9tYWluIHJlc3RyaWN0aW9ucy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBVcmxGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxyXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBVcmxGaWVsZC5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgVXJsRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsHppbiB2ZXJpbGVuIHByb3Rva29sbGVyLlxyXG4gICAgICogRU46IEFsbG93ZWQgcHJvdG9jb2xzLlxyXG4gICAgICogQGRlZmF1bHQgWydodHRwJywgJ2h0dHBzJ11cclxuICAgICAqL1xyXG4gICAgYWxsb3dlZFByb3RvY29scz86IHN0cmluZ1tdO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEhUVFBTIHpvcnVubHUgbXU/XHJcbiAgICAgKiBFTjogSXMgSFRUUFMgcmVxdWlyZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICByZXF1aXJlSHR0cHM/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IMSwemluIHZlcmlsZW4gZG9tYWlubGVyLiBCZWxpcnRpbGlyc2Ugc2FkZWNlIGJ1IGRvbWFpbmxlciBrYWJ1bCBlZGlsaXIuXHJcbiAgICAgKiBFTjogQWxsb3dlZCBkb21haW5zLiBJZiBzcGVjaWZpZWQsIG9ubHkgdGhlc2UgZG9tYWlucyBhcmUgYWNjZXB0ZWQuXHJcbiAgICAgKi9cclxuICAgIGFsbG93ZWREb21haW5zPzogc3RyaW5nW107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRW5nZWxsZW5lbiBkb21haW5sZXIuXHJcbiAgICAgKiBFTjogQmxvY2tlZCBkb21haW5zLlxyXG4gICAgICovXHJcbiAgICBibG9ja2VkRG9tYWlucz86IHN0cmluZ1tdO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFBhdGggem9ydW5sdSBtdT8gKMO2cm46IGV4YW1wbGUuY29tL3BhdGgpXHJcbiAgICAgKiBFTjogSXMgcGF0aCByZXF1aXJlZD8gKGUuZy4sIGV4YW1wbGUuY29tL3BhdGgpXHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICByZXF1aXJlUGF0aD86IGJvb2xlYW47XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogVVJMIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XHJcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxyXG4gKiAtIFVSTCBmb3JtYXQgdmFsaWRhc3lvbnUgKG90b21hdGlrKVxyXG4gKiAtIGBhbGxvd2VkUHJvdG9jb2xzYDogxLB6aW4gdmVyaWxlbiBwcm90b2tvbGxlclxyXG4gKiAtIGByZXF1aXJlSHR0cHNgOiBIVFRQUyB6b3J1bmx1bHXEn3VcclxuICogLSBgYWxsb3dlZERvbWFpbnNgOiBTYWRlY2UgYmVsaXJsaSBkb21haW5sZXJpIGthYnVsIGV0XHJcbiAqIC0gYGJsb2NrZWREb21haW5zYDogQmVsaXJsaSBkb21haW5sZXJpIGVuZ2VsbGVcclxuICogLSBgcmVxdWlyZVBhdGhgOiBQYXRoIHpvcnVubHVsdcSfdVxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBVUkwgaW5wdXQuXHJcbiAqXHJcbiAqIFN1cHBvcnRlZCB2YWxpZGF0aW9uIHJ1bGVzOlxyXG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXHJcbiAqIC0gVVJMIGZvcm1hdCB2YWxpZGF0aW9uIChhdXRvbWF0aWMpXHJcbiAqIC0gYGFsbG93ZWRQcm90b2NvbHNgOiBBbGxvd2VkIHByb3RvY29sc1xyXG4gKiAtIGByZXF1aXJlSHR0cHNgOiBIVFRQUyByZXF1aXJlbWVudFxyXG4gKiAtIGBhbGxvd2VkRG9tYWluc2A6IEFjY2VwdCBvbmx5IHNwZWNpZmljIGRvbWFpbnNcclxuICogLSBgYmxvY2tlZERvbWFpbnNgOiBCbG9jayBzcGVjaWZpYyBkb21haW5zXHJcbiAqIC0gYHJlcXVpcmVQYXRoYDogUGF0aCByZXF1aXJlbWVudFxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIEJhc2l0IFVSTCBhbGFuxLFcclxuICogY29uc3Qgd2Vic2l0ZSA9IG5ldyBVcmxGaWVsZCgnd2Vic2l0ZScsICdXZWIgU2l0ZXNpJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBHw7x2ZW5saSBVUkwgem9ydW5sdVxyXG4gKiBjb25zdCBzZWN1cmVVcmwgPSBuZXcgVXJsRmllbGQoJ2FwaUVuZHBvaW50JywgJ0FQSSBFbmRwb2ludCcsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICByZXF1aXJlSHR0cHM6IHRydWVcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIFNhZGVjZSBiZWxpcmxpIGRvbWFpbmxlclxyXG4gKiBjb25zdCBzb2NpYWxVcmwgPSBuZXcgVXJsRmllbGQoJ2xpbmtlZGluJywgJ0xpbmtlZEluIFByb2ZpbGknLCB7XHJcbiAqICAgYWxsb3dlZERvbWFpbnM6IFsnbGlua2VkaW4uY29tJywgJ3d3dy5saW5rZWRpbi5jb20nXVxyXG4gKiB9KTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgVXJsRmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8c3RyaW5nPiB7XHJcbiAgICByZWFkb25seSB0eXBlID0gJ3VybCc7XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IERFRkFVTFRfUFJPVE9DT0xTID0gWydodHRwJywgJ2h0dHBzJ107XHJcblxyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogVXJsRmllbGRDb25maWcgPSB7fVxyXG4gICAgKSB7XHJcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVVJMIHZhbGlkYXN5b251IGnDp2luIFpvZCDFn2VtYXPEsW7EsSBvbHXFn3R1cnVyLlxyXG4gICAgICogRU46IENyZWF0ZXMgWm9kIHNjaGVtYSBmb3IgVVJMIHZhbGlkYXRpb24uXHJcbiAgICAgKi9cclxuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XHJcbiAgICAgICAgbGV0IGJhc2U6IHouWm9kVHlwZTxzdHJpbmc+ID0gei5zdHJpbmcoKS51cmwodCgnc3RyaW5nLnVybCcpKTtcclxuXHJcbiAgICAgICAgLy8gVFI6IFByb3Rva29sIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBQcm90b2NvbCBjaGVja1xyXG4gICAgICAgIGNvbnN0IGFsbG93ZWRQcm90b2NvbHMgPSB0aGlzLmNvbmZpZy5yZXF1aXJlSHR0cHNcclxuICAgICAgICAgICAgPyBbJ2h0dHBzJ11cclxuICAgICAgICAgICAgOiAodGhpcy5jb25maWcuYWxsb3dlZFByb3RvY29scyA/PyB0aGlzLkRFRkFVTFRfUFJPVE9DT0xTKTtcclxuXHJcbiAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxyXG4gICAgICAgICAgICAodXJsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsKTtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCBwcm90b2NvbCA9IHBhcnNlZC5wcm90b2NvbC5yZXBsYWNlKCc6JywgJycpO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBhbGxvd2VkUHJvdG9jb2xzLmluY2x1ZGVzKHByb3RvY29sKTtcclxuICAgICAgICAgICAgICAgIH0gY2F0Y2gge1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfSxcclxuICAgICAgICAgICAge1xyXG4gICAgICAgICAgICAgICAgbWVzc2FnZTogdGhpcy5jb25maWcucmVxdWlyZUh0dHBzXHJcbiAgICAgICAgICAgICAgICAgICAgPyAnVVJMIEhUVFBTIG9sbWFsxLFkxLFyJ1xyXG4gICAgICAgICAgICAgICAgICAgIDogYMSwemluIHZlcmlsZW4gcHJvdG9rb2xsZXI6ICR7YWxsb3dlZFByb3RvY29scy5qb2luKCcsICcpfWBcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBEb21haW4ga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IERvbWFpbiBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucz8ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGFsbG93ZWQgPSB0aGlzLmNvbmZpZy5hbGxvd2VkRG9tYWlucy5tYXAoZCA9PiBkLnRvTG93ZXJDYXNlKCkpO1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5yZWZpbmUoXHJcbiAgICAgICAgICAgICAgICAodXJsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKHVybCk7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGRvbWFpbiA/IGFsbG93ZWQuaW5jbHVkZXMoZG9tYWluLnRvTG93ZXJDYXNlKCkpIDogZmFsc2U7XHJcbiAgICAgICAgICAgICAgICB9LFxyXG4gICAgICAgICAgICAgICAgeyBtZXNzYWdlOiBgxLB6aW4gdmVyaWxlbiBkb21haW5sZXI6ICR7dGhpcy5jb25maWcuYWxsb3dlZERvbWFpbnMuam9pbignLCAnKX1gIH1cclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5ibG9ja2VkRG9tYWlucz8ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGJsb2NrZWQgPSB0aGlzLmNvbmZpZy5ibG9ja2VkRG9tYWlucy5tYXAoZCA9PiBkLnRvTG93ZXJDYXNlKCkpO1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5yZWZpbmUoXHJcbiAgICAgICAgICAgICAgICAodXJsKSA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgZG9tYWluID0gdGhpcy5leHRyYWN0RG9tYWluKHVybCk7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGRvbWFpbiA/ICFibG9ja2VkLmluY2x1ZGVzKGRvbWFpbi50b0xvd2VyQ2FzZSgpKSA6IHRydWU7XHJcbiAgICAgICAgICAgICAgICB9LFxyXG4gICAgICAgICAgICAgICAgeyBtZXNzYWdlOiAnQnUgZG9tYWluIGthYnVsIGVkaWxtaXlvcicgfVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IFBhdGgga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IFBhdGggY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZVBhdGgpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKHVybCkgPT4ge1xyXG4gICAgICAgICAgICAgICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgICAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsKTtcclxuICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHBhcnNlZC5wYXRobmFtZS5sZW5ndGggPiAxOyAvLyBcIi9cIiBkxLHFn8SxbmRhIGJpciBwYXRoIG9sbWFsxLFcclxuICAgICAgICAgICAgICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIH0sXHJcbiAgICAgICAgICAgICAgICB7IG1lc3NhZ2U6ICdVUkwgYmlyIHBhdGggacOnZXJtZWxpZGlyJyB9XHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFVSTCdkZW4gZG9tYWluJ2kgw6fEsWthcsSxci5cclxuICAgICAqIEVOOiBFeHRyYWN0cyBkb21haW4gZnJvbSBVUkwuXHJcbiAgICAgKi9cclxuICAgIHByaXZhdGUgZXh0cmFjdERvbWFpbih1cmw6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodXJsKTtcclxuICAgICAgICAgICAgcmV0dXJuIHBhcnNlZC5ob3N0bmFtZTtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFVSTCdpIG5vcm1hbGl6ZSBlZGVyICh0cmFpbGluZyBzbGFzaCBrYWxkxLFyKS5cclxuICAgICAqIEVOOiBOb3JtYWxpemVzIFVSTCAocmVtb3ZlIHRyYWlsaW5nIHNsYXNoKS5cclxuICAgICAqL1xyXG4gICAgbm9ybWFsaXplKHZhbHVlOiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKCF2YWx1ZSkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgbGV0IHVybCA9IHZhbHVlLnRyaW0oKTtcclxuXHJcbiAgICAgICAgLy8gVFI6IFRyYWlsaW5nIHNsYXNoIGthbGTEsXIgKHBhdGggeW9rc2EpXHJcbiAgICAgICAgLy8gRU46IFJlbW92ZSB0cmFpbGluZyBzbGFzaCAoaWYgbm8gcGF0aClcclxuICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICBjb25zdCBwYXJzZWQgPSBuZXcgVVJMKHVybCk7XHJcbiAgICAgICAgICAgIGlmIChwYXJzZWQucGF0aG5hbWUgPT09ICcvJykge1xyXG4gICAgICAgICAgICAgICAgdXJsID0gdXJsLnJlcGxhY2UoL1xcLyQvLCAnJyk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgLy8gSW52YWxpZCBVUkwsIHJldHVybiBhcyBpc1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIHVybDtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBVUkwnaW4ga8Sxc2EgZ8O2c3RlcmltaW5pIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgc2hvcnQgZGlzcGxheSBvZiBVUkwuXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmICghdmFsdWUpIHJldHVybiAnLSc7XHJcblxyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IG5ldyBVUkwodmFsdWUpO1xyXG4gICAgICAgICAgICAvLyBUUjogUHJvdG9rb2wgb2xtYWRhbiBnw7ZzdGVyXHJcbiAgICAgICAgICAgIC8vIEVOOiBEaXNwbGF5IHdpdGhvdXQgcHJvdG9jb2xcclxuICAgICAgICAgICAgcmV0dXJuIHBhcnNlZC5ob3N0bmFtZSArIChwYXJzZWQucGF0aG5hbWUgIT09ICcvJyA/IHBhcnNlZC5wYXRobmFtZSA6ICcnKTtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIHZhbHVlO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxufSJdfQ==