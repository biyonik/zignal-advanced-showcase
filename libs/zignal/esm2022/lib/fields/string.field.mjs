import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Tek satır metin girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `minLength`: Minimum karakter sayısı
 * - `maxLength`: Maksimum karakter sayısı
 * - `pattern`: Regex pattern eşleşmesi
 * - `email`: E-posta formatı kontrolü
 * - `url`: URL formatı kontrolü
 *
 * EN: Zignal field implementation for single-line text input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `minLength`: Minimum character count
 * - `maxLength`: Maximum character count
 * - `pattern`: Regex pattern matching
 * - `email`: Email format validation
 * - `url`: URL format validation
 *
 * @example
 * ```typescript
 * // Basit kullanım
 * const nameField = new StringField('name', 'İsim', { required: true });
 *
 * // E-posta validasyonu ile
 * const emailField = new StringField('email', 'E-posta', {
 *   required: true,
 *   email: true
 * });
 *
 * // Karakter sınırı ile
 * const usernameField = new StringField('username', 'Kullanıcı Adı', {
 *   required: true,
 *   minLength: 3,
 *   maxLength: 20,
 *   pattern: /^[a-z0-9_]+$/,
 *   patternMessage: 'Sadece küçük harf, rakam ve alt çizgi kullanılabilir'
 * });
 * ```
 */
export class StringField extends BaseField {
    config;
    type = 'string';
    /**
     * TR: StringField constructor'ı.
     *
     * EN: StringField constructor.
     *
     * @param name - TR: Alanın benzersiz tanımlayıcısı
     *               EN: Unique identifier of the field
     * @param label - TR: Kullanıcıya gösterilecek etiket
     *                EN: Label to display to user
     * @param config - TR: String'e özgü yapılandırma seçenekleri
     *                 EN: String-specific configuration options
     */
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: String validasyonu için Zod şemasını oluşturur.
     * Config'deki ayarlara göre dinamik olarak validasyon kuralları ekler.
     *
     * Uygulanan kurallar sırası:
     * 1. Temel string tipi
     * 2. minLength (varsa)
     * 3. maxLength (varsa)
     * 4. email formatı (varsa)
     * 5. url formatı (varsa)
     * 6. pattern (varsa)
     * 7. required/optional (applyRequired ile)
     *
     * EN: Creates Zod schema for string validation.
     * Dynamically adds validation rules based on config settings.
     *
     * Applied rules order:
     * 1. Base string type
     * 2. minLength (if set)
     * 3. maxLength (if set)
     * 4. email format (if set)
     * 5. url format (if set)
     * 6. pattern (if set)
     * 7. required/optional (via applyRequired)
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
        // TR: E-posta formatı kontrolü
        // EN: Email format check
        if (this.config.email) {
            base = base.email(t('string.email'));
        }
        // TR: URL formatı kontrolü
        // EN: URL format check
        if (this.config.url) {
            base = base.url(t('string.url'));
        }
        // TR: Regex pattern kontrolü
        // EN: Regex pattern check
        if (this.config.pattern) {
            base = base.regex(this.config.pattern, this.config.patternMessage ?? t('string.pattern'));
        }
        return this.applyRequired(base);
    }
    /**
     * TR: Boş string'leri de handle ederek değeri sunar.
     *
     * EN: Presents the value while handling empty strings.
     *
     * @param value - TR: Gösterilecek değer
     *                EN: Value to display
     * @returns TR: Kullanıcı dostu gösterim
     *          EN: User-friendly display
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        return value;
    }
    /**
     * TR: Dış kaynaktan gelen veriyi string'e dönüştürür.
     * Sayı ve boolean değerleri otomatik string'e çevirir.
     *
     * EN: Converts data from external source to string.
     * Automatically converts number and boolean values to string.
     *
     * @param raw - TR: Ham veri
     *              EN: Raw data
     * @returns TR: String değer veya null
     *          EN: String value or null
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        // TR: String ise direkt kullan
        // EN: Use directly if string
        if (typeof raw === 'string') {
            return this.schema().safeParse(raw).success ? raw : null;
        }
        // TR: Sayı veya boolean ise string'e çevir
        // EN: Convert to string if number or boolean
        if (typeof raw === 'number' || typeof raw === 'boolean') {
            const str = String(raw);
            return this.schema().safeParse(str).success ? str : null;
        }
        return null;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3RyaW5nLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvc3RyaW5nLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBMkR6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F5Q0c7QUFDSCxNQUFNLE9BQU8sV0FBWSxTQUFRLFNBQWlCO0lBaUJqQjtJQWhCcEIsSUFBSSxHQUFHLFFBQVEsQ0FBQTtJQUN4Qjs7Ozs7Ozs7Ozs7T0FXRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUE0QixFQUFFO1FBRXZELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBd0I7SUFHM0QsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0EyQkc7SUFDSCxNQUFNO1FBQ0YsSUFBSSxJQUFJLEdBQUcsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBRXRCLGdDQUFnQztRQUNoQyw4QkFBOEI7UUFDOUIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsS0FBSyxTQUFTLEVBQUUsQ0FBQztZQUN0QyxJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FDWCxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFDckIsQ0FBQyxDQUFDLFlBQVksRUFBRSxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQ2xELENBQUM7UUFDTixDQUFDO1FBRUQsaUNBQWlDO1FBQ2pDLDhCQUE4QjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3RDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUNYLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUNyQixDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FDbEQsQ0FBQztRQUNOLENBQUM7UUFFRCwrQkFBK0I7UUFDL0IseUJBQXlCO1FBQ3pCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUNwQixJQUFJLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQztRQUN6QyxDQUFDO1FBRUQsMkJBQTJCO1FBQzNCLHVCQUF1QjtRQUN2QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxFQUFFLENBQUM7WUFDbEIsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7UUFDckMsQ0FBQztRQUVELDZCQUE2QjtRQUM3QiwwQkFBMEI7UUFDMUIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQ3RCLElBQUksR0FBRyxJQUFJLENBQUMsS0FBSyxDQUNiLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUNuQixJQUFJLENBQUMsTUFBTSxDQUFDLGNBQWMsSUFBSSxDQUFDLENBQUMsZ0JBQWdCLENBQUMsQ0FDcEQsQ0FBQztRQUNOLENBQUM7UUFFRCxPQUFPLElBQUksQ0FBQyxhQUFhLENBQUMsSUFBSSxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUVEOzs7Ozs7Ozs7T0FTRztJQUNNLE9BQU8sQ0FBQyxLQUFvQjtRQUNqQyxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxLQUFLLEVBQUU7WUFBRSxPQUFPLEdBQUcsQ0FBQztRQUM5QyxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0lBRUQ7Ozs7Ozs7Ozs7O09BV0c7SUFDTSxVQUFVLENBQUMsR0FBWTtRQUM1QixJQUFJLEdBQUcsSUFBSSxJQUFJO1lBQUUsT0FBTyxJQUFJLENBQUM7UUFFN0IsK0JBQStCO1FBQy9CLDZCQUE2QjtRQUM3QixJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsRUFBRSxDQUFDO1lBQzFCLE9BQU8sSUFBSSxDQUFDLE1BQU0sRUFBRSxDQUFDLFNBQVMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxPQUFPLENBQUMsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFDO1FBQzdELENBQUM7UUFFRCwyQ0FBMkM7UUFDM0MsNkNBQTZDO1FBQzdDLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxJQUFJLE9BQU8sR0FBRyxLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3RELE1BQU0sR0FBRyxHQUFHLE1BQU0sQ0FBQyxHQUFHLENBQUMsQ0FBQztZQUN4QixPQUFPLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztRQUM3RCxDQUFDO1FBRUQsT0FBTyxJQUFJLENBQUM7SUFDaEIsQ0FBQztDQUNKIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcblxuLyoqXG4gKiBAZmlsZW92ZXJ2aWV3XG4gKiBUUjogVGVrIHNhdMSxciBtZXRpbiBnaXJpxZ9pIGnDp2luIGt1bGxhbsSxbGFuIFN0cmluZ0ZpZWxkIHPEsW7EsWbEsS5cbiAqIEUtcG9zdGEsIGt1bGxhbsSxY8SxIGFkxLEsIHRlbGVmb24gZ2liaSBrxLFzYSBtZXRpbiB2ZXJpbGVyaSBpw6dpbiBpZGVhbGRpci5cbiAqXG4gKiBFTjogU3RyaW5nRmllbGQgY2xhc3MgdXNlZCBmb3Igc2luZ2xlLWxpbmUgdGV4dCBpbnB1dC5cbiAqIElkZWFsIGZvciBzaG9ydCB0ZXh0IGRhdGEgbGlrZSBlbWFpbCwgdXNlcm5hbWUsIHBob25lLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBTdHJpbmdGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxuICogVGVtZWwgRmllbGRDb25maWcnZSBlayBvbGFyYWsgbWV0aW4gdmFsaWRhc3lvbnUgacOnaW4gw7Z6ZWwgYXlhcmxhciBpw6dlcmlyLlxuICpcbiAqIEVOOiBFeHRlbmRlZCBjb25maWd1cmF0aW9uIG9wdGlvbnMgZm9yIFN0cmluZ0ZpZWxkLlxuICogQ29udGFpbnMgc3BlY2lhbCBzZXR0aW5ncyBmb3IgdGV4dCB2YWxpZGF0aW9uIGluIGFkZGl0aW9uIHRvIGJhc2UgRmllbGRDb25maWcuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU3RyaW5nRmllbGRDb25maWcgZXh0ZW5kcyBGaWVsZENvbmZpZyB7XG4gICAgLyoqXG4gICAgICogVFI6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuIEJlbGlydGlsaXJzZSB2YWxpZGFzeW9uZGEga29udHJvbCBlZGlsaXIuXG4gICAgICogRU46IE1pbmltdW0gY2hhcmFjdGVyIGNvdW50LiBDaGVja2VkIGluIHZhbGlkYXRpb24gaWYgc3BlY2lmaWVkLlxuICAgICAqL1xuICAgIG1pbkxlbmd0aD86IG51bWJlcjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBNYWtzaW11bSBrYXJha3RlciBzYXnEsXPEsS4gQmVsaXJ0aWxpcnNlIHZhbGlkYXN5b25kYSBrb250cm9sIGVkaWxpci5cbiAgICAgKiBFTjogTWF4aW11bSBjaGFyYWN0ZXIgY291bnQuIENoZWNrZWQgaW4gdmFsaWRhdGlvbiBpZiBzcGVjaWZpZWQuXG4gICAgICovXG4gICAgbWF4TGVuZ3RoPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFJlZ2V4IHBhdHRlcm4uIERlxJ9lciBidSBwYXR0ZXJuJ2UgdXltYWzEsWTEsXIuXG4gICAgICogRU46IFJlZ2V4IHBhdHRlcm4uIFZhbHVlIG11c3QgbWF0Y2ggdGhpcyBwYXR0ZXJuLlxuICAgICAqL1xuICAgIHBhdHRlcm4/OiBSZWdFeHA7XG5cbiAgICAvKipcbiAgICAgKiBUUjogUGF0dGVybiB1eXVtc3V6bHXEn3VuZGEgZ8O2c3RlcmlsZWNlayBoYXRhIG1lc2FqxLEuXG4gICAgICogRU46IEVycm9yIG1lc3NhZ2UgdG8gc2hvdyBvbiBwYXR0ZXJuIG1pc21hdGNoLlxuICAgICAqL1xuICAgIHBhdHRlcm5NZXNzYWdlPzogc3RyaW5nO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEUtcG9zdGEgZm9ybWF0xLEga29udHJvbMO8IGFrdGlmIG1pP1xuICAgICAqIEVOOiBJcyBlbWFpbCBmb3JtYXQgdmFsaWRhdGlvbiBhY3RpdmU/XG4gICAgICovXG4gICAgZW1haWw/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IFVSTCBmb3JtYXTEsSBrb250cm9sw7wgYWt0aWYgbWk/XG4gICAgICogRU46IElzIFVSTCBmb3JtYXQgdmFsaWRhdGlvbiBhY3RpdmU/XG4gICAgICovXG4gICAgdXJsPzogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBUUjogVGVrIHNhdMSxciBtZXRpbiBnaXJpxZ9pIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cbiAqXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XG4gKiAtIGByZXF1aXJlZGA6IFpvcnVubHUgYWxhbiBrb250cm9sw7xcbiAqIC0gYG1pbkxlbmd0aGA6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLFcbiAqIC0gYG1heExlbmd0aGA6IE1ha3NpbXVtIGthcmFrdGVyIHNhecSxc8SxXG4gKiAtIGBwYXR0ZXJuYDogUmVnZXggcGF0dGVybiBlxZ9sZcWfbWVzaVxuICogLSBgZW1haWxgOiBFLXBvc3RhIGZvcm1hdMSxIGtvbnRyb2zDvFxuICogLSBgdXJsYDogVVJMIGZvcm1hdMSxIGtvbnRyb2zDvFxuICpcbiAqIEVOOiBaaWduYWwgZmllbGQgaW1wbGVtZW50YXRpb24gZm9yIHNpbmdsZS1saW5lIHRleHQgaW5wdXQuXG4gKlxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXG4gKiAtIGBtaW5MZW5ndGhgOiBNaW5pbXVtIGNoYXJhY3RlciBjb3VudFxuICogLSBgbWF4TGVuZ3RoYDogTWF4aW11bSBjaGFyYWN0ZXIgY291bnRcbiAqIC0gYHBhdHRlcm5gOiBSZWdleCBwYXR0ZXJuIG1hdGNoaW5nXG4gKiAtIGBlbWFpbGA6IEVtYWlsIGZvcm1hdCB2YWxpZGF0aW9uXG4gKiAtIGB1cmxgOiBVUkwgZm9ybWF0IHZhbGlkYXRpb25cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogLy8gQmFzaXQga3VsbGFuxLFtXG4gKiBjb25zdCBuYW1lRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ25hbWUnLCAnxLBzaW0nLCB7IHJlcXVpcmVkOiB0cnVlIH0pO1xuICpcbiAqIC8vIEUtcG9zdGEgdmFsaWRhc3lvbnUgaWxlXG4gKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IFN0cmluZ0ZpZWxkKCdlbWFpbCcsICdFLXBvc3RhJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgZW1haWw6IHRydWVcbiAqIH0pO1xuICpcbiAqIC8vIEthcmFrdGVyIHPEsW7EsXLEsSBpbGVcbiAqIGNvbnN0IHVzZXJuYW1lRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ3VzZXJuYW1lJywgJ0t1bGxhbsSxY8SxIEFkxLEnLCB7XG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxuICogICBtaW5MZW5ndGg6IDMsXG4gKiAgIG1heExlbmd0aDogMjAsXG4gKiAgIHBhdHRlcm46IC9eW2EtejAtOV9dKyQvLFxuICogICBwYXR0ZXJuTWVzc2FnZTogJ1NhZGVjZSBrw7zDp8O8ayBoYXJmLCByYWthbSB2ZSBhbHQgw6dpemdpIGt1bGxhbsSxbGFiaWxpcidcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBTdHJpbmdGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxzdHJpbmc+IHtcbiAgICByZWFkb25seSB0eXBlID0gJ3N0cmluZydcbiAgICAvKipcbiAgICAgKiBUUjogU3RyaW5nRmllbGQgY29uc3RydWN0b3InxLEuXG4gICAgICpcbiAgICAgKiBFTjogU3RyaW5nRmllbGQgY29uc3RydWN0b3IuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gbmFtZSAtIFRSOiBBbGFuxLFuIGJlbnplcnNpeiB0YW7EsW1sYXnEsWPEsXPEsVxuICAgICAqICAgICAgICAgICAgICAgRU46IFVuaXF1ZSBpZGVudGlmaWVyIG9mIHRoZSBmaWVsZFxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0XG4gICAgICogICAgICAgICAgICAgICAgRU46IExhYmVsIHRvIGRpc3BsYXkgdG8gdXNlclxuICAgICAqIEBwYXJhbSBjb25maWcgLSBUUjogU3RyaW5nJ2Ugw7Z6Z8O8IHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaVxuICAgICAqICAgICAgICAgICAgICAgICBFTjogU3RyaW5nLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xuICAgICAqL1xuICAgIGNvbnN0cnVjdG9yKFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IFN0cmluZ0ZpZWxkQ29uZmlnID0ge31cbiAgICApIHtcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFN0cmluZyB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBDb25maWcnZGVraSBheWFybGFyYSBnw7ZyZSBkaW5hbWlrIG9sYXJhayB2YWxpZGFzeW9uIGt1cmFsbGFyxLEgZWtsZXIuXG4gICAgICpcbiAgICAgKiBVeWd1bGFuYW4ga3VyYWxsYXIgc8SxcmFzxLE6XG4gICAgICogMS4gVGVtZWwgc3RyaW5nIHRpcGlcbiAgICAgKiAyLiBtaW5MZW5ndGggKHZhcnNhKVxuICAgICAqIDMuIG1heExlbmd0aCAodmFyc2EpXG4gICAgICogNC4gZW1haWwgZm9ybWF0xLEgKHZhcnNhKVxuICAgICAqIDUuIHVybCBmb3JtYXTEsSAodmFyc2EpXG4gICAgICogNi4gcGF0dGVybiAodmFyc2EpXG4gICAgICogNy4gcmVxdWlyZWQvb3B0aW9uYWwgKGFwcGx5UmVxdWlyZWQgaWxlKVxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgWm9kIHNjaGVtYSBmb3Igc3RyaW5nIHZhbGlkYXRpb24uXG4gICAgICogRHluYW1pY2FsbHkgYWRkcyB2YWxpZGF0aW9uIHJ1bGVzIGJhc2VkIG9uIGNvbmZpZyBzZXR0aW5ncy5cbiAgICAgKlxuICAgICAqIEFwcGxpZWQgcnVsZXMgb3JkZXI6XG4gICAgICogMS4gQmFzZSBzdHJpbmcgdHlwZVxuICAgICAqIDIuIG1pbkxlbmd0aCAoaWYgc2V0KVxuICAgICAqIDMuIG1heExlbmd0aCAoaWYgc2V0KVxuICAgICAqIDQuIGVtYWlsIGZvcm1hdCAoaWYgc2V0KVxuICAgICAqIDUuIHVybCBmb3JtYXQgKGlmIHNldClcbiAgICAgKiA2LiBwYXR0ZXJuIChpZiBzZXQpXG4gICAgICogNy4gcmVxdWlyZWQvb3B0aW9uYWwgKHZpYSBhcHBseVJlcXVpcmVkKVxuICAgICAqXG4gICAgICogQHJldHVybnMgVFI6IFlhcMSxbGFuZMSxcsSxbG3EscWfIFpvZCBzdHJpbmcgxZ9lbWFzxLFcbiAgICAgKiAgICAgICAgICBFTjogQ29uZmlndXJlZCBab2Qgc3RyaW5nIHNjaGVtYVxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gICAgICAgIGxldCBiYXNlID0gei5zdHJpbmcoKTtcblxuICAgICAgICAvLyBUUjogTWluaW11bSBrYXJha3RlciBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1pbmltdW0gY2hhcmFjdGVyIGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5taW5MZW5ndGggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWluKFxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLm1pbkxlbmd0aCxcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWluJywgeyBtaW46IHRoaXMuY29uZmlnLm1pbkxlbmd0aCB9KVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBNYWtzaW11bSBrYXJha3RlciBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IE1heGltdW0gY2hhcmFjdGVyIGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhMZW5ndGggIT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWF4KFxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLm1heExlbmd0aCxcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWF4JywgeyBtYXg6IHRoaXMuY29uZmlnLm1heExlbmd0aCB9KVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBFLXBvc3RhIGZvcm1hdMSxIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogRW1haWwgZm9ybWF0IGNoZWNrXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5lbWFpbCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UuZW1haWwodCgnc3RyaW5nLmVtYWlsJykpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFVSTCBmb3JtYXTEsSBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IFVSTCBmb3JtYXQgY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnVybCkge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UudXJsKHQoJ3N0cmluZy51cmwnKSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogUmVnZXggcGF0dGVybiBrb250cm9sw7xcbiAgICAgICAgLy8gRU46IFJlZ2V4IHBhdHRlcm4gY2hlY2tcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnBhdHRlcm4pIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZ2V4KFxuICAgICAgICAgICAgICAgIHRoaXMuY29uZmlnLnBhdHRlcm4sXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcucGF0dGVybk1lc3NhZ2UgPz8gdCgnc3RyaW5nLnBhdHRlcm4nKVxuICAgICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYmFzZSk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJvxZ8gc3RyaW5nJ2xlcmkgZGUgaGFuZGxlIGVkZXJlayBkZcSfZXJpIHN1bmFyLlxuICAgICAqXG4gICAgICogRU46IFByZXNlbnRzIHRoZSB2YWx1ZSB3aGlsZSBoYW5kbGluZyBlbXB0eSBzdHJpbmdzLlxuICAgICAqXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXG4gICAgICogICAgICAgICAgICAgICAgRU46IFZhbHVlIHRvIGRpc3BsYXlcbiAgICAgKiBAcmV0dXJucyBUUjogS3VsbGFuxLFjxLEgZG9zdHUgZ8O2c3RlcmltXG4gICAgICogICAgICAgICAgRU46IFVzZXItZnJpZW5kbHkgZGlzcGxheVxuICAgICAqL1xuICAgIG92ZXJyaWRlIHByZXNlbnQodmFsdWU6IHN0cmluZyB8IG51bGwpOiBzdHJpbmcge1xuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gJycpIHJldHVybiAnLSc7XG4gICAgICAgIHJldHVybiB2YWx1ZTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogRMSxxZ8ga2F5bmFrdGFuIGdlbGVuIHZlcml5aSBzdHJpbmcnZSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICogU2F5xLEgdmUgYm9vbGVhbiBkZcSfZXJsZXJpIG90b21hdGlrIHN0cmluZydlIMOnZXZpcmlyLlxuICAgICAqXG4gICAgICogRU46IENvbnZlcnRzIGRhdGEgZnJvbSBleHRlcm5hbCBzb3VyY2UgdG8gc3RyaW5nLlxuICAgICAqIEF1dG9tYXRpY2FsbHkgY29udmVydHMgbnVtYmVyIGFuZCBib29sZWFuIHZhbHVlcyB0byBzdHJpbmcuXG4gICAgICpcbiAgICAgKiBAcGFyYW0gcmF3IC0gVFI6IEhhbSB2ZXJpXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YVxuICAgICAqIEByZXR1cm5zIFRSOiBTdHJpbmcgZGXEn2VyIHZleWEgbnVsbFxuICAgICAqICAgICAgICAgIEVOOiBTdHJpbmcgdmFsdWUgb3IgbnVsbFxuICAgICAqL1xuICAgIG92ZXJyaWRlIGZyb21JbXBvcnQocmF3OiB1bmtub3duKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgICAgIGlmIChyYXcgPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgLy8gVFI6IFN0cmluZyBpc2UgZGlyZWt0IGt1bGxhblxuICAgICAgICAvLyBFTjogVXNlIGRpcmVjdGx5IGlmIHN0cmluZ1xuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShyYXcpLnN1Y2Nlc3MgPyByYXcgOiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IFNhecSxIHZleWEgYm9vbGVhbiBpc2Ugc3RyaW5nJ2Ugw6dldmlyXG4gICAgICAgIC8vIEVOOiBDb252ZXJ0IHRvIHN0cmluZyBpZiBudW1iZXIgb3IgYm9vbGVhblxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ251bWJlcicgfHwgdHlwZW9mIHJhdyA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgICBjb25zdCBzdHIgPSBTdHJpbmcocmF3KTtcbiAgICAgICAgICAgIHJldHVybiB0aGlzLnNjaGVtYSgpLnNhZmVQYXJzZShzdHIpLnN1Y2Nlc3MgPyBzdHIgOiBudWxsO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxufSJdfQ==