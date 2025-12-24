import { Signal } from '@angular/core';
/**
 * @fileoverview
 * TR: Asenkron validasyon için AsyncValidator sınıfı.
 * API üzerinden email/username benzersizlik kontrolü gibi işlemler için kullanılır.
 *
 * EN: AsyncValidator class for asynchronous validation.
 * Used for operations like email/username uniqueness check via API.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Asenkron validasyon fonksiyonunun tipi.
 * EN: Type of async validation function.
 *
 * @param value - TR: Doğrulanacak değer / EN: Value to validate
 * @param signal - TR: İptal sinyali / EN: Abort signal
 * @returns TR: Hata mesajı veya null (geçerli) / EN: Error message or null (valid)
 */
export type AsyncValidatorFn<T = unknown> = (value: T, signal?: AbortSignal) => Promise<string | null>;
/**
 * TR: Asenkron validasyon durumu.
 * EN: Async validation state.
 */
export type AsyncValidationStatus = 'idle' | 'pending' | 'valid' | 'invalid';
/**
 * TR: AsyncValidator konfigürasyon seçenekleri.
 * EN: AsyncValidator configuration options.
 */
export interface AsyncValidatorOptions {
    /**
     * TR: Debounce süresi (ms). API çağrılarını sınırlar.
     * EN: Debounce time (ms). Limits API calls.
     * @default 300
     */
    debounce?: number;
    /**
     * TR: Sonuçları cache'le. Aynı değer için tekrar API çağrısı yapmaz.
     * EN: Cache results. Won't call API again for same value.
     * @default true
     */
    cache?: boolean;
    /**
     * TR: Cache boyutu (LRU). En fazla kaç sonuç saklanacak.
     * EN: Cache size (LRU). Maximum number of results to store.
     * @default 50
     */
    cacheSize?: number;
    /**
     * TR: Minimum karakter sayısı. Bu sayının altında validasyon yapılmaz.
     * EN: Minimum character count. No validation below this count.
     * @default 0
     */
    minLength?: number;
    /**
     * TR: Boş değer için validasyon yapılsın mı?
     * EN: Should validate empty values?
     * @default false
     */
    validateEmpty?: boolean;
}
/**
 * TR: Asenkron validasyon yönetimi için sınıf.
 *
 * Özellikler:
 * - Debounce ile API çağrı optimizasyonu
 * - LRU cache ile tekrar sorguları önleme
 * - AbortController ile eski istekleri iptal etme
 * - Signal-based reaktif state
 * - Loading durumu takibi
 *
 * EN: Class for async validation management.
 *
 * Features:
 * - API call optimization with debounce
 * - Prevent repeat queries with LRU cache
 * - Cancel old requests with AbortController
 * - Signal-based reactive state
 * - Loading state tracking
 *
 * @example
 * ```typescript
 * // Email benzersizlik kontrolü
 * const emailValidator = new AsyncValidator<string>(
 *   async (email, signal) => {
 *     const response = await fetch(`/api/check-email?email=${email}`, { signal });
 *     const { exists } = await response.json();
 *     return exists ? 'Bu email zaten kullanılıyor' : null;
 *   },
 *   { debounce: 500 }
 * );
 *
 * // Kullanım
 * await emailValidator.validate('test@example.com');
 * console.log(emailValidator.error());    // null veya hata mesajı
 * console.log(emailValidator.status());   // 'valid' veya 'invalid'
 * console.log(emailValidator.pending());  // false
 * ```
 *
 * @example
 * ```typescript
 * // Username kontrolü (minimum 3 karakter)
 * const usernameValidator = new AsyncValidator<string>(
 *   async (username) => {
 *     const res = await api.checkUsername(username);
 *     return res.available ? null : 'Bu kullanıcı adı alınmış';
 *   },
 *   { debounce: 300, minLength: 3 }
 * );
 * ```
 */
export declare class AsyncValidator<T = unknown> {
    private readonly validatorFn;
    private readonly options;
    private readonly cache;
    private debounceTimer;
    private abortController;
    private readonly _status;
    private readonly _error;
    private readonly _lastValidatedValue;
    /**
     * TR: Validasyon durumu signal'i.
     * EN: Validation status signal.
     */
    readonly status: Signal<AsyncValidationStatus>;
    /**
     * TR: Hata mesajı signal'i.
     * EN: Error message signal.
     */
    readonly error: Signal<string | null>;
    /**
     * TR: Validasyon bekliyor mu?
     * EN: Is validation pending?
     */
    readonly pending: Signal<boolean>;
    /**
     * TR: Değer geçerli mi?
     * EN: Is value valid?
     */
    readonly valid: Signal<boolean>;
    /**
     * TR: Değer geçersiz mi?
     * EN: Is value invalid?
     */
    readonly invalid: Signal<boolean>;
    /**
     * TR: Son doğrulanan değer.
     * EN: Last validated value.
     */
    readonly lastValidatedValue: Signal<T | null>;
    constructor(validatorFn: AsyncValidatorFn<T>, options?: AsyncValidatorOptions);
    /**
     * TR: Değeri cache key'ine dönüştürür.
     * EN: Converts value to cache key.
     */
    private getCacheKey;
    /**
     * TR: Cache'den sonucu getirir.
     * EN: Gets result from cache.
     */
    private getFromCache;
    /**
     * TR: Sonucu cache'e ekler.
     * EN: Adds result to cache.
     */
    private addToCache;
    /**
     * TR: Değerin validasyona uygun olup olmadığını kontrol eder.
     * EN: Checks if value is eligible for validation.
     */
    private shouldValidate;
    /**
     * TR: Değeri asenkron olarak doğrular.
     * EN: Validates value asynchronously.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Hata mesajı veya null / EN: Error message or null
     */
    validate(value: T): Promise<string | null>;
    /**
     * TR: Debounce ile değeri doğrular.
     * EN: Validates value with debounce.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Promise<hata mesajı veya null> / EN: Promise<error message or null>
     */
    validateDebounced(value: T): Promise<string | null>;
    /**
     * TR: Validasyonu sıfırlar.
     * EN: Resets validation.
     */
    reset(): void;
    /**
     * TR: Cache'i temizler.
     * EN: Clears cache.
     */
    clearCache(): void;
    /**
     * TR: Cache boyutunu döndürür.
     * EN: Returns cache size.
     */
    getCacheSize(): number;
    /**
     * TR: Kaynakları temizler.
     * EN: Cleans up resources.
     */
    destroy(): void;
}
/**
 * TR: Email benzersizlik validator'ü oluşturur.
 * EN: Creates email uniqueness validator.
 *
 * @example
 * ```typescript
 * const emailCheck = createEmailValidator(async (email) => {
 *   const res = await fetch(`/api/check-email?email=${email}`);
 *   return (await res.json()).exists;
 * });
 *
 * await emailCheck.validate('test@example.com');
 * ```
 */
export declare function createEmailValidator(checkFn: (email: string, signal?: AbortSignal) => Promise<boolean>, options?: AsyncValidatorOptions & {
    errorMessage?: string;
}): AsyncValidator<string>;
/**
 * TR: Username benzersizlik validator'ü oluşturur.
 * EN: Creates username uniqueness validator.
 *
 * @example
 * ```typescript
 * const usernameCheck = createUsernameValidator(async (username) => {
 *   const res = await fetch(`/api/check-username?username=${username}`);
 *   return (await res.json()).available;
 * });
 * ```
 */
export declare function createUsernameValidator(checkFn: (username: string, signal?: AbortSignal) => Promise<boolean>, options?: AsyncValidatorOptions & {
    errorMessage?: string;
}): AsyncValidator<string>;
/**
 * TR: Genel benzersizlik validator'ü oluşturur.
 * EN: Creates general uniqueness validator.
 *
 * @example
 * ```typescript
 * const slugCheck = createUniquenessValidator(
 *   async (slug) => api.checkSlug(slug),
 *   'Bu URL zaten kullanılıyor'
 * );
 * ```
 */
export declare function createUniquenessValidator<T = string>(checkFn: (value: T, signal?: AbortSignal) => Promise<boolean>, errorMessage: string, options?: AsyncValidatorOptions): AsyncValidator<T>;
export declare function createAsyncValidator<T = unknown>(validatorFn: AsyncValidatorFn<T>, options?: AsyncValidatorOptions): AsyncValidator<T>;
