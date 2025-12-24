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
        return this.applyRequired(base);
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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicGFzc3dvcmQuZmllbGQuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi9zcmMvbGliL2ZpZWxkcy9wYXNzd29yZC5maWVsZC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxPQUFPLEVBQUUsQ0FBQyxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ3hCLE9BQU8sRUFBRSxTQUFTLEVBQUUsTUFBTSxjQUFjLENBQUM7QUFDekMsT0FBTyxFQUFlLENBQUMsRUFBRSxNQUFNLFNBQVMsQ0FBQztBQW1GekM7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBeUNHO0FBQ0gsTUFBTSxPQUFPLGFBQWMsU0FBUSxTQUFpQjtJQVFuQjtJQVBwQixJQUFJLEdBQUcsVUFBVSxDQUFDO0lBQ1Ysa0JBQWtCLEdBQUcsQ0FBQyxDQUFDO0lBQ3ZCLHFCQUFxQixHQUFHLDRCQUE0QixDQUFDO0lBRXRFLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUE4QixFQUFFO1FBRXpELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FBSyxFQUFFLE1BQU0sQ0FBQyxDQUFDO1FBRkYsV0FBTSxHQUFOLE1BQU0sQ0FBMEI7SUFHN0QsQ0FBQztJQUVEOzs7T0FHRztJQUNILE1BQU07UUFDRixNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsTUFBTSxDQUFDLFNBQVMsSUFBSSxJQUFJLENBQUMsa0JBQWtCLENBQUM7UUFDaEUsTUFBTSxZQUFZLEdBQUcsSUFBSSxDQUFDLE1BQU0sQ0FBQyxZQUFZLElBQUksSUFBSSxDQUFDLHFCQUFxQixDQUFDO1FBQzVFLE1BQU0sbUJBQW1CLEdBQUcsWUFBWSxDQUFDLE9BQU8sQ0FBQyxzQkFBc0IsRUFBRSxNQUFNLENBQUMsQ0FBQztRQUVqRixJQUFJLElBQUksR0FBRyxDQUFDLENBQUMsTUFBTSxFQUFFLENBQUMsR0FBRyxDQUFDLE1BQU0sRUFBRSxDQUFDLENBQUMsY0FBYyxFQUFFLEVBQUUsR0FBRyxFQUFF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RyxJQUFJLENBQUMsaUJBQWlCLENBQUMsS0FBSyxDQUFDLENBQUM7UUFDL0MsTUFBTSxHQUFHLEdBQXFDO1lBQzFDLElBQUksRUFBRSxFQUFFO1lBQ1IsSUFBSSxFQUFFLEVBQUU7WUFDUixJQUFJLEVBQUUsRUFBRTtZQUNSLE1BQU0sRUFBRSxHQUFHO1NBQ2QsQ0FBQztRQUNGLE9BQU8sR0FBRyxDQUFDLFFBQVEsQ0FBQyxDQUFDO0lBQ3pCLENBQUM7Q0FDSiIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IHogfSBmcm9tICd6b2QnO1xuaW1wb3J0IHsgQmFzZUZpZWxkIH0gZnJvbSAnLi9iYXNlLmZpZWxkJztcbmltcG9ydCB7IEZpZWxkQ29uZmlnLCB0IH0gZnJvbSAnLi4vY29yZSc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IMWeaWZyZSBnaXJpxZ9pIGnDp2luIGt1bGxhbsSxbGFuIFBhc3N3b3JkRmllbGQgc8SxbsSxZsSxLlxuICogR8O8dmVubGlrIGdlcmVrc2luaW1sZXJpIChiw7x5w7xrIGhhcmYsIHJha2FtLCDDtnplbCBrYXJha3RlcikgZGFoaWwuXG4gKlxuICogRU46IFBhc3N3b3JkRmllbGQgY2xhc3MgdXNlZCBmb3IgcGFzc3dvcmQgaW5wdXQuXG4gKiBJbmNsdWRlcyBzZWN1cml0eSByZXF1aXJlbWVudHMgKHVwcGVyY2FzZSwgbnVtYmVyLCBzcGVjaWFsIGNoYXJhY3RlcikuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IFBhc3N3b3JkRmllbGQgacOnaW4gZ2VuacWfbGV0aWxtacWfIHlhcMSxbGFuZMSxcm1hIHNlw6dlbmVrbGVyaS5cbiAqIMWeaWZyZSBnw7x2ZW5saWsgcG9saXRpa2FsYXLEsW7EsSB0YW7EsW1sYXIuXG4gKlxuICogRU46IEV4dGVuZGVkIGNvbmZpZ3VyYXRpb24gb3B0aW9ucyBmb3IgUGFzc3dvcmRGaWVsZC5cbiAqIERlZmluZXMgcGFzc3dvcmQgc2VjdXJpdHkgcG9saWNpZXMuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgUGFzc3dvcmRGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcbiAgICAvKipcbiAgICAgKiBUUjogTWluaW11bSBrYXJha3RlciBzYXnEsXPEsS5cbiAgICAgKiBFTjogTWluaW11bSBjaGFyYWN0ZXIgY291bnQuXG4gICAgICogQGRlZmF1bHQgOFxuICAgICAqL1xuICAgIG1pbkxlbmd0aD86IG51bWJlcjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBNYWtzaW11bSBrYXJha3RlciBzYXnEsXPEsS5cbiAgICAgKiBFTjogTWF4aW11bSBjaGFyYWN0ZXIgY291bnQuXG4gICAgICovXG4gICAgbWF4TGVuZ3RoPzogbnVtYmVyO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEVuIGF6IGJpciBiw7x5w7xrIGhhcmYgem9ydW5sdSBtdT9cbiAgICAgKiBFTjogSXMgYXQgbGVhc3Qgb25lIHVwcGVyY2FzZSBsZXR0ZXIgcmVxdWlyZWQ/XG4gICAgICogQGRlZmF1bHQgZmFsc2VcbiAgICAgKi9cbiAgICByZXF1aXJlVXBwZXJjYXNlPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiBFbiBheiBiaXIga8O8w6fDvGsgaGFyZiB6b3J1bmx1IG11P1xuICAgICAqIEVOOiBJcyBhdCBsZWFzdCBvbmUgbG93ZXJjYXNlIGxldHRlciByZXF1aXJlZD9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIHJlcXVpcmVMb3dlcmNhc2U/OiBib29sZWFuO1xuXG4gICAgLyoqXG4gICAgICogVFI6IEVuIGF6IGJpciByYWthbSB6b3J1bmx1IG11P1xuICAgICAqIEVOOiBJcyBhdCBsZWFzdCBvbmUgbnVtYmVyIHJlcXVpcmVkP1xuICAgICAqIEBkZWZhdWx0IGZhbHNlXG4gICAgICovXG4gICAgcmVxdWlyZU51bWJlcj86IGJvb2xlYW47XG5cbiAgICAvKipcbiAgICAgKiBUUjogRW4gYXogYmlyIMO2emVsIGthcmFrdGVyIHpvcnVubHUgbXU/XG4gICAgICogRU46IElzIGF0IGxlYXN0IG9uZSBzcGVjaWFsIGNoYXJhY3RlciByZXF1aXJlZD9cbiAgICAgKiBAZGVmYXVsdCBmYWxzZVxuICAgICAqL1xuICAgIHJlcXVpcmVTcGVjaWFsPzogYm9vbGVhbjtcblxuICAgIC8qKlxuICAgICAqIFRSOiDDlnplbCBrYXJha3RlciBzZXRpLiBWYXJzYXnEsWxhbjogIUAjJCVeJiooKV8rLT1bXXt9fDs6LC48Pj9cbiAgICAgKiBFTjogU3BlY2lhbCBjaGFyYWN0ZXIgc2V0LiBEZWZhdWx0OiAhQCMkJV4mKigpXystPVtde318OzosLjw+P1xuICAgICAqL1xuICAgIHNwZWNpYWxDaGFycz86IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiDFnmlmcmUgZ8O8Y8O8IGfDtnN0ZXJnZXNpIGFrdGlmIG1pP1xuICAgICAqIEVOOiBJcyBwYXNzd29yZCBzdHJlbmd0aCBpbmRpY2F0b3IgYWN0aXZlP1xuICAgICAqIEBkZWZhdWx0IHRydWVcbiAgICAgKi9cbiAgICBzaG93U3RyZW5ndGg/OiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRSOiDFnmlmcmUgZ8O8Y8O8IHNldml5ZWxlcmkuXG4gKiBFTjogUGFzc3dvcmQgc3RyZW5ndGggbGV2ZWxzLlxuICovXG5leHBvcnQgdHlwZSBQYXNzd29yZFN0cmVuZ3RoID0gJ3dlYWsnIHwgJ2ZhaXInIHwgJ2dvb2QnIHwgJ3N0cm9uZyc7XG5cbi8qKlxuICogVFI6IMWeaWZyZSBnaXJpxZ9pIGnDp2luIFppZ25hbCBhbGFuIGltcGxlbWVudGFzeW9udS5cbiAqXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XG4gKiAtIGByZXF1aXJlZGA6IFpvcnVubHUgYWxhbiBrb250cm9sw7xcbiAqIC0gYG1pbkxlbmd0aGA6IE1pbmltdW0ga2FyYWt0ZXIgc2F5xLFzxLEgKHZhcnNhecSxbGFuOiA4KVxuICogLSBgbWF4TGVuZ3RoYDogTWFrc2ltdW0ga2FyYWt0ZXIgc2F5xLFzxLFcbiAqIC0gYHJlcXVpcmVVcHBlcmNhc2VgOiBFbiBheiBiaXIgYsO8ecO8ayBoYXJmXG4gKiAtIGByZXF1aXJlTG93ZXJjYXNlYDogRW4gYXogYmlyIGvDvMOnw7xrIGhhcmZcbiAqIC0gYHJlcXVpcmVOdW1iZXJgOiBFbiBheiBiaXIgcmFrYW1cbiAqIC0gYHJlcXVpcmVTcGVjaWFsYDogRW4gYXogYmlyIMO2emVsIGthcmFrdGVyXG4gKlxuICogRU46IFppZ25hbCBmaWVsZCBpbXBsZW1lbnRhdGlvbiBmb3IgcGFzc3dvcmQgaW5wdXQuXG4gKlxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XG4gKiAtIGByZXF1aXJlZGA6IFJlcXVpcmVkIGZpZWxkIGNoZWNrXG4gKiAtIGBtaW5MZW5ndGhgOiBNaW5pbXVtIGNoYXJhY3RlciBjb3VudCAoZGVmYXVsdDogOClcbiAqIC0gYG1heExlbmd0aGA6IE1heGltdW0gY2hhcmFjdGVyIGNvdW50XG4gKiAtIGByZXF1aXJlVXBwZXJjYXNlYDogQXQgbGVhc3Qgb25lIHVwcGVyY2FzZSBsZXR0ZXJcbiAqIC0gYHJlcXVpcmVMb3dlcmNhc2VgOiBBdCBsZWFzdCBvbmUgbG93ZXJjYXNlIGxldHRlclxuICogLSBgcmVxdWlyZU51bWJlcmA6IEF0IGxlYXN0IG9uZSBudW1iZXJcbiAqIC0gYHJlcXVpcmVTcGVjaWFsYDogQXQgbGVhc3Qgb25lIHNwZWNpYWwgY2hhcmFjdGVyXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIEfDvMOnbMO8IMWfaWZyZSBnZXJla3NpbmltbGVyaVxuICogY29uc3QgcGFzc3dvcmQgPSBuZXcgUGFzc3dvcmRGaWVsZCgncGFzc3dvcmQnLCAnxZ5pZnJlJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgbWluTGVuZ3RoOiA4LFxuICogICByZXF1aXJlVXBwZXJjYXNlOiB0cnVlLFxuICogICByZXF1aXJlTnVtYmVyOiB0cnVlLFxuICogICByZXF1aXJlU3BlY2lhbDogdHJ1ZVxuICogfSk7XG4gKlxuICogLy8gQmFzaXQgxZ9pZnJlXG4gKiBjb25zdCBzaW1wbGVQYXNzd29yZCA9IG5ldyBQYXNzd29yZEZpZWxkKCdwaW4nLCAnUElOJywge1xuICogICByZXF1aXJlZDogdHJ1ZSxcbiAqICAgbWluTGVuZ3RoOiA0LFxuICogICBtYXhMZW5ndGg6IDZcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBQYXNzd29yZEZpZWxkIGV4dGVuZHMgQmFzZUZpZWxkPHN0cmluZz4ge1xuICAgIHJlYWRvbmx5IHR5cGUgPSAncGFzc3dvcmQnO1xuICAgIHByaXZhdGUgcmVhZG9ubHkgREVGQVVMVF9NSU5fTEVOR1RIID0gODtcbiAgICBwcml2YXRlIHJlYWRvbmx5IERFRkFVTFRfU1BFQ0lBTF9DSEFSUyA9ICchQCMkJV4mKigpXystPVtde318OzosLjw+Pyc7XG5cbiAgICBjb25zdHJ1Y3RvcihcbiAgICAgICAgbmFtZTogc3RyaW5nLFxuICAgICAgICBsYWJlbDogc3RyaW5nLFxuICAgICAgICBwdWJsaWMgb3ZlcnJpZGUgcmVhZG9ubHkgY29uZmlnOiBQYXNzd29yZEZpZWxkQ29uZmlnID0ge31cbiAgICApIHtcbiAgICAgICAgc3VwZXIobmFtZSwgbGFiZWwsIGNvbmZpZyk7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IMWeaWZyZSB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cbiAgICAgKiBFTjogQ3JlYXRlcyBab2Qgc2NoZW1hIGZvciBwYXNzd29yZCB2YWxpZGF0aW9uLlxuICAgICAqL1xuICAgIHNjaGVtYSgpOiB6LlpvZFR5cGU8c3RyaW5nPiB7XG4gICAgICAgIGNvbnN0IG1pbkxlbiA9IHRoaXMuY29uZmlnLm1pbkxlbmd0aCA/PyB0aGlzLkRFRkFVTFRfTUlOX0xFTkdUSDtcbiAgICAgICAgY29uc3Qgc3BlY2lhbENoYXJzID0gdGhpcy5jb25maWcuc3BlY2lhbENoYXJzID8/IHRoaXMuREVGQVVMVF9TUEVDSUFMX0NIQVJTO1xuICAgICAgICBjb25zdCBlc2NhcGVkU3BlY2lhbENoYXJzID0gc3BlY2lhbENoYXJzLnJlcGxhY2UoL1stLiorP14ke30oKXxbXFxdXFxcXF0vZywgJ1xcXFwkJicpO1xuXG4gICAgICAgIGxldCBiYXNlID0gei5zdHJpbmcoKS5taW4obWluTGVuLCB0KCdwYXNzd29yZC5taW4nLCB7IG1pbjogbWluTGVuIH0pKTtcblxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4TGVuZ3RoICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLm1heCh0aGlzLmNvbmZpZy5tYXhMZW5ndGgsIHQoJ3Bhc3N3b3JkLm1heCcsIHsgbWF4OiB0aGlzLmNvbmZpZy5tYXhMZW5ndGggfSkpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVVcHBlcmNhc2UpIHtcbiAgICAgICAgICAgIGJhc2UgPSBiYXNlLnJlZ2V4KC9bQS1aXS8sIHQoJ3Bhc3N3b3JkLnVwcGVyY2FzZScpKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5yZXF1aXJlTG93ZXJjYXNlKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5yZWdleCgvW2Etel0vLCB0KCdwYXNzd29yZC5sb3dlcmNhc2UnKSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAodGhpcy5jb25maWcucmVxdWlyZU51bWJlcikge1xuICAgICAgICAgICAgYmFzZSA9IGJhc2UucmVnZXgoL1swLTldLywgdCgncGFzc3dvcmQubnVtYmVyJykpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLnJlcXVpcmVTcGVjaWFsKSB7XG4gICAgICAgICAgICBiYXNlID0gYmFzZS5yZWdleChcbiAgICAgICAgICAgICAgICBuZXcgUmVnRXhwKGBbJHtlc2NhcGVkU3BlY2lhbENoYXJzfV1gKSxcbiAgICAgICAgICAgICAgICB0KCdwYXNzd29yZC5zcGVjaWFsJylcbiAgICAgICAgICAgICk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gdGhpcy5hcHBseVJlcXVpcmVkKGJhc2UpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiDFnmlmcmV5aSBtYXNrZWxpIG9sYXJhayBnw7ZzdGVyaXIuXG4gICAgICogRU46IERpc3BsYXlzIHBhc3N3b3JkIGFzIG1hc2tlZC5cbiAgICAgKi9cbiAgICBvdmVycmlkZSBwcmVzZW50KHZhbHVlOiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHtcbiAgICAgICAgaWYgKHZhbHVlID09IG51bGwgfHwgdmFsdWUgPT09ICcnKSByZXR1cm4gJy0nO1xuICAgICAgICByZXR1cm4gJ+KAouKAouKAouKAouKAouKAouKAouKAoic7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IMWeaWZyZSBnw7xjw7xuw7wgaGVzYXBsYXIuXG4gICAgICogRU46IENhbGN1bGF0ZXMgcGFzc3dvcmQgc3RyZW5ndGguXG4gICAgICpcbiAgICAgKiBAcGFyYW0gdmFsdWUgLSBUUjogxZ5pZnJlIGRlxJ9lcmkgLyBFTjogUGFzc3dvcmQgdmFsdWVcbiAgICAgKiBAcmV0dXJucyBUUjogxZ5pZnJlIGfDvGPDvCBzZXZpeWVzaSAvIEVOOiBQYXNzd29yZCBzdHJlbmd0aCBsZXZlbFxuICAgICAqL1xuICAgIGNhbGN1bGF0ZVN0cmVuZ3RoKHZhbHVlOiBzdHJpbmcgfCBudWxsKTogUGFzc3dvcmRTdHJlbmd0aCB7XG4gICAgICAgIGlmICghdmFsdWUgfHwgdmFsdWUubGVuZ3RoID09PSAwKSByZXR1cm4gJ3dlYWsnO1xuXG4gICAgICAgIGxldCBzY29yZSA9IDA7XG5cbiAgICAgICAgLy8gVXp1bmx1ayBwdWFuxLFcbiAgICAgICAgaWYgKHZhbHVlLmxlbmd0aCA+PSA4KSBzY29yZSsrO1xuICAgICAgICBpZiAodmFsdWUubGVuZ3RoID49IDEyKSBzY29yZSsrO1xuICAgICAgICBpZiAodmFsdWUubGVuZ3RoID49IDE2KSBzY29yZSsrO1xuXG4gICAgICAgIC8vIEthcmFrdGVyIMOnZcWfaXRsaWxpxJ9pXG4gICAgICAgIGlmICgvW2Etel0vLnRlc3QodmFsdWUpKSBzY29yZSsrO1xuICAgICAgICBpZiAoL1tBLVpdLy50ZXN0KHZhbHVlKSkgc2NvcmUrKztcbiAgICAgICAgaWYgKC9bMC05XS8udGVzdCh2YWx1ZSkpIHNjb3JlKys7XG4gICAgICAgIGlmICgvW15hLXpBLVowLTldLy50ZXN0KHZhbHVlKSkgc2NvcmUrKztcblxuICAgICAgICBpZiAoc2NvcmUgPD0gMikgcmV0dXJuICd3ZWFrJztcbiAgICAgICAgaWYgKHNjb3JlIDw9IDQpIHJldHVybiAnZmFpcic7XG4gICAgICAgIGlmIChzY29yZSA8PSA2KSByZXR1cm4gJ2dvb2QnO1xuICAgICAgICByZXR1cm4gJ3N0cm9uZyc7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IMWeaWZyZSBnw7xjw7wgecO8emRlc2luaSBkw7ZuZMO8csO8ciAoMC0xMDApLlxuICAgICAqIEVOOiBSZXR1cm5zIHBhc3N3b3JkIHN0cmVuZ3RoIHBlcmNlbnRhZ2UgKDAtMTAwKS5cbiAgICAgKi9cbiAgICBnZXRTdHJlbmd0aFBlcmNlbnRhZ2UodmFsdWU6IHN0cmluZyB8IG51bGwpOiBudW1iZXIge1xuICAgICAgICBjb25zdCBzdHJlbmd0aCA9IHRoaXMuY2FsY3VsYXRlU3RyZW5ndGgodmFsdWUpO1xuICAgICAgICBjb25zdCBtYXA6IFJlY29yZDxQYXNzd29yZFN0cmVuZ3RoLCBudW1iZXI+ID0ge1xuICAgICAgICAgICAgd2VhazogMjUsXG4gICAgICAgICAgICBmYWlyOiA1MCxcbiAgICAgICAgICAgIGdvb2Q6IDc1LFxuICAgICAgICAgICAgc3Ryb25nOiAxMDAsXG4gICAgICAgIH07XG4gICAgICAgIHJldHVybiBtYXBbc3RyZW5ndGhdO1xuICAgIH1cbn0iXX0=