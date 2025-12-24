import { signal, computed } from '@angular/core';
// =============================================================================
// TR: AsyncValidator Class
// EN: AsyncValidator Class
// =============================================================================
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
export class AsyncValidator {
    validatorFn;
    options;
    cache = new Map();
    debounceTimer = null;
    abortController = null;
    // TR: Reaktif state
    // EN: Reactive state
    _status = signal('idle');
    _error = signal(null);
    _lastValidatedValue = signal(null);
    /**
     * TR: Validasyon durumu signal'i.
     * EN: Validation status signal.
     */
    status = this._status.asReadonly();
    /**
     * TR: Hata mesajı signal'i.
     * EN: Error message signal.
     */
    error = this._error.asReadonly();
    /**
     * TR: Validasyon bekliyor mu?
     * EN: Is validation pending?
     */
    pending = computed(() => this._status() === 'pending');
    /**
     * TR: Değer geçerli mi?
     * EN: Is value valid?
     */
    valid = computed(() => this._status() === 'valid');
    /**
     * TR: Değer geçersiz mi?
     * EN: Is value invalid?
     */
    invalid = computed(() => this._status() === 'invalid');
    /**
     * TR: Son doğrulanan değer.
     * EN: Last validated value.
     */
    lastValidatedValue = this._lastValidatedValue.asReadonly();
    constructor(validatorFn, options) {
        this.validatorFn = validatorFn;
        this.options = {
            debounce: options?.debounce ?? 300,
            cache: options?.cache ?? true,
            cacheSize: options?.cacheSize ?? 50,
            minLength: options?.minLength ?? 0,
            validateEmpty: options?.validateEmpty ?? false,
        };
    }
    /**
     * TR: Değeri cache key'ine dönüştürür.
     * EN: Converts value to cache key.
     */
    getCacheKey(value) {
        if (typeof value === 'string')
            return value;
        if (typeof value === 'number')
            return String(value);
        return JSON.stringify(value);
    }
    /**
     * TR: Cache'den sonucu getirir.
     * EN: Gets result from cache.
     */
    getFromCache(value) {
        if (!this.options.cache)
            return undefined;
        const key = this.getCacheKey(value);
        const entry = this.cache.get(key);
        if (entry) {
            // TR: LRU: erişilen öğeyi sona taşı
            // EN: LRU: move accessed item to end
            this.cache.delete(key);
            this.cache.set(key, entry);
            return entry.result;
        }
        return undefined;
    }
    /**
     * TR: Sonucu cache'e ekler.
     * EN: Adds result to cache.
     */
    addToCache(value, result) {
        if (!this.options.cache)
            return;
        const key = this.getCacheKey(value);
        // TR: LRU: boyut aşıldıysa en eski öğeyi sil
        // EN: LRU: remove oldest item if size exceeded
        if (this.cache.size >= this.options.cacheSize) {
            const firstKey = this.cache.keys().next().value;
            if (firstKey)
                this.cache.delete(firstKey);
        }
        this.cache.set(key, {
            result,
            timestamp: Date.now(),
        });
    }
    /**
     * TR: Değerin validasyona uygun olup olmadığını kontrol eder.
     * EN: Checks if value is eligible for validation.
     */
    shouldValidate(value) {
        // TR: Boş değer kontrolü
        // EN: Empty value check
        if (value === null || value === undefined) {
            return this.options.validateEmpty;
        }
        if (typeof value === 'string') {
            if (value.trim() === '') {
                return this.options.validateEmpty;
            }
            // TR: Minimum uzunluk kontrolü
            // EN: Minimum length check
            if (value.length < this.options.minLength) {
                return false;
            }
        }
        return true;
    }
    /**
     * TR: Değeri asenkron olarak doğrular.
     * EN: Validates value asynchronously.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Hata mesajı veya null / EN: Error message or null
     */
    async validate(value) {
        // TR: Validasyona uygun değilse idle'a dön
        // EN: Return to idle if not eligible for validation
        if (!this.shouldValidate(value)) {
            this._status.set('idle');
            this._error.set(null);
            return null;
        }
        // TR: Cache kontrolü
        // EN: Cache check
        const cachedResult = this.getFromCache(value);
        if (cachedResult !== undefined) {
            this._status.set(cachedResult === null ? 'valid' : 'invalid');
            this._error.set(cachedResult);
            this._lastValidatedValue.set(value);
            return cachedResult;
        }
        // TR: Önceki isteği iptal et
        // EN: Cancel previous request
        if (this.abortController) {
            this.abortController.abort();
        }
        this.abortController = new AbortController();
        this._status.set('pending');
        try {
            const result = await this.validatorFn(value, this.abortController.signal);
            // TR: Sonucu cache'e ekle
            // EN: Add result to cache
            this.addToCache(value, result);
            this._status.set(result === null ? 'valid' : 'invalid');
            this._error.set(result);
            this._lastValidatedValue.set(value);
            return result;
        }
        catch (error) {
            // TR: İptal edilmişse sessizce geç
            // EN: Silently pass if aborted
            if (error instanceof Error && error.name === 'AbortError') {
                return null;
            }
            // TR: Diğer hatalarda invalid olarak işaretle
            // EN: Mark as invalid for other errors
            const errorMessage = error instanceof Error ? error.message : 'Doğrulama hatası';
            this._status.set('invalid');
            this._error.set(errorMessage);
            return errorMessage;
        }
    }
    /**
     * TR: Debounce ile değeri doğrular.
     * EN: Validates value with debounce.
     *
     * @param value - TR: Doğrulanacak değer / EN: Value to validate
     * @returns TR: Promise<hata mesajı veya null> / EN: Promise<error message or null>
     */
    validateDebounced(value) {
        return new Promise((resolve) => {
            // TR: Önceki timer'ı temizle
            // EN: Clear previous timer
            if (this.debounceTimer) {
                clearTimeout(this.debounceTimer);
            }
            // TR: Validasyona uygun değilse hemen çöz
            // EN: Resolve immediately if not eligible
            if (!this.shouldValidate(value)) {
                this._status.set('idle');
                this._error.set(null);
                resolve(null);
                return;
            }
            // TR: Pending durumuna geç
            // EN: Switch to pending state
            this._status.set('pending');
            this.debounceTimer = setTimeout(async () => {
                const result = await this.validate(value);
                resolve(result);
            }, this.options.debounce);
        });
    }
    /**
     * TR: Validasyonu sıfırlar.
     * EN: Resets validation.
     */
    reset() {
        // TR: Timer'ı temizle
        // EN: Clear timer
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        // TR: İsteği iptal et
        // EN: Abort request
        if (this.abortController) {
            this.abortController.abort();
            this.abortController = null;
        }
        this._status.set('idle');
        this._error.set(null);
        this._lastValidatedValue.set(null);
    }
    /**
     * TR: Cache'i temizler.
     * EN: Clears cache.
     */
    clearCache() {
        this.cache.clear();
    }
    /**
     * TR: Cache boyutunu döndürür.
     * EN: Returns cache size.
     */
    getCacheSize() {
        return this.cache.size;
    }
    /**
     * TR: Kaynakları temizler.
     * EN: Cleans up resources.
     */
    destroy() {
        this.reset();
        this.clearCache();
    }
}
// =============================================================================
// TR: Factory Functions
// EN: Factory Functions
// =============================================================================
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
export function createEmailValidator(checkFn, options) {
    const errorMessage = options?.errorMessage ?? 'Bu email adresi zaten kullanılıyor';
    return new AsyncValidator(async (email, signal) => {
        const exists = await checkFn(email, signal);
        return exists ? errorMessage : null;
    }, { minLength: 5, ...options });
}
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
export function createUsernameValidator(checkFn, options) {
    const errorMessage = options?.errorMessage ?? 'Bu kullanıcı adı zaten alınmış';
    return new AsyncValidator(async (username, signal) => {
        const available = await checkFn(username, signal);
        return available ? null : errorMessage;
    }, { minLength: 3, ...options });
}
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
export function createUniquenessValidator(checkFn, errorMessage, options) {
    return new AsyncValidator(async (value, signal) => {
        const isUnique = await checkFn(value, signal);
        return isUnique ? null : errorMessage;
    }, options);
}
export function createAsyncValidator(validatorFn, options) {
    return new AsyncValidator(validatorFn, options);
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXN5bmMtdmFsaWRhdG9yLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9jb3JlL2FzeW5jLXZhbGlkYXRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBMEIsTUFBTSxlQUFlLENBQUM7QUFpR3pFLGdGQUFnRjtBQUNoRiwyQkFBMkI7QUFDM0IsMkJBQTJCO0FBQzNCLGdGQUFnRjtBQUVoRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQWlERztBQUNILE1BQU0sT0FBTyxjQUFjO0lBaURGO0lBaERKLE9BQU8sQ0FBa0M7SUFDekMsS0FBSyxHQUE0QixJQUFJLEdBQUcsRUFBRSxDQUFDO0lBQ3BELGFBQWEsR0FBeUMsSUFBSSxDQUFDO0lBQzNELGVBQWUsR0FBMkIsSUFBSSxDQUFDO0lBRXZELG9CQUFvQjtJQUNwQixxQkFBcUI7SUFDSixPQUFPLEdBQTBDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNoRSxNQUFNLEdBQWtDLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNyRCxtQkFBbUIsR0FBNkIsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBRTlFOzs7T0FHRztJQUNNLE1BQU0sR0FBa0MsSUFBSSxDQUFDLE9BQU8sQ0FBQyxVQUFVLEVBQUUsQ0FBQztJQUUzRTs7O09BR0c7SUFDTSxLQUFLLEdBQTBCLElBQUksQ0FBQyxNQUFNLENBQUMsVUFBVSxFQUFFLENBQUM7SUFFakU7OztPQUdHO0lBQ00sT0FBTyxHQUFvQixRQUFRLENBQUMsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLE9BQU8sRUFBRSxLQUFLLFNBQVMsQ0FBQyxDQUFDO0lBRWpGOzs7T0FHRztJQUNNLEtBQUssR0FBb0IsUUFBUSxDQUFDLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxPQUFPLEVBQUUsS0FBSyxPQUFPLENBQUMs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QUFDLElBQUksQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzFDLENBQUMsRUFDRCxPQUFPLENBQ1YsQ0FBQztBQUNOLENBQUM7QUFFRCxNQUFNLFVBQVUsb0JBQW9CLENBQ2hDLFdBQWdDLEVBQ2hDLE9BQStCO0lBRS9CLE9BQU8sSUFBSSxjQUFjLENBQUksV0FBVyxFQUFFLE9BQU8sQ0FBQyxDQUFDO0FBQ3ZELENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBzaWduYWwsIGNvbXB1dGVkLCBTaWduYWwsIFdyaXRhYmxlU2lnbmFsIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogQXNlbmtyb24gdmFsaWRhc3lvbiBpw6dpbiBBc3luY1ZhbGlkYXRvciBzxLFuxLFmxLEuXHJcbiAqIEFQSSDDvHplcmluZGVuIGVtYWlsL3VzZXJuYW1lIGJlbnplcnNpemxpayBrb250cm9sw7wgZ2liaSBpxZ9sZW1sZXIgacOnaW4ga3VsbGFuxLFsxLFyLlxyXG4gKlxyXG4gKiBFTjogQXN5bmNWYWxpZGF0b3IgY2xhc3MgZm9yIGFzeW5jaHJvbm91cyB2YWxpZGF0aW9uLlxyXG4gKiBVc2VkIGZvciBvcGVyYXRpb25zIGxpa2UgZW1haWwvdXNlcm5hbWUgdW5pcXVlbmVzcyBjaGVjayB2aWEgQVBJLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogVHlwZXMgJiBJbnRlcmZhY2VzXHJcbi8vIEVOOiBUeXBlcyAmIEludGVyZmFjZXNcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8qKlxyXG4gKiBUUjogQXNlbmtyb24gdmFsaWRhc3lvbiBmb25rc2l5b251bnVuIHRpcGkuXHJcbiAqIEVOOiBUeXBlIG9mIGFzeW5jIHZhbGlkYXRpb24gZnVuY3Rpb24uXHJcbiAqXHJcbiAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBEb8SfcnVsYW5hY2FrIGRlxJ9lciAvIEVOOiBWYWx1ZSB0byB2YWxpZGF0ZVxyXG4gKiBAcGFyYW0gc2lnbmFsIC0gVFI6IMSwcHRhbCBzaW55YWxpIC8gRU46IEFib3J0IHNpZ25hbFxyXG4gKiBAcmV0dXJucyBUUjogSGF0YSBtZXNhasSxIHZleWEgbnVsbCAoZ2XDp2VybGkpIC8gRU46IEVycm9yIG1lc3NhZ2Ugb3IgbnVsbCAodmFsaWQpXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBBc3luY1ZhbGlkYXRvckZuPFQgPSB1bmtub3duPiA9IChcclxuICAgIHZhbHVlOiBULFxyXG4gICAgc2lnbmFsPzogQWJvcnRTaWduYWxcclxuKSA9PiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xyXG5cclxuLyoqXHJcbiAqIFRSOiBBc2Vua3JvbiB2YWxpZGFzeW9uIGR1cnVtdS5cclxuICogRU46IEFzeW5jIHZhbGlkYXRpb24gc3RhdGUuXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBBc3luY1ZhbGlkYXRpb25TdGF0dXMgPSAnaWRsZScgfCAncGVuZGluZycgfCAndmFsaWQnIHwgJ2ludmFsaWQnO1xyXG5cclxuLyoqXHJcbiAqIFRSOiBBc3luY1ZhbGlkYXRvciBrb25maWfDvHJhc3lvbiBzZcOnZW5la2xlcmkuXHJcbiAqIEVOOiBBc3luY1ZhbGlkYXRvciBjb25maWd1cmF0aW9uIG9wdGlvbnMuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEFzeW5jVmFsaWRhdG9yT3B0aW9ucyB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEZWJvdW5jZSBzw7xyZXNpIChtcykuIEFQSSDDp2HEn3LEsWxhcsSxbsSxIHPEsW7EsXJsYXIuXHJcbiAgICAgKiBFTjogRGVib3VuY2UgdGltZSAobXMpLiBMaW1pdHMgQVBJIGNhbGxzLlxyXG4gICAgICogQGRlZmF1bHQgMzAwXHJcbiAgICAgKi9cclxuICAgIGRlYm91bmNlPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNvbnXDp2xhcsSxIGNhY2hlJ2xlLiBBeW7EsSBkZcSfZXIgacOnaW4gdGVrcmFyIEFQSSDDp2HEn3LEsXPEsSB5YXBtYXouXHJcbiAgICAgKiBFTjogQ2FjaGUgcmVzdWx0cy4gV29uJ3QgY2FsbCBBUEkgYWdhaW4gZm9yIHNhbWUgdmFsdWUuXHJcbiAgICAgKiBAZGVmYXVsdCB0cnVlXHJcbiAgICAgKi9cclxuICAgIGNhY2hlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBDYWNoZSBib3l1dHUgKExSVSkuIEVuIGZhemxhIGthw6cgc29udcOnIHNha2xhbmFjYWsuXHJcbiAgICAgKiBFTjogQ2FjaGUgc2l6ZSAoTFJVKS4gTWF4aW11bSBudW1iZXIgb2YgcmVzdWx0cyB0byBzdG9yZS5cclxuICAgICAqIEBkZWZhdWx0IDUwXHJcbiAgICAgKi9cclxuICAgIGNhY2hlU2l6ZT86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNaW5pbXVtIGthcmFrdGVyIHNhecSxc8SxLiBCdSBzYXnEsW7EsW4gYWx0xLFuZGEgdmFsaWRhc3lvbiB5YXDEsWxtYXouXHJcbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuIE5vIHZhbGlkYXRpb24gYmVsb3cgdGhpcyBjb3VudC5cclxuICAgICAqIEBkZWZhdWx0IDBcclxuICAgICAqL1xyXG4gICAgbWluTGVuZ3RoPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJvxZ8gZGXEn2VyIGnDp2luIHZhbGlkYXN5b24geWFwxLFsc8SxbiBtxLE/XHJcbiAgICAgKiBFTjogU2hvdWxkIHZhbGlkYXRlIGVtcHR5IHZhbHVlcz9cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIHZhbGlkYXRlRW1wdHk/OiBib29sZWFuO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IENhY2hlIGdpcmnFn2kgeWFwxLFzxLEuXHJcbiAqIEVOOiBDYWNoZSBlbnRyeSBzdHJ1Y3R1cmUuXHJcbiAqL1xyXG5pbnRlcmZhY2UgQ2FjaGVFbnRyeSB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWYWxpZGFzeW9uIHNvbnVjdSAoaGF0YSBtZXNhasSxIHZleWEgbnVsbCkuXHJcbiAgICAgKiBFTjogVmFsaWRhdGlvbiByZXN1bHQgKGVycm9yIG1lc3NhZ2Ugb3IgbnVsbCkuXHJcbiAgICAgKi9cclxuICAgIHJlc3VsdDogc3RyaW5nIHwgbnVsbDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXnEsXQgemFtYW7EsS5cclxuICAgICAqIEVOOiBSZWNvcmQgdGltZXN0YW1wLlxyXG4gICAgICovXHJcbiAgICB0aW1lc3RhbXA6IG51bWJlcjtcclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IEFzeW5jVmFsaWRhdG9yIENsYXNzXHJcbi8vIEVOOiBBc3luY1ZhbGlkYXRvciBDbGFzc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBBc2Vua3JvbiB2YWxpZGFzeW9uIHnDtm5ldGltaSBpw6dpbiBzxLFuxLFmLlxyXG4gKlxyXG4gKiDDlnplbGxpa2xlcjpcclxuICogLSBEZWJvdW5jZSBpbGUgQVBJIMOnYcSfcsSxIG9wdGltaXphc3lvbnVcclxuICogLSBMUlUgY2FjaGUgaWxlIHRla3JhciBzb3JndWxhcsSxIMO2bmxlbWVcclxuICogLSBBYm9ydENvbnRyb2xsZXIgaWxlIGVza2kgaXN0ZWtsZXJpIGlwdGFsIGV0bWVcclxuICogLSBTaWduYWwtYmFzZWQgcmVha3RpZiBzdGF0ZVxyXG4gKiAtIExvYWRpbmcgZHVydW11IHRha2liaVxyXG4gKlxyXG4gKiBFTjogQ2xhc3MgZm9yIGFzeW5jIHZhbGlkYXRpb24gbWFuYWdlbWVudC5cclxuICpcclxuICogRmVhdHVyZXM6XHJcbiAqIC0gQVBJIGNhbGwgb3B0aW1pemF0aW9uIHdpdGggZGVib3VuY2VcclxuICogLSBQcmV2ZW50IHJlcGVhdCBxdWVyaWVzIHdpdGggTFJVIGNhY2hlXHJcbiAqIC0gQ2FuY2VsIG9sZCByZXF1ZXN0cyB3aXRoIEFib3J0Q29udHJvbGxlclxyXG4gKiAtIFNpZ25hbC1iYXNlZCByZWFjdGl2ZSBzdGF0ZVxyXG4gKiAtIExvYWRpbmcgc3RhdGUgdHJhY2tpbmdcclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiAvLyBFbWFpbCBiZW56ZXJzaXpsaWsga29udHJvbMO8XHJcbiAqIGNvbnN0IGVtYWlsVmFsaWRhdG9yID0gbmV3IEFzeW5jVmFsaWRhdG9yPHN0cmluZz4oXHJcbiAqICAgYXN5bmMgKGVtYWlsLCBzaWduYWwpID0+IHtcclxuICogICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2goYC9hcGkvY2hlY2stZW1haWw/ZW1haWw9JHtlbWFpbH1gLCB7IHNpZ25hbCB9KTtcclxuICogICAgIGNvbnN0IHsgZXhpc3RzIH0gPSBhd2FpdCByZXNwb25zZS5qc29uKCk7XHJcbiAqICAgICByZXR1cm4gZXhpc3RzID8gJ0J1IGVtYWlsIHphdGVuIGt1bGxhbsSxbMSxeW9yJyA6IG51bGw7XHJcbiAqICAgfSxcclxuICogICB7IGRlYm91bmNlOiA1MDAgfVxyXG4gKiApO1xyXG4gKlxyXG4gKiAvLyBLdWxsYW7EsW1cclxuICogYXdhaXQgZW1haWxWYWxpZGF0b3IudmFsaWRhdGUoJ3Rlc3RAZXhhbXBsZS5jb20nKTtcclxuICogY29uc29sZS5sb2coZW1haWxWYWxpZGF0b3IuZXJyb3IoKSk7ICAgIC8vIG51bGwgdmV5YSBoYXRhIG1lc2FqxLFcclxuICogY29uc29sZS5sb2coZW1haWxWYWxpZGF0b3Iuc3RhdHVzKCkpOyAgIC8vICd2YWxpZCcgdmV5YSAnaW52YWxpZCdcclxuICogY29uc29sZS5sb2coZW1haWxWYWxpZGF0b3IucGVuZGluZygpKTsgIC8vIGZhbHNlXHJcbiAqIGBgYFxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIFVzZXJuYW1lIGtvbnRyb2zDvCAobWluaW11bSAzIGthcmFrdGVyKVxyXG4gKiBjb25zdCB1c2VybmFtZVZhbGlkYXRvciA9IG5ldyBBc3luY1ZhbGlkYXRvcjxzdHJpbmc+KFxyXG4gKiAgIGFzeW5jICh1c2VybmFtZSkgPT4ge1xyXG4gKiAgICAgY29uc3QgcmVzID0gYXdhaXQgYXBpLmNoZWNrVXNlcm5hbWUodXNlcm5hbWUpO1xyXG4gKiAgICAgcmV0dXJuIHJlcy5hdmFpbGFibGUgPyBudWxsIDogJ0J1IGt1bGxhbsSxY8SxIGFkxLEgYWzEsW5txLHFnyc7XHJcbiAqICAgfSxcclxuICogICB7IGRlYm91bmNlOiAzMDAsIG1pbkxlbmd0aDogMyB9XHJcbiAqICk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIEFzeW5jVmFsaWRhdG9yPFQgPSB1bmtub3duPiB7XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IG9wdGlvbnM6IFJlcXVpcmVkPEFzeW5jVmFsaWRhdG9yT3B0aW9ucz47XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IGNhY2hlOiBNYXA8c3RyaW5nLCBDYWNoZUVudHJ5PiA9IG5ldyBNYXAoKTtcclxuICAgIHByaXZhdGUgZGVib3VuY2VUaW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0VGltZW91dD4gfCBudWxsID0gbnVsbDtcclxuICAgIHByaXZhdGUgYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcclxuXHJcbiAgICAvLyBUUjogUmVha3RpZiBzdGF0ZVxyXG4gICAgLy8gRU46IFJlYWN0aXZlIHN0YXRlXHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IF9zdGF0dXM6IFdyaXRhYmxlU2lnbmFsPEFzeW5jVmFsaWRhdGlvblN0YXR1cz4gPSBzaWduYWwoJ2lkbGUnKTtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgX2Vycm9yOiBXcml0YWJsZVNpZ25hbDxzdHJpbmcgfCBudWxsPiA9IHNpZ25hbChudWxsKTtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgX2xhc3RWYWxpZGF0ZWRWYWx1ZTogV3JpdGFibGVTaWduYWw8VCB8IG51bGw+ID0gc2lnbmFsKG51bGwpO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFZhbGlkYXN5b24gZHVydW11IHNpZ25hbCdpLlxyXG4gICAgICogRU46IFZhbGlkYXRpb24gc3RhdHVzIHNpZ25hbC5cclxuICAgICAqL1xyXG4gICAgcmVhZG9ubHkgc3RhdHVzOiBTaWduYWw8QXN5bmNWYWxpZGF0aW9uU3RhdHVzPiA9IHRoaXMuX3N0YXR1cy5hc1JlYWRvbmx5KCk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogSGF0YSBtZXNhasSxIHNpZ25hbCdpLlxyXG4gICAgICogRU46IEVycm9yIG1lc3NhZ2Ugc2lnbmFsLlxyXG4gICAgICovXHJcbiAgICByZWFkb25seSBlcnJvcjogU2lnbmFsPHN0cmluZyB8IG51bGw+ID0gdGhpcy5fZXJyb3IuYXNSZWFkb25seSgpO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFZhbGlkYXN5b24gYmVrbGl5b3IgbXU/XHJcbiAgICAgKiBFTjogSXMgdmFsaWRhdGlvbiBwZW5kaW5nP1xyXG4gICAgICovXHJcbiAgICByZWFkb25seSBwZW5kaW5nOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ3BlbmRpbmcnKTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEZcSfZXIgZ2XDp2VybGkgbWk/XHJcbiAgICAgKiBFTjogSXMgdmFsdWUgdmFsaWQ/XHJcbiAgICAgKi9cclxuICAgIHJlYWRvbmx5IHZhbGlkOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ3ZhbGlkJyk7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRGXEn2VyIGdlw6dlcnNpeiBtaT9cclxuICAgICAqIEVOOiBJcyB2YWx1ZSBpbnZhbGlkP1xyXG4gICAgICovXHJcbiAgICByZWFkb25seSBpbnZhbGlkOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ2ludmFsaWQnKTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTb24gZG/En3J1bGFuYW4gZGXEn2VyLlxyXG4gICAgICogRU46IExhc3QgdmFsaWRhdGVkIHZhbHVlLlxyXG4gICAgICovXHJcbiAgICByZWFkb25seSBsYXN0VmFsaWRhdGVkVmFsdWU6IFNpZ25hbDxUIHwgbnVsbD4gPSB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuYXNSZWFkb25seSgpO1xyXG5cclxuICAgIGNvbnN0cnVjdG9yKFxyXG4gICAgICAgIHByaXZhdGUgcmVhZG9ubHkgdmFsaWRhdG9yRm46IEFzeW5jVmFsaWRhdG9yRm48VD4sXHJcbiAgICAgICAgb3B0aW9ucz86IEFzeW5jVmFsaWRhdG9yT3B0aW9uc1xyXG4gICAgKSB7XHJcbiAgICAgICAgdGhpcy5vcHRpb25zID0ge1xyXG4gICAgICAgICAgICBkZWJvdW5jZTogb3B0aW9ucz8uZGVib3VuY2UgPz8gMzAwLFxyXG4gICAgICAgICAgICBjYWNoZTogb3B0aW9ucz8uY2FjaGUgPz8gdHJ1ZSxcclxuICAgICAgICAgICAgY2FjaGVTaXplOiBvcHRpb25zPy5jYWNoZVNpemUgPz8gNTAsXHJcbiAgICAgICAgICAgIG1pbkxlbmd0aDogb3B0aW9ucz8ubWluTGVuZ3RoID8/IDAsXHJcbiAgICAgICAgICAgIHZhbGlkYXRlRW1wdHk6IG9wdGlvbnM/LnZhbGlkYXRlRW1wdHkgPz8gZmFsc2UsXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEZcSfZXJpIGNhY2hlIGtleSdpbmUgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogRU46IENvbnZlcnRzIHZhbHVlIHRvIGNhY2hlIGtleS5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBnZXRDYWNoZUtleSh2YWx1ZTogVCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gJ3N0cmluZycpIHJldHVybiB2YWx1ZTtcclxuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnbnVtYmVyJykgcmV0dXJuIFN0cmluZyh2YWx1ZSk7XHJcbiAgICAgICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBDYWNoZSdkZW4gc29udWN1IGdldGlyaXIuXHJcbiAgICAgKiBFTjogR2V0cyByZXN1bHQgZnJvbSBjYWNoZS5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBnZXRGcm9tQ2FjaGUodmFsdWU6IFQpOiBzdHJpbmcgfCBudWxsIHwgdW5kZWZpbmVkIHtcclxuICAgICAgICBpZiAoIXRoaXMub3B0aW9ucy5jYWNoZSkgcmV0dXJuIHVuZGVmaW5lZDtcclxuXHJcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5nZXRDYWNoZUtleSh2YWx1ZSk7XHJcbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLmNhY2hlLmdldChrZXkpO1xyXG5cclxuICAgICAgICBpZiAoZW50cnkpIHtcclxuICAgICAgICAgICAgLy8gVFI6IExSVTogZXJpxZ9pbGVuIMO2xJ9leWkgc29uYSB0YcWfxLFcclxuICAgICAgICAgICAgLy8gRU46IExSVTogbW92ZSBhY2Nlc3NlZCBpdGVtIHRvIGVuZFxyXG4gICAgICAgICAgICB0aGlzLmNhY2hlLmRlbGV0ZShrZXkpO1xyXG4gICAgICAgICAgICB0aGlzLmNhY2hlLnNldChrZXksIGVudHJ5KTtcclxuICAgICAgICAgICAgcmV0dXJuIGVudHJ5LnJlc3VsdDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU29udWN1IGNhY2hlJ2UgZWtsZXIuXHJcbiAgICAgKiBFTjogQWRkcyByZXN1bHQgdG8gY2FjaGUuXHJcbiAgICAgKi9cclxuICAgIHByaXZhdGUgYWRkVG9DYWNoZSh2YWx1ZTogVCwgcmVzdWx0OiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XHJcbiAgICAgICAgaWYgKCF0aGlzLm9wdGlvbnMuY2FjaGUpIHJldHVybjtcclxuXHJcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5nZXRDYWNoZUtleSh2YWx1ZSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBMUlU6IGJveXV0IGHFn8SxbGTEsXlzYSBlbiBlc2tpIMO2xJ9leWkgc2lsXHJcbiAgICAgICAgLy8gRU46IExSVTogcmVtb3ZlIG9sZGVzdCBpdGVtIGlmIHNpemUgZXhjZWVkZWRcclxuICAgICAgICBpZiAodGhpcy5jYWNoZS5zaXplID49IHRoaXMub3B0aW9ucy5jYWNoZVNpemUpIHtcclxuICAgICAgICAgICAgY29uc3QgZmlyc3RLZXkgPSB0aGlzLmNhY2hlLmtleXMoKS5uZXh0KCkudmFsdWU7XHJcbiAgICAgICAgICAgIGlmIChmaXJzdEtleSkgdGhpcy5jYWNoZS5kZWxldGUoZmlyc3RLZXkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgdGhpcy5jYWNoZS5zZXQoa2V5LCB7XHJcbiAgICAgICAgICAgIHJlc3VsdCxcclxuICAgICAgICAgICAgdGltZXN0YW1wOiBEYXRlLm5vdygpLFxyXG4gICAgICAgIH0pO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERlxJ9lcmluIHZhbGlkYXN5b25hIHV5Z3VuIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxyXG4gICAgICogRU46IENoZWNrcyBpZiB2YWx1ZSBpcyBlbGlnaWJsZSBmb3IgdmFsaWRhdGlvbi5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBzaG91bGRWYWxpZGF0ZSh2YWx1ZTogVCk6IGJvb2xlYW4ge1xyXG4gICAgICAgIC8vIFRSOiBCb8WfIGRlxJ9lciBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogRW1wdHkgdmFsdWUgY2hlY2tcclxuICAgICAgICBpZiAodmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCkge1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5vcHRpb25zLnZhbGlkYXRlRW1wdHk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJykge1xyXG4gICAgICAgICAgICBpZiAodmFsdWUudHJpbSgpID09PSAnJykge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMub3B0aW9ucy52YWxpZGF0ZUVtcHR5O1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBUUjogTWluaW11bSB1enVubHVrIGtvbnRyb2zDvFxyXG4gICAgICAgICAgICAvLyBFTjogTWluaW11bSBsZW5ndGggY2hlY2tcclxuICAgICAgICAgICAgaWYgKHZhbHVlLmxlbmd0aCA8IHRoaXMub3B0aW9ucy5taW5MZW5ndGgpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIHRydWU7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRGXEn2VyaSBhc2Vua3JvbiBvbGFyYWsgZG/En3J1bGFyLlxyXG4gICAgICogRU46IFZhbGlkYXRlcyB2YWx1ZSBhc3luY2hyb25vdXNseS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogRG/En3J1bGFuYWNhayBkZcSfZXIgLyBFTjogVmFsdWUgdG8gdmFsaWRhdGVcclxuICAgICAqIEByZXR1cm5zIFRSOiBIYXRhIG1lc2FqxLEgdmV5YSBudWxsIC8gRU46IEVycm9yIG1lc3NhZ2Ugb3IgbnVsbFxyXG4gICAgICovXHJcbiAgICBhc3luYyB2YWxpZGF0ZSh2YWx1ZTogVCk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xyXG4gICAgICAgIC8vIFRSOiBWYWxpZGFzeW9uYSB1eWd1biBkZcSfaWxzZSBpZGxlJ2EgZMO2blxyXG4gICAgICAgIC8vIEVOOiBSZXR1cm4gdG8gaWRsZSBpZiBub3QgZWxpZ2libGUgZm9yIHZhbGlkYXRpb25cclxuICAgICAgICBpZiAoIXRoaXMuc2hvdWxkVmFsaWRhdGUodmFsdWUpKSB7XHJcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ2lkbGUnKTtcclxuICAgICAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KG51bGwpO1xyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBDYWNoZSBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogQ2FjaGUgY2hlY2tcclxuICAgICAgICBjb25zdCBjYWNoZWRSZXN1bHQgPSB0aGlzLmdldEZyb21DYWNoZSh2YWx1ZSk7XHJcbiAgICAgICAgaWYgKGNhY2hlZFJlc3VsdCAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoY2FjaGVkUmVzdWx0ID09PSBudWxsID8gJ3ZhbGlkJyA6ICdpbnZhbGlkJyk7XHJcbiAgICAgICAgICAgIHRoaXMuX2Vycm9yLnNldChjYWNoZWRSZXN1bHQpO1xyXG4gICAgICAgICAgICB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuc2V0KHZhbHVlKTtcclxuICAgICAgICAgICAgcmV0dXJuIGNhY2hlZFJlc3VsdDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiDDlm5jZWtpIGlzdGXEn2kgaXB0YWwgZXRcclxuICAgICAgICAvLyBFTjogQ2FuY2VsIHByZXZpb3VzIHJlcXVlc3RcclxuICAgICAgICBpZiAodGhpcy5hYm9ydENvbnRyb2xsZXIpIHtcclxuICAgICAgICAgICAgdGhpcy5hYm9ydENvbnRyb2xsZXIuYWJvcnQoKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHRoaXMuYWJvcnRDb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xyXG4gICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ3BlbmRpbmcnKTtcclxuXHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy52YWxpZGF0b3JGbih2YWx1ZSwgdGhpcy5hYm9ydENvbnRyb2xsZXIuc2lnbmFsKTtcclxuXHJcbiAgICAgICAgICAgIC8vIFRSOiBTb251Y3UgY2FjaGUnZSBla2xlXHJcbiAgICAgICAgICAgIC8vIEVOOiBBZGQgcmVzdWx0IHRvIGNhY2hlXHJcbiAgICAgICAgICAgIHRoaXMuYWRkVG9DYWNoZSh2YWx1ZSwgcmVzdWx0KTtcclxuXHJcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQocmVzdWx0ID09PSBudWxsID8gJ3ZhbGlkJyA6ICdpbnZhbGlkJyk7XHJcbiAgICAgICAgICAgIHRoaXMuX2Vycm9yLnNldChyZXN1bHQpO1xyXG4gICAgICAgICAgICB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuc2V0KHZhbHVlKTtcclxuXHJcbiAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcclxuICAgICAgICAgICAgLy8gVFI6IMSwcHRhbCBlZGlsbWnFn3NlIHNlc3NpemNlIGdlw6dcclxuICAgICAgICAgICAgLy8gRU46IFNpbGVudGx5IHBhc3MgaWYgYWJvcnRlZFxyXG4gICAgICAgICAgICBpZiAoZXJyb3IgaW5zdGFuY2VvZiBFcnJvciAmJiBlcnJvci5uYW1lID09PSAnQWJvcnRFcnJvcicpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAvLyBUUjogRGnEn2VyIGhhdGFsYXJkYSBpbnZhbGlkIG9sYXJhayBpxZ9hcmV0bGVcclxuICAgICAgICAgICAgLy8gRU46IE1hcmsgYXMgaW52YWxpZCBmb3Igb3RoZXIgZXJyb3JzXHJcbiAgICAgICAgICAgIGNvbnN0IGVycm9yTWVzc2FnZSA9IGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogJ0RvxJ9ydWxhbWEgaGF0YXPEsSc7XHJcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ2ludmFsaWQnKTtcclxuICAgICAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KGVycm9yTWVzc2FnZSk7XHJcblxyXG4gICAgICAgICAgICByZXR1cm4gZXJyb3JNZXNzYWdlO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEZWJvdW5jZSBpbGUgZGXEn2VyaSBkb8SfcnVsYXIuXHJcbiAgICAgKiBFTjogVmFsaWRhdGVzIHZhbHVlIHdpdGggZGVib3VuY2UuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IERvxJ9ydWxhbmFjYWsgZGXEn2VyIC8gRU46IFZhbHVlIHRvIHZhbGlkYXRlXHJcbiAgICAgKiBAcmV0dXJucyBUUjogUHJvbWlzZTxoYXRhIG1lc2FqxLEgdmV5YSBudWxsPiAvIEVOOiBQcm9taXNlPGVycm9yIG1lc3NhZ2Ugb3IgbnVsbD5cclxuICAgICAqL1xyXG4gICAgdmFsaWRhdGVEZWJvdW5jZWQodmFsdWU6IFQpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcclxuICAgICAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcclxuICAgICAgICAgICAgLy8gVFI6IMOWbmNla2kgdGltZXInxLEgdGVtaXpsZVxyXG4gICAgICAgICAgICAvLyBFTjogQ2xlYXIgcHJldmlvdXMgdGltZXJcclxuICAgICAgICAgICAgaWYgKHRoaXMuZGVib3VuY2VUaW1lcikge1xyXG4gICAgICAgICAgICAgICAgY2xlYXJUaW1lb3V0KHRoaXMuZGVib3VuY2VUaW1lcik7XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIC8vIFRSOiBWYWxpZGFzeW9uYSB1eWd1biBkZcSfaWxzZSBoZW1lbiDDp8O2elxyXG4gICAgICAgICAgICAvLyBFTjogUmVzb2x2ZSBpbW1lZGlhdGVseSBpZiBub3QgZWxpZ2libGVcclxuICAgICAgICAgICAgaWYgKCF0aGlzLnNob3VsZFZhbGlkYXRlKHZhbHVlKSkge1xyXG4gICAgICAgICAgICAgICAgdGhpcy5fc3RhdHVzLnNldCgnaWRsZScpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KG51bGwpO1xyXG4gICAgICAgICAgICAgICAgcmVzb2x2ZShudWxsKTtcclxuICAgICAgICAgICAgICAgIHJldHVybjtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gVFI6IFBlbmRpbmcgZHVydW11bmEgZ2XDp1xyXG4gICAgICAgICAgICAvLyBFTjogU3dpdGNoIHRvIHBlbmRpbmcgc3RhdGVcclxuICAgICAgICAgICAgdGhpcy5fc3RhdHVzLnNldCgncGVuZGluZycpO1xyXG5cclxuICAgICAgICAgICAgdGhpcy5kZWJvdW5jZVRpbWVyID0gc2V0VGltZW91dChhc3luYyAoKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLnZhbGlkYXRlKHZhbHVlKTtcclxuICAgICAgICAgICAgICAgIHJlc29sdmUocmVzdWx0KTtcclxuICAgICAgICAgICAgfSwgdGhpcy5vcHRpb25zLmRlYm91bmNlKTtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWYWxpZGFzeW9udSBzxLFmxLFybGFyLlxyXG4gICAgICogRU46IFJlc2V0cyB2YWxpZGF0aW9uLlxyXG4gICAgICovXHJcbiAgICByZXNldCgpOiB2b2lkIHtcclxuICAgICAgICAvLyBUUjogVGltZXInxLEgdGVtaXpsZVxyXG4gICAgICAgIC8vIEVOOiBDbGVhciB0aW1lclxyXG4gICAgICAgIGlmICh0aGlzLmRlYm91bmNlVGltZXIpIHtcclxuICAgICAgICAgICAgY2xlYXJUaW1lb3V0KHRoaXMuZGVib3VuY2VUaW1lcik7XHJcbiAgICAgICAgICAgIHRoaXMuZGVib3VuY2VUaW1lciA9IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogxLBzdGXEn2kgaXB0YWwgZXRcclxuICAgICAgICAvLyBFTjogQWJvcnQgcmVxdWVzdFxyXG4gICAgICAgIGlmICh0aGlzLmFib3J0Q29udHJvbGxlcikge1xyXG4gICAgICAgICAgICB0aGlzLmFib3J0Q29udHJvbGxlci5hYm9ydCgpO1xyXG4gICAgICAgICAgICB0aGlzLmFib3J0Q29udHJvbGxlciA9IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICB0aGlzLl9zdGF0dXMuc2V0KCdpZGxlJyk7XHJcbiAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KG51bGwpO1xyXG4gICAgICAgIHRoaXMuX2xhc3RWYWxpZGF0ZWRWYWx1ZS5zZXQobnVsbCk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQ2FjaGUnaSB0ZW1pemxlci5cclxuICAgICAqIEVOOiBDbGVhcnMgY2FjaGUuXHJcbiAgICAgKi9cclxuICAgIGNsZWFyQ2FjaGUoKTogdm9pZCB7XHJcbiAgICAgICAgdGhpcy5jYWNoZS5jbGVhcigpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IENhY2hlIGJveXV0dW51IGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgY2FjaGUgc2l6ZS5cclxuICAgICAqL1xyXG4gICAgZ2V0Q2FjaGVTaXplKCk6IG51bWJlciB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuY2FjaGUuc2l6ZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXluYWtsYXLEsSB0ZW1pemxlci5cclxuICAgICAqIEVOOiBDbGVhbnMgdXAgcmVzb3VyY2VzLlxyXG4gICAgICovXHJcbiAgICBkZXN0cm95KCk6IHZvaWQge1xyXG4gICAgICAgIHRoaXMucmVzZXQoKTtcclxuICAgICAgICB0aGlzLmNsZWFyQ2FjaGUoKTtcclxuICAgIH1cclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IEZhY3RvcnkgRnVuY3Rpb25zXHJcbi8vIEVOOiBGYWN0b3J5IEZ1bmN0aW9uc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBFbWFpbCBiZW56ZXJzaXpsaWsgdmFsaWRhdG9yJ8O8IG9sdcWfdHVydXIuXHJcbiAqIEVOOiBDcmVhdGVzIGVtYWlsIHVuaXF1ZW5lc3MgdmFsaWRhdG9yLlxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIGNvbnN0IGVtYWlsQ2hlY2sgPSBjcmVhdGVFbWFpbFZhbGlkYXRvcihhc3luYyAoZW1haWwpID0+IHtcclxuICogICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChgL2FwaS9jaGVjay1lbWFpbD9lbWFpbD0ke2VtYWlsfWApO1xyXG4gKiAgIHJldHVybiAoYXdhaXQgcmVzLmpzb24oKSkuZXhpc3RzO1xyXG4gKiB9KTtcclxuICpcclxuICogYXdhaXQgZW1haWxDaGVjay52YWxpZGF0ZSgndGVzdEBleGFtcGxlLmNvbScpO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVFbWFpbFZhbGlkYXRvcihcclxuICAgIGNoZWNrRm46IChlbWFpbDogc3RyaW5nLCBzaWduYWw/OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZTxib29sZWFuPixcclxuICAgIG9wdGlvbnM/OiBBc3luY1ZhbGlkYXRvck9wdGlvbnMgJiB7IGVycm9yTWVzc2FnZT86IHN0cmluZyB9XHJcbik6IEFzeW5jVmFsaWRhdG9yPHN0cmluZz4ge1xyXG4gICAgY29uc3QgZXJyb3JNZXNzYWdlID0gb3B0aW9ucz8uZXJyb3JNZXNzYWdlID8/ICdCdSBlbWFpbCBhZHJlc2kgemF0ZW4ga3VsbGFuxLFsxLF5b3InO1xyXG5cclxuICAgIHJldHVybiBuZXcgQXN5bmNWYWxpZGF0b3I8c3RyaW5nPihcclxuICAgICAgICBhc3luYyAoZW1haWwsIHNpZ25hbCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBleGlzdHMgPSBhd2FpdCBjaGVja0ZuKGVtYWlsLCBzaWduYWwpO1xyXG4gICAgICAgICAgICByZXR1cm4gZXhpc3RzID8gZXJyb3JNZXNzYWdlIDogbnVsbDtcclxuICAgICAgICB9LFxyXG4gICAgICAgIHsgbWluTGVuZ3RoOiA1LCAuLi5vcHRpb25zIH1cclxuICAgICk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogVXNlcm5hbWUgYmVuemVyc2l6bGlrIHZhbGlkYXRvcifDvCBvbHXFn3R1cnVyLlxyXG4gKiBFTjogQ3JlYXRlcyB1c2VybmFtZSB1bmlxdWVuZXNzIHZhbGlkYXRvci5cclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiBjb25zdCB1c2VybmFtZUNoZWNrID0gY3JlYXRlVXNlcm5hbWVWYWxpZGF0b3IoYXN5bmMgKHVzZXJuYW1lKSA9PiB7XHJcbiAqICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goYC9hcGkvY2hlY2stdXNlcm5hbWU/dXNlcm5hbWU9JHt1c2VybmFtZX1gKTtcclxuICogICByZXR1cm4gKGF3YWl0IHJlcy5qc29uKCkpLmF2YWlsYWJsZTtcclxuICogfSk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVVzZXJuYW1lVmFsaWRhdG9yKFxyXG4gICAgY2hlY2tGbjogKHVzZXJuYW1lOiBzdHJpbmcsIHNpZ25hbD86IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlPGJvb2xlYW4+LFxyXG4gICAgb3B0aW9ucz86IEFzeW5jVmFsaWRhdG9yT3B0aW9ucyAmIHsgZXJyb3JNZXNzYWdlPzogc3RyaW5nIH1cclxuKTogQXN5bmNWYWxpZGF0b3I8c3RyaW5nPiB7XHJcbiAgICBjb25zdCBlcnJvck1lc3NhZ2UgPSBvcHRpb25zPy5lcnJvck1lc3NhZ2UgPz8gJ0J1IGt1bGxhbsSxY8SxIGFkxLEgemF0ZW4gYWzEsW5txLHFnyc7XHJcblxyXG4gICAgcmV0dXJuIG5ldyBBc3luY1ZhbGlkYXRvcjxzdHJpbmc+KFxyXG4gICAgICAgIGFzeW5jICh1c2VybmFtZSwgc2lnbmFsKSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IGF2YWlsYWJsZSA9IGF3YWl0IGNoZWNrRm4odXNlcm5hbWUsIHNpZ25hbCk7XHJcbiAgICAgICAgICAgIHJldHVybiBhdmFpbGFibGUgPyBudWxsIDogZXJyb3JNZXNzYWdlO1xyXG4gICAgICAgIH0sXHJcbiAgICAgICAgeyBtaW5MZW5ndGg6IDMsIC4uLm9wdGlvbnMgfVxyXG4gICAgKTtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBHZW5lbCBiZW56ZXJzaXpsaWsgdmFsaWRhdG9yJ8O8IG9sdcWfdHVydXIuXHJcbiAqIEVOOiBDcmVhdGVzIGdlbmVyYWwgdW5pcXVlbmVzcyB2YWxpZGF0b3IuXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogY29uc3Qgc2x1Z0NoZWNrID0gY3JlYXRlVW5pcXVlbmVzc1ZhbGlkYXRvcihcclxuICogICBhc3luYyAoc2x1ZykgPT4gYXBpLmNoZWNrU2x1ZyhzbHVnKSxcclxuICogICAnQnUgVVJMIHphdGVuIGt1bGxhbsSxbMSxeW9yJ1xyXG4gKiApO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVVbmlxdWVuZXNzVmFsaWRhdG9yPFQgPSBzdHJpbmc+KFxyXG4gICAgY2hlY2tGbjogKHZhbHVlOiBULCBzaWduYWw/OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZTxib29sZWFuPixcclxuICAgIGVycm9yTWVzc2FnZTogc3RyaW5nLFxyXG4gICAgb3B0aW9ucz86IEFzeW5jVmFsaWRhdG9yT3B0aW9uc1xyXG4pOiBBc3luY1ZhbGlkYXRvcjxUPiB7XHJcbiAgICByZXR1cm4gbmV3IEFzeW5jVmFsaWRhdG9yPFQ+KFxyXG4gICAgICAgIGFzeW5jICh2YWx1ZSwgc2lnbmFsKSA9PiB7XHJcbiAgICAgICAgICAgIGNvbnN0IGlzVW5pcXVlID0gYXdhaXQgY2hlY2tGbih2YWx1ZSwgc2lnbmFsKTtcclxuICAgICAgICAgICAgcmV0dXJuIGlzVW5pcXVlID8gbnVsbCA6IGVycm9yTWVzc2FnZTtcclxuICAgICAgICB9LFxyXG4gICAgICAgIG9wdGlvbnNcclxuICAgICk7XHJcbn1cclxuXHJcbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBc3luY1ZhbGlkYXRvcjxUID0gdW5rbm93bj4oXHJcbiAgICB2YWxpZGF0b3JGbjogQXN5bmNWYWxpZGF0b3JGbjxUPixcclxuICAgIG9wdGlvbnM/OiBBc3luY1ZhbGlkYXRvck9wdGlvbnNcclxuKTogQXN5bmNWYWxpZGF0b3I8VD4ge1xyXG4gICAgcmV0dXJuIG5ldyBBc3luY1ZhbGlkYXRvcjxUPih2YWxpZGF0b3JGbiwgb3B0aW9ucyk7XHJcbn0iXX0=