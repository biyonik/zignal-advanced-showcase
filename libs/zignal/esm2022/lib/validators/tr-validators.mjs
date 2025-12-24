import { z } from 'zod';
/**
 * @fileoverview
 * TR: Türkiye'ye özgü validasyon fonksiyonları ve Zod şemaları.
 * TCKN, VKN, IBAN, telefon numarası gibi Türkiye'ye özgü formatları doğrular.
 *
 * EN: Turkey-specific validation functions and Zod schemas.
 * Validates Turkey-specific formats like TCKN, VKN, IBAN, phone number.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
// =============================================================================
// TR: TCKN (T.C. Kimlik Numarası) Validasyonu
// EN: TCKN (Turkish ID Number) Validation
// =============================================================================
/**
 * TR: TCKN (T.C. Kimlik Numarası) algoritmasına göre doğrulama yapar.
 *
 * TCKN Kuralları:
 * - 11 haneli olmalıdır
 * - İlk hane 0 olamaz
 * - 10. hane = ((1,3,5,7,9. haneler toplamı * 7) - (2,4,6,8. haneler toplamı)) mod 10
 * - 11. hane = (1-10. haneler toplamı) mod 10
 *
 * EN: Validates according to TCKN (Turkish ID Number) algorithm.
 *
 * TCKN Rules:
 * - Must be 11 digits
 * - First digit cannot be 0
 * - 10th digit = ((sum of 1,3,5,7,9 digits * 7) - (sum of 2,4,6,8 digits)) mod 10
 * - 11th digit = (sum of 1-10 digits) mod 10
 *
 * @param tckn - TR: Doğrulanacak TCKN
 *               EN: TCKN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTCKN('10000000146'); // true
 * isValidTCKN('12345678901'); // false
 * isValidTCKN('00000000000'); // false (ilk hane 0 olamaz)
 * ```
 */
export function isValidTCKN(tckn) {
    // TR: Sadece rakamlardan oluşmalı ve 11 hane olmalı
    // EN: Must contain only digits and be 11 digits
    if (!/^\d{11}$/.test(tckn)) {
        return false;
    }
    // TR: İlk hane 0 olamaz
    // EN: First digit cannot be 0
    if (tckn[0] === '0') {
        return false;
    }
    const digits = tckn.split('').map(Number);
    // TR: 10. hane kontrolü
    // EN: 10th digit check
    const oddSum = digits[0] + digits[2] + digits[4] + digits[6] + digits[8];
    const evenSum = digits[1] + digits[3] + digits[5] + digits[7];
    const digit10 = ((oddSum * 7) - evenSum) % 10;
    if (digit10 < 0) {
        // TR: Negatif mod sonucu için düzeltme
        // EN: Correction for negative mod result
        const correctedDigit10 = (digit10 + 10) % 10;
        if (correctedDigit10 !== digits[9]) {
            return false;
        }
    }
    else if (digit10 !== digits[9]) {
        return false;
    }
    // TR: 11. hane kontrolü
    // EN: 11th digit check
    const sumFirst10 = digits.slice(0, 10).reduce((a, b) => a + b, 0);
    const digit11 = sumFirst10 % 10;
    if (digit11 !== digits[10]) {
        return false;
    }
    return true;
}
/**
 * TR: TCKN için Zod şeması.
 *
 * EN: Zod schema for TCKN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   tckn: tcknSchema
 * });
 *
 * schema.parse({ tckn: '10000000146' }); // OK
 * schema.parse({ tckn: '12345678901' }); // Error
 * ```
 */
export const tcknSchema = z
    .string()
    .length(11, 'TCKN 11 haneli olmalıdır')
    .regex(/^\d+$/, 'TCKN sadece rakam içermelidir')
    .refine(isValidTCKN, 'Geçersiz TCKN');
// =============================================================================
// TR: VKN (Vergi Kimlik Numarası) Validasyonu
// EN: VKN (Tax ID Number) Validation
// =============================================================================
/**
 * TR: VKN (Vergi Kimlik Numarası) algoritmasına göre doğrulama yapar.
 *
 * VKN Kuralları:
 * - 10 haneli olmalıdır
 * - Son hane kontrol rakamıdır
 * - Her hane için: (hane + (10-pozisyon)) mod 10
 * - Sonuçlar toplanır ve mod 10 alınarak kontrol rakamı bulunur
 *
 * EN: Validates according to VKN (Tax ID Number) algorithm.
 *
 * VKN Rules:
 * - Must be 10 digits
 * - Last digit is check digit
 * - For each digit: (digit + (10-position)) mod 10
 * - Results are summed and mod 10 gives check digit
 *
 * @param vkn - TR: Doğrulanacak VKN
 *              EN: VKN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidVKN('1234567890'); // Depends on algorithm
 * isValidVKN('123456789');  // false (10 hane değil)
 * ```
 */
export function isValidVKN(vkn) {
    // TR: Sadece rakamlardan oluşmalı ve 10 hane olmalı
    // EN: Must contain only digits and be 10 digits
    if (!/^\d{10}$/.test(vkn)) {
        return false;
    }
    const digits = vkn.split('').map(Number);
    let sum = 0;
    // TR: İlk 9 hane için hesaplama
    // EN: Calculation for first 9 digits
    for (let i = 0; i < 9; i++) {
        let tmp = (digits[i] + (10 - (i + 1))) % 10;
        if (tmp === 9) {
            tmp = 9;
        }
        else {
            tmp = (tmp * Math.pow(2, 10 - (i + 1))) % 9;
        }
        sum += tmp;
    }
    // TR: Kontrol rakamı hesaplama
    // EN: Check digit calculation
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === digits[9];
}
/**
 * TR: VKN için Zod şeması.
 *
 * EN: Zod schema for VKN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   vkn: vknSchema
 * });
 * ```
 */
export const vknSchema = z
    .string()
    .length(10, 'VKN 10 haneli olmalıdır')
    .regex(/^\d+$/, 'VKN sadece rakam içermelidir')
    .refine(isValidVKN, 'Geçersiz VKN');
// =============================================================================
// TR: IBAN Validasyonu
// EN: IBAN Validation
// =============================================================================
/**
 * TR: Türk IBAN formatını doğrular.
 *
 * Türk IBAN Formatı:
 * - TR + 2 kontrol hanesi + 5 hane banka kodu + 1 hane şube kodu rezerv + 16 hane hesap no
 * - Toplam 26 karakter
 * - Mod 97 algoritması ile doğrulanır
 *
 * EN: Validates Turkish IBAN format.
 *
 * Turkish IBAN Format:
 * - TR + 2 check digits + 5 digit bank code + 1 digit branch reserve + 16 digit account
 * - Total 26 characters
 * - Validated with Mod 97 algorithm
 *
 * @param iban - TR: Doğrulanacak IBAN
 *               EN: IBAN to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishIBAN('TR330006100519786457841326'); // true or false based on checksum
 * isValidTurkishIBAN('DE89370400440532013000');     // false (Türk IBAN değil)
 * ```
 */
export function isValidTurkishIBAN(iban) {
    // TR: Boşlukları temizle ve büyük harfe çevir
    // EN: Remove spaces and convert to uppercase
    const cleanIban = iban.replace(/\s/g, '').toUpperCase();
    // TR: Türk IBAN formatı kontrolü
    // EN: Turkish IBAN format check
    if (!/^TR\d{24}$/.test(cleanIban)) {
        return false;
    }
    // TR: IBAN'ı yeniden düzenle (ilk 4 karakteri sona al)
    // EN: Rearrange IBAN (move first 4 characters to end)
    const rearranged = cleanIban.slice(4) + cleanIban.slice(0, 4);
    // TR: Harfleri sayılara dönüştür (A=10, B=11, ..., Z=35)
    // EN: Convert letters to numbers (A=10, B=11, ..., Z=35)
    let numericIban = '';
    for (const char of rearranged) {
        if (/[A-Z]/.test(char)) {
            numericIban += (char.charCodeAt(0) - 55).toString();
        }
        else {
            numericIban += char;
        }
    }
    // TR: Mod 97 kontrolü
    // EN: Mod 97 check
    // TR: Büyük sayılar için parçalı hesaplama
    // EN: Chunked calculation for large numbers
    let remainder = 0;
    for (let i = 0; i < numericIban.length; i += 7) {
        const chunk = remainder.toString() + numericIban.slice(i, i + 7);
        remainder = parseInt(chunk, 10) % 97;
    }
    return remainder === 1;
}
/**
 * TR: Türk IBAN için Zod şeması.
 *
 * EN: Zod schema for Turkish IBAN.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   iban: turkishIbanSchema
 * });
 * ```
 */
export const turkishIbanSchema = z
    .string()
    .transform((val) => val.replace(/\s/g, '').toUpperCase())
    .refine((val) => /^TR\d{24}$/.test(val), 'Geçersiz Türk IBAN formatı')
    .refine(isValidTurkishIBAN, 'Geçersiz IBAN');
// =============================================================================
// TR: Telefon Numarası Validasyonu
// EN: Phone Number Validation
// =============================================================================
/**
 * TR: Türk telefon numarası formatını doğrular.
 *
 * Desteklenen formatlar:
 * - 5XXXXXXXXX (10 hane, başında 5)
 * - 05XXXXXXXXX (11 hane, başında 05)
 * - +905XXXXXXXXX (13 karakter, başında +90)
 * - 905XXXXXXXXX (12 hane, başında 90)
 *
 * EN: Validates Turkish phone number format.
 *
 * Supported formats:
 * - 5XXXXXXXXX (10 digits, starting with 5)
 * - 05XXXXXXXXX (11 digits, starting with 05)
 * - +905XXXXXXXXX (13 characters, starting with +90)
 * - 905XXXXXXXXX (12 digits, starting with 90)
 *
 * @param phone - TR: Doğrulanacak telefon numarası
 *                EN: Phone number to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPhone('5321234567');    // true
 * isValidTurkishPhone('05321234567');   // true
 * isValidTurkishPhone('+905321234567'); // true
 * isValidTurkishPhone('1234567890');    // false
 * ```
 */
export function isValidTurkishPhone(phone) {
    // TR: Boşluk, tire ve parantezleri temizle
    // EN: Remove spaces, dashes and parentheses
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    // TR: Farklı formatları kontrol et
    // EN: Check different formats
    const patterns = [
        /^5\d{9}$/, // 5XXXXXXXXX
        /^05\d{9}$/, // 05XXXXXXXXX
        /^\+905\d{9}$/, // +905XXXXXXXXX
        /^905\d{9}$/, // 905XXXXXXXXX
    ];
    return patterns.some((pattern) => pattern.test(cleanPhone));
}
/**
 * TR: Türk telefon numarasını normalize eder.
 * Tüm formatları 5XXXXXXXXX formatına dönüştürür.
 *
 * EN: Normalizes Turkish phone number.
 * Converts all formats to 5XXXXXXXXX format.
 *
 * @param phone - TR: Normalize edilecek telefon numarası
 *                EN: Phone number to normalize
 * @returns TR: Normalize edilmiş numara veya null
 *          EN: Normalized number or null
 *
 * @example
 * ```typescript
 * normalizeTurkishPhone('+905321234567'); // '5321234567'
 * normalizeTurkishPhone('05321234567');   // '5321234567'
 * normalizeTurkishPhone('invalid');       // null
 * ```
 */
export function normalizeTurkishPhone(phone) {
    if (!isValidTurkishPhone(phone)) {
        return null;
    }
    const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
    if (cleanPhone.startsWith('+90')) {
        return cleanPhone.slice(3);
    }
    if (cleanPhone.startsWith('90')) {
        return cleanPhone.slice(2);
    }
    if (cleanPhone.startsWith('0')) {
        return cleanPhone.slice(1);
    }
    return cleanPhone;
}
/**
 * TR: Türk telefon numarası için Zod şeması.
 *
 * EN: Zod schema for Turkish phone number.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   phone: turkishPhoneSchema
 * });
 * ```
 */
export const turkishPhoneSchema = z
    .string()
    .refine(isValidTurkishPhone, 'Geçersiz telefon numarası');
/**
 * TR: Normalize edilmiş Türk telefon numarası için Zod şeması.
 * Girilen numarayı 5XXXXXXXXX formatına dönüştürür.
 *
 * EN: Zod schema for normalized Turkish phone number.
 * Transforms input to 5XXXXXXXXX format.
 */
export const normalizedTurkishPhoneSchema = z
    .string()
    .refine(isValidTurkishPhone, 'Geçersiz telefon numarası')
    .transform((val) => normalizeTurkishPhone(val));
// =============================================================================
// TR: Plaka (Araç Tescil) Validasyonu
// EN: License Plate (Vehicle Registration) Validation
// =============================================================================
/**
 * TR: Türk araç plakası formatını doğrular.
 *
 * Plaka formatı:
 * - İl kodu (01-81) + harf grubu (1-3 harf) + sayı grubu (2-4 rakam)
 * - Örnek: 34ABC1234, 06A1234, 35AB123
 *
 * EN: Validates Turkish vehicle license plate format.
 *
 * Plate format:
 * - Province code (01-81) + letter group (1-3 letters) + number group (2-4 digits)
 * - Example: 34ABC1234, 06A1234, 35AB123
 *
 * @param plate - TR: Doğrulanacak plaka
 *                EN: Plate to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPlate('34ABC1234'); // true
 * isValidTurkishPlate('06A1234');   // true
 * isValidTurkishPlate('99AB123');   // false (geçersiz il kodu)
 * ```
 */
export function isValidTurkishPlate(plate) {
    // TR: Boşlukları temizle ve büyük harfe çevir
    // EN: Remove spaces and convert to uppercase
    const cleanPlate = plate.replace(/\s/g, '').toUpperCase();
    // TR: Plaka formatı regex'i
    // EN: Plate format regex
    const plateRegex = /^(0[1-9]|[1-7][0-9]|8[01])([A-Z]{1,3})(\d{2,4})$/;
    if (!plateRegex.test(cleanPlate)) {
        return false;
    }
    const match = cleanPlate.match(plateRegex);
    if (!match) {
        return false;
    }
    const letters = match[2];
    const numbers = match[3];
    // TR: Harf ve sayı kombinasyonu kuralları
    // EN: Letter and number combination rules
    // 1 harf → 4 rakam, 2 harf → 2-4 rakam, 3 harf → 2-3 rakam
    if (letters.length === 1 && numbers.length !== 4) {
        return false;
    }
    if (letters.length === 3 && numbers.length > 3) {
        return false;
    }
    return true;
}
/**
 * TR: Türk plakası için Zod şeması.
 *
 * EN: Zod schema for Turkish license plate.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   plate: turkishPlateSchema
 * });
 * ```
 */
export const turkishPlateSchema = z
    .string()
    .transform((val) => val.replace(/\s/g, '').toUpperCase())
    .refine(isValidTurkishPlate, 'Geçersiz plaka formatı');
// =============================================================================
// TR: Posta Kodu Validasyonu
// EN: Postal Code Validation
// =============================================================================
/**
 * TR: Türk posta kodu formatını doğrular.
 *
 * Posta kodu formatı:
 * - 5 haneli sayı
 * - İlk 2 hane il kodunu temsil eder (01-81)
 *
 * EN: Validates Turkish postal code format.
 *
 * Postal code format:
 * - 5 digit number
 * - First 2 digits represent province code (01-81)
 *
 * @param postalCode - TR: Doğrulanacak posta kodu
 *                     EN: Postal code to validate
 * @returns TR: Geçerli ise true, değilse false
 *          EN: True if valid, false otherwise
 *
 * @example
 * ```typescript
 * isValidTurkishPostalCode('34000'); // true (İstanbul)
 * isValidTurkishPostalCode('06100'); // true (Ankara)
 * isValidTurkishPostalCode('99000'); // false (geçersiz il kodu)
 * ```
 */
export function isValidTurkishPostalCode(postalCode) {
    // TR: 5 haneli sayı kontrolü
    // EN: 5 digit number check
    if (!/^\d{5}$/.test(postalCode)) {
        return false;
    }
    // TR: İl kodu kontrolü (01-81)
    // EN: Province code check (01-81)
    const provinceCode = parseInt(postalCode.slice(0, 2), 10);
    return provinceCode >= 1 && provinceCode <= 81;
}
/**
 * TR: Türk posta kodu için Zod şeması.
 *
 * EN: Zod schema for Turkish postal code.
 *
 * @example
 * ```typescript
 * const schema = z.object({
 *   postalCode: turkishPostalCodeSchema
 * });
 * ```
 */
export const turkishPostalCodeSchema = z
    .string()
    .length(5, 'Posta kodu 5 haneli olmalıdır')
    .regex(/^\d+$/, 'Posta kodu sadece rakam içermelidir')
    .refine(isValidTurkishPostalCode, 'Geçersiz posta kodu');
// =============================================================================
// TR: Tüm TR validatorları export
// EN: Export all TR validators
// =============================================================================
/**
 * TR: Tüm Türkiye'ye özgü validatorların toplu exportu.
 *
 * EN: Bulk export of all Turkey-specific validators.
 */
export const TRValidators = {
    // TCKN
    isValidTCKN,
    tcknSchema,
    // VKN
    isValidVKN,
    vknSchema,
    // IBAN
    isValidTurkishIBAN,
    turkishIbanSchema,
    // Phone
    isValidTurkishPhone,
    normalizeTurkishPhone,
    turkishPhoneSchema,
    normalizedTurkishPhoneSchema,
    // Plate
    isValidTurkishPlate,
    turkishPlateSchema,
    // Postal Code
    isValidTurkishPostalCode,
    turkishPostalCodeSchema,
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidHItdmFsaWRhdG9ycy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvdmFsaWRhdG9ycy90ci12YWxpZGF0b3JzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxDQUFDLEVBQUUsTUFBTSxLQUFLLENBQUM7QUFFeEI7Ozs7Ozs7Ozs7R0FVRztBQUVILGdGQUFnRjtBQUNoRiw4Q0FBOEM7QUFDOUMsMENBQTBDO0FBQzFDLGdGQUFnRjtBQUVoRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztHQTRCRztBQUNILE1BQU0sVUFBVSxXQUFXLENBQUMsSUFBWTtJQUN0QyxvREFBb0Q7SUFDcEQsZ0RBQWdEO0lBQ2hELElBQUksQ0FBQyxVQUFVLENBQUMsSUFBSSxDQUFDLElBQUksQ0FBQyxFQUFFLENBQUM7UUFDM0IsT0FBTyxLQUFLLENBQUM7SUFDZixDQUFDO0lBRUQsd0JBQXdCO0lBQ3hCLDhCQUE4QjtJQUM5QixJQUFJLElBQUksQ0FBQyxDQUFDLENBQUMsS0FBSyxHQUFHLEVBQUUsQ0FBQztRQUNwQixPQUFPLEtBQUssQ0FBQztJQUNmLENBQUM7SUFFRCxNQUFNLE1BQU0sR0FBRyxJQUFJLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLENBQUMsQ0FBQztJQUUxQyx3QkFBd0I7SUFDeEIsdUJBQXVCO0lBQ3ZCLE1BQU0sTUFBTSxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQyxDQUFDLENBQUM7SUFDekUsTUFBTSxPQUFPLEdBQUcsTUFBTSxDQUFDLENBQUMsQ0FBQyxHQUFHLE1BQU0sQ0FBQyxDQUFDLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQyxDQUFDLEdBQUcsTUFBTSxDQUFDLENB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QUFJLFlBQVksSUFBSSxFQUFFLENBQUM7QUFDakQsQ0FBQztBQUVEOzs7Ozs7Ozs7OztHQVdHO0FBQ0gsTUFBTSxDQUFDLE1BQU0sdUJBQXVCLEdBQUcsQ0FBQztLQUNyQyxNQUFNLEVBQUU7S0FDUixNQUFNLENBQUMsQ0FBQyxFQUFFLCtCQUErQixDQUFDO0tBQzFDLEtBQUssQ0FBQyxPQUFPLEVBQUUscUNBQXFDLENBQUM7S0FDckQsTUFBTSxDQUFDLHdCQUF3QixFQUFFLHFCQUFxQixDQUFDLENBQUM7QUFFM0QsZ0ZBQWdGO0FBQ2hGLGtDQUFrQztBQUNsQywrQkFBK0I7QUFDL0IsZ0ZBQWdGO0FBRWhGOzs7O0dBSUc7QUFDSCxNQUFNLENBQUMsTUFBTSxZQUFZLEdBQUc7SUFDMUIsT0FBTztJQUNQLFdBQVc7SUFDWCxVQUFVO0lBRVYsTUFBTTtJQUNOLFVBQVU7SUFDVixTQUFTO0lBRVQsT0FBTztJQUNQLGtCQUFrQjtJQUNsQixpQkFBaUI7SUFFakIsUUFBUTtJQUNSLG1CQUFtQjtJQUNuQixxQkFBcUI7SUFDckIsa0JBQWtCO0lBQ2xCLDRCQUE0QjtJQUU1QixRQUFRO0lBQ1IsbUJBQW1CO0lBQ25CLGtCQUFrQjtJQUVsQixjQUFjO0lBQ2Qsd0JBQXdCO0lBQ3hCLHVCQUF1QjtDQUN4QixDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5cbi8qKlxuICogQGZpbGVvdmVydmlld1xuICogVFI6IFTDvHJraXllJ3llIMO2emfDvCB2YWxpZGFzeW9uIGZvbmtzaXlvbmxhcsSxIHZlIFpvZCDFn2VtYWxhcsSxLlxuICogVENLTiwgVktOLCBJQkFOLCB0ZWxlZm9uIG51bWFyYXPEsSBnaWJpIFTDvHJraXllJ3llIMO2emfDvCBmb3JtYXRsYXLEsSBkb8SfcnVsYXIuXG4gKlxuICogRU46IFR1cmtleS1zcGVjaWZpYyB2YWxpZGF0aW9uIGZ1bmN0aW9ucyBhbmQgWm9kIHNjaGVtYXMuXG4gKiBWYWxpZGF0ZXMgVHVya2V5LXNwZWNpZmljIGZvcm1hdHMgbGlrZSBUQ0tOLCBWS04sIElCQU4sIHBob25lIG51bWJlci5cbiAqXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXG4gKi9cblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBUQ0tOIChULkMuIEtpbWxpayBOdW1hcmFzxLEpIFZhbGlkYXN5b251XG4vLyBFTjogVENLTiAoVHVya2lzaCBJRCBOdW1iZXIpIFZhbGlkYXRpb25cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFRDS04gKFQuQy4gS2ltbGlrIE51bWFyYXPEsSkgYWxnb3JpdG1hc8SxbmEgZ8O2cmUgZG/En3J1bGFtYSB5YXBhci5cbiAqXG4gKiBUQ0tOIEt1cmFsbGFyxLE6XG4gKiAtIDExIGhhbmVsaSBvbG1hbMSxZMSxclxuICogLSDEsGxrIGhhbmUgMCBvbGFtYXpcbiAqIC0gMTAuIGhhbmUgPSAoKDEsMyw1LDcsOS4gaGFuZWxlciB0b3BsYW3EsSAqIDcpIC0gKDIsNCw2LDguIGhhbmVsZXIgdG9wbGFtxLEpKSBtb2QgMTBcbiAqIC0gMTEuIGhhbmUgPSAoMS0xMC4gaGFuZWxlciB0b3BsYW3EsSkgbW9kIDEwXG4gKlxuICogRU46IFZhbGlkYXRlcyBhY2NvcmRpbmcgdG8gVENLTiAoVHVya2lzaCBJRCBOdW1iZXIpIGFsZ29yaXRobS5cbiAqXG4gKiBUQ0tOIFJ1bGVzOlxuICogLSBNdXN0IGJlIDExIGRpZ2l0c1xuICogLSBGaXJzdCBkaWdpdCBjYW5ub3QgYmUgMFxuICogLSAxMHRoIGRpZ2l0ID0gKChzdW0gb2YgMSwzLDUsNyw5IGRpZ2l0cyAqIDcpIC0gKHN1bSBvZiAyLDQsNiw4IGRpZ2l0cykpIG1vZCAxMFxuICogLSAxMXRoIGRpZ2l0ID0gKHN1bSBvZiAxLTEwIGRpZ2l0cykgbW9kIDEwXG4gKlxuICogQHBhcmFtIHRja24gLSBUUjogRG/En3J1bGFuYWNhayBUQ0tOXG4gKiAgICAgICAgICAgICAgIEVOOiBUQ0tOIHRvIHZhbGlkYXRlXG4gKiBAcmV0dXJucyBUUjogR2XDp2VybGkgaXNlIHRydWUsIGRlxJ9pbHNlIGZhbHNlXG4gKiAgICAgICAgICBFTjogVHJ1ZSBpZiB2YWxpZCwgZmFsc2Ugb3RoZXJ3aXNlXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGlzVmFsaWRUQ0tOKCcxMDAwMDAwMDE0NicpOyAvLyB0cnVlXG4gKiBpc1ZhbGlkVENLTignMTIzNDU2Nzg5MDEnKTsgLy8gZmFsc2VcbiAqIGlzVmFsaWRUQ0tOKCcwMDAwMDAwMDAwMCcpOyAvLyBmYWxzZSAoaWxrIGhhbmUgMCBvbGFtYXopXG4gKiBgYGBcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzVmFsaWRUQ0tOKHRja246IHN0cmluZyk6IGJvb2xlYW4ge1xuICAvLyBUUjogU2FkZWNlIHJha2FtbGFyZGFuIG9sdcWfbWFsxLEgdmUgMTEgaGFuZSBvbG1hbMSxXG4gIC8vIEVOOiBNdXN0IGNvbnRhaW4gb25seSBkaWdpdHMgYW5kIGJlIDExIGRpZ2l0c1xuICBpZiAoIS9eXFxkezExfSQvLnRlc3QodGNrbikpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvLyBUUjogxLBsayBoYW5lIDAgb2xhbWF6XG4gIC8vIEVOOiBGaXJzdCBkaWdpdCBjYW5ub3QgYmUgMFxuICBpZiAodGNrblswXSA9PT0gJzAnKSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgY29uc3QgZGlnaXRzID0gdGNrbi5zcGxpdCgnJykubWFwKE51bWJlcik7XG5cbiAgLy8gVFI6IDEwLiBoYW5lIGtvbnRyb2zDvFxuICAvLyBFTjogMTB0aCBkaWdpdCBjaGVja1xuICBjb25zdCBvZGRTdW0gPSBkaWdpdHNbMF0gKyBkaWdpdHNbMl0gKyBkaWdpdHNbNF0gKyBkaWdpdHNbNl0gKyBkaWdpdHNbOF07XG4gIGNvbnN0IGV2ZW5TdW0gPSBkaWdpdHNbMV0gKyBkaWdpdHNbM10gKyBkaWdpdHNbNV0gKyBkaWdpdHNbN107XG4gIGNvbnN0IGRpZ2l0MTAgPSAoKG9kZFN1bSAqIDcpIC0gZXZlblN1bSkgJSAxMDtcblxuICBpZiAoZGlnaXQxMCA8IDApIHtcbiAgICAvLyBUUjogTmVnYXRpZiBtb2Qgc29udWN1IGnDp2luIGTDvHplbHRtZVxuICAgIC8vIEVOOiBDb3JyZWN0aW9uIGZvciBuZWdhdGl2ZSBtb2QgcmVzdWx0XG4gICAgY29uc3QgY29ycmVjdGVkRGlnaXQxMCA9IChkaWdpdDEwICsgMTApICUgMTA7XG4gICAgaWYgKGNvcnJlY3RlZERpZ2l0MTAgIT09IGRpZ2l0c1s5XSkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfSBlbHNlIGlmIChkaWdpdDEwICE9PSBkaWdpdHNbOV0pIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvLyBUUjogMTEuIGhhbmUga29udHJvbMO8XG4gIC8vIEVOOiAxMXRoIGRpZ2l0IGNoZWNrXG4gIGNvbnN0IHN1bUZpcnN0MTAgPSBkaWdpdHMuc2xpY2UoMCwgMTApLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICBjb25zdCBkaWdpdDExID0gc3VtRmlyc3QxMCAlIDEwO1xuXG4gIGlmIChkaWdpdDExICE9PSBkaWdpdHNbMTBdKSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59XG5cbi8qKlxuICogVFI6IFRDS04gacOnaW4gWm9kIMWfZW1hc8SxLlxuICpcbiAqIEVOOiBab2Qgc2NoZW1hIGZvciBUQ0tOLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBjb25zdCBzY2hlbWEgPSB6Lm9iamVjdCh7XG4gKiAgIHRja246IHRja25TY2hlbWFcbiAqIH0pO1xuICpcbiAqIHNjaGVtYS5wYXJzZSh7IHRja246ICcxMDAwMDAwMDE0NicgfSk7IC8vIE9LXG4gKiBzY2hlbWEucGFyc2UoeyB0Y2tuOiAnMTIzNDU2Nzg5MDEnIH0pOyAvLyBFcnJvclxuICogYGBgXG4gKi9cbmV4cG9ydCBjb25zdCB0Y2tuU2NoZW1hID0gelxuICAuc3RyaW5nKClcbiAgLmxlbmd0aCgxMSwgJ1RDS04gMTEgaGFuZWxpIG9sbWFsxLFkxLFyJylcbiAgLnJlZ2V4KC9eXFxkKyQvLCAnVENLTiBzYWRlY2UgcmFrYW0gacOnZXJtZWxpZGlyJylcbiAgLnJlZmluZShpc1ZhbGlkVENLTiwgJ0dlw6dlcnNpeiBUQ0tOJyk7XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogVktOIChWZXJnaSBLaW1saWsgTnVtYXJhc8SxKSBWYWxpZGFzeW9udVxuLy8gRU46IFZLTiAoVGF4IElEIE51bWJlcikgVmFsaWRhdGlvblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogVktOIChWZXJnaSBLaW1saWsgTnVtYXJhc8SxKSBhbGdvcml0bWFzxLFuYSBnw7ZyZSBkb8SfcnVsYW1hIHlhcGFyLlxuICpcbiAqIFZLTiBLdXJhbGxhcsSxOlxuICogLSAxMCBoYW5lbGkgb2xtYWzEsWTEsXJcbiAqIC0gU29uIGhhbmUga29udHJvbCByYWthbcSxZMSxclxuICogLSBIZXIgaGFuZSBpw6dpbjogKGhhbmUgKyAoMTAtcG96aXN5b24pKSBtb2QgMTBcbiAqIC0gU29udcOnbGFyIHRvcGxhbsSxciB2ZSBtb2QgMTAgYWzEsW5hcmFrIGtvbnRyb2wgcmFrYW3EsSBidWx1bnVyXG4gKlxuICogRU46IFZhbGlkYXRlcyBhY2NvcmRpbmcgdG8gVktOIChUYXggSUQgTnVtYmVyKSBhbGdvcml0aG0uXG4gKlxuICogVktOIFJ1bGVzOlxuICogLSBNdXN0IGJlIDEwIGRpZ2l0c1xuICogLSBMYXN0IGRpZ2l0IGlzIGNoZWNrIGRpZ2l0XG4gKiAtIEZvciBlYWNoIGRpZ2l0OiAoZGlnaXQgKyAoMTAtcG9zaXRpb24pKSBtb2QgMTBcbiAqIC0gUmVzdWx0cyBhcmUgc3VtbWVkIGFuZCBtb2QgMTAgZ2l2ZXMgY2hlY2sgZGlnaXRcbiAqXG4gKiBAcGFyYW0gdmtuIC0gVFI6IERvxJ9ydWxhbmFjYWsgVktOXG4gKiAgICAgICAgICAgICAgRU46IFZLTiB0byB2YWxpZGF0ZVxuICogQHJldHVybnMgVFI6IEdlw6dlcmxpIGlzZSB0cnVlLCBkZcSfaWxzZSBmYWxzZVxuICogICAgICAgICAgRU46IFRydWUgaWYgdmFsaWQsIGZhbHNlIG90aGVyd2lzZVxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBpc1ZhbGlkVktOKCcxMjM0NTY3ODkwJyk7IC8vIERlcGVuZHMgb24gYWxnb3JpdGhtXG4gKiBpc1ZhbGlkVktOKCcxMjM0NTY3ODknKTsgIC8vIGZhbHNlICgxMCBoYW5lIGRlxJ9pbClcbiAqIGBgYFxuICovXG5leHBvcnQgZnVuY3Rpb24gaXNWYWxpZFZLTih2a246IHN0cmluZyk6IGJvb2xlYW4ge1xuICAvLyBUUjogU2FkZWNlIHJha2FtbGFyZGFuIG9sdcWfbWFsxLEgdmUgMTAgaGFuZSBvbG1hbMSxXG4gIC8vIEVOOiBNdXN0IGNvbnRhaW4gb25seSBkaWdpdHMgYW5kIGJlIDEwIGRpZ2l0c1xuICBpZiAoIS9eXFxkezEwfSQvLnRlc3QodmtuKSkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGNvbnN0IGRpZ2l0cyA9IHZrbi5zcGxpdCgnJykubWFwKE51bWJlcik7XG4gIGxldCBzdW0gPSAwO1xuXG4gIC8vIFRSOiDEsGxrIDkgaGFuZSBpw6dpbiBoZXNhcGxhbWFcbiAgLy8gRU46IENhbGN1bGF0aW9uIGZvciBmaXJzdCA5IGRpZ2l0c1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgIGxldCB0bXAgPSAoZGlnaXRzW2ldICsgKDEwIC0gKGkgKyAxKSkpICUgMTA7XG4gICAgaWYgKHRtcCA9PT0gOSkge1xuICAgICAgdG1wID0gOTtcbiAgICB9IGVsc2Uge1xuICAgICAgdG1wID0gKHRtcCAqIE1hdGgucG93KDIsIDEwIC0gKGkgKyAxKSkpICUgOTtcbiAgICB9XG4gICAgc3VtICs9IHRtcDtcbiAgfVxuXG4gIC8vIFRSOiBLb250cm9sIHJha2FtxLEgaGVzYXBsYW1hXG4gIC8vIEVOOiBDaGVjayBkaWdpdCBjYWxjdWxhdGlvblxuICBjb25zdCBjaGVja0RpZ2l0ID0gKDEwIC0gKHN1bSAlIDEwKSkgJSAxMDtcblxuICByZXR1cm4gY2hlY2tEaWdpdCA9PT0gZGlnaXRzWzldO1xufVxuXG4vKipcbiAqIFRSOiBWS04gacOnaW4gWm9kIMWfZW1hc8SxLlxuICpcbiAqIEVOOiBab2Qgc2NoZW1hIGZvciBWS04uXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IHNjaGVtYSA9IHoub2JqZWN0KHtcbiAqICAgdmtuOiB2a25TY2hlbWFcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjb25zdCB2a25TY2hlbWEgPSB6XG4gIC5zdHJpbmcoKVxuICAubGVuZ3RoKDEwLCAnVktOIDEwIGhhbmVsaSBvbG1hbMSxZMSxcicpXG4gIC5yZWdleCgvXlxcZCskLywgJ1ZLTiBzYWRlY2UgcmFrYW0gacOnZXJtZWxpZGlyJylcbiAgLnJlZmluZShpc1ZhbGlkVktOLCAnR2XDp2Vyc2l6IFZLTicpO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IElCQU4gVmFsaWRhc3lvbnVcbi8vIEVOOiBJQkFOIFZhbGlkYXRpb25cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFTDvHJrIElCQU4gZm9ybWF0xLFuxLEgZG/En3J1bGFyLlxuICpcbiAqIFTDvHJrIElCQU4gRm9ybWF0xLE6XG4gKiAtIFRSICsgMiBrb250cm9sIGhhbmVzaSArIDUgaGFuZSBiYW5rYSBrb2R1ICsgMSBoYW5lIMWfdWJlIGtvZHUgcmV6ZXJ2ICsgMTYgaGFuZSBoZXNhcCBub1xuICogLSBUb3BsYW0gMjYga2FyYWt0ZXJcbiAqIC0gTW9kIDk3IGFsZ29yaXRtYXPEsSBpbGUgZG/En3J1bGFuxLFyXG4gKlxuICogRU46IFZhbGlkYXRlcyBUdXJraXNoIElCQU4gZm9ybWF0LlxuICpcbiAqIFR1cmtpc2ggSUJBTiBGb3JtYXQ6XG4gKiAtIFRSICsgMiBjaGVjayBkaWdpdHMgKyA1IGRpZ2l0IGJhbmsgY29kZSArIDEgZGlnaXQgYnJhbmNoIHJlc2VydmUgKyAxNiBkaWdpdCBhY2NvdW50XG4gKiAtIFRvdGFsIDI2IGNoYXJhY3RlcnNcbiAqIC0gVmFsaWRhdGVkIHdpdGggTW9kIDk3IGFsZ29yaXRobVxuICpcbiAqIEBwYXJhbSBpYmFuIC0gVFI6IERvxJ9ydWxhbmFjYWsgSUJBTlxuICogICAgICAgICAgICAgICBFTjogSUJBTiB0byB2YWxpZGF0ZVxuICogQHJldHVybnMgVFI6IEdlw6dlcmxpIGlzZSB0cnVlLCBkZcSfaWxzZSBmYWxzZVxuICogICAgICAgICAgRU46IFRydWUgaWYgdmFsaWQsIGZhbHNlIG90aGVyd2lzZVxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBpc1ZhbGlkVHVya2lzaElCQU4oJ1RSMzMwMDA2MTAwNTE5Nzg2NDU3ODQxMzI2Jyk7IC8vIHRydWUgb3IgZmFsc2UgYmFzZWQgb24gY2hlY2tzdW1cbiAqIGlzVmFsaWRUdXJraXNoSUJBTignREU4OTM3MDQwMDQ0MDUzMjAxMzAwMCcpOyAgICAgLy8gZmFsc2UgKFTDvHJrIElCQU4gZGXEn2lsKVxuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbGlkVHVya2lzaElCQU4oaWJhbjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIC8vIFRSOiBCb8WfbHVrbGFyxLEgdGVtaXpsZSB2ZSBiw7x5w7xrIGhhcmZlIMOnZXZpclxuICAvLyBFTjogUmVtb3ZlIHNwYWNlcyBhbmQgY29udmVydCB0byB1cHBlcmNhc2VcbiAgY29uc3QgY2xlYW5JYmFuID0gaWJhbi5yZXBsYWNlKC9cXHMvZywgJycpLnRvVXBwZXJDYXNlKCk7XG5cbiAgLy8gVFI6IFTDvHJrIElCQU4gZm9ybWF0xLEga29udHJvbMO8XG4gIC8vIEVOOiBUdXJraXNoIElCQU4gZm9ybWF0IGNoZWNrXG4gIGlmICghL15UUlxcZHsyNH0kLy50ZXN0KGNsZWFuSWJhbikpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvLyBUUjogSUJBTifEsSB5ZW5pZGVuIGTDvHplbmxlIChpbGsgNCBrYXJha3Rlcmkgc29uYSBhbClcbiAgLy8gRU46IFJlYXJyYW5nZSBJQkFOIChtb3ZlIGZpcnN0IDQgY2hhcmFjdGVycyB0byBlbmQpXG4gIGNvbnN0IHJlYXJyYW5nZWQgPSBjbGVhbkliYW4uc2xpY2UoNCkgKyBjbGVhbkliYW4uc2xpY2UoMCwgNCk7XG5cbiAgLy8gVFI6IEhhcmZsZXJpIHNhecSxbGFyYSBkw7Zuw7zFn3TDvHIgKEE9MTAsIEI9MTEsIC4uLiwgWj0zNSlcbiAgLy8gRU46IENvbnZlcnQgbGV0dGVycyB0byBudW1iZXJzIChBPTEwLCBCPTExLCAuLi4sIFo9MzUpXG4gIGxldCBudW1lcmljSWJhbiA9ICcnO1xuICBmb3IgKGNvbnN0IGNoYXIgb2YgcmVhcnJhbmdlZCkge1xuICAgIGlmICgvW0EtWl0vLnRlc3QoY2hhcikpIHtcbiAgICAgIG51bWVyaWNJYmFuICs9IChjaGFyLmNoYXJDb2RlQXQoMCkgLSA1NSkudG9TdHJpbmcoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbnVtZXJpY0liYW4gKz0gY2hhcjtcbiAgICB9XG4gIH1cblxuICAvLyBUUjogTW9kIDk3IGtvbnRyb2zDvFxuICAvLyBFTjogTW9kIDk3IGNoZWNrXG4gIC8vIFRSOiBCw7x5w7xrIHNhecSxbGFyIGnDp2luIHBhcsOnYWzEsSBoZXNhcGxhbWFcbiAgLy8gRU46IENodW5rZWQgY2FsY3VsYXRpb24gZm9yIGxhcmdlIG51bWJlcnNcbiAgbGV0IHJlbWFpbmRlciA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbnVtZXJpY0liYW4ubGVuZ3RoOyBpICs9IDcpIHtcbiAgICBjb25zdCBjaHVuayA9IHJlbWFpbmRlci50b1N0cmluZygpICsgbnVtZXJpY0liYW4uc2xpY2UoaSwgaSArIDcpO1xuICAgIHJlbWFpbmRlciA9IHBhcnNlSW50KGNodW5rLCAxMCkgJSA5NztcbiAgfVxuXG4gIHJldHVybiByZW1haW5kZXIgPT09IDE7XG59XG5cbi8qKlxuICogVFI6IFTDvHJrIElCQU4gacOnaW4gWm9kIMWfZW1hc8SxLlxuICpcbiAqIEVOOiBab2Qgc2NoZW1hIGZvciBUdXJraXNoIElCQU4uXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IHNjaGVtYSA9IHoub2JqZWN0KHtcbiAqICAgaWJhbjogdHVya2lzaEliYW5TY2hlbWFcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjb25zdCB0dXJraXNoSWJhblNjaGVtYSA9IHpcbiAgLnN0cmluZygpXG4gIC50cmFuc2Zvcm0oKHZhbCkgPT4gdmFsLnJlcGxhY2UoL1xccy9nLCAnJykudG9VcHBlckNhc2UoKSlcbiAgLnJlZmluZSgodmFsKSA9PiAvXlRSXFxkezI0fSQvLnRlc3QodmFsKSwgJ0dlw6dlcnNpeiBUw7xyayBJQkFOIGZvcm1hdMSxJylcbiAgLnJlZmluZShpc1ZhbGlkVHVya2lzaElCQU4sICdHZcOnZXJzaXogSUJBTicpO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFRlbGVmb24gTnVtYXJhc8SxIFZhbGlkYXN5b251XG4vLyBFTjogUGhvbmUgTnVtYmVyIFZhbGlkYXRpb25cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFTDvHJrIHRlbGVmb24gbnVtYXJhc8SxIGZvcm1hdMSxbsSxIGRvxJ9ydWxhci5cbiAqXG4gKiBEZXN0ZWtsZW5lbiBmb3JtYXRsYXI6XG4gKiAtIDVYWFhYWFhYWFggKDEwIGhhbmUsIGJhxZ/EsW5kYSA1KVxuICogLSAwNVhYWFhYWFhYWCAoMTEgaGFuZSwgYmHFn8SxbmRhIDA1KVxuICogLSArOTA1WFhYWFhYWFhYICgxMyBrYXJha3RlciwgYmHFn8SxbmRhICs5MClcbiAqIC0gOTA1WFhYWFhYWFhYICgxMiBoYW5lLCBiYcWfxLFuZGEgOTApXG4gKlxuICogRU46IFZhbGlkYXRlcyBUdXJraXNoIHBob25lIG51bWJlciBmb3JtYXQuXG4gKlxuICogU3VwcG9ydGVkIGZvcm1hdHM6XG4gKiAtIDVYWFhYWFhYWFggKDEwIGRpZ2l0cywgc3RhcnRpbmcgd2l0aCA1KVxuICogLSAwNVhYWFhYWFhYWCAoMTEgZGlnaXRzLCBzdGFydGluZyB3aXRoIDA1KVxuICogLSArOTA1WFhYWFhYWFhYICgxMyBjaGFyYWN0ZXJzLCBzdGFydGluZyB3aXRoICs5MClcbiAqIC0gOTA1WFhYWFhYWFhYICgxMiBkaWdpdHMsIHN0YXJ0aW5nIHdpdGggOTApXG4gKlxuICogQHBhcmFtIHBob25lIC0gVFI6IERvxJ9ydWxhbmFjYWsgdGVsZWZvbiBudW1hcmFzxLFcbiAqICAgICAgICAgICAgICAgIEVOOiBQaG9uZSBudW1iZXIgdG8gdmFsaWRhdGVcbiAqIEByZXR1cm5zIFRSOiBHZcOnZXJsaSBpc2UgdHJ1ZSwgZGXEn2lsc2UgZmFsc2VcbiAqICAgICAgICAgIEVOOiBUcnVlIGlmIHZhbGlkLCBmYWxzZSBvdGhlcndpc2VcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogaXNWYWxpZFR1cmtpc2hQaG9uZSgnNTMyMTIzNDU2NycpOyAgICAvLyB0cnVlXG4gKiBpc1ZhbGlkVHVya2lzaFBob25lKCcwNTMyMTIzNDU2NycpOyAgIC8vIHRydWVcbiAqIGlzVmFsaWRUdXJraXNoUGhvbmUoJys5MDUzMjEyMzQ1NjcnKTsgLy8gdHJ1ZVxuICogaXNWYWxpZFR1cmtpc2hQaG9uZSgnMTIzNDU2Nzg5MCcpOyAgICAvLyBmYWxzZVxuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbGlkVHVya2lzaFBob25lKHBob25lOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgLy8gVFI6IEJvxZ9sdWssIHRpcmUgdmUgcGFyYW50ZXpsZXJpIHRlbWl6bGVcbiAgLy8gRU46IFJlbW92ZSBzcGFjZXMsIGRhc2hlcyBhbmQgcGFyZW50aGVzZXNcbiAgY29uc3QgY2xlYW5QaG9uZSA9IHBob25lLnJlcGxhY2UoL1tcXHNcXC1cXChcXCldL2csICcnKTtcblxuICAvLyBUUjogRmFya2zEsSBmb3JtYXRsYXLEsSBrb250cm9sIGV0XG4gIC8vIEVOOiBDaGVjayBkaWZmZXJlbnQgZm9ybWF0c1xuICBjb25zdCBwYXR0ZXJucyA9IFtcbiAgICAvXjVcXGR7OX0kLywgICAgICAgIC8vIDVYWFhYWFhYWFhcbiAgICAvXjA1XFxkezl9JC8sICAgICAgIC8vIDA1WFhYWFhYWFhYXG4gICAgL15cXCs5MDVcXGR7OX0kLywgICAgLy8gKzkwNVhYWFhYWFhYWFxuICAgIC9eOTA1XFxkezl9JC8sICAgICAgLy8gOTA1WFhYWFhYWFhYXG4gIF07XG5cbiAgcmV0dXJuIHBhdHRlcm5zLnNvbWUoKHBhdHRlcm4pID0+IHBhdHRlcm4udGVzdChjbGVhblBob25lKSk7XG59XG5cbi8qKlxuICogVFI6IFTDvHJrIHRlbGVmb24gbnVtYXJhc8SxbsSxIG5vcm1hbGl6ZSBlZGVyLlxuICogVMO8bSBmb3JtYXRsYXLEsSA1WFhYWFhYWFhYIGZvcm1hdMSxbmEgZMO2bsO8xZ90w7xyw7xyLlxuICpcbiAqIEVOOiBOb3JtYWxpemVzIFR1cmtpc2ggcGhvbmUgbnVtYmVyLlxuICogQ29udmVydHMgYWxsIGZvcm1hdHMgdG8gNVhYWFhYWFhYWCBmb3JtYXQuXG4gKlxuICogQHBhcmFtIHBob25lIC0gVFI6IE5vcm1hbGl6ZSBlZGlsZWNlayB0ZWxlZm9uIG51bWFyYXPEsVxuICogICAgICAgICAgICAgICAgRU46IFBob25lIG51bWJlciB0byBub3JtYWxpemVcbiAqIEByZXR1cm5zIFRSOiBOb3JtYWxpemUgZWRpbG1pxZ8gbnVtYXJhIHZleWEgbnVsbFxuICogICAgICAgICAgRU46IE5vcm1hbGl6ZWQgbnVtYmVyIG9yIG51bGxcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogbm9ybWFsaXplVHVya2lzaFBob25lKCcrOTA1MzIxMjM0NTY3Jyk7IC8vICc1MzIxMjM0NTY3J1xuICogbm9ybWFsaXplVHVya2lzaFBob25lKCcwNTMyMTIzNDU2NycpOyAgIC8vICc1MzIxMjM0NTY3J1xuICogbm9ybWFsaXplVHVya2lzaFBob25lKCdpbnZhbGlkJyk7ICAgICAgIC8vIG51bGxcbiAqIGBgYFxuICovXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplVHVya2lzaFBob25lKHBob25lOiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgaWYgKCFpc1ZhbGlkVHVya2lzaFBob25lKHBob25lKSkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgY29uc3QgY2xlYW5QaG9uZSA9IHBob25lLnJlcGxhY2UoL1tcXHNcXC1cXChcXCldL2csICcnKTtcblxuICBpZiAoY2xlYW5QaG9uZS5zdGFydHNXaXRoKCcrOTAnKSkge1xuICAgIHJldHVybiBjbGVhblBob25lLnNsaWNlKDMpO1xuICB9XG4gIGlmIChjbGVhblBob25lLnN0YXJ0c1dpdGgoJzkwJykpIHtcbiAgICByZXR1cm4gY2xlYW5QaG9uZS5zbGljZSgyKTtcbiAgfVxuICBpZiAoY2xlYW5QaG9uZS5zdGFydHNXaXRoKCcwJykpIHtcbiAgICByZXR1cm4gY2xlYW5QaG9uZS5zbGljZSgxKTtcbiAgfVxuXG4gIHJldHVybiBjbGVhblBob25lO1xufVxuXG4vKipcbiAqIFRSOiBUw7xyayB0ZWxlZm9uIG51bWFyYXPEsSBpw6dpbiBab2QgxZ9lbWFzxLEuXG4gKlxuICogRU46IFpvZCBzY2hlbWEgZm9yIFR1cmtpc2ggcGhvbmUgbnVtYmVyLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBjb25zdCBzY2hlbWEgPSB6Lm9iamVjdCh7XG4gKiAgIHBob25lOiB0dXJraXNoUGhvbmVTY2hlbWFcbiAqIH0pO1xuICogYGBgXG4gKi9cbmV4cG9ydCBjb25zdCB0dXJraXNoUGhvbmVTY2hlbWEgPSB6XG4gIC5zdHJpbmcoKVxuICAucmVmaW5lKGlzVmFsaWRUdXJraXNoUGhvbmUsICdHZcOnZXJzaXogdGVsZWZvbiBudW1hcmFzxLEnKTtcblxuLyoqXG4gKiBUUjogTm9ybWFsaXplIGVkaWxtacWfIFTDvHJrIHRlbGVmb24gbnVtYXJhc8SxIGnDp2luIFpvZCDFn2VtYXPEsS5cbiAqIEdpcmlsZW4gbnVtYXJhecSxIDVYWFhYWFhYWFggZm9ybWF0xLFuYSBkw7Zuw7zFn3TDvHLDvHIuXG4gKlxuICogRU46IFpvZCBzY2hlbWEgZm9yIG5vcm1hbGl6ZWQgVHVya2lzaCBwaG9uZSBudW1iZXIuXG4gKiBUcmFuc2Zvcm1zIGlucHV0IHRvIDVYWFhYWFhYWFggZm9ybWF0LlxuICovXG5leHBvcnQgY29uc3Qgbm9ybWFsaXplZFR1cmtpc2hQaG9uZVNjaGVtYSA9IHpcbiAgLnN0cmluZygpXG4gIC5yZWZpbmUoaXNWYWxpZFR1cmtpc2hQaG9uZSwgJ0dlw6dlcnNpeiB0ZWxlZm9uIG51bWFyYXPEsScpXG4gIC50cmFuc2Zvcm0oKHZhbCkgPT4gbm9ybWFsaXplVHVya2lzaFBob25lKHZhbCkhKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBQbGFrYSAoQXJhw6cgVGVzY2lsKSBWYWxpZGFzeW9udVxuLy8gRU46IExpY2Vuc2UgUGxhdGUgKFZlaGljbGUgUmVnaXN0cmF0aW9uKSBWYWxpZGF0aW9uXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBUw7xyayBhcmHDpyBwbGFrYXPEsSBmb3JtYXTEsW7EsSBkb8SfcnVsYXIuXG4gKlxuICogUGxha2EgZm9ybWF0xLE6XG4gKiAtIMSwbCBrb2R1ICgwMS04MSkgKyBoYXJmIGdydWJ1ICgxLTMgaGFyZikgKyBzYXnEsSBncnVidSAoMi00IHJha2FtKVxuICogLSDDlnJuZWs6IDM0QUJDMTIzNCwgMDZBMTIzNCwgMzVBQjEyM1xuICpcbiAqIEVOOiBWYWxpZGF0ZXMgVHVya2lzaCB2ZWhpY2xlIGxpY2Vuc2UgcGxhdGUgZm9ybWF0LlxuICpcbiAqIFBsYXRlIGZvcm1hdDpcbiAqIC0gUHJvdmluY2UgY29kZSAoMDEtODEpICsgbGV0dGVyIGdyb3VwICgxLTMgbGV0dGVycykgKyBudW1iZXIgZ3JvdXAgKDItNCBkaWdpdHMpXG4gKiAtIEV4YW1wbGU6IDM0QUJDMTIzNCwgMDZBMTIzNCwgMzVBQjEyM1xuICpcbiAqIEBwYXJhbSBwbGF0ZSAtIFRSOiBEb8SfcnVsYW5hY2FrIHBsYWthXG4gKiAgICAgICAgICAgICAgICBFTjogUGxhdGUgdG8gdmFsaWRhdGVcbiAqIEByZXR1cm5zIFRSOiBHZcOnZXJsaSBpc2UgdHJ1ZSwgZGXEn2lsc2UgZmFsc2VcbiAqICAgICAgICAgIEVOOiBUcnVlIGlmIHZhbGlkLCBmYWxzZSBvdGhlcndpc2VcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogaXNWYWxpZFR1cmtpc2hQbGF0ZSgnMzRBQkMxMjM0Jyk7IC8vIHRydWVcbiAqIGlzVmFsaWRUdXJraXNoUGxhdGUoJzA2QTEyMzQnKTsgICAvLyB0cnVlXG4gKiBpc1ZhbGlkVHVya2lzaFBsYXRlKCc5OUFCMTIzJyk7ICAgLy8gZmFsc2UgKGdlw6dlcnNpeiBpbCBrb2R1KVxuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbGlkVHVya2lzaFBsYXRlKHBsYXRlOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgLy8gVFI6IEJvxZ9sdWtsYXLEsSB0ZW1pemxlIHZlIGLDvHnDvGsgaGFyZmUgw6dldmlyXG4gIC8vIEVOOiBSZW1vdmUgc3BhY2VzIGFuZCBjb252ZXJ0IHRvIHVwcGVyY2FzZVxuICBjb25zdCBjbGVhblBsYXRlID0gcGxhdGUucmVwbGFjZSgvXFxzL2csICcnKS50b1VwcGVyQ2FzZSgpO1xuXG4gIC8vIFRSOiBQbGFrYSBmb3JtYXTEsSByZWdleCdpXG4gIC8vIEVOOiBQbGF0ZSBmb3JtYXQgcmVnZXhcbiAgY29uc3QgcGxhdGVSZWdleCA9IC9eKDBbMS05XXxbMS03XVswLTldfDhbMDFdKShbQS1aXXsxLDN9KShcXGR7Miw0fSkkLztcblxuICBpZiAoIXBsYXRlUmVnZXgudGVzdChjbGVhblBsYXRlKSkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGNvbnN0IG1hdGNoID0gY2xlYW5QbGF0ZS5tYXRjaChwbGF0ZVJlZ2V4KTtcbiAgaWYgKCFtYXRjaCkge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIGNvbnN0IGxldHRlcnMgPSBtYXRjaFsyXTtcbiAgY29uc3QgbnVtYmVycyA9IG1hdGNoWzNdO1xuXG4gIC8vIFRSOiBIYXJmIHZlIHNhecSxIGtvbWJpbmFzeW9udSBrdXJhbGxhcsSxXG4gIC8vIEVOOiBMZXR0ZXIgYW5kIG51bWJlciBjb21iaW5hdGlvbiBydWxlc1xuICAvLyAxIGhhcmYg4oaSIDQgcmFrYW0sIDIgaGFyZiDihpIgMi00IHJha2FtLCAzIGhhcmYg4oaSIDItMyByYWthbVxuICBpZiAobGV0dGVycy5sZW5ndGggPT09IDEgJiYgbnVtYmVycy5sZW5ndGggIT09IDQpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKGxldHRlcnMubGVuZ3RoID09PSAzICYmIG51bWJlcnMubGVuZ3RoID4gMykge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufVxuXG4vKipcbiAqIFRSOiBUw7xyayBwbGFrYXPEsSBpw6dpbiBab2QgxZ9lbWFzxLEuXG4gKlxuICogRU46IFpvZCBzY2hlbWEgZm9yIFR1cmtpc2ggbGljZW5zZSBwbGF0ZS5cbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogY29uc3Qgc2NoZW1hID0gei5vYmplY3Qoe1xuICogICBwbGF0ZTogdHVya2lzaFBsYXRlU2NoZW1hXG4gKiB9KTtcbiAqIGBgYFxuICovXG5leHBvcnQgY29uc3QgdHVya2lzaFBsYXRlU2NoZW1hID0gelxuICAuc3RyaW5nKClcbiAgLnRyYW5zZm9ybSgodmFsKSA9PiB2YWwucmVwbGFjZSgvXFxzL2csICcnKS50b1VwcGVyQ2FzZSgpKVxuICAucmVmaW5lKGlzVmFsaWRUdXJraXNoUGxhdGUsICdHZcOnZXJzaXogcGxha2EgZm9ybWF0xLEnKTtcblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbi8vIFRSOiBQb3N0YSBLb2R1IFZhbGlkYXN5b251XG4vLyBFTjogUG9zdGFsIENvZGUgVmFsaWRhdGlvblxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuLyoqXG4gKiBUUjogVMO8cmsgcG9zdGEga29kdSBmb3JtYXTEsW7EsSBkb8SfcnVsYXIuXG4gKlxuICogUG9zdGEga29kdSBmb3JtYXTEsTpcbiAqIC0gNSBoYW5lbGkgc2F5xLFcbiAqIC0gxLBsayAyIGhhbmUgaWwga29kdW51IHRlbXNpbCBlZGVyICgwMS04MSlcbiAqXG4gKiBFTjogVmFsaWRhdGVzIFR1cmtpc2ggcG9zdGFsIGNvZGUgZm9ybWF0LlxuICpcbiAqIFBvc3RhbCBjb2RlIGZvcm1hdDpcbiAqIC0gNSBkaWdpdCBudW1iZXJcbiAqIC0gRmlyc3QgMiBkaWdpdHMgcmVwcmVzZW50IHByb3ZpbmNlIGNvZGUgKDAxLTgxKVxuICpcbiAqIEBwYXJhbSBwb3N0YWxDb2RlIC0gVFI6IERvxJ9ydWxhbmFjYWsgcG9zdGEga29kdVxuICogICAgICAgICAgICAgICAgICAgICBFTjogUG9zdGFsIGNvZGUgdG8gdmFsaWRhdGVcbiAqIEByZXR1cm5zIFRSOiBHZcOnZXJsaSBpc2UgdHJ1ZSwgZGXEn2lsc2UgZmFsc2VcbiAqICAgICAgICAgIEVOOiBUcnVlIGlmIHZhbGlkLCBmYWxzZSBvdGhlcndpc2VcbiAqXG4gKiBAZXhhbXBsZVxuICogYGBgdHlwZXNjcmlwdFxuICogaXNWYWxpZFR1cmtpc2hQb3N0YWxDb2RlKCczNDAwMCcpOyAvLyB0cnVlICjEsHN0YW5idWwpXG4gKiBpc1ZhbGlkVHVya2lzaFBvc3RhbENvZGUoJzA2MTAwJyk7IC8vIHRydWUgKEFua2FyYSlcbiAqIGlzVmFsaWRUdXJraXNoUG9zdGFsQ29kZSgnOTkwMDAnKTsgLy8gZmFsc2UgKGdlw6dlcnNpeiBpbCBrb2R1KVxuICogYGBgXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbGlkVHVya2lzaFBvc3RhbENvZGUocG9zdGFsQ29kZTogc3RyaW5nKTogYm9vbGVhbiB7XG4gIC8vIFRSOiA1IGhhbmVsaSBzYXnEsSBrb250cm9sw7xcbiAgLy8gRU46IDUgZGlnaXQgbnVtYmVyIGNoZWNrXG4gIGlmICghL15cXGR7NX0kLy50ZXN0KHBvc3RhbENvZGUpKSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgLy8gVFI6IMSwbCBrb2R1IGtvbnRyb2zDvCAoMDEtODEpXG4gIC8vIEVOOiBQcm92aW5jZSBjb2RlIGNoZWNrICgwMS04MSlcbiAgY29uc3QgcHJvdmluY2VDb2RlID0gcGFyc2VJbnQocG9zdGFsQ29kZS5zbGljZSgwLCAyKSwgMTApO1xuXG4gIHJldHVybiBwcm92aW5jZUNvZGUgPj0gMSAmJiBwcm92aW5jZUNvZGUgPD0gODE7XG59XG5cbi8qKlxuICogVFI6IFTDvHJrIHBvc3RhIGtvZHUgacOnaW4gWm9kIMWfZW1hc8SxLlxuICpcbiAqIEVOOiBab2Qgc2NoZW1hIGZvciBUdXJraXNoIHBvc3RhbCBjb2RlLlxuICpcbiAqIEBleGFtcGxlXG4gKiBgYGB0eXBlc2NyaXB0XG4gKiBjb25zdCBzY2hlbWEgPSB6Lm9iamVjdCh7XG4gKiAgIHBvc3RhbENvZGU6IHR1cmtpc2hQb3N0YWxDb2RlU2NoZW1hXG4gKiB9KTtcbiAqIGBgYFxuICovXG5leHBvcnQgY29uc3QgdHVya2lzaFBvc3RhbENvZGVTY2hlbWEgPSB6XG4gIC5zdHJpbmcoKVxuICAubGVuZ3RoKDUsICdQb3N0YSBrb2R1IDUgaGFuZWxpIG9sbWFsxLFkxLFyJylcbiAgLnJlZ2V4KC9eXFxkKyQvLCAnUG9zdGEga29kdSBzYWRlY2UgcmFrYW0gacOnZXJtZWxpZGlyJylcbiAgLnJlZmluZShpc1ZhbGlkVHVya2lzaFBvc3RhbENvZGUsICdHZcOnZXJzaXogcG9zdGEga29kdScpO1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFTDvG0gVFIgdmFsaWRhdG9ybGFyxLEgZXhwb3J0XG4vLyBFTjogRXhwb3J0IGFsbCBUUiB2YWxpZGF0b3JzXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBUw7xtIFTDvHJraXllJ3llIMO2emfDvCB2YWxpZGF0b3JsYXLEsW4gdG9wbHUgZXhwb3J0dS5cbiAqXG4gKiBFTjogQnVsayBleHBvcnQgb2YgYWxsIFR1cmtleS1zcGVjaWZpYyB2YWxpZGF0b3JzLlxuICovXG5leHBvcnQgY29uc3QgVFJWYWxpZGF0b3JzID0ge1xuICAvLyBUQ0tOXG4gIGlzVmFsaWRUQ0tOLFxuICB0Y2tuU2NoZW1hLFxuXG4gIC8vIFZLTlxuICBpc1ZhbGlkVktOLFxuICB2a25TY2hlbWEsXG5cbiAgLy8gSUJBTlxuICBpc1ZhbGlkVHVya2lzaElCQU4sXG4gIHR1cmtpc2hJYmFuU2NoZW1hLFxuXG4gIC8vIFBob25lXG4gIGlzVmFsaWRUdXJraXNoUGhvbmUsXG4gIG5vcm1hbGl6ZVR1cmtpc2hQaG9uZSxcbiAgdHVya2lzaFBob25lU2NoZW1hLFxuICBub3JtYWxpemVkVHVya2lzaFBob25lU2NoZW1hLFxuXG4gIC8vIFBsYXRlXG4gIGlzVmFsaWRUdXJraXNoUGxhdGUsXG4gIHR1cmtpc2hQbGF0ZVNjaGVtYSxcblxuICAvLyBQb3N0YWwgQ29kZVxuICBpc1ZhbGlkVHVya2lzaFBvc3RhbENvZGUsXG4gIHR1cmtpc2hQb3N0YWxDb2RlU2NoZW1hLFxufTtcbiJdfQ==