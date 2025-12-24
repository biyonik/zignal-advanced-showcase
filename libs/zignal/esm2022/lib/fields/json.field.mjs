import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Karmaşık nesne ve dinamik veri yapılarını yöneten alan sınıfı.
 *
 * Bu sınıf şu özellikleri sağlar:
 * - **Yapısal Validasyon**: Zod şeması ile JSON içeriğinin doğrulanması
 * - **Dot Notation Erişim**: Derin verilere `user.address.city` formatında erişim
 * - **Immutable Güncelleme**: Orijinal veriyi değiştirmeden güncelleme
 * - **Import/Export**: JSON string ↔ Object dönüşümü
 * - **Güvenli Parse**: Hatalı JSON'ların güvenli işlenmesi
 *
 * EN: Field class for managing complex objects and dynamic data structures.
 *
 * This class provides:
 * - **Structural Validation**: Validating JSON content with Zod schema
 * - **Dot Notation Access**: Accessing deep data in `user.address.city` format
 * - **Immutable Update**: Updating without modifying original data
 * - **Import/Export**: JSON string ↔ Object conversion
 * - **Safe Parse**: Safe handling of malformed JSONs
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const metadataField = new JsonField('metadata', 'Metadata');
 * const state = metadataField.createValue({ version: '1.0' });
 *
 * // Özel schema ile
 * const addressField = new JsonField('address', 'Adres', {
 *   required: true,
 *   schema: z.object({
 *     street: z.string().min(1),
 *     city: z.string(),
 *     zipCode: z.string().regex(/^\d{5}$/)
 *   })
 * });
 *
 * // Dot notation erişim
 * const value = addressField.getValue(state.value(), 'city');
 *
 * // Immutable güncelleme
 * const updated = addressField.setValue(state.value(), 'city', 'İstanbul');
 * state.value.set(updated);
 * ```
 */
export class JsonField extends BaseField {
    config;
    type = 'json';
    /**
     * TR: JsonField constructor. Yapılandırma ile JSON alanı oluşturur.
     *
     * EN: JsonField constructor. Creates a JSON field with configuration.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı / EN: Unique field identifier
     * @param label - TR: UI'da gösterilecek etiket / EN: Label to display in UI
     * @param config - TR: JSON alan yapılandırması / EN: JSON field configuration
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: JSON verisi için Zod doğrulama şemasını oluşturur.
     * Config'de özel schema varsa onu kullanır, yoksa genel Record şeması döner.
     *
     * EN: Creates the Zod validation schema for JSON data.
     * Uses custom schema from config if available, otherwise returns generic Record schema.
     *
     * @returns TR: Record tipi Zod şeması / EN: Record type Zod schema
     */
    schema() {
        // TR: Özel schema varsa onu kullan
        // EN: Use custom schema if exists
        if (this.config.schema) {
            const customSchema = this.config.schema;
            return this.applyRequired(customSchema);
        }
        // TR: Varsayılan: Herhangi bir obje kabul et
        // EN: Default: Accept any object
        const defaultSchema = z.record(z.unknown(), {
            required_error: t('required'),
        });
        return this.applyRequired(defaultSchema);
    }
    /**
     * TR: JSON nesnesini UI'da gösterilmek üzere string formatına çevirir.
     * prettyPrint ayarına göre formatlar, uzun içerikleri kısaltır.
     *
     * EN: Converts the JSON object to string format for display in UI.
     * Formats according to prettyPrint setting, truncates long content.
     *
     * @param value - TR: Gösterilecek JSON değeri / EN: JSON value to display
     * @returns TR: Formatlanmış string / EN: Formatted string
     */
    present(value) {
        if (value == null)
            return '-';
        try {
            const maxLength = this.config.maxDisplayLength ?? 100;
            if (this.config.prettyPrint) {
                return JSON.stringify(value, null, 2);
            }
            const str = JSON.stringify(value);
            // TR: Çok uzunsa kısalt
            // EN: Truncate if too long
            if (str.length > maxLength) {
                return str.substring(0, maxLength) + '...';
            }
            return str;
        }
        catch {
            return '[Geçersiz JSON]';
        }
    }
    /**
     * TR: Dışa aktarım için veriyi JSON string'e dönüştürür.
     *
     * EN: Converts data to JSON string for export.
     *
     * @param value - TR: Export edilecek değer / EN: Value to export
     * @returns TR: JSON string veya null / EN: JSON string or null
     */
    toExport(value) {
        if (value == null)
            return null;
        try {
            return JSON.stringify(value);
        }
        catch {
            return null;
        }
    }
    /**
     * TR: Dış kaynaktan gelen veriyi (Import) işler.
     * Hem string formatındaki JSON'u hem de halihazırda obje olan veriyi kabul eder.
     * Array formatındaki JSON köklerini reddeder (sadece Object kabul eder).
     *
     * EN: Processes data from an external source (Import).
     * Accepts both JSON in string format and data that is already an object.
     * Rejects JSON roots in Array format (accepts only Object).
     *
     * @param raw - TR: Ham import verisi / EN: Raw import data
     * @returns TR: Parse edilmiş obje veya null / EN: Parsed object or null
     */
    fromImport(raw) {
        if (raw == null || raw === '')
            return null;
        // TR: Zaten bir obje ise (ve array değilse)
        // EN: If already an object (and not an array)
        if (typeof raw === 'object' && !Array.isArray(raw)) {
            return raw;
        }
        // TR: JSON string parse denemesi
        // EN: JSON string parse attempt
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (typeof parsed === 'object' && !Array.isArray(parsed)) {
                    return parsed;
                }
            }
            catch {
                return null;
            }
        }
        return null;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Veriyi config içinde tanımlanan özel şemaya (varsa) göre doğrular.
     * Text editor'deki anlık değişiklikleri kontrol etmek için kullanılır.
     *
     * EN: Validates data against the custom schema defined in config (if any).
     * Used to check instant changes in the text editor.
     *
     * @param value - TR: Kontrol edilecek veri / EN: Data to check
     * @returns TR: Validasyon sonucu ve varsa hata mesajı / EN: Validation result and error message if any
     *
     * @example
     * ```typescript
     * const result = jsonField.validateJson(userData);
     * if (!result.valid) {
     *   console.error(result.error);
     * }
     * ```
     */
    validateJson(value) {
        if (this.config.schema) {
            const result = this.config.schema.safeParse(value);
            if (!result.success) {
                return {
                    valid: false,
                    error: result.error.errors[0]?.message ?? 'Geçersiz JSON yapısı',
                };
            }
        }
        return { valid: true };
    }
    /**
     * TR: Bir string'i güvenli bir şekilde JSON objesine parse eder.
     * Array veya Primitive tipleri reddeder, sadece Object yapısını kabul eder.
     *
     * EN: Safely parses a string into a JSON object.
     * Rejects Array or Primitive types, accepts only Object structure.
     *
     * @param str - TR: Parse edilecek JSON string / EN: JSON string to parse
     * @returns TR: Parse sonucu ve varsa hata / EN: Parse result and error if any
     *
     * @example
     * ```typescript
     * const { value, error } = jsonField.parseJsonString('{"name": "test"}');
     * if (error) {
     *   console.error(error);
     * } else {
     *   state.value.set(value!);
     * }
     * ```
     */
    parseJsonString(str) {
        try {
            const parsed = JSON.parse(str);
            if (typeof parsed !== 'object' || Array.isArray(parsed)) {
                return { value: null, error: 'JSON bir obje olmalı' };
            }
            return { value: parsed };
        }
        catch {
            return { value: null, error: 'Geçersiz JSON formatı' };
        }
    }
    /**
     * TR: Dot notation kullanarak derin veri okur.
     * Örn: getValue(data, 'user.address.city')
     *
     * EN: Reads deep data using dot notation.
     * E.g., getValue(data, 'user.address.city')
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @param path - TR: Erişim yolu (örn: 'a.b.c') / EN: Access path (e.g., 'a.b.c')
     * @returns TR: Bulunan değer veya undefined / EN: Found value or undefined
     *
     * @example
     * ```typescript
     * const user = { profile: { name: 'John', address: { city: 'NYC' } } };
     * const city = jsonField.getValue(user, 'profile.address.city');
     * // city = 'NYC'
     * ```
     */
    getValue(obj, path) {
        if (!obj)
            return undefined;
        const keys = path.split('.');
        let current = obj;
        for (const key of keys) {
            if (current == null || typeof current !== 'object') {
                return undefined;
            }
            current = current[key];
        }
        return current;
    }
    /**
     * TR: Dot notation kullanarak veriyi günceller ve YENİ bir obje döndürür (Immutable).
     * Orijinal objeyi değiştirmez, Angular OnPush stratejisi ile uyumludur.
     *
     * EN: Updates data using dot notation and returns a NEW object (Immutable).
     * Does not modify the original object, compatible with Angular OnPush strategy.
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @param path - TR: Güncellenecek yol / EN: Path to update
     * @param value - TR: Yeni değer / EN: New value
     * @returns TR: Güncellenmiş yeni obje / EN: Updated new object
     *
     * @example
     * ```typescript
     * const user = { name: 'John', address: { city: 'NYC' } };
     * const updated = jsonField.setValue(user, 'address.city', 'LA');
     * // updated = { name: 'John', address: { city: 'LA' } }
     * // user değişmedi (immutable)
     * ```
     */
    setValue(obj, path, value) {
        const result = { ...(obj ?? {}) };
        const keys = path.split('.');
        let current = result;
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            // TR: Yol yoksa veya obje değilse yeni obje oluştur
            // EN: Create new object if path doesn't exist or not an object
            if (!(key in current) || typeof current[key] !== 'object') {
                current[key] = {};
            }
            else {
                // TR: Shallow copy ile referansı kopar (Immutability)
                // EN: Break reference with shallow copy (Immutability)
                current[key] = { ...current[key] };
            }
            current = current[key];
        }
        current[keys[keys.length - 1]] = value;
        return result;
    }
    /**
     * TR: Objenin en üst seviyedeki anahtarlarını listeler.
     *
     * EN: Lists the top-level keys of the object.
     *
     * @param obj - TR: Kaynak obje / EN: Source object
     * @returns TR: Anahtar listesi / EN: List of keys
     */
    getKeys(obj) {
        if (!obj)
            return [];
        return Object.keys(obj);
    }
    /**
     * TR: İki JSON objesini derin karşılaştırır.
     *
     * EN: Deep compares two JSON objects.
     *
     * @param a - TR: İlk obje / EN: First object
     * @param b - TR: İkinci obje / EN: Second object
     * @returns TR: Eşit ise true / EN: True if equal
     */
    isEqual(a, b) {
        return JSON.stringify(a) === JSON.stringify(b);
    }
    /**
     * TR: JSON objesinin derin kopyasını oluşturur.
     *
     * EN: Creates a deep copy of the JSON object.
     *
     * @param obj - TR: Kopyalanacak obje / EN: Object to copy
     * @returns TR: Derin kopya / EN: Deep copy
     */
    clone(obj) {
        if (obj == null)
            return null;
        return JSON.parse(JSON.stringify(obj));
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianNvbi5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2pzb24uZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUEwRnpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0EwQ0c7QUFDSCxNQUFNLE9BQU8sU0FBVSxTQUFRLFNBQWtDO0lBY3pDO0lBYlgsSUFBSSxHQUFHLE1BQU0sQ0FBQztJQUN2Qjs7Ozs7Ozs7T0FRRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxTQUEwQixFQUFFO1FBRTVDLEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRlgsV0FBTSxHQUFOLE1BQU0sQ0FBc0I7SUFHaEQsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsTUFBTTtRQUNGLG1DQUFtQztRQUNuQyxrQ0FBa0M7UUFDbEMsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ3JCLE1BQU0sWUFBWSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBNEMsQ0FBQztZQUM5RSxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDNUMsQ0FBQztRQUVELDZDQUE2QztRQUM3QyxpQ0FBaUM7UUFDakMsTUFBTSxhQUFhLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7WUFDeEMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxJQUFJLENBQUMsYUFBYSxDQUFDLGFBQWEsQ0FBdUMsQ0FBQztJQUNuRixDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ00sT0FBTyxDQUFDLEtBQXFDO1FBQ2xELElBQUksS0FBSyxJQUFJLElBQUk7WUFBRSxPQUFPLEdBQUcsQ0FBQztRQUU5QixJQUFJLENBQUM7WUFDRCxNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLGdCQUFnQixJQUFJLEdBQUcsQ0FBQztZQUV0RCxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsV0FBVyxFQUFFLENBQUM7Z0JBQzFCLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQzFDLENBQUM7WUFFRCxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBRWxDLHdCQUF3QjtZQUN4QiwyQkFBMkI7WUFDM0IsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLFNBQVMsRUFBRSxDQUFDO2dCQUN6QixPQUFPLEdBQUcsQ0FBQyxTQUFTLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxHQUFHLEtBQUssQ0FBQztZQUMvQyxDQUFDO1lBRUQsT0FBTyxHQUFHLENBQUM7UUFDZixDQUFDO1FBQUMsTUFBTSxDQUFDO1lBQ0wsT0FBTyxpQkFBaUIsQ0FBQztRQUM3QixDQUFDO0lBQ0wsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDTSxRQUFRLENBQUMsS0FBcUM7UUFDbkQsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQy9CLElBQUksQ0FBQztZQUNELE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNqQyxDQUFDO1FBQUMsTUFBTSxDQUFDO1lBQ0wsT0FBTyxJQUFJLENBQUM7UUFDaEIsQ0FBQztJQUNMLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssRUFBRTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBRTNDLDRDQUE0QztRQUM1Qyw4Q0FBOEM7UUFDOUMsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDakQsT0FBTyxHQUE4QixDQUFDO1FBQzFDLENBQUM7UUFFRCxpQ0FBaUM7UUFDakMsZ0NBQWdDO1FBQ2hDLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDMUIsSUFBSSxDQUFDO2dCQUNELE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQy9CLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDO29CQUN2RCxPQUFPLE1BQU0sQ0FBQztnQkFDbEIsQ0FBQztZQUNMLENBQUM7WUFBQyxNQUFNLENBQUM7Z0JBQ0wsT0FBTyxJQUFJLENBQUM7WUFDaEIsQ0FBQztRQUNMLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQsOEVBQThFO0lBQzlFLHdCQUF3QjtJQUN4QixxQkFBcUI7SUFDckIsOEVBQThFO0lBRTlFOzs7Ozs7Ozs7Ozs7Ozs7OztPQWlCRztJQUNILFlBQVksQ0FBQyxLQUFjO1FBQ3ZCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNyQixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDbkQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQztnQkFDbEIsT0FBTztvQkFDSCxLQUFLLEVBQUUsS0FBSztvQkFDWixLQUFLLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsT0FBTyxJQUFJLHNCQUFzQjtpQkFDbkUsQ0FBQztZQUNOLENBQUM7UUFDTCxDQUFDO1FBQ0QsT0FBTyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztJQUMzQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0FtQkc7SUFDSCxlQUFlLENBQUMsR0FBVztRQUN2QixJQUFJLENBQUM7WUFDRCxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQy9CLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQztnQkFDdEQsT0FBTyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLHNCQUFzQixFQUFFLENBQUM7WUFDMUQsQ0FBQztZQUNELE9BQU8sRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLENBQUM7UUFDN0IsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLE9BQU8sRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSx1QkFBdUIsRUFBRSxDQUFDO1FBQzNELENBQUM7SUFDTCxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7Ozs7O09BaUJHO0lBQ0gsUUFBUSxDQUFJLEdBQW1DLEVBQUUsSUFBWTtRQUN6RCxJQUFJLENBQUMsR0FBRztZQUFFLE9BQU8sU0FBUyxDQUFDO1FBRTNCLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDN0IsSUFBSSxPQUFPLEdBQVksR0FBRyxDQUFDO1FBRTNCLEtBQUssTUFBTSxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7WUFDckIsSUFBSSxPQUFPLElBQUksSUFBSSxJQUFJLE9BQU8sT0FBTyxLQUFLLFFBQVEsRUFBRSxDQUFDO2dCQUNqRCxPQUFPLFNBQVMsQ0FBQztZQUNyQixDQUFDO1lBQ0QsT0FBTyxHQUFJLE9BQW1DLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEQsQ0FBQztRQUVELE9BQU8sT0FBWSxDQUFDO0lBQ3hCLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OztPQW1CRztJQUNILFFBQVEsQ0FDSixHQUFtQyxFQUNuQyxJQUFZLEVBQ1osS0FBYztRQUVkLE1BQU0sTUFBTSxHQUFHLEVBQUUsR0FBRyxDQUFDLEdBQUcsSUFBSSxFQUFFLENBQUMsRUFBRSxDQUFDO1FBQ2xDLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDN0IsSUFBSSxPQUFPLEdBQTRCLE1BQU0sQ0FBQztRQUU5QyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztZQUN2QyxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDcEIsb0RBQW9EO1lBQ3BELCtEQUErRDtZQUMvRCxJQUFJLENBQUMsQ0FBQyxHQUFHLElBQUksT0FBTyxDQUFDLElBQUksT0FBTyxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssUUFBUSxFQUFFLENBQUM7Z0JBQ3hELE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxFQUFFLENBQUM7WUFDdEIsQ0FBQztpQkFBTSxDQUFDO2dCQUNKLHNEQUFzRDtnQkFDdEQsdURBQXVEO2dCQUN2RCxPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsRUFBRSxHQUFJLE9BQU8sQ0FBQyxHQUFHLENBQTZCLEVBQUUsQ0FBQztZQUNwRSxDQUFDO1lBQ0QsT0FBTyxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQTRCLENBQUM7UUFDdEQsQ0FBQztRQUVELE9BQU8sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsQ0FBQyxHQUFHLEtBQUssQ0FBQztRQUN2QyxPQUFPLE1BQU0sQ0FBQztJQUNsQixDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILE9BQU8sQ0FBQyxHQUFtQztRQUN2QyxJQUFJLENBQUMsR0FBRztZQUFFLE9BQU8sRUFBRSxDQUFDO1FBQ3BCLE9BQU8sTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUM1QixDQUFDO0lBRUQ7Ozs7Ozs7O09BUUc7SUFDSCxPQUFPLENBQ0gsQ0FBaUMsRUFDakMsQ0FBaUM7UUFFakMsT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxLQUFLLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDbkQsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDSCxLQUFLLENBQUMsR0FBbUM7UUFDckMsSUFBSSxHQUFHLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQzdCLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7SUFDM0MsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCB0IH0gZnJvbSAnLi4vY29yZSc7XHJcblxyXG4vKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogSlNPTi9PYmplY3QgdGlwaW5kZSB2ZXJpbGVyaSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cclxuICogS2FybWHFn8SxaywgacOnIGnDp2UgdmVyaSB5YXDEsWxhcsSxbsSxIGZvcm0gacOnaW5kZSBrdWxsYW5tYWsgacOnaW4gaWRlYWxkaXIuXHJcbiAqIFpvZCBpbGUgeWFwxLFzYWwgdmFsaWRhc3lvbiwgZG90LW5vdGF0aW9uIGVyacWfaW0gdmUgaW1tdXRhYmxlIGfDvG5jZWxsZW1lIHNhxJ9sYXIuXHJcbiAqXHJcbiAqIEVOOiBGaWVsZCBjbGFzcyBmb3IgbWFuYWdpbmcgSlNPTi9PYmplY3QgdHlwZSBkYXRhLlxyXG4gKiBJZGVhbCBmb3IgdXNpbmcgY29tcGxleCwgbmVzdGVkIGRhdGEgc3RydWN0dXJlcyB3aXRoaW4gZm9ybXMuXHJcbiAqIFByb3ZpZGVzIHN0cnVjdHVyYWwgdmFsaWRhdGlvbiB3aXRoIFpvZCwgZG90LW5vdGF0aW9uIGFjY2VzcywgYW5kIGltbXV0YWJsZSB1cGRhdGVzLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IEpzb25GaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgYXJhecO8esO8LlxyXG4gKiBKU09OIHZlcmlzaW5pbiB5YXDEsXNhbCBkb8SfcnVsYW1hc8SxIHZlIGfDtnLDvG50w7xsZW1lIHNlw6dlbmVrbGVyaW5pIHRhbsSxbWxhci5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gaW50ZXJmYWNlIGZvciBKc29uRmllbGQuXHJcbiAqIERlZmluZXMgc3RydWN0dXJhbCB2YWxpZGF0aW9uIGFuZCBkaXNwbGF5IG9wdGlvbnMgZm9yIEpTT04gZGF0YS5cclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiBjb25zdCBjb25maWc6IEpzb25GaWVsZENvbmZpZyA9IHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBzY2hlbWE6IHoub2JqZWN0KHtcclxuICogICAgIG5hbWU6IHouc3RyaW5nKCksXHJcbiAqICAgICBhZ2U6IHoubnVtYmVyKClcclxuICogICB9KSxcclxuICogICBwcmV0dHlQcmludDogdHJ1ZSxcclxuICogICBtYXhEaXNwbGF5RGVwdGg6IDNcclxuICogfTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEpzb25GaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IEpTT04gacOnZXJpxJ9pbmkgZG/En3J1bGFtYWsgacOnaW4ga3VsbGFuxLFsYWNhayDDtnplbCBab2QgxZ9lbWFzxLEuXHJcbiAgICAgKiBFxJ9lciBiZWxpcnRpbG1lenNlLCBoZXJoYW5naSBiaXIgZ2XDp2VybGkgb2JqZSBrYWJ1bCBlZGlsaXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IEN1c3RvbSBab2Qgc2NoZW1hIHVzZWQgdG8gdmFsaWRhdGUgSlNPTiBjb250ZW50LlxyXG4gICAgICogSWYgbm90IHNwZWNpZmllZCwgYW55IHZhbGlkIG9iamVjdCBpcyBhY2NlcHRlZC5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogc2NoZW1hOiB6Lm9iamVjdCh7XHJcbiAgICAgKiAgIGFkZHJlc3M6IHoub2JqZWN0KHtcclxuICAgICAqICAgICBzdHJlZXQ6IHouc3RyaW5nKCksXHJcbiAgICAgKiAgICAgY2l0eTogei5zdHJpbmcoKVxyXG4gICAgICogICB9KVxyXG4gICAgICogfSlcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBzY2hlbWE/OiB6LlpvZFR5cGU8dW5rbm93bj47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR8O2csO8bnTDvGxlbWUgc8SxcmFzxLFuZGEgSlNPTid1biBva3VuYWJpbGlyIGZvcm1hdHRhIG9sdXAgb2xtYXlhY2HEn8SxLlxyXG4gICAgICogdHJ1ZSBpc2UgZ2lyaW50aWxpIChpbmRlbnRlZCkgZ8O2c3RlcmltIHlhcMSxbMSxci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogV2hldGhlciB0aGUgSlNPTiBzaG91bGQgYmUgaW4gcmVhZGFibGUgZm9ybWF0IGR1cmluZyBkaXNwbGF5LlxyXG4gICAgICogSWYgdHJ1ZSwgaW5kZW50ZWQgZGlzcGxheSBpcyB1c2VkLlxyXG4gICAgICpcclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIHByZXR0eVByaW50PzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBKU09OIGfDtnN0ZXJpbWluaW4gbWFrc2ltdW0gZGVyaW5saWsgc8SxbsSxcsSxLlxyXG4gICAgICogRGVyaW4gbmVzbmVsZXJpbiBVSSBwZXJmb3JtYW5zxLFuxLEgZXRraWxlbWVtZXNpIGnDp2luIGt1bGxhbsSxbMSxci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogTWF4aW11bSBkZXB0aCBsaW1pdCBmb3IgSlNPTiBkaXNwbGF5LlxyXG4gICAgICogVXNlZCB0byBwcmV2ZW50IGRlZXAgb2JqZWN0cyBmcm9tIGFmZmVjdGluZyBVSSBwZXJmb3JtYW5jZS5cclxuICAgICAqXHJcbiAgICAgKiBAZGVmYXVsdCA1XHJcbiAgICAgKi9cclxuICAgIG1heERpc3BsYXlEZXB0aD86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBwcmVzZW50KCkgbWV0b2R1bmRhIGfDtnN0ZXJpbGVjZWsgbWFrc2ltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuXHJcbiAgICAgKiBVenVuIEpTT04nbGFyxLFuIGvEsXNhbHTEsWxtYXPEsSBpw6dpbiBrdWxsYW7EsWzEsXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IE1heGltdW0gY2hhcmFjdGVyIGNvdW50IHRvIGJlIHNob3duIGluIHByZXNlbnQoKSBtZXRob2QuXHJcbiAgICAgKiBVc2VkIGZvciB0cnVuY2F0aW5nIGxvbmcgSlNPTnMuXHJcbiAgICAgKlxyXG4gICAgICogQGRlZmF1bHQgMTAwXHJcbiAgICAgKi9cclxuICAgIG1heERpc3BsYXlMZW5ndGg/OiBudW1iZXI7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogS2FybWHFn8SxayBuZXNuZSB2ZSBkaW5hbWlrIHZlcmkgeWFwxLFsYXLEsW7EsSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cclxuICpcclxuICogQnUgc8SxbsSxZiDFn3Ugw7Z6ZWxsaWtsZXJpIHNhxJ9sYXI6XHJcbiAqIC0gKipZYXDEsXNhbCBWYWxpZGFzeW9uKio6IFpvZCDFn2VtYXPEsSBpbGUgSlNPTiBpw6dlcmnEn2luaW4gZG/En3J1bGFubWFzxLFcclxuICogLSAqKkRvdCBOb3RhdGlvbiBFcmnFn2ltKio6IERlcmluIHZlcmlsZXJlIGB1c2VyLmFkZHJlc3MuY2l0eWAgZm9ybWF0xLFuZGEgZXJpxZ9pbVxyXG4gKiAtICoqSW1tdXRhYmxlIEfDvG5jZWxsZW1lKio6IE9yaWppbmFsIHZlcml5aSBkZcSfacWfdGlybWVkZW4gZ8O8bmNlbGxlbWVcclxuICogLSAqKkltcG9ydC9FeHBvcnQqKjogSlNPTiBzdHJpbmcg4oaUIE9iamVjdCBkw7Zuw7zFn8O8bcO8XHJcbiAqIC0gKipHw7x2ZW5saSBQYXJzZSoqOiBIYXRhbMSxIEpTT04nbGFyxLFuIGfDvHZlbmxpIGnFn2xlbm1lc2lcclxuICpcclxuICogRU46IEZpZWxkIGNsYXNzIGZvciBtYW5hZ2luZyBjb21wbGV4IG9iamVjdHMgYW5kIGR5bmFtaWMgZGF0YSBzdHJ1Y3R1cmVzLlxyXG4gKlxyXG4gKiBUaGlzIGNsYXNzIHByb3ZpZGVzOlxyXG4gKiAtICoqU3RydWN0dXJhbCBWYWxpZGF0aW9uKio6IFZhbGlkYXRpbmcgSlNPTiBjb250ZW50IHdpdGggWm9kIHNjaGVtYVxyXG4gKiAtICoqRG90IE5vdGF0aW9uIEFjY2VzcyoqOiBBY2Nlc3NpbmcgZGVlcCBkYXRhIGluIGB1c2VyLmFkZHJlc3MuY2l0eWAgZm9ybWF0XHJcbiAqIC0gKipJbW11dGFibGUgVXBkYXRlKio6IFVwZGF0aW5nIHdpdGhvdXQgbW9kaWZ5aW5nIG9yaWdpbmFsIGRhdGFcclxuICogLSAqKkltcG9ydC9FeHBvcnQqKjogSlNPTiBzdHJpbmcg4oaUIE9iamVjdCBjb252ZXJzaW9uXHJcbiAqIC0gKipTYWZlIFBhcnNlKio6IFNhZmUgaGFuZGxpbmcgb2YgbWFsZm9ybWVkIEpTT05zXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQga3VsbGFuxLFtXHJcbiAqIGNvbnN0IG1ldGFkYXRhRmllbGQgPSBuZXcgSnNvbkZpZWxkKCdtZXRhZGF0YScsICdNZXRhZGF0YScpO1xyXG4gKiBjb25zdCBzdGF0ZSA9IG1ldGFkYXRhRmllbGQuY3JlYXRlVmFsdWUoeyB2ZXJzaW9uOiAnMS4wJyB9KTtcclxuICpcclxuICogLy8gw5Z6ZWwgc2NoZW1hIGlsZVxyXG4gKiBjb25zdCBhZGRyZXNzRmllbGQgPSBuZXcgSnNvbkZpZWxkKCdhZGRyZXNzJywgJ0FkcmVzJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxyXG4gKiAgIHNjaGVtYTogei5vYmplY3Qoe1xyXG4gKiAgICAgc3RyZWV0OiB6LnN0cmluZygpLm1pbigxKSxcclxuICogICAgIGNpdHk6IHouc3RyaW5nKCksXHJcbiAqICAgICB6aXBDb2RlOiB6LnN0cmluZygpLnJlZ2V4KC9eXFxkezV9JC8pXHJcbiAqICAgfSlcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIERvdCBub3RhdGlvbiBlcmnFn2ltXHJcbiAqIGNvbnN0IHZhbHVlID0gYWRkcmVzc0ZpZWxkLmdldFZhbHVlKHN0YXRlLnZhbHVlKCksICdjaXR5Jyk7XHJcbiAqXHJcbiAqIC8vIEltbXV0YWJsZSBnw7xuY2VsbGVtZVxyXG4gKiBjb25zdCB1cGRhdGVkID0gYWRkcmVzc0ZpZWxkLnNldFZhbHVlKHN0YXRlLnZhbHVlKCksICdjaXR5JywgJ8Swc3RhbmJ1bCcpO1xyXG4gKiBzdGF0ZS52YWx1ZS5zZXQodXBkYXRlZCk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIEpzb25GaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdqc29uJztcclxuICAgIC8qKlxyXG4gICAgICogVFI6IEpzb25GaWVsZCBjb25zdHJ1Y3Rvci4gWWFwxLFsYW5kxLFybWEgaWxlIEpTT04gYWxhbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IEpzb25GaWVsZCBjb25zdHJ1Y3Rvci4gQ3JlYXRlcyBhIEpTT04gZmllbGQgd2l0aCBjb25maWd1cmF0aW9uLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW7EsW4gYmVuemVyc2l6IHRhbsSxbWxhecSxY8Sxc8SxIC8gRU46IFVuaXF1ZSBmaWVsZCBpZGVudGlmaWVyXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogVUknZGEgZ8O2c3RlcmlsZWNlayBldGlrZXQgLyBFTjogTGFiZWwgdG8gZGlzcGxheSBpbiBVSVxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBKU09OIGFsYW4geWFwxLFsYW5kxLFybWFzxLEgLyBFTjogSlNPTiBmaWVsZCBjb25maWd1cmF0aW9uXHJcbiAgICAgKi9cclxuICAgIGNvbnN0cnVjdG9yKFxyXG4gICAgICAgIG5hbWU6IHN0cmluZyxcclxuICAgICAgICBsYWJlbDogc3RyaW5nLFxyXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSBjb25maWc6IEpzb25GaWVsZENvbmZpZyA9IHt9XHJcbiAgICApIHtcclxuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBKU09OIHZlcmlzaSBpw6dpbiBab2QgZG/En3J1bGFtYSDFn2VtYXPEsW7EsSBvbHXFn3R1cnVyLlxyXG4gICAgICogQ29uZmlnJ2RlIMO2emVsIHNjaGVtYSB2YXJzYSBvbnUga3VsbGFuxLFyLCB5b2tzYSBnZW5lbCBSZWNvcmQgxZ9lbWFzxLEgZMO2bmVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIHRoZSBab2QgdmFsaWRhdGlvbiBzY2hlbWEgZm9yIEpTT04gZGF0YS5cclxuICAgICAqIFVzZXMgY3VzdG9tIHNjaGVtYSBmcm9tIGNvbmZpZyBpZiBhdmFpbGFibGUsIG90aGVyd2lzZSByZXR1cm5zIGdlbmVyaWMgUmVjb3JkIHNjaGVtYS5cclxuICAgICAqXHJcbiAgICAgKiBAcmV0dXJucyBUUjogUmVjb3JkIHRpcGkgWm9kIMWfZW1hc8SxIC8gRU46IFJlY29yZCB0eXBlIFpvZCBzY2hlbWFcclxuICAgICAqL1xyXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xyXG4gICAgICAgIC8vIFRSOiDDlnplbCBzY2hlbWEgdmFyc2Egb251IGt1bGxhblxyXG4gICAgICAgIC8vIEVOOiBVc2UgY3VzdG9tIHNjaGVtYSBpZiBleGlzdHNcclxuICAgICAgICBpZiAodGhpcy5jb25maWcuc2NoZW1hKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGN1c3RvbVNjaGVtYSA9IHRoaXMuY29uZmlnLnNjaGVtYSBhcyB6LlpvZFR5cGU8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+O1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGN1c3RvbVNjaGVtYSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogVmFyc2F5xLFsYW46IEhlcmhhbmdpIGJpciBvYmplIGthYnVsIGV0XHJcbiAgICAgICAgLy8gRU46IERlZmF1bHQ6IEFjY2VwdCBhbnkgb2JqZWN0XHJcbiAgICAgICAgY29uc3QgZGVmYXVsdFNjaGVtYSA9IHoucmVjb3JkKHoudW5rbm93bigpLCB7XHJcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGRlZmF1bHRTY2hlbWEpIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogSlNPTiBuZXNuZXNpbmkgVUknZGEgZ8O2c3RlcmlsbWVrIMO8emVyZSBzdHJpbmcgZm9ybWF0xLFuYSDDp2V2aXJpci5cclxuICAgICAqIHByZXR0eVByaW50IGF5YXLEsW5hIGfDtnJlIGZvcm1hdGxhciwgdXp1biBpw6dlcmlrbGVyaSBrxLFzYWx0xLFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyB0aGUgSlNPTiBvYmplY3QgdG8gc3RyaW5nIGZvcm1hdCBmb3IgZGlzcGxheSBpbiBVSS5cclxuICAgICAqIEZvcm1hdHMgYWNjb3JkaW5nIHRvIHByZXR0eVByaW50IHNldHRpbmcsIHRydW5jYXRlcyBsb25nIGNvbnRlbnQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgSlNPTiBkZcSfZXJpIC8gRU46IEpTT04gdmFsdWUgdG8gZGlzcGxheVxyXG4gICAgICogQHJldHVybnMgVFI6IEZvcm1hdGxhbm3EscWfIHN0cmluZyAvIEVOOiBGb3JtYXR0ZWQgc3RyaW5nXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XHJcblxyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIGNvbnN0IG1heExlbmd0aCA9IHRoaXMuY29uZmlnLm1heERpc3BsYXlMZW5ndGggPz8gMTAwO1xyXG5cclxuICAgICAgICAgICAgaWYgKHRoaXMuY29uZmlnLnByZXR0eVByaW50KSB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkodmFsdWUsIG51bGwsIDIpO1xyXG4gICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICBjb25zdCBzdHIgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XHJcblxyXG4gICAgICAgICAgICAvLyBUUjogw4dvayB1enVuc2Ega8Sxc2FsdFxyXG4gICAgICAgICAgICAvLyBFTjogVHJ1bmNhdGUgaWYgdG9vIGxvbmdcclxuICAgICAgICAgICAgaWYgKHN0ci5sZW5ndGggPiBtYXhMZW5ndGgpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiBzdHIuc3Vic3RyaW5nKDAsIG1heExlbmd0aCkgKyAnLi4uJztcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgcmV0dXJuIHN0cjtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuICdbR2XDp2Vyc2l6IEpTT05dJztcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ9hIGFrdGFyxLFtIGnDp2luIHZlcml5aSBKU09OIHN0cmluZydlIGTDtm7DvMWfdMO8csO8ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ29udmVydHMgZGF0YSB0byBKU09OIHN0cmluZyBmb3IgZXhwb3J0LlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgZGXEn2VyIC8gRU46IFZhbHVlIHRvIGV4cG9ydFxyXG4gICAgICogQHJldHVybnMgVFI6IEpTT04gc3RyaW5nIHZleWEgbnVsbCAvIEVOOiBKU09OIHN0cmluZyBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHRvRXhwb3J0KHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcclxuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IETEscWfIGtheW5ha3RhbiBnZWxlbiB2ZXJpeWkgKEltcG9ydCkgacWfbGVyLlxyXG4gICAgICogSGVtIHN0cmluZyBmb3JtYXTEsW5kYWtpIEpTT04ndSBoZW0gZGUgaGFsaWhhesSxcmRhIG9iamUgb2xhbiB2ZXJpeWkga2FidWwgZWRlci5cclxuICAgICAqIEFycmF5IGZvcm1hdMSxbmRha2kgSlNPTiBrw7ZrbGVyaW5pIHJlZGRlZGVyIChzYWRlY2UgT2JqZWN0IGthYnVsIGVkZXIpLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBQcm9jZXNzZXMgZGF0YSBmcm9tIGFuIGV4dGVybmFsIHNvdXJjZSAoSW1wb3J0KS5cclxuICAgICAqIEFjY2VwdHMgYm90aCBKU09OIGluIHN0cmluZyBmb3JtYXQgYW5kIGRhdGEgdGhhdCBpcyBhbHJlYWR5IGFuIG9iamVjdC5cclxuICAgICAqIFJlamVjdHMgSlNPTiByb290cyBpbiBBcnJheSBmb3JtYXQgKGFjY2VwdHMgb25seSBPYmplY3QpLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIGltcG9ydCB2ZXJpc2kgLyBFTjogUmF3IGltcG9ydCBkYXRhXHJcbiAgICAgKiBAcmV0dXJucyBUUjogUGFyc2UgZWRpbG1pxZ8gb2JqZSB2ZXlhIG51bGwgLyBFTjogUGFyc2VkIG9iamVjdCBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcclxuICAgICAgICBpZiAocmF3ID09IG51bGwgfHwgcmF3ID09PSAnJykgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgICAgIC8vIFRSOiBaYXRlbiBiaXIgb2JqZSBpc2UgKHZlIGFycmF5IGRlxJ9pbHNlKVxyXG4gICAgICAgIC8vIEVOOiBJZiBhbHJlYWR5IGFuIG9iamVjdCAoYW5kIG5vdCBhbiBhcnJheSlcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkocmF3KSkge1xyXG4gICAgICAgICAgICByZXR1cm4gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IEpTT04gc3RyaW5nIHBhcnNlIGRlbmVtZXNpXHJcbiAgICAgICAgLy8gRU46IEpTT04gc3RyaW5nIHBhcnNlIGF0dGVtcHRcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcclxuICAgICAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KTtcclxuICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgcGFyc2VkID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShwYXJzZWQpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHBhcnNlZDtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgfSBjYXRjaCB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWZXJpeWkgY29uZmlnIGnDp2luZGUgdGFuxLFtbGFuYW4gw7Z6ZWwgxZ9lbWF5YSAodmFyc2EpIGfDtnJlIGRvxJ9ydWxhci5cclxuICAgICAqIFRleHQgZWRpdG9yJ2Rla2kgYW5sxLFrIGRlxJ9pxZ9pa2xpa2xlcmkga29udHJvbCBldG1layBpw6dpbiBrdWxsYW7EsWzEsXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFZhbGlkYXRlcyBkYXRhIGFnYWluc3QgdGhlIGN1c3RvbSBzY2hlbWEgZGVmaW5lZCBpbiBjb25maWcgKGlmIGFueSkuXHJcbiAgICAgKiBVc2VkIHRvIGNoZWNrIGluc3RhbnQgY2hhbmdlcyBpbiB0aGUgdGV4dCBlZGl0b3IuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEtvbnRyb2wgZWRpbGVjZWsgdmVyaSAvIEVOOiBEYXRhIHRvIGNoZWNrXHJcbiAgICAgKiBAcmV0dXJucyBUUjogVmFsaWRhc3lvbiBzb251Y3UgdmUgdmFyc2EgaGF0YSBtZXNhasSxIC8gRU46IFZhbGlkYXRpb24gcmVzdWx0IGFuZCBlcnJvciBtZXNzYWdlIGlmIGFueVxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiBjb25zdCByZXN1bHQgPSBqc29uRmllbGQudmFsaWRhdGVKc29uKHVzZXJEYXRhKTtcclxuICAgICAqIGlmICghcmVzdWx0LnZhbGlkKSB7XHJcbiAgICAgKiAgIGNvbnNvbGUuZXJyb3IocmVzdWx0LmVycm9yKTtcclxuICAgICAqIH1cclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICB2YWxpZGF0ZUpzb24odmFsdWU6IHVua25vd24pOiB7IHZhbGlkOiBib29sZWFuOyBlcnJvcj86IHN0cmluZyB9IHtcclxuICAgICAgICBpZiAodGhpcy5jb25maWcuc2NoZW1hKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuY29uZmlnLnNjaGVtYS5zYWZlUGFyc2UodmFsdWUpO1xyXG4gICAgICAgICAgICBpZiAoIXJlc3VsdC5zdWNjZXNzKSB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICAgICAgICAgIHZhbGlkOiBmYWxzZSxcclxuICAgICAgICAgICAgICAgICAgICBlcnJvcjogcmVzdWx0LmVycm9yLmVycm9yc1swXT8ubWVzc2FnZSA/PyAnR2XDp2Vyc2l6IEpTT04geWFwxLFzxLEnLFxyXG4gICAgICAgICAgICAgICAgfTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4geyB2YWxpZDogdHJ1ZSB9O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJpciBzdHJpbmcnaSBnw7x2ZW5saSBiaXIgxZ9la2lsZGUgSlNPTiBvYmplc2luZSBwYXJzZSBlZGVyLlxyXG4gICAgICogQXJyYXkgdmV5YSBQcmltaXRpdmUgdGlwbGVyaSByZWRkZWRlciwgc2FkZWNlIE9iamVjdCB5YXDEsXPEsW7EsSBrYWJ1bCBlZGVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBTYWZlbHkgcGFyc2VzIGEgc3RyaW5nIGludG8gYSBKU09OIG9iamVjdC5cclxuICAgICAqIFJlamVjdHMgQXJyYXkgb3IgUHJpbWl0aXZlIHR5cGVzLCBhY2NlcHRzIG9ubHkgT2JqZWN0IHN0cnVjdHVyZS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gc3RyIC0gVFI6IFBhcnNlIGVkaWxlY2VrIEpTT04gc3RyaW5nIC8gRU46IEpTT04gc3RyaW5nIHRvIHBhcnNlXHJcbiAgICAgKiBAcmV0dXJucyBUUjogUGFyc2Ugc29udWN1IHZlIHZhcnNhIGhhdGEgLyBFTjogUGFyc2UgcmVzdWx0IGFuZCBlcnJvciBpZiBhbnlcclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogY29uc3QgeyB2YWx1ZSwgZXJyb3IgfSA9IGpzb25GaWVsZC5wYXJzZUpzb25TdHJpbmcoJ3tcIm5hbWVcIjogXCJ0ZXN0XCJ9Jyk7XHJcbiAgICAgKiBpZiAoZXJyb3IpIHtcclxuICAgICAqICAgY29uc29sZS5lcnJvcihlcnJvcik7XHJcbiAgICAgKiB9IGVsc2Uge1xyXG4gICAgICogICBzdGF0ZS52YWx1ZS5zZXQodmFsdWUhKTtcclxuICAgICAqIH1cclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBwYXJzZUpzb25TdHJpbmcoc3RyOiBzdHJpbmcpOiB7IHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGw7IGVycm9yPzogc3RyaW5nIH0ge1xyXG4gICAgICAgIHRyeSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2Uoc3RyKTtcclxuICAgICAgICAgICAgaWYgKHR5cGVvZiBwYXJzZWQgIT09ICdvYmplY3QnIHx8IEFycmF5LmlzQXJyYXkocGFyc2VkKSkge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIHsgdmFsdWU6IG51bGwsIGVycm9yOiAnSlNPTiBiaXIgb2JqZSBvbG1hbMSxJyB9O1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIHJldHVybiB7IHZhbHVlOiBwYXJzZWQgfTtcclxuICAgICAgICB9IGNhdGNoIHtcclxuICAgICAgICAgICAgcmV0dXJuIHsgdmFsdWU6IG51bGwsIGVycm9yOiAnR2XDp2Vyc2l6IEpTT04gZm9ybWF0xLEnIH07XHJcbiAgICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERvdCBub3RhdGlvbiBrdWxsYW5hcmFrIGRlcmluIHZlcmkgb2t1ci5cclxuICAgICAqIMOWcm46IGdldFZhbHVlKGRhdGEsICd1c2VyLmFkZHJlc3MuY2l0eScpXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJlYWRzIGRlZXAgZGF0YSB1c2luZyBkb3Qgbm90YXRpb24uXHJcbiAgICAgKiBFLmcuLCBnZXRWYWx1ZShkYXRhLCAndXNlci5hZGRyZXNzLmNpdHknKVxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBvYmogLSBUUjogS2F5bmFrIG9iamUgLyBFTjogU291cmNlIG9iamVjdFxyXG4gICAgICogQHBhcmFtIHBhdGggLSBUUjogRXJpxZ9pbSB5b2x1ICjDtnJuOiAnYS5iLmMnKSAvIEVOOiBBY2Nlc3MgcGF0aCAoZS5nLiwgJ2EuYi5jJylcclxuICAgICAqIEByZXR1cm5zIFRSOiBCdWx1bmFuIGRlxJ9lciB2ZXlhIHVuZGVmaW5lZCAvIEVOOiBGb3VuZCB2YWx1ZSBvciB1bmRlZmluZWRcclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogY29uc3QgdXNlciA9IHsgcHJvZmlsZTogeyBuYW1lOiAnSm9obicsIGFkZHJlc3M6IHsgY2l0eTogJ05ZQycgfSB9IH07XHJcbiAgICAgKiBjb25zdCBjaXR5ID0ganNvbkZpZWxkLmdldFZhbHVlKHVzZXIsICdwcm9maWxlLmFkZHJlc3MuY2l0eScpO1xyXG4gICAgICogLy8gY2l0eSA9ICdOWUMnXHJcbiAgICAgKiBgYGBcclxuICAgICAqL1xyXG4gICAgZ2V0VmFsdWU8VD4ob2JqOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwsIHBhdGg6IHN0cmluZyk6IFQgfCB1bmRlZmluZWQge1xyXG4gICAgICAgIGlmICghb2JqKSByZXR1cm4gdW5kZWZpbmVkO1xyXG5cclxuICAgICAgICBjb25zdCBrZXlzID0gcGF0aC5zcGxpdCgnLicpO1xyXG4gICAgICAgIGxldCBjdXJyZW50OiB1bmtub3duID0gb2JqO1xyXG5cclxuICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBrZXlzKSB7XHJcbiAgICAgICAgICAgIGlmIChjdXJyZW50ID09IG51bGwgfHwgdHlwZW9mIGN1cnJlbnQgIT09ICdvYmplY3QnKSB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGN1cnJlbnQgPSAoY3VycmVudCBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilba2V5XTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBjdXJyZW50IGFzIFQ7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRG90IG5vdGF0aW9uIGt1bGxhbmFyYWsgdmVyaXlpIGfDvG5jZWxsZXIgdmUgWUVOxLAgYmlyIG9iamUgZMO2bmTDvHLDvHIgKEltbXV0YWJsZSkuXHJcbiAgICAgKiBPcmlqaW5hbCBvYmpleWkgZGXEn2nFn3Rpcm1leiwgQW5ndWxhciBPblB1c2ggc3RyYXRlamlzaSBpbGUgdXl1bWx1ZHVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBVcGRhdGVzIGRhdGEgdXNpbmcgZG90IG5vdGF0aW9uIGFuZCByZXR1cm5zIGEgTkVXIG9iamVjdCAoSW1tdXRhYmxlKS5cclxuICAgICAqIERvZXMgbm90IG1vZGlmeSB0aGUgb3JpZ2luYWwgb2JqZWN0LCBjb21wYXRpYmxlIHdpdGggQW5ndWxhciBPblB1c2ggc3RyYXRlZ3kuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIG9iaiAtIFRSOiBLYXluYWsgb2JqZSAvIEVOOiBTb3VyY2Ugb2JqZWN0XHJcbiAgICAgKiBAcGFyYW0gcGF0aCAtIFRSOiBHw7xuY2VsbGVuZWNlayB5b2wgLyBFTjogUGF0aCB0byB1cGRhdGVcclxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBZZW5pIGRlxJ9lciAvIEVOOiBOZXcgdmFsdWVcclxuICAgICAqIEByZXR1cm5zIFRSOiBHw7xuY2VsbGVubWnFnyB5ZW5pIG9iamUgLyBFTjogVXBkYXRlZCBuZXcgb2JqZWN0XHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIGNvbnN0IHVzZXIgPSB7IG5hbWU6ICdKb2huJywgYWRkcmVzczogeyBjaXR5OiAnTllDJyB9IH07XHJcbiAgICAgKiBjb25zdCB1cGRhdGVkID0ganNvbkZpZWxkLnNldFZhbHVlKHVzZXIsICdhZGRyZXNzLmNpdHknLCAnTEEnKTtcclxuICAgICAqIC8vIHVwZGF0ZWQgPSB7IG5hbWU6ICdKb2huJywgYWRkcmVzczogeyBjaXR5OiAnTEEnIH0gfVxyXG4gICAgICogLy8gdXNlciBkZcSfacWfbWVkaSAoaW1tdXRhYmxlKVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIHNldFZhbHVlKFxyXG4gICAgICAgIG9iajogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsLFxyXG4gICAgICAgIHBhdGg6IHN0cmluZyxcclxuICAgICAgICB2YWx1ZTogdW5rbm93blxyXG4gICAgKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4ge1xyXG4gICAgICAgIGNvbnN0IHJlc3VsdCA9IHsgLi4uKG9iaiA/PyB7fSkgfTtcclxuICAgICAgICBjb25zdCBrZXlzID0gcGF0aC5zcGxpdCgnLicpO1xyXG4gICAgICAgIGxldCBjdXJyZW50OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHJlc3VsdDtcclxuXHJcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBrZXlzLmxlbmd0aCAtIDE7IGkrKykge1xyXG4gICAgICAgICAgICBjb25zdCBrZXkgPSBrZXlzW2ldO1xyXG4gICAgICAgICAgICAvLyBUUjogWW9sIHlva3NhIHZleWEgb2JqZSBkZcSfaWxzZSB5ZW5pIG9iamUgb2x1xZ90dXJcclxuICAgICAgICAgICAgLy8gRU46IENyZWF0ZSBuZXcgb2JqZWN0IGlmIHBhdGggZG9lc24ndCBleGlzdCBvciBub3QgYW4gb2JqZWN0XHJcbiAgICAgICAgICAgIGlmICghKGtleSBpbiBjdXJyZW50KSB8fCB0eXBlb2YgY3VycmVudFtrZXldICE9PSAnb2JqZWN0Jykge1xyXG4gICAgICAgICAgICAgICAgY3VycmVudFtrZXldID0ge307XHJcbiAgICAgICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgICAgICAvLyBUUjogU2hhbGxvdyBjb3B5IGlsZSByZWZlcmFuc8SxIGtvcGFyIChJbW11dGFiaWxpdHkpXHJcbiAgICAgICAgICAgICAgICAvLyBFTjogQnJlYWsgcmVmZXJlbmNlIHdpdGggc2hhbGxvdyBjb3B5IChJbW11dGFiaWxpdHkpXHJcbiAgICAgICAgICAgICAgICBjdXJyZW50W2tleV0gPSB7IC4uLihjdXJyZW50W2tleV0gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIH07XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgY3VycmVudCA9IGN1cnJlbnRba2V5XSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGN1cnJlbnRba2V5c1trZXlzLmxlbmd0aCAtIDFdXSA9IHZhbHVlO1xyXG4gICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogT2JqZW5pbiBlbiDDvHN0IHNldml5ZWRla2kgYW5haHRhcmxhcsSxbsSxIGxpc3RlbGVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBMaXN0cyB0aGUgdG9wLWxldmVsIGtleXMgb2YgdGhlIG9iamVjdC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gb2JqIC0gVFI6IEtheW5hayBvYmplIC8gRU46IFNvdXJjZSBvYmplY3RcclxuICAgICAqIEByZXR1cm5zIFRSOiBBbmFodGFyIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBrZXlzXHJcbiAgICAgKi9cclxuICAgIGdldEtleXMob2JqOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwpOiBzdHJpbmdbXSB7XHJcbiAgICAgICAgaWYgKCFvYmopIHJldHVybiBbXTtcclxuICAgICAgICByZXR1cm4gT2JqZWN0LmtleXMob2JqKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsGtpIEpTT04gb2JqZXNpbmkgZGVyaW4ga2FyxZ/EsWxhxZ90xLFyxLFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBEZWVwIGNvbXBhcmVzIHR3byBKU09OIG9iamVjdHMuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGEgLSBUUjogxLBsayBvYmplIC8gRU46IEZpcnN0IG9iamVjdFxyXG4gICAgICogQHBhcmFtIGIgLSBUUjogxLBraW5jaSBvYmplIC8gRU46IFNlY29uZCBvYmplY3RcclxuICAgICAqIEByZXR1cm5zIFRSOiBFxZ9pdCBpc2UgdHJ1ZSAvIEVOOiBUcnVlIGlmIGVxdWFsXHJcbiAgICAgKi9cclxuICAgIGlzRXF1YWwoXHJcbiAgICAgICAgYTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsLFxyXG4gICAgICAgIGI6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbFxyXG4gICAgKTogYm9vbGVhbiB7XHJcbiAgICAgICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KGEpID09PSBKU09OLnN0cmluZ2lmeShiKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBKU09OIG9iamVzaW5pbiBkZXJpbiBrb3B5YXPEsW7EsSBvbHXFn3R1cnVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIGEgZGVlcCBjb3B5IG9mIHRoZSBKU09OIG9iamVjdC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gb2JqIC0gVFI6IEtvcHlhbGFuYWNhayBvYmplIC8gRU46IE9iamVjdCB0byBjb3B5XHJcbiAgICAgKiBAcmV0dXJucyBUUjogRGVyaW4ga29weWEgLyBFTjogRGVlcCBjb3B5XHJcbiAgICAgKi9cclxuICAgIGNsb25lKG9iajogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcclxuICAgICAgICBpZiAob2JqID09IG51bGwpIHJldHVybiBudWxsO1xyXG4gICAgICAgIHJldHVybiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG9iaikpO1xyXG4gICAgfVxyXG59Il19