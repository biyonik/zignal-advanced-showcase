import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: E-posta girişi için kullanılan EmailField sınıfı.
 * Otomatik e-posta formatı validasyonu ve opsiyonel domain kontrolü sağlar.
 *
 * EN: EmailField class used for email input.
 * Provides automatic email format validation and optional domain control.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: EmailField için genişletilmiş yapılandırma seçenekleri.
 * EN: Extended configuration options for EmailField.
 */
export interface EmailFieldConfig extends FieldConfig {
    /**
     * TR: İzin verilen domain listesi. Belirtilirse sadece bu domainler kabul edilir.
     * EN: List of allowed domains. If specified, only these domains are accepted.
     *
     * @example ['gmail.com', 'outlook.com', 'company.com']
     */
    allowedDomains?: string[];
    /**
     * TR: Engellenen domain listesi.
     * EN: List of blocked domains.
     *
     * @example ['tempmail.com', 'throwaway.com']
     */
    blockedDomains?: string[];
    /**
     * TR: Tek kullanımlık (disposable) e-posta adreslerini engelle.
     * EN: Block disposable email addresses.
     * @default false
     */
    blockDisposable?: boolean;
    /**
     * TR: E-postayı küçük harfe dönüştür.
     * EN: Convert email to lowercase.
     * @default true
     */
    lowercase?: boolean;
}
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
export declare class EmailField extends BaseField<string> {
    readonly config: EmailFieldConfig;
    readonly type = "email";
    constructor(name: string, label: string, config?: EmailFieldConfig);
    /**
     * TR: E-posta validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for email validation.
     */
    schema(): z.ZodType<string>;
    /**
     * TR: E-posta adresinden domain'i çıkarır.
     * EN: Extracts domain from email address.
     */
    private extractDomain;
    /**
     * TR: E-postayı normalize eder (küçük harf).
     * EN: Normalizes email (lowercase).
     */
    normalize(value: string | null): string | null;
    /**
     * TR: Dışa aktarım için e-postayı normalize eder.
     * EN: Normalizes email for export.
     */
    toExport(value: string | null): string | null;
    /**
     * TR: İçe aktarımda e-postayı normalize eder.
     * EN: Normalizes email on import.
     */
    fromImport(raw: unknown): string | null;
}
