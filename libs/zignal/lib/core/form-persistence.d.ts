import { Signal, DestroyRef } from '@angular/core';
import { FormDataType } from "./form-state";
/**
 * @fileoverview
 * TR: Form state'ini localStorage veya sessionStorage'da saklamak için servis.
 * Signal-based auto-save ve restore desteği sağlar.
 *
 * EN: Service for persisting form state to localStorage or sessionStorage.
 * Provides Signal-based auto-save and restore support.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Storage tipi seçimi.
 * EN: Storage type selection.
 */
export type StorageType = 'local' | 'session';
/**
 * TR: FormPersistence konfigürasyon seçenekleri.
 * EN: FormPersistence configuration options.
 */
export interface FormPersistenceOptions {
    /**
     * TR: Storage anahtarı. Form verisi bu isimle saklanır.
     * EN: Storage key. Form data is stored with this name.
     */
    key: string;
    /**
     * TR: Storage tipi. Varsayılan: 'local'.
     * EN: Storage type. Default: 'local'.
     * @default 'local'
     */
    storage?: StorageType;
    /**
     * TR: Auto-save için debounce süresi (ms). 0 ise debounce kapalı.
     * EN: Debounce time for auto-save (ms). 0 disables debounce.
     * @default 300
     */
    debounce?: number;
    /**
     * TR: Verinin geçerlilik süresi (ms). null ise süresiz.
     * EN: Data expiry time (ms). null means no expiry.
     * @default null
     */
    expiry?: number | null;
    /**
     * TR: Sadece belirli alanları sakla. null ise tüm alanlar.
     * EN: Only persist specific fields. null means all fields.
     * @default null
     */
    include?: string[] | null;
    /**
     * TR: Belirli alanları hariç tut (şifreler gibi).
     * EN: Exclude specific fields (like passwords).
     * @default []
     */
    exclude?: string[];
    /**
     * TR: Storage prefix'i (namespace için).
     * EN: Storage prefix (for namespacing).
     * @default 'zignal_'
     */
    prefix?: string;
}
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
export declare class FormPersistence<T extends FormDataType = FormDataType> {
    private readonly options;
    private readonly storage;
    private debounceTimer;
    private effectCleanup;
    /**
     * TR: Zignal kütüphane versiyonu.
     * EN: Zignal library version.
     */
    private readonly VERSION;
    constructor(options: FormPersistenceOptions);
    /**
     * TR: Storage anahtarını prefix ile döndürür.
     * EN: Returns storage key with prefix.
     */
    private get storageKey();
    /**
     * TR: Veriyi filtreleyerek sadece izin verilen alanları döndürür.
     * EN: Filters data to return only allowed fields.
     */
    private filterData;
    /**
     * TR: Form verisini storage'a kaydeder.
     * EN: Saves form data to storage.
     *
     * @param data - TR: Kaydedilecek form verisi / EN: Form data to save
     */
    save(data: T): void;
    /**
     * TR: Form verisini storage'dan yükler.
     * EN: Loads form data from storage.
     *
     * @returns TR: Kaydedilmiş veri veya null / EN: Saved data or null
     */
    load(): Partial<T> | null;
    /**
     * TR: Storage'daki veriyi temizler.
     * EN: Clears data from storage.
     */
    clear(): void;
    /**
     * TR: Verinin var olup olmadığını kontrol eder.
     * EN: Checks if data exists.
     */
    exists(): boolean;
    /**
     * TR: Verinin yaşını (ms) döndürür.
     * EN: Returns data age (ms).
     */
    getAge(): number | null;
    /**
     * TR: Debounce ile kaydetme işlemi.
     * EN: Save operation with debounce.
     */
    private debouncedSave;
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
    enableAutoSave(valuesSignal: Signal<T>, destroyRef?: DestroyRef): void;
    /**
     * TR: Otomatik kaydetmeyi devre dışı bırakır.
     * EN: Disables auto-save.
     */
    disableAutoSave(): void;
    /**
     * TR: Kaynakları temizler (cleanup).
     * EN: Cleans up resources.
     */
    destroy(): void;
}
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
export declare function createFormPersistence<T extends FormDataType>(key: string, options?: Omit<FormPersistenceOptions, 'key'>): FormPersistence<T>;
/**
 * TR: Tüm Zignal persistence verilerini temizler.
 * EN: Clears all Zignal persistence data.
 *
 * @param storage - TR: Temizlenecek storage tipi / EN: Storage type to clear
 * @param prefix - TR: Prefix (varsayılan: 'zignal_') / EN: Prefix (default: 'zignal_')
 */
export declare function clearAllZignalPersistence(storage?: StorageType, prefix?: string): void;
