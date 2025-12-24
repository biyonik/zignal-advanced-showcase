import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: URL girişi için kullanılan UrlField sınıfı.
 * Protokol kontrolü ve domain kısıtlamaları sağlar.
 *
 * EN: UrlField class used for URL input.
 * Provides protocol checking and domain restrictions.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: UrlField için genişletilmiş yapılandırma seçenekleri.
 * EN: Extended configuration options for UrlField.
 */
export interface UrlFieldConfig extends FieldConfig {
    /**
     * TR: İzin verilen protokoller.
     * EN: Allowed protocols.
     * @default ['http', 'https']
     */
    allowedProtocols?: string[];
    /**
     * TR: HTTPS zorunlu mu?
     * EN: Is HTTPS required?
     * @default false
     */
    requireHttps?: boolean;
    /**
     * TR: İzin verilen domainler. Belirtilirse sadece bu domainler kabul edilir.
     * EN: Allowed domains. If specified, only these domains are accepted.
     */
    allowedDomains?: string[];
    /**
     * TR: Engellenen domainler.
     * EN: Blocked domains.
     */
    blockedDomains?: string[];
    /**
     * TR: Path zorunlu mu? (örn: example.com/path)
     * EN: Is path required? (e.g., example.com/path)
     * @default false
     */
    requirePath?: boolean;
}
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
export declare class UrlField extends BaseField<string> {
    readonly config: UrlFieldConfig;
    readonly type = "url";
    private readonly DEFAULT_PROTOCOLS;
    constructor(name: string, label: string, config?: UrlFieldConfig);
    /**
     * TR: URL validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for URL validation.
     */
    schema(): z.ZodType<string>;
    /**
     * TR: URL'den domain'i çıkarır.
     * EN: Extracts domain from URL.
     */
    private extractDomain;
    /**
     * TR: URL'i normalize eder (trailing slash kaldır).
     * EN: Normalizes URL (remove trailing slash).
     */
    normalize(value: string | null): string | null;
    /**
     * TR: URL'in kısa gösterimini döndürür.
     * EN: Returns short display of URL.
     */
    present(value: string | null): string;
}
