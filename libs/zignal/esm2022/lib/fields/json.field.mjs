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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoianNvbi5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2pzb24uZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUEwRnpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0EwQ0c7QUFDSCxNQUFNLE9BQU8sU0FBVSxTQUFRLFNBQWtDO0lBY3pDO0lBYlgsSUFBSSxHQUFHLE1BQU0sQ0FBQztJQUN2Qjs7Ozs7Ozs7T0FRRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxTQUEwQixFQUFFO1FBRTVDLEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRlgsV0FBTSxHQUFOLE1BQU0sQ0FBc0I7SUFHaEQsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsTUFBTTtRQUNGLG1DQUFtQztRQUNuQyxrQ0FBa0M7UUFDbEMsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sRUFBRSxDQUFDO1lBQ3JCLE1BQU0sWUFBWSxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsTUFBNEMsQ0FBQztZQUM5RSxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxDQUFDLENBQUM7UUFDNUMsQ0FBQztRQUVELDZDQUE2QztRQUM3QyxpQ0FBaUM7UUFDakMsTUFBTSxhQUFhLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsT0FBTyxFQUFFLEVBQUU7WUFDeEMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxJQUFJLENBQUMsYUFBYSxDQUFDLGFBQWEsQ0FBdUMsQ0FBQztJQUNuRixDQUFDO0lBRUQ7Ozs7Ozs7OztPQVNHO0lBQ00sT0FBTyxDQUFDLEtBQXFDO1FBQ2xELElBQUksS0FBSyxJQUFJLElBQUk7WUFBRSxPQUFPLEdBQUcsQ0FBQztRQUU5QixJQUFJLENBQUM7WUFDRCxNQUFNLFNBQVMsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLGdCQUFnQixJQUFJLEdBQUcsQ0FBQztZQUV0RCxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsV0FBVyxFQUFFLENBQUM7Z0JBQzFCLE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLEVBQUUsSUFBSSxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQzFDLENBQUM7WUFFRCxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxDQUFDO1lBRWxDLHdCQUF3QjtZQUN4QiwyQkFBMkI7WUFDM0IsSUFBSSxHQUFHLENBQUMsTUFBTSxHQUFHLFNBQVMsRUFBRSxDQUFDO2dCQUN6QixPQUFPLEdBQUcsQ0FBQyxTQUFTLENBQUMsQ0FBQyxFQUFFLFNBQVMsQ0FBQyxHQUFHLEtBQUssQ0FBQztZQUMvQyxDQUFDO1lBRUQsT0FBTyxHQUFHLENBQUM7UUFDZixDQUFDO1FBQUMsTUFBTSxDQUFDO1lBQ0wsT0FBTyxpQkFBaUIsQ0FBQztRQUM3QixDQUFDO0lBQ0wsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDTSxRQUFRLENBQUMsS0FBcUM7UUFDbkQsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQy9CLElBQUksQ0FBQztZQUNELE9BQU8sSUFBSSxDQUFDLFNBQVMsQ0FBQyxLQUFLLENBQUMsQ0FBQztRQUNqQyxDQUFDO1FBQUMsTUFBTSxDQUFDO1lBQ0wsT0FBTyxJQUFJLENBQUM7UUFDaEIsQ0FBQztJQUNMLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssRUFBRTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBRTNDLDRDQUE0QztRQUM1Qyw4Q0FBOEM7UUFDOUMsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLElBQUksQ0FBQyxLQUFLLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxFQUFFLENBQUM7WUFDakQsT0FBTyxHQUE4QixDQUFDO1FBQzFDLENBQUM7UUFFRCxpQ0FBaUM7UUFDakMsZ0NBQWdDO1FBQ2hDLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxFQUFFLENBQUM7WUFDMUIsSUFBSSxDQUFDO2dCQUNELE1BQU0sTUFBTSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7Z0JBQy9CLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLENBQUMsS0FBSyxDQUFDLE9BQU8sQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDO29CQUN2RCxPQUFPLE1BQU0sQ0FBQztnQkFDbEIsQ0FBQztZQUNMLENBQUM7WUFBQyxNQUFNLENBQUM7Z0JBQ0wsT0FBTyxJQUFJLENBQUM7WUFDaEIsQ0FBQztRQUNMLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQsOEVBQThFO0lBQzlFLHdCQUF3QjtJQUN4QixxQkFBcUI7SUFDckIsOEVBQThFO0lBRTlFOzs7Ozs7Ozs7Ozs7Ozs7OztPQWlCRztJQUNILFlBQVksQ0FBQyxLQUFjO1FBQ3ZCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxNQUFNLEVBQUUsQ0FBQztZQUNyQixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7WUFDbkQsSUFBSSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQztnQkFDbEIsT0FBTztvQkFDSCxLQUFLLEVBQUUsS0FBSztvQkFDWixLQUFLLEVBQUUsTUFBTSxDQUFDLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUUsT0FBTyxJQUFJLHNCQUFzQjtpQkFDbkUsQ0FBQztZQUNOLENBQUM7UUFDTCxDQUFDO1FBQ0QsT0FBTyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsQ0FBQztJQUMzQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0FtQkc7SUFDSCxlQUFlLENBQUMsR0FBVztRQUN2QixJQUFJLENBQUM7WUFDRCxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxDQUFDO1lBQy9CLElBQUksT0FBTyxNQUFNLEtBQUssUUFBUSxJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQztnQkFDdEQsT0FBTyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLHNCQUFzQixFQUFFLENBQUM7WUFDMUQsQ0FBQztZQUNELE9BQU8sRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLENBQUM7UUFDN0IsQ0FBQztRQUFDLE1BQU0sQ0FBQztZQUNMLE9BQU8sRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUssRUFBRSx1QkFBdUIsRUFBRSxDQUFDO1FBQzNELENBQUM7SUFDTCxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7Ozs7O09BaUJHO0lBQ0gsUUFBUSxDQUFJLEdBQW1DLEVBQUUsSUFBWTtRQUN6RCxJQUFJLENBQUMsR0FBRztZQUFFLE9BQU8sU0FBUyxDQUFDO1FBRTNCLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDN0IsSUFBSSxPQUFPLEdBQVksR0FBRyxDQUFDO1FBRTNCLEtBQUssTUFBTSxHQUFHLElBQUksSUFBSSxFQUFFLENBQUM7WUFDckIsSUFBSSxPQUFPLElBQUksSUFBSSxJQUFJLE9BQU8sT0FBTyxLQUFLLFFBQVEsRUFBRSxDQUFDO2dCQUNqRCxPQUFPLFNBQVMsQ0FBQztZQUNyQixDQUFDO1lBQ0QsT0FBTyxHQUFJLE9BQW1DLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEQsQ0FBQztRQUVELE9BQU8sT0FBWSxDQUFDO0lBQ3hCLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OztPQW1CRztJQUNILFFBQVEsQ0FDSixHQUFtQyxFQUNuQyxJQUFZLEVBQ1osS0FBYztRQUVkLE1BQU0sTUFBTSxHQUFHLEVBQUUsR0FBRyxDQUFDLEdBQUcsSUFBSSxFQUFFLENBQUMsRUFBRSxDQUFDO1FBQ2xDLE1BQU0sSUFBSSxHQUFHLElBQUksQ0FBQyxLQUFLLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDN0IsSUFBSSxPQUFPLEdBQTRCLE1BQU0sQ0FBQztRQUU5QyxLQUFLLElBQUksQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLEdBQUcsSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDLEVBQUUsQ0FBQyxFQUFFLEVBQUUsQ0FBQztZQUN2QyxNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsQ0FBQyxDQUFDLENBQUM7WUFDcEIsb0RBQW9EO1lBQ3BELCtEQUErRDtZQUMvRCxJQUFJLENBQUMsQ0FBQyxHQUFHLElBQUksT0FBTyxDQUFDLElBQUksT0FBTyxPQUFPLENBQUMsR0FBRyxDQUFDLEtBQUssUUFBUSxFQUFFLENBQUM7Z0JBQ3hELE9BQU8sQ0FBQyxHQUFHLENBQUMsR0FBRyxFQUFFLENBQUM7WUFDdEIsQ0FBQztpQkFBTSxDQUFDO2dCQUNKLHNEQUFzRDtnQkFDdEQsdURBQXVEO2dCQUN2RCxPQUFPLENBQUMsR0FBRyxDQUFDLEdBQUcsRUFBRSxHQUFJLE9BQU8sQ0FBQyxHQUFHLENBQTZCLEVBQUUsQ0FBQztZQUNwRSxDQUFDO1lBQ0QsT0FBTyxHQUFHLE9BQU8sQ0FBQyxHQUFHLENBQTRCLENBQUM7UUFDdEQsQ0FBQztRQUVELE9BQU8sQ0FBQyxJQUFJLENBQUMsSUFBSSxDQUFDLE1BQU0sR0FBRyxDQUFDLENBQUMsQ0FBQyxHQUFHLEtBQUssQ0FBQztRQUN2QyxPQUFPLE1BQU0sQ0FBQztJQUNsQixDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILE9BQU8sQ0FBQyxHQUFtQztRQUN2QyxJQUFJLENBQUMsR0FBRztZQUFFLE9BQU8sRUFBRSxDQUFDO1FBQ3BCLE9BQU8sTUFBTSxDQUFDLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQztJQUM1QixDQUFDO0lBRUQ7Ozs7Ozs7O09BUUc7SUFDSCxPQUFPLENBQ0gsQ0FBaUMsRUFDakMsQ0FBaUM7UUFFakMsT0FBTyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxLQUFLLElBQUksQ0FBQyxTQUFTLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDbkQsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDSCxLQUFLLENBQUMsR0FBbUM7UUFDckMsSUFBSSxHQUFHLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBQzdCLE9BQU8sSUFBSSxDQUFDLEtBQUssQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUM7SUFDM0MsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogSlNPTi9PYmplY3QgdGlwaW5kZSB2ZXJpbGVyaSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cbiAqIEthcm1hxZ/EsWssIGnDpyBpw6dlIHZlcmkgeWFwxLFsYXLEsW7EsSBmb3JtIGnDp2luZGUga3VsbGFubWFrIGnDp2luIGlkZWFsZGlyLlxuICogWm9kIGlsZSB5YXDEsXNhbCB2YWxpZGFzeW9uLCBkb3Qtbm90YXRpb24gZXJpxZ9pbSB2ZSBpbW11dGFibGUgZ8O8bmNlbGxlbWUgc2HEn2xhci5cbiAqXG4gKiBFTjogRmllbGQgY2xhc3MgZm9yIG1hbmFnaW5nIEpTT04vT2JqZWN0IHR5cGUgZGF0YS5cbiAqIElkZWFsIGZvciB1c2luZyBjb21wbGV4LCBuZXN0ZWQgZGF0YSBzdHJ1Y3R1cmVzIHdpdGhpbiBmb3Jtcy5cbiAqIFByb3ZpZGVzIHN0cnVjdHVyYWwgdmFsaWRhdGlvbiB3aXRoIFpvZCwgZG90LW5vdGF0aW9uIGFjY2VzcywgYW5kIGltbXV0YWJsZSB1cGRhdGVzLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBKc29uRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIGFyYXnDvHrDvC5cbiAqIEpTT04gdmVyaXNpbmluIHlhcMSxc2FsIGRvxJ9ydWxhbWFzxLEgdmUgZ8O2csO8bnTDvGxlbWUgc2XDp2VuZWtsZXJpbmkgdGFuxLFtbGFyLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIGludGVyZmFjZSBmb3IgSnNvbkZpZWxkLlxuICogRGVmaW5lcyBzdHJ1Y3R1cmFsIHZhbGlkYXRpb24gYW5kIGRpc3BsYXkgb3B0aW9ucyBmb3IgSlNPTiBkYXRhLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBjb25zdCBjb25maWc6IEpzb25GaWVsZENvbmZpZyA9IHtcbiAqICAgcmVxdWlyZWQ6IHRydWUsXG4gKiAgIHNjaGVtYTogei5vYmplY3Qoe1xuICogICAgIG5hbWU6IHouc3RyaW5nKCksXG4gKiAgICAgYWdlOiB6Lm51bWJlcigpXG4gKiAgIH0pLFxuICogICBwcmV0dHlQcmludDogdHJ1ZSxcbiAqICAgbWF4RGlzcGxheURlcHRoOiAzXG4gKiB9O1xuICogYGBgXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgSnNvbkZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiBKU09OIGnDp2VyacSfaW5pIGRvxJ9ydWxhbWFrIGnDp2luIGt1bGxhbsSxbGFjYWsgw7Z6ZWwgWm9kIMWfZW1hc8SxLlxuICAgICAqIEXEn2VyIGJlbGlydGlsbWV6c2UsIGhlcmhhbmdpIGJpciBnZcOnZXJsaSBvYmplIGthYnVsIGVkaWxpci5cbiAgICAgKlxuICAgICAqIEVOOiBDdXN0b20gWm9kIHNjaGVtYSB1c2VkIHRvIHZhbGlkYXRlIEpTT04gY29udGVudC5cbiAgICAgKiBJZiBub3Qgc3BlY2lmaWVkLCBhbnkgdmFsaWQgb2JqZWN0IGlzIGFjY2VwdGVkLlxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogc2NoZW1hOiB6Lm9iamVjdCh7XG4gICAgICogICBhZGRyZXNzOiB6Lm9iamVjdCh7XG4gICAgICogICAgIHN0cmVldDogei5zdHJpbmcoKSxcbiAgICAgKiAgICAgY2l0eTogei5zdHJpbmcoKVxuICAgICAqICAgfSlcbiAgICAgKiB9KVxuICAgICAqIGBgYFxuICAgICAqL1xuICAgIHNjaGVtYT86IHouWm9kVHlwZTx1bmtub3duPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBHw7Zyw7xudMO8bGVtZSBzxLFyYXPEsW5kYSBKU09OJ3VuIG9rdW5hYmlsaXIgZm9ybWF0dGEgb2x1cCBvbG1heWFjYcSfxLEuXG4gICAgICogdHJ1ZSBpc2UgZ2lyaW50aWxpIChpbmRlbnRlZCkgZ8O2c3RlcmltIHlhcMSxbMSxci5cbiAgICAgKlxuICAgICAqIEVOOiBXaGV0aGVyIHRoZSBKU09OIHNob3VsZCBiZSBpbiByZWFkYWJsZSBmb3JtYXQgZHVyaW5nIGRpc3BsYXkuXG4gICAgICogSWYgdHJ1ZSwgaW5kZW50ZWQgZGlzcGxheSBpcyB1c2VkLlxuICAgICAqXG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBwcmV0dHlQcmludD86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogSlNPTiBnw7ZzdGVyaW1pbmluIG1ha3NpbXVtIGRlcmlubGlrIHPEsW7EsXLEsS5cbiAgICAgKiBEZXJpbiBuZXNuZWxlcmluIFVJIHBlcmZvcm1hbnPEsW7EsSBldGtpbGVtZW1lc2kgacOnaW4ga3VsbGFuxLFsxLFyLlxuICAgICAqXG4gICAgICogRU46IE1heGltdW0gZGVwdGggbGltaXQgZm9yIEpTT04gZGlzcGxheS5cbiAgICAgKiBVc2VkIHRvIHByZXZlbnQgZGVlcCBvYmplY3RzIGZyb20gYWZmZWN0aW5nIFVJIHBlcmZvcm1hbmNlLlxuICAgICAqXG4gICAgICogQGRlZmF1bHQgNVxuICAgICAqL1xuICAgIG1heERpc3BsYXlEZXB0aD86IG51bWJlcjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBwcmVzZW50KCkgbWV0b2R1bmRhIGfDtnN0ZXJpbGVjZWsgbWFrc2ltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuXG4gICAgICogVXp1biBKU09OJ2xhcsSxbiBrxLFzYWx0xLFsbWFzxLEgacOnaW4ga3VsbGFuxLFsxLFyLlxuICAgICAqXG4gICAgICogRU46IE1heGltdW0gY2hhcmFjdGVyIGNvdW50IHRvIGJlIHNob3duIGluIHByZXNlbnQoKSBtZXRob2QuXG4gICAgICogVXNlZCBmb3IgdHJ1bmNhdGluZyBsb25nIEpTT05zLlxuICAgICAqXG4gICAgICogQGRlZmF1bHQgMTAwXG4gICAgICovXG4gICAgbWF4RGlzcGxheUxlbmd0aD86IG51bWJlcjtcbn1cblxuLyoqXG4gKiBUUjogS2FybWHFn8SxayBuZXNuZSB2ZSBkaW5hbWlrIHZlcmkgeWFwxLFsYXLEsW7EsSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cbiAqXG4gKiBCdSBzxLFuxLFmIMWfdSDDtnplbGxpa2xlcmkgc2HEn2xhcjpcbiAqIC0gKipZYXDEsXNhbCBWYWxpZGFzeW9uKio6IFpvZCDFn2VtYXPEsSBpbGUgSlNPTiBpw6dlcmnEn2luaW4gZG/En3J1bGFubWFzxLFcbiAqIC0gKipEb3QgTm90YXRpb24gRXJpxZ9pbSoqOiBEZXJpbiB2ZXJpbGVyZSBgdXNlci5hZGRyZXNzLmNpdHlgIGZvcm1hdMSxbmRhIGVyacWfaW1cbiAqIC0gKipJbW11dGFibGUgR8O8bmNlbGxlbWUqKjogT3JpamluYWwgdmVyaXlpIGRlxJ9pxZ90aXJtZWRlbiBnw7xuY2VsbGVtZVxuICogLSAqKkltcG9ydC9FeHBvcnQqKjogSlNPTiBzdHJpbmcg4oaUIE9iamVjdCBkw7Zuw7zFn8O8bcO8XG4gKiAtICoqR8O8dmVubGkgUGFyc2UqKjogSGF0YWzEsSBKU09OJ2xhcsSxbiBnw7x2ZW5saSBpxZ9sZW5tZXNpXG4gKlxuICogRU46IEZpZWxkIGNsYXNzIGZvciBtYW5hZ2luZyBjb21wbGV4IG9iamVjdHMgYW5kIGR5bmFtaWMgZGF0YSBzdHJ1Y3R1cmVzLlxuICpcbiAqIFRoaXMgY2xhc3MgcHJvdmlkZXM6XG4gKiAtICoqU3RydWN0dXJhbCBWYWxpZGF0aW9uKio6IFZhbGlkYXRpbmcgSlNPTiBjb250ZW50IHdpdGggWm9kIHNjaGVtYVxuICogLSAqKkRvdCBOb3RhdGlvbiBBY2Nlc3MqKjogQWNjZXNzaW5nIGRlZXAgZGF0YSBpbiBgdXNlci5hZGRyZXNzLmNpdHlgIGZvcm1hdFxuICogLSAqKkltbXV0YWJsZSBVcGRhdGUqKjogVXBkYXRpbmcgd2l0aG91dCBtb2RpZnlpbmcgb3JpZ2luYWwgZGF0YVxuICogLSAqKkltcG9ydC9FeHBvcnQqKjogSlNPTiBzdHJpbmcg4oaUIE9iamVjdCBjb252ZXJzaW9uXG4gKiAtICoqU2FmZSBQYXJzZSoqOiBTYWZlIGhhbmRsaW5nIG9mIG1hbGZvcm1lZCBKU09Oc1xuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBCYXNpdCBrdWxsYW7EsW1cbiAqIGNvbnN0IG1ldGFkYXRhRmllbGQgPSBuZXcgSnNvbkZpZWxkKCdtZXRhZGF0YScsICdNZXRhZGF0YScpO1xuICogY29uc3Qgc3RhdGUgPSBtZXRhZGF0YUZpZWxkLmNyZWF0ZVZhbHVlKHsgdmVyc2lvbjogJzEuMCcgfSk7XG4gKlxuICogLy8gw5Z6ZWwgc2NoZW1hIGlsZVxuICogY29uc3QgYWRkcmVzc0ZpZWxkID0gbmV3IEpzb25GaWVsZCgnYWRkcmVzcycsICdBZHJlcycsIHtcbiAqICAgcmVxdWlyZWQ6IHRydWUsXG4gKiAgIHNjaGVtYTogei5vYmplY3Qoe1xuICogICAgIHN0cmVldDogei5zdHJpbmcoKS5taW4oMSksXG4gKiAgICAgY2l0eTogei5zdHJpbmcoKSxcbiAqICAgICB6aXBDb2RlOiB6LnN0cmluZygpLnJlZ2V4KC9eXFxkezV9JC8pXG4gKiAgIH0pXG4gKiB9KTtcbiAqXG4gKiAvLyBEb3Qgbm90YXRpb24gZXJpxZ9pbVxuICogY29uc3QgdmFsdWUgPSBhZGRyZXNzRmllbGQuZ2V0VmFsdWUoc3RhdGUudmFsdWUoKSwgJ2NpdHknKTtcbiAqXG4gKiAvLyBJbW11dGFibGUgZ8O8bmNlbGxlbWVcbiAqIGNvbnN0IHVwZGF0ZWQgPSBhZGRyZXNzRmllbGQuc2V0VmFsdWUoc3RhdGUudmFsdWUoKSwgJ2NpdHknLCAnxLBzdGFuYnVsJyk7XG4gKiBzdGF0ZS52YWx1ZS5zZXQodXBkYXRlZCk7XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGNsYXNzIEpzb25GaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAnanNvbic7XG4gICAgLyoqXG4gICAgICogVFI6IEpzb25GaWVsZCBjb25zdHJ1Y3Rvci4gWWFwxLFsYW5kxLFybWEgaWxlIEpTT04gYWxhbsSxIG9sdcWfdHVydXIuXG4gICAgICpcbiAgICAgKiBFTjogSnNvbkZpZWxkIGNvbnN0cnVjdG9yLiBDcmVhdGVzIGEgSlNPTiBmaWVsZCB3aXRoIGNvbmZpZ3VyYXRpb24uXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsSAvIEVOOiBVbmlxdWUgZmllbGQgaWRlbnRpZmllclxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBVSSdkYSBnw7ZzdGVyaWxlY2VrIGV0aWtldCAvIEVOOiBMYWJlbCB0byBkaXNwbGF5IGluIFVJXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBKU09OIGFsYW4geWFwxLFsYW5kxLFybWFzxLEgLyBFTjogSlNPTiBmaWVsZCBjb25maWd1cmF0aW9uXG4gICAgICovXG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIG5hbWU6IHN0cmluZyxcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIGNvbmZpZzogSnNvbkZpZWxkQ29uZmlnID0ge31cbiAgICApIHtcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEpTT04gdmVyaXNpIGnDp2luIFpvZCBkb8SfcnVsYW1hIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXG4gICAgICogQ29uZmlnJ2RlIMO2emVsIHNjaGVtYSB2YXJzYSBvbnUga3VsbGFuxLFyLCB5b2tzYSBnZW5lbCBSZWNvcmQgxZ9lbWFzxLEgZMO2bmVyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgdGhlIFpvZCB2YWxpZGF0aW9uIHNjaGVtYSBmb3IgSlNPTiBkYXRhLlxuICAgICAqIFVzZXMgY3VzdG9tIHNjaGVtYSBmcm9tIGNvbmZpZyBpZiBhdmFpbGFibGUsIG90aGVyd2lzZSByZXR1cm5zIGdlbmVyaWMgUmVjb3JkIHNjaGVtYS5cbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBSZWNvcmQgdGlwaSBab2QgxZ9lbWFzxLEgLyBFTjogUmVjb3JkIHR5cGUgWm9kIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+IHtcbiAgICAgICAgLy8gVFI6IMOWemVsIHNjaGVtYSB2YXJzYSBvbnUga3VsbGFuXG4gICAgICAgIC8vIEVOOiBVc2UgY3VzdG9tIHNjaGVtYSBpZiBleGlzdHNcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnNjaGVtYSkge1xuICAgICAgICAgICAgY29uc3QgY3VzdG9tU2NoZW1hID0gdGhpcy5jb25maWcuc2NoZW1hIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGN1c3RvbVNjaGVtYSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogVmFyc2F5xLFsYW46IEhlcmhhbmdpIGJpciBvYmplIGthYnVsIGV0XG4gICAgICAgIC8vIEVOOiBEZWZhdWx0OiBBY2NlcHQgYW55IG9iamVjdFxuICAgICAgICBjb25zdCBkZWZhdWx0U2NoZW1hID0gei5yZWNvcmQoei51bmtub3duKCksIHtcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGRlZmF1bHRTY2hlbWEpIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj47XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEpTT04gbmVzbmVzaW5pIFVJJ2RhIGfDtnN0ZXJpbG1layDDvHplcmUgc3RyaW5nIGZvcm1hdMSxbmEgw6dldmlyaXIuXG4gICAgICogcHJldHR5UHJpbnQgYXlhcsSxbmEgZ8O2cmUgZm9ybWF0bGFyLCB1enVuIGnDp2VyaWtsZXJpIGvEsXNhbHTEsXIuXG4gICAgICpcbiAgICAgKiBFTjogQ29udmVydHMgdGhlIEpTT04gb2JqZWN0IHRvIHN0cmluZyBmb3JtYXQgZm9yIGRpc3BsYXkgaW4gVUkuXG4gICAgICogRm9ybWF0cyBhY2NvcmRpbmcgdG8gcHJldHR5UHJpbnQgc2V0dGluZywgdHJ1bmNhdGVzIGxvbmcgY29udGVudC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBHw7ZzdGVyaWxlY2VrIEpTT04gZGXEn2VyaSAvIEVOOiBKU09OIHZhbHVlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogRm9ybWF0bGFubcSxxZ8gc3RyaW5nIC8gRU46IEZvcm1hdHRlZCBzdHJpbmdcbiAgICAgKi9cbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCkgcmV0dXJuICctJztcblxuICAgICAgICB0cnkge1xuICAgICAgICAgICAgY29uc3QgbWF4TGVuZ3RoID0gdGhpcy5jb25maWcubWF4RGlzcGxheUxlbmd0aCA/PyAxMDA7XG5cbiAgICAgICAgICAgIGlmICh0aGlzLmNvbmZpZy5wcmV0dHlQcmludCkge1xuICAgICAgICAgICAgICAgIHJldHVybiBKU09OLnN0cmluZ2lmeSh2YWx1ZSwgbnVsbCwgMik7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnN0IHN0ciA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcblxuICAgICAgICAgICAgLy8gVFI6IMOHb2sgdXp1bnNhIGvEsXNhbHRcbiAgICAgICAgICAgIC8vIEVOOiBUcnVuY2F0ZSBpZiB0b28gbG9uZ1xuICAgICAgICAgICAgaWYgKHN0ci5sZW5ndGggPiBtYXhMZW5ndGgpIHtcbiAgICAgICAgICAgICAgICByZXR1cm4gc3RyLnN1YnN0cmluZygwLCBtYXhMZW5ndGgpICsgJy4uLic7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHJldHVybiBzdHI7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgcmV0dXJuICdbR2XDp2Vyc2l6IEpTT05dJztcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFn2EgYWt0YXLEsW0gacOnaW4gdmVyaXlpIEpTT04gc3RyaW5nJ2UgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgdG8gSlNPTiBzdHJpbmcgZm9yIGV4cG9ydC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgZGXEn2VyIC8gRU46IFZhbHVlIHRvIGV4cG9ydFxuICAgICAqIEByZXR1cm5zIFRSOiBKU09OIHN0cmluZyB2ZXlhIG51bGwgLyBFTjogSlNPTiBzdHJpbmcgb3IgbnVsbFxuICAgICAqL1xuICAgIG92ZXJyaWRlIHRvRXhwb3J0KHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwpOiBzdHJpbmcgfCBudWxsIHtcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiBudWxsO1xuICAgICAgICB0cnkge1xuICAgICAgICAgICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIChJbXBvcnQpIGnFn2xlci5cbiAgICAgKiBIZW0gc3RyaW5nIGZvcm1hdMSxbmRha2kgSlNPTid1IGhlbSBkZSBoYWxpaGF6xLFyZGEgb2JqZSBvbGFuIHZlcml5aSBrYWJ1bCBlZGVyLlxuICAgICAqIEFycmF5IGZvcm1hdMSxbmRha2kgSlNPTiBrw7ZrbGVyaW5pIHJlZGRlZGVyIChzYWRlY2UgT2JqZWN0IGthYnVsIGVkZXIpLlxuICAgICAqXG4gICAgICogRU46IFByb2Nlc3NlcyBkYXRhIGZyb20gYW4gZXh0ZXJuYWwgc291cmNlIChJbXBvcnQpLlxuICAgICAqIEFjY2VwdHMgYm90aCBKU09OIGluIHN0cmluZyBmb3JtYXQgYW5kIGRhdGEgdGhhdCBpcyBhbHJlYWR5IGFuIG9iamVjdC5cbiAgICAgKiBSZWplY3RzIEpTT04gcm9vdHMgaW4gQXJyYXkgZm9ybWF0IChhY2NlcHRzIG9ubHkgT2JqZWN0KS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIGltcG9ydCB2ZXJpc2kgLyBFTjogUmF3IGltcG9ydCBkYXRhXG4gICAgICogQHJldHVybnMgVFI6IFBhcnNlIGVkaWxtacWfIG9iamUgdmV5YSBudWxsIC8gRU46IFBhcnNlZCBvYmplY3Qgb3IgbnVsbFxuICAgICAqL1xuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsIHx8IHJhdyA9PT0gJycpIHJldHVybiBudWxsO1xuXG4gICAgICAgIC8vIFRSOiBaYXRlbiBiaXIgb2JqZSBpc2UgKHZlIGFycmF5IGRlxJ9pbHNlKVxuICAgICAgICAvLyBFTjogSWYgYWxyZWFkeSBhbiBvYmplY3QgKGFuZCBub3QgYW4gYXJyYXkpXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShyYXcpKSB7XG4gICAgICAgICAgICByZXR1cm4gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IEpTT04gc3RyaW5nIHBhcnNlIGRlbmVtZXNpXG4gICAgICAgIC8vIEVOOiBKU09OIHN0cmluZyBwYXJzZSBhdHRlbXB0XG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdyk7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBwYXJzZWQgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KHBhcnNlZCkpIHtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHBhcnNlZDtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAgIC8vIFRSOiBZYXJkxLFtY8SxIE1ldG9kbGFyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgICAvKipcbiAgICAgKiBUUjogVmVyaXlpIGNvbmZpZyBpw6dpbmRlIHRhbsSxbWxhbmFuIMO2emVsIMWfZW1heWEgKHZhcnNhKSBnw7ZyZSBkb8SfcnVsYXIuXG4gICAgICogVGV4dCBlZGl0b3InZGVraSBhbmzEsWsgZGXEn2nFn2lrbGlrbGVyaSBrb250cm9sIGV0bWVrIGnDp2luIGt1bGxhbsSxbMSxci5cbiAgICAgKlxuICAgICAqIEVOOiBWYWxpZGF0ZXMgZGF0YSBhZ2FpbnN0IHRoZSBjdXN0b20gc2NoZW1hIGRlZmluZWQgaW4gY29uZmlnIChpZiBhbnkpLlxuICAgICAqIFVzZWQgdG8gY2hlY2sgaW5zdGFudCBjaGFuZ2VzIGluIHRoZSB0ZXh0IGVkaXRvci5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBLb250cm9sIGVkaWxlY2VrIHZlcmkgLyBFTjogRGF0YSB0byBjaGVja1xuICAgICAqIEByZXR1cm5zIFRSOiBWYWxpZGFzeW9uIHNvbnVjdSB2ZSB2YXJzYSBoYXRhIG1lc2FqxLEgLyBFTjogVmFsaWRhdGlvbiByZXN1bHQgYW5kIGVycm9yIG1lc3NhZ2UgaWYgYW55XG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiBjb25zdCByZXN1bHQgPSBqc29uRmllbGQudmFsaWRhdGVKc29uKHVzZXJEYXRhKTtcbiAgICAgKiBpZiAoIXJlc3VsdC52YWxpZCkge1xuICAgICAqICAgY29uc29sZS5lcnJvcihyZXN1bHQuZXJyb3IpO1xuICAgICAqIH1cbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICB2YWxpZGF0ZUpzb24odmFsdWU6IHVua25vd24pOiB7IHZhbGlkOiBib29sZWFuOyBlcnJvcj86IHN0cmluZyB9IHtcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnNjaGVtYSkge1xuICAgICAgICAgICAgY29uc3QgcmVzdWx0ID0gdGhpcy5jb25maWcuc2NoZW1hLnNhZmVQYXJzZSh2YWx1ZSk7XG4gICAgICAgICAgICBpZiAoIXJlc3VsdC5zdWNjZXNzKSB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgICAgICAgICAgdmFsaWQ6IGZhbHNlLFxuICAgICAgICAgICAgICAgICAgICBlcnJvcjogcmVzdWx0LmVycm9yLmVycm9yc1swXT8ubWVzc2FnZSA/PyAnR2XDp2Vyc2l6IEpTT04geWFwxLFzxLEnLFxuICAgICAgICAgICAgICAgIH07XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHsgdmFsaWQ6IHRydWUgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmlyIHN0cmluZydpIGfDvHZlbmxpIGJpciDFn2VraWxkZSBKU09OIG9iamVzaW5lIHBhcnNlIGVkZXIuXG4gICAgICogQXJyYXkgdmV5YSBQcmltaXRpdmUgdGlwbGVyaSByZWRkZWRlciwgc2FkZWNlIE9iamVjdCB5YXDEsXPEsW7EsSBrYWJ1bCBlZGVyLlxuICAgICAqXG4gICAgICogRU46IFNhZmVseSBwYXJzZXMgYSBzdHJpbmcgaW50byBhIEpTT04gb2JqZWN0LlxuICAgICAqIFJlamVjdHMgQXJyYXkgb3IgUHJpbWl0aXZlIHR5cGVzLCBhY2NlcHRzIG9ubHkgT2JqZWN0IHN0cnVjdHVyZS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBzdHIgLSBUUjogUGFyc2UgZWRpbGVjZWsgSlNPTiBzdHJpbmcgLyBFTjogSlNPTiBzdHJpbmcgdG8gcGFyc2VcbiAgICAgKiBAcmV0dXJucyBUUjogUGFyc2Ugc29udWN1IHZlIHZhcnNhIGhhdGEgLyBFTjogUGFyc2UgcmVzdWx0IGFuZCBlcnJvciBpZiBhbnlcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IHsgdmFsdWUsIGVycm9yIH0gPSBqc29uRmllbGQucGFyc2VKc29uU3RyaW5nKCd7XCJuYW1lXCI6IFwidGVzdFwifScpO1xuICAgICAqIGlmIChlcnJvcikge1xuICAgICAqICAgY29uc29sZS5lcnJvcihlcnJvcik7XG4gICAgICogfSBlbHNlIHtcbiAgICAgKiAgIHN0YXRlLnZhbHVlLnNldCh2YWx1ZSEpO1xuICAgICAqIH1cbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBwYXJzZUpzb25TdHJpbmcoc3RyOiBzdHJpbmcpOiB7IHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGw7IGVycm9yPzogc3RyaW5nIH0ge1xuICAgICAgICB0cnkge1xuICAgICAgICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShzdHIpO1xuICAgICAgICAgICAgaWYgKHR5cGVvZiBwYXJzZWQgIT09ICdvYmplY3QnIHx8IEFycmF5LmlzQXJyYXkocGFyc2VkKSkge1xuICAgICAgICAgICAgICAgIHJldHVybiB7IHZhbHVlOiBudWxsLCBlcnJvcjogJ0pTT04gYmlyIG9iamUgb2xtYWzEsScgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiB7IHZhbHVlOiBwYXJzZWQgfTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICByZXR1cm4geyB2YWx1ZTogbnVsbCwgZXJyb3I6ICdHZcOnZXJzaXogSlNPTiBmb3JtYXTEsScgfTtcbiAgICAgICAgfVxuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEb3Qgbm90YXRpb24ga3VsbGFuYXJhayBkZXJpbiB2ZXJpIG9rdXIuXG4gICAgICogw5ZybjogZ2V0VmFsdWUoZGF0YSwgJ3VzZXIuYWRkcmVzcy5jaXR5JylcbiAgICAgKlxuICAgICAqIEVOOiBSZWFkcyBkZWVwIGRhdGEgdXNpbmcgZG90IG5vdGF0aW9uLlxuICAgICAqIEUuZy4sIGdldFZhbHVlKGRhdGEsICd1c2VyLmFkZHJlc3MuY2l0eScpXG4gICAgICpcbiAgICAgKiBAcGFyYW0gb2JqIC0gVFI6IEtheW5hayBvYmplIC8gRU46IFNvdXJjZSBvYmplY3RcbiAgICAgKiBAcGFyYW0gcGF0aCAtIFRSOiBFcmnFn2ltIHlvbHUgKMO2cm46ICdhLmIuYycpIC8gRU46IEFjY2VzcyBwYXRoIChlLmcuLCAnYS5iLmMnKVxuICAgICAqIEByZXR1cm5zIFRSOiBCdWx1bmFuIGRlxJ9lciB2ZXlhIHVuZGVmaW5lZCAvIEVOOiBGb3VuZCB2YWx1ZSBvciB1bmRlZmluZWRcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IHVzZXIgPSB7IHByb2ZpbGU6IHsgbmFtZTogJ0pvaG4nLCBhZGRyZXNzOiB7IGNpdHk6ICdOWUMnIH0gfSB9O1xuICAgICAqIGNvbnN0IGNpdHkgPSBqc29uRmllbGQuZ2V0VmFsdWUodXNlciwgJ3Byb2ZpbGUuYWRkcmVzcy5jaXR5Jyk7XG4gICAgICogLy8gY2l0eSA9ICdOWUMnXG4gICAgICogYGBgXG4gICAgICovXG4gICAgZ2V0VmFsdWU8VD4ob2JqOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwsIHBhdGg6IHN0cmluZyk6IFQgfCB1bmRlZmluZWQge1xuICAgICAgICBpZiAoIW9iaikgcmV0dXJuIHVuZGVmaW5lZDtcblxuICAgICAgICBjb25zdCBrZXlzID0gcGF0aC5zcGxpdCgnLicpO1xuICAgICAgICBsZXQgY3VycmVudDogdW5rbm93biA9IG9iajtcblxuICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBrZXlzKSB7XG4gICAgICAgICAgICBpZiAoY3VycmVudCA9PSBudWxsIHx8IHR5cGVvZiBjdXJyZW50ICE9PSAnb2JqZWN0Jykge1xuICAgICAgICAgICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBjdXJyZW50ID0gKGN1cnJlbnQgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pW2tleV07XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gY3VycmVudCBhcyBUO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEb3Qgbm90YXRpb24ga3VsbGFuYXJhayB2ZXJpeWkgZ8O8bmNlbGxlciB2ZSBZRU7EsCBiaXIgb2JqZSBkw7ZuZMO8csO8ciAoSW1tdXRhYmxlKS5cbiAgICAgKiBPcmlqaW5hbCBvYmpleWkgZGXEn2nFn3Rpcm1leiwgQW5ndWxhciBPblB1c2ggc3RyYXRlamlzaSBpbGUgdXl1bWx1ZHVyLlxuICAgICAqXG4gICAgICogRU46IFVwZGF0ZXMgZGF0YSB1c2luZyBkb3Qgbm90YXRpb24gYW5kIHJldHVybnMgYSBORVcgb2JqZWN0IChJbW11dGFibGUpLlxuICAgICAqIERvZXMgbm90IG1vZGlmeSB0aGUgb3JpZ2luYWwgb2JqZWN0LCBjb21wYXRpYmxlIHdpdGggQW5ndWxhciBPblB1c2ggc3RyYXRlZ3kuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gb2JqIC0gVFI6IEtheW5hayBvYmplIC8gRU46IFNvdXJjZSBvYmplY3RcbiAgICAgKiBAcGFyYW0gcGF0aCAtIFRSOiBHw7xuY2VsbGVuZWNlayB5b2wgLyBFTjogUGF0aCB0byB1cGRhdGVcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogWWVuaSBkZcSfZXIgLyBFTjogTmV3IHZhbHVlXG4gICAgICogQHJldHVybnMgVFI6IEfDvG5jZWxsZW5tacWfIHllbmkgb2JqZSAvIEVOOiBVcGRhdGVkIG5ldyBvYmplY3RcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IHVzZXIgPSB7IG5hbWU6ICdKb2huJywgYWRkcmVzczogeyBjaXR5OiAnTllDJyB9IH07XG4gICAgICogY29uc3QgdXBkYXRlZCA9IGpzb25GaWVsZC5zZXRWYWx1ZSh1c2VyLCAnYWRkcmVzcy5jaXR5JywgJ0xBJyk7XG4gICAgICogLy8gdXBkYXRlZCA9IHsgbmFtZTogJ0pvaG4nLCBhZGRyZXNzOiB7IGNpdHk6ICdMQScgfSB9XG4gICAgICogLy8gdXNlciBkZcSfacWfbWVkaSAoaW1tdXRhYmxlKVxuICAgICAqIGBgYFxuICAgICAqL1xuICAgIHNldFZhbHVlKFxuICAgICAgICBvYmo6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCxcbiAgICAgICAgcGF0aDogc3RyaW5nLFxuICAgICAgICB2YWx1ZTogdW5rbm93blxuICAgICk6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHtcbiAgICAgICAgY29uc3QgcmVzdWx0ID0geyAuLi4ob2JqID8/IHt9KSB9O1xuICAgICAgICBjb25zdCBrZXlzID0gcGF0aC5zcGxpdCgnLicpO1xuICAgICAgICBsZXQgY3VycmVudDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSByZXN1bHQ7XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBrZXlzLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICAgICAgY29uc3Qga2V5ID0ga2V5c1tpXTtcbiAgICAgICAgICAgIC8vIFRSOiBZb2wgeW9rc2EgdmV5YSBvYmplIGRlxJ9pbHNlIHllbmkgb2JqZSBvbHXFn3R1clxuICAgICAgICAgICAgLy8gRU46IENyZWF0ZSBuZXcgb2JqZWN0IGlmIHBhdGggZG9lc24ndCBleGlzdCBvciBub3QgYW4gb2JqZWN0XG4gICAgICAgICAgICBpZiAoIShrZXkgaW4gY3VycmVudCkgfHwgdHlwZW9mIGN1cnJlbnRba2V5XSAhPT0gJ29iamVjdCcpIHtcbiAgICAgICAgICAgICAgICBjdXJyZW50W2tleV0gPSB7fTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgLy8gVFI6IFNoYWxsb3cgY29weSBpbGUgcmVmZXJhbnPEsSBrb3BhciAoSW1tdXRhYmlsaXR5KVxuICAgICAgICAgICAgICAgIC8vIEVOOiBCcmVhayByZWZlcmVuY2Ugd2l0aCBzaGFsbG93IGNvcHkgKEltbXV0YWJpbGl0eSlcbiAgICAgICAgICAgICAgICBjdXJyZW50W2tleV0gPSB7IC4uLihjdXJyZW50W2tleV0gYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIH07XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBjdXJyZW50ID0gY3VycmVudFtrZXldIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICAgICAgICB9XG5cbiAgICAgICAgY3VycmVudFtrZXlzW2tleXMubGVuZ3RoIC0gMV1dID0gdmFsdWU7XG4gICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IE9iamVuaW4gZW4gw7xzdCBzZXZpeWVkZWtpIGFuYWh0YXJsYXLEsW7EsSBsaXN0ZWxlci5cbiAgICAgKlxuICAgICAqIEVOOiBMaXN0cyB0aGUgdG9wLWxldmVsIGtleXMgb2YgdGhlIG9iamVjdC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBvYmogLSBUUjogS2F5bmFrIG9iamUgLyBFTjogU291cmNlIG9iamVjdFxuICAgICAqIEByZXR1cm5zIFRSOiBBbmFodGFyIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBrZXlzXG4gICAgICovXG4gICAgZ2V0S2V5cyhvYmo6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCk6IHN0cmluZ1tdIHtcbiAgICAgICAgaWYgKCFvYmopIHJldHVybiBbXTtcbiAgICAgICAgcmV0dXJuIE9iamVjdC5rZXlzKG9iaik7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IMSwa2kgSlNPTiBvYmplc2luaSBkZXJpbiBrYXLFn8SxbGHFn3TEsXLEsXIuXG4gICAgICpcbiAgICAgKiBFTjogRGVlcCBjb21wYXJlcyB0d28gSlNPTiBvYmplY3RzLlxuICAgICAqXG4gICAgICogQHBhcmFtIGEgLSBUUjogxLBsayBvYmplIC8gRU46IEZpcnN0IG9iamVjdFxuICAgICAqIEBwYXJhbSBiIC0gVFI6IMSwa2luY2kgb2JqZSAvIEVOOiBTZWNvbmQgb2JqZWN0XG4gICAgICogQHJldHVybnMgVFI6IEXFn2l0IGlzZSB0cnVlIC8gRU46IFRydWUgaWYgZXF1YWxcbiAgICAgKi9cbiAgICBpc0VxdWFsKFxuICAgICAgICBhOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IG51bGwsXG4gICAgICAgIGI6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbFxuICAgICk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoYSkgPT09IEpTT04uc3RyaW5naWZ5KGIpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBKU09OIG9iamVzaW5pbiBkZXJpbiBrb3B5YXPEsW7EsSBvbHXFn3R1cnVyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgYSBkZWVwIGNvcHkgb2YgdGhlIEpTT04gb2JqZWN0LlxuICAgICAqXG4gICAgICogQHBhcmFtIG9iaiAtIFRSOiBLb3B5YWxhbmFjYWsgb2JqZSAvIEVOOiBPYmplY3QgdG8gY29weVxuICAgICAqIEByZXR1cm5zIFRSOiBEZXJpbiBrb3B5YSAvIEVOOiBEZWVwIGNvcHlcbiAgICAgKi9cbiAgICBjbG9uZShvYmo6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCk6IFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgbnVsbCB7XG4gICAgICAgIGlmIChvYmogPT0gbnVsbCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJldHVybiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG9iaikpO1xuICAgIH1cbn0iXX0=