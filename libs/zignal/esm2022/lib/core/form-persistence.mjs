import { effect } from '@angular/core';
// =============================================================================
// TR: FormPersistence Class
// EN: FormPersistence Class
// =============================================================================
/**
 * TR: Form state'ini browser storage'da saklamak için yardımcı sınıf.
 *
 * Özellikler:
 * - localStorage veya sessionStorage desteği
 * - Auto-save (Signal effect ile)
 * - Debounce desteği
 * - Expiry (TTL) desteği
 * - Field filtering (include/exclude)
 * - Namespace prefix
 *
 * EN: Helper class for persisting form state to browser storage.
 *
 * Features:
 * - localStorage or sessionStorage support
 * - Auto-save (with Signal effect)
 * - Debounce support
 * - Expiry (TTL) support
 * - Field filtering (include/exclude)
 * - Namespace prefix
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const persistence = new FormPersistence({
 *   key: 'user-form',
 *   debounce: 500
 * });
 *
 * // Form state'ini kaydet (manuel)
 * persistence.save(form.values());
 *
 * // Form state'ini yükle
 * const saved = persistence.load<UserForm>();
 * if (saved) {
 *   form.patchValues(saved);
 * }
 *
 * // Auto-save aktif et
 * persistence.enableAutoSave(form.values);
 *
 * // Temizle
 * persistence.clear();
 * ```
 *
 * @example
 * ```typescript
 * // Hassas alanları hariç tutma
 * const persistence = new FormPersistence({
 *   key: 'login-form',
 *   exclude: ['password', 'confirmPassword'],
 *   expiry: 30 * 60 * 1000 // 30 dakika
 * });
 * ```
 */
export class FormPersistence {
    options;
    storage;
    debounceTimer = null;
    effectCleanup = null;
    /**
     * TR: Zignal kütüphane versiyonu.
     * EN: Zignal library version.
     */
    VERSION = '0.1.0';
    constructor(options) {
        // TR: Varsayılan değerlerle birleştir
        // EN: Merge with defaults
        this.options = {
            key: options.key,
            storage: options.storage ?? 'local',
            debounce: options.debounce ?? 300,
            expiry: options.expiry ?? null,
            include: options.include ?? null,
            exclude: options.exclude ?? [],
            prefix: options.prefix ?? 'zignal_',
        };
        // TR: Storage seçimi
        // EN: Storage selection
        this.storage = this.options.storage === 'session'
            ? sessionStorage
            : localStorage;
    }
    /**
     * TR: Storage anahtarını prefix ile döndürür.
     * EN: Returns storage key with prefix.
     */
    get storageKey() {
        return `${this.options.prefix}${this.options.key}`;
    }
    /**
     * TR: Veriyi filtreleyerek sadece izin verilen alanları döndürür.
     * EN: Filters data to return only allowed fields.
     */
    filterData(data) {
        const result = {};
        for (const key of Object.keys(data)) {
            // TR: Exclude listesinde mi kontrol et
            // EN: Check if in exclude list
            if (this.options.exclude.includes(key)) {
                continue;
            }
            // TR: Include listesi varsa, sadece o alanları al
            // EN: If include list exists, only take those fields
            if (this.options.include && !this.options.include.includes(key)) {
                continue;
            }
            result[key] = data[key];
        }
        return result;
    }
    /**
     * TR: Form verisini storage'a kaydeder.
     * EN: Saves form data to storage.
     *
     * @param data - TR: Kaydedilecek form verisi / EN: Form data to save
     */
    save(data) {
        try {
            const filteredData = this.filterData(data);
            const persistedData = {
                data: filteredData,
                timestamp: Date.now(),
                version: this.VERSION,
            };
            this.storage.setItem(this.storageKey, JSON.stringify(persistedData));
        }
        catch (error) {
            // TR: Storage dolu veya erişim hatası
            // EN: Storage full or access error
            console.warn(`[Zignal] FormPersistence save failed:`, error);
        }
    }
    /**
     * TR: Form verisini storage'dan yükler.
     * EN: Loads form data from storage.
     *
     * @returns TR: Kaydedilmiş veri veya null / EN: Saved data or null
     */
    load() {
        try {
            const raw = this.storage.getItem(this.storageKey);
            if (!raw)
                return null;
            const persisted = JSON.parse(raw);
            // TR: Expiry kontrolü
            // EN: Expiry check
            if (this.options.expiry !== null) {
                const age = Date.now() - persisted.timestamp;
                if (age > this.options.expiry) {
                    this.clear();
                    return null;
                }
            }
            return persisted.data;
        }
        catch (error) {
            // TR: Parse hatası veya bozuk veri
            // EN: Parse error or corrupted data
            console.warn(`[Zignal] FormPersistence load failed:`, error);
            return null;
        }
    }
    /**
     * TR: Storage'daki veriyi temizler.
     * EN: Clears data from storage.
     */
    clear() {
        this.storage.removeItem(this.storageKey);
    }
    /**
     * TR: Verinin var olup olmadığını kontrol eder.
     * EN: Checks if data exists.
     */
    exists() {
        return this.storage.getItem(this.storageKey) !== null;
    }
    /**
     * TR: Verinin yaşını (ms) döndürür.
     * EN: Returns data age (ms).
     */
    getAge() {
        try {
            const raw = this.storage.getItem(this.storageKey);
            if (!raw)
                return null;
            const persisted = JSON.parse(raw);
            return Date.now() - persisted.timestamp;
        }
        catch {
            return null;
        }
    }
    /**
     * TR: Debounce ile kaydetme işlemi.
     * EN: Save operation with debounce.
     */
    debouncedSave(data) {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        if (this.options.debounce === 0) {
            this.save(data);
            return;
        }
        this.debounceTimer = setTimeout(() => {
            this.save(data);
            this.debounceTimer = null;
        }, this.options.debounce);
    }
    /**
     * TR: Signal değişikliklerini izleyerek otomatik kaydetmeyi aktif eder.
     * EN: Enables auto-save by watching Signal changes.
     *
     * @param valuesSignal - TR: Form values signal'i / EN: Form values signal
     * @param destroyRef - TR: Angular DestroyRef (otomatik cleanup için) / EN: Angular DestroyRef (for auto cleanup)
     *
     * @example
     * ```typescript
     * // Component içinde
     * private destroyRef = inject(DestroyRef);
     *
     * ngOnInit() {
     *   this.persistence.enableAutoSave(this.form.values, this.destroyRef);
     * }
     * ```
     */
    enableAutoSave(valuesSignal, destroyRef) {
        // TR: Önceki effect'i temizle
        // EN: Clean up previous effect
        this.disableAutoSave();
        // TR: Effect ile signal değişikliklerini izle
        // EN: Watch signal changes with effect
        // Not: Angular injection context dışında çalışabilmesi için
        // effect'i try-catch içinde kullanıyoruz
        try {
            const effectRef = effect(() => {
                const currentValues = valuesSignal();
                this.debouncedSave(currentValues);
            });
            this.effectCleanup = () => effectRef.destroy();
            // TR: DestroyRef varsa, component destroy'da cleanup
            // EN: If DestroyRef exists, cleanup on component destroy
            if (destroyRef) {
                destroyRef.onDestroy(() => this.disableAutoSave());
            }
        }
        catch {
            // TR: Injection context dışında çalışıyoruz, manual save kullanılmalı
            // EN: Running outside injection context, manual save should be used
            console.warn('[Zignal] enableAutoSave requires Angular injection context. Use manual save() instead.');
        }
    }
    /**
     * TR: Otomatik kaydetmeyi devre dışı bırakır.
     * EN: Disables auto-save.
     */
    disableAutoSave() {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = null;
        }
        if (this.effectCleanup) {
            this.effectCleanup();
            this.effectCleanup = null;
        }
    }
    /**
     * TR: Kaynakları temizler (cleanup).
     * EN: Cleans up resources.
     */
    destroy() {
        this.disableAutoSave();
    }
}
// =============================================================================
// TR: Helper Functions
// EN: Helper Functions
// =============================================================================
/**
 * TR: Hızlı FormPersistence oluşturmak için factory fonksiyonu.
 * EN: Factory function for quick FormPersistence creation.
 *
 * @example
 * ```typescript
 * const persistence = createFormPersistence('checkout-form', {
 *   expiry: 60 * 60 * 1000, // 1 saat
 *   exclude: ['cardNumber', 'cvv']
 * });
 * ```
 */
export function createFormPersistence(key, options) {
    return new FormPersistence({ key, ...options });
}
/**
 * TR: Tüm Zignal persistence verilerini temizler.
 * EN: Clears all Zignal persistence data.
 *
 * @param storage - TR: Temizlenecek storage tipi / EN: Storage type to clear
 * @param prefix - TR: Prefix (varsayılan: 'zignal_') / EN: Prefix (default: 'zignal_')
 */
export function clearAllZignalPersistence(storage = 'local', prefix = 'zignal_') {
    const storageObj = storage === 'session' ? sessionStorage : localStorage;
    const keysToRemove = [];
    for (let i = 0; i < storageObj.length; i++) {
        const key = storageObj.key(i);
        if (key?.startsWith(prefix)) {
            keysToRemove.push(key);
        }
    }
    keysToRemove.forEach(key => storageObj.removeItem(key));
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZm9ybS1wZXJzaXN0ZW5jZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mb3JtLXBlcnNpc3RlbmNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQXNCLE1BQU0sZUFBZSxDQUFDO0FBd0czRCxnRkFBZ0Y7QUFDaEYsNEJBQTRCO0FBQzVCLDRCQUE0QjtBQUM1QixnRkFBZ0Y7QUFFaEY7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNERztBQUNILE1BQU0sT0FBTyxlQUFlO0lBQ1AsT0FBTyxDQUFtQztJQUMxQyxPQUFPLENBQVU7SUFDMUIsYUFBYSxHQUF5QyxJQUFJLENBQUM7SUFDM0QsYUFBYSxHQUF3QixJQUFJLENBQUM7SUFFbEQ7OztPQUdHO0lBQ2MsT0FBTyxHQUFHLE9BQU8sQ0FBQztJQUVuQyxZQUFZLE9BQStCO1FBQ3ZDLHNDQUFzQztRQUN0QywwQkFBMEI7UUFDMUIsSUFBSSxDQUFDLE9BQU8sR0FBRztZQUNYLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRztZQUNoQixPQUFPLEVBQUUsT0FBTyxDQUFDLE9BQU8sSUFBSSxPQUFPO1lBQ25DLFFBQVEsRUFBRSxPQUFPLENBQUMsUUFBUSxJQUFJLEdBQUc7WUFDakMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxNQUFNLElBQUksSUFBSTtZQUM5QixPQUFPLEVBQUUsT0FBTyxDQUFDLE9BQU8sSUFBSSxJQUFJO1lBQ2hDLE9BQU8sRUFBRSxPQUFPLENBQUMsT0FBTyxJQUFJLEVBQUU7WUFDOUIsTUFBTSxFQUFFLE9BQU8sQ0FBQyxNQUFNLElBQUksU0FBUztTQUN0QyxDQUFDO1FBRUYscUJBQXFCO1FBQ3JCLHdCQUF3QjtRQUN4QixJQUFJLENBQUMsT0FBTyxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxLQUFLLFNBQVM7WUFDN0MsQ0FBQyxDQUFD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ZXN0cm95UmVmIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XG5pbXBvcnQge0Zvcm1EYXRhVHlwZX0gZnJvbSBcIi4vZm9ybS1zdGF0ZVwiO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBGb3JtIHN0YXRlJ2luaSBsb2NhbFN0b3JhZ2UgdmV5YSBzZXNzaW9uU3RvcmFnZSdkYSBzYWtsYW1hayBpw6dpbiBzZXJ2aXMuXG4gKiBTaWduYWwtYmFzZWQgYXV0by1zYXZlIHZlIHJlc3RvcmUgZGVzdGXEn2kgc2HEn2xhci5cbiAqXG4gKiBFTjogU2VydmljZSBmb3IgcGVyc2lzdGluZyBmb3JtIHN0YXRlIHRvIGxvY2FsU3RvcmFnZSBvciBzZXNzaW9uU3RvcmFnZS5cbiAqIFByb3ZpZGVzIFNpZ25hbC1iYXNlZCBhdXRvLXNhdmUgYW5kIHJlc3RvcmUgc3VwcG9ydC5cbiAqXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXG4gKi9cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBUeXBlcyAmIEludGVyZmFjZXNcbi8vIEVOOiBUeXBlcyAmIEludGVyZmFjZXNcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFN0b3JhZ2UgdGlwaSBzZcOnaW1pLlxuICogRU46IFN0b3JhZ2UgdHlwZSBzZWxlY3Rpb24uXG4gKi9cbmV4cG9ydCB0eXBlIFN0b3JhZ2VUeXBlID0gJ2xvY2FsJyB8ICdzZXNzaW9uJztcblxuLyoqXG4gKiBUUjogRm9ybVBlcnNpc3RlbmNlIGtvbmZpZ8O8cmFzeW9uIHNlw6dlbmVrbGVyaS5cbiAqIEVOOiBGb3JtUGVyc2lzdGVuY2UgY29uZmlndXJhdGlvbiBvcHRpb25zLlxuICovXG5leHBvcnQgaW50ZXJmYWNlIEZvcm1QZXJzaXN0ZW5jZU9wdGlvbnMge1xuICAgIC8qKlxuICAgICAqIFRSOiBTdG9yYWdlIGFuYWh0YXLEsS4gRm9ybSB2ZXJpc2kgYnUgaXNpbWxlIHNha2xhbsSxci5cbiAgICAgKiBFTjogU3RvcmFnZSBrZXkuIEZvcm0gZGF0YSBpcyBzdG9yZWQgd2l0aCB0aGlzIG5hbWUuXG4gICAgICovXG4gICAga2V5OiBzdHJpbmc7XG5cbiAgICAvKipcbiAgICAgKiBUUjogU3RvcmFnZSB0aXBpLiBWYXJzYXnEsWxhbjogJ2xvY2FsJy5cbiAgICAgKiBFTjogU3RvcmFnZSB0eXBlLiBEZWZhdWx0OiAnbG9jYWwnLlxuICAgICAqIEBkZWZhdWx0ICdsb2NhbCdcbiAgICAgKi9cbiAgICBzdG9yYWdlPzogU3RvcmFnZVR5cGU7XG5cbiAgICAvKipcbiAgICAgKiBUUjogQXV0by1zYXZlIGnDp2luIGRlYm91bmNlIHPDvHJlc2kgKG1zKS4gMCBpc2UgZGVib3VuY2Uga2FwYWzEsS5cbiAgICAgKiBFTjogRGVib3VuY2UgdGltZSBmb3IgYXV0by1zYXZlIChtcykuIDAgZGlzYWJsZXMgZGVib3VuY2UuXG4gICAgICogQGRlZmF1bHQgMzAwXG4gICAgICovXG4gICAgZGVib3VuY2U/OiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogVmVyaW5pbiBnZcOnZXJsaWxpayBzw7xyZXNpIChtcykuIG51bGwgaXNlIHPDvHJlc2l6LlxuICAgICAqIEVOOiBEYXRhIGV4cGlyeSB0aW1lIChtcykuIG51bGwgbWVhbnMgbm8gZXhwaXJ5LlxuICAgICAqIEBkZWZhdWx0IG51bGxcbiAgICAgKi9cbiAgICBleHBpcnk/OiBudW1iZXIgfCBudWxsO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhZGVjZSBiZWxpcmxpIGFsYW5sYXLEsSBzYWtsYS4gbnVsbCBpc2UgdMO8bSBhbGFubGFyLlxuICAgICAqIEVOOiBPbmx5IHBlcnNpc3Qgc3BlY2lmaWMgZmllbGRzLiBudWxsIG1lYW5zIGFsbCBmaWVsZHMuXG4gICAgICogQGRlZmF1bHQgbnVsbFxuICAgICAqL1xuICAgIGluY2x1ZGU/OiBzdHJpbmdbXSB8IG51bGw7XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBhbGFubGFyxLEgaGFyacOnIHR1dCAoxZ9pZnJlbGVyIGdpYmkpLlxuICAgICAqIEVOOiBFeGNsdWRlIHNwZWNpZmljIGZpZWxkcyAobGlrZSBwYXNzd29yZHMpLlxuICAgICAqIEBkZWZhdWx0IFtdXG4gICAgICovXG4gICAgZXhjbHVkZT86IHN0cmluZ1tdO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFN0b3JhZ2UgcHJlZml4J2kgKG5hbWVzcGFjZSBpw6dpbikuXG4gICAgICogRU46IFN0b3JhZ2UgcHJlZml4IChmb3IgbmFtZXNwYWNpbmcpLlxuICAgICAqIEBkZWZhdWx0ICd6aWduYWxfJ1xuICAgICAqL1xuICAgIHByZWZpeD86IHN0cmluZztcbn1cblxuLyoqXG4gKiBUUjogU3RvcmFnZSdkYSBzYWtsYW5hbiB2ZXJpIHlhcMSxc8SxLlxuICogRU46IERhdGEgc3RydWN0dXJlIHN0b3JlZCBpbiBzdG9yYWdlLlxuICovXG5pbnRlcmZhY2UgUGVyc2lzdGVkRGF0YTxUPiB7XG4gICAgLyoqXG4gICAgICogVFI6IEZvcm0gdmVyaXNpLlxuICAgICAqIEVOOiBGb3JtIGRhdGEuXG4gICAgICovXG4gICAgZGF0YTogVDtcblxuICAgIC8qKlxuICAgICAqIFRSOiBLYXnEsXQgemFtYW7EsSAodGltZXN0YW1wKS5cbiAgICAgKiBFTjogU2F2ZSB0aW1lc3RhbXAuXG4gICAgICovXG4gICAgdGltZXN0YW1wOiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogWmlnbmFsIHZlcnNpeW9udSAodXl1bWx1bHVrIGnDp2luKS5cbiAgICAgKiBFTjogWmlnbmFsIHZlcnNpb24gKGZvciBjb21wYXRpYmlsaXR5KS5cbiAgICAgKi9cbiAgICB2ZXJzaW9uOiBzdHJpbmc7XG59XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogRm9ybVBlcnNpc3RlbmNlIENsYXNzXG4vLyBFTjogRm9ybVBlcnNpc3RlbmNlIENsYXNzXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBGb3JtIHN0YXRlJ2luaSBicm93c2VyIHN0b3JhZ2UnZGEgc2FrbGFtYWsgacOnaW4geWFyZMSxbWPEsSBzxLFuxLFmLlxuICpcbiAqIMOWemVsbGlrbGVyOlxuICogLSBsb2NhbFN0b3JhZ2UgdmV5YSBzZXNzaW9uU3RvcmFnZSBkZXN0ZcSfaVxuICogLSBBdXRvLXNhdmUgKFNpZ25hbCBlZmZlY3QgaWxlKVxuICogLSBEZWJvdW5jZSBkZXN0ZcSfaVxuICogLSBFeHBpcnkgKFRUTCkgZGVzdGXEn2lcbiAqIC0gRmllbGQgZmlsdGVyaW5nIChpbmNsdWRlL2V4Y2x1ZGUpXG4gKiAtIE5hbWVzcGFjZSBwcmVmaXhcbiAqXG4gKiBFTjogSGVscGVyIGNsYXNzIGZvciBwZXJzaXN0aW5nIGZvcm0gc3RhdGUgdG8gYnJvd3NlciBzdG9yYWdlLlxuICpcbiAqIEZlYXR1cmVzOlxuICogLSBsb2NhbFN0b3JhZ2Ugb3Igc2Vzc2lvblN0b3JhZ2Ugc3VwcG9ydFxuICogLSBBdXRvLXNhdmUgKHdpdGggU2lnbmFsIGVmZmVjdClcbiAqIC0gRGVib3VuY2Ugc3VwcG9ydFxuICogLSBFeHBpcnkgKFRUTCkgc3VwcG9ydFxuICogLSBGaWVsZCBmaWx0ZXJpbmcgKGluY2x1ZGUvZXhjbHVkZSlcbiAqIC0gTmFtZXNwYWNlIHByZWZpeFxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBCYXNpdCBrdWxsYW7EsW1cbiAqIGNvbnN0IHBlcnNpc3RlbmNlID0gbmV3IEZvcm1QZXJzaXN0ZW5jZSh7XG4gKiAgIGtleTogJ3VzZXItZm9ybScsXG4gKiAgIGRlYm91bmNlOiA1MDBcbiAqIH0pO1xuICpcbiAqIC8vIEZvcm0gc3RhdGUnaW5pIGtheWRldCAobWFudWVsKVxuICogcGVyc2lzdGVuY2Uuc2F2ZShmb3JtLnZhbHVlcygpKTtcbiAqXG4gKiAvLyBGb3JtIHN0YXRlJ2luaSB5w7xrbGVcbiAqIGNvbnN0IHNhdmVkID0gcGVyc2lzdGVuY2UubG9hZDxVc2VyRm9ybT4oKTtcbiAqIGlmIChzYXZlZCkge1xuICogICBmb3JtLnBhdGNoVmFsdWVzKHNhdmVkKTtcbiAqIH1cbiAqXG4gKiAvLyBBdXRvLXNhdmUgYWt0aWYgZXRcbiAqIHBlcnNpc3RlbmNlLmVuYWJsZUF1dG9TYXZlKGZvcm0udmFsdWVzKTtcbiAqXG4gKiAvLyBUZW1pemxlXG4gKiBwZXJzaXN0ZW5jZS5jbGVhcigpO1xuICogYGBgXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIEhhc3NhcyBhbGFubGFyxLEgaGFyacOnIHR1dG1hXG4gKiBjb25zdCBwZXJzaXN0ZW5jZSA9IG5ldyBGb3JtUGVyc2lzdGVuY2Uoe1xuICogICBrZXk6ICdsb2dpbi1mb3JtJyxcbiAqICAgZXhjbHVkZTogWydwYXNzd29yZCcsICdjb25maXJtUGFzc3dvcmQnXSxcbiAqICAgZXhwaXJ5OiAzMCAqIDYwICogMTAwMCAvLyAzMCBkYWtpa2FcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBGb3JtUGVyc2lzdGVuY2U8VCBleHRlbmRzIEZvcm1EYXRhVHlwZSA9IEZvcm1EYXRhVHlwZT4ge1xuICAgIHByaXZhdGUgcmVhZG9ubHkgb3B0aW9uczogUmVxdWlyZWQ8Rm9ybVBlcnNpc3RlbmNlT3B0aW9ucz47XG4gICAgcHJpdmF0ZSByZWFkb25seSBzdG9yYWdlOiBTdG9yYWdlO1xuICAgIHByaXZhdGUgZGVib3VuY2VUaW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0VGltZW91dD4gfCBudWxsID0gbnVsbDtcbiAgICBwcml2YXRlIGVmZmVjdENsZWFudXA6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFppZ25hbCBrw7x0w7xwaGFuZSB2ZXJzaXlvbnUuXG4gICAgICogRU46IFppZ25hbCBsaWJyYXJ5IHZlcnNpb24uXG4gICAgICovXG4gICAgcHJpdmF0ZSByZWFkb25seSBWRVJTSU9OID0gJzAuMS4wJztcblxuICAgIGNvbnN0cnVjdG9yKG9wdGlvbnM6IEZvcm1QZXJzaXN0ZW5jZU9wdGlvbnMpIHtcbiAgICAgICAgLy8gVFI6IFZhcnNhecSxbGFuIGRlxJ9lcmxlcmxlIGJpcmxlxZ90aXJcbiAgICAgICAgLy8gRU46IE1lcmdlIHdpdGggZGVmYXVsdHNcbiAgICAgICAgdGhpcy5vcHRpb25zID0ge1xuICAgICAgICAgICAga2V5OiBvcHRpb25zLmtleSxcbiAgICAgICAgICAgIHN0b3JhZ2U6IG9wdGlvbnMuc3RvcmFnZSA/PyAnbG9jYWwnLFxuICAgICAgICAgICAgZGVib3VuY2U6IG9wdGlvbnMuZGVib3VuY2UgPz8gMzAwLFxuICAgICAgICAgICAgZXhwaXJ5OiBvcHRpb25zLmV4cGlyeSA/PyBudWxsLFxuICAgICAgICAgICAgaW5jbHVkZTogb3B0aW9ucy5pbmNsdWRlID8/IG51bGwsXG4gICAgICAgICAgICBleGNsdWRlOiBvcHRpb25zLmV4Y2x1ZGUgPz8gW10sXG4gICAgICAgICAgICBwcmVmaXg6IG9wdGlvbnMucHJlZml4ID8/ICd6aWduYWxfJyxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBUUjogU3RvcmFnZSBzZcOnaW1pXG4gICAgICAgIC8vIEVOOiBTdG9yYWdlIHNlbGVjdGlvblxuICAgICAgICB0aGlzLnN0b3JhZ2UgPSB0aGlzLm9wdGlvbnMuc3RvcmFnZSA9PT0gJ3Nlc3Npb24nXG4gICAgICAgICAgICA/IHNlc3Npb25TdG9yYWdlXG4gICAgICAgICAgICA6IGxvY2FsU3RvcmFnZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU3RvcmFnZSBhbmFodGFyxLFuxLEgcHJlZml4IGlsZSBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogUmV0dXJucyBzdG9yYWdlIGtleSB3aXRoIHByZWZpeC5cbiAgICAgKi9cbiAgICBwcml2YXRlIGdldCBzdG9yYWdlS2V5KCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiBgJHt0aGlzLm9wdGlvbnMucHJlZml4fSR7dGhpcy5vcHRpb25zLmtleX1gO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBWZXJpeWkgZmlsdHJlbGV5ZXJlayBzYWRlY2UgaXppbiB2ZXJpbGVuIGFsYW5sYXLEsSBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogRmlsdGVycyBkYXRhIHRvIHJldHVybiBvbmx5IGFsbG93ZWQgZmllbGRzLlxuICAgICAqL1xuICAgIHByaXZhdGUgZmlsdGVyRGF0YShkYXRhOiBUKTogUGFydGlhbDxUPiB7XG4gICAgICAgIGNvbnN0IHJlc3VsdDogUGFydGlhbDxUPiA9IHt9O1xuXG4gICAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKGRhdGEpIGFzIChrZXlvZiBUKVtdKSB7XG4gICAgICAgICAgICAvLyBUUjogRXhjbHVkZSBsaXN0ZXNpbmRlIG1pIGtvbnRyb2wgZXRcbiAgICAgICAgICAgIC8vIEVOOiBDaGVjayBpZiBpbiBleGNsdWRlIGxpc3RcbiAgICAgICAgICAgIGlmICh0aGlzLm9wdGlvbnMuZXhjbHVkZS5pbmNsdWRlcyhrZXkgYXMgc3RyaW5nKSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBUUjogSW5jbHVkZSBsaXN0ZXNpIHZhcnNhLCBzYWRlY2UgbyBhbGFubGFyxLEgYWxcbiAgICAgICAgICAgIC8vIEVOOiBJZiBpbmNsdWRlIGxpc3QgZXhpc3RzLCBvbmx5IHRha2UgdGhvc2UgZmllbGRzXG4gICAgICAgICAgICBpZiAodGhpcy5vcHRpb25zLmluY2x1ZGUgJiYgIXRoaXMub3B0aW9ucy5pbmNsdWRlLmluY2x1ZGVzKGtleSBhcyBzdHJpbmcpKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHJlc3VsdFtrZXldID0gZGF0YVtrZXldO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRm9ybSB2ZXJpc2luaSBzdG9yYWdlJ2Ega2F5ZGVkZXIuXG4gICAgICogRU46IFNhdmVzIGZvcm0gZGF0YSB0byBzdG9yYWdlLlxuICAgICAqXG4gICAgICogQHBhcmFtIGRhdGEgLSBUUjogS2F5ZGVkaWxlY2VrIGZvcm0gdmVyaXNpIC8gRU46IEZvcm0gZGF0YSB0byBzYXZlXG4gICAgICovXG4gICAgc2F2ZShkYXRhOiBUKTogdm9pZCB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgICBjb25zdCBmaWx0ZXJlZERhdGEgPSB0aGlzLmZpbHRlckRhdGEoZGF0YSk7XG5cbiAgICAgICAgICAgIGNvbnN0IHBlcnNpc3RlZERhdGE6IFBlcnNpc3RlZERhdGE8UGFydGlhbDxUPj4gPSB7XG4gICAgICAgICAgICAgICAgZGF0YTogZmlsdGVyZWREYXRhLFxuICAgICAgICAgICAgICAgIHRpbWVzdGFtcDogRGF0ZS5ub3coKSxcbiAgICAgICAgICAgICAgICB2ZXJzaW9uOiB0aGlzLlZFUlNJT04sXG4gICAgICAgICAgICB9O1xuXG4gICAgICAgICAgICB0aGlzLnN0b3JhZ2Uuc2V0SXRlbSh0aGlzLnN0b3JhZ2VLZXksIEpTT04uc3RyaW5naWZ5KHBlcnNpc3RlZERhdGEpKTtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgIC8vIFRSOiBTdG9yYWdlIGRvbHUgdmV5YSBlcmnFn2ltIGhhdGFzxLFcbiAgICAgICAgICAgIC8vIEVOOiBTdG9yYWdlIGZ1bGwgb3IgYWNjZXNzIGVycm9yXG4gICAgICAgICAgICBjb25zb2xlLndhcm4oYFtaaWduYWxdIEZvcm1QZXJzaXN0ZW5jZSBzYXZlIGZhaWxlZDpgLCBlcnJvcik7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRm9ybSB2ZXJpc2luaSBzdG9yYWdlJ2RhbiB5w7xrbGVyLlxuICAgICAqIEVOOiBMb2FkcyBmb3JtIGRhdGEgZnJvbSBzdG9yYWdlLlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IEtheWRlZGlsbWnFnyB2ZXJpIHZleWEgbnVsbCAvIEVOOiBTYXZlZCBkYXRhIG9yIG51bGxcbiAgICAgKi9cbiAgICBsb2FkKCk6IFBhcnRpYWw8VD4gfCBudWxsIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IHJhdyA9IHRoaXMuc3RvcmFnZS5nZXRJdGVtKHRoaXMuc3RvcmFnZUtleSk7XG4gICAgICAgICAgICBpZiAoIXJhdykgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgICAgIGNvbnN0IHBlcnNpc3RlZDogUGVyc2lzdGVkRGF0YTxQYXJ0aWFsPFQ+PiA9IEpTT04ucGFyc2UocmF3KTtcblxuICAgICAgICAgICAgLy8gVFI6IEV4cGlyeSBrb250cm9sw7xcbiAgICAgICAgICAgIC8vIEVOOiBFeHBpcnkgY2hlY2tcbiAgICAgICAgICAgIGlmICh0aGlzLm9wdGlvbnMuZXhwaXJ5ICE9PSBudWxsKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYWdlID0gRGF0ZS5ub3coKSAtIHBlcnNpc3RlZC50aW1lc3RhbXA7XG4gICAgICAgICAgICAgICAgaWYgKGFnZSA+IHRoaXMub3B0aW9ucy5leHBpcnkpIHtcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5jbGVhcigpO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHJldHVybiBwZXJzaXN0ZWQuZGF0YTtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgIC8vIFRSOiBQYXJzZSBoYXRhc8SxIHZleWEgYm96dWsgdmVyaVxuICAgICAgICAgICAgLy8gRU46IFBhcnNlIGVycm9yIG9yIGNvcnJ1cHRlZCBkYXRhXG4gICAgICAgICAgICBjb25zb2xlLndhcm4oYFtaaWduYWxdIEZvcm1QZXJzaXN0ZW5jZSBsb2FkIGZhaWxlZDpgLCBlcnJvcik7XG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBTdG9yYWdlJ2Rha2kgdmVyaXlpIHRlbWl6bGVyLlxuICAgICAqIEVOOiBDbGVhcnMgZGF0YSBmcm9tIHN0b3JhZ2UuXG4gICAgICovXG4gICAgY2xlYXIoKTogdm9pZCB7XG4gICAgICAgIHRoaXMuc3RvcmFnZS5yZW1vdmVJdGVtKHRoaXMuc3RvcmFnZUtleSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFZlcmluaW4gdmFyIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgaWYgZGF0YSBleGlzdHMuXG4gICAgICovXG4gICAgZXhpc3RzKCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gdGhpcy5zdG9yYWdlLmdldEl0ZW0odGhpcy5zdG9yYWdlS2V5KSAhPT0gbnVsbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogVmVyaW5pbiB5YcWfxLFuxLEgKG1zKSBkw7ZuZMO8csO8ci5cbiAgICAgKiBFTjogUmV0dXJucyBkYXRhIGFnZSAobXMpLlxuICAgICAqL1xuICAgIGdldEFnZSgpOiBudW1iZXIgfCBudWxsIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IHJhdyA9IHRoaXMuc3RvcmFnZS5nZXRJdGVtKHRoaXMuc3RvcmFnZUtleSk7XG4gICAgICAgICAgICBpZiAoIXJhdykgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgICAgIGNvbnN0IHBlcnNpc3RlZDogUGVyc2lzdGVkRGF0YTx1bmtub3duPiA9IEpTT04ucGFyc2UocmF3KTtcbiAgICAgICAgICAgIHJldHVybiBEYXRlLm5vdygpIC0gcGVyc2lzdGVkLnRpbWVzdGFtcDtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEZWJvdW5jZSBpbGUga2F5ZGV0bWUgacWfbGVtaS5cbiAgICAgKiBFTjogU2F2ZSBvcGVyYXRpb24gd2l0aCBkZWJvdW5jZS5cbiAgICAgKi9cbiAgICBwcml2YXRlIGRlYm91bmNlZFNhdmUoZGF0YTogVCk6IHZvaWQge1xuICAgICAgICBpZiAodGhpcy5kZWJvdW5jZVRpbWVyKSB7XG4gICAgICAgICAgICBjbGVhclRpbWVvdXQodGhpcy5kZWJvdW5jZVRpbWVyKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLm9wdGlvbnMuZGVib3VuY2UgPT09IDApIHtcbiAgICAgICAgICAgIHRoaXMuc2F2ZShkYXRhKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuZGVib3VuY2VUaW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zYXZlKGRhdGEpO1xuICAgICAgICAgICAgdGhpcy5kZWJvdW5jZVRpbWVyID0gbnVsbDtcbiAgICAgICAgfSwgdGhpcy5vcHRpb25zLmRlYm91bmNlKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2lnbmFsIGRlxJ9pxZ9pa2xpa2xlcmluaSBpemxleWVyZWsgb3RvbWF0aWsga2F5ZGV0bWV5aSBha3RpZiBlZGVyLlxuICAgICAqIEVOOiBFbmFibGVzIGF1dG8tc2F2ZSBieSB3YXRjaGluZyBTaWduYWwgY2hhbmdlcy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZXNTaWduYWwgLSBUUjogRm9ybSB2YWx1ZXMgc2lnbmFsJ2kgLyBFTjogRm9ybSB2YWx1ZXMgc2lnbmFsXG4gICAgICogQHBhcmFtIGRlc3Ryb3lSZWYgLSBUUjogQW5ndWxhciBEZXN0cm95UmVmIChvdG9tYXRpayBjbGVhbnVwIGnDp2luKSAvIEVOOiBBbmd1bGFyIERlc3Ryb3lSZWYgKGZvciBhdXRvIGNsZWFudXApXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiAvLyBDb21wb25lbnQgacOnaW5kZVxuICAgICAqIHByaXZhdGUgZGVzdHJveVJlZiA9IGluamVjdChEZXN0cm95UmVmKTtcbiAgICAgKlxuICAgICAqIG5nT25Jbml0KCkge1xuICAgICAqICAgdGhpcy5wZXJzaXN0ZW5jZS5lbmFibGVBdXRvU2F2ZSh0aGlzLmZvcm0udmFsdWVzLCB0aGlzLmRlc3Ryb3lSZWYpO1xuICAgICAqIH1cbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBlbmFibGVBdXRvU2F2ZSh2YWx1ZXNTaWduYWw6IFNpZ25hbDxUPiwgZGVzdHJveVJlZj86IERlc3Ryb3lSZWYpOiB2b2lkIHtcbiAgICAgICAgLy8gVFI6IMOWbmNla2kgZWZmZWN0J2kgdGVtaXpsZVxuICAgICAgICAvLyBFTjogQ2xlYW4gdXAgcHJldmlvdXMgZWZmZWN0XG4gICAgICAgIHRoaXMuZGlzYWJsZUF1dG9TYXZlKCk7XG5cbiAgICAgICAgLy8gVFI6IEVmZmVjdCBpbGUgc2lnbmFsIGRlxJ9pxZ9pa2xpa2xlcmluaSBpemxlXG4gICAgICAgIC8vIEVOOiBXYXRjaCBzaWduYWwgY2hhbmdlcyB3aXRoIGVmZmVjdFxuICAgICAgICAvLyBOb3Q6IEFuZ3VsYXIgaW5qZWN0aW9uIGNvbnRleHQgZMSxxZ/EsW5kYSDDp2FsxLHFn2FiaWxtZXNpIGnDp2luXG4gICAgICAgIC8vIGVmZmVjdCdpIHRyeS1jYXRjaCBpw6dpbmRlIGt1bGxhbsSxeW9ydXpcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IGVmZmVjdFJlZiA9IGVmZmVjdCgoKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgY3VycmVudFZhbHVlcyA9IHZhbHVlc1NpZ25hbCgpO1xuICAgICAgICAgICAgICAgIHRoaXMuZGVib3VuY2VkU2F2ZShjdXJyZW50VmFsdWVzKTtcbiAgICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgICB0aGlzLmVmZmVjdENsZWFudXAgPSAoKSA9PiBlZmZlY3RSZWYuZGVzdHJveSgpO1xuXG4gICAgICAgICAgICAvLyBUUjogRGVzdHJveVJlZiB2YXJzYSwgY29tcG9uZW50IGRlc3Ryb3knZGEgY2xlYW51cFxuICAgICAgICAgICAgLy8gRU46IElmIERlc3Ryb3lSZWYgZXhpc3RzLCBjbGVhbnVwIG9uIGNvbXBvbmVudCBkZXN0cm95XG4gICAgICAgICAgICBpZiAoZGVzdHJveVJlZikge1xuICAgICAgICAgICAgICAgIGRlc3Ryb3lSZWYub25EZXN0cm95KCgpID0+IHRoaXMuZGlzYWJsZUF1dG9TYXZlKCkpO1xuICAgICAgICAgICAgfVxuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgIC8vIFRSOiBJbmplY3Rpb24gY29udGV4dCBkxLHFn8SxbmRhIMOnYWzEscWfxLF5b3J1eiwgbWFudWFsIHNhdmUga3VsbGFuxLFsbWFsxLFcbiAgICAgICAgICAgIC8vIEVOOiBSdW5uaW5nIG91dHNpZGUgaW5qZWN0aW9uIGNvbnRleHQsIG1hbnVhbCBzYXZlIHNob3VsZCBiZSB1c2VkXG4gICAgICAgICAgICBjb25zb2xlLndhcm4oJ1taaWduYWxdIGVuYWJsZUF1dG9TYXZlIHJlcXVpcmVzIEFuZ3VsYXIgaW5qZWN0aW9uIGNvbnRleHQuIFVzZSBtYW51YWwgc2F2ZSgpIGluc3RlYWQuJyk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogT3RvbWF0aWsga2F5ZGV0bWV5aSBkZXZyZSBkxLHFn8SxIGLEsXJha8Sxci5cbiAgICAgKiBFTjogRGlzYWJsZXMgYXV0by1zYXZlLlxuICAgICAqL1xuICAgIGRpc2FibGVBdXRvU2F2ZSgpOiB2b2lkIHtcbiAgICAgICAgaWYgKHRoaXMuZGVib3VuY2VUaW1lcikge1xuICAgICAgICAgICAgY2xlYXJUaW1lb3V0KHRoaXMuZGVib3VuY2VUaW1lcik7XG4gICAgICAgICAgICB0aGlzLmRlYm91bmNlVGltZXIgPSBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuZWZmZWN0Q2xlYW51cCkge1xuICAgICAgICAgICAgdGhpcy5lZmZlY3RDbGVhbnVwKCk7XG4gICAgICAgICAgICB0aGlzLmVmZmVjdENsZWFudXAgPSBudWxsO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEtheW5ha2xhcsSxIHRlbWl6bGVyIChjbGVhbnVwKS5cbiAgICAgKiBFTjogQ2xlYW5zIHVwIHJlc291cmNlcy5cbiAgICAgKi9cbiAgICBkZXN0cm95KCk6IHZvaWQge1xuICAgICAgICB0aGlzLmRpc2FibGVBdXRvU2F2ZSgpO1xuICAgIH1cbn1cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBIZWxwZXIgRnVuY3Rpb25zXG4vLyBFTjogSGVscGVyIEZ1bmN0aW9uc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogSMSxemzEsSBGb3JtUGVyc2lzdGVuY2Ugb2x1xZ90dXJtYWsgacOnaW4gZmFjdG9yeSBmb25rc2l5b251LlxuICogRU46IEZhY3RvcnkgZnVuY3Rpb24gZm9yIHF1aWNrIEZvcm1QZXJzaXN0ZW5jZSBjcmVhdGlvbi5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogY29uc3QgcGVyc2lzdGVuY2UgPSBjcmVhdGVGb3JtUGVyc2lzdGVuY2UoJ2NoZWNrb3V0LWZvcm0nLCB7XG4gKiAgIGV4cGlyeTogNjAgKiA2MCAqIDEwMDAsIC8vIDEgc2FhdFxuICogICBleGNsdWRlOiBbJ2NhcmROdW1iZXInLCAnY3Z2J11cbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGb3JtUGVyc2lzdGVuY2U8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXG4gICAga2V5OiBzdHJpbmcsXG4gICAgb3B0aW9ucz86IE9taXQ8Rm9ybVBlcnNpc3RlbmNlT3B0aW9ucywgJ2tleSc+XG4pOiBGb3JtUGVyc2lzdGVuY2U8VD4ge1xuICAgIHJldHVybiBuZXcgRm9ybVBlcnNpc3RlbmNlPFQ+KHsga2V5LCAuLi5vcHRpb25zIH0pO1xufVxuXG4vKipcbiAqIFRSOiBUw7xtIFppZ25hbCBwZXJzaXN0ZW5jZSB2ZXJpbGVyaW5pIHRlbWl6bGVyLlxuICogRU46IENsZWFycyBhbGwgWmlnbmFsIHBlcnNpc3RlbmNlIGRhdGEuXG4gKlxuICogQHBhcmFtIHN0b3JhZ2UgLSBUUjogVGVtaXpsZW5lY2VrIHN0b3JhZ2UgdGlwaSAvIEVOOiBTdG9yYWdlIHR5cGUgdG8gY2xlYXJcbiAqIEBwYXJhbSBwcmVmaXggLSBUUjogUHJlZml4ICh2YXJzYXnEsWxhbjogJ3ppZ25hbF8nKSAvIEVOOiBQcmVmaXggKGRlZmF1bHQ6ICd6aWduYWxfJylcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyQWxsWmlnbmFsUGVyc2lzdGVuY2UoXG4gICAgc3RvcmFnZTogU3RvcmFnZVR5cGUgPSAnbG9jYWwnLFxuICAgIHByZWZpeDogc3RyaW5nID0gJ3ppZ25hbF8nXG4pOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yYWdlT2JqID0gc3RvcmFnZSA9PT0gJ3Nlc3Npb24nID8gc2Vzc2lvblN0b3JhZ2UgOiBsb2NhbFN0b3JhZ2U7XG4gICAgY29uc3Qga2V5c1RvUmVtb3ZlOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdG9yYWdlT2JqLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHN0b3JhZ2VPYmoua2V5KGkpO1xuICAgICAgICBpZiAoa2V5Py5zdGFydHNXaXRoKHByZWZpeCkpIHtcbiAgICAgICAgICAgIGtleXNUb1JlbW92ZS5wdXNoKGtleSk7XG4gICAgICAgIH1cbiAgICB9XG5cbiAgICBrZXlzVG9SZW1vdmUuZm9yRWFjaChrZXkgPT4gc3RvcmFnZU9iai5yZW1vdmVJdGVtKGtleSkpO1xufSJdfQ==