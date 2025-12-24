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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiYm9vbGVhbi5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2Jvb2xlYW4uZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLENBQUMsRUFBRSxNQUFNLEtBQUssQ0FBQztBQUN4QixPQUFPLEVBQUUsU0FBUyxFQUFFLE1BQU0sY0FBYyxDQUFDO0FBQ3pDLE9BQU8sRUFBZSxDQUFDLEVBQUUsTUFBTSxTQUFTLENBQUM7QUFpRHpDOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQW1DRztBQUNILE1BQU0sT0FBTyxZQUFhLFNBQVEsU0FBa0I7SUFpQm5CO0lBaEJwQixJQUFJLEdBQUcsU0FBUyxDQUFDO0lBQzFCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQTZCLEVBQUU7UUFFeEQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUF5QjtJQUc1RCxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7Ozs7T0FhRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDO1lBQ2pCLGtCQUFrQixFQUFFLENBQUMsQ0FBQyxTQUFTLENBQUM7WUFDaEMsY0FBYyxFQUFFLENBQUMsQ0FBQyxVQUFVLENBQUM7U0FDaEMsQ0FBQyxDQUFDO1FBRUgsMkNBQTJDO1FBQzNDLHVDQUF1QztRQUN2QyxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsUUFBUSxFQUFFLENBQUM7WUFDdkIsT0FBTyxJQUFJLENBQUMsTUFBTSxDQUFDLENBQUMsR0FBRyxFQUFFLEVBQUUsQ0FBQyxHQUFHLEtBQUssSUFBSSxFQUFFO2dCQUN0QyxPQUFPLEVBQUUsQ0FBQyxDQUFDLGtCQUFrQixDQUFDO2FBQ2pDLENBQUMsQ0FBQztRQUNQLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQztJQUNoQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxPQUFPLENBQUMsS0FBcUI7UUFDbEMsSUFBSSxLQUFLLElBQUksSUFBSTtZQUFFLE9BQU8sR0FBRyxDQUFDO1FBRTlCLE1BQU0sU0FBUyxHQUFHLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxJQUFJLE1BQU0sQ0FBQztRQUNsRCxNQUFNLFVBQVUsR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFVBQVUsSUFBSSxPQUFPLENBQUM7UUFFckQsT0FBTyxLQUFLLENBQUMsQ0FBQyxDQUFDLFNBQVMsQ0FBQyxDQUFDLENBQUMsVUFBVSxDQUFDO0lBQzFDLENBQUM7SUFFRDs7Ozs7Ozs7Ozs7T0FXRztJQUNNLFVBQVUsQ0FBQyxHQUFZO1FBQzVCLElBQUksR0FBRyxJQUFJLElBQUk7WUFBRSxPQUFPLElBQUksQ0FBQztRQUU3QixzQ0FBc0M7UUFDdEMsc0NBQXNDO1FBQ3RDLElBQUksT0FBTyxHQUFHLEtBQUssU0FBUyxFQUFFLENBQUM7WUFDM0IsT0FBTyxHQUFHLENBQUM7UUFDZixDQUFDO1FBRUQscUNBQXFDO1FBQ3JDLGtDQUFrQztRQUNsQyxJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLE1BQU0sVUFBVSxHQUFHLEdBQUcsQ0FBQyxXQUFXLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQztZQUM1QyxJQUFJLFVBQVUsS0FBSyxNQUFNLElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxVQUFVLEtBQUssTUFBTSxFQUFFLENBQUM7Z0JBQ3ZFLE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7WUFDRCxJQUFJLFVBQVUsS0FBSyxPQUFPLElBQUksVUFBVSxLQUFLLEdBQUcsSUFBSSxVQUFVLEtBQUssT0FBTyxFQUFFLENBQUM7Z0JBQ3pFLE9BQU8sS0FBSyxDQUFDO1lBQ2pCLENBQUM7WUFDRCxPQUFPLElBQUksQ0FBQztRQUNoQixDQUFDO1FBRUQsd0JBQXdCO1FBQ3hCLHVCQUF1QjtRQUN2QixJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLElBQUksR0FBRyxLQUFLLENBQUM7Z0JBQUUsT0FBTyxJQUFJLENBQUM7WUFDM0IsSUFBSSxHQUFHLEtBQUssQ0FBQztnQkFBRSxPQUFPLEtBQUssQ0FBQztZQUM1QixPQUFPLElBQUksQ0FBQztRQUNoQixDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDaEIsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLFFBQVEsQ0FBQyxLQUFxQjtRQUNuQyxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcclxuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcclxuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiBFdmV0L0hhecSxciAodHJ1ZS9mYWxzZSkgZGXEn2VybGVyIGnDp2luIEJvb2xlYW5GaWVsZCBzxLFuxLFmxLEuXHJcbiAqIENoZWNrYm94LCB0b2dnbGUgdmV5YSByYWRpbyBidXR0b24gb2xhcmFrIHJlbmRlciBlZGlsZWJpbGlyLlxyXG4gKlxyXG4gKiBFTjogQm9vbGVhbkZpZWxkIGNsYXNzIGZvciBZZXMvTm8gKHRydWUvZmFsc2UpIHZhbHVlcy5cclxuICogQ2FuIGJlIHJlbmRlcmVkIGFzIGNoZWNrYm94LCB0b2dnbGUsIG9yIHJhZGlvIGJ1dHRvbi5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBCb29sZWFuRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgQm9vbGVhbkZpZWxkLlxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBCb29sZWFuRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiB0cnVlIGRlxJ9lcmkgacOnaW4gZ8O2c3RlcmlsZWNlayBldGlrZXQuXHJcbiAgICAgKiBFTjogTGFiZWwgdG8gZGlzcGxheSBmb3IgdHJ1ZSB2YWx1ZS5cclxuICAgICAqIEBkZWZhdWx0ICdFdmV0J1xyXG4gICAgICovXHJcbiAgICB0cnVlTGFiZWw/OiBzdHJpbmc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogZmFsc2UgZGXEn2VyaSBpw6dpbiBnw7ZzdGVyaWxlY2VrIGV0aWtldC5cclxuICAgICAqIEVOOiBMYWJlbCB0byBkaXNwbGF5IGZvciBmYWxzZSB2YWx1ZS5cclxuICAgICAqIEBkZWZhdWx0ICdIYXnEsXInXHJcbiAgICAgKi9cclxuICAgIGZhbHNlTGFiZWw/OiBzdHJpbmc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVUkgYmlsZcWfZW4gdGlwaSAoY2hlY2tib3gsIHRvZ2dsZSwgcmFkaW8pLlxyXG4gICAgICogRU46IFVJIGNvbXBvbmVudCB0eXBlIChjaGVja2JveCwgdG9nZ2xlLCByYWRpbykuXHJcbiAgICAgKiBAZGVmYXVsdCAnY2hlY2tib3gnXHJcbiAgICAgKi9cclxuICAgIGRpc3BsYXlBcz86ICdjaGVja2JveCcgfCAndG9nZ2xlJyB8ICdyYWRpbyc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVmFyc2F5xLFsYW4gZGXEn2VyLiBCZWxpcnRpbG1lenNlIGZhbHNlIGt1bGxhbsSxbMSxci5cclxuICAgICAqIEVOOiBEZWZhdWx0IHZhbHVlLiBVc2VzIGZhbHNlIGlmIG5vdCBzcGVjaWZpZWQuXHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBkZWZhdWx0VmFsdWU/OiBib29sZWFuO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IEJvb2xlYW4gKEV2ZXQvSGF5xLFyKSBkZcSfZXJsZXIgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBLdWxsYW7EsW0gYWxhbmxhcsSxOlxyXG4gKiAtIE9uYXkga3V0dWxhcsSxIChUZXJtcyAmIENvbmRpdGlvbnMsIE5ld3NsZXR0ZXIgdmIuKVxyXG4gKiAtIFRvZ2dsZSBzd2l0Y2gnbGVyIChBa3RpZi9QYXNpZiwgR8O2csO8bsO8ci9HaXpsaSB2Yi4pXHJcbiAqIC0gRXZldC9IYXnEsXIgc29ydWxhcsSxXHJcbiAqXHJcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIEJvb2xlYW4gKFllcy9ObykgdmFsdWVzLlxyXG4gKlxyXG4gKiBVc2UgY2FzZXM6XHJcbiAqIC0gQ2hlY2tib3hlcyAoVGVybXMgJiBDb25kaXRpb25zLCBOZXdzbGV0dGVyLCBldGMuKVxyXG4gKiAtIFRvZ2dsZSBzd2l0Y2hlcyAoQWN0aXZlL0luYWN0aXZlLCBWaXNpYmxlL0hpZGRlbiwgZXRjLilcclxuICogLSBZZXMvTm8gcXVlc3Rpb25zXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQgY2hlY2tib3hcclxuICogY29uc3QgYWNjZXB0VGVybXMgPSBuZXcgQm9vbGVhbkZpZWxkKCdhY2NlcHRUZXJtcycsICfFnmFydGxhcsSxIGthYnVsIGVkaXlvcnVtJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBUb2dnbGUgc3dpdGNoXHJcbiAqIGNvbnN0IGlzQWN0aXZlID0gbmV3IEJvb2xlYW5GaWVsZCgnaXNBY3RpdmUnLCAnQWt0aWYnLCB7XHJcbiAqICAgZGlzcGxheUFzOiAndG9nZ2xlJyxcclxuICogICBkZWZhdWx0VmFsdWU6IHRydWVcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIMOWemVsIGV0aWtldGxlcmxlXHJcbiAqIGNvbnN0IGhhc0luc3VyYW5jZSA9IG5ldyBCb29sZWFuRmllbGQoJ2hhc0luc3VyYW5jZScsICdTaWdvcnRhIER1cnVtdScsIHtcclxuICogICB0cnVlTGFiZWw6ICdTaWdvcnRhbMSxJyxcclxuICogICBmYWxzZUxhYmVsOiAnU2lnb3J0YXPEsXonLFxyXG4gKiAgIGRpc3BsYXlBczogJ3JhZGlvJ1xyXG4gKiB9KTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgQm9vbGVhbkZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPGJvb2xlYW4+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAnYm9vbGVhbic7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCb29sZWFuRmllbGQgY29uc3RydWN0b3InxLEuXHJcbiAgICAgKlxyXG4gICAgICogRU46IEJvb2xlYW5GaWVsZCBjb25zdHJ1Y3Rvci5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBCb29sZWFuJ2Egw7Z6Z8O8IHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaVxyXG4gICAgICogICAgICAgICAgICAgICAgIEVOOiBCb29sZWFuLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xyXG4gICAgICovXHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBCb29sZWFuRmllbGRDb25maWcgPSB7fVxyXG4gICAgKSB7XHJcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQm9vbGVhbiB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cclxuICAgICAqXHJcbiAgICAgKiBOb3Q6IGByZXF1aXJlZDogdHJ1ZWAgZHVydW11bmRhIGRlxJ9lcmluIGB0cnVlYCBvbG1hc8SxIHpvcnVubHVkdXIuXHJcbiAgICAgKiBCdSwgXCLFnmFydGxhcsSxIGthYnVsIGVkaXlvcnVtXCIgZ2liaSBhbGFubGFyIGnDp2luIGt1bGxhbsSxxZ9sxLFkxLFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIFpvZCBzY2hlbWEgZm9yIGJvb2xlYW4gdmFsaWRhdGlvbi5cclxuICAgICAqXHJcbiAgICAgKiBOb3RlOiBXaGVuIGByZXF1aXJlZDogdHJ1ZWAsIHRoZSB2YWx1ZSBtdXN0IGJlIGB0cnVlYC5cclxuICAgICAqIFRoaXMgaXMgdXNlZnVsIGZvciBmaWVsZHMgbGlrZSBcIkkgYWNjZXB0IHRoZSB0ZXJtc1wiLlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2QgYm9vbGVhbiDFn2VtYXPEsVxyXG4gICAgICogICAgICAgICAgRU46IENvbmZpZ3VyZWQgWm9kIGJvb2xlYW4gc2NoZW1hXHJcbiAgICAgKi9cclxuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8Ym9vbGVhbj4ge1xyXG4gICAgICAgIGxldCBiYXNlID0gei5ib29sZWFuKHtcclxuICAgICAgICAgICAgaW52YWxpZF90eXBlX2Vycm9yOiB0KCdpbnZhbGlkJyksXHJcbiAgICAgICAgICAgIHJlcXVpcmVkX2Vycm9yOiB0KCdyZXF1aXJlZCcpLFxyXG4gICAgICAgIH0pO1xyXG5cclxuICAgICAgICAvLyBUUjogcmVxdWlyZWQgZHVydW11bmRhIGRlxJ9lciB0cnVlIG9sbWFsxLFcclxuICAgICAgICAvLyBFTjogVmFsdWUgbXVzdCBiZSB0cnVlIHdoZW4gcmVxdWlyZWRcclxuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgcmV0dXJuIGJhc2UucmVmaW5lKCh2YWwpID0+IHZhbCA9PT0gdHJ1ZSwge1xyXG4gICAgICAgICAgICAgICAgbWVzc2FnZTogdCgnYm9vbGVhbi5yZXF1aXJlZCcpLFxyXG4gICAgICAgICAgICB9KTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBiYXNlO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJvb2xlYW4gZGXEn2VyaSBrdWxsYW7EsWPEsSBkb3N0dSBmb3JtYXR0YSBnw7ZzdGVyaXIuXHJcbiAgICAgKiBDb25maWcnZGVraSB0cnVlTGFiZWwvZmFsc2VMYWJlbCBkZcSfZXJsZXJpbmkga3VsbGFuxLFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBEaXNwbGF5cyBib29sZWFuIHZhbHVlIGluIHVzZXItZnJpZW5kbHkgZm9ybWF0LlxyXG4gICAgICogVXNlcyB0cnVlTGFiZWwvZmFsc2VMYWJlbCB2YWx1ZXMgZnJvbSBjb25maWcuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gZGlzcGxheVxyXG4gICAgICogQHJldHVybnMgVFI6IHRydWUvZmFsc2UgacOnaW4ga2FyxZ/EsWzEsWsgZ2VsZW4gZXRpa2V0XHJcbiAgICAgKiAgICAgICAgICBFTjogQ29ycmVzcG9uZGluZyBsYWJlbCBmb3IgdHJ1ZS9mYWxzZVxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBib29sZWFuIHwgbnVsbCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwpIHJldHVybiAnLSc7XHJcblxyXG4gICAgICAgIGNvbnN0IHRydWVMYWJlbCA9IHRoaXMuY29uZmlnLnRydWVMYWJlbCA/PyAnRXZldCc7XHJcbiAgICAgICAgY29uc3QgZmFsc2VMYWJlbCA9IHRoaXMuY29uZmlnLmZhbHNlTGFiZWwgPz8gJ0hhecSxcic7XHJcblxyXG4gICAgICAgIHJldHVybiB2YWx1ZSA/IHRydWVMYWJlbCA6IGZhbHNlTGFiZWw7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBib29sZWFuJ2EgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogU3RyaW5nICd0cnVlJy8nZmFsc2UnLCBzYXnEsSAxLzAgZ2liaSBkZcSfZXJsZXJpIGRlIGthYnVsIGVkZXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gYm9vbGVhbi5cclxuICAgICAqIEFsc28gYWNjZXB0cyBzdHJpbmcgJ3RydWUnLydmYWxzZScsIG51bWJlciAxLzAgdmFsdWVzLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIHZlcmlcclxuICAgICAqICAgICAgICAgICAgICBFTjogUmF3IGRhdGFcclxuICAgICAqIEByZXR1cm5zIFRSOiBCb29sZWFuIGRlxJ9lciB2ZXlhIG51bGxcclxuICAgICAqICAgICAgICAgIEVOOiBCb29sZWFuIHZhbHVlIG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBib29sZWFuIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgLy8gVFI6IFphdGVuIGJvb2xlYW4gaXNlIGRpcmVrdCBrdWxsYW5cclxuICAgICAgICAvLyBFTjogVXNlIGRpcmVjdGx5IGlmIGFscmVhZHkgYm9vbGVhblxyXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnYm9vbGVhbicpIHtcclxuICAgICAgICAgICAgcmV0dXJuIHJhdztcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBTdHJpbmcgJ3RydWUnLydmYWxzZScga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IFN0cmluZyAndHJ1ZScvJ2ZhbHNlJyBjaGVja1xyXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xyXG4gICAgICAgICAgICBjb25zdCBub3JtYWxpemVkID0gcmF3LnRvTG93ZXJDYXNlKCkudHJpbSgpO1xyXG4gICAgICAgICAgICBpZiAobm9ybWFsaXplZCA9PT0gJ3RydWUnIHx8IG5vcm1hbGl6ZWQgPT09ICcxJyB8fCBub3JtYWxpemVkID09PSAnZXZldCcpIHtcclxuICAgICAgICAgICAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIGlmIChub3JtYWxpemVkID09PSAnZmFsc2UnIHx8IG5vcm1hbGl6ZWQgPT09ICcwJyB8fCBub3JtYWxpemVkID09PSAnaGF5xLFyJykge1xyXG4gICAgICAgICAgICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IFNhecSxIDEvMCBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTnVtYmVyIDEvMCBjaGVja1xyXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnbnVtYmVyJykge1xyXG4gICAgICAgICAgICBpZiAocmF3ID09PSAxKSByZXR1cm4gdHJ1ZTtcclxuICAgICAgICAgICAgaWYgKHJhdyA9PT0gMCkgcmV0dXJuIGZhbHNlO1xyXG4gICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJvb2xlYW4gZGXEn2VyaSBleHBvcnQgacOnaW4gaGF6xLFybGFyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBQcmVwYXJlcyBib29sZWFuIHZhbHVlIGZvciBleHBvcnQuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEV4cG9ydCBlZGlsZWNlayBkZcSfZXJcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBWYWx1ZSB0byBleHBvcnRcclxuICAgICAqIEByZXR1cm5zIFRSOiBCb29sZWFuIGRlxJ9lclxyXG4gICAgICogICAgICAgICAgRU46IEJvb2xlYW4gdmFsdWVcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IGJvb2xlYW4gfCBudWxsKTogYm9vbGVhbiB8IG51bGwge1xyXG4gICAgICAgIHJldHVybiB2YWx1ZTtcclxuICAgIH1cclxufSJdfQ==