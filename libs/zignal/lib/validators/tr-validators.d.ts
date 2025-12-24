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
export declare function isValidTCKN(tckn: string): boolean;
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
export declare const tcknSchema: z.ZodEffects<z.ZodString, string, string>;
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
export declare function isValidVKN(vkn: string): boolean;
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
export declare const vknSchema: z.ZodEffects<z.ZodString, string, string>;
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
export declare function isValidTurkishIBAN(iban: string): boolean;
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
export declare const turkishIbanSchema: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>;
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
export declare function isValidTurkishPhone(phone: string): boolean;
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
export declare function normalizeTurkishPhone(phone: string): string | null;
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
export declare const turkishPhoneSchema: z.ZodEffects<z.ZodString, string, string>;
/**
 * TR: Normalize edilmiş Türk telefon numarası için Zod şeması.
 * Girilen numarayı 5XXXXXXXXX formatına dönüştürür.
 *
 * EN: Zod schema for normalized Turkish phone number.
 * Transforms input to 5XXXXXXXXX format.
 */
export declare const normalizedTurkishPhoneSchema: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>;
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
export declare function isValidTurkishPlate(plate: string): boolean;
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
export declare const turkishPlateSchema: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>;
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
export declare function isValidTurkishPostalCode(postalCode: string): boolean;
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
export declare const turkishPostalCodeSchema: z.ZodEffects<z.ZodString, string, string>;
/**
 * TR: Tüm Türkiye'ye özgü validatorların toplu exportu.
 *
 * EN: Bulk export of all Turkey-specific validators.
 */
export declare const TRValidators: {
    isValidTCKN: typeof isValidTCKN;
    tcknSchema: z.ZodEffects<z.ZodString, string, string>;
    isValidVKN: typeof isValidVKN;
    vknSchema: z.ZodEffects<z.ZodString, string, string>;
    isValidTurkishIBAN: typeof isValidTurkishIBAN;
    turkishIbanSchema: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>, string, string>;
    isValidTurkishPhone: typeof isValidTurkishPhone;
    normalizeTurkishPhone: typeof normalizeTurkishPhone;
    turkishPhoneSchema: z.ZodEffects<z.ZodString, string, string>;
    normalizedTurkishPhoneSchema: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>;
    isValidTurkishPlate: typeof isValidTurkishPlate;
    turkishPlateSchema: z.ZodEffects<z.ZodEffects<z.ZodString, string, string>, string, string>;
    isValidTurkishPostalCode: typeof isValidTurkishPostalCode;
    turkishPostalCodeSchema: z.ZodEffects<z.ZodString, string, string>;
};
