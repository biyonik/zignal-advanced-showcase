/**
 * @fileoverview
 * TR: Cross-field (alanlar arası) validasyon sistemi.
 * Birden fazla alanı içeren validasyon kurallarını tanımlar.
 *
 * EN: Cross-field validation system.
 * Defines validation rules involving multiple fields.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
// =============================================================================
// TR: Cross Validators - Hazır Validatorlar
// EN: Cross Validators - Ready-to-use Validators
// =============================================================================
/**
 * TR: Hazır cross-field validation pattern'leri.
 * EN: Ready-to-use cross-field validation patterns.
 */
export const CrossValidators = {
    /**
     * TR: İki alanın eşleşmesini kontrol eder (örn: şifre onayı).
     * EN: Checks if two fields match (e.g., password confirmation).
     *
     * @example
     * ```typescript
     * CrossValidators.fieldsMatch('password', 'confirmPassword', 'Şifreler eşleşmiyor')
     * ```
     */
    fieldsMatch(field1, field2, message = 'Alanlar eşleşmiyor') {
        return {
            name: `${String(field1)}_${String(field2)}_match`,
            dependsOn: [field1, field2],
            errorFields: [field2],
            validate: (values) => {
                if (values[field1] !== values[field2]) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: Şifre eşleştirmesi için özel validator.
     * EN: Special validator for password matching.
     */
    passwordMatch(passwordField = 'password', confirmField = 'confirmPassword', message = 'Şifreler eşleşmiyor') {
        return this.fieldsMatch(passwordField, confirmField, message);
    },
    /**
     * TR: Email eşleştirmesi için özel validator.
     * EN: Special validator for email matching.
     */
    emailMatch(emailField = 'email', confirmField = 'confirmEmail', message = 'E-posta adresleri eşleşmiyor') {
        return this.fieldsMatch(emailField, confirmField, message);
    },
    /**
     * TR: Tarih aralığı validasyonu (başlangıç < bitiş).
     * EN: Date range validation (start < end).
     *
     * @example
     * ```typescript
     * CrossValidators.dateRange('startDate', 'endDate', 'Başlangıç tarihi bitiş tarihinden önce olmalı')
     * ```
     */
    dateRange(startField, endField, message = 'Başlangıç tarihi bitiş tarihinden önce olmalıdır') {
        return {
            name: `${String(startField)}_${String(endField)}_dateRange`,
            dependsOn: [startField, endField],
            errorFields: [endField],
            validate: (values) => {
                const start = values[startField];
                const end = values[endField];
                if (!start || !end)
                    return null; // Boş değerler valid
                // @ts-ignore
                const startDate = start instanceof Date ? start : new Date(start);
                // @ts-ignore
                const endDate = end instanceof Date ? end : new Date(end);
                if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                    return null; // Geçersiz tarihler ayrı validasyonla kontrol edilir
                }
                if (startDate >= endDate) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: Sayı aralığı validasyonu (min < max).
     * EN: Number range validation (min < max).
     */
    numberRange(minField, maxField, message = 'Minimum değer maksimum değerden küçük olmalıdır') {
        return {
            name: `${String(minField)}_${String(maxField)}_numberRange`,
            dependsOn: [minField, maxField],
            errorFields: [maxField],
            validate: (values) => {
                const min = values[minField];
                const max = values[maxField];
                if (min == null || max == null)
                    return null;
                if (min >= max) {
                    return message;
                }
                return null;
            }
        };
    },
    /**
     * TR: En az birinin dolu olması gerektiğini kontrol eder.
     * EN: Checks that at least one field is filled.
     *
     * @example
     * ```typescript
     * CrossValidators.atLeastOne(['phone', 'email'], 'Telefon veya e-posta girilmelidir')
     * ```
     */
    atLeastOne(fields, message = 'En az bir alan doldurulmalıdır') {
        return {
            name: `atLeastOne_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const hasValue = fields.some(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                });
                return hasValue ? null : message;
            }
        };
    },
    /**
     * TR: Tüm alanların dolu olması gerektiğini kontrol eder.
     * EN: Checks that all fields are filled.
     */
    allRequired(fields, message = 'Tüm alanlar doldurulmalıdır') {
        return {
            name: `allRequired_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const allFilled = fields.every(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                });
                return allFilled ? null : message;
            }
        };
    },
    /**
     * TR: Mutual exclusion - sadece biri dolu olabilir.
     * EN: Mutual exclusion - only one can be filled.
     */
    mutuallyExclusive(fields, message = 'Bu alanlardan sadece biri doldurulabilir') {
        return {
            name: `mutuallyExclusive_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const filledCount = fields.filter(field => {
                    const val = values[field];
                    if (val == null)
                        return false;
                    if (typeof val === 'string')
                        return val.trim().length > 0;
                    if (Array.isArray(val))
                        return val.length > 0;
                    return true;
                }).length;
                return filledCount > 1 ? message : null;
            }
        };
    },
    /**
     * TR: Koşullu zorunluluk - bir alan doluysa diğeri de zorunlu.
     * EN: Conditional requirement - if one field is filled, another is required.
     *
     * @example
     * ```typescript
     * CrossValidators.requiredIf('hasCompany', true, 'companyName', 'Şirket adı zorunludur')
     * ```
     */
    requiredIf(triggerField, triggerValue, requiredField, message = 'Bu alan zorunludur') {
        return {
            name: `requiredIf_${String(triggerField)}_${String(requiredField)}`,
            dependsOn: [triggerField, requiredField],
            errorFields: [requiredField],
            validate: (values) => {
                if (values[triggerField] !== triggerValue) {
                    return null; // Koşul sağlanmadıysa valid
                }
                const val = values[requiredField];
                if (val == null)
                    return message;
                if (typeof val === 'string' && val.trim().length === 0)
                    return message;
                if (Array.isArray(val) && val.length === 0)
                    return message;
                return null;
            }
        };
    },
    /**
     * TR: Koşullu zorunluluk - fonksiyon ile.
     * EN: Conditional requirement - with function.
     */
    requiredWhen(condition, requiredField, message = 'Bu alan zorunludur') {
        return {
            name: `requiredWhen_${String(requiredField)}`,
            dependsOn: [requiredField],
            errorFields: [requiredField],
            when: condition,
            validate: (values) => {
                const val = values[requiredField];
                if (val == null)
                    return message;
                if (typeof val === 'string' && val.trim().length === 0)
                    return message;
                if (Array.isArray(val) && val.length === 0)
                    return message;
                return null;
            }
        };
    },
    /**
     * TR: Toplam değer kontrolü (örn: yüzdeler toplamı 100 olmalı).
     * EN: Sum validation (e.g., percentages must sum to 100).
     */
    sumEquals(fields, targetSum, message = `Toplam ${targetSum} olmalıdır`) {
        return {
            name: `sumEquals_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const sum = fields.reduce((acc, field) => {
                    const val = values[field];
                    return acc + (typeof val === 'number' ? val : 0);
                }, 0);
                return Math.abs(sum - targetSum) < 0.0001 ? null : message;
            }
        };
    },
    /**
     * TR: Benzersizlik kontrolü - alanlar farklı değerlere sahip olmalı.
     * EN: Uniqueness check - fields must have different values.
     */
    allDifferent(fields, message = 'Tüm alanlar farklı değerlere sahip olmalıdır') {
        return {
            name: `allDifferent_${fields.join('_')}`,
            dependsOn: fields,
            validate: (values) => {
                const nonEmptyValues = fields
                    .map(f => values[f])
                    .filter(v => v != null && v !== '');
                const uniqueValues = new Set(nonEmptyValues.map(v => JSON.stringify(v)));
                return uniqueValues.size === nonEmptyValues.length ? null : message;
            }
        };
    },
    /**
     * TR: Custom validator oluşturma yardımcısı.
     * EN: Custom validator creation helper.
     *
     * @example
     * ```typescript
     * CrossValidators.custom(
     *   'ageCheck',
     *   ['birthDate', 'licenseDate'],
     *   (values) => {
     *     const birth = new Date(values.birthDate);
     *     const license = new Date(values.licenseDate);
     *     const ageAtLicense = (license.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000);
     *     return ageAtLicense < 18 ? 'Ehliyet yaşı en az 18 olmalıdır' : null;
     *   }
     * )
     * ```
     */
    custom(name, dependsOn, validate, options = {}) {
        return {
            name,
            dependsOn,
            errorFields: options.errorFields,
            when: options.when,
            validate
        };
    }
};
// =============================================================================
// TR: Cross Validation Runner
// EN: Cross Validation Runner
// =============================================================================
/**
 * TR: Cross-field validasyonlarını çalıştıran yardımcı sınıf.
 * EN: Helper class that runs cross-field validations.
 */
export class CrossValidationRunner {
    validators;
    constructor(validators) {
        this.validators = validators;
    }
    /**
     * TR: Tüm cross-field validasyonlarını çalıştırır.
     * EN: Runs all cross-field validations.
     */
    validate(values) {
        const errors = {};
        let valid = true;
        for (const validator of this.validators) {
            // Conditional check
            if (validator.when && !validator.when(values)) {
                continue;
            }
            const error = validator.validate(values);
            if (error) {
                valid = false;
                errors[validator.name] = error;
            }
        }
        return { valid, errors };
    }
    /**
     * TR: Belirli alanlara ait validasyonları çalıştırır.
     * EN: Runs validations for specific fields.
     */
    validateFields(values, changedFields) {
        const errors = {};
        let valid = true;
        for (const validator of this.validators) {
            // Check if this validator depends on any of the changed fields
            const isAffected = validator.dependsOn.some(f => changedFields.includes(f));
            if (!isAffected)
                continue;
            // Conditional check
            if (validator.when && !validator.when(values)) {
                continue;
            }
            const error = validator.validate(values);
            if (error) {
                valid = false;
                errors[validator.name] = error;
            }
        }
        return { valid, errors };
    }
    /**
     * TR: Validator listesine yeni validator ekler.
     * EN: Adds new validator to the list.
     */
    addValidator(validator) {
        this.validators.push(validator);
    }
    /**
     * TR: Validator'ı isimle kaldırır.
     * EN: Removes validator by name.
     */
    removeValidator(name) {
        const index = this.validators.findIndex(v => v.name === name);
        if (index > -1) {
            this.validators.splice(index, 1);
            return true;
        }
        return false;
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3Jvc3MtZmllbGQtdmFsaWRhdG9ycy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9jcm9zcy1maWVsZC12YWxpZGF0b3JzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBOzs7Ozs7Ozs7O0dBVUc7QUE4REgsZ0ZBQWdGO0FBQ2hGLDRDQUE0QztBQUM1QyxpREFBaUQ7QUFDakQsZ0ZBQWdGO0FBRWhGOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLGVBQWUsR0FBRztJQUMzQjs7Ozs7Ozs7T0FRRztJQUNILFdBQVcsQ0FDUCxNQUFlLEVBQ2YsTUFBZSxFQUNmLFVBQWtCLG9CQUFvQjtRQUV0QyxPQUFPO1lBQ0gsSUFBSSxFQUFFLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLE1BQU0sQ0FBQyxNQUFNLENBQUMsUUFBUTtZQUNqRCxTQUFTLEVBQUUsQ0FBQyxNQUFNLEVBQUUsTUFBTSxDQUFDO1lBQzNCLFdBQVcsRUFBRSxDQUFDLE1BQU0sQ0FBQztZQUNyQixRQUFRLEVBQUUsQ0FBQyxNQUFNLEVBQUUsRUFBRTtnQkFDakIsSUFBSSxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7b0JBQ3BDLE9BQU8sT0FBTyxDQUFDO2dCQUNuQixDQUFDO2dCQUNELE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7U0FDSixDQUFDO0lBQ04sQ0FBQztJQUVEOzs7T0FHRztJQUNILGFBQWEsQ0FDVCxnQkFBeUIsVUFBcUIsRUFDOUMsZUFBd0IsaUJBQTRCLEVBQ3BELFVBQWtCLHFCQUFxQjtRQUV2QyxPQUFPLElBQUksQ0FBQyxXQUFXLENBQUMsYUFBYSxFQUFFLFlBQVksRUFBRSxPQUFPLENBQUMsQ0FBQztJQUNsRSxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsVUFBVSxDQUNOLGFBQXNCLE9BQWtCLEVBQ3hDLGVBQXdCLGNBQXlCLEVBQ2pELFVBQWtCLDhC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RUQsTUFBTSxLQUFLLEdBQUcsU0FBUyxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN6QyxJQUFJLEtBQUssRUFBRSxDQUFDO2dCQUNSLEtBQUssR0FBRyxLQUFLLENBQUM7Z0JBQ2QsTUFBTSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyxLQUFLLENBQUM7WUFDbkMsQ0FBQztRQUNMLENBQUM7UUFFRCxPQUFPLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDO0lBQzdCLENBQUM7SUFFRDs7O09BR0c7SUFDSCxZQUFZLENBQUMsU0FBb0M7UUFDN0MsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUVEOzs7T0FHRztJQUNILGVBQWUsQ0FBQyxJQUFZO1FBQ3hCLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxVQUFVLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksS0FBSyxJQUFJLENBQUMsQ0FBQztRQUM5RCxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ2IsSUFBSSxDQUFDLFVBQVUsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ2pDLE9BQU8sSUFBSSxDQUFDO1FBQ2hCLENBQUM7UUFDRCxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyIvKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBDcm9zcy1maWVsZCAoYWxhbmxhciBhcmFzxLEpIHZhbGlkYXN5b24gc2lzdGVtaS5cbiAqIEJpcmRlbiBmYXpsYSBhbGFuxLEgacOnZXJlbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLFuxLEgdGFuxLFtbGFyLlxuICpcbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0aW9uIHN5c3RlbS5cbiAqIERlZmluZXMgdmFsaWRhdGlvbiBydWxlcyBpbnZvbHZpbmcgbXVsdGlwbGUgZmllbGRzLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFR5cGVzICYgSW50ZXJmYWNlc1xuLy8gRU46IFR5cGVzICYgSW50ZXJmYWNlc1xuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuaW1wb3J0IHtGb3JtRGF0YVR5cGV9IGZyb20gXCIuL2Zvcm0tc3RhdGVcIjtcblxuLyoqXG4gKiBUUjogQ3Jvc3MtZmllbGQgdmFsaWRhdG9yIHNvbnVjdS5cbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgcmVzdWx0LlxuICovXG5leHBvcnQgaW50ZXJmYWNlIENyb3NzVmFsaWRhdGlvblJlc3VsdCB7XG4gICAgdmFsaWQ6IGJvb2xlYW47XG4gICAgZXJyb3JzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xufVxuXG4vKipcbiAqIFRSOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgZm9ua3NpeW9udS5cbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgZnVuY3Rpb24uXG4gKi9cbmV4cG9ydCB0eXBlIENyb3NzVmFsaWRhdG9yRm48VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4gPSAoXG4gICAgdmFsdWVzOiBUXG4pID0+IHN0cmluZyB8IG51bGw7XG5cbi8qKlxuICogVFI6IEdlbGnFn21pxZ8gY3Jvc3MtZmllbGQgdmFsaWRhdG9yIHRhbsSxbcSxLlxuICogRU46IEFkdmFuY2VkIGNyb3NzLWZpZWxkIHZhbGlkYXRvciBkZWZpbml0aW9uLlxuICovXG5leHBvcnQgaW50ZXJmYWNlIENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4ge1xuICAgIC8qKlxuICAgICAqIFRSOiBWYWxpZGF0b3InxLFuIGJlbnplcnNpeiBhZMSxLlxuICAgICAqIEVOOiBVbmlxdWUgbmFtZSBvZiB0aGUgdmFsaWRhdG9yLlxuICAgICAqL1xuICAgIG5hbWU6IHN0cmluZztcblxuICAgIC8qKlxuICAgICAqIFRSOiBIYXRhIG1lc2FqxLFuxLFuIGF0YW5hY2HEn8SxIGFsYW5sYXIgKG9wc2l5b25lbCkuXG4gICAgICogRU46IEZpZWxkcyB0byBhdHRhY2ggZXJyb3IgbWVzc2FnZSB0byAob3B0aW9uYWwpLlxuICAgICAqL1xuICAgIGVycm9yRmllbGRzPzogKGtleW9mIFQpW107XG5cbiAgICAvKipcbiAgICAgKiBUUjogQnUgdmFsaWRhdG9yJ8SxbiBiYcSfbMSxIG9sZHXEn3UgYWxhbmxhci5cbiAgICAgKiBFTjogRmllbGRzIHRoaXMgdmFsaWRhdG9yIGRlcGVuZHMgb24uXG4gICAgICovXG4gICAgZGVwZW5kc09uOiAoa2V5b2YgVClbXTtcblxuICAgIC8qKlxuICAgICAqIFRSOiBWYWxpZGFzeW9uIGZvbmtzaXlvbnUuXG4gICAgICogRU46IFZhbGlkYXRpb24gZnVuY3Rpb24uXG4gICAgICovXG4gICAgdmFsaWRhdGU6IENyb3NzVmFsaWRhdG9yRm48VD47XG5cbiAgICAvKipcbiAgICAgKiBUUjogVmFsaWRhdG9yIGFrdGlmIG1pPyAoY29uZGl0aW9uYWwgdmFsaWRhdGlvbiBpw6dpbilcbiAgICAgKiBFTjogSXMgdmFsaWRhdG9yIGFjdGl2ZT8gKGZvciBjb25kaXRpb25hbCB2YWxpZGF0aW9uKVxuICAgICAqL1xuICAgIHdoZW4/OiAodmFsdWVzOiBUKSA9PiBib29sZWFuO1xufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IENyb3NzIFZhbGlkYXRvcnMgLSBIYXrEsXIgVmFsaWRhdG9ybGFyXG4vLyBFTjogQ3Jvc3MgVmFsaWRhdG9ycyAtIFJlYWR5LXRvLXVzZSBWYWxpZGF0b3JzXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4vKipcbiAqIFRSOiBIYXrEsXIgY3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBwYXR0ZXJuJ2xlcmkuXG4gKiBFTjogUmVhZHktdG8tdXNlIGNyb3NzLWZpZWxkIHZhbGlkYXRpb24gcGF0dGVybnMuXG4gKi9cbmV4cG9ydCBjb25zdCBDcm9zc1ZhbGlkYXRvcnMgPSB7XG4gICAgLyoqXG4gICAgICogVFI6IMSwa2kgYWxhbsSxbiBlxZ9sZcWfbWVzaW5pIGtvbnRyb2wgZWRlciAow7ZybjogxZ9pZnJlIG9uYXnEsSkuXG4gICAgICogRU46IENoZWNrcyBpZiB0d28gZmllbGRzIG1hdGNoIChlLmcuLCBwYXNzd29yZCBjb25maXJtYXRpb24pLlxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogQ3Jvc3NWYWxpZGF0b3JzLmZpZWxkc01hdGNoKCdwYXNzd29yZCcsICdjb25maXJtUGFzc3dvcmQnLCAnxZ5pZnJlbGVyIGXFn2xlxZ9taXlvcicpXG4gICAgICogYGBgXG4gICAgICovXG4gICAgZmllbGRzTWF0Y2g8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXG4gICAgICAgIGZpZWxkMToga2V5b2YgVCxcbiAgICAgICAgZmllbGQyOiBrZXlvZiBULFxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnQWxhbmxhciBlxZ9sZcWfbWl5b3InXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgJHtTdHJpbmcoZmllbGQxKX1fJHtTdHJpbmcoZmllbGQyKX1fbWF0Y2hgLFxuICAgICAgICAgICAgZGVwZW5kc09uOiBbZmllbGQxLCBmaWVsZDJdLFxuICAgICAgICAgICAgZXJyb3JGaWVsZHM6IFtmaWVsZDJdLFxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcbiAgICAgICAgICAgICAgICBpZiAodmFsdWVzW2ZpZWxkMV0gIT09IHZhbHVlc1tmaWVsZDJdKSB7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBtZXNzYWdlO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVFI6IMWeaWZyZSBlxZ9sZcWfdGlybWVzaSBpw6dpbiDDtnplbCB2YWxpZGF0b3IuXG4gICAgICogRU46IFNwZWNpYWwgdmFsaWRhdG9yIGZvciBwYXNzd29yZCBtYXRjaGluZy5cbiAgICAgKi9cbiAgICBwYXNzd29yZE1hdGNoPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBwYXNzd29yZEZpZWxkOiBrZXlvZiBUID0gJ3Bhc3N3b3JkJyBhcyBrZXlvZiBULFxuICAgICAgICBjb25maXJtRmllbGQ6IGtleW9mIFQgPSAnY29uZmlybVBhc3N3b3JkJyBhcyBrZXlvZiBULFxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnxZ5pZnJlbGVyIGXFn2xlxZ9taXlvcidcbiAgICApOiBDcm9zc0ZpZWxkVmFsaWRhdG9yRGVmPFQ+IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZmllbGRzTWF0Y2gocGFzc3dvcmRGaWVsZCwgY29uZmlybUZpZWxkLCBtZXNzYWdlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVFI6IEVtYWlsIGXFn2xlxZ90aXJtZXNpIGnDp2luIMO2emVsIHZhbGlkYXRvci5cbiAgICAgKiBFTjogU3BlY2lhbCB2YWxpZGF0b3IgZm9yIGVtYWlsIG1hdGNoaW5nLlxuICAgICAqL1xuICAgIGVtYWlsTWF0Y2g8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXG4gICAgICAgIGVtYWlsRmllbGQ6IGtleW9mIFQgPSAnZW1haWwnIGFzIGtleW9mIFQsXG4gICAgICAgIGNvbmZpcm1GaWVsZDoga2V5b2YgVCA9ICdjb25maXJtRW1haWwnIGFzIGtleW9mIFQsXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdFLXBvc3RhIGFkcmVzbGVyaSBlxZ9sZcWfbWl5b3InXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB0aGlzLmZpZWxkc01hdGNoKGVtYWlsRmllbGQsIGNvbmZpcm1GaWVsZCwgbWVzc2FnZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFRSOiBUYXJpaCBhcmFsxLHEn8SxIHZhbGlkYXN5b251IChiYcWfbGFuZ8Sxw6cgPCBiaXRpxZ8pLlxuICAgICAqIEVOOiBEYXRlIHJhbmdlIHZhbGlkYXRpb24gKHN0YXJ0IDwgZW5kKS5cbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIENyb3NzVmFsaWRhdG9ycy5kYXRlUmFuZ2UoJ3N0YXJ0RGF0ZScsICdlbmREYXRlJywgJ0JhxZ9sYW5nxLHDpyB0YXJpaGkgYml0acWfIHRhcmloaW5kZW4gw7ZuY2Ugb2xtYWzEsScpXG4gICAgICogYGBgXG4gICAgICovXG4gICAgZGF0ZVJhbmdlPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBzdGFydEZpZWxkOiBrZXlvZiBULFxuICAgICAgICBlbmRGaWVsZDoga2V5b2YgVCxcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0JhxZ9sYW5nxLHDpyB0YXJpaGkgYml0acWfIHRhcmloaW5kZW4gw7ZuY2Ugb2xtYWzEsWTEsXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgJHtTdHJpbmcoc3RhcnRGaWVsZCl9XyR7U3RyaW5nKGVuZEZpZWxkKX1fZGF0ZVJhbmdlYCxcbiAgICAgICAgICAgIGRlcGVuZHNPbjogW3N0YXJ0RmllbGQsIGVuZEZpZWxkXSxcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBbZW5kRmllbGRdLFxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBzdGFydCA9IHZhbHVlc1tzdGFydEZpZWxkXTtcbiAgICAgICAgICAgICAgICBjb25zdCBlbmQgPSB2YWx1ZXNbZW5kRmllbGRdO1xuXG4gICAgICAgICAgICAgICAgaWYgKCFzdGFydCB8fCAhZW5kKSByZXR1cm4gbnVsbDsgLy8gQm/FnyBkZcSfZXJsZXIgdmFsaWRcblxuICAgICAgICAgICAgICAgIC8vIEB0cy1pZ25vcmVcbiAgICAgICAgICAgICAgICBjb25zdCBzdGFydERhdGU6IERhdGUgPSBzdGFydCBpbnN0YW5jZW9mIERhdGUgPyBzdGFydCA6IG5ldyBEYXRlKHN0YXJ0IGFzIHN0cmluZyk7XG4gICAgICAgICAgICAgICAgLy8gQHRzLWlnbm9yZVxuICAgICAgICAgICAgICAgIGNvbnN0IGVuZERhdGU6IERhdGUgPSBlbmQgaW5zdGFuY2VvZiBEYXRlID8gZW5kIDogbmV3IERhdGUoZW5kIGFzIHN0cmluZyk7XG5cbiAgICAgICAgICAgICAgICBpZiAoaXNOYU4oc3RhcnREYXRlLmdldFRpbWUoKSkgfHwgaXNOYU4oZW5kRGF0ZS5nZXRUaW1lKCkpKSB7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBudWxsOyAvLyBHZcOnZXJzaXogdGFyaWhsZXIgYXlyxLEgdmFsaWRhc3lvbmxhIGtvbnRyb2wgZWRpbGlyXG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgaWYgKHN0YXJ0RGF0ZSA+PSBlbmREYXRlKSB7XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBtZXNzYWdlO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVFI6IFNhecSxIGFyYWzEscSfxLEgdmFsaWRhc3lvbnUgKG1pbiA8IG1heCkuXG4gICAgICogRU46IE51bWJlciByYW5nZSB2YWxpZGF0aW9uIChtaW4gPCBtYXgpLlxuICAgICAqL1xuICAgIG51bWJlclJhbmdlPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBtaW5GaWVsZDoga2V5b2YgVCxcbiAgICAgICAgbWF4RmllbGQ6IGtleW9mIFQsXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdNaW5pbXVtIGRlxJ9lciBtYWtzaW11bSBkZcSfZXJkZW4ga8O8w6fDvGsgb2xtYWzEsWTEsXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgJHtTdHJpbmcobWluRmllbGQpfV8ke1N0cmluZyhtYXhGaWVsZCl9X251bWJlclJhbmdlYCxcbiAgICAgICAgICAgIGRlcGVuZHNPbjogW21pbkZpZWxkLCBtYXhGaWVsZF0sXG4gICAgICAgICAgICBlcnJvckZpZWxkczogW21heEZpZWxkXSxcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgbWluID0gdmFsdWVzW21pbkZpZWxkXSBhcyBudW1iZXIgfCBudWxsIHwgdW5kZWZpbmVkO1xuICAgICAgICAgICAgICAgIGNvbnN0IG1heCA9IHZhbHVlc1ttYXhGaWVsZF0gYXMgbnVtYmVyIHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuICAgICAgICAgICAgICAgIGlmIChtaW4gPT0gbnVsbCB8fCBtYXggPT0gbnVsbCkgcmV0dXJuIG51bGw7XG5cbiAgICAgICAgICAgICAgICBpZiAobWluID49IG1heCkge1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gbWVzc2FnZTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFRSOiBFbiBheiBiaXJpbmluIGRvbHUgb2xtYXPEsSBnZXJla3RpxJ9pbmkga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgdGhhdCBhdCBsZWFzdCBvbmUgZmllbGQgaXMgZmlsbGVkLlxuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogQ3Jvc3NWYWxpZGF0b3JzLmF0TGVhc3RPbmUoWydwaG9uZScsICdlbWFpbCddLCAnVGVsZWZvbiB2ZXlhIGUtcG9zdGEgZ2lyaWxtZWxpZGlyJylcbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBhdExlYXN0T25lPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBmaWVsZHM6IChrZXlvZiBUKVtdLFxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnRW4gYXogYmlyIGFsYW4gZG9sZHVydWxtYWzEsWTEsXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgYXRMZWFzdE9uZV8ke2ZpZWxkcy5qb2luKCdfJyl9YCxcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBoYXNWYWx1ZSA9IGZpZWxkcy5zb21lKGZpZWxkID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFsID0gdmFsdWVzW2ZpZWxkXTtcbiAgICAgICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJykgcmV0dXJuIHZhbC50cmltKCkubGVuZ3RoID4gMDtcbiAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSkgcmV0dXJuIHZhbC5sZW5ndGggPiAwO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgICAgIHJldHVybiBoYXNWYWx1ZSA/IG51bGwgOiBtZXNzYWdlO1xuICAgICAgICAgICAgfVxuICAgICAgICB9O1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBUUjogVMO8bSBhbGFubGFyxLFuIGRvbHUgb2xtYXPEsSBnZXJla3RpxJ9pbmkga29udHJvbCBlZGVyLlxuICAgICAqIEVOOiBDaGVja3MgdGhhdCBhbGwgZmllbGRzIGFyZSBmaWxsZWQuXG4gICAgICovXG4gICAgYWxsUmVxdWlyZWQ8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXG4gICAgICAgIGZpZWxkczogKGtleW9mIFQpW10sXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdUw7xtIGFsYW5sYXIgZG9sZHVydWxtYWzEsWTEsXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgYWxsUmVxdWlyZWRfJHtmaWVsZHMuam9pbignXycpfWAsXG4gICAgICAgICAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgYWxsRmlsbGVkID0gZmllbGRzLmV2ZXJ5KGZpZWxkID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFsID0gdmFsdWVzW2ZpZWxkXTtcbiAgICAgICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJykgcmV0dXJuIHZhbC50cmltKCkubGVuZ3RoID4gMDtcbiAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSkgcmV0dXJuIHZhbC5sZW5ndGggPiAwO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcblxuICAgICAgICAgICAgICAgIHJldHVybiBhbGxGaWxsZWQgPyBudWxsIDogbWVzc2FnZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVFI6IE11dHVhbCBleGNsdXNpb24gLSBzYWRlY2UgYmlyaSBkb2x1IG9sYWJpbGlyLlxuICAgICAqIEVOOiBNdXR1YWwgZXhjbHVzaW9uIC0gb25seSBvbmUgY2FuIGJlIGZpbGxlZC5cbiAgICAgKi9cbiAgICBtdXR1YWxseUV4Y2x1c2l2ZTxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcbiAgICAgICAgZmllbGRzOiAoa2V5b2YgVClbXSxcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0J1IGFsYW5sYXJkYW4gc2FkZWNlIGJpcmkgZG9sZHVydWxhYmlsaXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgbXV0dWFsbHlFeGNsdXNpdmVfJHtmaWVsZHMuam9pbignXycpfWAsXG4gICAgICAgICAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XG4gICAgICAgICAgICAgICAgY29uc3QgZmlsbGVkQ291bnQgPSBmaWVsZHMuZmlsdGVyKGZpZWxkID0+IHtcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFsID0gdmFsdWVzW2ZpZWxkXTtcbiAgICAgICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJykgcmV0dXJuIHZhbC50cmltKCkubGVuZ3RoID4gMDtcbiAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSkgcmV0dXJuIHZhbC5sZW5ndGggPiAwO1xuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KS5sZW5ndGg7XG5cbiAgICAgICAgICAgICAgICByZXR1cm4gZmlsbGVkQ291bnQgPiAxID8gbWVzc2FnZSA6IG51bGw7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFRSOiBLb8WfdWxsdSB6b3J1bmx1bHVrIC0gYmlyIGFsYW4gZG9sdXlzYSBkacSfZXJpIGRlIHpvcnVubHUuXG4gICAgICogRU46IENvbmRpdGlvbmFsIHJlcXVpcmVtZW50IC0gaWYgb25lIGZpZWxkIGlzIGZpbGxlZCwgYW5vdGhlciBpcyByZXF1aXJlZC5cbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIENyb3NzVmFsaWRhdG9ycy5yZXF1aXJlZElmKCdoYXNDb21wYW55JywgdHJ1ZSwgJ2NvbXBhbnlOYW1lJywgJ8WeaXJrZXQgYWTEsSB6b3J1bmx1ZHVyJylcbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICByZXF1aXJlZElmPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICB0cmlnZ2VyRmllbGQ6IGtleW9mIFQsXG4gICAgICAgIHRyaWdnZXJWYWx1ZTogdW5rbm93bixcbiAgICAgICAgcmVxdWlyZWRGaWVsZDoga2V5b2YgVCxcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0J1IGFsYW4gem9ydW5sdWR1cidcbiAgICApOiBDcm9zc0ZpZWxkVmFsaWRhdG9yRGVmPFQ+IHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgIG5hbWU6IGByZXF1aXJlZElmXyR7U3RyaW5nKHRyaWdnZXJGaWVsZCl9XyR7U3RyaW5nKHJlcXVpcmVkRmllbGQpfWAsXG4gICAgICAgICAgICBkZXBlbmRzT246IFt0cmlnZ2VyRmllbGQsIHJlcXVpcmVkRmllbGRdLFxuICAgICAgICAgICAgZXJyb3JGaWVsZHM6IFtyZXF1aXJlZEZpZWxkXSxcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XG4gICAgICAgICAgICAgICAgaWYgKHZhbHVlc1t0cmlnZ2VyRmllbGRdICE9PSB0cmlnZ2VyVmFsdWUpIHtcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7IC8vIEtvxZ91bCBzYcSfbGFubWFkxLF5c2EgdmFsaWRcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICBjb25zdCB2YWwgPSB2YWx1ZXNbcmVxdWlyZWRGaWVsZF07XG4gICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gbWVzc2FnZTtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbCA9PT0gJ3N0cmluZycgJiYgdmFsLnRyaW0oKS5sZW5ndGggPT09IDApIHJldHVybiBtZXNzYWdlO1xuICAgICAgICAgICAgICAgIGlmIChBcnJheS5pc0FycmF5KHZhbCkgJiYgdmFsLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG1lc3NhZ2U7XG5cbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVFI6IEtvxZ91bGx1IHpvcnVubHVsdWsgLSBmb25rc2l5b24gaWxlLlxuICAgICAqIEVOOiBDb25kaXRpb25hbCByZXF1aXJlbWVudCAtIHdpdGggZnVuY3Rpb24uXG4gICAgICovXG4gICAgcmVxdWlyZWRXaGVuPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBjb25kaXRpb246ICh2YWx1ZXM6IFQpID0+IGJvb2xlYW4sXG4gICAgICAgIHJlcXVpcmVkRmllbGQ6IGtleW9mIFQsXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdCdSBhbGFuIHpvcnVubHVkdXInXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICBuYW1lOiBgcmVxdWlyZWRXaGVuXyR7U3RyaW5nKHJlcXVpcmVkRmllbGQpfWAsXG4gICAgICAgICAgICBkZXBlbmRzT246IFtyZXF1aXJlZEZpZWxkXSxcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBbcmVxdWlyZWRGaWVsZF0sXG4gICAgICAgICAgICB3aGVuOiBjb25kaXRpb24sXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xuICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHZhbHVlc1tyZXF1aXJlZEZpZWxkXTtcbiAgICAgICAgICAgICAgICBpZiAodmFsID09IG51bGwpIHJldHVybiBtZXNzYWdlO1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJyAmJiB2YWwudHJpbSgpLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG1lc3NhZ2U7XG4gICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSAmJiB2YWwubGVuZ3RoID09PSAwKSByZXR1cm4gbWVzc2FnZTtcblxuICAgICAgICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICAgICAgfVxuICAgICAgICB9O1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBUUjogVG9wbGFtIGRlxJ9lciBrb250cm9sw7wgKMO2cm46IHnDvHpkZWxlciB0b3BsYW3EsSAxMDAgb2xtYWzEsSkuXG4gICAgICogRU46IFN1bSB2YWxpZGF0aW9uIChlLmcuLCBwZXJjZW50YWdlcyBtdXN0IHN1bSB0byAxMDApLlxuICAgICAqL1xuICAgIHN1bUVxdWFsczxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcbiAgICAgICAgZmllbGRzOiAoa2V5b2YgVClbXSxcbiAgICAgICAgdGFyZ2V0U3VtOiBudW1iZXIsXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9IGBUb3BsYW0gJHt0YXJnZXRTdW19IG9sbWFsxLFkxLFyYFxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgbmFtZTogYHN1bUVxdWFsc18ke2ZpZWxkcy5qb2luKCdfJyl9YCxcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBzdW0gPSBmaWVsZHMucmVkdWNlKChhY2MsIGZpZWxkKSA9PiB7XG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHZhbHVlc1tmaWVsZF07XG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBhY2MgKyAodHlwZW9mIHZhbCA9PT0gJ251bWJlcicgPyB2YWwgOiAwKTtcbiAgICAgICAgICAgICAgICB9LCAwKTtcblxuICAgICAgICAgICAgICAgIHJldHVybiBNYXRoLmFicyhzdW0gLSB0YXJnZXRTdW0pIDwgMC4wMDAxID8gbnVsbCA6IG1lc3NhZ2U7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFRSOiBCZW56ZXJzaXpsaWsga29udHJvbMO8IC0gYWxhbmxhciBmYXJrbMSxIGRlxJ9lcmxlcmUgc2FoaXAgb2xtYWzEsS5cbiAgICAgKiBFTjogVW5pcXVlbmVzcyBjaGVjayAtIGZpZWxkcyBtdXN0IGhhdmUgZGlmZmVyZW50IHZhbHVlcy5cbiAgICAgKi9cbiAgICBhbGxEaWZmZXJlbnQ8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXG4gICAgICAgIGZpZWxkczogKGtleW9mIFQpW10sXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdUw7xtIGFsYW5sYXIgZmFya2zEsSBkZcSfZXJsZXJlIHNhaGlwIG9sbWFsxLFkxLFyJ1xuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgbmFtZTogYGFsbERpZmZlcmVudF8ke2ZpZWxkcy5qb2luKCdfJyl9YCxcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcbiAgICAgICAgICAgICAgICBjb25zdCBub25FbXB0eVZhbHVlcyA9IGZpZWxkc1xuICAgICAgICAgICAgICAgICAgICAubWFwKGYgPT4gdmFsdWVzW2ZdKVxuICAgICAgICAgICAgICAgICAgICAuZmlsdGVyKHYgPT4gdiAhPSBudWxsICYmIHYgIT09ICcnKTtcblxuICAgICAgICAgICAgICAgIGNvbnN0IHVuaXF1ZVZhbHVlcyA9IG5ldyBTZXQobm9uRW1wdHlWYWx1ZXMubWFwKHYgPT4gSlNPTi5zdHJpbmdpZnkodikpKTtcblxuICAgICAgICAgICAgICAgIHJldHVybiB1bmlxdWVWYWx1ZXMuc2l6ZSA9PT0gbm9uRW1wdHlWYWx1ZXMubGVuZ3RoID8gbnVsbCA6IG1lc3NhZ2U7XG4gICAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFRSOiBDdXN0b20gdmFsaWRhdG9yIG9sdcWfdHVybWEgeWFyZMSxbWPEsXPEsS5cbiAgICAgKiBFTjogQ3VzdG9tIHZhbGlkYXRvciBjcmVhdGlvbiBoZWxwZXIuXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiBDcm9zc1ZhbGlkYXRvcnMuY3VzdG9tKFxuICAgICAqICAgJ2FnZUNoZWNrJyxcbiAgICAgKiAgIFsnYmlydGhEYXRlJywgJ2xpY2Vuc2VEYXRlJ10sXG4gICAgICogICAodmFsdWVzKSA9PiB7XG4gICAgICogICAgIGNvbnN0IGJpcnRoID0gbmV3IERhdGUodmFsdWVzLmJpcnRoRGF0ZSk7XG4gICAgICogICAgIGNvbnN0IGxpY2Vuc2UgPSBuZXcgRGF0ZSh2YWx1ZXMubGljZW5zZURhdGUpO1xuICAgICAqICAgICBjb25zdCBhZ2VBdExpY2Vuc2UgPSAobGljZW5zZS5nZXRUaW1lKCkgLSBiaXJ0aC5nZXRUaW1lKCkpIC8gKDM2NS4yNSAqIDI0ICogNjAgKiA2MCAqIDEwMDApO1xuICAgICAqICAgICByZXR1cm4gYWdlQXRMaWNlbnNlIDwgMTggPyAnRWhsaXlldCB5YcWfxLEgZW4gYXogMTggb2xtYWzEsWTEsXInIDogbnVsbDtcbiAgICAgKiAgIH1cbiAgICAgKiApXG4gICAgICogYGBgXG4gICAgICovXG4gICAgY3VzdG9tPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxuICAgICAgICBuYW1lOiBzdHJpbmcsXG4gICAgICAgIGRlcGVuZHNPbjogKGtleW9mIFQpW10sXG4gICAgICAgIHZhbGlkYXRlOiBDcm9zc1ZhbGlkYXRvckZuPFQ+LFxuICAgICAgICBvcHRpb25zOiB7XG4gICAgICAgICAgICBlcnJvckZpZWxkcz86IChrZXlvZiBUKVtdO1xuICAgICAgICAgICAgd2hlbj86ICh2YWx1ZXM6IFQpID0+IGJvb2xlYW47XG4gICAgICAgIH0gPSB7fVxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgbmFtZSxcbiAgICAgICAgICAgIGRlcGVuZHNPbixcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBvcHRpb25zLmVycm9yRmllbGRzLFxuICAgICAgICAgICAgd2hlbjogb3B0aW9ucy53aGVuLFxuICAgICAgICAgICAgdmFsaWRhdGVcbiAgICAgICAgfTtcbiAgICB9XG59O1xuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IENyb3NzIFZhbGlkYXRpb24gUnVubmVyXG4vLyBFTjogQ3Jvc3MgVmFsaWRhdGlvbiBSdW5uZXJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IENyb3NzLWZpZWxkIHZhbGlkYXN5b25sYXLEsW7EsSDDp2FsxLHFn3TEsXJhbiB5YXJkxLFtY8SxIHPEsW7EsWYuXG4gKiBFTjogSGVscGVyIGNsYXNzIHRoYXQgcnVucyBjcm9zcy1maWVsZCB2YWxpZGF0aW9ucy5cbiAqL1xuZXhwb3J0IGNsYXNzIENyb3NzVmFsaWRhdGlvblJ1bm5lcjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XG4gICAgY29uc3RydWN0b3IoXG4gICAgICAgIHByaXZhdGUgcmVhZG9ubHkgdmFsaWRhdG9yczogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPltdXG4gICAgKSB7fVxuXG4gICAgLyoqXG4gICAgICogVFI6IFTDvG0gY3Jvc3MtZmllbGQgdmFsaWRhc3lvbmxhcsSxbsSxIMOnYWzEscWfdMSxcsSxci5cbiAgICAgKiBFTjogUnVucyBhbGwgY3Jvc3MtZmllbGQgdmFsaWRhdGlvbnMuXG4gICAgICovXG4gICAgdmFsaWRhdGUodmFsdWVzOiBUKTogQ3Jvc3NWYWxpZGF0aW9uUmVzdWx0IHtcbiAgICAgICAgY29uc3QgZXJyb3JzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gICAgICAgIGxldCB2YWxpZCA9IHRydWU7XG5cbiAgICAgICAgZm9yIChjb25zdCB2YWxpZGF0b3Igb2YgdGhpcy52YWxpZGF0b3JzKSB7XG4gICAgICAgICAgICAvLyBDb25kaXRpb25hbCBjaGVja1xuICAgICAgICAgICAgaWYgKHZhbGlkYXRvci53aGVuICYmICF2YWxpZGF0b3Iud2hlbih2YWx1ZXMpKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGNvbnN0IGVycm9yID0gdmFsaWRhdG9yLnZhbGlkYXRlKHZhbHVlcyk7XG4gICAgICAgICAgICBpZiAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgICB2YWxpZCA9IGZhbHNlO1xuICAgICAgICAgICAgICAgIGVycm9yc1t2YWxpZGF0b3IubmFtZV0gPSBlcnJvcjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7IHZhbGlkLCBlcnJvcnMgfTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogQmVsaXJsaSBhbGFubGFyYSBhaXQgdmFsaWRhc3lvbmxhcsSxIMOnYWzEscWfdMSxcsSxci5cbiAgICAgKiBFTjogUnVucyB2YWxpZGF0aW9ucyBmb3Igc3BlY2lmaWMgZmllbGRzLlxuICAgICAqL1xuICAgIHZhbGlkYXRlRmllbGRzKHZhbHVlczogVCwgY2hhbmdlZEZpZWxkczogKGtleW9mIFQpW10pOiBDcm9zc1ZhbGlkYXRpb25SZXN1bHQge1xuICAgICAgICBjb25zdCBlcnJvcnM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgICAgICAgbGV0IHZhbGlkID0gdHJ1ZTtcblxuICAgICAgICBmb3IgKGNvbnN0IHZhbGlkYXRvciBvZiB0aGlzLnZhbGlkYXRvcnMpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoaXMgdmFsaWRhdG9yIGRlcGVuZHMgb24gYW55IG9mIHRoZSBjaGFuZ2VkIGZpZWxkc1xuICAgICAgICAgICAgY29uc3QgaXNBZmZlY3RlZCA9IHZhbGlkYXRvci5kZXBlbmRzT24uc29tZShmID0+IGNoYW5nZWRGaWVsZHMuaW5jbHVkZXMoZikpO1xuICAgICAgICAgICAgaWYgKCFpc0FmZmVjdGVkKSBjb250aW51ZTtcblxuICAgICAgICAgICAgLy8gQ29uZGl0aW9uYWwgY2hlY2tcbiAgICAgICAgICAgIGlmICh2YWxpZGF0b3Iud2hlbiAmJiAhdmFsaWRhdG9yLndoZW4odmFsdWVzKSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBjb25zdCBlcnJvciA9IHZhbGlkYXRvci52YWxpZGF0ZSh2YWx1ZXMpO1xuICAgICAgICAgICAgaWYgKGVycm9yKSB7XG4gICAgICAgICAgICAgICAgdmFsaWQgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICBlcnJvcnNbdmFsaWRhdG9yLm5hbWVdID0gZXJyb3I7XG4gICAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4geyB2YWxpZCwgZXJyb3JzIH07XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFZhbGlkYXRvciBsaXN0ZXNpbmUgeWVuaSB2YWxpZGF0b3IgZWtsZXIuXG4gICAgICogRU46IEFkZHMgbmV3IHZhbGlkYXRvciB0byB0aGUgbGlzdC5cbiAgICAgKi9cbiAgICBhZGRWYWxpZGF0b3IodmFsaWRhdG9yOiBDcm9zc0ZpZWxkVmFsaWRhdG9yRGVmPFQ+KTogdm9pZCB7XG4gICAgICAgIHRoaXMudmFsaWRhdG9ycy5wdXNoKHZhbGlkYXRvcik7XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IFZhbGlkYXRvcifEsSBpc2ltbGUga2FsZMSxcsSxci5cbiAgICAgKiBFTjogUmVtb3ZlcyB2YWxpZGF0b3IgYnkgbmFtZS5cbiAgICAgKi9cbiAgICByZW1vdmVWYWxpZGF0b3IobmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy52YWxpZGF0b3JzLmZpbmRJbmRleCh2ID0+IHYubmFtZSA9PT0gbmFtZSk7XG4gICAgICAgIGlmIChpbmRleCA+IC0xKSB7XG4gICAgICAgICAgICB0aGlzLnZhbGlkYXRvcnMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG59XG5cbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBUUjogRXhwb3J0c1xuLy8gRU46IEV4cG9ydHNcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbmV4cG9ydCB0eXBlIHsgQ3Jvc3NGaWVsZFZhbGlkYXRvciB9IGZyb20gJy4vZm9ybS1zdGF0ZSc7XG4iXX0=