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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYXJyYXkuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9hcnJheS5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsTUFBTSxFQUFFLFFBQVEsRUFBMEIsTUFBTSxlQUFlLENBQUM7QUFDekUsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBbUMsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBbU43RDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0ErQ0c7QUFDSCxNQUFNLE9BQU8sVUFBVyxTQUFRLFNBQW9DO0lBZTVDO0lBQ0E7SUFmWCxJQUFJLEdBQUcsT0FBTyxDQUFDO0lBQ3hCOzs7Ozs7Ozs7T0FTRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDRyxVQUE2QixFQUM3QixTQUEyQixFQUFFO1FBRTdDLEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBSFgsZUFBVSxHQUFWLFVBQVUsQ0FBbUI7UUFDN0IsV0FBTSxHQUFOLE1BQU0sQ0FBdUI7SUFHakQsQ0FBQztJQUVEOzs7Ozs7OztPQVFHO0lBQ0gsTUFBTTtRQUNGLG1DQUFtQztRQUNuQyxrQ0FBa0M7UUFDbEMsTUFBTSxTQUFTLEdBQWtCLEVBQUUsQ0FBQztRQUNwQyxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNsQyxTQUFTLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxNQUFNLEVBQUUsQ0FBQztRQUMzQyxDQUFDO1FBQ0QsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDLE1BQU0sQ0FBQyxTQUFTLENBQUMsQ0FBQztRQUV2QyxJQUFJLFdBQVcsR0FBRyxDQUFDLENBQUMsS0FBSyxDQUFDLFVBQVUsQ0FBQyxDQUFDO1FBRXRDLCtCQUErQjtRQUMvQiwyQkFBMkI7UUFDM0IsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsSUFBSSxJQUFJLEVBQUUsQ0FBQztZQUMxQixXQUFXLEdBQUcsV0FBVyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsRUFBRSxDQUFDLENBQUMsV0FBVyxFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxDQUFDO1FBQzdGLENBQUM7UUFDRCxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxJQUFJLElBQUksRUFBRSxDQUFDO1lBQzFCLFdBQVcsR0FBRyxXQUFXLENBQUMsR0FBRyxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxFQUFFLENBQUMsQ0FBQyxXQUFXLEVBQUUsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxHQUFHLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDN0YsQ0FBQztRQUNELElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUN2QixXQUFXLEdBQUcsV0FBVyxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUM7UUFDcEQsQ0FBQztRQUVELE9BQU8sV0FBOEQsQ0FBQztJQUMxRSxDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNNLE9BQU8sQ0FBQyxLQUF1QztRQUNwRCxJQUFJLENBQUMsS0FBSyxJQUFJLEtBQUssQ0FBQyxNQUFNLEtBQUssQ0FBQztZQUFFLE9BQU8sR0FBRyxDQUFDO1FBQzdDLE9BQU8sR0FBRyxLQUFLLENBQUMsTUFBTSxRQUFRLENBQUM7SUFDbkMsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDTSxRQUFRLENBQUMsS0FBdUM7UUFDckQsSUFBSSxDQUFDLEtBQUs7WUFBRSxPQUFPLElBQUksQ0FBQztRQUN4QixPQUFPLElBQUksQ0FBQyxTQUFTLENBQUMsS0FBSyxDQUFDLENBQUM7SUFDakMsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssRUFBRTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBRTNDLGtCQUFrQjtRQUNsQixrQkFBa0I7UUFDbEIsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUMxQixJQUFJLENBQUM7Z0JBQ0QsTUFBTSxNQUFNLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxHQUFHLENBQUMsQ0FBQztnQkFDL0IsSUFBSSxLQUFLLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQztvQkFBRSxPQUFPLE1BQU0sQ0FBQztZQUM3QyxDQUFDO1lBQUMsTUFBTSxDQUFDO2dCQUNMLE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7UUFDTCxDQUFDO1FBRUQsWUFBWTtRQUNaLFlBQVk7UUFDWixJQUFJLEtBQUssQ0FBQyxPQUFPLENBQUMsR0FBRyxDQUFDO1lBQUUsT0FBTyxHQUFnQyxDQUFDO1FBRWhFLE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7SUFFRCw4RUFBOEU7SUFDOUUsMkJBQTJCO0lBQzNCLDZCQUE2QjtJQUM3Qiw4RUFBOEU7SUFFOUU7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0F5Qkc7SUFDSCxnQkFBZ0IsQ0FBQyxVQUFxQyxFQUFFO1FBQ3BELE1BQU0sS0FBSyxHQUFHLE1BQU0sQ0FDaEIsT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFLENBQUMsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsQ0FBQyxDQUMvQyxDQUFDO1FBRUYsc0VBQXNFO1FBQ3RFLHdFQUF3RTtRQUN4RSxNQUFNLE1BQU0sR0FBRyxRQUFRLENBQUMsR0FBRyxFQUFFLENBQ3pCLEtBQUssRUFBRSxDQUFDLEdBQUcsQ0FBQyxDQUFDLElBQUksRUFBRSxFQUFFO1lBQ2pCLE1BQU0sTUFBTSxHQUE0QixFQUFFLENBQUM7WUFDM0MsS0FBSyxNQUFNLENBQUMsSUFBSSxFQUFFLEVBQUUsQ0FBQyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsSUFBSSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7Z0JBQ25ELE1BQU0sQ0FBQyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDOUIsQ0FBQztZQUNELE9BQU8sTUFBTSxDQUFDO1FBQ2xCLENBQUMsQ0FBQyxDQUNMLENBQUM7UUFFRiw4Q0FBOEM7UUFDOUMsNENBQTRDO1FBQzVDLE1BQU0sS0FBSyxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUUsQ0FBQyxLQUFLLEVBQUUsQ0FBQyxLQUFLLENBQUMsQ0FBQyxJQUFJLEVBQUUsRUFBRSxDQUFDLElBQUksQ0FBQyxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFFcEUsTUFBTSxLQUFLLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRSxDQUFDLEtBQUssRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDO1FBRTdDLHlCQUF5QjtRQUN6QixzQkFBc0I7UUFDdEIsTUFBTSxNQUFNLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtZQUN6QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxJQUFJLElBQUk7Z0JBQUUsT0FBTyxJQUFJLENBQUM7WUFDekMsT0FBTyxLQUFLLEVBQUUsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsQ0FBQztRQUNyQyxDQUFDLENBQUMsQ0FBQztRQUVILHlCQUF5QjtRQUN6QixzQkFBc0I7UUFDdEIsTUFBTSxTQUFTLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtZQUM1QixNQUFNLEdBQUcsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7WUFDakMsT0FBTyxLQUFLLEVBQUUsR0FBRyxHQUFHLENBQUM7UUFDekIsQ0FBQyxDQUFDLENBQUM7UUFFSCx3QkFBd0I7UUFDeEIsbUJBQW1CO1FBQ25CLE1BQU0sR0FBRyxHQUFHLENBQUMsVUFBbUMsRUFBRSxFQUFRLEVBQUU7WUFDeEQsSUFBSSxDQUFDLE1BQU0sRUFBRTtnQkFBRSxPQUFPO1lBQ3RCLEtBQUssQ0FBQyxNQUFNLENBQUMsQ0FBQyxHQUFHLEVBQUUsRUFBRSxDQUFDLENBQUMsR0FBRyxHQUFHLEVBQUUsSUFBSSxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLENBQUM7UUFDOUQsQ0FBQyxDQUFDO1FBRUYsdUJBQXVCO1FBQ3ZCLHNCQUFzQjtRQUN0QixNQUFNLE1BQU0sR0FBRyxDQUFDLEVBQVUsRUFBUSxFQUFFO1lBQ2hDLElBQUksQ0FBQyxTQUFTLEVBQUU7Z0JBQUUsT0FBTztZQUN6QixLQUFLLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLENBQUMsTUFBTSxDQUFDLENBQUMsSUFBSSxFQUFFLEVBQUUsQ0FBQyxJQUFJLENBQUMsRUFBRSxLQUFLLEVBQUUsQ0FBQyxDQUFDLENBQUM7UUFDaEUsQ0FBQyxDQUFDO1FBRUYsMEJBQTBCO1FBQzFCLHVCQUF1QjtRQUN2QixNQUFNLElBQUksR0FBRyxDQUFDLFNBQWlCLEVBQUUsT0FBZSxFQUFRLEVBQUU7WUFDdEQsS0FBSyxDQUFDLE1BQU0sQ0FBQyxDQUFDLEdBQUcsRUFBRSxFQUFFO2dCQUNqQixNQUFNLE1BQU0sR0FBRyxDQUFDLEdBQUcsR0FBRyxDQUFDLENBQUM7Z0JBQ3hCLE1BQU0sQ0FBQyxPQUFPLENBQUMsR0FBRyxNQUFNLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQUMsQ0FBQztnQkFDOUMsTUFBTSxDQUFDLE1BQU0sQ0FBQyxPQUFPLEVBQUUsQ0FBQyxFQUFFLE9BQU8sQ0FBQyxDQUFDO2dCQUNuQyxPQUFPLE1BQU0sQ0FBQztZQUNsQixDQUFDLENBQUMsQ0FBQztRQUNQLENBQUMsQ0FBQztRQUVGLDJCQUEyQjtRQUMzQixxQkFBcUI7UUFDckIsTUFBTSxLQUFLLEdBQUcsR0FBUyxFQUFFO1lBQ3JCLE1BQU0sR0FBRyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxJQUFJLENBQUMsQ0FBQztZQUNqQyxJQUFJLEdBQUcsR0FBRyxDQUFDLEVBQUUsQ0FBQztnQkFDViwrQkFBK0I7Z0JBQy9CLGtDQUFrQztnQkFDbEMsS0FBSyxDQUFDLEdBQUcsQ0FBQyxLQUFLLENBQUMsSUFBSSxDQUFDLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxFQUFFLEdBQUcsRUFBRSxDQUFDLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQyxDQUFDLENBQUM7WUFDcEUsQ0FBQztpQkFBTSxDQUFDO2dCQUNKLEtBQUssQ0FBQyxHQUFHLENBQUMsRUFBRSxDQUFDLENBQUM7WUFDbEIsQ0FBQztRQUNMLENBQUMsQ0FBQztRQUVGLGdDQUFnQztRQUNoQyxxQkFBcUI7UUFDckIsTUFBTSxRQUFRLEdBQUcsR0FBUyxFQUFFO1lBQ3hCLEtBQUssTUFBTSxJQUFJLElBQUksS0FBSyxFQUFFLEVBQUUsQ0FBQztnQkFDekIsS0FBSyxNQUFNLEVBQUUsSUFBSSxNQUFNLENBQUMsTUFBTSxDQUFDLElBQUksQ0FBQyxNQUFNLENBQUMsRUFBRSxDQUFDO29CQUMxQyxFQUFFLENBQUMsT0FBTyxDQUFDLEdBQUcsQ0FBQyxJQUFJLENBQUMsQ0FBQztnQkFDekIsQ0FBQztZQUNMLENBQUM7UUFDTCxDQUFDLENBQUM7UUFFRixPQUFPLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxLQUFLLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxTQUFTLEVBQUUsR0FBRyxFQUFFLE1BQU0sRUFBRSxJQUFJLEVBQUUsS0FBSyxFQUFFLFFBQVEsRUFBRSxDQUFDO0lBQ2xHLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSyxVQUFVLENBQUMsT0FBZ0MsRUFBRTtRQUNqRCxNQUFNLEVBQUUsR0FBRyxJQUFJLENBQUMsVUFBVSxFQUFFLENBQUM7UUFFN0IsTUFBTSxNQUFNLEdBQXdDLEVBQUUsQ0FBQztRQUN2RCxLQUFLLE1BQU0sS0FBSyxJQUFJLElBQUksQ0FBQyxVQUFVLEVBQUUsQ0FBQztZQUNsQyxNQUFNLE9BQU8sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxJQUFJLElBQUksQ0FBQztZQUN6QyxNQUFNLENBQUMsS0FBSyxDQUFDLElBQUksQ0FBQyxHQUFHLEtBQUssQ0FBQyxXQUFXLENBQUMsT0FBTyxDQUFDLENBQUM7UUFDcEQsQ0FBQztRQUVELE1BQU0sS0FBSyxHQUFHLFFBQVEsQ0FBQyxHQUFHLEVBQUUsQ0FDeEIsTUFBTSxDQUFDLE1BQU0sQ0FBQyxNQUFNLENBQUMsQ0FBQyxLQUFLLENBQUMsQ0FBQyxFQUFFLEVBQUUsRUFBRSxDQUFDLEVBQUUsQ0FBQyxLQUFLLEVBQUUsQ0FBQyxDQUNsRCxDQUFDO1FBRUYsTUFBTSxNQUFNLEdBQUcsUUFBUSxDQUFDLEdBQUcsRUFBRTtZQUN6QixNQUFNLE1BQU0sR0FBa0MsRUFBRSxDQUFDO1lBQ2pELEtBQUssTUFBTSxDQUFDLElBQUksRUFBRSxFQUFFLENBQUMsSUFBSSxNQUFNLENBQUMsT0FBTyxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7Z0JBQzlDLE1BQU0sQ0FBQyxJQUFJLENBQUMsR0FBRyxFQUFFLENBQUMsS0FBSyxFQUFFLENBQUM7WUFDOUIsQ0FBQztZQUNELE9BQU8sTUFBTSxDQUFDO1FBQ2xCLENBQUMsQ0FBQyxDQUFDO1FBRUgsT0FBTyxFQUFFLEVBQUUsRUFBRSxNQUFNLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDO0lBQ3pDLENBQUM7SUFFRDs7Ozs7O09BTUc7SUFDSyxVQUFVO1FBQ2QsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsUUFBUSxDQUFDLEVBQUUsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDLENBQUM7SUFDdkQsQ0FBQztJQUVELDhFQUE4RTtJQUM5RSx3QkFBd0I7SUFDeEIscUJBQXFCO0lBQ3JCLDhFQUE4RTtJQUU5RTs7Ozs7O09BTUc7SUFDSCxhQUFhO1FBQ1QsT0FBTyxJQUFJLENBQUMsVUFBVSxDQUFDO0lBQzNCLENBQUM7SUFFRDs7Ozs7OztPQU9HO0lBQ0gsWUFBWSxDQUFDLElBQVk7UUFDckIsT0FBTyxJQUFJLENBQUMsVUFBVSxDQUFDLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxJQUFJLEtBQUssSUFBSSxDQUFDLENBQUM7SUFDdEQsQ0FBQztJQUVEOzs7Ozs7O09BT0c7SUFDSCxZQUFZLENBQUMsS0FBYTtRQUN0QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUM7WUFDeEIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsQ0FBQyxPQUFPLENBQUMsU0FBUyxFQUFFLE1BQU0sQ0FBQyxLQUFLLEdBQUcsQ0FBQyxDQUFDLENBQUMsQ0FBQztRQUN2RSxDQUFDO1FBQ0QsT0FBTyxHQUFHLElBQUksQ0FBQyxLQUFLLEtBQUssS0FBSyxHQUFHLENBQUMsRUFBRSxDQUFDO0lBQ3pDLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHNpZ25hbCwgY29tcHV0ZWQsIFNpZ25hbCwgV3JpdGFibGVTaWduYWwgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XHJcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCBGaWVsZFZhbHVlLCBJRmllbGQsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBUZWtyYXJsYXlhbiB2ZXJpIHlhcMSxbGFyxLFuxLEgKFJlcGVhdGVyL0NvbGxlY3Rpb24pIHnDtm5ldGVuIGFsYW4gc8SxbsSxZsSxLlxyXG4gKiBGYXR1cmEga2FsZW1sZXJpLCB0ZWxlZm9uIG51bWFyYWxhcsSxIGxpc3Rlc2ksIGFkcmVzIGtvbGVrc2l5b25sYXLEsSBnaWJpXHJcbiAqIGRpbmFtaWsgZm9ybSBzYXTEsXJsYXLEsSBpw6dpbiBrdWxsYW7EsWzEsXIuIEhlciBzYXTEsXIga2VuZGkgYWx0IGFsYW5sYXLEsW5hIHNhaGlwdGlyLlxyXG4gKlxyXG4gKiBFTjogRmllbGQgY2xhc3MgZm9yIG1hbmFnaW5nIHJlcGVhdGluZyBkYXRhIHN0cnVjdHVyZXMgKFJlcGVhdGVyL0NvbGxlY3Rpb24pLlxyXG4gKiBVc2VkIGZvciBkeW5hbWljIGZvcm0gcm93cyBsaWtlIGludm9pY2UgaXRlbXMsIHBob25lIG51bWJlciBsaXN0cywgYWRkcmVzcyBjb2xsZWN0aW9ucy5cclxuICogRWFjaCByb3cgaGFzIGl0cyBvd24gc3ViLWZpZWxkcy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBBcnJheUZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBhcmF5w7x6w7wuXHJcbiAqIE1pbmltdW0vbWFrc2ltdW0ga2F5xLF0IHNhecSxc8SxLCBVSSBldGlrZXRsZXJpIHZlIHPEsXJhbGFtYSDDtnplbGxpa2xlcmluaSB0YW7EsW1sYXIuXHJcbiAqXHJcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIGludGVyZmFjZSBmb3IgQXJyYXlGaWVsZC5cclxuICogRGVmaW5lcyBtaW5pbXVtL21heGltdW0gcmVjb3JkIGNvdW50cywgVUkgbGFiZWxzLCBhbmQgc29ydGluZyBmZWF0dXJlcy5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgQXJyYXlGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IERpemlkZSBidWx1bm1hc8SxIGdlcmVrZW4gbWluaW11bSDDtsSfZSBzYXnEsXPEsS5cclxuICAgICAqXHJcbiAgICAgKiBFTjogTWluaW11bSBudW1iZXIgb2YgaXRlbXMgcmVxdWlyZWQgaW4gdGhlIGFycmF5LlxyXG4gICAgICpcclxuICAgICAqIEBkZWZhdWx0IDBcclxuICAgICAqL1xyXG4gICAgbWluPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERpeml5ZSBla2xlbmViaWxlY2VrIG1ha3NpbXVtIMO2xJ9lIHNhecSxc8SxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBNYXhpbXVtIG51bWJlciBvZiBpdGVtcyBhbGxvd2VkIGluIHRoZSBhcnJheS5cclxuICAgICAqXHJcbiAgICAgKiBAZGVmYXVsdCB1bmRlZmluZWQgKHPEsW7EsXJzxLF6KVxyXG4gICAgICovXHJcbiAgICBtYXg/OiBudW1iZXI7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogXCJFa2xlXCIgYnV0b251IGnDp2luIMO2emVsIGV0aWtldC5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3VzdG9tIGxhYmVsIGZvciB0aGUgXCJBZGRcIiBidXR0b24uXHJcbiAgICAgKlxyXG4gICAgICogQGRlZmF1bHQgJ0VrbGUnXHJcbiAgICAgKi9cclxuICAgIGFkZExhYmVsPzogc3RyaW5nO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFwiU2lsXCIgYnV0b251IGnDp2luIMO2emVsIGV0aWtldC5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ3VzdG9tIGxhYmVsIGZvciB0aGUgXCJSZW1vdmVcIiBidXR0b24uXHJcbiAgICAgKlxyXG4gICAgICogQGRlZmF1bHQgJ1NpbCdcclxuICAgICAqL1xyXG4gICAgcmVtb3ZlTGFiZWw/OiBzdHJpbmc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogS2F5xLF0bGFyxLFuIHPDvHLDvGtsZS1ixLFyYWsgaWxlIHllbmlkZW4gc8SxcmFsYW5hYmlsaXIgb2x1cCBvbG1hZMSxxJ/EsS5cclxuICAgICAqXHJcbiAgICAgKiBFTjogV2hldGhlciByZWNvcmRzIGNhbiBiZSByZW9yZGVyZWQgdmlhIGRyYWctYW5kLWRyb3AuXHJcbiAgICAgKlxyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgc29ydGFibGU/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEhlciBzYXTEsXIgacOnaW4gYmHFn2zEsWsgxZ9hYmxvbnUuIGB7aW5kZXh9YCBwbGFjZWhvbGRlcifEsSBzYXTEsXIgbnVtYXJhc8SxIGlsZSBkZcSfacWfdGlyaWxpci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogVGl0bGUgdGVtcGxhdGUgZm9yIGVhY2ggcm93LiBge2luZGV4fWAgcGxhY2Vob2xkZXIgaXMgcmVwbGFjZWQgd2l0aCByb3cgbnVtYmVyLlxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlICdLYWxlbSAje2luZGV4fScg4oaSICdLYWxlbSAjMScsICdLYWxlbSAjMidcclxuICAgICAqL1xyXG4gICAgaXRlbVRpdGxlPzogc3RyaW5nO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IERpemkgacOnaW5kZWtpIHRlayBiaXIgc2F0xLFyxLFuIChJdGVtKSBkdXJ1bXVudSB0ZW1zaWwgZWRlci5cclxuICogSGVyIHNhdMSxcsSxbiBiZW56ZXJzaXogSUQnc2ksIGFsdCBhbGFuIGRlxJ9lcmxlcmkgdmUga2VuZGkgdmFsaWRhc3lvbiBkdXJ1bXUgdmFyZMSxci5cclxuICpcclxuICogRU46IFJlcHJlc2VudHMgdGhlIHN0YXRlIG9mIGEgc2luZ2xlIHJvdyAoSXRlbSkgd2l0aGluIHRoZSBhcnJheS5cclxuICogRWFjaCByb3cgaGFzIGEgdW5pcXVlIElELCBzdWItZmllbGQgdmFsdWVzLCBhbmQgaXRzIG93biB2YWxpZGF0aW9uIHN0YXR1cy5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgQXJyYXlJdGVtU3RhdGUge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F0xLFyxLFuIGJlbnplcnNpeiBraW1sacSfaSAoVUkgZMO2bmfDvGxlcmkgdmUgdHJhY2tCeSBpw6dpbikuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFVuaXF1ZSBpZGVudGlmaWVyIG9mIHRoZSByb3cgKGZvciBVSSBsb29wcyBhbmQgdHJhY2tCeSkuXHJcbiAgICAgKi9cclxuICAgIGlkOiBzdHJpbmc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F0xLFyIGnDp2luZGVraSBhbHQgYWxhbmxhcsSxbiBkZcSfZXIgbmVzbmVsZXJpLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBWYWx1ZSBvYmplY3RzIG9mIHRoZSBzdWItZmllbGRzIHdpdGhpbiB0aGUgcm93LlxyXG4gICAgICovXHJcbiAgICBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFNhdMSxcsSxbiBnZcOnZXJsaWxpayBkdXJ1bXUgKFTDvG0gYWx0IGFsYW5sYXIgZ2XDp2VybGl5c2UgdHJ1ZSkuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFZhbGlkaXR5IHN0YXR1cyBvZiB0aGUgcm93IChUcnVlIGlmIGFsbCBzdWItZmllbGRzIGFyZSB2YWxpZCkuXHJcbiAgICAgKi9cclxuICAgIHZhbGlkOiBTaWduYWw8Ym9vbGVhbj47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F0xLFyIGnDp2luZGVraSBhbGFubGFyYSBhaXQgaGF0YSBtZXNhamxhcsSxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBFcnJvciBtZXNzYWdlcyBiZWxvbmdpbmcgdG8gdGhlIGZpZWxkcyB3aXRoaW4gdGhlIHJvdy5cclxuICAgICAqL1xyXG4gICAgZXJyb3JzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgc3RyaW5nIHwgbnVsbD4+O1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFTDvG0gZGl6aSBhbGFuxLFuxLFuIHJlYWt0aWYgZHVydW11bnUgdmUgecO2bmV0aW0gZm9ua3NpeW9ubGFyxLFuxLEgacOnZXJlbiBhcmF5w7x6LlxyXG4gKiBVSSBiaWxlxZ9lbmxlcmkgYnUgYXJhecO8eiDDvHplcmluZGVuIGRpeml5ZSBla2xlbWUsIMOnxLFrYXJtYSB2ZSBva3VtYSB5YXBhci5cclxuICpcclxuICogRU46IEludGVyZmFjZSBjb250YWluaW5nIHRoZSByZWFjdGl2ZSBzdGF0ZSBhbmQgbWFuYWdlbWVudCBmdW5jdGlvbnMgb2YgdGhlIGVudGlyZSBhcnJheSBmaWVsZC5cclxuICogVUkgY29tcG9uZW50cyBhZGQsIHJlbW92ZSwgYW5kIHJlYWQgZnJvbSB0aGUgYXJyYXkgdmlhIHRoaXMgaW50ZXJmYWNlLlxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBBcnJheUZpZWxkU3RhdGUge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWV2Y3V0IHNhdMSxcmxhcsSxbiBsaXN0ZXNpbmkgdHV0YW4gc2lueWFsLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBTaWduYWwgaG9sZGluZyB0aGUgbGlzdCBvZiBjdXJyZW50IHJvd3MuXHJcbiAgICAgKi9cclxuICAgIGl0ZW1zOiBXcml0YWJsZVNpZ25hbDxBcnJheUl0ZW1TdGF0ZVtdPjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUw7xtIHNhdMSxcmxhcsSxbiBzYWYgdmVyaSAoSlNPTikgaGFsbGVyaW5pIGnDp2VyZW4gaGVzYXBsYW5txLHFnyBzaW55YWwuXHJcbiAgICAgKiBGb3JtIHN1Ym1pdCBlZGlsaXJrZW4gYnUgZGXEn2VyIGt1bGxhbsSxbMSxci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ29tcHV0ZWQgc2lnbmFsIGNvbnRhaW5pbmcgdGhlIHJhdyBkYXRhIChKU09OKSBvZiBhbGwgcm93cy5cclxuICAgICAqIFRoaXMgdmFsdWUgaXMgdXNlZCB3aGVuIHRoZSBmb3JtIGlzIHN1Ym1pdHRlZC5cclxuICAgICAqL1xyXG4gICAgdmFsdWVzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgdW5rbm93bj5bXT47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVMO8bSBkaXppbmluIGdlbmVsIGdlw6dlcmxpbGlrIGR1cnVtdS5cclxuICAgICAqXHJcbiAgICAgKiBFTjogT3ZlcmFsbCB2YWxpZGl0eSBzdGF0dXMgb2YgdGhlIGVudGlyZSBhcnJheS5cclxuICAgICAqL1xyXG4gICAgdmFsaWQ6IFNpZ25hbDxib29sZWFuPjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNZXZjdXQga2F5xLF0IHNhecSxc8SxLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDdXJyZW50IHJlY29yZCBjb3VudC5cclxuICAgICAqL1xyXG4gICAgY291bnQ6IFNpZ25hbDxudW1iZXI+O1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFllbmkga2F5xLF0IGVrbGVuaXAgZWtsZW5lbWV5ZWNlxJ9pIChNYXggbGltaXQga29udHJvbMO8KS5cclxuICAgICAqXHJcbiAgICAgKiBFTjogV2hldGhlciBhIG5ldyByZWNvcmQgY2FuIGJlIGFkZGVkIChNYXggbGltaXQgY2hlY2spLlxyXG4gICAgICovXHJcbiAgICBjYW5BZGQ6IFNpZ25hbDxib29sZWFuPjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXnEsXQgc2lsaW5pcCBzaWxpbmVtZXllY2XEn2kgKE1pbiBsaW1pdCBrb250cm9sw7wpLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBXaGV0aGVyIGEgcmVjb3JkIGNhbiBiZSByZW1vdmVkIChNaW4gbGltaXQgY2hlY2spLlxyXG4gICAgICovXHJcbiAgICBjYW5SZW1vdmU6IFNpZ25hbDxib29sZWFuPjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEaXppeWUgeWVuaSBiaXIgc2F0xLFyIGVrbGVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBBZGRzIGEgbmV3IHJvdyB0byB0aGUgYXJyYXkuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGluaXRpYWwgLSBUUjogT3BzaXlvbmVsIGJhxZ9sYW5nxLHDpyB2ZXJpc2kgLyBFTjogT3B0aW9uYWwgaW5pdGlhbCBkYXRhXHJcbiAgICAgKi9cclxuICAgIGFkZDogKGluaXRpYWw/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gdm9pZDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCZWxpcnRpbGVuIElEJ3llIHNhaGlwIHNhdMSxcsSxIHNpbGVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBSZW1vdmVzIHRoZSByb3cgd2l0aCB0aGUgc3BlY2lmaWVkIElELlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBpZCAtIFRSOiBTaWxpbmVjZWsgc2F0xLFyxLFuIElEJ3NpIC8gRU46IElEIG9mIHRoZSByb3cgdG8gcmVtb3ZlXHJcbiAgICAgKi9cclxuICAgIHJlbW92ZTogKGlkOiBzdHJpbmcpID0+IHZvaWQ7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F0xLFybGFyxLFuIHPEsXJhc8SxbsSxIGRlxJ9pxZ90aXJpci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ2hhbmdlcyB0aGUgb3JkZXIgb2YgdGhlIHJvd3MuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGZyb21JbmRleCAtIFRSOiBLYXluYWsgaW5kZWtzIC8gRU46IFNvdXJjZSBpbmRleFxyXG4gICAgICogQHBhcmFtIHRvSW5kZXggLSBUUjogSGVkZWYgaW5kZWtzIC8gRU46IFRhcmdldCBpbmRleFxyXG4gICAgICovXHJcbiAgICBtb3ZlOiAoZnJvbUluZGV4OiBudW1iZXIsIHRvSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEaXppeWkgdGVtaXpsZXIgdmV5YSBtaW5pbXVtIHNhecSxeWEgc8SxZsSxcmxhci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQ2xlYXJzIHRoZSBhcnJheSBvciByZXNldHMgdG8gdGhlIG1pbmltdW0gY291bnQuXHJcbiAgICAgKi9cclxuICAgIGNsZWFyOiAoKSA9PiB2b2lkO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG0gc2F0xLFybGFyxLEgdG91Y2hlZCBvbGFyYWsgacWfYXJldGxlciAoZm9ybSBzdWJtaXQgw7ZuY2VzaSkuXHJcbiAgICAgKlxyXG4gICAgICogRU46IE1hcmtzIGFsbCByb3dzIGFzIHRvdWNoZWQgKGJlZm9yZSBmb3JtIHN1Ym1pdCkuXHJcbiAgICAgKi9cclxuICAgIHRvdWNoQWxsOiAoKSA9PiB2b2lkO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFRla3JhcmxheWFuIHZlcmkgeWFwxLFsYXLEsW7EsSAoUmVwZWF0ZXIvQ29sbGVjdGlvbikgecO2bmV0ZW4gYWxhbiBzxLFuxLFmxLEuXHJcbiAqXHJcbiAqIEJ1IHPEsW7EsWYgxZ91IMO2emVsbGlrbGVyaSBzYcSfbGFyOlxyXG4gKiAtICoqRGluYW1payBTYXTEsXJsYXIqKjogS3VsbGFuxLFjxLEgc2F0xLFyIGVrbGV5aXAgc2lsZWJpbGlyXHJcbiAqIC0gKipBbHQgQWxhbiBZw7ZuZXRpbWkqKjogSGVyIHNhdMSxcmRhIHRhbsSxbWzEsSBmaWVsZCdsYXIgYnVsdW51clxyXG4gKiAtICoqUmVha3RpZiBTdGF0ZSoqOiBBbmd1bGFyIFNpZ25hbHMgaWxlIHTDvG0gc2F0xLFybGFyIHJlYWt0aWZcclxuICogLSAqKlZhbGlkYXN5b24qKjogU2F0xLFyIGJhemzEsSB2ZSBkaXppIGJhemzEsSB2YWxpZGFzeW9uXHJcbiAqIC0gKipTxLFyYWxhbWEqKjogT3BzaXlvbmVsIGRyYWctZHJvcCBzxLFyYWxhbWEgZGVzdGXEn2lcclxuICpcclxuICogRU46IEZpZWxkIGNsYXNzIGZvciBtYW5hZ2luZyByZXBlYXRpbmcgZGF0YSBzdHJ1Y3R1cmVzIChSZXBlYXRlci9Db2xsZWN0aW9uKS5cclxuICpcclxuICogVGhpcyBjbGFzcyBwcm92aWRlczpcclxuICogLSAqKkR5bmFtaWMgUm93cyoqOiBVc2VyIGNhbiBhZGQgYW5kIHJlbW92ZSByb3dzXHJcbiAqIC0gKipTdWItZmllbGQgTWFuYWdlbWVudCoqOiBFYWNoIHJvdyBjb250YWlucyBkZWZpbmVkIGZpZWxkc1xyXG4gKiAtICoqUmVhY3RpdmUgU3RhdGUqKjogQWxsIHJvd3MgcmVhY3RpdmUgd2l0aCBBbmd1bGFyIFNpZ25hbHNcclxuICogLSAqKlZhbGlkYXRpb24qKjogUm93LWxldmVsIGFuZCBhcnJheS1sZXZlbCB2YWxpZGF0aW9uXHJcbiAqIC0gKipTb3J0aW5nKio6IE9wdGlvbmFsIGRyYWctZHJvcCBzb3J0aW5nIHN1cHBvcnRcclxuICpcclxuICogQGV4YW1wbGVcclxuICogYGBgdHlwZXNjcmlwdFxyXG4gKiAvLyBGYXR1cmEga2FsZW1sZXJpIGnDp2luIGFycmF5IGZpZWxkXHJcbiAqIGNvbnN0IGxpbmVJdGVtcyA9IG5ldyBBcnJheUZpZWxkKFxyXG4gKiAgICdpdGVtcycsXHJcbiAqICAgJ0thbGVtbGVyJyxcclxuICogICBbXHJcbiAqICAgICBuZXcgU3RyaW5nRmllbGQoJ2Rlc2NyaXB0aW9uJywgJ0HDp8Sxa2xhbWEnLCB7IHJlcXVpcmVkOiB0cnVlIH0pLFxyXG4gKiAgICAgbmV3IE51bWJlckZpZWxkKCdxdWFudGl0eScsICdNaWt0YXInLCB7IG1pbjogMSwgcmVxdWlyZWQ6IHRydWUgfSksXHJcbiAqICAgICBuZXcgTnVtYmVyRmllbGQoJ3ByaWNlJywgJ0JpcmltIEZpeWF0JywgeyBtaW46IDAsIHJlcXVpcmVkOiB0cnVlIH0pXHJcbiAqICAgXSxcclxuICogICB7IG1pbjogMSwgbWF4OiAxMCwgc29ydGFibGU6IHRydWUgfVxyXG4gKiApO1xyXG4gKlxyXG4gKiAvLyBTdGF0ZSBvbHXFn3R1clxyXG4gKiBjb25zdCBzdGF0ZSA9IGxpbmVJdGVtcy5jcmVhdGVBcnJheVN0YXRlKFtcclxuICogICB7IGRlc2NyaXB0aW9uOiAnw5xyw7xuIEEnLCBxdWFudGl0eTogMiwgcHJpY2U6IDEwMCB9XHJcbiAqIF0pO1xyXG4gKlxyXG4gKiAvLyBZZW5pIHNhdMSxciBla2xlXHJcbiAqIHN0YXRlLmFkZCh7IGRlc2NyaXB0aW9uOiAnJywgcXVhbnRpdHk6IDEsIHByaWNlOiAwIH0pO1xyXG4gKlxyXG4gKiAvLyBTYXTEsXIgc2lsXHJcbiAqIHN0YXRlLnJlbW92ZShzdGF0ZS5pdGVtcygpWzBdLmlkKTtcclxuICpcclxuICogLy8gRm9ybSBzdWJtaXQgacOnaW4gZGXEn2VybGVyaSBhbFxyXG4gKiBjb25zdCBkYXRhID0gc3RhdGUudmFsdWVzKCk7XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIEFycmF5RmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8UmVjb3JkPHN0cmluZywgdW5rbm93bj5bXT4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdhcnJheSc7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBBcnJheUZpZWxkIGNvbnN0cnVjdG9yLiBBbHQgYWxhbmxhciB2ZSB5YXDEsWxhbmTEsXJtYSBpbGUgZGl6aSBhbGFuxLEgb2x1xZ90dXJ1ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogQXJyYXlGaWVsZCBjb25zdHJ1Y3Rvci4gQ3JlYXRlcyBhcnJheSBmaWVsZCB3aXRoIHN1Yi1maWVsZHMgYW5kIGNvbmZpZ3VyYXRpb24uXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbsSxbiBiZW56ZXJzaXogdGFuxLFtbGF5xLFjxLFzxLEgLyBFTjogVW5pcXVlIGZpZWxkIGlkZW50aWZpZXJcclxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBVSSdkYSBnw7ZzdGVyaWxlY2VrIGV0aWtldCAvIEVOOiBMYWJlbCB0byBkaXNwbGF5IGluIFVJXHJcbiAgICAgKiBAcGFyYW0gaXRlbUZpZWxkcyAtIFRSOiBIZXIgc2F0xLFyZGEgYnVsdW5hY2FrIGFsYW4gdGFuxLFtbGFyxLEgLyBFTjogRmllbGQgZGVmaW5pdGlvbnMgZm9yIGVhY2ggcm93XHJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IERpemkgYWxhbiB5YXDEsWxhbmTEsXJtYXPEsSAvIEVOOiBBcnJheSBmaWVsZCBjb25maWd1cmF0aW9uXHJcbiAgICAgKi9cclxuICAgIGNvbnN0cnVjdG9yKFxyXG4gICAgICAgIG5hbWU6IHN0cmluZyxcclxuICAgICAgICBsYWJlbDogc3RyaW5nLFxyXG4gICAgICAgIHB1YmxpYyByZWFkb25seSBpdGVtRmllbGRzOiBJRmllbGQ8dW5rbm93bj5bXSxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgY29uZmlnOiBBcnJheUZpZWxkQ29uZmlnID0ge31cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERpemkgdmUgacOnZXJpxJ9pIGnDp2luIGRpbmFtaWsgWm9kIMWfZW1hc8SxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBIZXIgc2F0xLFyxLFuIMWfZW1hc8SxbsSxIGJpcmxlxZ90aXJlcmVrIGJpciBkaXppIMWfZW1hc8SxIHTDvHJldGlyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIGEgZHluYW1pYyBab2Qgc2NoZW1hIGZvciB0aGUgYXJyYXkgYW5kIGl0cyBjb250ZW50LlxyXG4gICAgICogRGVyaXZlcyBhbiBhcnJheSBzY2hlbWEgYnkgY29tYmluaW5nIGVhY2ggcm93J3Mgc2NoZW1hLlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBBcnJheSB0aXBpIFpvZCDFn2VtYXPEsSAvIEVOOiBBcnJheSB0eXBlIFpvZCBzY2hlbWFcclxuICAgICAqL1xyXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdPiB7XHJcbiAgICAgICAgLy8gVFI6IEhlciBpdGVtIGnDp2luIHNjaGVtYSBvbHXFn3R1clxyXG4gICAgICAgIC8vIEVOOiBDcmVhdGUgc2NoZW1hIGZvciBlYWNoIGl0ZW1cclxuICAgICAgICBjb25zdCBpdGVtU2hhcGU6IHouWm9kUmF3U2hhcGUgPSB7fTtcclxuICAgICAgICBmb3IgKGNvbnN0IGZpZWxkIG9mIHRoaXMuaXRlbUZpZWxkcykge1xyXG4gICAgICAgICAgICBpdGVtU2hhcGVbZmllbGQubmFtZV0gPSBmaWVsZC5zY2hlbWEoKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgY29uc3QgaXRlbVNjaGVtYSA9IHoub2JqZWN0KGl0ZW1TaGFwZSk7XHJcblxyXG4gICAgICAgIGxldCBhcnJheVNjaGVtYSA9IHouYXJyYXkoaXRlbVNjaGVtYSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBNaW4vTWF4IGxpbWl0bGVyaSB1eWd1bGFcclxuICAgICAgICAvLyBFTjogQXBwbHkgTWluL01heCBsaW1pdHNcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWluICE9IG51bGwpIHtcclxuICAgICAgICAgICAgYXJyYXlTY2hlbWEgPSBhcnJheVNjaGVtYS5taW4odGhpcy5jb25maWcubWluLCB0KCdhcnJheS5taW4nLCB7IG1pbjogdGhpcy5jb25maWcubWluIH0pKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1heCAhPSBudWxsKSB7XHJcbiAgICAgICAgICAgIGFycmF5U2NoZW1hID0gYXJyYXlTY2hlbWEubWF4KHRoaXMuY29uZmlnLm1heCwgdCgnYXJyYXkubWF4JywgeyBtYXg6IHRoaXMuY29uZmlnLm1heCB9KSk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5yZXF1aXJlZCkge1xyXG4gICAgICAgICAgICBhcnJheVNjaGVtYSA9IGFycmF5U2NoZW1hLm1pbigxLCB0KCdyZXF1aXJlZCcpKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBhcnJheVNjaGVtYSBhcyB1bmtub3duIGFzIHouWm9kVHlwZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdPjtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBVSSdkYSDDtnpldCBnw7ZzdGVyaW1pIHNhxJ9sYXIuIEthecSxdCBzYXnEsXPEsW7EsSBkw7ZuZXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFByb3ZpZGVzIHN1bW1hcnkgZGlzcGxheSBpbiBVSS4gUmV0dXJucyByZWNvcmQgY291bnQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGl6aSBkZcSfZXJpIC8gRU46IEFycmF5IHZhbHVlIHRvIGRpc3BsYXlcclxuICAgICAqIEByZXR1cm5zIFRSOiDDlnpldCBzdHJpbmcgLyBFTjogU3VtbWFyeSBzdHJpbmdcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogUmVjb3JkPHN0cmluZywgdW5rbm93bj5bXSB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmICghdmFsdWUgfHwgdmFsdWUubGVuZ3RoID09PSAwKSByZXR1cm4gJy0nO1xyXG4gICAgICAgIHJldHVybiBgJHt2YWx1ZS5sZW5ndGh9IGthecSxdGA7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ9hIGFrdGFyxLFtIGnDp2luIHZlcml5aSBKU09OIHN0cmluZydlIMOnZXZpcmlyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIHRvIEpTT04gc3RyaW5nIGZvciBleHBvcnQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEV4cG9ydCBlZGlsZWNlayBkZcSfZXIgLyBFTjogVmFsdWUgdG8gZXhwb3J0XHJcbiAgICAgKiBAcmV0dXJucyBUUjogSlNPTiBzdHJpbmcgdmV5YSBudWxsIC8gRU46IEpTT04gc3RyaW5nIG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IFJlY29yZDxzdHJpbmcsIHVua25vd24+W10gfCBudWxsKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKCF2YWx1ZSkgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBExLHFnyBrYXluYWt0YW4gZ2VsZW4gdmVyaXlpIChJbXBvcnQpIGnFn2xlci5cclxuICAgICAqIEpTT04gc3RyaW5nIHZleWEgZG/En3J1ZGFuIEFycmF5IG5lc25lc2kga2FidWwgZWRlci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUHJvY2Vzc2VzIGRhdGEgZnJvbSBhbiBleHRlcm5hbCBzb3VyY2UgKEltcG9ydCkuXHJcbiAgICAgKiBBY2NlcHRzIEpTT04gc3RyaW5nIG9yIGRpcmVjdCBBcnJheSBvYmplY3QuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gaW1wb3J0IHZlcmlzaSAvIEVOOiBSYXcgaW1wb3J0IGRhdGFcclxuICAgICAqIEByZXR1cm5zIFRSOiBQYXJzZSBlZGlsbWnFnyBkaXppIHZleWEgbnVsbCAvIEVOOiBQYXJzZWQgYXJyYXkgb3IgbnVsbFxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IFJlY29yZDxzdHJpbmcsIHVua25vd24+W10gfCBudWxsIHtcclxuICAgICAgICBpZiAocmF3ID09IG51bGwgfHwgcmF3ID09PSAnJykgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgICAgIC8vIFRSOiBKU09OIHN0cmluZ1xyXG4gICAgICAgIC8vIEVOOiBKU09OIHN0cmluZ1xyXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xyXG4gICAgICAgICAgICB0cnkge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpO1xyXG4gICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkocGFyc2VkKSkgcmV0dXJuIHBhcnNlZDtcclxuICAgICAgICAgICAgfSBjYXRjaCB7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IEFycmF5XHJcbiAgICAgICAgLy8gRU46IEFycmF5XHJcbiAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkocmF3KSkgcmV0dXJuIHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPltdO1xyXG5cclxuICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgIH1cclxuXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuICAgIC8vIFRSOiBBcnJheSBTdGF0ZSBZw7ZuZXRpbWlcclxuICAgIC8vIEVOOiBBcnJheSBTdGF0ZSBNYW5hZ2VtZW50XHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEaXppbmluIHJlYWt0aWYgZHVydW0gecO2bmV0aW1pbmkgKFN0YXRlIE1hbmFnZW1lbnQpIGJhxZ9sYXTEsXIuXHJcbiAgICAgKiBBbmd1bGFyIFNpZ25hbHMga3VsbGFuYXJhayBsaXN0ZXlpLCB2YWxpZGFzeW9udSB2ZSBDUlVEIGnFn2xlbWxlcmluaSB5w7ZuZXRlbiBiaXIgQVBJIGTDtm5kw7xyw7xyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBJbml0aWFsaXplcyB0aGUgcmVhY3RpdmUgc3RhdGUgbWFuYWdlbWVudCBvZiB0aGUgYXJyYXkuXHJcbiAgICAgKiBSZXR1cm5zIGFuIEFQSSBtYW5hZ2luZyB0aGUgbGlzdCwgdmFsaWRhdGlvbiwgYW5kIENSVUQgb3BlcmF0aW9ucyB1c2luZyBBbmd1bGFyIFNpZ25hbHMuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIGluaXRpYWwgLSBUUjogQmHFn2xhbmfEscOnIHZlcmlzaSAvIEVOOiBJbml0aWFsIGRhdGFcclxuICAgICAqIEByZXR1cm5zIFRSOiBEaXppIGR1cnVtIG5lc25lc2kgLyBFTjogQXJyYXkgc3RhdGUgb2JqZWN0XHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIGNvbnN0IHN0YXRlID0gYXJyYXlGaWVsZC5jcmVhdGVBcnJheVN0YXRlKFtcclxuICAgICAqICAgeyBuYW1lOiAnSXRlbSAxJywgcHJpY2U6IDEwMCB9LFxyXG4gICAgICogICB7IG5hbWU6ICdJdGVtIDInLCBwcmljZTogMjAwIH1cclxuICAgICAqIF0pO1xyXG4gICAgICpcclxuICAgICAqIC8vIFRlbXBsYXRlJ2RlIGt1bGxhbsSxbVxyXG4gICAgICogQGZvciAoaXRlbSBvZiBzdGF0ZS5pdGVtcygpOyB0cmFjayBpdGVtLmlkKSB7XHJcbiAgICAgKiAgIDxkaXY+XHJcbiAgICAgKiAgICAgPGlucHV0IFt2YWx1ZV09XCJpdGVtLmZpZWxkc1snbmFtZSddLnZhbHVlKClcIiAvPlxyXG4gICAgICogICAgIDxidXR0b24gKGNsaWNrKT1cInN0YXRlLnJlbW92ZShpdGVtLmlkKVwiPlNpbDwvYnV0dG9uPlxyXG4gICAgICogICA8L2Rpdj5cclxuICAgICAqIH1cclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBjcmVhdGVBcnJheVN0YXRlKGluaXRpYWw6IFJlY29yZDxzdHJpbmcsIHVua25vd24+W10gPSBbXSk6IEFycmF5RmllbGRTdGF0ZSB7XHJcbiAgICAgICAgY29uc3QgaXRlbXMgPSBzaWduYWw8QXJyYXlJdGVtU3RhdGVbXT4oXHJcbiAgICAgICAgICAgIGluaXRpYWwubWFwKChkYXRhKSA9PiB0aGlzLmNyZWF0ZUl0ZW0oZGF0YSkpXHJcbiAgICAgICAgKTtcclxuXHJcbiAgICAgICAgLy8gVFI6IEl0ZW0nbGFyxLFuIGFubMSxayBkZcSfZXJsZXJpbmkgdG9wbGF5xLFwIHRlayBiaXIgZGl6aSBvbGFyYWsgc3VuYXJcclxuICAgICAgICAvLyBFTjogQWdncmVnYXRlcyBpbnN0YW50IHZhbHVlcyBvZiBpdGVtcyBhbmQgcHJlc2VudHMgYXMgYSBzaW5nbGUgYXJyYXlcclxuICAgICAgICBjb25zdCB2YWx1ZXMgPSBjb21wdXRlZCgoKSA9PlxyXG4gICAgICAgICAgICBpdGVtcygpLm1hcCgoaXRlbSkgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9O1xyXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBbbmFtZSwgZnZdIG9mIE9iamVjdC5lbnRyaWVzKGl0ZW0uZmllbGRzKSkge1xyXG4gICAgICAgICAgICAgICAgICAgIHJlc3VsdFtuYW1lXSA9IGZ2LnZhbHVlKCk7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gcmVzdWx0O1xyXG4gICAgICAgICAgICB9KVxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBUw7xtIGl0ZW0nbGFyIGdlw6dlcmxpeXNlIGRpemkgZ2XDp2VybGlkaXJcclxuICAgICAgICAvLyBFTjogQXJyYXkgaXMgdmFsaWQgaWYgYWxsIGl0ZW1zIGFyZSB2YWxpZFxyXG4gICAgICAgIGNvbnN0IHZhbGlkID0gY29tcHV0ZWQoKCkgPT4gaXRlbXMoKS5ldmVyeSgoaXRlbSkgPT4gaXRlbS52YWxpZCgpKSk7XHJcblxyXG4gICAgICAgIGNvbnN0IGNvdW50ID0gY29tcHV0ZWQoKCkgPT4gaXRlbXMoKS5sZW5ndGgpO1xyXG5cclxuICAgICAgICAvLyBUUjogTWF4IHPEsW7EsXIga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IE1heCBsaW1pdCBjaGVja1xyXG4gICAgICAgIGNvbnN0IGNhbkFkZCA9IGNvbXB1dGVkKCgpID0+IHtcclxuICAgICAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1heCA9PSBudWxsKSByZXR1cm4gdHJ1ZTtcclxuICAgICAgICAgICAgcmV0dXJuIGNvdW50KCkgPCB0aGlzLmNvbmZpZy5tYXg7XHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBNaW4gc8SxbsSxciBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTWluIGxpbWl0IGNoZWNrXHJcbiAgICAgICAgY29uc3QgY2FuUmVtb3ZlID0gY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCBtaW4gPSB0aGlzLmNvbmZpZy5taW4gPz8gMDtcclxuICAgICAgICAgICAgcmV0dXJuIGNvdW50KCkgPiBtaW47XHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBFa2xlbWUgZm9ua3NpeW9udVxyXG4gICAgICAgIC8vIEVOOiBBZGQgZnVuY3Rpb25cclxuICAgICAgICBjb25zdCBhZGQgPSAoaW5pdGlhbDogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSk6IHZvaWQgPT4ge1xyXG4gICAgICAgICAgICBpZiAoIWNhbkFkZCgpKSByZXR1cm47XHJcbiAgICAgICAgICAgIGl0ZW1zLnVwZGF0ZSgoYXJyKSA9PiBbLi4uYXJyLCB0aGlzLmNyZWF0ZUl0ZW0oaW5pdGlhbCldKTtcclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICAvLyBUUjogU2lsbWUgZm9ua3NpeW9udVxyXG4gICAgICAgIC8vIEVOOiBSZW1vdmUgZnVuY3Rpb25cclxuICAgICAgICBjb25zdCByZW1vdmUgPSAoaWQ6IHN0cmluZyk6IHZvaWQgPT4ge1xyXG4gICAgICAgICAgICBpZiAoIWNhblJlbW92ZSgpKSByZXR1cm47XHJcbiAgICAgICAgICAgIGl0ZW1zLnVwZGF0ZSgoYXJyKSA9PiBhcnIuZmlsdGVyKChpdGVtKSA9PiBpdGVtLmlkICE9PSBpZCkpO1xyXG4gICAgICAgIH07XHJcblxyXG4gICAgICAgIC8vIFRSOiBTxLFyYWxhbWEgZm9ua3NpeW9udVxyXG4gICAgICAgIC8vIEVOOiBSZW9yZGVyIGZ1bmN0aW9uXHJcbiAgICAgICAgY29uc3QgbW92ZSA9IChmcm9tSW5kZXg6IG51bWJlciwgdG9JbmRleDogbnVtYmVyKTogdm9pZCA9PiB7XHJcbiAgICAgICAgICAgIGl0ZW1zLnVwZGF0ZSgoYXJyKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCByZXN1bHQgPSBbLi4uYXJyXTtcclxuICAgICAgICAgICAgICAgIGNvbnN0IFtyZW1vdmVkXSA9IHJlc3VsdC5zcGxpY2UoZnJvbUluZGV4LCAxKTtcclxuICAgICAgICAgICAgICAgIHJlc3VsdC5zcGxpY2UodG9JbmRleCwgMCwgcmVtb3ZlZCk7XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gcmVzdWx0O1xyXG4gICAgICAgICAgICB9KTtcclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICAvLyBUUjogVGVtaXpsZW1lIGZvbmtzaXlvbnVcclxuICAgICAgICAvLyBFTjogQ2xlYXIgZnVuY3Rpb25cclxuICAgICAgICBjb25zdCBjbGVhciA9ICgpOiB2b2lkID0+IHtcclxuICAgICAgICAgICAgY29uc3QgbWluID0gdGhpcy5jb25maWcubWluID8/IDA7XHJcbiAgICAgICAgICAgIGlmIChtaW4gPiAwKSB7XHJcbiAgICAgICAgICAgICAgICAvLyBUUjogTWluIGthZGFyIGJvxZ8gaXRlbSBixLFyYWtcclxuICAgICAgICAgICAgICAgIC8vIEVOOiBMZWF2ZSBlbXB0eSBpdGVtcyB1cCB0byBtaW5cclxuICAgICAgICAgICAgICAgIGl0ZW1zLnNldChBcnJheS5mcm9tKHsgbGVuZ3RoOiBtaW4gfSwgKCkgPT4gdGhpcy5jcmVhdGVJdGVtKCkpKTtcclxuICAgICAgICAgICAgfSBlbHNlIHtcclxuICAgICAgICAgICAgICAgIGl0ZW1zLnNldChbXSk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG5cclxuICAgICAgICAvLyBUUjogVMO8bSBzYXTEsXJsYXLEsSB0b3VjaGVkIHlhcFxyXG4gICAgICAgIC8vIEVOOiBUb3VjaCBhbGwgcm93c1xyXG4gICAgICAgIGNvbnN0IHRvdWNoQWxsID0gKCk6IHZvaWQgPT4ge1xyXG4gICAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMoKSkge1xyXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBmdiBvZiBPYmplY3QudmFsdWVzKGl0ZW0uZmllbGRzKSkge1xyXG4gICAgICAgICAgICAgICAgICAgIGZ2LnRvdWNoZWQuc2V0KHRydWUpO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfTtcclxuXHJcbiAgICAgICAgcmV0dXJuIHsgaXRlbXMsIHZhbHVlcywgdmFsaWQsIGNvdW50LCBjYW5BZGQsIGNhblJlbW92ZSwgYWRkLCByZW1vdmUsIG1vdmUsIGNsZWFyLCB0b3VjaEFsbCB9O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFllbmkgYmlyIHNhdMSxciAoSXRlbSkgb2x1xZ90dXJ1ciB2ZSBpw6dpbmRla2kgYWxhbmxhcsSxIGJhxZ9sYXTEsXIuXHJcbiAgICAgKiBIZXIgc2F0xLFyYSBiZW56ZXJzaXogYmlyIElEIGF0YXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENyZWF0ZXMgYSBuZXcgcm93IChJdGVtKSBhbmQgaW5pdGlhbGl6ZXMgdGhlIGZpZWxkcyB3aXRoaW4gaXQuXHJcbiAgICAgKiBBc3NpZ25zIGEgdW5pcXVlIElEIHRvIGVhY2ggcm93LlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBkYXRhIC0gVFI6IFNhdMSxcsSxbiBiYcWfbGFuZ8Sxw6cgdmVyaXNpIC8gRU46IEluaXRpYWwgZGF0YSBmb3IgdGhlIHJvd1xyXG4gICAgICogQHJldHVybnMgVFI6IE9sdcWfdHVydWxhbiBzYXTEsXIgc3RhdGUnaSAvIEVOOiBDcmVhdGVkIHJvdyBzdGF0ZVxyXG4gICAgICovXHJcbiAgICBwcml2YXRlIGNyZWF0ZUl0ZW0oZGF0YTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSk6IEFycmF5SXRlbVN0YXRlIHtcclxuICAgICAgICBjb25zdCBpZCA9IHRoaXMuZ2VuZXJhdGVJZCgpO1xyXG5cclxuICAgICAgICBjb25zdCBmaWVsZHM6IFJlY29yZDxzdHJpbmcsIEZpZWxkVmFsdWU8dW5rbm93bj4+ID0ge307XHJcbiAgICAgICAgZm9yIChjb25zdCBmaWVsZCBvZiB0aGlzLml0ZW1GaWVsZHMpIHtcclxuICAgICAgICAgICAgY29uc3QgaW5pdGlhbCA9IGRhdGFbZmllbGQubmFtZV0gPz8gbnVsbDtcclxuICAgICAgICAgICAgZmllbGRzW2ZpZWxkLm5hbWVdID0gZmllbGQuY3JlYXRlVmFsdWUoaW5pdGlhbCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBjb25zdCB2YWxpZCA9IGNvbXB1dGVkKCgpID0+XHJcbiAgICAgICAgICAgIE9iamVjdC52YWx1ZXMoZmllbGRzKS5ldmVyeSgoZnYpID0+IGZ2LnZhbGlkKCkpXHJcbiAgICAgICAgKTtcclxuXHJcbiAgICAgICAgY29uc3QgZXJyb3JzID0gY29tcHV0ZWQoKCkgPT4ge1xyXG4gICAgICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bGw+ID0ge307XHJcbiAgICAgICAgICAgIGZvciAoY29uc3QgW25hbWUsIGZ2XSBvZiBPYmplY3QuZW50cmllcyhmaWVsZHMpKSB7XHJcbiAgICAgICAgICAgICAgICByZXN1bHRbbmFtZV0gPSBmdi5lcnJvcigpO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIHJldHVybiByZXN1bHQ7XHJcbiAgICAgICAgfSk7XHJcblxyXG4gICAgICAgIHJldHVybiB7IGlkLCBmaWVsZHMsIHZhbGlkLCBlcnJvcnMgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCZW56ZXJzaXogc2F0xLFyIElEJ3NpIMO8cmV0aXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IEdlbmVyYXRlcyB1bmlxdWUgcm93IElELlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBCZW56ZXJzaXogSUQgLyBFTjogVW5pcXVlIElEXHJcbiAgICAgKi9cclxuICAgIHByaXZhdGUgZ2VuZXJhdGVJZCgpOiBzdHJpbmcge1xyXG4gICAgICAgIHJldHVybiBNYXRoLnJhbmRvbSgpLnRvU3RyaW5nKDM2KS5zdWJzdHJpbmcoMiwgMTUpO1xyXG4gICAgfVxyXG5cclxuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4gICAgLy8gVFI6IFlhcmTEsW1jxLEgTWV0b2RsYXJcclxuICAgIC8vIEVOOiBIZWxwZXIgTWV0aG9kc1xyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRGl6aSBpw6dpbmRlIGt1bGxhbsSxbGFuIGFsdCBhbGFuIHRhbsSxbWxhcsSxbsSxIGTDtm5kw7xyw7xyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBSZXR1cm5zIHRoZSBzdWItZmllbGQgZGVmaW5pdGlvbnMgdXNlZCBpbiB0aGUgYXJyYXkuXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IEFsdCBhbGFuIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBzdWItZmllbGRzXHJcbiAgICAgKi9cclxuICAgIGdldEl0ZW1GaWVsZHMoKTogSUZpZWxkPHVua25vd24+W10ge1xyXG4gICAgICAgIHJldHVybiB0aGlzLml0ZW1GaWVsZHM7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBiaXIgYWxhbsSxIGlzbWluZSBnw7ZyZSBidWx1ci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogRmluZHMgYSBzcGVjaWZpYyBmaWVsZCBieSBpdHMgbmFtZS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxyXG4gICAgICogQHJldHVybnMgVFI6IEJ1bHVuYW4gYWxhbiB2ZXlhIHVuZGVmaW5lZCAvIEVOOiBGb3VuZCBmaWVsZCBvciB1bmRlZmluZWRcclxuICAgICAqL1xyXG4gICAgZ2V0SXRlbUZpZWxkKG5hbWU6IHN0cmluZyk6IElGaWVsZDx1bmtub3duPiB8IHVuZGVmaW5lZCB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuaXRlbUZpZWxkcy5maW5kKGYgPT4gZi5uYW1lID09PSBuYW1lKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYXTEsXIgacOnaW4gYmHFn2zEsWsgb2x1xZ90dXJ1ci4gQ29uZmlnJ2Rla2kgaXRlbVRpdGxlIMWfYWJsb251bnUga3VsbGFuxLFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBHZW5lcmF0ZXMgdGl0bGUgZm9yIGEgcm93LiBVc2VzIGl0ZW1UaXRsZSB0ZW1wbGF0ZSBmcm9tIGNvbmZpZy5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gaW5kZXggLSBUUjogU2F0xLFyIGluZGVrc2kgKDAtYmFzZWQpIC8gRU46IFJvdyBpbmRleCAoMC1iYXNlZClcclxuICAgICAqIEByZXR1cm5zIFRSOiBPbHXFn3R1cnVsYW4gYmHFn2zEsWsgLyBFTjogR2VuZXJhdGVkIHRpdGxlXHJcbiAgICAgKi9cclxuICAgIGdldEl0ZW1UaXRsZShpbmRleDogbnVtYmVyKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAodGhpcy5jb25maWcuaXRlbVRpdGxlKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5pdGVtVGl0bGUucmVwbGFjZSgne2luZGV4fScsIFN0cmluZyhpbmRleCArIDEpKTtcclxuICAgICAgICB9XHJcbiAgICAgICAgcmV0dXJuIGAke3RoaXMubGFiZWx9ICMke2luZGV4ICsgMX1gO1xyXG4gICAgfVxyXG59Il19