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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZm9ybS1wZXJzaXN0ZW5jZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mb3JtLXBlcnNpc3RlbmNlLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQXNCLE1BQU0sZUFBZSxDQUFDO0FBd0czRCxnRkFBZ0Y7QUFDaEYsNEJBQTRCO0FBQzVCLDRCQUE0QjtBQUM1QixnRkFBZ0Y7QUFFaEY7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXNERztBQUNILE1BQU0sT0FBTyxlQUFlO0lBQ1AsT0FBTyxDQUFtQztJQUMxQyxPQUFPLENBQVU7SUFDMUIsYUFBYSxHQUF5QyxJQUFJLENBQUM7SUFDM0QsYUFBYSxHQUF3QixJQUFJLENBQUM7SUFFbEQ7OztPQUdHO0lBQ2MsT0FBTyxHQUFHLE9BQU8sQ0FBQztJQUVuQyxZQUFZLE9BQStCO1FBQ3ZDLHNDQUFzQztRQUN0QywwQkFBMEI7UUFDMUIsSUFBSSxDQUFDLE9BQU8sR0FBRztZQUNYLEdBQUcsRUFBRSxPQUFPLENBQUMsR0FBRztZQUNoQixPQUFPLEVBQUUsT0FBTyxDQUFDLE9BQU8sSUFBSSxPQUFPO1lBQ25DLFFBQVEsRUFBRSxPQUFPLENBQUMsUUFBUSxJQUFJLEdBQUc7WUFDakMsTUFBTSxFQUFFLE9BQU8sQ0FBQyxNQUFNLElBQUksSUFBSTtZQUM5QixPQUFPLEVBQUUsT0FBTyxDQUFDLE9BQU8sSUFBSSxJQUFJO1lBQ2hDLE9BQU8sRUFBRSxPQUFPLENBQUMsT0FBTyxJQUFJLEVBQUU7WUFDOUIsTUFBTSxFQUFFLE9BQU8sQ0FBQyxNQUFNLElBQUksU0FBUztTQUN0QyxDQUFDO1FBRUYscUJBQXFCO1FBQ3JCLHdCQUF3QjtRQUN4QixJQUFJLENBQUMsT0FBTyxHQUFHLElBQUksQ0FBQyxPQUFPLENBQUMsT0FBTyxLQUFLLFNBQVM7WUFDN0MsQ0FBQyxDQUFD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ZXN0cm95UmVmIH0gZnJvbSAnQGFuZ3VsYXIvY29yZSc7XHJcbmltcG9ydCB7Rm9ybURhdGFUeXBlfSBmcm9tIFwiLi9mb3JtLXN0YXRlXCI7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogRm9ybSBzdGF0ZSdpbmkgbG9jYWxTdG9yYWdlIHZleWEgc2Vzc2lvblN0b3JhZ2UnZGEgc2FrbGFtYWsgacOnaW4gc2VydmlzLlxyXG4gKiBTaWduYWwtYmFzZWQgYXV0by1zYXZlIHZlIHJlc3RvcmUgZGVzdGXEn2kgc2HEn2xhci5cclxuICpcclxuICogRU46IFNlcnZpY2UgZm9yIHBlcnNpc3RpbmcgZm9ybSBzdGF0ZSB0byBsb2NhbFN0b3JhZ2Ugb3Igc2Vzc2lvblN0b3JhZ2UuXHJcbiAqIFByb3ZpZGVzIFNpZ25hbC1iYXNlZCBhdXRvLXNhdmUgYW5kIHJlc3RvcmUgc3VwcG9ydC5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IFR5cGVzICYgSW50ZXJmYWNlc1xyXG4vLyBFTjogVHlwZXMgJiBJbnRlcmZhY2VzXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IFN0b3JhZ2UgdGlwaSBzZcOnaW1pLlxyXG4gKiBFTjogU3RvcmFnZSB0eXBlIHNlbGVjdGlvbi5cclxuICovXHJcbmV4cG9ydCB0eXBlIFN0b3JhZ2VUeXBlID0gJ2xvY2FsJyB8ICdzZXNzaW9uJztcclxuXHJcbi8qKlxyXG4gKiBUUjogRm9ybVBlcnNpc3RlbmNlIGtvbmZpZ8O8cmFzeW9uIHNlw6dlbmVrbGVyaS5cclxuICogRU46IEZvcm1QZXJzaXN0ZW5jZSBjb25maWd1cmF0aW9uIG9wdGlvbnMuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEZvcm1QZXJzaXN0ZW5jZU9wdGlvbnMge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU3RvcmFnZSBhbmFodGFyxLEuIEZvcm0gdmVyaXNpIGJ1IGlzaW1sZSBzYWtsYW7EsXIuXHJcbiAgICAgKiBFTjogU3RvcmFnZSBrZXkuIEZvcm0gZGF0YSBpcyBzdG9yZWQgd2l0aCB0aGlzIG5hbWUuXHJcbiAgICAgKi9cclxuICAgIGtleTogc3RyaW5nO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFN0b3JhZ2UgdGlwaS4gVmFyc2F5xLFsYW46ICdsb2NhbCcuXHJcbiAgICAgKiBFTjogU3RvcmFnZSB0eXBlLiBEZWZhdWx0OiAnbG9jYWwnLlxyXG4gICAgICogQGRlZmF1bHQgJ2xvY2FsJ1xyXG4gICAgICovXHJcbiAgICBzdG9yYWdlPzogU3RvcmFnZVR5cGU7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQXV0by1zYXZlIGnDp2luIGRlYm91bmNlIHPDvHJlc2kgKG1zKS4gMCBpc2UgZGVib3VuY2Uga2FwYWzEsS5cclxuICAgICAqIEVOOiBEZWJvdW5jZSB0aW1lIGZvciBhdXRvLXNhdmUgKG1zKS4gMCBkaXNhYmxlcyBkZWJvdW5jZS5cclxuICAgICAqIEBkZWZhdWx0IDMwMFxyXG4gICAgICovXHJcbiAgICBkZWJvdW5jZT86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWZXJpbmluIGdlw6dlcmxpbGlrIHPDvHJlc2kgKG1zKS4gbnVsbCBpc2Ugc8O8cmVzaXouXHJcbiAgICAgKiBFTjogRGF0YSBleHBpcnkgdGltZSAobXMpLiBudWxsIG1lYW5zIG5vIGV4cGlyeS5cclxuICAgICAqIEBkZWZhdWx0IG51bGxcclxuICAgICAqL1xyXG4gICAgZXhwaXJ5PzogbnVtYmVyIHwgbnVsbDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYWRlY2UgYmVsaXJsaSBhbGFubGFyxLEgc2FrbGEuIG51bGwgaXNlIHTDvG0gYWxhbmxhci5cclxuICAgICAqIEVOOiBPbmx5IHBlcnNpc3Qgc3BlY2lmaWMgZmllbGRzLiBudWxsIG1lYW5zIGFsbCBmaWVsZHMuXHJcbiAgICAgKiBAZGVmYXVsdCBudWxsXHJcbiAgICAgKi9cclxuICAgIGluY2x1ZGU/OiBzdHJpbmdbXSB8IG51bGw7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBhbGFubGFyxLEgaGFyacOnIHR1dCAoxZ9pZnJlbGVyIGdpYmkpLlxyXG4gICAgICogRU46IEV4Y2x1ZGUgc3BlY2lmaWMgZmllbGRzIChsaWtlIHBhc3N3b3JkcykuXHJcbiAgICAgKiBAZGVmYXVsdCBbXVxyXG4gICAgICovXHJcbiAgICBleGNsdWRlPzogc3RyaW5nW107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU3RvcmFnZSBwcmVmaXgnaSAobmFtZXNwYWNlIGnDp2luKS5cclxuICAgICAqIEVOOiBTdG9yYWdlIHByZWZpeCAoZm9yIG5hbWVzcGFjaW5nKS5cclxuICAgICAqIEBkZWZhdWx0ICd6aWduYWxfJ1xyXG4gICAgICovXHJcbiAgICBwcmVmaXg/OiBzdHJpbmc7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogU3RvcmFnZSdkYSBzYWtsYW5hbiB2ZXJpIHlhcMSxc8SxLlxyXG4gKiBFTjogRGF0YSBzdHJ1Y3R1cmUgc3RvcmVkIGluIHN0b3JhZ2UuXHJcbiAqL1xyXG5pbnRlcmZhY2UgUGVyc2lzdGVkRGF0YTxUPiB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBGb3JtIHZlcmlzaS5cclxuICAgICAqIEVOOiBGb3JtIGRhdGEuXHJcbiAgICAgKi9cclxuICAgIGRhdGE6IFQ7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogS2F5xLF0IHphbWFuxLEgKHRpbWVzdGFtcCkuXHJcbiAgICAgKiBFTjogU2F2ZSB0aW1lc3RhbXAuXHJcbiAgICAgKi9cclxuICAgIHRpbWVzdGFtcDogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFppZ25hbCB2ZXJzaXlvbnUgKHV5dW1sdWx1ayBpw6dpbikuXHJcbiAgICAgKiBFTjogWmlnbmFsIHZlcnNpb24gKGZvciBjb21wYXRpYmlsaXR5KS5cclxuICAgICAqL1xyXG4gICAgdmVyc2lvbjogc3RyaW5nO1xyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogRm9ybVBlcnNpc3RlbmNlIENsYXNzXHJcbi8vIEVOOiBGb3JtUGVyc2lzdGVuY2UgQ2xhc3NcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8qKlxyXG4gKiBUUjogRm9ybSBzdGF0ZSdpbmkgYnJvd3NlciBzdG9yYWdlJ2RhIHNha2xhbWFrIGnDp2luIHlhcmTEsW1jxLEgc8SxbsSxZi5cclxuICpcclxuICogw5Z6ZWxsaWtsZXI6XHJcbiAqIC0gbG9jYWxTdG9yYWdlIHZleWEgc2Vzc2lvblN0b3JhZ2UgZGVzdGXEn2lcclxuICogLSBBdXRvLXNhdmUgKFNpZ25hbCBlZmZlY3QgaWxlKVxyXG4gKiAtIERlYm91bmNlIGRlc3RlxJ9pXHJcbiAqIC0gRXhwaXJ5IChUVEwpIGRlc3RlxJ9pXHJcbiAqIC0gRmllbGQgZmlsdGVyaW5nIChpbmNsdWRlL2V4Y2x1ZGUpXHJcbiAqIC0gTmFtZXNwYWNlIHByZWZpeFxyXG4gKlxyXG4gKiBFTjogSGVscGVyIGNsYXNzIGZvciBwZXJzaXN0aW5nIGZvcm0gc3RhdGUgdG8gYnJvd3NlciBzdG9yYWdlLlxyXG4gKlxyXG4gKiBGZWF0dXJlczpcclxuICogLSBsb2NhbFN0b3JhZ2Ugb3Igc2Vzc2lvblN0b3JhZ2Ugc3VwcG9ydFxyXG4gKiAtIEF1dG8tc2F2ZSAod2l0aCBTaWduYWwgZWZmZWN0KVxyXG4gKiAtIERlYm91bmNlIHN1cHBvcnRcclxuICogLSBFeHBpcnkgKFRUTCkgc3VwcG9ydFxyXG4gKiAtIEZpZWxkIGZpbHRlcmluZyAoaW5jbHVkZS9leGNsdWRlKVxyXG4gKiAtIE5hbWVzcGFjZSBwcmVmaXhcclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiAvLyBCYXNpdCBrdWxsYW7EsW1cclxuICogY29uc3QgcGVyc2lzdGVuY2UgPSBuZXcgRm9ybVBlcnNpc3RlbmNlKHtcclxuICogICBrZXk6ICd1c2VyLWZvcm0nLFxyXG4gKiAgIGRlYm91bmNlOiA1MDBcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIEZvcm0gc3RhdGUnaW5pIGtheWRldCAobWFudWVsKVxyXG4gKiBwZXJzaXN0ZW5jZS5zYXZlKGZvcm0udmFsdWVzKCkpO1xyXG4gKlxyXG4gKiAvLyBGb3JtIHN0YXRlJ2luaSB5w7xrbGVcclxuICogY29uc3Qgc2F2ZWQgPSBwZXJzaXN0ZW5jZS5sb2FkPFVzZXJGb3JtPigpO1xyXG4gKiBpZiAoc2F2ZWQpIHtcclxuICogICBmb3JtLnBhdGNoVmFsdWVzKHNhdmVkKTtcclxuICogfVxyXG4gKlxyXG4gKiAvLyBBdXRvLXNhdmUgYWt0aWYgZXRcclxuICogcGVyc2lzdGVuY2UuZW5hYmxlQXV0b1NhdmUoZm9ybS52YWx1ZXMpO1xyXG4gKlxyXG4gKiAvLyBUZW1pemxlXHJcbiAqIHBlcnNpc3RlbmNlLmNsZWFyKCk7XHJcbiAqIGBgYFxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIEhhc3NhcyBhbGFubGFyxLEgaGFyacOnIHR1dG1hXHJcbiAqIGNvbnN0IHBlcnNpc3RlbmNlID0gbmV3IEZvcm1QZXJzaXN0ZW5jZSh7XHJcbiAqICAga2V5OiAnbG9naW4tZm9ybScsXHJcbiAqICAgZXhjbHVkZTogWydwYXNzd29yZCcsICdjb25maXJtUGFzc3dvcmQnXSxcclxuICogICBleHBpcnk6IDMwICogNjAgKiAxMDAwIC8vIDMwIGRha2lrYVxyXG4gKiB9KTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgRm9ybVBlcnNpc3RlbmNlPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGUgPSBGb3JtRGF0YVR5cGU+IHtcclxuICAgIHByaXZhdGUgcmVhZG9ubHkgb3B0aW9uczogUmVxdWlyZWQ8Rm9ybVBlcnNpc3RlbmNlT3B0aW9ucz47XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IHN0b3JhZ2U6IFN0b3JhZ2U7XHJcbiAgICBwcml2YXRlIGRlYm91bmNlVGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldFRpbWVvdXQ+IHwgbnVsbCA9IG51bGw7XHJcbiAgICBwcml2YXRlIGVmZmVjdENsZWFudXA6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFppZ25hbCBrw7x0w7xwaGFuZSB2ZXJzaXlvbnUuXHJcbiAgICAgKiBFTjogWmlnbmFsIGxpYnJhcnkgdmVyc2lvbi5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSByZWFkb25seSBWRVJTSU9OID0gJzAuMS4wJztcclxuXHJcbiAgICBjb25zdHJ1Y3RvcihvcHRpb25zOiBGb3JtUGVyc2lzdGVuY2VPcHRpb25zKSB7XHJcbiAgICAgICAgLy8gVFI6IFZhcnNhecSxbGFuIGRlxJ9lcmxlcmxlIGJpcmxlxZ90aXJcclxuICAgICAgICAvLyBFTjogTWVyZ2Ugd2l0aCBkZWZhdWx0c1xyXG4gICAgICAgIHRoaXMub3B0aW9ucyA9IHtcclxuICAgICAgICAgICAga2V5OiBvcHRpb25zLmtleSxcclxuICAgICAgICAgICAgc3RvcmFnZTogb3B0aW9ucy5zdG9yYWdlID8/ICdsb2NhbCcsXHJcbiAgICAgICAgICAgIGRlYm91bmNlOiBvcHRpb25zLmRlYm91bmNlID8/IDMwMCxcclxuICAgICAgICAgICAgZXhwaXJ5OiBvcHRpb25zLmV4cGlyeSA/PyBudWxsLFxyXG4gICAgICAgICAgICBpbmNsdWRlOiBvcHRpb25zLmluY2x1ZGUgPz8gbnVsbCxcclxuICAgICAgICAgICAgZXhjbHVkZTogb3B0aW9ucy5leGNsdWRlID8/IFtdLFxyXG4gICAgICAgICAgICBwcmVmaXg6IG9wdGlvbnMucHJlZml4ID8/ICd6aWduYWxfJyxcclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICAvLyBUUjogU3RvcmFnZSBzZcOnaW1pXHJcbiAgICAgICAgLy8gRU46IFN0b3JhZ2Ugc2VsZWN0aW9uXHJcbiAgICAgICAgdGhpcy5zdG9yYWdlID0gdGhpcy5vcHRpb25zLnN0b3JhZ2UgPT09ICdzZXNzaW9uJ1xyXG4gICAgICAgICAgICA/IHNlc3Npb25TdG9yYWdlXHJcbiAgICAgICAgICAgIDogbG9jYWxTdG9yYWdlO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFN0b3JhZ2UgYW5haHRhcsSxbsSxIHByZWZpeCBpbGUgZMO2bmTDvHLDvHIuXHJcbiAgICAgKiBFTjogUmV0dXJucyBzdG9yYWdlIGtleSB3aXRoIHByZWZpeC5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBnZXQgc3RvcmFnZUtleSgpOiBzdHJpbmcge1xyXG4gICAgICAgIHJldHVybiBgJHt0aGlzLm9wdGlvbnMucHJlZml4fSR7dGhpcy5vcHRpb25zLmtleX1gO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFZlcml5aSBmaWx0cmVsZXllcmVrIHNhZGVjZSBpemluIHZlcmlsZW4gYWxhbmxhcsSxIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IEZpbHRlcnMgZGF0YSB0byByZXR1cm4gb25seSBhbGxvd2VkIGZpZWxkcy5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBmaWx0ZXJEYXRhKGRhdGE6IFQpOiBQYXJ0aWFsPFQ+IHtcclxuICAgICAgICBjb25zdCByZXN1bHQ6IFBhcnRpYWw8VD4gPSB7fTtcclxuXHJcbiAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoZGF0YSkgYXMgKGtleW9mIFQpW10pIHtcclxuICAgICAgICAgICAgLy8gVFI6IEV4Y2x1ZGUgbGlzdGVzaW5kZSBtaSBrb250cm9sIGV0XHJcbiAgICAgICAgICAgIC8vIEVOOiBDaGVjayBpZiBpbiBleGNsdWRlIGxpc3RcclxuICAgICAgICAgICAgaWYgKHRoaXMub3B0aW9ucy5leGNsdWRlLmluY2x1ZGVzKGtleSBhcyBzdHJpbmcpKSB7XHJcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgLy8gVFI6IEluY2x1ZGUgbGlzdGVzaSB2YXJzYSwgc2FkZWNlIG8gYWxhbmxhcsSxIGFsXHJcbiAgICAgICAgICAgIC8vIEVOOiBJZiBpbmNsdWRlIGxpc3QgZXhpc3RzLCBvbmx5IHRha2UgdGhvc2UgZmllbGRzXHJcbiAgICAgICAgICAgIGlmICh0aGlzLm9wdGlvbnMuaW5jbHVkZSAmJiAhdGhpcy5vcHRpb25zLmluY2x1ZGUuaW5jbHVkZXMoa2V5IGFzIHN0cmluZykpIHtcclxuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICByZXN1bHRba2V5XSA9IGRhdGFba2V5XTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRm9ybSB2ZXJpc2luaSBzdG9yYWdlJ2Ega2F5ZGVkZXIuXHJcbiAgICAgKiBFTjogU2F2ZXMgZm9ybSBkYXRhIHRvIHN0b3JhZ2UuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGRhdGEgLSBUUjogS2F5ZGVkaWxlY2VrIGZvcm0gdmVyaXNpIC8gRU46IEZvcm0gZGF0YSB0byBzYXZlXHJcbiAgICAgKi9cclxuICAgIHNhdmUoZGF0YTogVCk6IHZvaWQge1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGZpbHRlcmVkRGF0YSA9IHRoaXMuZmlsdGVyRGF0YShkYXRhKTtcclxuXHJcbiAgICAgICAgICAgIGNvbnN0IHBlcnNpc3RlZERhdGE6IFBlcnNpc3RlZERhdGE8UGFydGlhbDxUPj4gPSB7XHJcbiAgICAgICAgICAgICAgICBkYXRhOiBmaWx0ZXJlZERhdGEsXHJcbiAgICAgICAgICAgICAgICB0aW1lc3RhbXA6IERhdGUubm93KCksXHJcbiAgICAgICAgICAgICAgICB2ZXJzaW9uOiB0aGlzLlZFUlNJT04sXHJcbiAgICAgICAgICAgIH07XHJcblxyXG4gICAgICAgICAgICB0aGlzLnN0b3JhZ2Uuc2V0SXRlbSh0aGlzLnN0b3JhZ2VLZXksIEpTT04uc3RyaW5naWZ5KHBlcnNpc3RlZERhdGEpKTtcclxuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xyXG4gICAgICAgICAgICAvLyBUUjogU3RvcmFnZSBkb2x1IHZleWEgZXJpxZ9pbSBoYXRhc8SxXHJcbiAgICAgICAgICAgIC8vIEVOOiBTdG9yYWdlIGZ1bGwgb3IgYWNjZXNzIGVycm9yXHJcbiAgICAgICAgICAgIGNvbnNvbGUud2FybihgW1ppZ25hbF0gRm9ybVBlcnNpc3RlbmNlIHNhdmUgZmFpbGVkOmAsIGVycm9yKTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRm9ybSB2ZXJpc2luaSBzdG9yYWdlJ2RhbiB5w7xrbGVyLlxyXG4gICAgICogRU46IExvYWRzIGZvcm0gZGF0YSBmcm9tIHN0b3JhZ2UuXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEtheWRlZGlsbWnFnyB2ZXJpIHZleWEgbnVsbCAvIEVOOiBTYXZlZCBkYXRhIG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgbG9hZCgpOiBQYXJ0aWFsPFQ+IHwgbnVsbCB7XHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgY29uc3QgcmF3ID0gdGhpcy5zdG9yYWdlLmdldEl0ZW0odGhpcy5zdG9yYWdlS2V5KTtcclxuICAgICAgICAgICAgaWYgKCFyYXcpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICAgICAgY29uc3QgcGVyc2lzdGVkOiBQZXJzaXN0ZWREYXRhPFBhcnRpYWw8VD4+ID0gSlNPTi5wYXJzZShyYXcpO1xyXG5cclxuICAgICAgICAgICAgLy8gVFI6IEV4cGlyeSBrb250cm9sw7xcclxuICAgICAgICAgICAgLy8gRU46IEV4cGlyeSBjaGVja1xyXG4gICAgICAgICAgICBpZiAodGhpcy5vcHRpb25zLmV4cGlyeSAhPT0gbnVsbCkge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgYWdlID0gRGF0ZS5ub3coKSAtIHBlcnNpc3RlZC50aW1lc3RhbXA7XHJcbiAgICAgICAgICAgICAgICBpZiAoYWdlID4gdGhpcy5vcHRpb25zLmV4cGlyeSkge1xyXG4gICAgICAgICAgICAgICAgICAgIHRoaXMuY2xlYXIoKTtcclxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgcmV0dXJuIHBlcnNpc3RlZC5kYXRhO1xyXG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XHJcbiAgICAgICAgICAgIC8vIFRSOiBQYXJzZSBoYXRhc8SxIHZleWEgYm96dWsgdmVyaVxyXG4gICAgICAgICAgICAvLyBFTjogUGFyc2UgZXJyb3Igb3IgY29ycnVwdGVkIGRhdGFcclxuICAgICAgICAgICAgY29uc29sZS53YXJuKGBbWmlnbmFsXSBGb3JtUGVyc2lzdGVuY2UgbG9hZCBmYWlsZWQ6YCwgZXJyb3IpO1xyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU3RvcmFnZSdkYWtpIHZlcml5aSB0ZW1pemxlci5cclxuICAgICAqIEVOOiBDbGVhcnMgZGF0YSBmcm9tIHN0b3JhZ2UuXHJcbiAgICAgKi9cclxuICAgIGNsZWFyKCk6IHZvaWQge1xyXG4gICAgICAgIHRoaXMuc3RvcmFnZS5yZW1vdmVJdGVtKHRoaXMuc3RvcmFnZUtleSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVmVyaW5pbiB2YXIgb2x1cCBvbG1hZMSxxJ/EsW7EsSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIGlmIGRhdGEgZXhpc3RzLlxyXG4gICAgICovXHJcbiAgICBleGlzdHMoKTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuc3RvcmFnZS5nZXRJdGVtKHRoaXMuc3RvcmFnZUtleSkgIT09IG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVmVyaW5pbiB5YcWfxLFuxLEgKG1zKSBkw7ZuZMO8csO8ci5cclxuICAgICAqIEVOOiBSZXR1cm5zIGRhdGEgYWdlIChtcykuXHJcbiAgICAgKi9cclxuICAgIGdldEFnZSgpOiBudW1iZXIgfCBudWxsIHtcclxuICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICBjb25zdCByYXcgPSB0aGlzLnN0b3JhZ2UuZ2V0SXRlbSh0aGlzLnN0b3JhZ2VLZXkpO1xyXG4gICAgICAgICAgICBpZiAoIXJhdykgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgICAgICAgICBjb25zdCBwZXJzaXN0ZWQ6IFBlcnNpc3RlZERhdGE8dW5rbm93bj4gPSBKU09OLnBhcnNlKHJhdyk7XHJcbiAgICAgICAgICAgIHJldHVybiBEYXRlLm5vdygpIC0gcGVyc2lzdGVkLnRpbWVzdGFtcDtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERlYm91bmNlIGlsZSBrYXlkZXRtZSBpxZ9sZW1pLlxyXG4gICAgICogRU46IFNhdmUgb3BlcmF0aW9uIHdpdGggZGVib3VuY2UuXHJcbiAgICAgKi9cclxuICAgIHByaXZhdGUgZGVib3VuY2VkU2F2ZShkYXRhOiBUKTogdm9pZCB7XHJcbiAgICAgICAgaWYgKHRoaXMuZGVib3VuY2VUaW1lcikge1xyXG4gICAgICAgICAgICBjbGVhclRpbWVvdXQodGhpcy5kZWJvdW5jZVRpbWVyKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmICh0aGlzLm9wdGlvbnMuZGVib3VuY2UgPT09IDApIHtcclxuICAgICAgICAgICAgdGhpcy5zYXZlKGRhdGEpO1xyXG4gICAgICAgICAgICByZXR1cm47XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICB0aGlzLmRlYm91bmNlVGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcclxuICAgICAgICAgICAgdGhpcy5zYXZlKGRhdGEpO1xyXG4gICAgICAgICAgICB0aGlzLmRlYm91bmNlVGltZXIgPSBudWxsO1xyXG4gICAgICAgIH0sIHRoaXMub3B0aW9ucy5kZWJvdW5jZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2lnbmFsIGRlxJ9pxZ9pa2xpa2xlcmluaSBpemxleWVyZWsgb3RvbWF0aWsga2F5ZGV0bWV5aSBha3RpZiBlZGVyLlxyXG4gICAgICogRU46IEVuYWJsZXMgYXV0by1zYXZlIGJ5IHdhdGNoaW5nIFNpZ25hbCBjaGFuZ2VzLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZXNTaWduYWwgLSBUUjogRm9ybSB2YWx1ZXMgc2lnbmFsJ2kgLyBFTjogRm9ybSB2YWx1ZXMgc2lnbmFsXHJcbiAgICAgKiBAcGFyYW0gZGVzdHJveVJlZiAtIFRSOiBBbmd1bGFyIERlc3Ryb3lSZWYgKG90b21hdGlrIGNsZWFudXAgacOnaW4pIC8gRU46IEFuZ3VsYXIgRGVzdHJveVJlZiAoZm9yIGF1dG8gY2xlYW51cClcclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogLy8gQ29tcG9uZW50IGnDp2luZGVcclxuICAgICAqIHByaXZhdGUgZGVzdHJveVJlZiA9IGluamVjdChEZXN0cm95UmVmKTtcclxuICAgICAqXHJcbiAgICAgKiBuZ09uSW5pdCgpIHtcclxuICAgICAqICAgdGhpcy5wZXJzaXN0ZW5jZS5lbmFibGVBdXRvU2F2ZSh0aGlzLmZvcm0udmFsdWVzLCB0aGlzLmRlc3Ryb3lSZWYpO1xyXG4gICAgICogfVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIGVuYWJsZUF1dG9TYXZlKHZhbHVlc1NpZ25hbDogU2lnbmFsPFQ+LCBkZXN0cm95UmVmPzogRGVzdHJveVJlZik6IHZvaWQge1xyXG4gICAgICAgIC8vIFRSOiDDlm5jZWtpIGVmZmVjdCdpIHRlbWl6bGVcclxuICAgICAgICAvLyBFTjogQ2xlYW4gdXAgcHJldmlvdXMgZWZmZWN0XHJcbiAgICAgICAgdGhpcy5kaXNhYmxlQXV0b1NhdmUoKTtcclxuXHJcbiAgICAgICAgLy8gVFI6IEVmZmVjdCBpbGUgc2lnbmFsIGRlxJ9pxZ9pa2xpa2xlcmluaSBpemxlXHJcbiAgICAgICAgLy8gRU46IFdhdGNoIHNpZ25hbCBjaGFuZ2VzIHdpdGggZWZmZWN0XHJcbiAgICAgICAgLy8gTm90OiBBbmd1bGFyIGluamVjdGlvbiBjb250ZXh0IGTEscWfxLFuZGEgw6dhbMSxxZ9hYmlsbWVzaSBpw6dpblxyXG4gICAgICAgIC8vIGVmZmVjdCdpIHRyeS1jYXRjaCBpw6dpbmRlIGt1bGxhbsSxeW9ydXpcclxuICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICBjb25zdCBlZmZlY3RSZWYgPSBlZmZlY3QoKCkgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgY3VycmVudFZhbHVlcyA9IHZhbHVlc1NpZ25hbCgpO1xyXG4gICAgICAgICAgICAgICAgdGhpcy5kZWJvdW5jZWRTYXZlKGN1cnJlbnRWYWx1ZXMpO1xyXG4gICAgICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgICAgIHRoaXMuZWZmZWN0Q2xlYW51cCA9ICgpID0+IGVmZmVjdFJlZi5kZXN0cm95KCk7XHJcblxyXG4gICAgICAgICAgICAvLyBUUjogRGVzdHJveVJlZiB2YXJzYSwgY29tcG9uZW50IGRlc3Ryb3knZGEgY2xlYW51cFxyXG4gICAgICAgICAgICAvLyBFTjogSWYgRGVzdHJveVJlZiBleGlzdHMsIGNsZWFudXAgb24gY29tcG9uZW50IGRlc3Ryb3lcclxuICAgICAgICAgICAgaWYgKGRlc3Ryb3lSZWYpIHtcclxuICAgICAgICAgICAgICAgIGRlc3Ryb3lSZWYub25EZXN0cm95KCgpID0+IHRoaXMuZGlzYWJsZUF1dG9TYXZlKCkpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfSBjYXRjaCB7XHJcbiAgICAgICAgICAgIC8vIFRSOiBJbmplY3Rpb24gY29udGV4dCBkxLHFn8SxbmRhIMOnYWzEscWfxLF5b3J1eiwgbWFudWFsIHNhdmUga3VsbGFuxLFsbWFsxLFcclxuICAgICAgICAgICAgLy8gRU46IFJ1bm5pbmcgb3V0c2lkZSBpbmplY3Rpb24gY29udGV4dCwgbWFudWFsIHNhdmUgc2hvdWxkIGJlIHVzZWRcclxuICAgICAgICAgICAgY29uc29sZS53YXJuKCdbWmlnbmFsXSBlbmFibGVBdXRvU2F2ZSByZXF1aXJlcyBBbmd1bGFyIGluamVjdGlvbiBjb250ZXh0LiBVc2UgbWFudWFsIHNhdmUoKSBpbnN0ZWFkLicpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBPdG9tYXRpayBrYXlkZXRtZXlpIGRldnJlIGTEscWfxLEgYsSxcmFrxLFyLlxyXG4gICAgICogRU46IERpc2FibGVzIGF1dG8tc2F2ZS5cclxuICAgICAqL1xyXG4gICAgZGlzYWJsZUF1dG9TYXZlKCk6IHZvaWQge1xyXG4gICAgICAgIGlmICh0aGlzLmRlYm91bmNlVGltZXIpIHtcclxuICAgICAgICAgICAgY2xlYXJUaW1lb3V0KHRoaXMuZGVib3VuY2VUaW1lcik7XHJcbiAgICAgICAgICAgIHRoaXMuZGVib3VuY2VUaW1lciA9IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAodGhpcy5lZmZlY3RDbGVhbnVwKSB7XHJcbiAgICAgICAgICAgIHRoaXMuZWZmZWN0Q2xlYW51cCgpO1xyXG4gICAgICAgICAgICB0aGlzLmVmZmVjdENsZWFudXAgPSBudWxsO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXluYWtsYXLEsSB0ZW1pemxlciAoY2xlYW51cCkuXHJcbiAgICAgKiBFTjogQ2xlYW5zIHVwIHJlc291cmNlcy5cclxuICAgICAqL1xyXG4gICAgZGVzdHJveSgpOiB2b2lkIHtcclxuICAgICAgICB0aGlzLmRpc2FibGVBdXRvU2F2ZSgpO1xyXG4gICAgfVxyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogSGVscGVyIEZ1bmN0aW9uc1xyXG4vLyBFTjogSGVscGVyIEZ1bmN0aW9uc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBIxLF6bMSxIEZvcm1QZXJzaXN0ZW5jZSBvbHXFn3R1cm1hayBpw6dpbiBmYWN0b3J5IGZvbmtzaXlvbnUuXHJcbiAqIEVOOiBGYWN0b3J5IGZ1bmN0aW9uIGZvciBxdWljayBGb3JtUGVyc2lzdGVuY2UgY3JlYXRpb24uXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogY29uc3QgcGVyc2lzdGVuY2UgPSBjcmVhdGVGb3JtUGVyc2lzdGVuY2UoJ2NoZWNrb3V0LWZvcm0nLCB7XHJcbiAqICAgZXhwaXJ5OiA2MCAqIDYwICogMTAwMCwgLy8gMSBzYWF0XHJcbiAqICAgZXhjbHVkZTogWydjYXJkTnVtYmVyJywgJ2N2diddXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVGb3JtUGVyc2lzdGVuY2U8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICBrZXk6IHN0cmluZyxcclxuICAgIG9wdGlvbnM/OiBPbWl0PEZvcm1QZXJzaXN0ZW5jZU9wdGlvbnMsICdrZXknPlxyXG4pOiBGb3JtUGVyc2lzdGVuY2U8VD4ge1xyXG4gICAgcmV0dXJuIG5ldyBGb3JtUGVyc2lzdGVuY2U8VD4oeyBrZXksIC4uLm9wdGlvbnMgfSk7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogVMO8bSBaaWduYWwgcGVyc2lzdGVuY2UgdmVyaWxlcmluaSB0ZW1pemxlci5cclxuICogRU46IENsZWFycyBhbGwgWmlnbmFsIHBlcnNpc3RlbmNlIGRhdGEuXHJcbiAqXHJcbiAqIEBwYXJhbSBzdG9yYWdlIC0gVFI6IFRlbWl6bGVuZWNlayBzdG9yYWdlIHRpcGkgLyBFTjogU3RvcmFnZSB0eXBlIHRvIGNsZWFyXHJcbiAqIEBwYXJhbSBwcmVmaXggLSBUUjogUHJlZml4ICh2YXJzYXnEsWxhbjogJ3ppZ25hbF8nKSAvIEVOOiBQcmVmaXggKGRlZmF1bHQ6ICd6aWduYWxfJylcclxuICovXHJcbmV4cG9ydCBmdW5jdGlvbiBjbGVhckFsbFppZ25hbFBlcnNpc3RlbmNlKFxyXG4gICAgc3RvcmFnZTogU3RvcmFnZVR5cGUgPSAnbG9jYWwnLFxyXG4gICAgcHJlZml4OiBzdHJpbmcgPSAnemlnbmFsXydcclxuKTogdm9pZCB7XHJcbiAgICBjb25zdCBzdG9yYWdlT2JqID0gc3RvcmFnZSA9PT0gJ3Nlc3Npb24nID8gc2Vzc2lvblN0b3JhZ2UgOiBsb2NhbFN0b3JhZ2U7XHJcbiAgICBjb25zdCBrZXlzVG9SZW1vdmU6IHN0cmluZ1tdID0gW107XHJcblxyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdG9yYWdlT2JqLmxlbmd0aDsgaSsrKSB7XHJcbiAgICAgICAgY29uc3Qga2V5ID0gc3RvcmFnZU9iai5rZXkoaSk7XHJcbiAgICAgICAgaWYgKGtleT8uc3RhcnRzV2l0aChwcmVmaXgpKSB7XHJcbiAgICAgICAgICAgIGtleXNUb1JlbW92ZS5wdXNoKGtleSk7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIGtleXNUb1JlbW92ZS5mb3JFYWNoKGtleSA9PiBzdG9yYWdlT2JqLnJlbW92ZUl0ZW0oa2V5KSk7XHJcbn0iXX0=