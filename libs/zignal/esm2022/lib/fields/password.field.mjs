import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Şifre girişi için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `minLength`: Minimum karakter sayısı (varsayılan: 8)
 * - `maxLength`: Maksimum karakter sayısı
 * - `requireUppercase`: En az bir büyük harf
 * - `requireLowercase`: En az bir küçük harf
 * - `requireNumber`: En az bir rakam
 * - `requireSpecial`: En az bir özel karakter
 *
 * EN: Zignal field implementation for password input.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `minLength`: Minimum character count (default: 8)
 * - `maxLength`: Maximum character count
 * - `requireUppercase`: At least one uppercase letter
 * - `requireLowercase`: At least one lowercase letter
 * - `requireNumber`: At least one number
 * - `requireSpecial`: At least one special character
 *
 * @example
 * ```typescript
 * // Güçlü şifre gereksinimleri
 * const password = new PasswordField('password', 'Şifre', {
 *   required: true,
 *   minLength: 8,
 *   requireUppercase: true,
 *   requireNumber: true,
 *   requireSpecial: true
 * });
 *
 * // Basit şifre
 * const simplePassword = new PasswordField('pin', 'PIN', {
 *   required: true,
 *   minLength: 4,
 *   maxLength: 6
 * });
 * ```
 */
export class PasswordField extends BaseField {
    config;
    type = 'password';
    DEFAULT_MIN_LENGTH = 8;
    DEFAULT_SPECIAL_CHARS = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Şifre validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for password validation.
     */
    schema() {
        const minLen = this.config.minLength ?? this.DEFAULT_MIN_LENGTH;
        const specialChars = this.config.specialChars ?? this.DEFAULT_SPECIAL_CHARS;
        const escapedSpecialChars = specialChars.replace(/[-.*+?^${}()|[\]\\]/g, '\\$&');
        let base = z.string().min(minLen, t('password.min', { min: minLen }));
        if (this.config.required) {
            base = base.min(1, t('required'));
        }
        if (this.config.maxLength !== undefined) {
            base = base.max(this.config.maxLength, t('password.max', { max: this.config.maxLength }));
        }
        if (this.config.requireUppercase) {
            base = base.regex(/[A-Z]/, t('password.uppercase'));
        }
        if (this.config.requireLowercase) {
            base = base.regex(/[a-z]/, t('password.lowercase'));
        }
        if (this.config.requireNumber) {
            base = base.regex(/[0-9]/, t('password.number'));
        }
        if (this.config.requireSpecial) {
            base = base.regex(new RegExp(`[${escapedSpecialChars}]`), t('password.special'));
        }
        const processed = z.preprocess((val) => val === null ? '' : val, base);
        return this.applyRequired(processed);
    }
    /**
     * TR: Şifreyi maskeli olarak gösterir.
     * EN: Displays password as masked.
     */
    present(value) {
        if (value == null || value === '')
            return '-';
        return '••••••••';
    }
    /**
     * TR: Şifre gücünü hesaplar.
     * EN: Calculates password strength.
     *
     * @param value - TR: Şifre değeri / EN: Password value
     * @returns TR: Şifre gücü seviyesi / EN: Password strength level
     */
    calculateStrength(value) {
        if (!value || value.length === 0)
            return 'weak';
        let score = 0;
        // Uzunluk puanı
        if (value.length >= 8)
            score++;
        if (value.length >= 12)
            score++;
        if (value.length >= 16)
            score++;
        // Karakter çeşitliliği
        if (/[a-z]/.test(value))
            score++;
        if (/[A-Z]/.test(value))
            score++;
        if (/[0-9]/.test(value))
            score++;
        if (/[^a-zA-Z0-9]/.test(value))
            score++;
        if (score <= 2)
            return 'weak';
        if (score <= 4)
            return 'fair';
        if (score <= 6)
            return 'good';
        return 'strong';
    }
    /**
     * TR: Şifre gücü yüzdesini döndürür (0-100).
     * EN: Returns password strength percentage (0-100).
     */
    getStrengthPercentage(value) {
        const strength = this.calculateStrength(value);
        const map = {
            weak: 25,
            fair: 50,
            good: 75,
            strong: 100,
        };
        return map[strength];
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGFzc3dvcmQuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9wYXNzd29yZC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQW1GekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUNHO0FBQ0gsTUFBTSxPQUFPLGFBQWMsU0FBUSxTQUFpQjtJQVFuQjtJQVBwQixJQUFJLEdBQUcsVUFBVSxDQUFDO0lBQ1Ysa0JBQWtCLEdBQUcsQ0FBQyxDQUFDO0lBQ3ZCLHFCQUFxQixHQUFHLDRCQUE0QixDQUFDO0lBRXRFLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUE4QixFQUFFO1FBRXpELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBMEI7SUFHN0QsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsSUFBSSxJQUFJLENBQUMsa0JBQWtCLENBQUM7UUFDaEUsTUFBTSxZQUFZLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLHFCQUFxQixDQUFDO1FBQzVFLE1BQU0sbUJBQW1CLEdBQUcsWUFBWSxDQUFDLE9BQU8sQ0FBQyxzQkFBc0IsRUFBRSxNQUFNLENBQUMsQ0FBQztRQUVqRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSxDQUFDLENBQUMsY0FBYyxFQUFFLEVBQUUsR0FBRyxFQUFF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Y0FBYyxDQUFDLElBQUksQ0FBQyxLQUFLLENBQUM7WUFBRSxLQUFLLEVBQUUsQ0FBQztRQUV4QyxJQUFJLEtBQUssSUFBSSxDQUFDO1lBQUUsT0FBTyxNQUFNLENBQUM7UUFDOUIsSUFBSSxLQUFLLElBQUksQ0FBQztZQUFFLE9BQU8sTUFBTSxDQUFDO1FBQzlCLElBQUksS0FBSyxJQUFJLENBQUM7WUFBRSxPQUFPLE1BQU0sQ0FBQztRQUM5QixPQUFPLFFBQVEsQ0FBQztJQUNwQixDQUFDO0lBRUQ7OztPQUdHO0lBQ0gscUJBQXFCLENBQUMsS0FBb0I7UUFDdEMsTUFBTSxRQUFRLEdBQUcsSUFBSSxDQUFDLGlCQUFpQixDQUFDLEtBQUssQ0FBQyxDQUFDO1FBQy9DLE1BQU0sR0FBRyxHQUFxQztZQUMxQyxJQUFJLEVBQUUsRUFBRTtZQUNSLElBQUksRUFBRSxFQUFFO1lBQ1IsSUFBSSxFQUFFLEVBQUU7WUFDUixNQUFNLEVBQUUsR0FBRztTQUNkLENBQUM7UUFDRixPQUFPLEdBQUcsQ0FBQyxRQUFRLENBQUMsQ0FBQztJQUN6QixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcclxuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcclxuaW1wb3J0IHsgRmllbGRDb25maWcsIHQgfSBmcm9tICcuLi9jb3JlJztcclxuXHJcbi8qKlxyXG4gKiBAZmlsZW92ZXJ2aWV3XHJcbiAqIFRSOiDFnmlmcmUgZ2lyacWfaSBpw6dpbiBrdWxsYW7EsWxhbiBQYXNzd29yZEZpZWxkIHPEsW7EsWbEsS5cclxuICogR8O8dmVubGlrIGdlcmVrc2luaW1sZXJpIChiw7x5w7xrIGhhcmYsIHJha2FtLCDDtnplbCBrYXJha3RlcikgZGFoaWwuXHJcbiAqXHJcbiAqIEVOOiBQYXNzd29yZEZpZWxkIGNsYXNzIHVzZWQgZm9yIHBhc3N3b3JkIGlucHV0LlxyXG4gKiBJbmNsdWRlcyBzZWN1cml0eSByZXF1aXJlbWVudHMgKHVwcGVyY2FzZSwgbnVtYmVyLCBzcGVjaWFsIGNoYXJhY3RlcikuXHJcbiAqXHJcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxyXG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiBUUjogUGFzc3dvcmRGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxyXG4gKiDFnmlmcmUgZ8O8dmVubGlrIHBvbGl0aWthbGFyxLFuxLEgdGFuxLFtbGFyLlxyXG4gKlxyXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBQYXNzd29yZEZpZWxkLlxyXG4gKiBEZWZpbmVzIHBhc3N3b3JkIHNlY3VyaXR5IHBvbGljaWVzLlxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBQYXNzd29yZEZpZWxkQ29uZmlnIGV4dGVuZHMgRmllbGRDb25maWcge1xyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWluaW11bSBrYXJha3RlciBzYXnEsXPEsS5cclxuICAgICAqIEVOOiBNaW5pbXVtIGNoYXJhY3RlciBjb3VudC5cclxuICAgICAqIEBkZWZhdWx0IDhcclxuICAgICAqL1xyXG4gICAgbWluTGVuZ3RoPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1ha3NpbXVtIGthcmFrdGVyIHNhecSxc8SxLlxyXG4gICAgICogRU46IE1heGltdW0gY2hhcmFjdGVyIGNvdW50LlxyXG4gICAgICovXHJcbiAgICBtYXhMZW5ndGg/OiBudW1iZXI7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRW4gYXogYmlyIGLDvHnDvGsgaGFyZiB6b3J1bmx1IG11P1xyXG4gICAgICogRU46IElzIGF0IGxlYXN0IG9uZSB1cHBlcmNhc2UgbGV0dGVyIHJlcXVpcmVkP1xyXG4gICAgICogQGRlZmF1bHQgZmFsc2VcclxuICAgICAqL1xyXG4gICAgcmVxdWlyZVVwcGVyY2FzZT86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRW4gYXogYmlyIGvDvMOnw7xrIGhhcmYgem9ydW5sdSBtdT9cclxuICAgICAqIEVOOiBJcyBhdCBsZWFzdCBvbmUgbG93ZXJjYXNlIGxldHRlciByZXF1aXJlZD9cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIHJlcXVpcmVMb3dlcmNhc2U/OiBib29sZWFuO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEVuIGF6IGJpciByYWthbSB6b3J1bmx1IG11P1xyXG4gICAgICogRU46IElzIGF0IGxlYXN0IG9uZSBudW1iZXIgcmVxdWlyZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICByZXF1aXJlTnVtYmVyPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBFbiBheiBiaXIgw7Z6ZWwga2FyYWt0ZXIgem9ydW5sdSBtdT9cclxuICAgICAqIEVOOiBJcyBhdCBsZWFzdCBvbmUgc3BlY2lhbCBjaGFyYWN0ZXIgcmVxdWlyZWQ/XHJcbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxyXG4gICAgICovXHJcbiAgICByZXF1aXJlU3BlY2lhbD86IGJvb2xlYW47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogw5Z6ZWwga2FyYWt0ZXIgc2V0aS4gVmFyc2F5xLFsYW46ICFAIyQlXiYqKClfKy09W117fXw7OiwuPD4/XHJcbiAgICAgKiBFTjogU3BlY2lhbCBjaGFyYWN0ZXIgc2V0LiBEZWZhdWx0OiAhQCMkJV4mKigpXystPVtde318OzosLjw+P1xyXG4gICAgICovXHJcbiAgICBzcGVjaWFsQ2hhcnM/OiBzdHJpbmc7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogxZ5pZnJlIGfDvGPDvCBnw7ZzdGVyZ2VzaSBha3RpZiBtaT9cclxuICAgICAqIEVOOiBJcyBwYXNzd29yZCBzdHJlbmd0aCBpbmRpY2F0b3IgYWN0aXZlP1xyXG4gICAgICogQGRlZmF1bHQgdHJ1ZVxyXG4gICAgICovXHJcbiAgICBzaG93U3RyZW5ndGg/OiBib29sZWFuO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IMWeaWZyZSBnw7xjw7wgc2V2aXllbGVyaS5cclxuICogRU46IFBhc3N3b3JkIHN0cmVuZ3RoIGxldmVscy5cclxuICovXHJcbmV4cG9ydCB0eXBlIFBhc3N3b3JkU3RyZW5ndGggPSAnd2VhaycgfCAnZmFpcicgfCAnZ29vZCcgfCAnc3Ryb25nJztcclxuXHJcbi8qKlxyXG4gKiBUUjogxZ5pZnJlIGdpcmnFn2kgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XHJcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxyXG4gKiAtIGBtaW5MZW5ndGhgOiBNaW5pbXVtIGthcmFrdGVyIHNhecSxc8SxICh2YXJzYXnEsWxhbjogOClcclxuICogLSBgbWF4TGVuZ3RoYDogTWFrc2ltdW0ga2FyYWt0ZXIgc2F5xLFzxLFcclxuICogLSBgcmVxdWlyZVVwcGVyY2FzZWA6IEVuIGF6IGJpciBiw7x5w7xrIGhhcmZcclxuICogLSBgcmVxdWlyZUxvd2VyY2FzZWA6IEVuIGF6IGJpciBrw7zDp8O8ayBoYXJmXHJcbiAqIC0gYHJlcXVpcmVOdW1iZXJgOiBFbiBheiBiaXIgcmFrYW1cclxuICogLSBgcmVxdWlyZVNwZWNpYWxgOiBFbiBheiBiaXIgw7Z6ZWwga2FyYWt0ZXJcclxuICpcclxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgcGFzc3dvcmQgaW5wdXQuXHJcbiAqXHJcbiAqIFN1cHBvcnRlZCB2YWxpZGF0aW9uIHJ1bGVzOlxyXG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXHJcbiAqIC0gYG1pbkxlbmd0aGA6IE1pbmltdW0gY2hhcmFjdGVyIGNvdW50IChkZWZhdWx0OiA4KVxyXG4gKiAtIGBtYXhMZW5ndGhgOiBNYXhpbXVtIGNoYXJhY3RlciBjb3VudFxyXG4gKiAtIGByZXF1aXJlVXBwZXJjYXNlYDogQXQgbGVhc3Qgb25lIHVwcGVyY2FzZSBsZXR0ZXJcclxuICogLSBgcmVxdWlyZUxvd2VyY2FzZWA6IEF0IGxlYXN0IG9uZSBsb3dlcmNhc2UgbGV0dGVyXHJcbiAqIC0gYHJlcXVpcmVOdW1iZXJgOiBBdCBsZWFzdCBvbmUgbnVtYmVyXHJcbiAqIC0gYHJlcXVpcmVTcGVjaWFsYDogQXQgbGVhc3Qgb25lIHNwZWNpYWwgY2hhcmFjdGVyXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gR8O8w6dsw7wgxZ9pZnJlIGdlcmVrc2luaW1sZXJpXHJcbiAqIGNvbnN0IHBhc3N3b3JkID0gbmV3IFBhc3N3b3JkRmllbGQoJ3Bhc3N3b3JkJywgJ8WeaWZyZScsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBtaW5MZW5ndGg6IDgsXHJcbiAqICAgcmVxdWlyZVVwcGVyY2FzZTogdHJ1ZSxcclxuICogICByZXF1aXJlTnVtYmVyOiB0cnVlLFxyXG4gKiAgIHJlcXVpcmVTcGVjaWFsOiB0cnVlXHJcbiAqIH0pO1xyXG4gKlxyXG4gKiAvLyBCYXNpdCDFn2lmcmVcclxuICogY29uc3Qgc2ltcGxlUGFzc3dvcmQgPSBuZXcgUGFzc3dvcmRGaWVsZCgncGluJywgJ1BJTicsIHtcclxuICogICByZXF1aXJlZDogdHJ1ZSxcclxuICogICBtaW5MZW5ndGg6IDQsXHJcbiAqICAgbWF4TGVuZ3RoOiA2XHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBQYXNzd29yZEZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPHN0cmluZz4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdwYXNzd29yZCc7XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IERFRkFVTFRfTUlOX0xFTkdUSCA9IDg7XHJcbiAgICBwcml2YXRlIHJlYWRvbmx5IERFRkFVTFRfU1BFQ0lBTF9DSEFSUyA9ICchQCMkJV4mKigpXystPVtde318OzosLjw+Pyc7XHJcblxyXG4gICAgY29uc3RydWN0b3IoXHJcbiAgICAgICAgbmFtZTogc3RyaW5nLFxyXG4gICAgICAgIGxhYmVsOiBzdHJpbmcsXHJcbiAgICAgICAgcHVibGljIG92ZXJyaWRlIHJlYWRvbmx5IGNvbmZpZzogUGFzc3dvcmRGaWVsZENvbmZpZyA9IHt9XHJcbiAgICApIHtcclxuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDFnmlmcmUgdmFsaWRhc3lvbnUgacOnaW4gWm9kIMWfZW1hc8SxbsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBwYXNzd29yZCB2YWxpZGF0aW9uLlxyXG4gICAgICovXHJcbiAgICBzY2hlbWEoKTogei5ab2RUeXBlPHN0cmluZz4ge1xyXG4gICAgICAgIGNvbnN0IG1pbkxlbiA9IHRoaXMuY29uZmlnLm1pbkxlbmd0aCA/PyB0aGlzLkRFRkFVTFRfTUlOX0xFTkdUSDtcclxuICAgICAgICBjb25zdCBzcGVjaWFsQ2hhcnMgPSB0aGlzLmNvbmZpZy5zcGVjaWFsQ2hhcnMgPz8gdGhpcy5ERUZBVUxUX1NQRUNJQUxfQ0hBUlM7XHJcbiAgICAgICAgY29uc3QgZXNjYXBlZFNwZWNpYWxDaGFycyA9IHNwZWNpYWxDaGFycy5yZXBsYWNlKC9bLS4qKz9eJHt9KCl8W1xcXVxcXFxdL2csICdcXFxcJCYnKTtcclxuXHJcbiAgICAgICAgbGV0IGJhc2UgPSB6LnN0cmluZygpLm1pbihtaW5MZW4sIHQoJ3Bhc3N3b3JkLm1pbicsIHsgbWluOiBtaW5MZW4gfSkpO1xyXG5cclxuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZWQpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UubWluKDEsIHQoJ3JlcXVpcmVkJykpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1heExlbmd0aCAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1heCh0aGlzLmNvbmZpZy5tYXhMZW5ndGgsIHQoJ3Bhc3N3b3JkLm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXhMZW5ndGggfSkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVVcHBlcmNhc2UpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVnZXgoL1tBLVpdLywgdCgncGFzc3dvcmQudXBwZXJjYXNlJykpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVMb3dlcmNhc2UpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVnZXgoL1thLXpdLywgdCgncGFzc3dvcmQubG93ZXJjYXNlJykpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVOdW1iZXIpIHtcclxuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVnZXgoL1swLTldLywgdCgncGFzc3dvcmQubnVtYmVyJykpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVTcGVjaWFsKSB7XHJcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZ2V4KFxyXG4gICAgICAgICAgICAgICAgbmV3IFJlZ0V4cChgWyR7ZXNjYXBlZFNwZWNpYWxDaGFyc31dYCksXHJcbiAgICAgICAgICAgICAgICB0KCdwYXNzd29yZC5zcGVjaWFsJylcclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGNvbnN0IHByb2Nlc3NlZCA9IHoucHJlcHJvY2VzcyhcclxuICAgICAgICAgICAgKHZhbCkgPT4gdmFsID09PSBudWxsID8gJycgOiB2YWwsXHJcbiAgICAgICAgICAgIGJhc2VcclxuICAgICAgICApO1xyXG5cclxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKHByb2Nlc3NlZCk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogxZ5pZnJleWkgbWFza2VsaSBvbGFyYWsgZ8O2c3RlcmlyLlxyXG4gICAgICogRU46IERpc3BsYXlzIHBhc3N3b3JkIGFzIG1hc2tlZC5cclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09ICcnKSByZXR1cm4gJy0nO1xyXG4gICAgICAgIHJldHVybiAn4oCi4oCi4oCi4oCi4oCi4oCi4oCi4oCiJztcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDFnmlmcmUgZ8O8Y8O8bsO8IGhlc2FwbGFyLlxyXG4gICAgICogRU46IENhbGN1bGF0ZXMgcGFzc3dvcmQgc3RyZW5ndGguXHJcbiAgICAgKlxyXG4gICAgICogQHBhcmFtIHZhbHVlIC0gVFI6IMWeaWZyZSBkZcSfZXJpIC8gRU46IFBhc3N3b3JkIHZhbHVlXHJcbiAgICAgKiBAcmV0dXJucyBUUjogxZ5pZnJlIGfDvGPDvCBzZXZpeWVzaSAvIEVOOiBQYXNzd29yZCBzdHJlbmd0aCBsZXZlbFxyXG4gICAgICovXHJcbiAgICBjYWxjdWxhdGVTdHJlbmd0aCh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IFBhc3N3b3JkU3RyZW5ndGgge1xyXG4gICAgICAgIGlmICghdmFsdWUgfHwgdmFsdWUubGVuZ3RoID09PSAwKSByZXR1cm4gJ3dlYWsnO1xyXG5cclxuICAgICAgICBsZXQgc2NvcmUgPSAwO1xyXG5cclxuICAgICAgICAvLyBVenVubHVrIHB1YW7EsVxyXG4gICAgICAgIGlmICh2YWx1ZS5sZW5ndGggPj0gOCkgc2NvcmUrKztcclxuICAgICAgICBpZiAodmFsdWUubGVuZ3RoID49IDEyKSBzY29yZSsrO1xyXG4gICAgICAgIGlmICh2YWx1ZS5sZW5ndGggPj0gMTYpIHNjb3JlKys7XHJcblxyXG4gICAgICAgIC8vIEthcmFrdGVyIMOnZcWfaXRsaWxpxJ9pXHJcbiAgICAgICAgaWYgKC9bYS16XS8udGVzdCh2YWx1ZSkpIHNjb3JlKys7XHJcbiAgICAgICAgaWYgKC9bQS1aXS8udGVzdCh2YWx1ZSkpIHNjb3JlKys7XHJcbiAgICAgICAgaWYgKC9bMC05XS8udGVzdCh2YWx1ZSkpIHNjb3JlKys7XHJcbiAgICAgICAgaWYgKC9bXmEtekEtWjAtOV0vLnRlc3QodmFsdWUpKSBzY29yZSsrO1xyXG5cclxuICAgICAgICBpZiAoc2NvcmUgPD0gMikgcmV0dXJuICd3ZWFrJztcclxuICAgICAgICBpZiAoc2NvcmUgPD0gNCkgcmV0dXJuICdmYWlyJztcclxuICAgICAgICBpZiAoc2NvcmUgPD0gNikgcmV0dXJuICdnb29kJztcclxuICAgICAgICByZXR1cm4gJ3N0cm9uZyc7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogxZ5pZnJlIGfDvGPDvCB5w7x6ZGVzaW5pIGTDtm5kw7xyw7xyICgwLTEwMCkuXHJcbiAgICAgKiBFTjogUmV0dXJucyBwYXNzd29yZCBzdHJlbmd0aCBwZXJjZW50YWdlICgwLTEwMCkuXHJcbiAgICAgKi9cclxuICAgIGdldFN0cmVuZ3RoUGVyY2VudGFnZSh2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IG51bWJlciB7XHJcbiAgICAgICAgY29uc3Qgc3RyZW5ndGggPSB0aGlzLmNhbGN1bGF0ZVN0cmVuZ3RoKHZhbHVlKTtcclxuICAgICAgICBjb25zdCBtYXA6IFJlY29yZDxQYXNzd29yZFN0cmVuZ3RoLCBudW1iZXI+ID0ge1xyXG4gICAgICAgICAgICB3ZWFrOiAyNSxcclxuICAgICAgICAgICAgZmFpcjogNTAsXHJcbiAgICAgICAgICAgIGdvb2Q6IDc1LFxyXG4gICAgICAgICAgICBzdHJvbmc6IDEwMCxcclxuICAgICAgICB9O1xyXG4gICAgICAgIHJldHVybiBtYXBbc3RyZW5ndGhdO1xyXG4gICAgfVxyXG59Il19