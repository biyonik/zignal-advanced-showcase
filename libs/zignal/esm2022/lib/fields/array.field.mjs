import { signal, computed } from '@angular/core';
import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Tekrarlayan veri yapılarını (Repeater/Collection) yöneten alan sınıfı.
 *
 * Bu sınıf şu özellikleri sağlar:
 * - **Dinamik Satırlar**: Kullanıcı satır ekleyip silebilir
 * - **Alt Alan Yönetimi**: Her satırda tanımlı field'lar bulunur
 * - **Reaktif State**: Angular Signals ile tüm satırlar reaktif
 * - **Validasyon**: Satır bazlı ve dizi bazlı validasyon
 * - **Sıralama**: Opsiyonel drag-drop sıralama desteği
 *
 * EN: Field class for managing repeating data structures (Repeater/Collection).
 *
 * This class provides:
 * - **Dynamic Rows**: User can add and remove rows
 * - **Sub-field Management**: Each row contains defined fields
 * - **Reactive State**: All rows reactive with Angular Signals
 * - **Validation**: Row-level and array-level validation
 * - **Sorting**: Optional drag-drop sorting support
 *
 * @example
 * ```typescript
 * // Fatura kalemleri için array field
 * const lineItems = new ArrayField(
 *   'items',
 *   'Kalemler',
 *   [
 *     new StringField('description', 'Açıklama', { required: true }),
 *     new NumberField('quantity', 'Miktar', { min: 1, required: true }),
 *     new NumberField('price', 'Birim Fiyat', { min: 0, required: true })
 *   ],
 *   { min: 1, max: 10, sortable: true }
 * );
 *
 * // State oluştur
 * const state = lineItems.createArrayState([
 *   { description: 'Ürün A', quantity: 2, price: 100 }
 * ]);
 *
 * // Yeni satır ekle
 * state.add({ description: '', quantity: 1, price: 0 });
 *
 * // Satır sil
 * state.remove(state.items()[0].id);
 *
 * // Form submit için değerleri al
 * const data = state.values();
 * ```
 */
export class ArrayField extends BaseField {
    itemFields;
    config;
    type = 'array';
    /**
     * TR: ArrayField constructor. Alt alanlar ve yapılandırma ile dizi alanı oluşturur.
     *
     * EN: ArrayField constructor. Creates array field with sub-fields and configuration.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı / EN: Unique field identifier
     * @param label - TR: UI'da gösterilecek etiket / EN: Label to display in UI
     * @param itemFields - TR: Her satırda bulunacak alan tanımları / EN: Field definitions for each row
     * @param config - TR: Dizi alan yapılandırması / EN: Array field configuration
     */
    constructor(name, label, itemFields, config = {}) {
        super(name, label, config);
        this.itemFields = itemFields;
        this.config = config;
    }
    /**
     * TR: Dizi ve içeriği için dinamik Zod şeması oluşturur.
     * Her satırın şemasını birleştirerek bir dizi şeması türetir.
     *
     * EN: Creates a dynamic Zod schema for the array and its content.
     * Derives an array schema by combining each row's schema.
     *
     * @returns TR: Array tipi Zod şeması / EN: Array type Zod schema
     */
    schema() {
        // TR: Her item için schema oluştur
        // EN: Create schema for each item
        const itemShape = {};
        for (const field of this.itemFields) {
            itemShape[field.name] = field.schema();
        }
        const itemSchema = z.object(itemShape);
        let arraySchema = z.array(itemSchema);
        // TR: Min/Max limitleri uygula
        // EN: Apply Min/Max limits
        if (this.config.min != null) {
            arraySchema = arraySchema.min(this.config.min, t('array.min', { min: this.config.min }));
        }
        if (this.config.max != null) {
            arraySchema = arraySchema.max(this.config.max, t('array.max', { max: this.config.max }));
        }
        if (this.config.required) {
            arraySchema = arraySchema.min(1, t('required'));
        }
        return arraySchema;
    }
    /**
     * TR: UI'da özet gösterimi sağlar. Kayıt sayısını döner.
     *
     * EN: Provides summary display in UI. Returns record count.
     *
     * @param value - TR: Gösterilecek dizi değeri / EN: Array value to display
     * @returns TR: Özet string / EN: Summary string
     */
    present(value) {
        if (!value || value.length === 0)
            return '-';
        return `${value.length} kayıt`;
    }
    /**
     * TR: Dışa aktarım için veriyi JSON string'e çevirir.
     *
     * EN: Converts data to JSON string for export.
     *
     * @param value - TR: Export edilecek değer / EN: Value to export
     * @returns TR: JSON string veya null / EN: JSON string or null
     */
    toExport(value) {
        if (!value)
            return null;
        return JSON.stringify(value);
    }
    /**
     * TR: Dış kaynaktan gelen veriyi (Import) işler.
     * JSON string veya doğrudan Array nesnesi kabul eder.
     *
     * EN: Processes data from an external source (Import).
     * Accepts JSON string or direct Array object.
     *
     * @param raw - TR: Ham import verisi / EN: Raw import data
     * @returns TR: Parse edilmiş dizi veya null / EN: Parsed array or null
     */
    fromImport(raw) {
        if (raw == null || raw === '')
            return null;
        // TR: JSON string
        // EN: JSON string
        if (typeof raw === 'string') {
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed))
                    return parsed;
            }
            catch {
                return null;
            }
        }
        // TR: Array
        // EN: Array
        if (Array.isArray(raw))
            return raw;
        return null;
    }
    // ===========================================================================
    // TR: Array State Yönetimi
    // EN: Array State Management
    // ===========================================================================
    /**
     * TR: Dizinin reaktif durum yönetimini (State Management) başlatır.
     * Angular Signals kullanarak listeyi, validasyonu ve CRUD işlemlerini yöneten bir API döndürür.
     *
     * EN: Initializes the reactive state management of the array.
     * Returns an API managing the list, validation, and CRUD operations using Angular Signals.
     *
     * @param initial - TR: Başlangıç verisi / EN: Initial data
     * @returns TR: Dizi durum nesnesi / EN: Array state object
     *
     * @example
     * ```typescript
     * const state = arrayField.createArrayState([
     *   { name: 'Item 1', price: 100 },
     *   { name: 'Item 2', price: 200 }
     * ]);
     *
     * // Template'de kullanım
     * @for (item of state.items(); track item.id) {
     *   <div>
     *     <input [value]="item.fields['name'].value()" />
     *     <button (click)="state.remove(item.id)">Sil</button>
     *   </div>
     * }
     * ```
     */
    createArrayState(initial = []) {
        const items = signal(initial.map((data) => this.createItem(data)));
        // TR: Item'ların anlık değerlerini toplayıp tek bir dizi olarak sunar
        // EN: Aggregates instant values of items and presents as a single array
        const values = computed(() => items().map((item) => {
            const result = {};
            for (const [name, fv] of Object.entries(item.fields)) {
                result[name] = fv.value();
            }
            return result;
        }));
        // TR: Tüm item'lar geçerliyse dizi geçerlidir
        // EN: Array is valid if all items are valid
        const valid = computed(() => items().every((item) => item.valid()));
        const count = computed(() => items().length);
        // TR: Max sınır kontrolü
        // EN: Max limit check
        const canAdd = computed(() => {
            if (this.config.max == null)
                return true;
            return count() < this.config.max;
        });
        // TR: Min sınır kontrolü
        // EN: Min limit check
        const canRemove = computed(() => {
            const min = this.config.min ?? 0;
            return count() > min;
        });
        // TR: Ekleme fonksiyonu
        // EN: Add function
        const add = (initial = {}) => {
            if (!canAdd())
                return;
            items.update((arr) => [...arr, this.createItem(initial)]);
        };
        // TR: Silme fonksiyonu
        // EN: Remove function
        const remove = (id) => {
            if (!canRemove())
                return;
            items.update((arr) => arr.filter((item) => item.id !== id));
        };
        // TR: Sıralama fonksiyonu
        // EN: Reorder function
        const move = (fromIndex, toIndex) => {
            items.update((arr) => {
                const result = [...arr];
                const [removed] = result.splice(fromIndex, 1);
                result.splice(toIndex, 0, removed);
                return result;
            });
        };
        // TR: Temizleme fonksiyonu
        // EN: Clear function
        const clear = () => {
            const min = this.config.min ?? 0;
            if (min > 0) {
                // TR: Min kadar boş item bırak
                // EN: Leave empty items up to min
                items.set(Array.from({ length: min }, () => this.createItem()));
            }
            else {
                items.set([]);
            }
        };
        // TR: Tüm satırları touched yap
        // EN: Touch all rows
        const touchAll = () => {
            for (const item of items()) {
                for (const fv of Object.values(item.fields)) {
                    fv.touched.set(true);
                }
            }
        };
        return { items, values, valid, count, canAdd, canRemove, add, remove, move, clear, touchAll };
    }
    /**
     * TR: Yeni bir satır (Item) oluşturur ve içindeki alanları başlatır.
     * Her satıra benzersiz bir ID atar.
     *
     * EN: Creates a new row (Item) and initializes the fields within it.
     * Assigns a unique ID to each row.
     *
     * @param data - TR: Satırın başlangıç verisi / EN: Initial data for the row
     * @returns TR: Oluşturulan satır state'i / EN: Created row state
     */
    createItem(data = {}) {
        const id = this.generateId();
        const fields = {};
        for (const field of this.itemFields) {
            const initial = data[field.name] ?? null;
            fields[field.name] = field.createValue(initial);
        }
        const valid = computed(() => Object.values(fields).every((fv) => fv.valid()));
        const errors = computed(() => {
            const result = {};
            for (const [name, fv] of Object.entries(fields)) {
                result[name] = fv.error();
            }
            return result;
        });
        return { id, fields, valid, errors };
    }
    /**
     * TR: Benzersiz satır ID'si üretir.
     *
     * EN: Generates unique row ID.
     *
     * @returns TR: Benzersiz ID / EN: Unique ID
     */
    generateId() {
        return Math.random().toString(36).substring(2, 15);
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Dizi içinde kullanılan alt alan tanımlarını döndürür.
     *
     * EN: Returns the sub-field definitions used in the array.
     *
     * @returns TR: Alt alan listesi / EN: List of sub-fields
     */
    getItemFields() {
        return this.itemFields;
    }
    /**
     * TR: Belirli bir alanı ismine göre bulur.
     *
     * EN: Finds a specific field by its name.
     *
     * @param name - TR: Alan adı / EN: Field name
     * @returns TR: Bulunan alan veya undefined / EN: Found field or undefined
     */
    getItemField(name) {
        return this.itemFields.find(f => f.name === name);
    }
    /**
     * TR: Satır için başlık oluşturur. Config'deki itemTitle şablonunu kullanır.
     *
     * EN: Generates title for a row. Uses itemTitle template from config.
     *
     * @param index - TR: Satır indeksi (0-based) / EN: Row index (0-based)
     * @returns TR: Oluşturulan başlık / EN: Generated title
     */
    getItemTitle(index) {
        if (this.config.itemTitle) {
            return this.config.itemTitle.replace('{index}', String(index + 1));
        }
        return `${this.label} #${index + 1}`;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJyYXkuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9hcnJheS5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBMEIsTUFBTSxlQUFlLENBQUM7QUFDekUsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBbUMsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBbU43RDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0ErQ0c7QUFDSCxNQUFNLE9BQU8sVUFBVyxTQUFRLFNBQW9DO0lBZTVDO0lBQ0E7SUFmWCxJQUFJLEdBQUcsT0FBTyxDQUFDO0lBQ3hCOzs7Ozs7Ozs7T0FTRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxVQUE2QixFQUM3QixTQUEyQixFQUFFO1FBRTdDLEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBSFgsZUFBVSxHQUFWLFVBQVUsQ0FBbUI7UUFDN0IsV0FBTSxHQUFOLE1BQU0sQ0FBdUI7SUFHakQsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsTUFBTTtRQUNGLG1DQUFtQztRQUNuQyxrQ0FBa0M7UUFDbEMsTUFBTSxTQUFTLEdBQWtCLEVBQUUsQ0FBQztRQUNwQyxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNsQyxTQUFTLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUMzQyxDQUFDO1FBQ0QsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUV2QyxJQUFJLFdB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RDs7Ozs7OztPQU9HO0lBQ0gsWUFBWSxDQUFDLElBQVk7UUFDckIsT0FBTyxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLEtBQUssSUFBSSxDQUFDLENBQUM7SUFDdEQsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDSCxZQUFZLENBQUMsS0FBYTtRQUN0QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDeEIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN2RSxDQUFDO1FBQ0QsT0FBTyxHQUFHLElBQUksQ0FBQyxLQUFLLEtBQUssS0FBSyxHQUFHLENBQUMsRUFBRSxDQUFDO0lBQ3pDLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHNpZ25hbCwgY29tcHV0ZWQsIFNpZ25hbCwgV3JpdGFibGVTaWduYWwgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcbmltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCBGaWVsZFZhbHVlLCBJRmllbGQsIHQgfSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogVGVrcmFybGF5YW4gdmVyaSB5YXDEsWxhcsSxbsSxIChSZXBlYXRlci9Db2xsZWN0aW9uKSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cbiAqIEZhdHVyYSBrYWxlbWxlcmksIHRlbGVmb24gbnVtYXJhbGFyxLEgbGlzdGVzaSwgYWRyZXMga29sZWtzaXlvbmxhcsSxIGdpYmlcbiAqIGRpbmFtaWsgZm9ybSBzYXTEsXJsYXLEsSBpw6dpbiBrdWxsYW7EsWzEsXIuIEhlciBzYXTEsXIga2VuZGkgYWx0IGFsYW5sYXLEsW5hIHNhaGlwdGlyLlxuICpcbiAqIEVOOiBGaWVsZCBjbGFzcyBmb3IgbWFuYWdpbmcgcmVwZWF0aW5nIGRhdGEgc3RydWN0dXJlcyAoUmVwZWF0ZXIvQ29sbGVjdGlvbikuXG4gKiBVc2VkIGZvciBkeW5hbWljIGZvcm0gcm93cyBsaWtlIGludm9pY2UgaXRlbXMsIHBob25lIG51bWJlciBsaXN0cywgYWRkcmVzcyBjb2xsZWN0aW9ucy5cbiAqIEVhY2ggcm93IGhhcyBpdHMgb3duIHN1Yi1maWVsZHMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEFycmF5RmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIGFyYXnDvHrDvC5cbiAqIE1pbmltdW0vbWFrc2ltdW0ga2F5xLF0IHNhecSxc8SxLCBVSSBldGlrZXRsZXJpIHZlIHPEsXJhbGFtYSDDtnplbGxpa2xlcmluaSB0YW7EsW1sYXIuXG4gKlxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gaW50ZXJmYWNlIGZvciBBcnJheUZpZWxkLlxuICogRGVmaW5lcyBtaW5pbXVtL21heGltdW0gcmVjb3JkIGNvdW50cywgVUkgbGFiZWxzLCBhbmQgc29ydGluZyBmZWF0dXJlcy5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBBcnJheUZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xuICAgIC8qKlxuICAgICAqIFRSOiBEaXppZGUgYnVsdW5tYXPEsSBnZXJla2VuIG1pbmltdW0gw7bEn2Ugc2F5xLFzxLEuXG4gICAgICpcbiAgICAgKiBFTjogTWluaW11bSBudW1iZXIgb2YgaXRlbXMgcmVxdWlyZWQgaW4gdGhlIGFycmF5LlxuICAgICAqXG4gICAgICogQGRlZmF1bHQgMFxuICAgICAqL1xuICAgIG1pbj86IG51bWJlcjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBEaXppeWUgZWtsZW5lYmlsZWNlayBtYWtzaW11bSDDtsSfZSBzYXnEsXPEsS5cbiAgICAgKlxuICAgICAqIEVOOiBNYXhpbXVtIG51bWJlciBvZiBpdGVtcyBhbGxvd2VkIGluIHRoZSBhcnJheS5cbiAgICAgKlxuICAgICAqIEBkZWZhdWx0IHVuZGVmaW5lZCAoc8SxbsSxcnPEsXopXG4gICAgICovXG4gICAgbWF4PzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFwiRWtsZVwiIGJ1dG9udSBpw6dpbiDDtnplbCBldGlrZXQuXG4gICAgICpcbiAgICAgKiBFTjogQ3VzdG9tIGxhYmVsIGZvciB0aGUgXCJBZGRcIiBidXR0b24uXG4gICAgICpcbiAgICAgKiBAZGVmYXVsdCAnRWtsZSdcbiAgICAgKi9cbiAgICBhZGRMYWJlbD86IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiBcIlNpbFwiIGJ1dG9udSBpw6dpbiDDtnplbCBldGlrZXQuXG4gICAgICpcbiAgICAgKiBFTjogQ3VzdG9tIGxhYmVsIGZvciB0aGUgXCJSZW1vdmVcIiBidXR0b24uXG4gICAgICpcbiAgICAgKiBAZGVmYXVsdCAnU2lsJ1xuICAgICAqL1xuICAgIHJlbW92ZUxhYmVsPzogc3RyaW5nO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEthecSxdGxhcsSxbiBzw7xyw7xrbGUtYsSxcmFrIGlsZSB5ZW5pZGVuIHPEsXJhbGFuYWJpbGlyIG9sdXAgb2xtYWTEscSfxLEuXG4gICAgICpcbiAgICAgKiBFTjogV2hldGhlciByZWNvcmRzIGNhbiBiZSByZW9yZGVyZWQgdmlhIGRyYWctYW5kLWRyb3AuXG4gICAgICpcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIHNvcnRhYmxlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBIZXIgc2F0xLFyIGnDp2luIGJhxZ9sxLFrIMWfYWJsb251LiBge2luZGV4fWAgcGxhY2Vob2xkZXInxLEgc2F0xLFyIG51bWFyYXPEsSBpbGUgZGXEn2nFn3RpcmlsaXIuXG4gICAgICpcbiAgICAgKiBFTjogVGl0bGUgdGVtcGxhdGUgZm9yIGVhY2ggcm93LiBge2luZGV4fWAgcGxhY2Vob2xkZXIgaXMgcmVwbGFjZWQgd2l0aCByb3cgbnVtYmVyLlxuICAgICAqXG4gICAgICogQGV4YW1wbGUgJ0thbGVtICN7aW5kZXh9JyDihpIgJ0thbGVtICMxJywgJ0thbGVtICMyJ1xuICAgICAqL1xuICAgIGl0ZW1UaXRsZT86IHN0cmluZztcbn1cblxuLyoqXG4gKiBUUjogRGl6aSBpw6dpbmRla2kgdGVrIGJpciBzYXTEsXLEsW4gKEl0ZW0pIGR1cnVtdW51IHRlbXNpbCBlZGVyLlxuICogSGVyIHNhdMSxcsSxbiBiZW56ZXJzaXogSUQnc2ksIGFsdCBhbGFuIGRlxJ9lcmxlcmkgdmUga2VuZGkgdmFsaWRhc3lvbiBkdXJ1bXUgdmFyZMSxci5cbiAqXG4gKiBFTjogUmVwcmVzZW50cyB0aGUgc3RhdGUgb2YgYSBzaW5nbGUgcm93IChJdGVtKSB3aXRoaW4gdGhlIGFycmF5LlxuICogRWFjaCByb3cgaGFzIGEgdW5pcXVlIElELCBzdWItZmllbGQgdmFsdWVzLCBhbmQgaXRzIG93biB2YWxpZGF0aW9uIHN0YXR1cy5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBBcnJheUl0ZW1TdGF0ZSB7XG4gICAgLyoqXG4gICAgICogVFI6IFNhdMSxcsSxbiBiZW56ZXJzaXoga2ltbGnEn2kgKFVJIGTDtm5nw7xsZXJpIHZlIHRyYWNrQnkgacOnaW4pLlxuICAgICAqXG4gICAgICogRU46IFVuaXF1ZSBpZGVudGlmaWVyIG9mIHRoZSByb3cgKGZvciBVSSBsb29wcyBhbmQgdHJhY2tCeSkuXG4gICAgICovXG4gICAgaWQ6IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiBTYXTEsXIgacOnaW5kZWtpIGFsdCBhbGFubGFyxLFuIGRlxJ9lciBuZXNuZWxlcmkuXG4gICAgICpcbiAgICAgKiBFTjogVmFsdWUgb2JqZWN0cyBvZiB0aGUgc3ViLWZpZWxkcyB3aXRoaW4gdGhlIHJvdy5cbiAgICAgKi9cbiAgICBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+O1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhdMSxcsSxbiBnZcOnZXJsaWxpayBkdXJ1bXUgKFTDvG0gYWx0IGFsYW5sYXIgZ2XDp2VybGl5c2UgdHJ1ZSkuXG4gICAgICpcbiAgICAgKiBFTjogVmFsaWRpdHkgc3RhdHVzIG9mIHRoZSByb3cgKFRydWUgaWYgYWxsIHN1Yi1maWVsZHMgYXJlIHZhbGlkKS5cbiAgICAgKi9cbiAgICB2YWxpZDogU2lnbmFsPGJvb2xlYW4+O1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhdMSxciBpw6dpbmRla2kgYWxhbmxhcmEgYWl0IGhhdGEgbWVzYWpsYXLEsS5cbiAgICAgKlxuICAgICAqIEVOOiBFcnJvciBtZXNzYWdlcyBiZWxvbmdpbmcgdG8gdGhlIGZpZWxkcyB3aXRoaW4gdGhlIHJvdy5cbiAgICAgKi9cbiAgICBlcnJvcnM6IFNpZ25hbDxSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudWxsPj47XG59XG5cbi8qKlxuICogVFI6IFTDvG0gZGl6aSBhbGFuxLFuxLFuIHJlYWt0aWYgZHVydW11bnUgdmUgecO2bmV0aW0gZm9ua3NpeW9ubGFyxLFuxLEgacOnZXJlbiBhcmF5w7x6LlxuICogVUkgYmlsZcWfZW5sZXJpIGJ1IGFyYXnDvHogw7x6ZXJpbmRlbiBkaXppeWUgZWtsZW1lLCDDp8Sxa2FybWEgdmUgb2t1bWEgeWFwYXIuXG4gKlxuICogRU46IEludGVyZmFjZSBjb250YWluaW5nIHRoZSByZWFjdGl2ZSBzdGF0ZSBhbmQgbWFuYWdlbWVudCBmdW5jdGlvbnMgb2YgdGhlIGVudGlyZSBhcnJheSBmaWVsZC5cbiAqIFVJIGNvbXBvbmVudHMgYWRkLCByZW1vdmUsIGFuZCByZWFkIGZyb20gdGhlIGFycmF5IHZpYSB0aGlzIGludGVyZmFjZS5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBBcnJheUZpZWxkU3RhdGUge1xuICAgIC8qKlxuICAgICAqIFRSOiBNZXZjdXQgc2F0xLFybGFyxLFuIGxpc3Rlc2luaSB0dXRhbiBzaW55YWwuXG4gICAgICpcbiAgICAgKiBFTjogU2lnbmFsIGhvbGRpbmcgdGhlIGxpc3Qgb2YgY3VycmVudCByb3dzLlxuICAgICAqL1xuICAgIGl0ZW1zOiBXcml0YWJsZVNpZ25hbDxBcnJheUl0ZW1TdGF0ZVtdPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBUw7xtIHNhdMSxcmxhcsSxbiBzYWYgdmVyaSAoSlNPTikgaGFsbGVyaW5pIGnDp2VyZW4gaGVzYXBsYW5txLHFnyBzaW55YWwuXG4gICAgICogRm9ybSBzdWJtaXQgZWRpbGlya2VuIGJ1IGRlxJ9lciBrdWxsYW7EsWzEsXIuXG4gICAgICpcbiAgICAgKiBFTjogQ29tcHV0ZWQgc2lnbmFsIGNvbnRhaW5pbmcgdGhlIHJhdyBkYXRhIChKU09OKSBvZiBhbGwgcm93cy5cbiAgICAgKiBUaGlzIHZhbHVlIGlzIHVzZWQgd2hlbiB0aGUgZm9ybSBpcyBzdWJtaXR0ZWQuXG4gICAgICovXG4gICAgdmFsdWVzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgdW5rbm93bj5bXT47XG5cbiAgICAvKipcbiAgICAgKiBUUjogVMO8bSBkaXppbmluIGdlbmVsIGdlw6dlcmxpbGlrIGR1cnVtdS5cbiAgICAgKlxuICAgICAqIEVOOiBPdmVyYWxsIHZhbGlkaXR5IHN0YXR1cyBvZiB0aGUgZW50aXJlIGFycmF5LlxuICAgICAqL1xuICAgIHZhbGlkOiBTaWduYWw8Ym9vbGVhbj47XG5cbiAgICAvKipcbiAgICAgKiBUUjogTWV2Y3V0IGthecSxdCBzYXnEsXPEsS5cbiAgICAgKlxuICAgICAqIEVOOiBDdXJyZW50IHJlY29yZCBjb3VudC5cbiAgICAgKi9cbiAgICBjb3VudDogU2lnbmFsPG51bWJlcj47XG5cbiAgICAvKipcbiAgICAgKiBUUjogWWVuaSBrYXnEsXQgZWtsZW5pcCBla2xlbmVtZXllY2XEn2kgKE1heCBsaW1pdCBrb250cm9sw7wpLlxuICAgICAqXG4gICAgICogRU46IFdoZXRoZXIgYSBuZXcgcmVjb3JkIGNhbiBiZSBhZGRlZCAoTWF4IGxpbWl0IGNoZWNrKS5cbiAgICAgKi9cbiAgICBjYW5BZGQ6IFNpZ25hbDxib29sZWFuPjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBLYXnEsXQgc2lsaW5pcCBzaWxpbmVtZXllY2XEn2kgKE1pbiBsaW1pdCBrb250cm9sw7wpLlxuICAgICAqXG4gICAgICogRU46IFdoZXRoZXIgYSByZWNvcmQgY2FuIGJlIHJlbW92ZWQgKE1pbiBsaW1pdCBjaGVjaykuXG4gICAgICovXG4gICAgY2FuUmVtb3ZlOiBTaWduYWw8Ym9vbGVhbj47XG5cbiAgICAvKipcbiAgICAgKiBUUjogRGl6aXllIHllbmkgYmlyIHNhdMSxciBla2xlci5cbiAgICAgKlxuICAgICAqIEVOOiBBZGRzIGEgbmV3IHJvdyB0byB0aGUgYXJyYXkuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gaW5pdGlhbCAtIFRSOiBPcHNpeW9uZWwgYmHFn2xhbmfEscOnIHZlcmlzaSAvIEVOOiBPcHRpb25hbCBpbml0aWFsIGRhdGFcbiAgICAgKi9cbiAgICBhZGQ6IChpbml0aWFsPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pID0+IHZvaWQ7XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJ0aWxlbiBJRCd5ZSBzYWhpcCBzYXTEsXLEsSBzaWxlci5cbiAgICAgKlxuICAgICAqIEVOOiBSZW1vdmVzIHRoZSByb3cgd2l0aCB0aGUgc3BlY2lmaWVkIElELlxuICAgICAqXG4gICAgICogQHBhcmFtIGlkIC0gVFI6IFNpbGluZWNlayBzYXTEsXLEsW4gSUQnc2kgLyBFTjogSUQgb2YgdGhlIHJvdyB0byByZW1vdmVcbiAgICAgKi9cbiAgICByZW1vdmU6IChpZDogc3RyaW5nKSA9PiB2b2lkO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFNhdMSxcmxhcsSxbiBzxLFyYXPEsW7EsSBkZcSfacWfdGlyaXIuXG4gICAgICpcbiAgICAgKiBFTjogQ2hhbmdlcyB0aGUgb3JkZXIgb2YgdGhlIHJvd3MuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gZnJvbUluZGV4IC0gVFI6IEtheW5hayBpbmRla3MgLyBFTjogU291cmNlIGluZGV4XG4gICAgICogQHBhcmFtIHRvSW5kZXggLSBUUjogSGVkZWYgaW5kZWtzIC8gRU46IFRhcmdldCBpbmRleFxuICAgICAqL1xuICAgIG1vdmU6IChmcm9tSW5kZXg6IG51bWJlciwgdG9JbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuXG4gICAgLyoqXG4gICAgICogVFI6IERpeml5aSB0ZW1pemxlciB2ZXlhIG1pbmltdW0gc2F5xLF5YSBzxLFmxLFybGFyLlxuICAgICAqXG4gICAgICogRU46IENsZWFycyB0aGUgYXJyYXkgb3IgcmVzZXRzIHRvIHRoZSBtaW5pbXVtIGNvdW50LlxuICAgICAqL1xuICAgIGNsZWFyOiAoKSA9PiB2b2lkO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFTDvG0gc2F0xLFybGFyxLEgdG91Y2hlZCBvbGFyYWsgacWfYXJldGxlciAoZm9ybSBzdWJtaXQgw7ZuY2VzaSkuXG4gICAgICpcbiAgICAgKiBFTjogTWFya3MgYWxsIHJvd3MgYXMgdG91Y2hlZCAoYmVmb3JlIGZvcm0gc3VibWl0KS5cbiAgICAgKi9cbiAgICB0b3VjaEFsbDogKCkgPT4gdm9pZDtcbn1cblxuLyoqXG4gKiBUUjogVGVrcmFybGF5YW4gdmVyaSB5YXDEsWxhcsSxbsSxIChSZXBlYXRlci9Db2xsZWN0aW9uKSB5w7ZuZXRlbiBhbGFuIHPEsW7EsWbEsS5cbiAqXG4gKiBCdSBzxLFuxLFmIMWfdSDDtnplbGxpa2xlcmkgc2HEn2xhcjpcbiAqIC0gKipEaW5hbWlrIFNhdMSxcmxhcioqOiBLdWxsYW7EsWPEsSBzYXTEsXIgZWtsZXlpcCBzaWxlYmlsaXJcbiAqIC0gKipBbHQgQWxhbiBZw7ZuZXRpbWkqKjogSGVyIHNhdMSxcmRhIHRhbsSxbWzEsSBmaWVsZCdsYXIgYnVsdW51clxuICogLSAqKlJlYWt0aWYgU3RhdGUqKjogQW5ndWxhciBTaWduYWxzIGlsZSB0w7xtIHNhdMSxcmxhciByZWFrdGlmXG4gKiAtICoqVmFsaWRhc3lvbioqOiBTYXTEsXIgYmF6bMSxIHZlIGRpemkgYmF6bMSxIHZhbGlkYXN5b25cbiAqIC0gKipTxLFyYWxhbWEqKjogT3BzaXlvbmVsIGRyYWctZHJvcCBzxLFyYWxhbWEgZGVzdGXEn2lcbiAqXG4gKiBFTjogRmllbGQgY2xhc3MgZm9yIG1hbmFnaW5nIHJlcGVhdGluZyBkYXRhIHN0cnVjdHVyZXMgKFJlcGVhdGVyL0NvbGxlY3Rpb24pLlxuICpcbiAqIFRoaXMgY2xhc3MgcHJvdmlkZXM6XG4gKiAtICoqRHluYW1pYyBSb3dzKio6IFVzZXIgY2FuIGFkZCBhbmQgcmVtb3ZlIHJvd3NcbiAqIC0gKipTdWItZmllbGQgTWFuYWdlbWVudCoqOiBFYWNoIHJvdyBjb250YWlucyBkZWZpbmVkIGZpZWxkc1xuICogLSAqKlJlYWN0aXZlIFN0YXRlKio6IEFsbCByb3dzIHJlYWN0aXZlIHdpdGggQW5ndWxhciBTaWduYWxzXG4gKiAtICoqVmFsaWRhdGlvbioqOiBSb3ctbGV2ZWwgYW5kIGFycmF5LWxldmVsIHZhbGlkYXRpb25cbiAqIC0gKipTb3J0aW5nKio6IE9wdGlvbmFsIGRyYWctZHJvcCBzb3J0aW5nIHN1cHBvcnRcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gRmF0dXJhIGthbGVtbGVyaSBpw6dpbiBhcnJheSBmaWVsZFxuICogY29uc3QgbGluZUl0ZW1zID0gbmV3IEFycmF5RmllbGQoXG4gKiAgICdpdGVtcycsXG4gKiAgICdLYWxlbWxlcicsXG4gKiAgIFtcbiAqICAgICBuZXcgU3RyaW5nRmllbGQoJ2Rlc2NyaXB0aW9uJywgJ0HDp8Sxa2xhbWEnLCB7IHJlcXVpcmVkOiB0cnVlIH0pLFxuICogICAgIG5ldyBOdW1iZXJGaWVsZCgncXVhbnRpdHknLCAnTWlrdGFyJywgeyBtaW46IDEsIHJlcXVpcmVkOiB0cnVlIH0pLFxuICogICAgIG5ldyBOdW1iZXJGaWVsZCgncHJpY2UnLCAnQmlyaW0gRml5YXQnLCB7IG1pbjogMCwgcmVxdWlyZWQ6IHRydWUgfSlcbiAqICAgXSxcbiAqICAgeyBtaW46IDEsIG1heDogMTAsIHNvcnRhYmxlOiB0cnVlIH1cbiAqICk7XG4gKlxuICogLy8gU3RhdGUgb2x1xZ90dXJcbiAqIGNvbnN0IHN0YXRlID0gbGluZUl0ZW1zLmNyZWF0ZUFycmF5U3RhdGUoW1xuICogICB7IGRlc2NyaXB0aW9uOiAnw5xyw7xuIEEnLCBxdWFudGl0eTogMiwgcHJpY2U6IDEwMCB9XG4gKiBdKTtcbiAqXG4gKiAvLyBZZW5pIHNhdMSxciBla2xlXG4gKiBzdGF0ZS5hZGQoeyBkZXNjcmlwdGlvbjogJycsIHF1YW50aXR5OiAxLCBwcmljZTogMCB9KTtcbiAqXG4gKiAvLyBTYXTEsXIgc2lsXG4gKiBzdGF0ZS5yZW1vdmUoc3RhdGUuaXRlbXMoKVswXS5pZCk7XG4gKlxuICogLy8gRm9ybSBzdWJtaXQgacOnaW4gZGXEn2VybGVyaSBhbFxuICogY29uc3QgZGF0YSA9IHN0YXRlLnZhbHVlcygpO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBBcnJheUZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPFJlY29yZDxzdHJpbmcsIHVua25vd24+W10+IHtcbiAgICByZWFkb25seSB0eXBlID0gJ2FycmF5JztcbiAgICAvKipcbiAgICAgKiBUUjogQXJyYXlGaWVsZCBjb25zdHJ1Y3Rvci4gQWx0IGFsYW5sYXIgdmUgeWFwxLFsYW5kxLFybWEgaWxlIGRpemkgYWxhbsSxIG9sdcWfdHVydXIuXG4gICAgICpcbiAgICAgKiBFTjogQXJyYXlGaWVsZCBjb25zdHJ1Y3Rvci4gQ3JlYXRlcyBhcnJheSBmaWVsZCB3aXRoIHN1Yi1maWVsZHMgYW5kIGNvbmZpZ3VyYXRpb24uXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsSAvIEVOOiBVbmlxdWUgZmllbGQgaWRlbnRpZmllclxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBVSSdkYSBnw7ZzdGVyaWxlY2VrIGV0aWtldCAvIEVOOiBMYWJlbCB0byBkaXNwbGF5IGluIFVJXG4gICAgICogQHBhcmFtIGl0ZW1GaWVsZHMgLSBUUjogSGVyIHNhdMSxcmRhIGJ1bHVuYWNhayBhbGFuIHRhbsSxbWxhcsSxIC8gRU46IEZpZWxkIGRlZmluaXRpb25zIGZvciBlYWNoIHJvd1xuICAgICAqIEBwYXJhbSBjb25maWcgLSBUUjogRGl6aSBhbGFuIHlhcMSxbGFuZMSxcm1hc8SxIC8gRU46IEFycmF5IGZpZWxkIGNvbmZpZ3VyYXRpb25cbiAgICAgKi9cbiAgICBjb25zdHJ1Y3RvcihcbiAgICAgICAgbmFtZTogc3RyaW5nLFxuICAgICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgICBwdWJsaWMgcmVhZG9ubHkgaXRlbUZpZWxkczogSUZpZWxkPHVua25vd24+W10sXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSBjb25maWc6IEFycmF5RmllbGRDb25maWcgPSB7fVxuICAgICkge1xuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRGl6aSB2ZSBpw6dlcmnEn2kgacOnaW4gZGluYW1payBab2QgxZ9lbWFzxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBIZXIgc2F0xLFyxLFuIMWfZW1hc8SxbsSxIGJpcmxlxZ90aXJlcmVrIGJpciBkaXppIMWfZW1hc8SxIHTDvHJldGlyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgYSBkeW5hbWljIFpvZCBzY2hlbWEgZm9yIHRoZSBhcnJheSBhbmQgaXRzIGNvbnRlbnQuXG4gICAgICogRGVyaXZlcyBhbiBhcnJheSBzY2hlbWEgYnkgY29tYmluaW5nIGVhY2ggcm93J3Mgc2NoZW1hLlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IEFycmF5IHRpcGkgWm9kIMWfZW1hc8SxIC8gRU46IEFycmF5IHR5cGUgWm9kIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8UmVjb3JkPHN0cmluZywgdW5rbm93bj5bXT4ge1xuICAgICAgICAvLyBUUjogSGVyIGl0ZW0gacOnaW4gc2NoZW1hIG9sdcWfdHVyXG4gICAgICAgIC8vIEVOOiBDcmVhdGUgc2NoZW1hIGZvciBlYWNoIGl0ZW1cbiAgICAgICAgY29uc3QgaXRlbVNoYXBlOiB6LlpvZFJhd1NoYXBlID0ge307XG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5pdGVtRmllbGRzKSB7XG4gICAgICAgICAgICBpdGVtU2hhcGVbZmllbGQubmFtZV0gPSBmaWVsZC5zY2hlbWEoKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBpdGVtU2NoZW1hID0gei5vYmplY3QoaXRlbVNoYXBlKTtcblxuICAgICAgICBsZXQgYXJyYXlTY2hlbWEgPSB6LmFycmF5KGl0ZW1TY2hlbWEpO1xuXG4gICAgICAgIC8vIFRSOiBNaW4vTWF4IGxpbWl0bGVyaSB1eWd1bGFcbiAgICAgICAgLy8gRU46IEFwcGx5IE1pbi9NYXggbGltaXRzXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5taW4gIT0gbnVsbCkge1xuICAgICAgICAgICAgYXJyYXlTY2hlbWEgPSBhcnJheVNjaGVtYS5taW4odGhpcy5jb25maWcubWluLCB0KCdhcnJheS5taW4nLCB7IG1pbjogdGhpcy5jb25maWcubWluIH0pKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4ICE9IG51bGwpIHtcbiAgICAgICAgICAgIGFycmF5U2NoZW1hID0gYXJyYXlTY2hlbWEubWF4KHRoaXMuY29uZmlnLm1heCwgdCgnYXJyYXkubWF4JywgeyBtYXg6IHRoaXMuY29uZmlnLm1heCB9KSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVkKSB7XG4gICAgICAgICAgICBhcnJheVNjaGVtYSA9IGFycmF5U2NoZW1hLm1pbigxLCB0KCdyZXF1aXJlZCcpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBhcnJheVNjaGVtYSBhcyB1bmtub3duIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdPjtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogVUknZGEgw7Z6ZXQgZ8O2c3RlcmltaSBzYcSfbGFyLiBLYXnEsXQgc2F5xLFzxLFuxLEgZMO2bmVyLlxuICAgICAqXG4gICAgICogRU46IFByb3ZpZGVzIHN1bW1hcnkgZGlzcGxheSBpbiBVSS4gUmV0dXJucyByZWNvcmQgY291bnQuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogR8O2c3RlcmlsZWNlayBkaXppIGRlxJ9lcmkgLyBFTjogQXJyYXkgdmFsdWUgdG8gZGlzcGxheVxuICAgICAqIEByZXR1cm5zIFRSOiDDlnpldCBzdHJpbmcgLyBFTjogU3VtbWFyeSBzdHJpbmdcbiAgICAgKi9cbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdIHwgbnVsbCk6IHN0cmluZyB7XG4gICAgICAgIGlmICghdmFsdWUgfHwgdmFsdWUubGVuZ3RoID09PSAwKSByZXR1cm4gJy0nO1xuICAgICAgICByZXR1cm4gYCR7dmFsdWUubGVuZ3RofSBrYXnEsXRgO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFn2EgYWt0YXLEsW0gacOnaW4gdmVyaXlpIEpTT04gc3RyaW5nJ2Ugw6dldmlyaXIuXG4gICAgICpcbiAgICAgKiBFTjogQ29udmVydHMgZGF0YSB0byBKU09OIHN0cmluZyBmb3IgZXhwb3J0LlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEV4cG9ydCBlZGlsZWNlayBkZcSfZXIgLyBFTjogVmFsdWUgdG8gZXhwb3J0XG4gICAgICogQHJldHVybnMgVFI6IEpTT04gc3RyaW5nIHZleWEgbnVsbCAvIEVOOiBKU09OIHN0cmluZyBvciBudWxsXG4gICAgICovXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IFJlY29yZDxzdHJpbmcsIHVua25vd24+W10gfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgICAgIGlmICghdmFsdWUpIHJldHVybiBudWxsO1xuICAgICAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIChJbXBvcnQpIGnFn2xlci5cbiAgICAgKiBKU09OIHN0cmluZyB2ZXlhIGRvxJ9ydWRhbiBBcnJheSBuZXNuZXNpIGthYnVsIGVkZXIuXG4gICAgICpcbiAgICAgKiBFTjogUHJvY2Vzc2VzIGRhdGEgZnJvbSBhbiBleHRlcm5hbCBzb3VyY2UgKEltcG9ydCkuXG4gICAgICogQWNjZXB0cyBKU09OIHN0cmluZyBvciBkaXJlY3QgQXJyYXkgb2JqZWN0LlxuICAgICAqXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gaW1wb3J0IHZlcmlzaSAvIEVOOiBSYXcgaW1wb3J0IGRhdGFcbiAgICAgKiBAcmV0dXJucyBUUjogUGFyc2UgZWRpbG1pxZ8gZGl6aSB2ZXlhIG51bGwgLyBFTjogUGFyc2VkIGFycmF5IG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IFJlY29yZDxzdHJpbmcsIHVua25vd24+W10gfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsIHx8IHJhdyA9PT0gJycpIHJldHVybiBudWxsO1xuXG4gICAgICAgIC8vIFRSOiBKU09OIHN0cmluZ1xuICAgICAgICAvLyBFTjogSlNPTiBzdHJpbmdcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHBhcnNlZCA9IEpTT04ucGFyc2UocmF3KTtcbiAgICAgICAgICAgICAgICBpZiAoQXJyYXkuaXNBcnJheShwYXJzZWQpKSByZXR1cm4gcGFyc2VkO1xuICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogQXJyYXlcbiAgICAgICAgLy8gRU46IEFycmF5XG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KHJhdykpIHJldHVybiByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj5bXTtcblxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBUUjogQXJyYXkgU3RhdGUgWcO2bmV0aW1pXG4gICAgLy8gRU46IEFycmF5IFN0YXRlIE1hbmFnZW1lbnRcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEaXppbmluIHJlYWt0aWYgZHVydW0gecO2bmV0aW1pbmkgKFN0YXRlIE1hbmFnZW1lbnQpIGJhxZ9sYXTEsXIuXG4gICAgICogQW5ndWxhciBTaWduYWxzIGt1bGxhbmFyYWsgbGlzdGV5aSwgdmFsaWRhc3lvbnUgdmUgQ1JVRCBpxZ9sZW1sZXJpbmkgecO2bmV0ZW4gYmlyIEFQSSBkw7ZuZMO8csO8ci5cbiAgICAgKlxuICAgICAqIEVOOiBJbml0aWFsaXplcyB0aGUgcmVhY3RpdmUgc3RhdGUgbWFuYWdlbWVudCBvZiB0aGUgYXJyYXkuXG4gICAgICogUmV0dXJucyBhbiBBUEkgbWFuYWdpbmcgdGhlIGxpc3QsIHZhbGlkYXRpb24sIGFuZCBDUlVEIG9wZXJhdGlvbnMgdXNpbmcgQW5ndWxhciBTaWduYWxzLlxuICAgICAqXG4gICAgICogQHBhcmFtIGluaXRpYWwgLSBUUjogQmHFn2xhbmfEscOnIHZlcmlzaSAvIEVOOiBJbml0aWFsIGRhdGFcbiAgICAgKiBAcmV0dXJucyBUUjogRGl6aSBkdXJ1bSBuZXNuZXNpIC8gRU46IEFycmF5IHN0YXRlIG9iamVjdFxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogY29uc3Qgc3RhdGUgPSBhcnJheUZpZWxkLmNyZWF0ZUFycmF5U3RhdGUoW1xuICAgICAqICAgeyBuYW1lOiAnSXRlbSAxJywgcHJpY2U6IDEwMCB9LFxuICAgICAqICAgeyBuYW1lOiAnSXRlbSAyJywgcHJpY2U6IDIwMCB9XG4gICAgICogXSk7XG4gICAgICpcbiAgICAgKiAvLyBUZW1wbGF0ZSdkZSBrdWxsYW7EsW1cbiAgICAgKiBAZm9yIChpdGVtIG9mIHN0YXRlLml0ZW1zKCk7IHRyYWNrIGl0ZW0uaWQpIHtcbiAgICAgKiAgIDxkaXY+XG4gICAgICogICAgIDxpbnB1dCBbdmFsdWVdPVwiaXRlbS5maWVsZHNbJ25hbWUnXS52YWx1ZSgpXCIgLz5cbiAgICAgKiAgICAgPGJ1dHRvbiAoY2xpY2spPVwic3RhdGUucmVtb3ZlKGl0ZW0uaWQpXCI+U2lsPC9idXR0b24+XG4gICAgICogICA8L2Rpdj5cbiAgICAgKiB9XG4gICAgICogYGBgXG4gICAgICovXG4gICAgY3JlYXRlQXJyYXlTdGF0ZShpbml0aWFsOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdID0gW10pOiBBcnJheUZpZWxkU3RhdGUge1xuICAgICAgICBjb25zdCBpdGVtcyA9IHNpZ25hbDxBcnJheUl0ZW1TdGF0ZVtdPihcbiAgICAgICAgICAgIGluaXRpYWwubWFwKChkYXRhKSA9PiB0aGlzLmNyZWF0ZUl0ZW0oZGF0YSkpXG4gICAgICAgICk7XG5cbiAgICAgICAgLy8gVFI6IEl0ZW0nbGFyxLFuIGFubMSxayBkZcSfZXJsZXJpbmkgdG9wbGF5xLFwIHRlayBiaXIgZGl6aSBvbGFyYWsgc3VuYXJcbiAgICAgICAgLy8gRU46IEFnZ3JlZ2F0ZXMgaW5zdGFudCB2YWx1ZXMgb2YgaXRlbXMgYW5kIHByZXNlbnRzIGFzIGEgc2luZ2xlIGFycmF5XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IGNvbXB1dGVkKCgpID0+XG4gICAgICAgICAgICBpdGVtcygpLm1hcCgoaXRlbSkgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fTtcbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IFtuYW1lLCBmdl0gb2YgT2JqZWN0LmVudHJpZXMoaXRlbS5maWVsZHMpKSB7XG4gICAgICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LnZhbHVlKCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgICAgICAgICB9KVxuICAgICAgICApO1xuXG4gICAgICAgIC8vIFRSOiBUw7xtIGl0ZW0nbGFyIGdlw6dlcmxpeXNlIGRpemkgZ2XDp2VybGlkaXJcbiAgICAgICAgLy8gRU46IEFycmF5IGlzIHZhbGlkIGlmIGFsbCBpdGVtcyBhcmUgdmFsaWRcbiAgICAgICAgY29uc3QgdmFsaWQgPSBjb21wdXRlZCgoKSA9PiBpdGVtcygpLmV2ZXJ5KChpdGVtKSA9PiBpdGVtLnZhbGlkKCkpKTtcblxuICAgICAgICBjb25zdCBjb3VudCA9IGNvbXB1dGVkKCgpID0+IGl0ZW1zKCkubGVuZ3RoKTtcblxuICAgICAgICAvLyBUUjogTWF4IHPEsW7EsXIga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBNYXggbGltaXQgY2hlY2tcbiAgICAgICAgY29uc3QgY2FuQWRkID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1heCA9PSBudWxsKSByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgIHJldHVybiBjb3VudCgpIDwgdGhpcy5jb25maWcubWF4O1xuICAgICAgICB9KTtcblxuICAgICAgICAvLyBUUjogTWluIHPEsW7EsXIga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBNaW4gbGltaXQgY2hlY2tcbiAgICAgICAgY29uc3QgY2FuUmVtb3ZlID0gY29tcHV0ZWQoKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgbWluID0gdGhpcy5jb25maWcubWluID8/IDA7XG4gICAgICAgICAgICByZXR1cm4gY291bnQoKSA+IG1pbjtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgLy8gVFI6IEVrbGVtZSBmb25rc2l5b251XG4gICAgICAgIC8vIEVOOiBBZGQgZnVuY3Rpb25cbiAgICAgICAgY29uc3QgYWRkID0gKGluaXRpYWw6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pOiB2b2lkID0+IHtcbiAgICAgICAgICAgIGlmICghY2FuQWRkKCkpIHJldHVybjtcbiAgICAgICAgICAgIGl0ZW1zLnVwZGF0ZSgoYXJyKSA9PiBbLi4uYXJyLCB0aGlzLmNyZWF0ZUl0ZW0oaW5pdGlhbCldKTtcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBUUjogU2lsbWUgZm9ua3NpeW9udVxuICAgICAgICAvLyBFTjogUmVtb3ZlIGZ1bmN0aW9uXG4gICAgICAgIGNvbnN0IHJlbW92ZSA9IChpZDogc3RyaW5nKTogdm9pZCA9PiB7XG4gICAgICAgICAgICBpZiAoIWNhblJlbW92ZSgpKSByZXR1cm47XG4gICAgICAgICAgICBpdGVtcy51cGRhdGUoKGFycikgPT4gYXJyLmZpbHRlcigoaXRlbSkgPT4gaXRlbS5pZCAhPT0gaWQpKTtcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBUUjogU8SxcmFsYW1hIGZvbmtzaXlvbnVcbiAgICAgICAgLy8gRU46IFJlb3JkZXIgZnVuY3Rpb25cbiAgICAgICAgY29uc3QgbW92ZSA9IChmcm9tSW5kZXg6IG51bWJlciwgdG9JbmRleDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgICAgICAgICBpdGVtcy51cGRhdGUoKGFycikgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IHJlc3VsdCA9IFsuLi5hcnJdO1xuICAgICAgICAgICAgICAgIGNvbnN0IFtyZW1vdmVkXSA9IHJlc3VsdC5zcGxpY2UoZnJvbUluZGV4LCAxKTtcbiAgICAgICAgICAgICAgICByZXN1bHQuc3BsaWNlKHRvSW5kZXgsIDAsIHJlbW92ZWQpO1xuICAgICAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBUUjogVGVtaXpsZW1lIGZvbmtzaXlvbnVcbiAgICAgICAgLy8gRU46IENsZWFyIGZ1bmN0aW9uXG4gICAgICAgIGNvbnN0IGNsZWFyID0gKCk6IHZvaWQgPT4ge1xuICAgICAgICAgICAgY29uc3QgbWluID0gdGhpcy5jb25maWcubWluID8/IDA7XG4gICAgICAgICAgICBpZiAobWluID4gMCkge1xuICAgICAgICAgICAgICAgIC8vIFRSOiBNaW4ga2FkYXIgYm/FnyBpdGVtIGLEsXJha1xuICAgICAgICAgICAgICAgIC8vIEVOOiBMZWF2ZSBlbXB0eSBpdGVtcyB1cCB0byBtaW5cbiAgICAgICAgICAgICAgICBpdGVtcy5zZXQoQXJyYXkuZnJvbSh7IGxlbmd0aDogbWluIH0sICgpID0+IHRoaXMuY3JlYXRlSXRlbSgpKSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIGl0ZW1zLnNldChbXSk7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gVFI6IFTDvG0gc2F0xLFybGFyxLEgdG91Y2hlZCB5YXBcbiAgICAgICAgLy8gRU46IFRvdWNoIGFsbCByb3dzXG4gICAgICAgIGNvbnN0IHRvdWNoQWxsID0gKCk6IHZvaWQgPT4ge1xuICAgICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKCkpIHtcbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGZ2IG9mIE9iamVjdC52YWx1ZXMoaXRlbS5maWVsZHMpKSB7XG4gICAgICAgICAgICAgICAgICAgIGZ2LnRvdWNoZWQuc2V0KHRydWUpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICByZXR1cm4geyBpdGVtcywgdmFsdWVzLCB2YWxpZCwgY291bnQsIGNhbkFkZCwgY2FuUmVtb3ZlLCBhZGQsIHJlbW92ZSwgbW92ZSwgY2xlYXIsIHRvdWNoQWxsIH07XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFllbmkgYmlyIHNhdMSxciAoSXRlbSkgb2x1xZ90dXJ1ciB2ZSBpw6dpbmRla2kgYWxhbmxhcsSxIGJhxZ9sYXTEsXIuXG4gICAgICogSGVyIHNhdMSxcmEgYmVuemVyc2l6IGJpciBJRCBhdGFyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgYSBuZXcgcm93IChJdGVtKSBhbmQgaW5pdGlhbGl6ZXMgdGhlIGZpZWxkcyB3aXRoaW4gaXQuXG4gICAgICogQXNzaWducyBhIHVuaXF1ZSBJRCB0byBlYWNoIHJvdy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBkYXRhIC0gVFI6IFNhdMSxcsSxbiBiYcWfbGFuZ8Sxw6cgdmVyaXNpIC8gRU46IEluaXRpYWwgZGF0YSBmb3IgdGhlIHJvd1xuICAgICAqIEByZXR1cm5zIFRSOiBPbHXFn3R1cnVsYW4gc2F0xLFyIHN0YXRlJ2kgLyBFTjogQ3JlYXRlZCByb3cgc3RhdGVcbiAgICAgKi9cbiAgICBwcml2YXRlIGNyZWF0ZUl0ZW0oZGF0YTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSk6IEFycmF5SXRlbVN0YXRlIHtcbiAgICAgICAgY29uc3QgaWQgPSB0aGlzLmdlbmVyYXRlSWQoKTtcblxuICAgICAgICBjb25zdCBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+ID0ge307XG4gICAgICAgIGZvciAoY29uc3QgZmllbGQgb2YgdGhpcy5pdGVtRmllbGRzKSB7XG4gICAgICAgICAgICBjb25zdCBpbml0aWFsID0gZGF0YVtmaWVsZC5uYW1lXSA/PyBudWxsO1xuICAgICAgICAgICAgZmllbGRzW2ZpZWxkLm5hbWVdID0gZmllbGQuY3JlYXRlVmFsdWUoaW5pdGlhbCk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCB2YWxpZCA9IGNvbXB1dGVkKCgpID0+XG4gICAgICAgICAgICBPYmplY3QudmFsdWVzKGZpZWxkcykuZXZlcnkoKGZ2KSA9PiBmdi52YWxpZCgpKVxuICAgICAgICApO1xuXG4gICAgICAgIGNvbnN0IGVycm9ycyA9IGNvbXB1dGVkKCgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVsbD4gPSB7fTtcbiAgICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIGZ2XSBvZiBPYmplY3QuZW50cmllcyhmaWVsZHMpKSB7XG4gICAgICAgICAgICAgICAgcmVzdWx0W25hbWVdID0gZnYuZXJyb3IoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiB7IGlkLCBmaWVsZHMsIHZhbGlkLCBlcnJvcnMgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVuemVyc2l6IHNhdMSxciBJRCdzaSDDvHJldGlyLlxuICAgICAqXG4gICAgICogRU46IEdlbmVyYXRlcyB1bmlxdWUgcm93IElELlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IEJlbnplcnNpeiBJRCAvIEVOOiBVbmlxdWUgSURcbiAgICAgKi9cbiAgICBwcml2YXRlIGdlbmVyYXRlSWQoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuIE1hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnN1YnN0cmluZygyLCAxNSk7XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gICAgLy8gVFI6IFlhcmTEsW1jxLEgTWV0b2RsYXJcbiAgICAvLyBFTjogSGVscGVyIE1ldGhvZHNcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICAgIC8qKlxuICAgICAqIFRSOiBEaXppIGnDp2luZGUga3VsbGFuxLFsYW4gYWx0IGFsYW4gdGFuxLFtbGFyxLFuxLEgZMO2bmTDvHLDvHIuXG4gICAgICpcbiAgICAgKiBFTjogUmV0dXJucyB0aGUgc3ViLWZpZWxkIGRlZmluaXRpb25zIHVzZWQgaW4gdGhlIGFycmF5LlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IEFsdCBhbGFuIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBzdWItZmllbGRzXG4gICAgICovXG4gICAgZ2V0SXRlbUZpZWxkcygpOiBJRmllbGQ8dW5rbm93bj5bXSB7XG4gICAgICAgIHJldHVybiB0aGlzLml0ZW1GaWVsZHM7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJlbGlybGkgYmlyIGFsYW7EsSBpc21pbmUgZ8O2cmUgYnVsdXIuXG4gICAgICpcbiAgICAgKiBFTjogRmluZHMgYSBzcGVjaWZpYyBmaWVsZCBieSBpdHMgbmFtZS5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXG4gICAgICogQHJldHVybnMgVFI6IEJ1bHVuYW4gYWxhbiB2ZXlhIHVuZGVmaW5lZCAvIEVOOiBGb3VuZCBmaWVsZCBvciB1bmRlZmluZWRcbiAgICAgKi9cbiAgICBnZXRJdGVtRmllbGQobmFtZTogc3RyaW5nKTogSUZpZWxkPHVua25vd24+IHwgdW5kZWZpbmVkIHtcbiAgICAgICAgcmV0dXJuIHRoaXMuaXRlbUZpZWxkcy5maW5kKGYgPT4gZi5uYW1lID09PSBuYW1lKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogU2F0xLFyIGnDp2luIGJhxZ9sxLFrIG9sdcWfdHVydXIuIENvbmZpZydkZWtpIGl0ZW1UaXRsZSDFn2FibG9udW51IGt1bGxhbsSxci5cbiAgICAgKlxuICAgICAqIEVOOiBHZW5lcmF0ZXMgdGl0bGUgZm9yIGEgcm93LiBVc2VzIGl0ZW1UaXRsZSB0ZW1wbGF0ZSBmcm9tIGNvbmZpZy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSBpbmRleCAtIFRSOiBTYXTEsXIgaW5kZWtzaSAoMC1iYXNlZCkgLyBFTjogUm93IGluZGV4ICgwLWJhc2VkKVxuICAgICAqIEByZXR1cm5zIFRSOiBPbHXFn3R1cnVsYW4gYmHFn2zEsWsgLyBFTjogR2VuZXJhdGVkIHRpdGxlXG4gICAgICovXG4gICAgZ2V0SXRlbVRpdGxlKGluZGV4OiBudW1iZXIpOiBzdHJpbmcge1xuICAgICAgICBpZiAodGhpcy5jb25maWcuaXRlbVRpdGxlKSB7XG4gICAgICAgICAgICByZXR1cm4gdGhpcy5jb25maWcuaXRlbVRpdGxlLnJlcGxhY2UoJ3tpbmRleH0nLCBTdHJpbmcoaW5kZXggKyAxKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGAke3RoaXMubGFiZWx9ICMke2luZGV4ICsgMX1gO1xuICAgIH1cbn0iXX0=