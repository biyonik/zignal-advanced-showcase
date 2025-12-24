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
        if (this.config.required) {
            base = base.min(1, t('required'));
        }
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
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoic3RyaW5nLmZpZWxkLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vc3JjL2xpYi9maWVsZHMvc3RyaW5nLmZpZWxkLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFDeEIsT0FBTyxFQUFFLFNBQVMsRUFBRSxNQUFNLGNBQWMsQ0FBQztBQUN6QyxPQUFPLEVBQWUsQ0FBQyxFQUFFLE1BQU0sU0FBUyxDQUFDO0FBMkR6Qzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F5Q0c7QUFDSCxNQUFNLE9BQU8sV0FBWSxTQUFRLFNBQWlCO0lBaUJqQjtJQWhCcEIsSUFBSSxHQUFHLFFBQVEsQ0FBQTtJQUN4Qjs7Ozs7Ozs7Ozs7T0FXRztJQUNILFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUE0QixFQUFFO1FBRXZELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBd0I7SUFHM0QsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7T0EyQkc7SUFDSCxNQUFNO1FBQ0YsSUFBSSxJQUFJLEdBQUcsQ0FBQyxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBRXRCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxRQUFRLEVBQUUsQ0FBQztZQUN2QixJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FBQyxDQUFDLEVBQUUsQ0FBQyxDQUFDLFVBQVUsQ0FBQyxDQUFDLENBQUM7UUFDdEMsQ0FBQztRQUVELGdDQUFnQztRQUNoQyw4QkFBOEI7UUFDOUIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsS0FBSyxTQUFTLEVBQUUsQ0FBQztZQUN0QyxJQUFJLEdBQUcsSUFBSSxDQUFDLEdBQUcsQ0FDWCxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFDckIsQ0FBQyxDQUFDLFlBQVksRUFBRSxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsRUFBRSxDQUFDLENBQ2xELENBQUM7UUFDTixDQUFDO1FBRUQsaUNBQWlDO1FBQ2pDLDhCQUE4QjtRQUM5QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxLQUFLLFNBQVMsRUFBRSxDQUFDO1lBQ3RDLElBQUksR0FBRyxJQUFJLENBQUMsR0FBRyxDQUNYLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUNyQixDQUFDLENBQUMsWUFBWSxFQUFFLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxNQUFNLENBQUMsU0FBUyxFQUFFLENBQUMsQ0FDbEQsQ0FBQztRQUNOLENBQUM7UUFFRCwrQkFBK0I7UUFDL0IseUJBQXlCO1FBQ3pCLElBQUksSUFBSSxDQUFDLE1BQU0sQ0FBQyxLQUFLLEVBQUUsQ0FBQztZQUNwQixJQUFJLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsY0FBYyxDQUFDLENBQUMsQ0FBQztRQUN6QyxDQUFDO1FBRUQsMkJBQTJCO1FBQzNCLHVCQUF1QjtRQUN2QixJQUFJLElBQUksQ0FBQyxNQUFNLENBQUMsR0FBRyxFQUFFLENBQUM7WUFDbEIsSUFBSSxHQUFHLElBQUksQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLFlBQVksQ0FBQyxDQUFDLENBQUM7UUFDckMsQ0FBQztRQUVELDZCQUE2QjtRQUM3QiwwQkFBMEI7UUFDMUIsSUFBSSxJQUFJLENBQUMsTUFBTSxDQUFDLE9BQU8sRUFBRSxDQUFDO1lBQ3RCLElBQUksR0FBRyxJQUFJLENBQUMsS0FBSyxDQUNiLElBQUksQ0FBQyxNQUFNLENBQUMsT0FBTyxFQUNuQixJQUFJLENBQUMsTUFBTSxDQUFDLGNBQWMsSUFBSSxDQUFDLENBQUMsZ0JBQWdCLENBQUMsQ0FDcEQsQ0FBQztRQUNOLENBQUM7UUFFRCxNQUFNLFNBQVMsR0FBRyxDQUFDLENBQUMsVUFBVSxDQUMxQixDQUFDLEdBQUcsRUFBRSxFQUFFLENBQUMsR0FBRyxLQUFLLElBQUksQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLENBQUMsQ0FBQyxHQUFHLEVBQ2hDLElBQUksQ0FDUCxDQUFDO1FBRUYsT0FBTyxJQUFJLENBQUMsYUFBYSxDQUFDLFNBQVMsQ0FBQyxDQUFDO0lBQ3pDLENBQUM7SUFFRDs7Ozs7Ozs7O09BU0c7SUFDTSxPQUFPLENBQUMsS0FBb0I7UUFDakMsSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssS0FBSyxFQUFFO1lBQUUsT0FBTyxHQUFHLENBQUM7UUFDOUMsT0FBTyxLQUFLLENBQUM7SUFDakIsQ0FBQztJQUVEOzs7Ozs7Ozs7OztPQVdHO0lBQ00sVUFBVSxDQUFDLEdBQVk7UUFDNUIsSUFBSSxHQUFHLElBQUksSUFBSTtZQUFFLE9BQU8sSUFBSSxDQUFDO1FBRTdCLCtCQUErQjtRQUMvQiw2QkFBNkI7UUFDN0IsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUUsQ0FBQztZQUMxQixPQUFPLElBQUksQ0FBQyxNQUFNLEVBQUUsQ0FBQyxTQUFTLENBQUMsR0FBRyxDQUFDLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxHQUFHLENBQUMsQ0FBQyxDQUFDLElBQUksQ0FBQztRQUM3RCxDQUFDO1FBRUQsMkNBQTJDO1FBQzNDLDZDQUE2QztRQUM3QyxJQUFJLE9BQU8sR0FBRyxLQUFLLFFBQVEsSUFBSSxPQUFPLEdBQUcsS0FBSyxTQUFTLEVBQUUsQ0FBQztZQUN0RCxNQUFNLEdBQUcsR0FBRyxNQUFNLENBQUMsR0FBRyxDQUFDLENBQUM7WUFDeEIsT0FBTyxJQUFJLENBQUMsTUFBTSxFQUFFLENBQUMsU0FBUyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE9BQU8sQ0FBQyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMsQ0FBQyxJQUFJLENBQUM7UUFDN0QsQ0FBQztRQUVELE9BQU8sSUFBSSxDQUFDO0lBQ2hCLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xyXG5pbXBvcnQgeyBCYXNlRmllbGQgfSBmcm9tICcuL2Jhc2UuZmllbGQnO1xyXG5pbXBvcnQgeyBGaWVsZENvbmZpZywgdCB9IGZyb20gJy4uL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IFRlayBzYXTEsXIgbWV0aW4gZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBTdHJpbmdGaWVsZCBzxLFuxLFmxLEuXHJcbiAqIEUtcG9zdGEsIGt1bGxhbsSxY8SxIGFkxLEsIHRlbGVmb24gZ2liaSBrxLFzYSBtZXRpbiB2ZXJpbGVyaSBpw6dpbiBpZGVhbGRpci5cclxuICpcclxuICogRU46IFN0cmluZ0ZpZWxkIGNsYXNzIHVzZWQgZm9yIHNpbmdsZS1saW5lIHRleHQgaW5wdXQuXHJcbiAqIElkZWFsIGZvciBzaG9ydCB0ZXh0IGRhdGEgbGlrZSBlbWFpbCwgdXNlcm5hbWUsIHBob25lLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vKipcclxuICogVFI6IFN0cmluZ0ZpZWxkIGnDp2luIGdlbmnFn2xldGlsbWnFnyB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmkuXHJcbiAqIFRlbWVsIEZpZWxkQ29uZmlnJ2UgZWsgb2xhcmFrIG1ldGluIHZhbGlkYXN5b251IGnDp2luIMO2emVsIGF5YXJsYXIgacOnZXJpci5cclxuICpcclxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgU3RyaW5nRmllbGQuXHJcbiAqIENvbnRhaW5zIHNwZWNpYWwgc2V0dGluZ3MgZm9yIHRleHQgdmFsaWRhdGlvbiBpbiBhZGRpdGlvbiB0byBiYXNlIEZpZWxkQ29uZmlnLlxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBTdHJpbmdGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLEuIEJlbGlydGlsaXJzZSB2YWxpZGFzeW9uZGEga29udHJvbCBlZGlsaXIuXHJcbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuIENoZWNrZWQgaW4gdmFsaWRhdGlvbiBpZiBzcGVjaWZpZWQuXHJcbiAgICAgKi9cclxuICAgIG1pbkxlbmd0aD86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNYWtzaW11bSBrYXJha3RlciBzYXnEsXPEsS4gQmVsaXJ0aWxpcnNlIHZhbGlkYXN5b25kYSBrb250cm9sIGVkaWxpci5cclxuICAgICAqIEVOOiBNYXhpbXVtIGNoYXJhY3RlciBjb3VudC4gQ2hlY2tlZCBpbiB2YWxpZGF0aW9uIGlmIHNwZWNpZmllZC5cclxuICAgICAqL1xyXG4gICAgbWF4TGVuZ3RoPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFJlZ2V4IHBhdHRlcm4uIERlxJ9lciBidSBwYXR0ZXJuJ2UgdXltYWzEsWTEsXIuXHJcbiAgICAgKiBFTjogUmVnZXggcGF0dGVybi4gVmFsdWUgbXVzdCBtYXRjaCB0aGlzIHBhdHRlcm4uXHJcbiAgICAgKi9cclxuICAgIHBhdHRlcm4/OiBSZWdFeHA7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogUGF0dGVybiB1eXVtc3V6bHXEn3VuZGEgZ8O2c3RlcmlsZWNlayBoYXRhIG1lc2FqxLEuXHJcbiAgICAgKiBFTjogRXJyb3IgbWVzc2FnZSB0byBzaG93IG9uIHBhdHRlcm4gbWlzbWF0Y2guXHJcbiAgICAgKi9cclxuICAgIHBhdHRlcm5NZXNzYWdlPzogc3RyaW5nO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEUtcG9zdGEgZm9ybWF0xLEga29udHJvbMO8IGFrdGlmIG1pP1xyXG4gICAgICogRU46IElzIGVtYWlsIGZvcm1hdCB2YWxpZGF0aW9uIGFjdGl2ZT9cclxuICAgICAqL1xyXG4gICAgZW1haWw/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFVSTCBmb3JtYXTEsSBrb250cm9sw7wgYWt0aWYgbWk/XHJcbiAgICAgKiBFTjogSXMgVVJMIGZvcm1hdCB2YWxpZGF0aW9uIGFjdGl2ZT9cclxuICAgICAqL1xyXG4gICAgdXJsPzogYm9vbGVhbjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBUZWsgc2F0xLFyIG1ldGluIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XHJcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxyXG4gKiAtIGBtaW5MZW5ndGhgOiBNaW5pbXVtIGthcmFrdGVyIHNhecSxc8SxXHJcbiAqIC0gYG1heExlbmd0aGA6IE1ha3NpbXVtIGthcmFrdGVyIHNhecSxc8SxXHJcbiAqIC0gYHBhdHRlcm5gOiBSZWdleCBwYXR0ZXJuIGXFn2xlxZ9tZXNpXHJcbiAqIC0gYGVtYWlsYDogRS1wb3N0YSBmb3JtYXTEsSBrb250cm9sw7xcclxuICogLSBgdXJsYDogVVJMIGZvcm1hdMSxIGtvbnRyb2zDvFxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBzaW5nbGUtbGluZSB0ZXh0IGlucHV0LlxyXG4gKlxyXG4gKiBTdXBwb3J0ZWQgdmFsaWRhdGlvbiBydWxlczpcclxuICogLSBgcmVxdWlyZWRgOiBSZXF1aXJlZCBmaWVsZCBjaGVja1xyXG4gKiAtIGBtaW5MZW5ndGhgOiBNaW5pbXVtIGNoYXJhY3RlciBjb3VudFxyXG4gKiAtIGBtYXhMZW5ndGhgOiBNYXhpbXVtIGNoYXJhY3RlciBjb3VudFxyXG4gKiAtIGBwYXR0ZXJuYDogUmVnZXggcGF0dGVybiBtYXRjaGluZ1xyXG4gKiAtIGBlbWFpbGA6IEVtYWlsIGZvcm1hdCB2YWxpZGF0aW9uXHJcbiAqIC0gYHVybGA6IFVSTCBmb3JtYXQgdmFsaWRhdGlvblxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIC8vIEJhc2l0IGt1bGxhbsSxbVxyXG4gKiBjb25zdCBuYW1lRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ25hbWUnLCAnxLBzaW0nLCB7IHJlcXVpcmVkOiB0cnVlIH0pO1xyXG4gKlxyXG4gKiAvLyBFLXBvc3RhIHZhbGlkYXN5b251IGlsZVxyXG4gKiBjb25zdCBlbWFpbEZpZWxkID0gbmV3IFN0cmluZ0ZpZWxkKCdlbWFpbCcsICdFLXBvc3RhJywge1xyXG4gKiAgIHJlcXVpcmVkOiB0cnVlLFxyXG4gKiAgIGVtYWlsOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBLYXJha3RlciBzxLFuxLFyxLEgaWxlXHJcbiAqIGNvbnN0IHVzZXJuYW1lRmllbGQgPSBuZXcgU3RyaW5nRmllbGQoJ3VzZXJuYW1lJywgJ0t1bGxhbsSxY8SxIEFkxLEnLCB7XHJcbiAqICAgcmVxdWlyZWQ6IHRydWUsXHJcbiAqICAgbWluTGVuZ3RoOiAzLFxyXG4gKiAgIG1heExlbmd0aDogMjAsXHJcbiAqICAgcGF0dGVybjogL15bYS16MC05X10rJC8sXHJcbiAqICAgcGF0dGVybk1lc3NhZ2U6ICdTYWRlY2Uga8O8w6fDvGsgaGFyZiwgcmFrYW0gdmUgYWx0IMOnaXpnaSBrdWxsYW7EsWxhYmlsaXInXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBTdHJpbmdGaWVsZCBleHRlbmRzIEJhc2VGaWVsZDxzdHJpbmc+IHtcclxuICAgIHJlYWRvbmx5IHR5cGUgPSAnc3RyaW5nJ1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU3RyaW5nRmllbGQgY29uc3RydWN0b3InxLEuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFN0cmluZ0ZpZWxkIGNvbnN0cnVjdG9yLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBuYW1lIC0gVFI6IEFsYW7EsW4gYmVuemVyc2l6IHRhbsSxbWxhecSxY8Sxc8SxXHJcbiAgICAgKiAgICAgICAgICAgICAgIEVOOiBVbmlxdWUgaWRlbnRpZmllciBvZiB0aGUgZmllbGRcclxuICAgICAqIEBwYXJhbSBsYWJlbCAtIFRSOiBLdWxsYW7EsWPEsXlhIGfDtnN0ZXJpbGVjZWsgZXRpa2V0XHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogTGFiZWwgdG8gZGlzcGxheSB0byB1c2VyXHJcbiAgICAgKiBAcGFyYW0gY29uZmlnIC0gVFI6IFN0cmluZydlIMO2emfDvCB5YXDEsWxhbmTEsXJtYSBzZcOnZW5la2xlcmlcclxuICAgICAqICAgICAgICAgICAgICAgICBFTjogU3RyaW5nLXNwZWNpZmljIGNvbmZpZ3VyYXRpb24gb3B0aW9uc1xyXG4gICAgICovXHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgbGFiZWw6IHN0cmluZyxcclxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBTdHJpbmdGaWVsZENvbmZpZyA9IHt9XHJcbiAgICApIHtcclxuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBTdHJpbmcgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBDb25maWcnZGVraSBheWFybGFyYSBnw7ZyZSBkaW5hbWlrIG9sYXJhayB2YWxpZGFzeW9uIGt1cmFsbGFyxLEgZWtsZXIuXHJcbiAgICAgKlxyXG4gICAgICogVXlndWxhbmFuIGt1cmFsbGFyIHPEsXJhc8SxOlxyXG4gICAgICogMS4gVGVtZWwgc3RyaW5nIHRpcGlcclxuICAgICAqIDIuIG1pbkxlbmd0aCAodmFyc2EpXHJcbiAgICAgKiAzLiBtYXhMZW5ndGggKHZhcnNhKVxyXG4gICAgICogNC4gZW1haWwgZm9ybWF0xLEgKHZhcnNhKVxyXG4gICAgICogNS4gdXJsIGZvcm1hdMSxICh2YXJzYSlcclxuICAgICAqIDYuIHBhdHRlcm4gKHZhcnNhKVxyXG4gICAgICogNy4gcmVxdWlyZWQvb3B0aW9uYWwgKGFwcGx5UmVxdWlyZWQgaWxlKVxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIFpvZCBzY2hlbWEgZm9yIHN0cmluZyB2YWxpZGF0aW9uLlxyXG4gICAgICogRHluYW1pY2FsbHkgYWRkcyB2YWxpZGF0aW9uIHJ1bGVzIGJhc2VkIG9uIGNvbmZpZyBzZXR0aW5ncy5cclxuICAgICAqXHJcbiAgICAgKiBBcHBsaWVkIHJ1bGVzIG9yZGVyOlxyXG4gICAgICogMS4gQmFzZSBzdHJpbmcgdHlwZVxyXG4gICAgICogMi4gbWluTGVuZ3RoIChpZiBzZXQpXHJcbiAgICAgKiAzLiBtYXhMZW5ndGggKGlmIHNldClcclxuICAgICAqIDQuIGVtYWlsIGZvcm1hdCAoaWYgc2V0KVxyXG4gICAgICogNS4gdXJsIGZvcm1hdCAoaWYgc2V0KVxyXG4gICAgICogNi4gcGF0dGVybiAoaWYgc2V0KVxyXG4gICAgICogNy4gcmVxdWlyZWQvb3B0aW9uYWwgKHZpYSBhcHBseVJlcXVpcmVkKVxyXG4gICAgICpcclxuICAgICAqIEByZXR1cm5zIFRSOiBZYXDEsWxhbmTEsXLEsWxtxLHFnyBab2Qgc3RyaW5nIMWfZW1hc8SxXHJcbiAgICAgKiAgICAgICAgICBFTjogQ29uZmlndXJlZCBab2Qgc3RyaW5nIHNjaGVtYVxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPHN0cmluZz4ge1xyXG4gICAgICAgIGxldCBiYXNlID0gei5zdHJpbmcoKTtcclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVkKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1pbigxLCB0KCdyZXF1aXJlZCcpKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBNaW5pbXVtIGthcmFrdGVyIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBNaW5pbXVtIGNoYXJhY3RlciBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5taW5MZW5ndGggIT09IHVuZGVmaW5lZCkge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5taW4oXHJcbiAgICAgICAgICAgICAgICB0aGlzLmNvbmZpZy5taW5MZW5ndGgsXHJcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWluJywgeyBtaW46IHRoaXMuY29uZmlnLm1pbkxlbmd0aCB9KVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IE1ha3NpbXVtIGthcmFrdGVyIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBNYXhpbXVtIGNoYXJhY3RlciBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5tYXhMZW5ndGggIT09IHVuZGVmaW5lZCkge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5tYXgoXHJcbiAgICAgICAgICAgICAgICB0aGlzLmNvbmZpZy5tYXhMZW5ndGgsXHJcbiAgICAgICAgICAgICAgICB0KCdzdHJpbmcubWF4JywgeyBtYXg6IHRoaXMuY29uZmlnLm1heExlbmd0aCB9KVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLy8gVFI6IEUtcG9zdGEgZm9ybWF0xLEga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IEVtYWlsIGZvcm1hdCBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5lbWFpbCkge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS5lbWFpbCh0KCdzdHJpbmcuZW1haWwnKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogVVJMIGZvcm1hdMSxIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBVUkwgZm9ybWF0IGNoZWNrXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnVybCkge1xyXG4gICAgICAgICAgICBiYXNlID0gYmFzZS51cmwodCgnc3RyaW5nLnVybCcpKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBSZWdleCBwYXR0ZXJuIGtvbnRyb2zDvFxyXG4gICAgICAgIC8vIEVOOiBSZWdleCBwYXR0ZXJuIGNoZWNrXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnBhdHRlcm4pIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVnZXgoXHJcbiAgICAgICAgICAgICAgICB0aGlzLmNvbmZpZy5wYXR0ZXJuLFxyXG4gICAgICAgICAgICAgICAgdGhpcy5jb25maWcucGF0dGVybk1lc3NhZ2UgPz8gdCgnc3RyaW5nLnBhdHRlcm4nKVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgY29uc3QgcHJvY2Vzc2VkID0gei5wcmVwcm9jZXNzKFxyXG4gICAgICAgICAgICAodmFsKSA9PiB2YWwgPT09IG51bGwgPyAnJyA6IHZhbCxcclxuICAgICAgICAgICAgYmFzZVxyXG4gICAgICAgICk7XHJcblxyXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQocHJvY2Vzc2VkKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCb8WfIHN0cmluZydsZXJpIGRlIGhhbmRsZSBlZGVyZWsgZGXEn2VyaSBzdW5hci5cclxuICAgICAqXHJcbiAgICAgKiBFTjogUHJlc2VudHMgdGhlIHZhbHVlIHdoaWxlIGhhbmRsaW5nIGVtcHR5IHN0cmluZ3MuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IEfDtnN0ZXJpbGVjZWsgZGXEn2VyXHJcbiAgICAgKiAgICAgICAgICAgICAgICBFTjogVmFsdWUgdG8gZGlzcGxheVxyXG4gICAgICogQHJldHVybnMgVFI6IEt1bGxhbsSxY8SxIGRvc3R1IGfDtnN0ZXJpbVxyXG4gICAgICogICAgICAgICAgRU46IFVzZXItZnJpZW5kbHkgZGlzcGxheVxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAodmFsdWUgPT0gbnVsbCB8fCB2YWx1ZSA9PT0gJycpIHJldHVybiAnLSc7XHJcbiAgICAgICAgcmV0dXJuIHZhbHVlO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IETEscWfIGtheW5ha3RhbiBnZWxlbiB2ZXJpeWkgc3RyaW5nJ2UgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogU2F5xLEgdmUgYm9vbGVhbiBkZcSfZXJsZXJpIG90b21hdGlrIHN0cmluZydlIMOnZXZpcmlyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDb252ZXJ0cyBkYXRhIGZyb20gZXh0ZXJuYWwgc291cmNlIHRvIHN0cmluZy5cclxuICAgICAqIEF1dG9tYXRpY2FsbHkgY29udmVydHMgbnVtYmVyIGFuZCBib29sZWFuIHZhbHVlcyB0byBzdHJpbmcuXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHJhdyAtIFRSOiBIYW0gdmVyaVxyXG4gICAgICogICAgICAgICAgICAgIEVOOiBSYXcgZGF0YVxyXG4gICAgICogQHJldHVybnMgVFI6IFN0cmluZyBkZcSfZXIgdmV5YSBudWxsXHJcbiAgICAgKiAgICAgICAgICBFTjogU3RyaW5nIHZhbHVlIG9yIG51bGxcclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgZnJvbUltcG9ydChyYXc6IHVua25vd24pOiBzdHJpbmcgfCBudWxsIHtcclxuICAgICAgICBpZiAocmF3ID09IG51bGwpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICAvLyBUUjogU3RyaW5nIGlzZSBkaXJla3Qga3VsbGFuXHJcbiAgICAgICAgLy8gRU46IFVzZSBkaXJlY3RseSBpZiBzdHJpbmdcclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ3N0cmluZycpIHtcclxuICAgICAgICAgICAgcmV0dXJuIHRoaXMuc2NoZW1hKCkuc2FmZVBhcnNlKHJhdykuc3VjY2VzcyA/IHJhdyA6IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogU2F5xLEgdmV5YSBib29sZWFuIGlzZSBzdHJpbmcnZSDDp2V2aXJcclxuICAgICAgICAvLyBFTjogQ29udmVydCB0byBzdHJpbmcgaWYgbnVtYmVyIG9yIGJvb2xlYW5cclxuICAgICAgICBpZiAodHlwZW9mIHJhdyA9PT0gJ251bWJlcicgfHwgdHlwZW9mIHJhdyA9PT0gJ2Jvb2xlYW4nKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHN0ciA9IFN0cmluZyhyYXcpO1xyXG4gICAgICAgICAgICByZXR1cm4gdGhpcy5zY2hlbWEoKS5zYWZlUGFyc2Uoc3RyKS5zdWNjZXNzID8gc3RyIDogbnVsbDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgfVxyXG59Il19