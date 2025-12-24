import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Çok satırlı metin girişi için Zignal alan implementasyonu.
 *
 * StringField'dan farkı:
 * - Çok satırlı metin desteği
 * - rows, autoResize gibi textarea-specific özellikler
 * - Karakter sayacı desteği
 *
 * EN: Zignal field implementation for multi-line text input.
 *
 * Differences from StringField:
 * - Multi-line text support
 * - Textarea-specific features like rows, autoResize
 * - Character counter support
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const descriptionField = new TextareaField('description', 'Açıklama', {
 *   required: true,
 *   rows: 5
 * });
 *
 * // Karakter sınırlı
 * const bioField = new TextareaField('bio', 'Hakkımda', {
 *   maxLength: 500,
 *   showCharacterCount: true,
 *   autoResize: true
 * });
 *
 * // Adres alanı
 * const addressField = new TextareaField('address', 'Adres', {
 *   required: true,
 *   minLength: 10,
 *   maxLength: 200,
 *   rows: 3,
 *   placeholder: 'Tam adresinizi giriniz'
 * });
 * ```
 */
export class TextareaField extends BaseField {
    config;
    type = 'textarea';
    /**
     * TR: TextareaField constructor'ı.
     *
     * EN: TextareaField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: Textarea'ya özgü yapılandırma seçenekleri
     *                 EN: Textarea-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Textarea validasyonu için Zod şemasını oluşturur.
     *
     * EN: Creates Zod schema for textarea validation.
     *
     * @returns TR: Yapılandırılmış Zod string şeması
     *          EN: Configured Zod string schema
     */
    schema() {
        let base = z.string();
        // TR: Minimum karakter kontrolü
        // EN: Minimum character check
        if (this.config.minLength !== undefined) {
            base = base.min(this.config.minLength, t('string.min', { min: this.config.minLength }));
        }
        // TR: Maksimum karakter kontrolü
        // EN: Maximum character check
        if (this.config.maxLength !== undefined) {
            base = base.max(this.config.maxLength, t('string.max', { max: this.config.maxLength }));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Boş string'leri de handle ederek değeri sunar.
     * Uzun metinleri kısaltarak gösterir.
     *
     * EN: Presents value while handling empty strings.
     * Truncates long texts for display.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Kullanıcı dostu gösterim (kısaltılmış)
     *          EN: User-friendly display (truncated)
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        // TR: 100 karakterden uzunsa kısalt
        // EN: Truncate if longer than 100 characters
        if (value.length > 100) {
            return value.substring(0, 100) + '...';
        }
        return value;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi string'e dönüştürür.
     *
     * EN: Converts data from external source to string.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: String değer veya null
     *          EN: String value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (typeof raw === 'string') {
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: Diğer tipler string'e çevrilir
        // EN: Other types are converted to string
        const str = String(raw);
        return this.schema().safeParse(str).success ? str : null;
    }
    // ===========================================================================
    // TR: Yardımcı Metodlar
    // EN: Helper Methods
    // ===========================================================================
    /**
     * TR: Satır sayısını döndürür.
     *
     * EN: Returns row count.
     *
     * @returns TR: Satır sayısı (varsayılan: 3)
     *          EN: Row count (default: 3)
     */
    getRows() {
        return this.config.rows ?? 3;
    }
    /**
     * TR: Kalan karakter sayısını hesaplar.
     *
     * EN: Calculates remaining character count.
     *
     * @param currentLength - TR: Mevcut karakter sayısı
     *                        EN: Current character count
     * @returns TR: Kalan karakter veya null (limit yoksa)
     *          EN: Remaining characters or null (if no limit)
     */
    getRemainingCharacters(currentLength) {
        if (this.config.maxLength === undefined)
            return null;
        return this.config.maxLength - currentLength;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidGV4dGFyZWEuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy90ZXh0YXJlYS5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQXNEekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXVDRztBQUNILE1BQU0sT0FBTyxhQUFjLFNBQVEsU0FBaUI7SUFpQm5CO0lBaEJwQixJQUFJLEdBQUcsVUFBVSxDQUFDO0lBQzNCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQThCLEVBQUU7UUFFekQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUEwQjtJQUc3RCxDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUM7UUFFdEIsZ0NBQWdDO1FBQ2hDLDhCQUE4QjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3RDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUNYLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUNyQixDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FDbEQsQ0FBQztRQUNOLENBQUM7UUFFRCxpQ0FBaUM7UUFDakMsOEJBQThCO1FBQzlCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEtBQUssU0FBUyxFQUFFLENBQUM7WUFDdEMsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQ1gsSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQ3JCLENBQUMsQ0FBQyxZQUFZLEVBQUUsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUNsRCxDQUFDO1FBQ04sQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDLGFBQWEsQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNwQyxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxPQUFPLENBQUMsS0FBb0I7UUFDakMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssS0FBSyxFQUFFO1lBQUUsT0FBTyxHQUFHLENBQUM7UUFFOUMsb0NBQW9DO1FBQ3BDLDZDQUE2QztRQUM3QyxJQUFJLEtBQUssQ0FBQyxNQUFNLEdBQUcsR0FBRyxFQUFFLENBQUM7WUFDckIsT0FBTyxLQUFLLENBQUMsU0FBUyxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsR0FBRyxLQUFLLENBQUM7UUFDM0MsQ0FBQztRQUVELE9BQU8sS0FBSyxDQUFDO0lBQ2pCLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDTSxVQUFVLENBQUMsR0FBWTtRQUM1QixJQUFJLEdBQUcsSUFBSSxJQUFJO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFFN0IsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUMxQixPQUFPLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztRQUM3RCxDQUFDO1FBRUQscUNBQXFDO1FBQ3JDLDBDQUEwQztRQUMxQyxNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDN0QsQ0FBQztJQUVELDhFQUE4RTtJQUM5RSx3QkFBd0I7SUFDeEIscUJBQXFCO0lBQ3JCLDhFQUE4RTtJQUU5RTs7Ozs7OztPQU9HO0lBQ0gsT0FBTztRQUNILE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLElBQUksQ0FBQyxDQUFDO0lBQ2pDLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSCxzQkFBc0IsQ0FBQyxhQUFxQjtRQUN4QyxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVM7WUFBRSxPQUFPLElBQUksQ0FBQztRQUNyRCxPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxHQUFHLGFBQWEsQ0FBQztJQUNqRCxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcclxuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcclxuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiDDh29rIHNhdMSxcmzEsSBtZXRpbiBnaXJpxZ9pIGnDp2luIFRleHRhcmVhRmllbGQgc8SxbsSxZsSxLlxyXG4gKiBBw6fEsWtsYW1hLCB5b3J1bSwgYWRyZXMgZ2liaSB1enVuIG1ldGlubGVyIGnDp2luIGlkZWFsZGlyLlxyXG4gKlxyXG4gKiBFTjogVGV4dGFyZWFGaWVsZCBjbGFzcyBmb3IgbXVsdGktbGluZSB0ZXh0IGlucHV0LlxyXG4gKiBJZGVhbCBmb3IgbG9uZyB0ZXh0cyBsaWtlIGRlc2NyaXB0aW9uLCBjb21tZW50LCBhZGRyZXNzLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IFRleHRhcmVhRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgVGV4dGFyZWFGaWVsZC5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgVGV4dGFyZWFGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuXHJcbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuXHJcbiAgICAgKi9cclxuICAgIG1pbkxlbmd0aD86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNYWtzaW11bSBrYXJha3RlciBzYXnEsXPEsS5cclxuICAgICAqIEVOOiBNYXhpbXVtIGNoYXJhY3RlciBjb3VudC5cclxuICAgICAqL1xyXG4gICAgbWF4TGVuZ3RoPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEfDtnLDvG7DvHIgc2F0xLFyIHNhecSxc8SxIChyb3dzIGF0dHJpYnV0ZSkuXHJcbiAgICAgKiBFTjogTnVtYmVyIG9mIHZpc2libGUgcm93cyAocm93cyBhdHRyaWJ1dGUpLlxyXG4gICAgICogQGRlZmF1bHQgM1xyXG4gICAgICovXHJcbiAgICByb3dzPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE90b21hdGlrIGJveXV0bGFuZMSxcm1hIGFrdGlmIG1pP1xyXG4gICAgICogRU46IElzIGF1dG8tcmVzaXplIGVuYWJsZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBhdXRvUmVzaXplPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYXJha3RlciBzYXlhY8SxIGfDtnN0ZXJpbHNpbiBtaT9cclxuICAgICAqIEVOOiBTaG91bGQgY2hhcmFjdGVyIGNvdW50ZXIgYmUgc2hvd24/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICBzaG93Q2hhcmFjdGVyQ291bnQ/OiBib29sZWFuO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IMOHb2sgc2F0xLFybMSxIG1ldGluIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBTdHJpbmdGaWVsZCdkYW4gZmFya8SxOlxyXG4gKiAtIMOHb2sgc2F0xLFybMSxIG1ldGluIGRlc3RlxJ9pXHJcbiAqIC0gcm93cywgYXV0b1Jlc2l6ZSBnaWJpIHRleHRhcmVhLXNwZWNpZmljIMO2emVsbGlrbGVyXHJcbiAqIC0gS2FyYWt0ZXIgc2F5YWPEsSBkZXN0ZcSfaVxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBtdWx0aS1saW5lIHRleHQgaW5wdXQuXHJcbiAqXHJcbiAqIERpZmZlcmVuY2VzIGZyb20gU3RyaW5nRmllbGQ6XHJcbiAqIC0gTXVsdGktbGluZSB0ZXh0IHN1cHBvcnRcclxuICogLSBUZXh0YXJlYS1zcGVjaWZpYyBmZWF0dXJlcyBsaWtlIHJvd3MsIGF1dG9SZXNpemVcclxuICogLSBDaGFyYWN0ZXIgY291bnRlciBzdXBwb3J0XHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQga3VsbGFuxLFtXHJcbiAqIGNvbnN0IGRlc2NyaXB0aW9uRmllbGQgPSBuZXcgVGV4dGFyZWFGaWVsZCgnZGVzY3JpcHRpb24nLCAnQcOnxLFrbGFtYScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICByb3dzOiA1XHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBLYXJha3RlciBzxLFuxLFybMSxXHJcbiAqIGNvbnN0IGJpb0ZpZWxkID0gbmV3IFRleHRhcmVhRmllbGQoJ2JpbycsICdIYWtrxLFtZGEnLCB7XHJcbiAqICAgbWF4TGVuZ3RoOiA1MDAsXHJcbiAqICAgc2hvd0NoYXJhY3RlckNvdW50OiB0cnVlLFxyXG4gKiAgIGF1dG9SZXNpemU6IHRydWVcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIEFkcmVzIGFsYW7EsVxyXG4gKiBjb25zdCBhZGRyZXNzRmllbGQgPSBuZXcgVGV4dGFyZWFGaWVsZCgnYWRkcmVzcycsICdBZHJlcycsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBtaW5MZW5ndGg6IDEwLFxyXG4gKiAgIG1heExlbmd0aDogMjAwLFxyXG4gKiAgIHJvd3M6IDMsXHJcbiAqICAgcGxhY2Vob2xkZXI6ICdUYW0gYWRyZXNpbml6aSBnaXJpbml6J1xyXG4gKiB9KTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY2xhc3MgVGV4dGFyZWFGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxzdHJpbmc+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAndGV4dGFyZWEnO1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVGV4dGFyZWFGaWVsZCBjb25zdHJ1Y3RvcifEsS5cclxuICAgICAqXHJcbiAgICAgKiBFTjogVGV4dGFyZWFGaWVsZCBjb25zdHJ1Y3Rvci5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxyXG4gICAgICogICAgICAgICAgICAgICBFTjogVW5pcXVlIGlkZW50aWZpZXIgb2YgdGhlIGZpZWxkXHJcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxyXG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxyXG4gICAgICogQHBhcmFtIGNvbmZpZyAtIFRSOiBUZXh0YXJlYSd5YSDDtnpnw7wgeWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IFRleHRhcmVhLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xyXG4gICAgICovXHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBUZXh0YXJlYUZpZWxkQ29uZmlnID0ge31cclxuICAgICkge1xyXG4gICAgICAgIHN1cGVyKG5hbWUsIGxhYmVsLCBjb25maWcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFRleHRhcmVhIHZhbGlkYXN5b251IGnDp2luIFpvZCDFn2VtYXPEsW7EsSBvbHXFn3R1cnVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIFpvZCBzY2hlbWEgZm9yIHRleHRhcmVhIHZhbGlkYXRpb24uXHJcbiAgICAgKlxyXG4gICAgICogQHJldHVybnMgVFI6IFlhcMSxbGFuZMSxcsSxbG3EscWfIFpvZCBzdHJpbmcgxZ9lbWFzxLFcclxuICAgICAqICAgICAgICAgIEVOOiBDb25maWd1cmVkIFpvZCBzdHJpbmcgc2NoZW1hXHJcbiAgICAgKi9cclxuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XHJcbiAgICAgICAgbGV0IGJhc2UgPSB6LnN0cmluZygpO1xyXG5cclxuICAgICAgICAvLyBUUjogTWluaW11bSBrYXJha3RlciBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTWluaW11bSBjaGFyYWN0ZXIgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWluTGVuZ3RoICE9PSB1bmRlZmluZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWluKFxyXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWluTGVuZ3RoLFxyXG4gICAgICAgICAgICAgICAgdCgnc3RyaW5nLm1pbicsIHsgbWluOiB0aGlzLmNvbmZpZy5taW5MZW5ndGggfSlcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSBrYXJha3RlciBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogTWF4aW11bSBjaGFyYWN0ZXIgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4TGVuZ3RoICE9PSB1bmRlZmluZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KFxyXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWF4TGVuZ3RoLFxyXG4gICAgICAgICAgICAgICAgdCgnc3RyaW5nLm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXhMZW5ndGggfSlcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQm/FnyBzdHJpbmcnbGVyaSBkZSBoYW5kbGUgZWRlcmVrIGRlxJ9lcmkgc3VuYXIuXHJcbiAgICAgKiBVenVuIG1ldGlubGVyaSBrxLFzYWx0YXJhayBnw7ZzdGVyaXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFByZXNlbnRzIHZhbHVlIHdoaWxlIGhhbmRsaW5nIGVtcHR5IHN0cmluZ3MuXHJcbiAgICAgKiBUcnVuY2F0ZXMgbG9uZyB0ZXh0cyBmb3IgZGlzcGxheS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogR8O2c3RlcmlsZWNlayBkZcSfZXJcclxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBWYWx1ZSB0byBkaXNwbGF5XHJcbiAgICAgKiBAcmV0dXJucyBUUjogS3VsbGFuxLFjxLEgZG9zdHUgZ8O2c3RlcmltIChrxLFzYWx0xLFsbcSxxZ8pXHJcbiAgICAgKiAgICAgICAgICBFTjogVXNlci1mcmllbmRseSBkaXNwbGF5ICh0cnVuY2F0ZWQpXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmICh2YWx1ZSA9PSBudWxsIHx8IHZhbHVlID09PSAnJykgcmV0dXJuICctJztcclxuXHJcbiAgICAgICAgLy8gVFI6IDEwMCBrYXJha3RlcmRlbiB1enVuc2Ega8Sxc2FsdFxyXG4gICAgICAgIC8vIEVOOiBUcnVuY2F0ZSBpZiBsb25nZXIgdGhhbiAxMDAgY2hhcmFjdGVyc1xyXG4gICAgICAgIGlmICh2YWx1ZS5sZW5ndGggPiAxMDApIHtcclxuICAgICAgICAgICAgcmV0dXJuIHZhbHVlLnN1YnN0cmluZygwLCAxMDApICsgJy4uLic7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gdmFsdWU7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBzdHJpbmcnZSBkw7Zuw7zFn3TDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gc3RyaW5nLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSByYXcgLSBUUjogSGFtIHZlcmlcclxuICAgICAqICAgICAgICAgICAgICBFTjogUmF3IGRhdGFcclxuICAgICAqIEByZXR1cm5zIFRSOiBTdHJpbmcgZGXEn2VyIHZleWEgbnVsbFxyXG4gICAgICogICAgICAgICAgRU46IFN0cmluZyB2YWx1ZSBvciBudWxsXHJcbiAgICAgKi9cclxuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogc3RyaW5nIHwgbnVsbCB7XHJcbiAgICAgICAgaWYgKHJhdyA9PSBudWxsKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgaWYgKHR5cGVvZiByYXcgPT09ICdzdHJpbmcnKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShyYXcpLnN1Y2Nlc3MgPyByYXcgOiBudWxsO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IERpxJ9lciB0aXBsZXIgc3RyaW5nJ2Ugw6dldnJpbGlyXHJcbiAgICAgICAgLy8gRU46IE90aGVyIHR5cGVzIGFyZSBjb252ZXJ0ZWQgdG8gc3RyaW5nXHJcbiAgICAgICAgY29uc3Qgc3RyID0gU3RyaW5nKHJhdyk7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKHN0cikuc3VjY2VzcyA/IHN0ciA6IG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxyXG4gICAgLy8gRU46IEhlbHBlciBNZXRob2RzXHJcbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTYXTEsXIgc2F5xLFzxLFuxLEgZMO2bmTDvHLDvHIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFJldHVybnMgcm93IGNvdW50LlxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBTYXTEsXIgc2F5xLFzxLEgKHZhcnNhecSxbGFuOiAzKVxyXG4gICAgICogICAgICAgICAgRU46IFJvdyBjb3VudCAoZGVmYXVsdDogMylcclxuICAgICAqL1xyXG4gICAgZ2V0Um93cygpOiBudW1iZXIge1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5yb3dzID8/IDM7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogS2FsYW4ga2FyYWt0ZXIgc2F5xLFzxLFuxLEgaGVzYXBsYXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IENhbGN1bGF0ZXMgcmVtYWluaW5nIGNoYXJhY3RlciBjb3VudC5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gY3VycmVudExlbmd0aCAtIFRSOiBNZXZjdXQga2FyYWt0ZXIgc2F5xLFzxLFcclxuICAgICAqICAgICAgICAgICAgICAgICAgICAgICAgRU46IEN1cnJlbnQgY2hhcmFjdGVyIGNvdW50XHJcbiAgICAgKiBAcmV0dXJucyBUUjogS2FsYW4ga2FyYWt0ZXIgdmV5YSBudWxsIChsaW1pdCB5b2tzYSlcclxuICAgICAqICAgICAgICAgIEVOOiBSZW1haW5pbmcgY2hhcmFjdGVycyBvciBudWxsIChpZiBubyBsaW1pdClcclxuICAgICAqL1xyXG4gICAgZ2V0UmVtYWluaW5nQ2hhcmFjdGVycyhjdXJyZW50TGVuZ3RoOiBudW1iZXIpOiBudW1iZXIgfCBudWxsIHtcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4TGVuZ3RoID09PSB1bmRlZmluZWQpIHJldHVybiBudWxsO1xyXG4gICAgICAgIHJldHVybiB0aGlzLmNvbmZpZy5tYXhMZW5ndGggLSBjdXJyZW50TGVuZ3RoO1xyXG4gICAgfVxyXG59Il19