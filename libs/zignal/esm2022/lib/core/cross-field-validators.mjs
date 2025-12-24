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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY3Jvc3MtZmllbGQtdmFsaWRhdG9ycy5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9jcm9zcy1maWVsZC12YWxpZGF0b3JzLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBOzs7Ozs7Ozs7O0dBVUc7QUE4REgsZ0ZBQWdGO0FBQ2hGLDRDQUE0QztBQUM1QyxpREFBaUQ7QUFDakQsZ0ZBQWdGO0FBRWhGOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLGVBQWUsR0FBRztJQUMzQjs7Ozs7Ozs7T0FRRztJQUNILFdBQVcsQ0FDUCxNQUFlLEVBQ2YsTUFBZSxFQUNmLFVBQWtCLG9CQUFvQjtRQUV0QyxPQUFPO1lBQ0gsSUFBSSxFQUFFLEdBQUcsTUFBTSxDQUFDLE1BQU0sQ0FBQyxJQUFJLE1BQU0sQ0FBQyxNQUFNLENBQUMsUUFBUTtZQUNqRCxTQUFTLEVBQUUsQ0FBQyxNQUFNLEVBQUUsTUFBTSxDQUFDO1lBQzNCLFdBQVcsRUFBRSxDQUFDLE1BQU0sQ0FBQztZQUNyQixRQUFRLEVBQUUsQ0FBQyxNQUFNLEVBQUUsRUFBRTtnQkFDakIsSUFBSSxNQUFNLENBQUMsTUFBTSxDQUFDLEtBQUssTUFBTSxDQUFDLE1BQU0sQ0FBQyxFQUFFLENBQUM7b0JBQ3BDLE9BQU8sT0FBTyxDQUFDO2dCQUNuQixDQUFDO2dCQUNELE9BQU8sSUFBSSxDQUFDO1lBQ2hCLENBQUM7U0FDSixDQUFDO0lBQ04sQ0FBQztJQUVEOzs7T0FHRztJQUNILGFBQWEsQ0FDVCxnQkFBeUIsVUFBcUIsRUFDOUMsZUFBd0IsaUJBQTRCLEVBQ3BELFVBQWtCLHFCQUFxQjtRQUV2QyxPQUFPLElBQUksQ0FBQyxXQUFXLENBQUMsYUFBYSxFQUFFLFlBQVksRUFBRSxPQUFPLENBQUMsQ0FBQztJQUNsRSxDQUFDO0lBRUQ7OztPQUdHO0lBQ0gsVUFBVSxDQUNOLGFBQXNCLE9BQWtCLEVBQ3hDLGVBQXdCLGNBQXlCLEVBQ2pELFVBQWtCLDhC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RUQsTUFBTSxLQUFLLEdBQUcsU0FBUyxDQUFDLFFBQVEsQ0FBQyxNQUFNLENBQUMsQ0FBQztZQUN6QyxJQUFJLEtBQUssRUFBRSxDQUFDO2dCQUNSLEtBQUssR0FBRyxLQUFLLENBQUM7Z0JBQ2QsTUFBTSxDQUFDLFNBQVMsQ0FBQyxJQUFJLENBQUMsR0FBRyxLQUFLLENBQUM7WUFDbkMsQ0FBQztRQUNMLENBQUM7UUFFRCxPQUFPLEVBQUUsS0FBSyxFQUFFLE1BQU0sRUFBRSxDQUFDO0lBQzdCLENBQUM7SUFFRDs7O09BR0c7SUFDSCxZQUFZLENBQUMsU0FBb0M7UUFDN0MsSUFBSSxDQUFDLFVBQVUsQ0FBQyxJQUFJLENBQUMsU0FBUyxDQUFDLENBQUM7SUFDcEMsQ0FBQztJQUVEOzs7T0FHRztJQUNILGVBQWUsQ0FBQyxJQUFZO1FBQ3hCLE1BQU0sS0FBSyxHQUFHLElBQUksQ0FBQyxVQUFVLENBQUMsU0FBUyxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsQ0FBQyxDQUFDLElBQUksS0FBSyxJQUFJLENBQUMsQ0FBQztRQUM5RCxJQUFJLEtBQUssR0FBRyxDQUFDLENBQUMsRUFBRSxDQUFDO1lBQ2IsSUFBSSxDQUFDLFVBQVUsQ0FBQyxNQUFNLENBQUMsS0FBSyxFQUFFLENBQUMsQ0FBQyxDQUFDO1lBQ2pDLE9BQU8sSUFBSSxDQUFDO1FBQ2hCLENBQUM7UUFDRCxPQUFPLEtBQUssQ0FBQztJQUNqQixDQUFDO0NBQ0oiLCJzb3VyY2VzQ29udGVudCI6WyIvKipcclxuICogQGZpbGVvdmVydmlld1xyXG4gKiBUUjogQ3Jvc3MtZmllbGQgKGFsYW5sYXIgYXJhc8SxKSB2YWxpZGFzeW9uIHNpc3RlbWkuXHJcbiAqIEJpcmRlbiBmYXpsYSBhbGFuxLEgacOnZXJlbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLFuxLEgdGFuxLFtbGFyLlxyXG4gKlxyXG4gKiBFTjogQ3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBzeXN0ZW0uXHJcbiAqIERlZmluZXMgdmFsaWRhdGlvbiBydWxlcyBpbnZvbHZpbmcgbXVsdGlwbGUgZmllbGRzLlxyXG4gKlxyXG4gKiBAYXV0aG9yIEFobWV0IEFMVFVOIDxhaG1ldC5hbHR1bjYwQGdtYWlsLmNvbT5cclxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcclxuICovXHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogVHlwZXMgJiBJbnRlcmZhY2VzXHJcbi8vIEVOOiBUeXBlcyAmIEludGVyZmFjZXNcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbmltcG9ydCB7Rm9ybURhdGFUeXBlfSBmcm9tIFwiLi9mb3JtLXN0YXRlXCI7XHJcblxyXG4vKipcclxuICogVFI6IENyb3NzLWZpZWxkIHZhbGlkYXRvciBzb251Y3UuXHJcbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgcmVzdWx0LlxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBDcm9zc1ZhbGlkYXRpb25SZXN1bHQge1xyXG4gICAgdmFsaWQ6IGJvb2xlYW47XHJcbiAgICBlcnJvcnM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogQ3Jvc3MtZmllbGQgdmFsaWRhdG9yIGZvbmtzaXlvbnUuXHJcbiAqIEVOOiBDcm9zcy1maWVsZCB2YWxpZGF0b3IgZnVuY3Rpb24uXHJcbiAqL1xyXG5leHBvcnQgdHlwZSBDcm9zc1ZhbGlkYXRvckZuPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+ID0gKFxyXG4gICAgdmFsdWVzOiBUXHJcbikgPT4gc3RyaW5nIHwgbnVsbDtcclxuXHJcbi8qKlxyXG4gKiBUUjogR2VsacWfbWnFnyBjcm9zcy1maWVsZCB2YWxpZGF0b3IgdGFuxLFtxLEuXHJcbiAqIEVOOiBBZHZhbmNlZCBjcm9zcy1maWVsZCB2YWxpZGF0b3IgZGVmaW5pdGlvbi5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWYWxpZGF0b3InxLFuIGJlbnplcnNpeiBhZMSxLlxyXG4gICAgICogRU46IFVuaXF1ZSBuYW1lIG9mIHRoZSB2YWxpZGF0b3IuXHJcbiAgICAgKi9cclxuICAgIG5hbWU6IHN0cmluZztcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBIYXRhIG1lc2FqxLFuxLFuIGF0YW5hY2HEn8SxIGFsYW5sYXIgKG9wc2l5b25lbCkuXHJcbiAgICAgKiBFTjogRmllbGRzIHRvIGF0dGFjaCBlcnJvciBtZXNzYWdlIHRvIChvcHRpb25hbCkuXHJcbiAgICAgKi9cclxuICAgIGVycm9yRmllbGRzPzogKGtleW9mIFQpW107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQnUgdmFsaWRhdG9yJ8SxbiBiYcSfbMSxIG9sZHXEn3UgYWxhbmxhci5cclxuICAgICAqIEVOOiBGaWVsZHMgdGhpcyB2YWxpZGF0b3IgZGVwZW5kcyBvbi5cclxuICAgICAqL1xyXG4gICAgZGVwZW5kc09uOiAoa2V5b2YgVClbXTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBWYWxpZGFzeW9uIGZvbmtzaXlvbnUuXHJcbiAgICAgKiBFTjogVmFsaWRhdGlvbiBmdW5jdGlvbi5cclxuICAgICAqL1xyXG4gICAgdmFsaWRhdGU6IENyb3NzVmFsaWRhdG9yRm48VD47XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVmFsaWRhdG9yIGFrdGlmIG1pPyAoY29uZGl0aW9uYWwgdmFsaWRhdGlvbiBpw6dpbilcclxuICAgICAqIEVOOiBJcyB2YWxpZGF0b3IgYWN0aXZlPyAoZm9yIGNvbmRpdGlvbmFsIHZhbGlkYXRpb24pXHJcbiAgICAgKi9cclxuICAgIHdoZW4/OiAodmFsdWVzOiBUKSA9PiBib29sZWFuO1xyXG59XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogQ3Jvc3MgVmFsaWRhdG9ycyAtIEhhesSxciBWYWxpZGF0b3JsYXJcclxuLy8gRU46IENyb3NzIFZhbGlkYXRvcnMgLSBSZWFkeS10by11c2UgVmFsaWRhdG9yc1xyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG5cclxuLyoqXHJcbiAqIFRSOiBIYXrEsXIgY3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBwYXR0ZXJuJ2xlcmkuXHJcbiAqIEVOOiBSZWFkeS10by11c2UgY3Jvc3MtZmllbGQgdmFsaWRhdGlvbiBwYXR0ZXJucy5cclxuICovXHJcbmV4cG9ydCBjb25zdCBDcm9zc1ZhbGlkYXRvcnMgPSB7XHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsGtpIGFsYW7EsW4gZcWfbGXFn21lc2luaSBrb250cm9sIGVkZXIgKMO2cm46IMWfaWZyZSBvbmF5xLEpLlxyXG4gICAgICogRU46IENoZWNrcyBpZiB0d28gZmllbGRzIG1hdGNoIChlLmcuLCBwYXNzd29yZCBjb25maXJtYXRpb24pLlxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiBDcm9zc1ZhbGlkYXRvcnMuZmllbGRzTWF0Y2goJ3Bhc3N3b3JkJywgJ2NvbmZpcm1QYXNzd29yZCcsICfFnmlmcmVsZXIgZcWfbGXFn21peW9yJylcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBmaWVsZHNNYXRjaDxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICBmaWVsZDE6IGtleW9mIFQsXHJcbiAgICAgICAgZmllbGQyOiBrZXlvZiBULFxyXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdBbGFubGFyIGXFn2xlxZ9taXlvcidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGAke1N0cmluZyhmaWVsZDEpfV8ke1N0cmluZyhmaWVsZDIpfV9tYXRjaGAsXHJcbiAgICAgICAgICAgIGRlcGVuZHNPbjogW2ZpZWxkMSwgZmllbGQyXSxcclxuICAgICAgICAgICAgZXJyb3JGaWVsZHM6IFtmaWVsZDJdLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgaWYgKHZhbHVlc1tmaWVsZDFdICE9PSB2YWx1ZXNbZmllbGQyXSkge1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBtZXNzYWdlO1xyXG4gICAgICAgICAgICAgICAgfVxyXG4gICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDFnmlmcmUgZcWfbGXFn3Rpcm1lc2kgacOnaW4gw7Z6ZWwgdmFsaWRhdG9yLlxyXG4gICAgICogRU46IFNwZWNpYWwgdmFsaWRhdG9yIGZvciBwYXNzd29yZCBtYXRjaGluZy5cclxuICAgICAqL1xyXG4gICAgcGFzc3dvcmRNYXRjaDxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICBwYXNzd29yZEZpZWxkOiBrZXlvZiBUID0gJ3Bhc3N3b3JkJyBhcyBrZXlvZiBULFxyXG4gICAgICAgIGNvbmZpcm1GaWVsZDoga2V5b2YgVCA9ICdjb25maXJtUGFzc3dvcmQnIGFzIGtleW9mIFQsXHJcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ8WeaWZyZWxlciBlxZ9sZcWfbWl5b3InXHJcbiAgICApOiBDcm9zc0ZpZWxkVmFsaWRhdG9yRGVmPFQ+IHtcclxuICAgICAgICByZXR1cm4gdGhpcy5maWVsZHNNYXRjaChwYXNzd29yZEZpZWxkLCBjb25maXJtRmllbGQsIG1lc3NhZ2UpO1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBFbWFpbCBlxZ9sZcWfdGlybWVzaSBpw6dpbiDDtnplbCB2YWxpZGF0b3IuXHJcbiAgICAgKiBFTjogU3BlY2lhbCB2YWxpZGF0b3IgZm9yIGVtYWlsIG1hdGNoaW5nLlxyXG4gICAgICovXHJcbiAgICBlbWFpbE1hdGNoPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxyXG4gICAgICAgIGVtYWlsRmllbGQ6IGtleW9mIFQgPSAnZW1haWwnIGFzIGtleW9mIFQsXHJcbiAgICAgICAgY29uZmlybUZpZWxkOiBrZXlvZiBUID0gJ2NvbmZpcm1FbWFpbCcgYXMga2V5b2YgVCxcclxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnRS1wb3N0YSBhZHJlc2xlcmkgZcWfbGXFn21peW9yJ1xyXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XHJcbiAgICAgICAgcmV0dXJuIHRoaXMuZmllbGRzTWF0Y2goZW1haWxGaWVsZCwgY29uZmlybUZpZWxkLCBtZXNzYWdlKTtcclxuICAgIH0sXHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVGFyaWggYXJhbMSxxJ/EsSB2YWxpZGFzeW9udSAoYmHFn2xhbmfEscOnIDwgYml0acWfKS5cclxuICAgICAqIEVOOiBEYXRlIHJhbmdlIHZhbGlkYXRpb24gKHN0YXJ0IDwgZW5kKS5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogQ3Jvc3NWYWxpZGF0b3JzLmRhdGVSYW5nZSgnc3RhcnREYXRlJywgJ2VuZERhdGUnLCAnQmHFn2xhbmfEscOnIHRhcmloaSBiaXRpxZ8gdGFyaWhpbmRlbiDDtm5jZSBvbG1hbMSxJylcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBkYXRlUmFuZ2U8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICAgICAgc3RhcnRGaWVsZDoga2V5b2YgVCxcclxuICAgICAgICBlbmRGaWVsZDoga2V5b2YgVCxcclxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnQmHFn2xhbmfEscOnIHRhcmloaSBiaXRpxZ8gdGFyaWhpbmRlbiDDtm5jZSBvbG1hbMSxZMSxcidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGAke1N0cmluZyhzdGFydEZpZWxkKX1fJHtTdHJpbmcoZW5kRmllbGQpfV9kYXRlUmFuZ2VgLFxyXG4gICAgICAgICAgICBkZXBlbmRzT246IFtzdGFydEZpZWxkLCBlbmRGaWVsZF0sXHJcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBbZW5kRmllbGRdLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgc3RhcnQgPSB2YWx1ZXNbc3RhcnRGaWVsZF07XHJcbiAgICAgICAgICAgICAgICBjb25zdCBlbmQgPSB2YWx1ZXNbZW5kRmllbGRdO1xyXG5cclxuICAgICAgICAgICAgICAgIGlmICghc3RhcnQgfHwgIWVuZCkgcmV0dXJuIG51bGw7IC8vIEJvxZ8gZGXEn2VybGVyIHZhbGlkXHJcblxyXG4gICAgICAgICAgICAgICAgLy8gQHRzLWlnbm9yZVxyXG4gICAgICAgICAgICAgICAgY29uc3Qgc3RhcnREYXRlOiBEYXRlID0gc3RhcnQgaW5zdGFuY2VvZiBEYXRlID8gc3RhcnQgOiBuZXcgRGF0ZShzdGFydCBhcyBzdHJpbmcpO1xyXG4gICAgICAgICAgICAgICAgLy8gQHRzLWlnbm9yZVxyXG4gICAgICAgICAgICAgICAgY29uc3QgZW5kRGF0ZTogRGF0ZSA9IGVuZCBpbnN0YW5jZW9mIERhdGUgPyBlbmQgOiBuZXcgRGF0ZShlbmQgYXMgc3RyaW5nKTtcclxuXHJcbiAgICAgICAgICAgICAgICBpZiAoaXNOYU4oc3RhcnREYXRlLmdldFRpbWUoKSkgfHwgaXNOYU4oZW5kRGF0ZS5nZXRUaW1lKCkpKSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIG51bGw7IC8vIEdlw6dlcnNpeiB0YXJpaGxlciBheXLEsSB2YWxpZGFzeW9ubGEga29udHJvbCBlZGlsaXJcclxuICAgICAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgICAgICBpZiAoc3RhcnREYXRlID49IGVuZERhdGUpIHtcclxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gbWVzc2FnZTtcclxuICAgICAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfTtcclxuICAgIH0sXHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogU2F5xLEgYXJhbMSxxJ/EsSB2YWxpZGFzeW9udSAobWluIDwgbWF4KS5cclxuICAgICAqIEVOOiBOdW1iZXIgcmFuZ2UgdmFsaWRhdGlvbiAobWluIDwgbWF4KS5cclxuICAgICAqL1xyXG4gICAgbnVtYmVyUmFuZ2U8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICAgICAgbWluRmllbGQ6IGtleW9mIFQsXHJcbiAgICAgICAgbWF4RmllbGQ6IGtleW9mIFQsXHJcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ01pbmltdW0gZGXEn2VyIG1ha3NpbXVtIGRlxJ9lcmRlbiBrw7zDp8O8ayBvbG1hbMSxZMSxcidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGAke1N0cmluZyhtaW5GaWVsZCl9XyR7U3RyaW5nKG1heEZpZWxkKX1fbnVtYmVyUmFuZ2VgLFxyXG4gICAgICAgICAgICBkZXBlbmRzT246IFttaW5GaWVsZCwgbWF4RmllbGRdLFxyXG4gICAgICAgICAgICBlcnJvckZpZWxkczogW21heEZpZWxkXSxcclxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IG1pbiA9IHZhbHVlc1ttaW5GaWVsZF0gYXMgbnVtYmVyIHwgbnVsbCB8IHVuZGVmaW5lZDtcclxuICAgICAgICAgICAgICAgIGNvbnN0IG1heCA9IHZhbHVlc1ttYXhGaWVsZF0gYXMgbnVtYmVyIHwgbnVsbCB8IHVuZGVmaW5lZDtcclxuXHJcbiAgICAgICAgICAgICAgICBpZiAobWluID09IG51bGwgfHwgbWF4ID09IG51bGwpIHJldHVybiBudWxsO1xyXG5cclxuICAgICAgICAgICAgICAgIGlmIChtaW4gPj0gbWF4KSB7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIG1lc3NhZ2U7XHJcbiAgICAgICAgICAgICAgICB9XHJcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH07XHJcbiAgICB9LFxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEVuIGF6IGJpcmluaW4gZG9sdSBvbG1hc8SxIGdlcmVrdGnEn2luaSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIHRoYXQgYXQgbGVhc3Qgb25lIGZpZWxkIGlzIGZpbGxlZC5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogQ3Jvc3NWYWxpZGF0b3JzLmF0TGVhc3RPbmUoWydwaG9uZScsICdlbWFpbCddLCAnVGVsZWZvbiB2ZXlhIGUtcG9zdGEgZ2lyaWxtZWxpZGlyJylcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBhdExlYXN0T25lPFQgZXh0ZW5kcyBGb3JtRGF0YVR5cGU+KFxyXG4gICAgICAgIGZpZWxkczogKGtleW9mIFQpW10sXHJcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0VuIGF6IGJpciBhbGFuIGRvbGR1cnVsbWFsxLFkxLFyJ1xyXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgbmFtZTogYGF0TGVhc3RPbmVfJHtmaWVsZHMuam9pbignXycpfWAsXHJcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgaGFzVmFsdWUgPSBmaWVsZHMuc29tZShmaWVsZCA9PiB7XHJcbiAgICAgICAgICAgICAgICAgICAgY29uc3QgdmFsID0gdmFsdWVzW2ZpZWxkXTtcclxuICAgICAgICAgICAgICAgICAgICBpZiAodmFsID09IG51bGwpIHJldHVybiBmYWxzZTtcclxuICAgICAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbCA9PT0gJ3N0cmluZycpIHJldHVybiB2YWwudHJpbSgpLmxlbmd0aCA+IDA7XHJcbiAgICAgICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSkgcmV0dXJuIHZhbC5sZW5ndGggPiAwO1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiB0cnVlO1xyXG4gICAgICAgICAgICAgICAgfSk7XHJcblxyXG4gICAgICAgICAgICAgICAgcmV0dXJuIGhhc1ZhbHVlID8gbnVsbCA6IG1lc3NhZ2U7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUw7xtIGFsYW5sYXLEsW4gZG9sdSBvbG1hc8SxIGdlcmVrdGnEn2luaSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIHRoYXQgYWxsIGZpZWxkcyBhcmUgZmlsbGVkLlxyXG4gICAgICovXHJcbiAgICBhbGxSZXF1aXJlZDxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICBmaWVsZHM6IChrZXlvZiBUKVtdLFxyXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdUw7xtIGFsYW5sYXIgZG9sZHVydWxtYWzEsWTEsXInXHJcbiAgICApOiBDcm9zc0ZpZWxkVmFsaWRhdG9yRGVmPFQ+IHtcclxuICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICBuYW1lOiBgYWxsUmVxdWlyZWRfJHtmaWVsZHMuam9pbignXycpfWAsXHJcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3QgYWxsRmlsbGVkID0gZmllbGRzLmV2ZXJ5KGZpZWxkID0+IHtcclxuICAgICAgICAgICAgICAgICAgICBjb25zdCB2YWwgPSB2YWx1ZXNbZmllbGRdO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmICh2YWwgPT0gbnVsbCkgcmV0dXJuIGZhbHNlO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJykgcmV0dXJuIHZhbC50cmltKCkubGVuZ3RoID4gMDtcclxuICAgICAgICAgICAgICAgICAgICBpZiAoQXJyYXkuaXNBcnJheSh2YWwpKSByZXR1cm4gdmFsLmxlbmd0aCA+IDA7XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIHRydWU7XHJcbiAgICAgICAgICAgICAgICB9KTtcclxuXHJcbiAgICAgICAgICAgICAgICByZXR1cm4gYWxsRmlsbGVkID8gbnVsbCA6IG1lc3NhZ2U7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNdXR1YWwgZXhjbHVzaW9uIC0gc2FkZWNlIGJpcmkgZG9sdSBvbGFiaWxpci5cclxuICAgICAqIEVOOiBNdXR1YWwgZXhjbHVzaW9uIC0gb25seSBvbmUgY2FuIGJlIGZpbGxlZC5cclxuICAgICAqL1xyXG4gICAgbXV0dWFsbHlFeGNsdXNpdmU8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICAgICAgZmllbGRzOiAoa2V5b2YgVClbXSxcclxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSAnQnUgYWxhbmxhcmRhbiBzYWRlY2UgYmlyaSBkb2xkdXJ1bGFiaWxpcidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGBtdXR1YWxseUV4Y2x1c2l2ZV8ke2ZpZWxkcy5qb2luKCdfJyl9YCxcclxuICAgICAgICAgICAgZGVwZW5kc09uOiBmaWVsZHMsXHJcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBmaWxsZWRDb3VudCA9IGZpZWxkcy5maWx0ZXIoZmllbGQgPT4ge1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHZhbHVlc1tmaWVsZF07XHJcbiAgICAgICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gZmFsc2U7XHJcbiAgICAgICAgICAgICAgICAgICAgaWYgKHR5cGVvZiB2YWwgPT09ICdzdHJpbmcnKSByZXR1cm4gdmFsLnRyaW0oKS5sZW5ndGggPiAwO1xyXG4gICAgICAgICAgICAgICAgICAgIGlmIChBcnJheS5pc0FycmF5KHZhbCkpIHJldHVybiB2YWwubGVuZ3RoID4gMDtcclxuICAgICAgICAgICAgICAgICAgICByZXR1cm4gdHJ1ZTtcclxuICAgICAgICAgICAgICAgIH0pLmxlbmd0aDtcclxuXHJcbiAgICAgICAgICAgICAgICByZXR1cm4gZmlsbGVkQ291bnQgPiAxID8gbWVzc2FnZSA6IG51bGw7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLb8WfdWxsdSB6b3J1bmx1bHVrIC0gYmlyIGFsYW4gZG9sdXlzYSBkacSfZXJpIGRlIHpvcnVubHUuXHJcbiAgICAgKiBFTjogQ29uZGl0aW9uYWwgcmVxdWlyZW1lbnQgLSBpZiBvbmUgZmllbGQgaXMgZmlsbGVkLCBhbm90aGVyIGlzIHJlcXVpcmVkLlxyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiBDcm9zc1ZhbGlkYXRvcnMucmVxdWlyZWRJZignaGFzQ29tcGFueScsIHRydWUsICdjb21wYW55TmFtZScsICfFnmlya2V0IGFkxLEgem9ydW5sdWR1cicpXHJcbiAgICAgKiBgYGBcclxuICAgICAqL1xyXG4gICAgcmVxdWlyZWRJZjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICB0cmlnZ2VyRmllbGQ6IGtleW9mIFQsXHJcbiAgICAgICAgdHJpZ2dlclZhbHVlOiB1bmtub3duLFxyXG4gICAgICAgIHJlcXVpcmVkRmllbGQ6IGtleW9mIFQsXHJcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0J1IGFsYW4gem9ydW5sdWR1cidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGByZXF1aXJlZElmXyR7U3RyaW5nKHRyaWdnZXJGaWVsZCl9XyR7U3RyaW5nKHJlcXVpcmVkRmllbGQpfWAsXHJcbiAgICAgICAgICAgIGRlcGVuZHNPbjogW3RyaWdnZXJGaWVsZCwgcmVxdWlyZWRGaWVsZF0sXHJcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBbcmVxdWlyZWRGaWVsZF0sXHJcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBpZiAodmFsdWVzW3RyaWdnZXJGaWVsZF0gIT09IHRyaWdnZXJWYWx1ZSkge1xyXG4gICAgICAgICAgICAgICAgICAgIHJldHVybiBudWxsOyAvLyBLb8WfdWwgc2HEn2xhbm1hZMSxeXNhIHZhbGlkXHJcbiAgICAgICAgICAgICAgICB9XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc3QgdmFsID0gdmFsdWVzW3JlcXVpcmVkRmllbGRdO1xyXG4gICAgICAgICAgICAgICAgaWYgKHZhbCA9PSBudWxsKSByZXR1cm4gbWVzc2FnZTtcclxuICAgICAgICAgICAgICAgIGlmICh0eXBlb2YgdmFsID09PSAnc3RyaW5nJyAmJiB2YWwudHJpbSgpLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG1lc3NhZ2U7XHJcbiAgICAgICAgICAgICAgICBpZiAoQXJyYXkuaXNBcnJheSh2YWwpICYmIHZhbC5sZW5ndGggPT09IDApIHJldHVybiBtZXNzYWdlO1xyXG5cclxuICAgICAgICAgICAgICAgIHJldHVybiBudWxsO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfTtcclxuICAgIH0sXHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogS2/Fn3VsbHUgem9ydW5sdWx1ayAtIGZvbmtzaXlvbiBpbGUuXHJcbiAgICAgKiBFTjogQ29uZGl0aW9uYWwgcmVxdWlyZW1lbnQgLSB3aXRoIGZ1bmN0aW9uLlxyXG4gICAgICovXHJcbiAgICByZXF1aXJlZFdoZW48VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICAgICAgY29uZGl0aW9uOiAodmFsdWVzOiBUKSA9PiBib29sZWFuLFxyXG4gICAgICAgIHJlcXVpcmVkRmllbGQ6IGtleW9mIFQsXHJcbiAgICAgICAgbWVzc2FnZTogc3RyaW5nID0gJ0J1IGFsYW4gem9ydW5sdWR1cidcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGByZXF1aXJlZFdoZW5fJHtTdHJpbmcocmVxdWlyZWRGaWVsZCl9YCxcclxuICAgICAgICAgICAgZGVwZW5kc09uOiBbcmVxdWlyZWRGaWVsZF0sXHJcbiAgICAgICAgICAgIGVycm9yRmllbGRzOiBbcmVxdWlyZWRGaWVsZF0sXHJcbiAgICAgICAgICAgIHdoZW46IGNvbmRpdGlvbixcclxuICAgICAgICAgICAgdmFsaWRhdGU6ICh2YWx1ZXMpID0+IHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHZhbHVlc1tyZXF1aXJlZEZpZWxkXTtcclxuICAgICAgICAgICAgICAgIGlmICh2YWwgPT0gbnVsbCkgcmV0dXJuIG1lc3NhZ2U7XHJcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHZhbCA9PT0gJ3N0cmluZycgJiYgdmFsLnRyaW0oKS5sZW5ndGggPT09IDApIHJldHVybiBtZXNzYWdlO1xyXG4gICAgICAgICAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsKSAmJiB2YWwubGVuZ3RoID09PSAwKSByZXR1cm4gbWVzc2FnZTtcclxuXHJcbiAgICAgICAgICAgICAgICByZXR1cm4gbnVsbDtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH07XHJcbiAgICB9LFxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFRvcGxhbSBkZcSfZXIga29udHJvbMO8ICjDtnJuOiB5w7x6ZGVsZXIgdG9wbGFtxLEgMTAwIG9sbWFsxLEpLlxyXG4gICAgICogRU46IFN1bSB2YWxpZGF0aW9uIChlLmcuLCBwZXJjZW50YWdlcyBtdXN0IHN1bSB0byAxMDApLlxyXG4gICAgICovXHJcbiAgICBzdW1FcXVhbHM8VCBleHRlbmRzIEZvcm1EYXRhVHlwZT4oXHJcbiAgICAgICAgZmllbGRzOiAoa2V5b2YgVClbXSxcclxuICAgICAgICB0YXJnZXRTdW06IG51bWJlcixcclxuICAgICAgICBtZXNzYWdlOiBzdHJpbmcgPSBgVG9wbGFtICR7dGFyZ2V0U3VtfSBvbG1hbMSxZMSxcmBcclxuICAgICk6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4ge1xyXG4gICAgICAgIHJldHVybiB7XHJcbiAgICAgICAgICAgIG5hbWU6IGBzdW1FcXVhbHNfJHtmaWVsZHMuam9pbignXycpfWAsXHJcbiAgICAgICAgICAgIGRlcGVuZHNPbjogZmllbGRzLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZTogKHZhbHVlcykgPT4ge1xyXG4gICAgICAgICAgICAgICAgY29uc3Qgc3VtID0gZmllbGRzLnJlZHVjZSgoYWNjLCBmaWVsZCkgPT4ge1xyXG4gICAgICAgICAgICAgICAgICAgIGNvbnN0IHZhbCA9IHZhbHVlc1tmaWVsZF07XHJcbiAgICAgICAgICAgICAgICAgICAgcmV0dXJuIGFjYyArICh0eXBlb2YgdmFsID09PSAnbnVtYmVyJyA/IHZhbCA6IDApO1xyXG4gICAgICAgICAgICAgICAgfSwgMCk7XHJcblxyXG4gICAgICAgICAgICAgICAgcmV0dXJuIE1hdGguYWJzKHN1bSAtIHRhcmdldFN1bSkgPCAwLjAwMDEgPyBudWxsIDogbWVzc2FnZTtcclxuICAgICAgICAgICAgfVxyXG4gICAgICAgIH07XHJcbiAgICB9LFxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJlbnplcnNpemxpayBrb250cm9sw7wgLSBhbGFubGFyIGZhcmtsxLEgZGXEn2VybGVyZSBzYWhpcCBvbG1hbMSxLlxyXG4gICAgICogRU46IFVuaXF1ZW5lc3MgY2hlY2sgLSBmaWVsZHMgbXVzdCBoYXZlIGRpZmZlcmVudCB2YWx1ZXMuXHJcbiAgICAgKi9cclxuICAgIGFsbERpZmZlcmVudDxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICBmaWVsZHM6IChrZXlvZiBUKVtdLFxyXG4gICAgICAgIG1lc3NhZ2U6IHN0cmluZyA9ICdUw7xtIGFsYW5sYXIgZmFya2zEsSBkZcSfZXJsZXJlIHNhaGlwIG9sbWFsxLFkxLFyJ1xyXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgbmFtZTogYGFsbERpZmZlcmVudF8ke2ZpZWxkcy5qb2luKCdfJyl9YCxcclxuICAgICAgICAgICAgZGVwZW5kc09uOiBmaWVsZHMsXHJcbiAgICAgICAgICAgIHZhbGlkYXRlOiAodmFsdWVzKSA9PiB7XHJcbiAgICAgICAgICAgICAgICBjb25zdCBub25FbXB0eVZhbHVlcyA9IGZpZWxkc1xyXG4gICAgICAgICAgICAgICAgICAgIC5tYXAoZiA9PiB2YWx1ZXNbZl0pXHJcbiAgICAgICAgICAgICAgICAgICAgLmZpbHRlcih2ID0+IHYgIT0gbnVsbCAmJiB2ICE9PSAnJyk7XHJcblxyXG4gICAgICAgICAgICAgICAgY29uc3QgdW5pcXVlVmFsdWVzID0gbmV3IFNldChub25FbXB0eVZhbHVlcy5tYXAodiA9PiBKU09OLnN0cmluZ2lmeSh2KSkpO1xyXG5cclxuICAgICAgICAgICAgICAgIHJldHVybiB1bmlxdWVWYWx1ZXMuc2l6ZSA9PT0gbm9uRW1wdHlWYWx1ZXMubGVuZ3RoID8gbnVsbCA6IG1lc3NhZ2U7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICB9O1xyXG4gICAgfSxcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBDdXN0b20gdmFsaWRhdG9yIG9sdcWfdHVybWEgeWFyZMSxbWPEsXPEsS5cclxuICAgICAqIEVOOiBDdXN0b20gdmFsaWRhdG9yIGNyZWF0aW9uIGhlbHBlci5cclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogQ3Jvc3NWYWxpZGF0b3JzLmN1c3RvbShcclxuICAgICAqICAgJ2FnZUNoZWNrJyxcclxuICAgICAqICAgWydiaXJ0aERhdGUnLCAnbGljZW5zZURhdGUnXSxcclxuICAgICAqICAgKHZhbHVlcykgPT4ge1xyXG4gICAgICogICAgIGNvbnN0IGJpcnRoID0gbmV3IERhdGUodmFsdWVzLmJpcnRoRGF0ZSk7XHJcbiAgICAgKiAgICAgY29uc3QgbGljZW5zZSA9IG5ldyBEYXRlKHZhbHVlcy5saWNlbnNlRGF0ZSk7XHJcbiAgICAgKiAgICAgY29uc3QgYWdlQXRMaWNlbnNlID0gKGxpY2Vuc2UuZ2V0VGltZSgpIC0gYmlydGguZ2V0VGltZSgpKSAvICgzNjUuMjUgKiAyNCAqIDYwICogNjAgKiAxMDAwKTtcclxuICAgICAqICAgICByZXR1cm4gYWdlQXRMaWNlbnNlIDwgMTggPyAnRWhsaXlldCB5YcWfxLEgZW4gYXogMTggb2xtYWzEsWTEsXInIDogbnVsbDtcclxuICAgICAqICAgfVxyXG4gICAgICogKVxyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIGN1c3RvbTxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPihcclxuICAgICAgICBuYW1lOiBzdHJpbmcsXHJcbiAgICAgICAgZGVwZW5kc09uOiAoa2V5b2YgVClbXSxcclxuICAgICAgICB2YWxpZGF0ZTogQ3Jvc3NWYWxpZGF0b3JGbjxUPixcclxuICAgICAgICBvcHRpb25zOiB7XHJcbiAgICAgICAgICAgIGVycm9yRmllbGRzPzogKGtleW9mIFQpW107XHJcbiAgICAgICAgICAgIHdoZW4/OiAodmFsdWVzOiBUKSA9PiBib29sZWFuO1xyXG4gICAgICAgIH0gPSB7fVxyXG4gICAgKTogQ3Jvc3NGaWVsZFZhbGlkYXRvckRlZjxUPiB7XHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgbmFtZSxcclxuICAgICAgICAgICAgZGVwZW5kc09uLFxyXG4gICAgICAgICAgICBlcnJvckZpZWxkczogb3B0aW9ucy5lcnJvckZpZWxkcyxcclxuICAgICAgICAgICAgd2hlbjogb3B0aW9ucy53aGVuLFxyXG4gICAgICAgICAgICB2YWxpZGF0ZVxyXG4gICAgICAgIH07XHJcbiAgICB9XHJcbn07XHJcblxyXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxyXG4vLyBUUjogQ3Jvc3MgVmFsaWRhdGlvbiBSdW5uZXJcclxuLy8gRU46IENyb3NzIFZhbGlkYXRpb24gUnVubmVyXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcblxyXG4vKipcclxuICogVFI6IENyb3NzLWZpZWxkIHZhbGlkYXN5b25sYXLEsW7EsSDDp2FsxLHFn3TEsXJhbiB5YXJkxLFtY8SxIHPEsW7EsWYuXHJcbiAqIEVOOiBIZWxwZXIgY2xhc3MgdGhhdCBydW5zIGNyb3NzLWZpZWxkIHZhbGlkYXRpb25zLlxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIENyb3NzVmFsaWRhdGlvblJ1bm5lcjxUIGV4dGVuZHMgRm9ybURhdGFUeXBlPiB7XHJcbiAgICBjb25zdHJ1Y3RvcihcclxuICAgICAgICBwcml2YXRlIHJlYWRvbmx5IHZhbGlkYXRvcnM6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD5bXVxyXG4gICAgKSB7fVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFTDvG0gY3Jvc3MtZmllbGQgdmFsaWRhc3lvbmxhcsSxbsSxIMOnYWzEscWfdMSxcsSxci5cclxuICAgICAqIEVOOiBSdW5zIGFsbCBjcm9zcy1maWVsZCB2YWxpZGF0aW9ucy5cclxuICAgICAqL1xyXG4gICAgdmFsaWRhdGUodmFsdWVzOiBUKTogQ3Jvc3NWYWxpZGF0aW9uUmVzdWx0IHtcclxuICAgICAgICBjb25zdCBlcnJvcnM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcclxuICAgICAgICBsZXQgdmFsaWQgPSB0cnVlO1xyXG5cclxuICAgICAgICBmb3IgKGNvbnN0IHZhbGlkYXRvciBvZiB0aGlzLnZhbGlkYXRvcnMpIHtcclxuICAgICAgICAgICAgLy8gQ29uZGl0aW9uYWwgY2hlY2tcclxuICAgICAgICAgICAgaWYgKHZhbGlkYXRvci53aGVuICYmICF2YWxpZGF0b3Iud2hlbih2YWx1ZXMpKSB7XHJcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgY29uc3QgZXJyb3IgPSB2YWxpZGF0b3IudmFsaWRhdGUodmFsdWVzKTtcclxuICAgICAgICAgICAgaWYgKGVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICB2YWxpZCA9IGZhbHNlO1xyXG4gICAgICAgICAgICAgICAgZXJyb3JzW3ZhbGlkYXRvci5uYW1lXSA9IGVycm9yO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4geyB2YWxpZCwgZXJyb3JzIH07XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogQmVsaXJsaSBhbGFubGFyYSBhaXQgdmFsaWRhc3lvbmxhcsSxIMOnYWzEscWfdMSxcsSxci5cclxuICAgICAqIEVOOiBSdW5zIHZhbGlkYXRpb25zIGZvciBzcGVjaWZpYyBmaWVsZHMuXHJcbiAgICAgKi9cclxuICAgIHZhbGlkYXRlRmllbGRzKHZhbHVlczogVCwgY2hhbmdlZEZpZWxkczogKGtleW9mIFQpW10pOiBDcm9zc1ZhbGlkYXRpb25SZXN1bHQge1xyXG4gICAgICAgIGNvbnN0IGVycm9yczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xyXG4gICAgICAgIGxldCB2YWxpZCA9IHRydWU7XHJcblxyXG4gICAgICAgIGZvciAoY29uc3QgdmFsaWRhdG9yIG9mIHRoaXMudmFsaWRhdG9ycykge1xyXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGlzIHZhbGlkYXRvciBkZXBlbmRzIG9uIGFueSBvZiB0aGUgY2hhbmdlZCBmaWVsZHNcclxuICAgICAgICAgICAgY29uc3QgaXNBZmZlY3RlZCA9IHZhbGlkYXRvci5kZXBlbmRzT24uc29tZShmID0+IGNoYW5nZWRGaWVsZHMuaW5jbHVkZXMoZikpO1xyXG4gICAgICAgICAgICBpZiAoIWlzQWZmZWN0ZWQpIGNvbnRpbnVlO1xyXG5cclxuICAgICAgICAgICAgLy8gQ29uZGl0aW9uYWwgY2hlY2tcclxuICAgICAgICAgICAgaWYgKHZhbGlkYXRvci53aGVuICYmICF2YWxpZGF0b3Iud2hlbih2YWx1ZXMpKSB7XHJcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcclxuICAgICAgICAgICAgfVxyXG5cclxuICAgICAgICAgICAgY29uc3QgZXJyb3IgPSB2YWxpZGF0b3IudmFsaWRhdGUodmFsdWVzKTtcclxuICAgICAgICAgICAgaWYgKGVycm9yKSB7XHJcbiAgICAgICAgICAgICAgICB2YWxpZCA9IGZhbHNlO1xyXG4gICAgICAgICAgICAgICAgZXJyb3JzW3ZhbGlkYXRvci5uYW1lXSA9IGVycm9yO1xyXG4gICAgICAgICAgICB9XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4geyB2YWxpZCwgZXJyb3JzIH07XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVmFsaWRhdG9yIGxpc3Rlc2luZSB5ZW5pIHZhbGlkYXRvciBla2xlci5cclxuICAgICAqIEVOOiBBZGRzIG5ldyB2YWxpZGF0b3IgdG8gdGhlIGxpc3QuXHJcbiAgICAgKi9cclxuICAgIGFkZFZhbGlkYXRvcih2YWxpZGF0b3I6IENyb3NzRmllbGRWYWxpZGF0b3JEZWY8VD4pOiB2b2lkIHtcclxuICAgICAgICB0aGlzLnZhbGlkYXRvcnMucHVzaCh2YWxpZGF0b3IpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFZhbGlkYXRvcifEsSBpc2ltbGUga2FsZMSxcsSxci5cclxuICAgICAqIEVOOiBSZW1vdmVzIHZhbGlkYXRvciBieSBuYW1lLlxyXG4gICAgICovXHJcbiAgICByZW1vdmVWYWxpZGF0b3IobmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XHJcbiAgICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnZhbGlkYXRvcnMuZmluZEluZGV4KHYgPT4gdi5uYW1lID09PSBuYW1lKTtcclxuICAgICAgICBpZiAoaW5kZXggPiAtMSkge1xyXG4gICAgICAgICAgICB0aGlzLnZhbGlkYXRvcnMuc3BsaWNlKGluZGV4LCAxKTtcclxuICAgICAgICAgICAgcmV0dXJuIHRydWU7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIHJldHVybiBmYWxzZTtcclxuICAgIH1cclxufVxyXG5cclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuLy8gVFI6IEV4cG9ydHNcclxuLy8gRU46IEV4cG9ydHNcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbmV4cG9ydCB0eXBlIHsgQ3Jvc3NGaWVsZFZhbGlkYXRvciB9IGZyb20gJy4vZm9ybS1zdGF0ZSc7XHJcbiJdfQ==