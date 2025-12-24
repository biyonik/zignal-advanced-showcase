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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXN5bmMtdmFsaWRhdG9yLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9jb3JlL2FzeW5jLXZhbGlkYXRvci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBMEIsTUFBTSxlQUFlLENBQUM7QUFpR3pFLGdGQUFnRjtBQUNoRiwyQkFBMkI7QUFDM0IsMkJBQTJCO0FBQzNCLGdGQUFnRjtBQUVoRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQWlERztBQUNILE1BQU0sT0FBTyxjQUFjO0lBaURGO0lBaERKLE9BQU8sQ0FBa0M7SUFDekMsS0FBSyxHQUE0QixJQUFJLEdBQUcsRUFBRSxDQUFDO0lBQ3BELGFBQWEsR0FBeUMsSUFBSSxDQUFDO0lBQzNELGVBQWUsR0FBMkIsSUFBSSxDQUFDO0lBRXZELG9CQUFvQjtJQUNwQixxQkFBcUI7SUFDSixPQUFPLEdBQTBDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUNoRSxNQUFNLEdBQWtDLE1BQU0sQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNyRCxtQkFBbUIsR0FBNkIsTUFBTSxDQUFDLElBQUksQ0FBQyxDQUFDO0lBRTlFOzs7T0FHRztJQUNNLE1BQU0sR0FBa0MsSUFBSSxDQUFDLE9BQU8sQ0FBQyxVQUFVLEVBQUUsQ0FBQztJQUUzRTs7O09BR0c7SUFDTSxLQUFLLEdBQTBCLElBQUksQ0FBQyxNQUFNLENBQUMsVUFBVSxFQUFFLENBQUM7SUFFakU7OztPQUdHO0lBQ00sT0FBTyxHQUFvQixRQUFRLENBQUMsR0FBRyxFQUFFLENBQUMsSUFBSSxDQUFDLE9BQU8sRUFBRSxLQUFLLFNBQVMsQ0FBQyxDQUFDO0lBRWpGOzs7T0FHRztJQUNNLEtBQUssR0FBb0IsUUFBUSxDQUFDLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxPQUFPLEVBQUUsS0FBSyxPQUFPLENBQUMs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QUFDLElBQUksQ0FBQyxDQUFDLENBQUMsWUFBWSxDQUFDO0lBQzFDLENBQUMsRUFDRCxPQUFPLENBQ1YsQ0FBQztBQUNOLENBQUM7QUFFRCxNQUFNLFVBQVUsb0JBQW9CLENBQ2hDLFdBQWdDLEVBQ2hDLE9BQStCO0lBRS9CLE9BQU8sSUFBSSxjQUFjLENBQUksV0FBVyxFQUFFLE9BQU8sQ0FBQyxDQUFDO0FBQ3ZELENBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBzaWduYWwsIGNvbXB1dGVkLCBTaWduYWwsIFdyaXRhYmxlU2lnbmFsIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IEFzZW5rcm9uIHZhbGlkYXN5b24gacOnaW4gQXN5bmNWYWxpZGF0b3Igc8SxbsSxZsSxLlxuICogQVBJIMO8emVyaW5kZW4gZW1haWwvdXNlcm5hbWUgYmVuemVyc2l6bGlrIGtvbnRyb2zDvCBnaWJpIGnFn2xlbWxlciBpw6dpbiBrdWxsYW7EsWzEsXIuXG4gKlxuICogRU46IEFzeW5jVmFsaWRhdG9yIGNsYXNzIGZvciBhc3luY2hyb25vdXMgdmFsaWRhdGlvbi5cbiAqIFVzZWQgZm9yIG9wZXJhdGlvbnMgbGlrZSBlbWFpbC91c2VybmFtZSB1bmlxdWVuZXNzIGNoZWNrIHZpYSBBUEkuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogVHlwZXMgJiBJbnRlcmZhY2VzXG4vLyBFTjogVHlwZXMgJiBJbnRlcmZhY2VzXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBBc2Vua3JvbiB2YWxpZGFzeW9uIGZvbmtzaXlvbnVudW4gdGlwaS5cbiAqIEVOOiBUeXBlIG9mIGFzeW5jIHZhbGlkYXRpb24gZnVuY3Rpb24uXG4gKlxuICogQHBhcmFtIHZhbHVlIC0gVFI6IERvxJ9ydWxhbmFjYWsgZGXEn2VyIC8gRU46IFZhbHVlIHRvIHZhbGlkYXRlXG4gKiBAcGFyYW0gc2lnbmFsIC0gVFI6IMSwcHRhbCBzaW55YWxpIC8gRU46IEFib3J0IHNpZ25hbFxuICogQHJldHVybnMgVFI6IEhhdGEgbWVzYWrEsSB2ZXlhIG51bGwgKGdlw6dlcmxpKSAvIEVOOiBFcnJvciBtZXNzYWdlIG9yIG51bGwgKHZhbGlkKVxuICovXG5leHBvcnQgdHlwZSBBc3luY1ZhbGlkYXRvckZuPFQgPSB1bmtub3duPiA9IChcbiAgICB2YWx1ZTogVCxcbiAgICBzaWduYWw/OiBBYm9ydFNpZ25hbFxuKSA9PiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuXG4vKipcbiAqIFRSOiBBc2Vua3JvbiB2YWxpZGFzeW9uIGR1cnVtdS5cbiAqIEVOOiBBc3luYyB2YWxpZGF0aW9uIHN0YXRlLlxuICovXG5leHBvcnQgdHlwZSBBc3luY1ZhbGlkYXRpb25TdGF0dXMgPSAnaWRsZScgfCAncGVuZGluZycgfCAndmFsaWQnIHwgJ2ludmFsaWQnO1xuXG4vKipcbiAqIFRSOiBBc3luY1ZhbGlkYXRvciBrb25maWfDvHJhc3lvbiBzZcOnZW5la2xlcmkuXG4gKiBFTjogQXN5bmNWYWxpZGF0b3IgY29uZmlndXJhdGlvbiBvcHRpb25zLlxuICovXG5leHBvcnQgaW50ZXJmYWNlIEFzeW5jVmFsaWRhdG9yT3B0aW9ucyB7XG4gICAgLyoqXG4gICAgICogVFI6IERlYm91bmNlIHPDvHJlc2kgKG1zKS4gQVBJIMOnYcSfcsSxbGFyxLFuxLEgc8SxbsSxcmxhci5cbiAgICAgKiBFTjogRGVib3VuY2UgdGltZSAobXMpLiBMaW1pdHMgQVBJIGNhbGxzLlxuICAgICAqIEBkZWZhdWx0IDMwMFxuICAgICAqL1xuICAgIGRlYm91bmNlPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNvbnXDp2xhcsSxIGNhY2hlJ2xlLiBBeW7EsSBkZcSfZXIgacOnaW4gdGVrcmFyIEFQSSDDp2HEn3LEsXPEsSB5YXBtYXouXG4gICAgICogRU46IENhY2hlIHJlc3VsdHMuIFdvbid0IGNhbGwgQVBJIGFnYWluIGZvciBzYW1lIHZhbHVlLlxuICAgICAqIEBkZWZhdWx0IHRydWVcbiAgICAgKi9cbiAgICBjYWNoZT86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogQ2FjaGUgYm95dXR1IChMUlUpLiBFbiBmYXpsYSBrYcOnIHNvbnXDpyBzYWtsYW5hY2FrLlxuICAgICAqIEVOOiBDYWNoZSBzaXplIChMUlUpLiBNYXhpbXVtIG51bWJlciBvZiByZXN1bHRzIHRvIHN0b3JlLlxuICAgICAqIEBkZWZhdWx0IDUwXG4gICAgICovXG4gICAgY2FjaGVTaXplPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuIEJ1IHNhecSxbsSxbiBhbHTEsW5kYSB2YWxpZGFzeW9uIHlhcMSxbG1hei5cbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuIE5vIHZhbGlkYXRpb24gYmVsb3cgdGhpcyBjb3VudC5cbiAgICAgKiBAZGVmYXVsdCAwXG4gICAgICovXG4gICAgbWluTGVuZ3RoPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEJvxZ8gZGXEn2VyIGnDp2luIHZhbGlkYXN5b24geWFwxLFsc8SxbiBtxLE/XG4gICAgICogRU46IFNob3VsZCB2YWxpZGF0ZSBlbXB0eSB2YWx1ZXM/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICB2YWxpZGF0ZUVtcHR5PzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBUUjogQ2FjaGUgZ2lyacWfaSB5YXDEsXPEsS5cbiAqIEVOOiBDYWNoZSBlbnRyeSBzdHJ1Y3R1cmUuXG4gKi9cbmludGVyZmFjZSBDYWNoZUVudHJ5IHtcbiAgICAvKipcbiAgICAgKiBUUjogVmFsaWRhc3lvbiBzb251Y3UgKGhhdGEgbWVzYWrEsSB2ZXlhIG51bGwpLlxuICAgICAqIEVOOiBWYWxpZGF0aW9uIHJlc3VsdCAoZXJyb3IgbWVzc2FnZSBvciBudWxsKS5cbiAgICAgKi9cbiAgICByZXN1bHQ6IHN0cmluZyB8IG51bGw7XG5cbiAgICAvKipcbiAgICAgKiBUUjogS2F5xLF0IHphbWFuxLEuXG4gICAgICogRU46IFJlY29yZCB0aW1lc3RhbXAuXG4gICAgICovXG4gICAgdGltZXN0YW1wOiBudW1iZXI7XG59XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogQXN5bmNWYWxpZGF0b3IgQ2xhc3Ncbi8vIEVOOiBBc3luY1ZhbGlkYXRvciBDbGFzc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogQXNlbmtyb24gdmFsaWRhc3lvbiB5w7ZuZXRpbWkgacOnaW4gc8SxbsSxZi5cbiAqXG4gKiDDlnplbGxpa2xlcjpcbiAqIC0gRGVib3VuY2UgaWxlIEFQSSDDp2HEn3LEsSBvcHRpbWl6YXN5b251XG4gKiAtIExSVSBjYWNoZSBpbGUgdGVrcmFyIHNvcmd1bGFyxLEgw7ZubGVtZVxuICogLSBBYm9ydENvbnRyb2xsZXIgaWxlIGVza2kgaXN0ZWtsZXJpIGlwdGFsIGV0bWVcbiAqIC0gU2lnbmFsLWJhc2VkIHJlYWt0aWYgc3RhdGVcbiAqIC0gTG9hZGluZyBkdXJ1bXUgdGFraWJpXG4gKlxuICogRU46IENsYXNzIGZvciBhc3luYyB2YWxpZGF0aW9uIG1hbmFnZW1lbnQuXG4gKlxuICogRmVhdHVyZXM6XG4gKiAtIEFQSSBjYWxsIG9wdGltaXphdGlvbiB3aXRoIGRlYm91bmNlXG4gKiAtIFByZXZlbnQgcmVwZWF0IHF1ZXJpZXMgd2l0aCBMUlUgY2FjaGVcbiAqIC0gQ2FuY2VsIG9sZCByZXF1ZXN0cyB3aXRoIEFib3J0Q29udHJvbGxlclxuICogLSBTaWduYWwtYmFzZWQgcmVhY3RpdmUgc3RhdGVcbiAqIC0gTG9hZGluZyBzdGF0ZSB0cmFja2luZ1xuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBFbWFpbCBiZW56ZXJzaXpsaWsga29udHJvbMO8XG4gKiBjb25zdCBlbWFpbFZhbGlkYXRvciA9IG5ldyBBc3luY1ZhbGlkYXRvcjxzdHJpbmc+KFxuICogICBhc3luYyAoZW1haWwsIHNpZ25hbCkgPT4ge1xuICogICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZmV0Y2goYC9hcGkvY2hlY2stZW1haWw/ZW1haWw9JHtlbWFpbH1gLCB7IHNpZ25hbCB9KTtcbiAqICAgICBjb25zdCB7IGV4aXN0cyB9ID0gYXdhaXQgcmVzcG9uc2UuanNvbigpO1xuICogICAgIHJldHVybiBleGlzdHMgPyAnQnUgZW1haWwgemF0ZW4ga3VsbGFuxLFsxLF5b3InIDogbnVsbDtcbiAqICAgfSxcbiAqICAgeyBkZWJvdW5jZTogNTAwIH1cbiAqICk7XG4gKlxuICogLy8gS3VsbGFuxLFtXG4gKiBhd2FpdCBlbWFpbFZhbGlkYXRvci52YWxpZGF0ZSgndGVzdEBleGFtcGxlLmNvbScpO1xuICogY29uc29sZS5sb2coZW1haWxWYWxpZGF0b3IuZXJyb3IoKSk7ICAgIC8vIG51bGwgdmV5YSBoYXRhIG1lc2FqxLFcbiAqIGNvbnNvbGUubG9nKGVtYWlsVmFsaWRhdG9yLnN0YXR1cygpKTsgICAvLyAndmFsaWQnIHZleWEgJ2ludmFsaWQnXG4gKiBjb25zb2xlLmxvZyhlbWFpbFZhbGlkYXRvci5wZW5kaW5nKCkpOyAgLy8gZmFsc2VcbiAqIGBgYFxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBVc2VybmFtZSBrb250cm9sw7wgKG1pbmltdW0gMyBrYXJha3RlcilcbiAqIGNvbnN0IHVzZXJuYW1lVmFsaWRhdG9yID0gbmV3IEFzeW5jVmFsaWRhdG9yPHN0cmluZz4oXG4gKiAgIGFzeW5jICh1c2VybmFtZSkgPT4ge1xuICogICAgIGNvbnN0IHJlcyA9IGF3YWl0IGFwaS5jaGVja1VzZXJuYW1lKHVzZXJuYW1lKTtcbiAqICAgICByZXR1cm4gcmVzLmF2YWlsYWJsZSA/IG51bGwgOiAnQnUga3VsbGFuxLFjxLEgYWTEsSBhbMSxbm3EscWfJztcbiAqICAgfSxcbiAqICAgeyBkZWJvdW5jZTogMzAwLCBtaW5MZW5ndGg6IDMgfVxuICogKTtcbiAqIGBgYFxuICovXG5leHBvcnQgY2xhc3MgQXN5bmNWYWxpZGF0b3I8VCA9IHVua25vd24+IHtcbiAgICBwcml2YXRlIHJlYWRvbmx5IG9wdGlvbnM6IFJlcXVpcmVkPEFzeW5jVmFsaWRhdG9yT3B0aW9ucz47XG4gICAgcHJpdmF0ZSByZWFkb25seSBjYWNoZTogTWFwPHN0cmluZywgQ2FjaGVFbnRyeT4gPSBuZXcgTWFwKCk7XG4gICAgcHJpdmF0ZSBkZWJvdW5jZVRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRUaW1lb3V0PiB8IG51bGwgPSBudWxsO1xuICAgIHByaXZhdGUgYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXIgfCBudWxsID0gbnVsbDtcblxuICAgIC8vIFRSOiBSZWFrdGlmIHN0YXRlXG4gICAgLy8gRU46IFJlYWN0aXZlIHN0YXRlXG4gICAgcHJpdmF0ZSByZWFkb25seSBfc3RhdHVzOiBXcml0YWJsZVNpZ25hbDxBc3luY1ZhbGlkYXRpb25TdGF0dXM+ID0gc2lnbmFsKCdpZGxlJyk7XG4gICAgcHJpdmF0ZSByZWFkb25seSBfZXJyb3I6IFdyaXRhYmxlU2lnbmFsPHN0cmluZyB8IG51bGw+ID0gc2lnbmFsKG51bGwpO1xuICAgIHByaXZhdGUgcmVhZG9ubHkgX2xhc3RWYWxpZGF0ZWRWYWx1ZTogV3JpdGFibGVTaWduYWw8VCB8IG51bGw+ID0gc2lnbmFsKG51bGwpO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFZhbGlkYXN5b24gZHVydW11IHNpZ25hbCdpLlxuICAgICAqIEVOOiBWYWxpZGF0aW9uIHN0YXR1cyBzaWduYWwuXG4gICAgICovXG4gICAgcmVhZG9ubHkgc3RhdHVzOiBTaWduYWw8QXN5bmNWYWxpZGF0aW9uU3RhdHVzPiA9IHRoaXMuX3N0YXR1cy5hc1JlYWRvbmx5KCk7XG5cbiAgICAvKipcbiAgICAgKiBUUjogSGF0YSBtZXNhasSxIHNpZ25hbCdpLlxuICAgICAqIEVOOiBFcnJvciBtZXNzYWdlIHNpZ25hbC5cbiAgICAgKi9cbiAgICByZWFkb25seSBlcnJvcjogU2lnbmFsPHN0cmluZyB8IG51bGw+ID0gdGhpcy5fZXJyb3IuYXNSZWFkb25seSgpO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFZhbGlkYXN5b24gYmVrbGl5b3IgbXU/XG4gICAgICogRU46IElzIHZhbGlkYXRpb24gcGVuZGluZz9cbiAgICAgKi9cbiAgICByZWFkb25seSBwZW5kaW5nOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ3BlbmRpbmcnKTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBEZcSfZXIgZ2XDp2VybGkgbWk/XG4gICAgICogRU46IElzIHZhbHVlIHZhbGlkP1xuICAgICAqL1xuICAgIHJlYWRvbmx5IHZhbGlkOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ3ZhbGlkJyk7XG5cbiAgICAvKipcbiAgICAgKiBUUjogRGXEn2VyIGdlw6dlcnNpeiBtaT9cbiAgICAgKiBFTjogSXMgdmFsdWUgaW52YWxpZD9cbiAgICAgKi9cbiAgICByZWFkb25seSBpbnZhbGlkOiBTaWduYWw8Ym9vbGVhbj4gPSBjb21wdXRlZCgoKSA9PiB0aGlzLl9zdGF0dXMoKSA9PT0gJ2ludmFsaWQnKTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBTb24gZG/En3J1bGFuYW4gZGXEn2VyLlxuICAgICAqIEVOOiBMYXN0IHZhbGlkYXRlZCB2YWx1ZS5cbiAgICAgKi9cbiAgICByZWFkb25seSBsYXN0VmFsaWRhdGVkVmFsdWU6IFNpZ25hbDxUIHwgbnVsbD4gPSB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuYXNSZWFkb25seSgpO1xuXG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIHByaXZhdGUgcmVhZG9ubHkgdmFsaWRhdG9yRm46IEFzeW5jVmFsaWRhdG9yRm48VD4sXG4gICAgICAgIG9wdGlvbnM/OiBBc3luY1ZhbGlkYXRvck9wdGlvbnNcbiAgICApIHtcbiAgICAgICAgdGhpcy5vcHRpb25zID0ge1xuICAgICAgICAgICAgZGVib3VuY2U6IG9wdGlvbnM/LmRlYm91bmNlID8/IDMwMCxcbiAgICAgICAgICAgIGNhY2hlOiBvcHRpb25zPy5jYWNoZSA/PyB0cnVlLFxuICAgICAgICAgICAgY2FjaGVTaXplOiBvcHRpb25zPy5jYWNoZVNpemUgPz8gNTAsXG4gICAgICAgICAgICBtaW5MZW5ndGg6IG9wdGlvbnM/Lm1pbkxlbmd0aCA/PyAwLFxuICAgICAgICAgICAgdmFsaWRhdGVFbXB0eTogb3B0aW9ucz8udmFsaWRhdGVFbXB0eSA/PyBmYWxzZSxcbiAgICAgICAgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRGXEn2VyaSBjYWNoZSBrZXknaW5lIGTDtm7DvMWfdMO8csO8ci5cbiAgICAgKiBFTjogQ29udmVydHMgdmFsdWUgdG8gY2FjaGUga2V5LlxuICAgICAqL1xuICAgIHByaXZhdGUgZ2V0Q2FjaGVLZXkodmFsdWU6IFQpOiBzdHJpbmcge1xuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJykgcmV0dXJuIHZhbHVlO1xuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSAnbnVtYmVyJykgcmV0dXJuIFN0cmluZyh2YWx1ZSk7XG4gICAgICAgIHJldHVybiBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IENhY2hlJ2RlbiBzb251Y3UgZ2V0aXJpci5cbiAgICAgKiBFTjogR2V0cyByZXN1bHQgZnJvbSBjYWNoZS5cbiAgICAgKi9cbiAgICBwcml2YXRlIGdldEZyb21DYWNoZSh2YWx1ZTogVCk6IHN0cmluZyB8IG51bGwgfCB1bmRlZmluZWQge1xuICAgICAgICBpZiAoIXRoaXMub3B0aW9ucy5jYWNoZSkgcmV0dXJuIHVuZGVmaW5lZDtcblxuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmdldENhY2hlS2V5KHZhbHVlKTtcbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLmNhY2hlLmdldChrZXkpO1xuXG4gICAgICAgIGlmIChlbnRyeSkge1xuICAgICAgICAgICAgLy8gVFI6IExSVTogZXJpxZ9pbGVuIMO2xJ9leWkgc29uYSB0YcWfxLFcbiAgICAgICAgICAgIC8vIEVOOiBMUlU6IG1vdmUgYWNjZXNzZWQgaXRlbSB0byBlbmRcbiAgICAgICAgICAgIHRoaXMuY2FjaGUuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB0aGlzLmNhY2hlLnNldChrZXksIGVudHJ5KTtcbiAgICAgICAgICAgIHJldHVybiBlbnRyeS5yZXN1bHQ7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBTb251Y3UgY2FjaGUnZSBla2xlci5cbiAgICAgKiBFTjogQWRkcyByZXN1bHQgdG8gY2FjaGUuXG4gICAgICovXG4gICAgcHJpdmF0ZSBhZGRUb0NhY2hlKHZhbHVlOiBULCByZXN1bHQ6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICAgICAgaWYgKCF0aGlzLm9wdGlvbnMuY2FjaGUpIHJldHVybjtcblxuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmdldENhY2hlS2V5KHZhbHVlKTtcblxuICAgICAgICAvLyBUUjogTFJVOiBib3l1dCBhxZ/EsWxkxLF5c2EgZW4gZXNraSDDtsSfZXlpIHNpbFxuICAgICAgICAvLyBFTjogTFJVOiByZW1vdmUgb2xkZXN0IGl0ZW0gaWYgc2l6ZSBleGNlZWRlZFxuICAgICAgICBpZiAodGhpcy5jYWNoZS5zaXplID49IHRoaXMub3B0aW9ucy5jYWNoZVNpemUpIHtcbiAgICAgICAgICAgIGNvbnN0IGZpcnN0S2V5ID0gdGhpcy5jYWNoZS5rZXlzKCkubmV4dCgpLnZhbHVlO1xuICAgICAgICAgICAgaWYgKGZpcnN0S2V5KSB0aGlzLmNhY2hlLmRlbGV0ZShmaXJzdEtleSk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmNhY2hlLnNldChrZXksIHtcbiAgICAgICAgICAgIHJlc3VsdCxcbiAgICAgICAgICAgIHRpbWVzdGFtcDogRGF0ZS5ub3coKSxcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IERlxJ9lcmluIHZhbGlkYXN5b25hIHV5Z3VuIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgaWYgdmFsdWUgaXMgZWxpZ2libGUgZm9yIHZhbGlkYXRpb24uXG4gICAgICovXG4gICAgcHJpdmF0ZSBzaG91bGRWYWxpZGF0ZSh2YWx1ZTogVCk6IGJvb2xlYW4ge1xuICAgICAgICAvLyBUUjogQm/FnyBkZcSfZXIga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBFbXB0eSB2YWx1ZSBjaGVja1xuICAgICAgICBpZiAodmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXMub3B0aW9ucy52YWxpZGF0ZUVtcHR5O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIGlmICh2YWx1ZS50cmltKCkgPT09ICcnKSB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHRoaXMub3B0aW9ucy52YWxpZGF0ZUVtcHR5O1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBUUjogTWluaW11bSB1enVubHVrIGtvbnRyb2zDvFxuICAgICAgICAgICAgLy8gRU46IE1pbmltdW0gbGVuZ3RoIGNoZWNrXG4gICAgICAgICAgICBpZiAodmFsdWUubGVuZ3RoIDwgdGhpcy5vcHRpb25zLm1pbkxlbmd0aCkge1xuICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEZcSfZXJpIGFzZW5rcm9uIG9sYXJhayBkb8SfcnVsYXIuXG4gICAgICogRU46IFZhbGlkYXRlcyB2YWx1ZSBhc3luY2hyb25vdXNseS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBEb8SfcnVsYW5hY2FrIGRlxJ9lciAvIEVOOiBWYWx1ZSB0byB2YWxpZGF0ZVxuICAgICAqIEByZXR1cm5zIFRSOiBIYXRhIG1lc2FqxLEgdmV5YSBudWxsIC8gRU46IEVycm9yIG1lc3NhZ2Ugb3IgbnVsbFxuICAgICAqL1xuICAgIGFzeW5jIHZhbGlkYXRlKHZhbHVlOiBUKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG4gICAgICAgIC8vIFRSOiBWYWxpZGFzeW9uYSB1eWd1biBkZcSfaWxzZSBpZGxlJ2EgZMO2blxuICAgICAgICAvLyBFTjogUmV0dXJuIHRvIGlkbGUgaWYgbm90IGVsaWdpYmxlIGZvciB2YWxpZGF0aW9uXG4gICAgICAgIGlmICghdGhpcy5zaG91bGRWYWxpZGF0ZSh2YWx1ZSkpIHtcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ2lkbGUnKTtcbiAgICAgICAgICAgIHRoaXMuX2Vycm9yLnNldChudWxsKTtcbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IENhY2hlIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogQ2FjaGUgY2hlY2tcbiAgICAgICAgY29uc3QgY2FjaGVkUmVzdWx0ID0gdGhpcy5nZXRGcm9tQ2FjaGUodmFsdWUpO1xuICAgICAgICBpZiAoY2FjaGVkUmVzdWx0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoY2FjaGVkUmVzdWx0ID09PSBudWxsID8gJ3ZhbGlkJyA6ICdpbnZhbGlkJyk7XG4gICAgICAgICAgICB0aGlzLl9lcnJvci5zZXQoY2FjaGVkUmVzdWx0KTtcbiAgICAgICAgICAgIHRoaXMuX2xhc3RWYWxpZGF0ZWRWYWx1ZS5zZXQodmFsdWUpO1xuICAgICAgICAgICAgcmV0dXJuIGNhY2hlZFJlc3VsdDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiDDlm5jZWtpIGlzdGXEn2kgaXB0YWwgZXRcbiAgICAgICAgLy8gRU46IENhbmNlbCBwcmV2aW91cyByZXF1ZXN0XG4gICAgICAgIGlmICh0aGlzLmFib3J0Q29udHJvbGxlcikge1xuICAgICAgICAgICAgdGhpcy5hYm9ydENvbnRyb2xsZXIuYWJvcnQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYWJvcnRDb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgICAgICB0aGlzLl9zdGF0dXMuc2V0KCdwZW5kaW5nJyk7XG5cbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMudmFsaWRhdG9yRm4odmFsdWUsIHRoaXMuYWJvcnRDb250cm9sbGVyLnNpZ25hbCk7XG5cbiAgICAgICAgICAgIC8vIFRSOiBTb251Y3UgY2FjaGUnZSBla2xlXG4gICAgICAgICAgICAvLyBFTjogQWRkIHJlc3VsdCB0byBjYWNoZVxuICAgICAgICAgICAgdGhpcy5hZGRUb0NhY2hlKHZhbHVlLCByZXN1bHQpO1xuXG4gICAgICAgICAgICB0aGlzLl9zdGF0dXMuc2V0KHJlc3VsdCA9PT0gbnVsbCA/ICd2YWxpZCcgOiAnaW52YWxpZCcpO1xuICAgICAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KHJlc3VsdCk7XG4gICAgICAgICAgICB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuc2V0KHZhbHVlKTtcblxuICAgICAgICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgIC8vIFRSOiDEsHB0YWwgZWRpbG1pxZ9zZSBzZXNzaXpjZSBnZcOnXG4gICAgICAgICAgICAvLyBFTjogU2lsZW50bHkgcGFzcyBpZiBhYm9ydGVkXG4gICAgICAgICAgICBpZiAoZXJyb3IgaW5zdGFuY2VvZiBFcnJvciAmJiBlcnJvci5uYW1lID09PSAnQWJvcnRFcnJvcicpIHtcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gVFI6IERpxJ9lciBoYXRhbGFyZGEgaW52YWxpZCBvbGFyYWsgacWfYXJldGxlXG4gICAgICAgICAgICAvLyBFTjogTWFyayBhcyBpbnZhbGlkIGZvciBvdGhlciBlcnJvcnNcbiAgICAgICAgICAgIGNvbnN0IGVycm9yTWVzc2FnZSA9IGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogJ0RvxJ9ydWxhbWEgaGF0YXPEsSc7XG4gICAgICAgICAgICB0aGlzLl9zdGF0dXMuc2V0KCdpbnZhbGlkJyk7XG4gICAgICAgICAgICB0aGlzLl9lcnJvci5zZXQoZXJyb3JNZXNzYWdlKTtcblxuICAgICAgICAgICAgcmV0dXJuIGVycm9yTWVzc2FnZTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEZWJvdW5jZSBpbGUgZGXEn2VyaSBkb8SfcnVsYXIuXG4gICAgICogRU46IFZhbGlkYXRlcyB2YWx1ZSB3aXRoIGRlYm91bmNlLlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IERvxJ9ydWxhbmFjYWsgZGXEn2VyIC8gRU46IFZhbHVlIHRvIHZhbGlkYXRlXG4gICAgICogQHJldHVybnMgVFI6IFByb21pc2U8aGF0YSBtZXNhasSxIHZleWEgbnVsbD4gLyBFTjogUHJvbWlzZTxlcnJvciBtZXNzYWdlIG9yIG51bGw+XG4gICAgICovXG4gICAgdmFsaWRhdGVEZWJvdW5jZWQodmFsdWU6IFQpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICAvLyBUUjogw5ZuY2VraSB0aW1lcifEsSB0ZW1pemxlXG4gICAgICAgICAgICAvLyBFTjogQ2xlYXIgcHJldmlvdXMgdGltZXJcbiAgICAgICAgICAgIGlmICh0aGlzLmRlYm91bmNlVGltZXIpIHtcbiAgICAgICAgICAgICAgICBjbGVhclRpbWVvdXQodGhpcy5kZWJvdW5jZVRpbWVyKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gVFI6IFZhbGlkYXN5b25hIHV5Z3VuIGRlxJ9pbHNlIGhlbWVuIMOnw7Z6XG4gICAgICAgICAgICAvLyBFTjogUmVzb2x2ZSBpbW1lZGlhdGVseSBpZiBub3QgZWxpZ2libGVcbiAgICAgICAgICAgIGlmICghdGhpcy5zaG91bGRWYWxpZGF0ZSh2YWx1ZSkpIHtcbiAgICAgICAgICAgICAgICB0aGlzLl9zdGF0dXMuc2V0KCdpZGxlJyk7XG4gICAgICAgICAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KG51bGwpO1xuICAgICAgICAgICAgICAgIHJlc29sdmUobnVsbCk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBUUjogUGVuZGluZyBkdXJ1bXVuYSBnZcOnXG4gICAgICAgICAgICAvLyBFTjogU3dpdGNoIHRvIHBlbmRpbmcgc3RhdGVcbiAgICAgICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ3BlbmRpbmcnKTtcblxuICAgICAgICAgICAgdGhpcy5kZWJvdW5jZVRpbWVyID0gc2V0VGltZW91dChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy52YWxpZGF0ZSh2YWx1ZSk7XG4gICAgICAgICAgICAgICAgcmVzb2x2ZShyZXN1bHQpO1xuICAgICAgICAgICAgfSwgdGhpcy5vcHRpb25zLmRlYm91bmNlKTtcbiAgICAgICAgfSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFZhbGlkYXN5b251IHPEsWbEsXJsYXIuXG4gICAgICogRU46IFJlc2V0cyB2YWxpZGF0aW9uLlxuICAgICAqL1xuICAgIHJlc2V0KCk6IHZvaWQge1xuICAgICAgICAvLyBUUjogVGltZXInxLEgdGVtaXpsZVxuICAgICAgICAvLyBFTjogQ2xlYXIgdGltZXJcbiAgICAgICAgaWYgKHRoaXMuZGVib3VuY2VUaW1lcikge1xuICAgICAgICAgICAgY2xlYXJUaW1lb3V0KHRoaXMuZGVib3VuY2VUaW1lcik7XG4gICAgICAgICAgICB0aGlzLmRlYm91bmNlVGltZXIgPSBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IMSwc3RlxJ9pIGlwdGFsIGV0XG4gICAgICAgIC8vIEVOOiBBYm9ydCByZXF1ZXN0XG4gICAgICAgIGlmICh0aGlzLmFib3J0Q29udHJvbGxlcikge1xuICAgICAgICAgICAgdGhpcy5hYm9ydENvbnRyb2xsZXIuYWJvcnQoKTtcbiAgICAgICAgICAgIHRoaXMuYWJvcnRDb250cm9sbGVyID0gbnVsbDtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuX3N0YXR1cy5zZXQoJ2lkbGUnKTtcbiAgICAgICAgdGhpcy5fZXJyb3Iuc2V0KG51bGwpO1xuICAgICAgICB0aGlzLl9sYXN0VmFsaWRhdGVkVmFsdWUuc2V0KG51bGwpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBDYWNoZSdpIHRlbWl6bGVyLlxuICAgICAqIEVOOiBDbGVhcnMgY2FjaGUuXG4gICAgICovXG4gICAgY2xlYXJDYWNoZSgpOiB2b2lkIHtcbiAgICAgICAgdGhpcy5jYWNoZS5jbGVhcigpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBDYWNoZSBib3l1dHVudSBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogUmV0dXJucyBjYWNoZSBzaXplLlxuICAgICAqL1xuICAgIGdldENhY2hlU2l6ZSgpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5jYWNoZS5zaXplO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBLYXluYWtsYXLEsSB0ZW1pemxlci5cbiAgICAgKiBFTjogQ2xlYW5zIHVwIHJlc291cmNlcy5cbiAgICAgKi9cbiAgICBkZXN0cm95KCk6IHZvaWQge1xuICAgICAgICB0aGlzLnJlc2V0KCk7XG4gICAgICAgIHRoaXMuY2xlYXJDYWNoZSgpO1xuICAgIH1cbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBGYWN0b3J5IEZ1bmN0aW9uc1xuLy8gRU46IEZhY3RvcnkgRnVuY3Rpb25zXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBFbWFpbCBiZW56ZXJzaXpsaWsgdmFsaWRhdG9yJ8O8IG9sdcWfdHVydXIuXG4gKiBFTjogQ3JlYXRlcyBlbWFpbCB1bmlxdWVuZXNzIHZhbGlkYXRvci5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogY29uc3QgZW1haWxDaGVjayA9IGNyZWF0ZUVtYWlsVmFsaWRhdG9yKGFzeW5jIChlbWFpbCkgPT4ge1xuICogICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChgL2FwaS9jaGVjay1lbWFpbD9lbWFpbD0ke2VtYWlsfWApO1xuICogICByZXR1cm4gKGF3YWl0IHJlcy5qc29uKCkpLmV4aXN0cztcbiAqIH0pO1xuICpcbiAqIGF3YWl0IGVtYWlsQ2hlY2sudmFsaWRhdGUoJ3Rlc3RAZXhhbXBsZS5jb20nKTtcbiAqIGBgYFxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlRW1haWxWYWxpZGF0b3IoXG4gICAgY2hlY2tGbjogKGVtYWlsOiBzdHJpbmcsIHNpZ25hbD86IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlPGJvb2xlYW4+LFxuICAgIG9wdGlvbnM/OiBBc3luY1ZhbGlkYXRvck9wdGlvbnMgJiB7IGVycm9yTWVzc2FnZT86IHN0cmluZyB9XG4pOiBBc3luY1ZhbGlkYXRvcjxzdHJpbmc+IHtcbiAgICBjb25zdCBlcnJvck1lc3NhZ2UgPSBvcHRpb25zPy5lcnJvck1lc3NhZ2UgPz8gJ0J1IGVtYWlsIGFkcmVzaSB6YXRlbiBrdWxsYW7EsWzEsXlvcic7XG5cbiAgICByZXR1cm4gbmV3IEFzeW5jVmFsaWRhdG9yPHN0cmluZz4oXG4gICAgICAgIGFzeW5jIChlbWFpbCwgc2lnbmFsKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBleGlzdHMgPSBhd2FpdCBjaGVja0ZuKGVtYWlsLCBzaWduYWwpO1xuICAgICAgICAgICAgcmV0dXJuIGV4aXN0cyA/IGVycm9yTWVzc2FnZSA6IG51bGw7XG4gICAgICAgIH0sXG4gICAgICAgIHsgbWluTGVuZ3RoOiA1LCAuLi5vcHRpb25zIH1cbiAgICApO1xufVxuXG4vKipcbiAqIFRSOiBVc2VybmFtZSBiZW56ZXJzaXpsaWsgdmFsaWRhdG9yJ8O8IG9sdcWfdHVydXIuXG4gKiBFTjogQ3JlYXRlcyB1c2VybmFtZSB1bmlxdWVuZXNzIHZhbGlkYXRvci5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogY29uc3QgdXNlcm5hbWVDaGVjayA9IGNyZWF0ZVVzZXJuYW1lVmFsaWRhdG9yKGFzeW5jICh1c2VybmFtZSkgPT4ge1xuICogICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChgL2FwaS9jaGVjay11c2VybmFtZT91c2VybmFtZT0ke3VzZXJuYW1lfWApO1xuICogICByZXR1cm4gKGF3YWl0IHJlcy5qc29uKCkpLmF2YWlsYWJsZTtcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVVc2VybmFtZVZhbGlkYXRvcihcbiAgICBjaGVja0ZuOiAodXNlcm5hbWU6IHN0cmluZywgc2lnbmFsPzogQWJvcnRTaWduYWwpID0+IFByb21pc2U8Ym9vbGVhbj4sXG4gICAgb3B0aW9ucz86IEFzeW5jVmFsaWRhdG9yT3B0aW9ucyAmIHsgZXJyb3JNZXNzYWdlPzogc3RyaW5nIH1cbik6IEFzeW5jVmFsaWRhdG9yPHN0cmluZz4ge1xuICAgIGNvbnN0IGVycm9yTWVzc2FnZSA9IG9wdGlvbnM/LmVycm9yTWVzc2FnZSA/PyAnQnUga3VsbGFuxLFjxLEgYWTEsSB6YXRlbiBhbMSxbm3EscWfJztcblxuICAgIHJldHVybiBuZXcgQXN5bmNWYWxpZGF0b3I8c3RyaW5nPihcbiAgICAgICAgYXN5bmMgKHVzZXJuYW1lLCBzaWduYWwpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGF2YWlsYWJsZSA9IGF3YWl0IGNoZWNrRm4odXNlcm5hbWUsIHNpZ25hbCk7XG4gICAgICAgICAgICByZXR1cm4gYXZhaWxhYmxlID8gbnVsbCA6IGVycm9yTWVzc2FnZTtcbiAgICAgICAgfSxcbiAgICAgICAgeyBtaW5MZW5ndGg6IDMsIC4uLm9wdGlvbnMgfVxuICAgICk7XG59XG5cbi8qKlxuICogVFI6IEdlbmVsIGJlbnplcnNpemxpayB2YWxpZGF0b3Inw7wgb2x1xZ90dXJ1ci5cbiAqIEVOOiBDcmVhdGVzIGdlbmVyYWwgdW5pcXVlbmVzcyB2YWxpZGF0b3IuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IHNsdWdDaGVjayA9IGNyZWF0ZVVuaXF1ZW5lc3NWYWxpZGF0b3IoXG4gKiAgIGFzeW5jIChzbHVnKSA9PiBhcGkuY2hlY2tTbHVnKHNsdWcpLFxuICogICAnQnUgVVJMIHphdGVuIGt1bGxhbsSxbMSxeW9yJ1xuICogKTtcbiAqIGBgYFxuICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlVW5pcXVlbmVzc1ZhbGlkYXRvcjxUID0gc3RyaW5nPihcbiAgICBjaGVja0ZuOiAodmFsdWU6IFQsIHNpZ25hbD86IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlPGJvb2xlYW4+LFxuICAgIGVycm9yTWVzc2FnZTogc3RyaW5nLFxuICAgIG9wdGlvbnM/OiBBc3luY1ZhbGlkYXRvck9wdGlvbnNcbik6IEFzeW5jVmFsaWRhdG9yPFQ+IHtcbiAgICByZXR1cm4gbmV3IEFzeW5jVmFsaWRhdG9yPFQ+KFxuICAgICAgICBhc3luYyAodmFsdWUsIHNpZ25hbCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgaXNVbmlxdWUgPSBhd2FpdCBjaGVja0ZuKHZhbHVlLCBzaWduYWwpO1xuICAgICAgICAgICAgcmV0dXJuIGlzVW5pcXVlID8gbnVsbCA6IGVycm9yTWVzc2FnZTtcbiAgICAgICAgfSxcbiAgICAgICAgb3B0aW9uc1xuICAgICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBc3luY1ZhbGlkYXRvcjxUID0gdW5rbm93bj4oXG4gICAgdmFsaWRhdG9yRm46IEFzeW5jVmFsaWRhdG9yRm48VD4sXG4gICAgb3B0aW9ucz86IEFzeW5jVmFsaWRhdG9yT3B0aW9uc1xuKTogQXN5bmNWYWxpZGF0b3I8VD4ge1xuICAgIHJldHVybiBuZXcgQXN5bmNWYWxpZGF0b3I8VD4odmFsaWRhdG9yRm4sIG9wdGlvbnMpO1xufSJdfQ==