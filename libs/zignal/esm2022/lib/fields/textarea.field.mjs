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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidGV4dGFyZWEuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy90ZXh0YXJlYS5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQXNEekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQXVDRztBQUNILE1BQU0sT0FBTyxhQUFjLFNBQVEsU0FBaUI7SUFpQm5CO0lBaEJwQixJQUFJLEdBQUcsVUFBVSxDQUFDO0lBQzNCOzs7Ozs7Ozs7OztPQVdHO0lBQ0gsWUFDSSxJQUFZLEVBQ1osS0FBYSxFQUNZLFNBQThCLEVBQUU7UUFFekQsS0FBSyxDQUFDLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxDQUFDLENBQUM7UUFGRixXQUFNLEdBQU4sTUFBTSxDQUEwQjtJQUc3RCxDQUFDO0lBRUQ7Ozs7Ozs7T0FPRztJQUNILE1BQU07UUFDRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUM7UUFFdEIsZ0NBQWdDO1FBQ2hDLDhCQUE4QjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3RDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUNYLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUNyQixDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FDbEQsQ0FBQztRQUNOLENBQUM7UUFFRCxpQ0FBaUM7UUFDakMsOEJBQThCO1FBQzlCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEtBQUssU0FBUyxFQUFFLENBQUM7WUFDdEMsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQ1gsSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQ3JCLENBQUMsQ0FBQyxZQUFZLEVBQUUsRUFBRSxHQUFHLEVBQUUsSUFBSSxDQUFDLE1BQU0sQ0FBQyxTQUFTLEVBQUUsQ0FBQyxDQUNsRCxDQUFDO1FBQ04sQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDLGFBQWEsQ0FBQyxJQUFJLENBQUMsQ0FBQztJQUNwQyxDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxPQUFPLENBQUMsS0FBb0I7UUFDakMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssS0FBSyxFQUFFO1lBQUUsT0FBTyxHQUFHLENBQUM7UUFFOUMsb0NBQW9DO1FBQ3BDLDZDQUE2QztRQUM3QyxJQUFJLEtBQUssQ0FBQyxNQUFNLEdBQUcsR0FBRyxFQUFFLENBQUM7WUFDckIsT0FBTyxLQUFLLENBQUMsU0FBUyxDQUFDLENBQUMsRUFBRSxHQUFHLENBQUMsR0FBRyxLQUFLLENBQUM7UUFDM0MsQ0FBQztRQUVELE9BQU8sS0FBSyxDQUFDO0lBQ2pCLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDTSxVQUFVLENBQUMsR0FBWTtRQUM1QixJQUFJLEdBQUcsSUFBSSxJQUFJO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFFN0IsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUMxQixPQUFPLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztRQUM3RCxDQUFDO1FBRUQscUNBQXFDO1FBQ3JDLDBDQUEwQztRQUMxQyxNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUM7UUFDeEIsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7SUFDN0QsQ0FBQztJQUVELDhFQUE4RTtJQUM5RSx3QkFBd0I7SUFDeEIscUJBQXFCO0lBQ3JCLDhFQUE4RTtJQUU5RTs7Ozs7OztPQU9HO0lBQ0gsT0FBTztRQUNILE9BQU8sSUFBSSxDQUFDLE1BQU0sQ0FBQyxJQUFJLElBQUksQ0FBQyxDQUFDO0lBQ2pDLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDSCxzQkFBc0IsQ0FBQyxhQUFxQjtRQUN4QyxJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVM7WUFBRSxPQUFPLElBQUksQ0FBQztRQUNyRCxPQUFPLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxHQUFHLGFBQWEsQ0FBQztJQUNqRCxDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcbmltcG9ydCB7IEJhc2VGaWVsZCB9IGZyb20gJy4vYmFzZS5maWVsZCc7XG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiDDh29rIHNhdMSxcmzEsSBtZXRpbiBnaXJpxZ9pIGnDp2luIFRleHRhcmVhRmllbGQgc8SxbsSxZsSxLlxuICogQcOnxLFrbGFtYSwgeW9ydW0sIGFkcmVzIGdpYmkgdXp1biBtZXRpbmxlciBpw6dpbiBpZGVhbGRpci5cbiAqXG4gKiBFTjogVGV4dGFyZWFGaWVsZCBjbGFzcyBmb3IgbXVsdGktbGluZSB0ZXh0IGlucHV0LlxuICogSWRlYWwgZm9yIGxvbmcgdGV4dHMgbGlrZSBkZXNjcmlwdGlvbiwgY29tbWVudCwgYWRkcmVzcy5cbiAqXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXG4gKi9cblxuLyoqXG4gKiBUUjogVGV4dGFyZWFGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIFRleHRhcmVhRmllbGQuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgVGV4dGFyZWFGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcbiAgICAvKipcbiAgICAgKiBUUjogTWluaW11bSBrYXJha3RlciBzYXnEsXPEsS5cbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuXG4gICAgICovXG4gICAgbWluTGVuZ3RoPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IE1ha3NpbXVtIGthcmFrdGVyIHNhecSxc8SxLlxuICAgICAqIEVOOiBNYXhpbXVtIGNoYXJhY3RlciBjb3VudC5cbiAgICAgKi9cbiAgICBtYXhMZW5ndGg/OiBudW1iZXI7XG5cbiAgICAvKipcbiAgICAgKiBUUjogR8O2csO8bsO8ciBzYXTEsXIgc2F5xLFzxLEgKHJvd3MgYXR0cmlidXRlKS5cbiAgICAgKiBFTjogTnVtYmVyIG9mIHZpc2libGUgcm93cyAocm93cyBhdHRyaWJ1dGUpLlxuICAgICAqIEBkZWZhdWx0IDNcbiAgICAgKi9cbiAgICByb3dzPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IE90b21hdGlrIGJveXV0bGFuZMSxcm1hIGFrdGlmIG1pP1xuICAgICAqIEVOOiBJcyBhdXRvLXJlc2l6ZSBlbmFibGVkP1xuICAgICAqIEBkZWZhdWx0IGZhbHNlXG4gICAgICovXG4gICAgYXV0b1Jlc2l6ZT86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogS2FyYWt0ZXIgc2F5YWPEsSBnw7ZzdGVyaWxzaW4gbWk/XG4gICAgICogRU46IFNob3VsZCBjaGFyYWN0ZXIgY291bnRlciBiZSBzaG93bj9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIHNob3dDaGFyYWN0ZXJDb3VudD86IGJvb2xlYW47XG59XG5cbi8qKlxuICogVFI6IMOHb2sgc2F0xLFybMSxIG1ldGluIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxuICpcbiAqIFN0cmluZ0ZpZWxkJ2RhbiBmYXJrxLE6XG4gKiAtIMOHb2sgc2F0xLFybMSxIG1ldGluIGRlc3RlxJ9pXG4gKiAtIHJvd3MsIGF1dG9SZXNpemUgZ2liaSB0ZXh0YXJlYS1zcGVjaWZpYyDDtnplbGxpa2xlclxuICogLSBLYXJha3RlciBzYXlhY8SxIGRlc3RlxJ9pXG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgbXVsdGktbGluZSB0ZXh0IGlucHV0LlxuICpcbiAqIERpZmZlcmVuY2VzIGZyb20gU3RyaW5nRmllbGQ6XG4gKiAtIE11bHRpLWxpbmUgdGV4dCBzdXBwb3J0XG4gKiAtIFRleHRhcmVhLXNwZWNpZmljIGZlYXR1cmVzIGxpa2Ugcm93cywgYXV0b1Jlc2l6ZVxuICogLSBDaGFyYWN0ZXIgY291bnRlciBzdXBwb3J0XG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIEJhc2l0IGt1bGxhbsSxbVxuICogY29uc3QgZGVzY3JpcHRpb25GaWVsZCA9IG5ldyBUZXh0YXJlYUZpZWxkKCdkZXNjcmlwdGlvbicsICdBw6fEsWtsYW1hJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgcm93czogNVxuICogfSk7XG4gKlxuICogLy8gS2FyYWt0ZXIgc8SxbsSxcmzEsVxuICogY29uc3QgYmlvRmllbGQgPSBuZXcgVGV4dGFyZWFGaWVsZCgnYmlvJywgJ0hha2vEsW1kYScsIHtcbiAqICAgbWF4TGVuZ3RoOiA1MDAsXG4gKiAgIHNob3dDaGFyYWN0ZXJDb3VudDogdHJ1ZSxcbiAqICAgYXV0b1Jlc2l6ZTogdHJ1ZVxuICogfSk7XG4gKlxuICogLy8gQWRyZXMgYWxhbsSxXG4gKiBjb25zdCBhZGRyZXNzRmllbGQgPSBuZXcgVGV4dGFyZWFGaWVsZCgnYWRkcmVzcycsICdBZHJlcycsIHtcbiAqICAgcmVxdWlyZWQ6IHRydWUsXG4gKiAgIG1pbkxlbmd0aDogMTAsXG4gKiAgIG1heExlbmd0aDogMjAwLFxuICogICByb3dzOiAzLFxuICogICBwbGFjZWhvbGRlcjogJ1RhbSBhZHJlc2luaXppIGdpcmluaXonXG4gKiB9KTtcbiAqIGBgYFxuICovXG5leHBvcnQgY2xhc3MgVGV4dGFyZWFGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxzdHJpbmc+IHtcbiAgICByZWFkb25seSB0eXBlID0gJ3RleHRhcmVhJztcbiAgICAvKipcbiAgICAgKiBUUjogVGV4dGFyZWFGaWVsZCBjb25zdHJ1Y3RvcifEsS5cbiAgICAgKlxuICAgICAqIEVOOiBUZXh0YXJlYUZpZWxkIGNvbnN0cnVjdG9yLlxuICAgICAqXG4gICAgICogQHBhcmFtIG5hbWUgLSBUUjogQWxhbsSxbiBiZW56ZXJzaXogdGFuxLFtbGF5xLFjxLFzxLFcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBVbmlxdWUgaWRlbnRpZmllciBvZiB0aGUgZmllbGRcbiAgICAgKiBAcGFyYW0gbGFiZWwgLSBUUjogS3VsbGFuxLFjxLF5YSBnw7ZzdGVyaWxlY2VrIGV0aWtldFxuICAgICAqICAgICAgICAgICAgICAgIEVOOiBMYWJlbCB0byBkaXNwbGF5IHRvIHVzZXJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IFRleHRhcmVhJ3lhIMO2emfDvCB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmlcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IFRleHRhcmVhLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xuICAgICAqL1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IFRleHRhcmVhRmllbGRDb25maWcgPSB7fVxuICAgICkge1xuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogVGV4dGFyZWEgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXG4gICAgICpcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciB0ZXh0YXJlYSB2YWxpZGF0aW9uLlxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IFlhcMSxbGFuZMSxcsSxbG3EscWfIFpvZCBzdHJpbmcgxZ9lbWFzxLFcbiAgICAgKiAgICAgICAgICBFTjogQ29uZmlndXJlZCBab2Qgc3RyaW5nIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gICAgICAgIGxldCBiYXNlID0gei5zdHJpbmcoKTtcblxuICAgICAgICAvLyBUUjogTWluaW11bSBrYXJha3RlciBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1pbmltdW0gY2hhcmFjdGVyIGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5taW5MZW5ndGggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWluKFxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLm1pbkxlbmd0aCxcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWluJywgeyBtaW46IHRoaXMuY29uZmlnLm1pbkxlbmd0aCB9KVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSBrYXJha3RlciBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1heGltdW0gY2hhcmFjdGVyIGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhMZW5ndGggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KFxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLm1heExlbmd0aCxcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWF4JywgeyBtYXg6IHRoaXMuY29uZmlnLm1heExlbmd0aCB9KVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJvxZ8gc3RyaW5nJ2xlcmkgZGUgaGFuZGxlIGVkZXJlayBkZcSfZXJpIHN1bmFyLlxuICAgICAqIFV6dW4gbWV0aW5sZXJpIGvEsXNhbHRhcmFrIGfDtnN0ZXJpci5cbiAgICAgKlxuICAgICAqIEVOOiBQcmVzZW50cyB2YWx1ZSB3aGlsZSBoYW5kbGluZyBlbXB0eSBzdHJpbmdzLlxuICAgICAqIFRydW5jYXRlcyBsb25nIHRleHRzIGZvciBkaXNwbGF5LlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogS3VsbGFuxLFjxLEgZG9zdHUgZ8O2c3RlcmltIChrxLFzYWx0xLFsbcSxxZ8pXG4gICAgICogICAgICAgICAgRU46IFVzZXItZnJpZW5kbHkgZGlzcGxheSAodHJ1bmNhdGVkKVxuICAgICAqL1xuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gJycpIHJldHVybiAnLSc7XG5cbiAgICAgICAgLy8gVFI6IDEwMCBrYXJha3RlcmRlbiB1enVuc2Ega8Sxc2FsdFxuICAgICAgICAvLyBFTjogVHJ1bmNhdGUgaWYgbG9uZ2VyIHRoYW4gMTAwIGNoYXJhY3RlcnNcbiAgICAgICAgaWYgKHZhbHVlLmxlbmd0aCA+IDEwMCkge1xuICAgICAgICAgICAgcmV0dXJuIHZhbHVlLnN1YnN0cmluZygwLCAxMDApICsgJy4uLic7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gdmFsdWU7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IETEscWfIGtheW5ha3RhbiBnZWxlbiB2ZXJpeWkgc3RyaW5nJ2UgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gc3RyaW5nLlxuICAgICAqXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gdmVyaVxuICAgICAqICAgICAgICAgICAgICBFTjogUmF3IGRhdGFcbiAgICAgKiBAcmV0dXJucyBUUjogU3RyaW5nIGRlxJ9lciB2ZXlhIG51bGxcbiAgICAgKiAgICAgICAgICBFTjogU3RyaW5nIHZhbHVlIG9yIG51bGxcbiAgICAgKi9cbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IHN0cmluZyB8IG51bGwge1xuICAgICAgICBpZiAocmF3ID09IG51bGwpIHJldHVybiBudWxsO1xuXG4gICAgICAgIGlmICh0eXBlb2YgcmF3ID09PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKHJhdykuc3VjY2VzcyA/IHJhdyA6IG51bGw7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogRGnEn2VyIHRpcGxlciBzdHJpbmcnZSDDp2V2cmlsaXJcbiAgICAgICAgLy8gRU46IE90aGVyIHR5cGVzIGFyZSBjb252ZXJ0ZWQgdG8gc3RyaW5nXG4gICAgICAgIGNvbnN0IHN0ciA9IFN0cmluZyhyYXcpO1xuICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2Uoc3RyKS5zdWNjZXNzID8gc3RyIDogbnVsbDtcbiAgICB9XG5cbiAgICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgICAvLyBUUjogWWFyZMSxbWPEsSBNZXRvZGxhclxuICAgIC8vIEVOOiBIZWxwZXIgTWV0aG9kc1xuICAgIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gICAgLyoqXG4gICAgICogVFI6IFNhdMSxciBzYXnEsXPEsW7EsSBkw7ZuZMO8csO8ci5cbiAgICAgKlxuICAgICAqIEVOOiBSZXR1cm5zIHJvdyBjb3VudC5cbiAgICAgKlxuICAgICAqIEByZXR1cm5zIFRSOiBTYXTEsXIgc2F5xLFzxLEgKHZhcnNhecSxbGFuOiAzKVxuICAgICAqICAgICAgICAgIEVOOiBSb3cgY291bnQgKGRlZmF1bHQ6IDMpXG4gICAgICovXG4gICAgZ2V0Um93cygpOiBudW1iZXIge1xuICAgICAgICByZXR1cm4gdGhpcy5jb25maWcucm93cyA/PyAzO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBLYWxhbiBrYXJha3RlciBzYXnEsXPEsW7EsSBoZXNhcGxhci5cbiAgICAgKlxuICAgICAqIEVOOiBDYWxjdWxhdGVzIHJlbWFpbmluZyBjaGFyYWN0ZXIgY291bnQuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gY3VycmVudExlbmd0aCAtIFRSOiBNZXZjdXQga2FyYWt0ZXIgc2F5xLFzxLFcbiAgICAgKiAgICAgICAgICAgICAgICAgICAgICAgIEVOOiBDdXJyZW50IGNoYXJhY3RlciBjb3VudFxuICAgICAqIEByZXR1cm5zIFRSOiBLYWxhbiBrYXJha3RlciB2ZXlhIG51bGwgKGxpbWl0IHlva3NhKVxuICAgICAqICAgICAgICAgIEVOOiBSZW1haW5pbmcgY2hhcmFjdGVycyBvciBudWxsIChpZiBubyBsaW1pdClcbiAgICAgKi9cbiAgICBnZXRSZW1haW5pbmdDaGFyYWN0ZXJzKGN1cnJlbnRMZW5ndGg6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4TGVuZ3RoID09PSB1bmRlZmluZWQpIHJldHVybiBudWxsO1xuICAgICAgICByZXR1cm4gdGhpcy5jb25maWcubWF4TGVuZ3RoIC0gY3VycmVudExlbmd0aDtcbiAgICB9XG59Il19