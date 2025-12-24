import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Boolean (Evet/Hayır) değerler için Zignal alan implementasyonu.
 *
 * Kullanım alanları:
 * - Onay kutuları (Terms & Conditions, Newsletter vb.)
 * - Toggle switch'ler (Aktif/Pasif, Görünür/Gizli vb.)
 * - Evet/Hayır soruları
 *
 * EN: Zignal field implementation for Boolean (Yes/No) values.
 *
 * Use cases:
 * - Checkboxes (Terms & Conditions, Newsletter, etc.)
 * - Toggle switches (Active/Inactive, Visible/Hidden, etc.)
 * - Yes/No questions
 *
 * @example
 * ```typescript
 * // Basit checkbox
 * const acceptTerms = new BooleanField('acceptTerms', 'Şartları kabul ediyorum', {
 *   required: true
 * });
 *
 * // Toggle switch
 * const isActive = new BooleanField('isActive', 'Aktif', {
 *   displayAs: 'toggle',
 *   defaultValue: true
 * });
 *
 * // Özel etiketlerle
 * const hasInsurance = new BooleanField('hasInsurance', 'Sigorta Durumu', {
 *   trueLabel: 'Sigortalı',
 *   falseLabel: 'Sigortasız',
 *   displayAs: 'radio'
 * });
 * ```
 */
export class BooleanField extends BaseField {
    config;
    type = 'boolean';
    /**
     * TR: BooleanField constructor'ı.
     *
     * EN: BooleanField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Boolean'a özgü yapılandırma seçenekleri
     *                 EN: Boolean-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Boolean validasyonu için Zod şemasını oluşturur.
     *
     * Not: `required: true` durumunda değerin `true` olması zorunludur.
     * Bu, "Şartları kabul ediyorum" gibi alanlar için kullanışlıdır.
     *
     * EN: Creates Zod schema for boolean validation.
     *
     * Note: When `required: true`, the value must be `true`.
     * This is useful for fields like "I accept the terms".
     *
     * @returns TR: Yapılandırılmış Zod boolean şeması
     *          EN: Configured Zod boolean schema
     */
    schema() {
        let base = z.boolean({
            invalid_type_error: t('invalid'),
            required_error: t('required'),
        });
        // TR: required durumunda değer true olmalı
        // EN: Value must be true when required
        if (this.config.required) {
            return base.refine((val) => val === true, {
                message: t('boolean.required'),
            });
        }
        return base;
    }
    /**
     * TR: Boolean değeri kullanıcı dostu formatta gösterir.
     * Config'deki trueLabel/falseLabel değerlerini kullanır.
     *
     * EN: Displays boolean value in user-friendly format.
     * Uses trueLabel/falseLabel values from config.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: true/false için karşılık gelen etiket
     *          EN: Corresponding label for true/false
     */
    present(value) {
        if (value == null)
            return '-';
        const trueLabel = this.config.trueLabel ?? 'Evet';
        const falseLabel = this.config.falseLabel ?? 'Hayır';
        return value ? trueLabel : falseLabel;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi boolean'a dönüştürür.
     * String 'true'/'false', sayı 1/0 gibi değerleri de kabul eder.
     *
     * EN: Converts data from external source to boolean.
     * Also accepts string 'true'/'false', number 1/0 values.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: Boolean değer veya null
     *          EN: Boolean value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: Zaten boolean ise direkt kullan
        // EN: Use directly if already boolean
        if (typeof raw === 'boolean') {
            return raw;
        }
        // TR: String 'true'/'false' kontrolü
        // EN: String 'true'/'false' check
        if (typeof raw === 'string') {
            const normalized = raw.toLowerCase().trim();
            if (normalized === 'true' || normalized === '1' || normalized === 'evet') {
                return true;
            }
            if (normalized === 'false' || normalized === '0' || normalized === 'hayır') {
                return false;
            }
            return null;
        }
        // TR: Sayı 1/0 kontrolü
        // EN: Number 1/0 check
        if (typeof raw === 'number') {
            if (raw === 1)
                return true;
            if (raw === 0)
                return false;
            return null;
        }
        return null;
    }
    /**
     * TR: Boolean değeri export için hazırlar.
     *
     * EN: Prepares boolean value for export.
     *
     * @param value - TR: Export edilecek değer
     *                EN: Value to export
     * @returns TR: Boolean değer
     *          EN: Boolean value
     */
    toExport(value) {
        return value;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYm9vbGVhbi5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2Jvb2xlYW4uZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUFpRHpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW1DRztBQUNILE1BQU0sT0FBTyxZQUFhLFNBQVEsU0FBa0I7SUFpQm5CO0lBaEJwQixJQUFJLEdBQUcsU0FBUyxDQUFDO0lBQzFCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQTZCLEVBQUU7UUFFeEQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUF5QjtJQUc1RCxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7T0FhRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDO1lBQ2pCLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxTQUFTLENBQUM7WUFDaEMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsMkNBQTJDO1FBQzNDLHVDQUF1QztRQUN2QyxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDdkIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLEtBQUssSUFBSSxFQUFFO2dCQUN0QyxPQUFPLEVBQUUsQ0FBQyxDQUFDLGtCQUFrQixDQUFDO2FBQ2pDLENBQUMsQ0FBQztRQUNQLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxPQUFPLENBQUMsS0FBcUI7UUFDbEMsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sR0FBRyxDQUFDO1FBRTlCLE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxJQUFJLE1BQU0sQ0FBQztRQUNsRCxNQUFNLFVBQVUsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFVBQVUsSUFBSSxPQUFPLENBQUM7UUFFckQsT0FBTyxLQUFLLENBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDO0lBQzFDLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUk7WUFBRSxPQUFPLElBQUksQ0FBQztRQUU3QixzQ0FBc0M7UUFDdEMsc0NBQXNDO1FBQ3RDLElBQUksT0FBTyxHQUFHLEtBQUssU0FBUyxFQUFFLENBQUM7WUFDM0IsT0FBTyxHQUFHLENBQUM7UUFDZixDQUFDO1FBRUQscUNBQXFDO1FBQ3JDLGtDQUFrQztRQUNsQyxJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLE1BQU0sVUFBVSxHQUFHLEdBQUcsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQztZQUM1QyxJQUFJLFVBQVUsS0FBSyxNQUFNLElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxVQUFVLEtBQUssTUFBTSxFQUFFLENBQUM7Z0JBQ3ZFLE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7WUFDRCxJQUFJLFVBQVUsS0FBSyxPQUFPLElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxVQUFVLEtBQUssT0FBTyxFQUFFLENBQUM7Z0JBQ3pFLE9BQU8sS0FBSyxDQUFDO1lBQ2pCLENBQUM7WUFDRCxPQUFPLElBQUksQ0FBQztRQUNoQixDQUFDO1FBRUQsd0JBQXdCO1FBQ3hCLHVCQUF1QjtRQUN2QixJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLElBQUksR0FBRyxLQUFLLENBQUM7Z0JBQUUsT0FBTyxJQUFJLENBQUM7WUFDM0IsSUFBSSxHQUFHLEtBQUssQ0FBQztnQkFBRSxPQUFPLEtBQUssQ0FBQztZQUM1QixPQUFPLElBQUksQ0FBQztRQUNoQixDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDaEIsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLFFBQVEsQ0FBQyxLQUFxQjtRQUNuQyxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBFdmV0L0hhecSxciAodHJ1ZS9mYWxzZSkgZGXEn2VybGVyIGnDp2luIEJvb2xlYW5GaWVsZCBzxLFuxLFmxLEuXG4gKiBDaGVja2JveCwgdG9nZ2xlIHZleWEgcmFkaW8gYnV0dG9uIG9sYXJhayByZW5kZXIgZWRpbGViaWxpci5cbiAqXG4gKiBFTjogQm9vbGVhbkZpZWxkIGNsYXNzIGZvciBZZXMvTm8gKHRydWUvZmFsc2UpIHZhbHVlcy5cbiAqIENhbiBiZSByZW5kZXJlZCBhcyBjaGVja2JveCwgdG9nZ2xlLCBvciByYWRpbyBidXR0b24uXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEJvb2xlYW5GaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIEJvb2xlYW5GaWVsZC5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBCb29sZWFuRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XG4gICAgLyoqXG4gICAgICogVFI6IHRydWUgZGXEn2VyaSBpw6dpbiBnw7ZzdGVyaWxlY2VrIGV0aWtldC5cbiAgICAgKiBFTjogTGFiZWwgdG8gZGlzcGxheSBmb3IgdHJ1ZSB2YWx1ZS5cbiAgICAgKiBAZGVmYXVsdCAnRXZldCdcbiAgICAgKi9cbiAgICB0cnVlTGFiZWw/OiBzdHJpbmc7XG5cbiAgICAvKipcbiAgICAgKiBUUjogZmFsc2UgZGXEn2VyaSBpw6dpbiBnw7ZzdGVyaWxlY2VrIGV0aWtldC5cbiAgICAgKiBFTjogTGFiZWwgdG8gZGlzcGxheSBmb3IgZmFsc2UgdmFsdWUuXG4gICAgICogQGRlZmF1bHQgJ0hhecSxcidcbiAgICAgKi9cbiAgICBmYWxzZUxhYmVsPzogc3RyaW5nO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFVJIGJpbGXFn2VuIHRpcGkgKGNoZWNrYm94LCB0b2dnbGUsIHJhZGlvKS5cbiAgICAgKiBFTjogVUkgY29tcG9uZW50IHR5cGUgKGNoZWNrYm94LCB0b2dnbGUsIHJhZGlvKS5cbiAgICAgKiBAZGVmYXVsdCAnY2hlY2tib3gnXG4gICAgICovXG4gICAgZGlzcGxheUFzPzogJ2NoZWNrYm94JyB8ICd0b2dnbGUnIHwgJ3JhZGlvJztcblxuICAgIC8qKlxuICAgICAqIFRSOiBWYXJzYXnEsWxhbiBkZcSfZXIuIEJlbGlydGlsbWV6c2UgZmFsc2Uga3VsbGFuxLFsxLFyLlxuICAgICAqIEVOOiBEZWZhdWx0IHZhbHVlLiBVc2VzIGZhbHNlIGlmIG5vdCBzcGVjaWZpZWQuXG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICBkZWZhdWx0VmFsdWU/OiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRSOiBCb29sZWFuIChFdmV0L0hhecSxcikgZGXEn2VybGVyIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cbiAqXG4gKiBLdWxsYW7EsW0gYWxhbmxhcsSxOlxuICogLSBPbmF5IGt1dHVsYXLEsSAoVGVybXMgJiBDb25kaXRpb25zLCBOZXdzbGV0dGVyIHZiLilcbiAqIC0gVG9nZ2xlIHN3aXRjaCdsZXIgKEFrdGlmL1Bhc2lmLCBHw7Zyw7xuw7xyL0dpemxpIHZiLilcbiAqIC0gRXZldC9IYXnEsXIgc29ydWxhcsSxXG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgQm9vbGVhbiAoWWVzL05vKSB2YWx1ZXMuXG4gKlxuICogVXNlIGNhc2VzOlxuICogLSBDaGVja2JveGVzIChUZXJtcyAmIENvbmRpdGlvbnMsIE5ld3NsZXR0ZXIsIGV0Yy4pXG4gKiAtIFRvZ2dsZSBzd2l0Y2hlcyAoQWN0aXZlL0luYWN0aXZlLCBWaXNpYmxlL0hpZGRlbiwgZXRjLilcbiAqIC0gWWVzL05vIHF1ZXN0aW9uc1xuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiAvLyBCYXNpdCBjaGVja2JveFxuICogY29uc3QgYWNjZXB0VGVybXMgPSBuZXcgQm9vbGVhbkZpZWxkKCdhY2NlcHRUZXJtcycsICfFnmFydGxhcsSxIGthYnVsIGVkaXlvcnVtJywge1xuICogICByZXF1aXJlZDogdHJ1ZVxuICogfSk7XG4gKlxuICogLy8gVG9nZ2xlIHN3aXRjaFxuICogY29uc3QgaXNBY3RpdmUgPSBuZXcgQm9vbGVhbkZpZWxkKCdpc0FjdGl2ZScsICdBa3RpZicsIHtcbiAqICAgZGlzcGxheUFzOiAndG9nZ2xlJyxcbiAqICAgZGVmYXVsdFZhbHVlOiB0cnVlXG4gKiB9KTtcbiAqXG4gKiAvLyDDlnplbCBldGlrZXRsZXJsZVxuICogY29uc3QgaGFzSW5zdXJhbmNlID0gbmV3IEJvb2xlYW5GaWVsZCgnaGFzSW5zdXJhbmNlJywgJ1NpZ29ydGEgRHVydW11Jywge1xuICogICB0cnVlTGFiZWw6ICdTaWdvcnRhbMSxJyxcbiAqICAgZmFsc2VMYWJlbDogJ1NpZ29ydGFzxLF6JyxcbiAqICAgZGlzcGxheUFzOiAncmFkaW8nXG4gKiB9KTtcbiAqIGBgYFxuICovXG5leHBvcnQgY2xhc3MgQm9vbGVhbkZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPGJvb2xlYW4+IHtcbiAgICByZWFkb25seSB0eXBlID0gJ2Jvb2xlYW4nO1xuICAgIC8qKlxuICAgICAqIFRSOiBCb29sZWFuRmllbGQgY29uc3RydWN0b3InxLEuXG4gICAgICpcbiAgICAgKiBFTjogQm9vbGVhbkZpZWxkIGNvbnN0cnVjdG9yLlxuICAgICAqXG4gICAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbsSxbiBiZW56ZXJzaXogdGFuxLFtbGF5xLFjxLFzxLFcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBVbmlxdWUgaWRlbnRpZmllciBvZiB0aGUgZmllbGRcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBMYWJlbCB0byBkaXNwbGF5IHRvIHVzZXJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IEJvb2xlYW4nYSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBCb29sZWFuLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xuICAgICAqL1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IEJvb2xlYW5GaWVsZENvbmZpZyA9IHt9XG4gICAgKSB7XG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBCb29sZWFuIHZhbGlkYXN5b251IGnDp2luIFpvZCDFn2VtYXPEsW7EsSBvbHXFn3R1cnVyLlxuICAgICAqXG4gICAgICogTm90OiBgcmVxdWlyZWQ6IHRydWVgIGR1cnVtdW5kYSBkZcSfZXJpbiBgdHJ1ZWAgb2xtYXPEsSB6b3J1bmx1ZHVyLlxuICAgICAqIEJ1LCBcIsWeYXJ0bGFyxLEga2FidWwgZWRpeW9ydW1cIiBnaWJpIGFsYW5sYXIgacOnaW4ga3VsbGFuxLHFn2zEsWTEsXIuXG4gICAgICpcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBib29sZWFuIHZhbGlkYXRpb24uXG4gICAgICpcbiAgICAgKiBOb3RlOiBXaGVuIGByZXF1aXJlZDogdHJ1ZWAsIHRoZSB2YWx1ZSBtdXN0IGJlIGB0cnVlYC5cbiAgICAgKiBUaGlzIGlzIHVzZWZ1bCBmb3IgZmllbGRzIGxpa2UgXCJJIGFjY2VwdCB0aGUgdGVybXNcIi5cbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgYm9vbGVhbiDFn2VtYXPEsVxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBib29sZWFuIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8Ym9vbGVhbj4ge1xuICAgICAgICBsZXQgYmFzZSA9IHouYm9vbGVhbih7XG4gICAgICAgICAgICBpbnZhbGlkX3R5cGVfZXJyb3I6IHQoJ2ludmFsaWQnKSxcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxuICAgICAgICB9KTtcblxuICAgICAgICAvLyBUUjogcmVxdWlyZWQgZHVydW11bmRhIGRlxJ9lciB0cnVlIG9sbWFsxLFcbiAgICAgICAgLy8gRU46IFZhbHVlIG11c3QgYmUgdHJ1ZSB3aGVuIHJlcXVpcmVkXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5yZXF1aXJlZCkge1xuICAgICAgICAgICAgcmV0dXJuIGJhc2UucmVmaW5lKCh2YWwpID0+IHZhbCA9PT0gdHJ1ZSwge1xuICAgICAgICAgICAgICAgIG1lc3NhZ2U6IHQoJ2Jvb2xlYW4ucmVxdWlyZWQnKSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGJhc2U7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJvb2xlYW4gZGXEn2VyaSBrdWxsYW7EsWPEsSBkb3N0dSBmb3JtYXR0YSBnw7ZzdGVyaXIuXG4gICAgICogQ29uZmlnJ2Rla2kgdHJ1ZUxhYmVsL2ZhbHNlTGFiZWwgZGXEn2VybGVyaW5pIGt1bGxhbsSxci5cbiAgICAgKlxuICAgICAqIEVOOiBEaXNwbGF5cyBib29sZWFuIHZhbHVlIGluIHVzZXItZnJpZW5kbHkgZm9ybWF0LlxuICAgICAqIFVzZXMgdHJ1ZUxhYmVsL2ZhbHNlTGFiZWwgdmFsdWVzIGZyb20gY29uZmlnLlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogdHJ1ZS9mYWxzZSBpw6dpbiBrYXLFn8SxbMSxayBnZWxlbiBldGlrZXRcbiAgICAgKiAgICAgICAgICBFTjogQ29ycmVzcG9uZGluZyBsYWJlbCBmb3IgdHJ1ZS9mYWxzZVxuICAgICAqL1xuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IGJvb2xlYW4gfCBudWxsKTogc3RyaW5nIHtcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XG5cbiAgICAgICAgY29uc3QgdHJ1ZUxhYmVsID0gdGhpcy5jb25maWcudHJ1ZUxhYmVsID8/ICdFdmV0JztcbiAgICAgICAgY29uc3QgZmFsc2VMYWJlbCA9IHRoaXMuY29uZmlnLmZhbHNlTGFiZWwgPz8gJ0hhecSxcic7XG5cbiAgICAgICAgcmV0dXJuIHZhbHVlID8gdHJ1ZUxhYmVsIDogZmFsc2VMYWJlbDtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBib29sZWFuJ2EgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqIFN0cmluZyAndHJ1ZScvJ2ZhbHNlJywgc2F5xLEgMS8wIGdpYmkgZGXEn2VybGVyaSBkZSBrYWJ1bCBlZGVyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gYm9vbGVhbi5cbiAgICAgKiBBbHNvIGFjY2VwdHMgc3RyaW5nICd0cnVlJy8nZmFsc2UnLCBudW1iZXIgMS8wIHZhbHVlcy5cbiAgICAgKlxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIHZlcmlcbiAgICAgKiAgICAgICAgICAgICAgRU46IFJhdyBkYXRhXG4gICAgICogQHJldHVybnMgVFI6IEJvb2xlYW4gZGXEn2VyIHZleWEgbnVsbFxuICAgICAqICAgICAgICAgIEVOOiBCb29sZWFuIHZhbHVlIG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IGJvb2xlYW4gfCBudWxsIHtcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuICAgICAgICAvLyBUUjogWmF0ZW4gYm9vbGVhbiBpc2UgZGlyZWt0IGt1bGxhblxuICAgICAgICAvLyBFTjogVXNlIGRpcmVjdGx5IGlmIGFscmVhZHkgYm9vbGVhblxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgICByZXR1cm4gcmF3O1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFN0cmluZyAndHJ1ZScvJ2ZhbHNlJyBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IFN0cmluZyAndHJ1ZScvJ2ZhbHNlJyBjaGVja1xuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIGNvbnN0IG5vcm1hbGl6ZWQgPSByYXcudG9Mb3dlckNhc2UoKS50cmltKCk7XG4gICAgICAgICAgICBpZiAobm9ybWFsaXplZCA9PT0gJ3RydWUnIHx8IG5vcm1hbGl6ZWQgPT09ICcxJyB8fCBub3JtYWxpemVkID09PSAnZXZldCcpIHtcbiAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChub3JtYWxpemVkID09PSAnZmFsc2UnIHx8IG5vcm1hbGl6ZWQgPT09ICcwJyB8fCBub3JtYWxpemVkID09PSAnaGF5xLFyJykge1xuICAgICAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFNhecSxIDEvMCBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE51bWJlciAxLzAgY2hlY2tcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgICBpZiAocmF3ID09PSAxKSByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgIGlmIChyYXcgPT09IDApIHJldHVybiBmYWxzZTtcbiAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJvb2xlYW4gZGXEn2VyaSBleHBvcnQgacOnaW4gaGF6xLFybGFyLlxuICAgICAqXG4gICAgICogRU46IFByZXBhcmVzIGJvb2xlYW4gdmFsdWUgZm9yIGV4cG9ydC5cbiAgICAgKlxuICAgICAqIEBwYXJhbSB2YWx1ZSAtIFRSOiBFeHBvcnQgZWRpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGV4cG9ydFxuICAgICAqIEByZXR1cm5zIFRSOiBCb29sZWFuIGRlxJ9lclxuICAgICAqICAgICAgICAgIEVOOiBCb29sZWFuIHZhbHVlXG4gICAgICovXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IGJvb2xlYW4gfCBudWxsKTogYm9vbGVhbiB8IG51bGwge1xuICAgICAgICByZXR1cm4gdmFsdWU7XG4gICAgfVxufSJdfQ==