import { signal, effect } from '@angular/core';
/**
 * TR: Form içindeki alan bağımlılıklarını yöneten sınıf.
 * Angular Signals ve effect kullanarak reaktif bağımlılık izleme sağlar.
 *
 * EN: Class managing field dependencies within a form.
 * Provides reactive dependency tracking using Angular Signals and effects.
 *
 * @example
 * ```typescript
 * const resolver = new DependencyResolver();
 *
 * // Bağımlılık tanımla
 * resolver.register('city', {
 *   dependsOn: ['country'],
 *   showWhen: (values) => values['country'] != null,
 *   onDependencyChange: (_, ctx) => ctx.reset()
 * });
 *
 * // Hesaplama bağımlılığı
 * resolver.register('total', {
 *   dependsOn: ['quantity', 'price'],
 *   compute: (values) => (values['quantity'] || 0) * (values['price'] || 0)
 * });
 *
 * // Form değerleri ile başlat
 * resolver.initialize(formValuesSignal, setFieldValue, resetField);
 *
 * // UI'da kullan
 * @if (resolver.isVisible('city')) {
 *   <input formControlName="city" />
 * }
 * ```
 */
export class DependencyResolver {
    dependencies = new Map();
    fieldStates = new Map();
    effectCleanups = [];
    initialized = false;
    /**
     * TR: Bir alan için bağımlılık kuralı kaydeder.
     *
     * EN: Registers a dependency rule for a field.
     *
     * @param fieldName - TR: Bağımlılığın ait olduğu alan / EN: Field the dependency belongs to
     * @param dependency - TR: Bağımlılık tanımı / EN: Dependency definition
     */
    register(fieldName, dependency) {
        this.dependencies.set(fieldName, dependency);
    }
    /**
     * TR: Birden fazla bağımlılığı tek seferde kaydeder.
     *
     * EN: Registers multiple dependencies at once.
     *
     * @param dependencies - TR: Bağımlılık haritası / EN: Dependencies map
     */
    registerAll(dependencies) {
        for (const [fieldName, dependency] of Object.entries(dependencies)) {
            this.register(fieldName, dependency);
        }
    }
    /**
     * TR: Bağımlılık izleme mekanizmasını başlatır.
     * Form'un values sinyaline abone olur ve değişikliklerde kuralları çalıştırır.
     *
     * EN: Initializes the dependency tracking mechanism.
     * Subscribes to form's values signal and executes rules on changes.
     *
     * @param values - TR: Form değerlerini içeren sinyal / EN: Signal containing form values
     * @param setFieldValue - TR: Alan değeri atama fonksiyonu / EN: Field value setter function
     * @param resetField - TR: Alan sıfırlama fonksiyonu / EN: Field reset function
     *
     * @throws Error - TR: Döngüsel bağımlılık tespit edilirse / EN: If circular dependency detected
     */
    initialize(values, setFieldValue, resetField) {
        // TR: Önceki effect'leri temizle
        // EN: Clean up previous effects
        this.cleanup();
        // TR: Döngüsel bağımlılık kontrolü
        // EN: Circular dependency check
        if (this.hasCircularDependency()) {
            const cycles = this.findCircularDependencies();
            const cycleStr = cycles.map(c => c.join(' → ')).join(', ');
            throw new Error(`[zignal] Döngüsel bağımlılık tespit edildi: ${cycleStr}. ` +
                `Bu sonsuz döngüye neden olur. Alan bağımlılıklarını gözden geçirin.`);
        }
        for (const [fieldName, dep] of this.dependencies) {
            // TR: Durum sinyallerini oluştur
            // EN: Create state signals
            const visible = signal(true);
            const enabled = signal(true);
            const computedValue = signal(undefined);
            this.fieldStates.set(fieldName, { visible, enabled, computedValue });
            // TR: Bağımlılıkları izlemek için effect oluştur
            // EN: Create effect to watch dependencies
            const cleanup = effect(() => {
                const currentValues = values();
                // TR: Görünürlük kontrolü
                // EN: Visibility check
                if (dep.showWhen) {
                    visible.set(dep.showWhen(currentValues));
                }
                // TR: Aktiflik kontrolü
                // EN: Enabled check
                if (dep.enableWhen) {
                    enabled.set(dep.enableWhen(currentValues));
                }
                // TR: Hesaplama
                // EN: Computation
                if (dep.compute) {
                    const computed = dep.compute(currentValues);
                    computedValue.set(computed);
                    // TR: Hesaplanan değeri forma yaz
                    // EN: Write computed value to form
                    setFieldValue(fieldName, computed);
                }
                // TR: Bağımlılık değişim callback'i
                // EN: Dependency change callback
                if (dep.onDependencyChange) {
                    const context = {
                        fieldName,
                        reset: () => resetField(fieldName),
                        setValue: (value) => setFieldValue(fieldName, value),
                    };
                    dep.onDependencyChange(currentValues, context);
                }
            }, { allowSignalWrites: true });
            this.effectCleanups.push(cleanup.destroy.bind(cleanup));
        }
        this.initialized = true;
    }
    /**
     * TR: Bir alanın bağımlılık durumunu getirir.
     *
     * EN: Gets the dependency state of a field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlılık durumu veya undefined / EN: Dependency state or undefined
     */
    getState(fieldName) {
        return this.fieldStates.get(fieldName);
    }
    /**
     * TR: Alanın şu an görünür olup olmadığını kontrol eder.
     *
     * EN: Checks if the field is currently visible.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Görünürlük durumu / EN: Visibility status
     */
    isVisible(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.visible() ?? true;
    }
    /**
     * TR: Alanın şu an aktif (enabled) olup olmadığını kontrol eder.
     *
     * EN: Checks if the field is currently enabled.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Aktiflik durumu / EN: Enabled status
     */
    isEnabled(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.enabled() ?? true;
    }
    /**
     * TR: Alanın hesaplanmış değerini getirir.
     *
     * EN: Gets the computed value of the field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Hesaplanmış değer / EN: Computed value
     */
    getComputedValue(fieldName) {
        const state = this.fieldStates.get(fieldName);
        return state?.computedValue();
    }
    /**
     * TR: Bir alanın hangi alanlara bağlı olduğunu listeler.
     *
     * EN: Lists which fields a field depends on.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlılık listesi / EN: List of dependencies
     */
    getDependencies(fieldName) {
        return this.dependencies.get(fieldName)?.dependsOn ?? [];
    }
    /**
     * TR: Verilen bir alana bağımlı olan diğer alanları listeler.
     *
     * EN: Lists other fields that depend on a given field.
     *
     * @param fieldName - TR: Alan adı / EN: Field name
     * @returns TR: Bağımlı alan listesi / EN: List of dependent fields
     */
    getDependents(fieldName) {
        const dependents = [];
        for (const [name, dep] of this.dependencies) {
            if (dep.dependsOn.includes(fieldName)) {
                dependents.push(name);
            }
        }
        return dependents;
    }
    /**
     * TR: Döngüsel bağımlılık olup olmadığını kontrol eder.
     *
     * EN: Checks if there is a circular dependency.
     *
     * @returns TR: Döngüsel bağımlılık varsa true / EN: True if circular dependency exists
     */
    hasCircularDependency() {
        const visited = new Set();
        const recursionStack = new Set();
        const hasCycle = (node) => {
            if (recursionStack.has(node))
                return true;
            if (visited.has(node))
                return false;
            visited.add(node);
            recursionStack.add(node);
            const deps = this.dependencies.get(node)?.dependsOn ?? [];
            for (const dep of deps) {
                if (hasCycle(dep))
                    return true;
            }
            recursionStack.delete(node);
            return false;
        };
        for (const name of this.dependencies.keys()) {
            if (hasCycle(name))
                return true;
        }
        return false;
    }
    /**
     * TR: Döngüsel bağımlılık zincirlerini bulur.
     *
     * EN: Finds circular dependency chains.
     *
     * @returns TR: Döngüsel zincir listesi / EN: List of circular chains
     */
    findCircularDependencies() {
        const cycles = [];
        const visited = new Set();
        const recursionStack = new Set();
        const path = [];
        const findCycles = (node) => {
            if (recursionStack.has(node)) {
                const cycleStart = path.indexOf(node);
                if (cycleStart !== -1) {
                    cycles.push([...path.slice(cycleStart), node]);
                }
                return;
            }
            if (visited.has(node))
                return;
            visited.add(node);
            recursionStack.add(node);
            path.push(node);
            const deps = this.dependencies.get(node)?.dependsOn ?? [];
            for (const dep of deps) {
                findCycles(dep);
            }
            path.pop();
            recursionStack.delete(node);
        };
        for (const name of this.dependencies.keys()) {
            visited.clear();
            recursionStack.clear();
            path.length = 0;
            findCycles(name);
        }
        return cycles;
    }
    /**
     * TR: Tüm effect'leri ve durumları temizler.
     *
     * EN: Cleans up all effects and states.
     */
    cleanup() {
        for (const cleanup of this.effectCleanups) {
            cleanup();
        }
        this.effectCleanups = [];
        this.fieldStates.clear();
        this.initialized = false;
    }
    /**
     * TR: Resolver'ın başlatılıp başlatılmadığını döner.
     *
     * EN: Returns whether the resolver is initialized.
     */
    isInitialized() {
        return this.initialized;
    }
}
// =============================================================================
// TR: Yaygın Bağımlılık Kalıpları (Factory Functions)
// EN: Common Dependency Patterns (Factory Functions)
// =============================================================================
/**
 * TR: Sık kullanılan bağımlılık senaryoları için yardımcı şablonlar.
 * Kod tekrarını önlemek ve okunabilirliği artırmak için kullanılır.
 *
 * EN: Helper templates for common dependency scenarios.
 * Used to prevent code duplication and improve readability.
 *
 * @example
 * ```typescript
 * const dependencies = {
 *   city: DependencyPatterns.showWhenEquals('country', 'TR'),
 *   state: DependencyPatterns.showWhenEquals('country', 'US'),
 *   total: DependencyPatterns.multiply(['quantity', 'price']),
 *   fullName: DependencyPatterns.concat(['firstName', 'lastName'], ' ')
 * };
 *
 * resolver.registerAll(dependencies);
 * ```
 */
export const DependencyPatterns = {
    /**
     * TR: Başka bir alanın değeri X'e eşitse göster.
     *
     * EN: Show if another field's value equals X.
     */
    showWhenEquals: (dependsOn, value) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => values[dependsOn] === value,
    }),
    /**
     * TR: Başka bir alanın değeri doluysa (Truthy) göster.
     *
     * EN: Show if another field's value is Truthy.
     */
    showWhenTruthy: (dependsOn) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => Boolean(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alanın değeri boşsa (Falsy) göster.
     *
     * EN: Show if another field's value is Falsy.
     */
    showWhenFalsy: (dependsOn) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => !values[dependsOn],
    }),
    /**
     * TR: Başka bir alanın değeri verilen listedeyse göster.
     *
     * EN: Show if another field's value is in the given list.
     */
    showWhenIn: (dependsOn, allowedValues) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => allowedValues.includes(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alanın değeri verilen listede DEĞİLSE göster.
     *
     * EN: Show if another field's value is NOT in the given list.
     */
    showWhenNotIn: (dependsOn, excludedValues) => ({
        dependsOn: [dependsOn],
        showWhen: (values) => !excludedValues.includes(values[dependsOn]),
    }),
    /**
     * TR: Başka bir alan boşsa bu alanı pasif yap.
     *
     * EN: Disable this field if another field is empty.
     */
    disableWhenEmpty: (dependsOn) => ({
        dependsOn: [dependsOn],
        enableWhen: (values) => values[dependsOn] != null && values[dependsOn] !== '',
    }),
    /**
     * TR: Birden fazla alanın sayısal toplamını hesapla.
     *
     * EN: Compute the numerical sum of multiple fields.
     */
    sum: (fields) => ({
        dependsOn: fields,
        compute: (values) => fields.reduce((sum, f) => sum + (Number(values[f]) || 0), 0),
    }),
    /**
     * TR: İki alanın çarpımını hesapla.
     *
     * EN: Compute the product of two fields.
     */
    multiply: (fields) => ({
        dependsOn: fields,
        compute: (values) => (Number(values[fields[0]]) || 0) * (Number(values[fields[1]]) || 0),
    }),
    /**
     * TR: Birden fazla alanı string olarak birleştir.
     *
     * EN: Concatenate multiple fields as string.
     */
    concat: (fields, separator = ' ') => ({
        dependsOn: fields,
        compute: (values) => fields.map((f) => values[f] ?? '').filter(Boolean).join(separator),
    }),
    /**
     * TR: Bağımlı olunan alan değişirse bu alanı sıfırla.
     *
     * EN: Reset this field if the dependent field changes.
     */
    resetOnChange: (dependsOn) => ({
        dependsOn: [dependsOn],
        onDependencyChange: (_, ctx) => ctx.reset(),
    }),
    /**
     * TR: Bağımlı olunan alanların hepsi doluysa göster.
     *
     * EN: Show if all dependent fields are filled.
     */
    showWhenAllFilled: (fields) => ({
        dependsOn: fields,
        showWhen: (values) => fields.every(f => values[f] != null && values[f] !== ''),
    }),
    /**
     * TR: Bağımlı olunan alanların herhangi biri doluysa göster.
     *
     * EN: Show if any of the dependent fields are filled.
     */
    showWhenAnyFilled: (fields) => ({
        dependsOn: fields,
        showWhen: (values) => fields.some(f => values[f] != null && values[f] !== ''),
    }),
};
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmllbGQtZGVwZW5kZW5jeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9maWVsZC1kZXBlbmRlbmN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFVLE1BQU0sZUFBZSxDQUFDO0FBNkp2RDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FnQ0c7QUFDSCxNQUFNLE9BQU8sa0JBQWtCO0lBQ3JCLFlBQVksR0FBRyxJQUFJLEdBQUcsRUFBMkIsQ0FBQztJQUNsRCxXQUFXLEdBQUcsSUFBSSxHQUFHLEVBQWdDLENBQUM7SUFDdEQsY0FBYyxHQUFtQixFQUFFLENBQUM7SUFDcEMsV0FBVyxHQUFHLEtBQUssQ0FBQztJQUU1Qjs7Ozs7OztPQU9HO0lBQ0gsUUFBUSxDQUFDLFNBQWlCLEVBQUUsVUFBMkI7UUFDckQsSUFBSSxDQUFDLFlBQVksQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLFVBQVUsQ0FBQyxDQUFDO0lBQy9DLENBQUM7SUFFRDs7Ozs7O09BTUc7SUFDSCxXQUFXLENBQUMsWUFBNkM7UUFDdkQsS0FBSyxNQUFNLENBQUMsU0FBUyxFQUFFLFVBQVUsQ0FBQyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQztZQUNuRSxJQUFJLENBQUMsUUFBUSxDQUFDLFNBQVMsRUFBRSxVQUFVLENBQUMsQ0FBQztRQUN2QyxDQUFDO0lBQ0gsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7T0FZRztJQUNILFVBQVUsQ0FDUixNQUF1QyxFQUN2QyxhQUFxRCxFQUNyRCxVQUFrQztRQUVsQyxpQ0FBaUM7UUFDakMsZ0NBQWdDO1FBQ2hDLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUVmLG1DQUFtQztRQUNuQyxnQ0FBZ0M7UUFDaEMsSUFBSSxJQUFJLENBQUMscUJBQXFCLEVBQUUsRUFBRSxDQUFDO1lBQ2pDLE1BQU0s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QkFBaUIsRUFBRSxDQUFDLE1BQWdCLEVBQW1CLEVBQUUsQ0FBQyxDQUFDO1FBQ3pELFNBQVMsRUFBRSxNQUFNO1FBQ2pCLFFBQVEsRUFBRSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsSUFBSSxJQUFJLElBQUksTUFBTSxDQUFDLENBQUMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztLQUMvRSxDQUFDO0lBRUY7Ozs7T0FJRztJQUNILGlCQUFpQixFQUFFLENBQUMsTUFBZ0IsRUFBbUIsRUFBRSxDQUFDLENBQUM7UUFDekQsU0FBUyxFQUFFLE1BQU07UUFDakIsUUFBUSxFQUFFLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxJQUFJLElBQUksSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLEtBQUssRUFBRSxDQUFDO0tBQzlFLENBQUM7Q0FDSCxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgc2lnbmFsLCBlZmZlY3QsIFNpZ25hbCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBBbGFuIGJhxJ/EsW1sxLFsxLFrbGFyxLEgdmUga2/Fn3VsbHUgZ8O2csO8bsO8cmzDvGsvYWt0aWZsaWsgecO2bmV0aW1pLlxuICogQmlyIGFsYW7EsW4gZGnEn2VyIGFsYW5sYXJhIGJhxJ9sxLEgb2xhcmFrIGfDtnLDvG7DvHIvZ2l6bGkgdmV5YSBha3RpZi9wYXNpZiBvbG1hc8SxbsSxIHNhxJ9sYXIuXG4gKiBBeXLEsWNhIGhlc2FwbGFubcSxxZ8gZGXEn2VybGVyIChjb21wdXRlZCB2YWx1ZXMpIGnDp2luIGRlc3RlayBzdW5hci5cbiAqXG4gKiBFTjogRmllbGQgZGVwZW5kZW5jaWVzIGFuZCBjb25kaXRpb25hbCB2aXNpYmlsaXR5L2VuYWJsZW1lbnQgbWFuYWdlbWVudC5cbiAqIEFsbG93cyBhIGZpZWxkIHRvIGJlIHZpc2libGUvaGlkZGVuIG9yIGVuYWJsZWQvZGlzYWJsZWQgYmFzZWQgb24gb3RoZXIgZmllbGRzLlxuICogQWxzbyBwcm92aWRlcyBzdXBwb3J0IGZvciBjb21wdXRlZCB2YWx1ZXMuXG4gKlxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxuICovXG5cbi8qKlxuICogVFI6IEJpciBhbGFuxLFuIGRpxJ9lciBhbGFubGFyYSBvbGFuIGJhxJ/EsW1sxLFsxLHEn8SxbsSxIHRhbsSxbWxheWFuIHlhcMSxbGFuZMSxcm1hLlxuICogc2hvd1doZW4sIGVuYWJsZVdoZW4gdmUgY29tcHV0ZSBnaWJpIGtvxZ91bGx1IGRhdnJhbsSxxZ9sYXLEsSB0YW7EsW1sYXIuXG4gKlxuICogRU46IENvbmZpZ3VyYXRpb24gZGVmaW5pbmcgYSBmaWVsZCdzIGRlcGVuZGVuY3kgb24gb3RoZXIgZmllbGRzLlxuICogRGVmaW5lcyBjb25kaXRpb25hbCBiZWhhdmlvcnMgbGlrZSBzaG93V2hlbiwgZW5hYmxlV2hlbiwgYW5kIGNvbXB1dGUuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIC8vIEJhc2l0IHNob3dXaGVuXG4gKiBjb25zdCBkZXBlbmRlbmN5OiBGaWVsZERlcGVuZGVuY3kgPSB7XG4gKiAgIGRlcGVuZHNPbjogWydjb3VudHJ5J10sXG4gKiAgIHNob3dXaGVuOiAodmFsdWVzKSA9PiB2YWx1ZXNbJ2NvdW50cnknXSA9PT0gJ1RSJ1xuICogfTtcbiAqXG4gKiAvLyBIZXNhcGxhbm3EscWfIGRlxJ9lclxuICogY29uc3QgdG90YWxEZXA6IEZpZWxkRGVwZW5kZW5jeSA9IHtcbiAqICAgZGVwZW5kc09uOiBbJ3F1YW50aXR5JywgJ3ByaWNlJ10sXG4gKiAgIGNvbXB1dGU6ICh2YWx1ZXMpID0+ICh2YWx1ZXNbJ3F1YW50aXR5J10gYXMgbnVtYmVyKSAqICh2YWx1ZXNbJ3ByaWNlJ10gYXMgbnVtYmVyKVxuICogfTtcbiAqIGBgYFxuICovXG5leHBvcnQgaW50ZXJmYWNlIEZpZWxkRGVwZW5kZW5jeSB7XG4gIC8qKlxuICAgKiBUUjogQnUgYWxhbsSxbiBiYcSfbMSxIG9sZHXEn3UgZGnEn2VyIGFsYW5sYXLEsW4gaXNpbWxlcmkuXG4gICAqIEJ1IGFsYW5sYXJkYWtpIGRlxJ9pxZ9pa2xpa2xlciBpemxlbmlyLlxuICAgKlxuICAgKiBFTjogTmFtZXMgb2Ygb3RoZXIgZmllbGRzIHRoaXMgZmllbGQgZGVwZW5kcyBvbi5cbiAgICogQ2hhbmdlcyBpbiB0aGVzZSBmaWVsZHMgYXJlIHRyYWNrZWQuXG4gICAqL1xuICBkZXBlbmRzT246IHN0cmluZ1tdO1xuXG4gIC8qKlxuICAgKiBUUjogQWxhbsSxbiBnw7Zyw7xuw7xyIG9sdXAgb2xtYXlhY2HEn8SxbsSxIGJlbGlybGV5ZW4ga2/Fn3VsIGZvbmtzaXlvbnUuXG4gICAqIHRydWUgZMO2bmVyc2UgYWxhbiBnw7ZzdGVyaWxpciwgZmFsc2UgZMO2bmVyc2UgZ2l6bGVuaXIuXG4gICAqXG4gICAqIEVOOiBDb25kaXRpb25hbCBmdW5jdGlvbiBkZXRlcm1pbmluZyB3aGV0aGVyIHRoZSBmaWVsZCB3aWxsIGJlIHZpc2libGUuXG4gICAqIElmIHJldHVybnMgdHJ1ZSwgdGhlIGZpZWxkIGlzIHNob3duOyBpZiBmYWxzZSwgaXQncyBoaWRkZW4uXG4gICAqXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogVMO8bSBmb3JtIGRlxJ9lcmxlcmkgLyBFTjogQWxsIGZvcm0gdmFsdWVzXG4gICAqIEByZXR1cm5zIFRSOiBHw7Zyw7xuw7xybMO8ayBkdXJ1bXUgLyBFTjogVmlzaWJpbGl0eSBzdGF0dXNcbiAgICovXG4gIHNob3dXaGVuPzogKHZhbHVlczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pID0+IGJvb2xlYW47XG5cbiAgLyoqXG4gICAqIFRSOiBBbGFuxLFuIGFrdGlmIChlbmFibGVkKSBvbHVwIG9sbWF5YWNhxJ/EsW7EsSBiZWxpcmxleWVuIGtvxZ91bCBmb25rc2l5b251LlxuICAgKiB0cnVlIGTDtm5lcnNlIGFsYW4gZMO8emVubGVuZWJpbGlyLCBmYWxzZSBkw7ZuZXJzZSBkaXNhYmxlZCBvbHVyLlxuICAgKlxuICAgKiBFTjogQ29uZGl0aW9uYWwgZnVuY3Rpb24gZGV0ZXJtaW5pbmcgd2hldGhlciB0aGUgZmllbGQgd2lsbCBiZSBlbmFibGVkLlxuICAgKiBJZiByZXR1cm5zIHRydWUsIHRoZSBmaWVsZCBpcyBlZGl0YWJsZTsgaWYgZmFsc2UsIGl0J3MgZGlzYWJsZWQuXG4gICAqXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogVMO8bSBmb3JtIGRlxJ9lcmxlcmkgLyBFTjogQWxsIGZvcm0gdmFsdWVzXG4gICAqIEByZXR1cm5zIFRSOiBBa3RpZmxpayBkdXJ1bXUgLyBFTjogRW5hYmxlZCBzdGF0dXNcbiAgICovXG4gIGVuYWJsZVdoZW4/OiAodmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gYm9vbGVhbjtcblxuICAvKipcbiAgICogVFI6IEFsYW7EsW4gZGXEn2VyaW5pIGRpxJ9lciBhbGFubGFyYSBnw7ZyZSBvdG9tYXRpayBoZXNhcGxheWFuIGZvbmtzaXlvbi5cbiAgICogw5ZybjogVG9wbGFtID0gTWlrdGFyIMOXIEJpcmltIEZpeWF0XG4gICAqXG4gICAqIEVOOiBGdW5jdGlvbiB0aGF0IGF1dG9tYXRpY2FsbHkgY29tcHV0ZXMgdGhlIGZpZWxkJ3MgdmFsdWUgYmFzZWQgb24gb3RoZXIgZmllbGRzLlxuICAgKiBFLmcuLCBUb3RhbCA9IFF1YW50aXR5IMOXIFVuaXQgUHJpY2VcbiAgICpcbiAgICogQHBhcmFtIHZhbHVlcyAtIFRSOiBUw7xtIGZvcm0gZGXEn2VybGVyaSAvIEVOOiBBbGwgZm9ybSB2YWx1ZXNcbiAgICogQHJldHVybnMgVFI6IEhlc2FwbGFubcSxxZ8gZGXEn2VyIC8gRU46IENvbXB1dGVkIHZhbHVlXG4gICAqL1xuICBjb21wdXRlPzogKHZhbHVlczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pID0+IHVua25vd247XG5cbiAgLyoqXG4gICAqIFRSOiBCYcSfxLFtbMSxIG9sdW5hbiBhbGFubGFyIGRlxJ9pxZ90acSfaW5kZSDDp2FsxLHFn2FjYWsgY2FsbGJhY2suXG4gICAqIEFQSSDDp2HEn3LEsXPEsSB5YXBtYWsgdmV5YSBzZcOnZW5la2xlcmkgZ8O8bmNlbGxlbWVrIGnDp2luIGt1bGxhbsSxbMSxci5cbiAgICpcbiAgICogRU46IENhbGxiYWNrIHRvIHJ1biB3aGVuIGRlcGVuZGVudCBmaWVsZHMgY2hhbmdlLlxuICAgKiBVc2VkIHRvIG1ha2UgQVBJIGNhbGxzIG9yIHVwZGF0ZSBvcHRpb25zLlxuICAgKlxuICAgKiBAcGFyYW0gdmFsdWVzIC0gVFI6IFTDvG0gZm9ybSBkZcSfZXJsZXJpIC8gRU46IEFsbCBmb3JtIHZhbHVlc1xuICAgKiBAcGFyYW0gY29udGV4dCAtIFRSOiBCYcSfbGFtIG5lc25lc2kgLyBFTjogQ29udGV4dCBvYmplY3RcbiAgICovXG4gIG9uRGVwZW5kZW5jeUNoYW5nZT86ICh2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LCBjb250ZXh0OiBEZXBlbmRlbmN5Q29udGV4dCkgPT4gdm9pZCB8IFByb21pc2U8dm9pZD47XG59XG5cbi8qKlxuICogVFI6IEJhxJ/EsW1sxLFsxLFrIHRldGlrbGVuZGnEn2luZGUgc2HEn2xhbmFuIGFyYcOnIHNldGkuXG4gKiBBbGFuxLEgc8SxZsSxcmxhbWEgdmV5YSBkZcSfZXIgYXRhbWEgeWV0a2lzaSB2ZXJpci5cbiAqXG4gKiBFTjogVG9vbHNldCBwcm92aWRlZCB3aGVuIGEgZGVwZW5kZW5jeSBpcyB0cmlnZ2VyZWQuXG4gKiBHcmFudHMgYXV0aG9yaXR5IHRvIHJlc2V0IHRoZSBmaWVsZCBvciBzZXQgdmFsdWUuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgRGVwZW5kZW5jeUNvbnRleHQge1xuICAvKipcbiAgICogVFI6IEJhxJ/EsW1sxLFsxLHEn8SxbiBhaXQgb2xkdcSfdSBhbGFuIGFkxLEuXG4gICAqXG4gICAqIEVOOiBOYW1lIG9mIHRoZSBmaWVsZCB0aGUgZGVwZW5kZW5jeSBiZWxvbmdzIHRvLlxuICAgKi9cbiAgZmllbGROYW1lOiBzdHJpbmc7XG5cbiAgLyoqXG4gICAqIFRSOiBBbGFuxLEgdmFyc2F5xLFsYW4gZGXEn2VyaW5lIHPEsWbEsXJsYXIuXG4gICAqXG4gICAqIEVOOiBSZXNldHMgdGhlIGZpZWxkIHRvIGl0cyBkZWZhdWx0IHZhbHVlLlxuICAgKi9cbiAgcmVzZXQ6ICgpID0+IHZvaWQ7XG5cbiAgLyoqXG4gICAqIFRSOiBBbGFuYSB5ZW5pIGRlxJ9lciBhdGFyLlxuICAgKlxuICAgKiBFTjogU2V0cyBhIG5ldyB2YWx1ZSB0byB0aGUgZmllbGQuXG4gICAqL1xuICBzZXRWYWx1ZTogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkO1xufVxuXG4vKipcbiAqIFRSOiBCaXIgYWxhbsSxbiBoZXNhcGxhbm3EscWfIGJhxJ/EsW1sxLFsxLFrIGR1cnVtdS5cbiAqIFVJIGJpbGXFn2VubGVyaSBidSBzaW55YWxsZXJpIGRpbmxleWVyZWsga2VuZGlsZXJpbmkgZ8O8bmNlbGxlci5cbiAqXG4gKiBFTjogQ29tcHV0ZWQgZGVwZW5kZW5jeSBzdGF0ZSBvZiBhIGZpZWxkLlxuICogVUkgY29tcG9uZW50cyB1cGRhdGUgdGhlbXNlbHZlcyBieSBsaXN0ZW5pbmcgdG8gdGhlc2Ugc2lnbmFscy5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBGaWVsZERlcGVuZGVuY3lTdGF0ZSB7XG4gIC8qKlxuICAgKiBUUjogQWxhbsSxbiBnw7Zyw7xuw7xyIG9sdXAgb2xtYWTEscSfxLEuXG4gICAqXG4gICAqIEVOOiBXaGV0aGVyIHRoZSBmaWVsZCBpcyB2aXNpYmxlLlxuICAgKi9cbiAgdmlzaWJsZTogU2lnbmFsPGJvb2xlYW4+O1xuXG4gIC8qKlxuICAgKiBUUjogQWxhbsSxbiBha3RpZiAoZW5hYmxlZCkgb2x1cCBvbG1hZMSxxJ/EsS5cbiAgICpcbiAgICogRU46IFdoZXRoZXIgdGhlIGZpZWxkIGlzIGVuYWJsZWQuXG4gICAqL1xuICBlbmFibGVkOiBTaWduYWw8Ym9vbGVhbj47XG5cbiAgLyoqXG4gICAqIFRSOiBIZXNhcGxhbm3EscWfIGRlxJ9lciAoY29tcHV0ZSBmb25rc2l5b251IHZhcnNhKS5cbiAgICpcbiAgICogRU46IENvbXB1dGVkIHZhbHVlIChpZiBjb21wdXRlIGZ1bmN0aW9uIGV4aXN0cykuXG4gICAqL1xuICBjb21wdXRlZFZhbHVlOiBTaWduYWw8dW5rbm93bj47XG59XG5cbi8qKlxuICogVFI6IEZvcm0gacOnaW5kZWtpIGFsYW4gYmHEn8SxbWzEsWzEsWtsYXLEsW7EsSB5w7ZuZXRlbiBzxLFuxLFmLlxuICogQW5ndWxhciBTaWduYWxzIHZlIGVmZmVjdCBrdWxsYW5hcmFrIHJlYWt0aWYgYmHEn8SxbWzEsWzEsWsgaXpsZW1lIHNhxJ9sYXIuXG4gKlxuICogRU46IENsYXNzIG1hbmFnaW5nIGZpZWxkIGRlcGVuZGVuY2llcyB3aXRoaW4gYSBmb3JtLlxuICogUHJvdmlkZXMgcmVhY3RpdmUgZGVwZW5kZW5jeSB0cmFja2luZyB1c2luZyBBbmd1bGFyIFNpZ25hbHMgYW5kIGVmZmVjdHMuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IHJlc29sdmVyID0gbmV3IERlcGVuZGVuY3lSZXNvbHZlcigpO1xuICpcbiAqIC8vIEJhxJ/EsW1sxLFsxLFrIHRhbsSxbWxhXG4gKiByZXNvbHZlci5yZWdpc3RlcignY2l0eScsIHtcbiAqICAgZGVwZW5kc09uOiBbJ2NvdW50cnknXSxcbiAqICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IHZhbHVlc1snY291bnRyeSddICE9IG51bGwsXG4gKiAgIG9uRGVwZW5kZW5jeUNoYW5nZTogKF8sIGN0eCkgPT4gY3R4LnJlc2V0KClcbiAqIH0pO1xuICpcbiAqIC8vIEhlc2FwbGFtYSBiYcSfxLFtbMSxbMSxxJ/EsVxuICogcmVzb2x2ZXIucmVnaXN0ZXIoJ3RvdGFsJywge1xuICogICBkZXBlbmRzT246IFsncXVhbnRpdHknLCAncHJpY2UnXSxcbiAqICAgY29tcHV0ZTogKHZhbHVlcykgPT4gKHZhbHVlc1sncXVhbnRpdHknXSB8fCAwKSAqICh2YWx1ZXNbJ3ByaWNlJ10gfHwgMClcbiAqIH0pO1xuICpcbiAqIC8vIEZvcm0gZGXEn2VybGVyaSBpbGUgYmHFn2xhdFxuICogcmVzb2x2ZXIuaW5pdGlhbGl6ZShmb3JtVmFsdWVzU2lnbmFsLCBzZXRGaWVsZFZhbHVlLCByZXNldEZpZWxkKTtcbiAqXG4gKiAvLyBVSSdkYSBrdWxsYW5cbiAqIEBpZiAocmVzb2x2ZXIuaXNWaXNpYmxlKCdjaXR5JykpIHtcbiAqICAgPGlucHV0IGZvcm1Db250cm9sTmFtZT1cImNpdHlcIiAvPlxuICogfVxuICogYGBgXG4gKi9cbmV4cG9ydCBjbGFzcyBEZXBlbmRlbmN5UmVzb2x2ZXIge1xuICBwcml2YXRlIGRlcGVuZGVuY2llcyA9IG5ldyBNYXA8c3RyaW5nLCBGaWVsZERlcGVuZGVuY3k+KCk7XG4gIHByaXZhdGUgZmllbGRTdGF0ZXMgPSBuZXcgTWFwPHN0cmluZywgRmllbGREZXBlbmRlbmN5U3RhdGU+KCk7XG4gIHByaXZhdGUgZWZmZWN0Q2xlYW51cHM6ICgoKSA9PiB2b2lkKVtdID0gW107XG4gIHByaXZhdGUgaW5pdGlhbGl6ZWQgPSBmYWxzZTtcblxuICAvKipcbiAgICogVFI6IEJpciBhbGFuIGnDp2luIGJhxJ/EsW1sxLFsxLFrIGt1cmFsxLEga2F5ZGVkZXIuXG4gICAqXG4gICAqIEVOOiBSZWdpc3RlcnMgYSBkZXBlbmRlbmN5IHJ1bGUgZm9yIGEgZmllbGQuXG4gICAqXG4gICAqIEBwYXJhbSBmaWVsZE5hbWUgLSBUUjogQmHEn8SxbWzEsWzEscSfxLFuIGFpdCBvbGR1xJ91IGFsYW4gLyBFTjogRmllbGQgdGhlIGRlcGVuZGVuY3kgYmVsb25ncyB0b1xuICAgKiBAcGFyYW0gZGVwZW5kZW5jeSAtIFRSOiBCYcSfxLFtbMSxbMSxayB0YW7EsW3EsSAvIEVOOiBEZXBlbmRlbmN5IGRlZmluaXRpb25cbiAgICovXG4gIHJlZ2lzdGVyKGZpZWxkTmFtZTogc3RyaW5nLCBkZXBlbmRlbmN5OiBGaWVsZERlcGVuZGVuY3kpOiB2b2lkIHtcbiAgICB0aGlzLmRlcGVuZGVuY2llcy5zZXQoZmllbGROYW1lLCBkZXBlbmRlbmN5KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogQmlyZGVuIGZhemxhIGJhxJ/EsW1sxLFsxLHEn8SxIHRlayBzZWZlcmRlIGtheWRlZGVyLlxuICAgKlxuICAgKiBFTjogUmVnaXN0ZXJzIG11bHRpcGxlIGRlcGVuZGVuY2llcyBhdCBvbmNlLlxuICAgKlxuICAgKiBAcGFyYW0gZGVwZW5kZW5jaWVzIC0gVFI6IEJhxJ/EsW1sxLFsxLFrIGhhcml0YXPEsSAvIEVOOiBEZXBlbmRlbmNpZXMgbWFwXG4gICAqL1xuICByZWdpc3RlckFsbChkZXBlbmRlbmNpZXM6IFJlY29yZDxzdHJpbmcsIEZpZWxkRGVwZW5kZW5jeT4pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IFtmaWVsZE5hbWUsIGRlcGVuZGVuY3ldIG9mIE9iamVjdC5lbnRyaWVzKGRlcGVuZGVuY2llcykpIHtcbiAgICAgIHRoaXMucmVnaXN0ZXIoZmllbGROYW1lLCBkZXBlbmRlbmN5KTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogVFI6IEJhxJ/EsW1sxLFsxLFrIGl6bGVtZSBtZWthbml6bWFzxLFuxLEgYmHFn2xhdMSxci5cbiAgICogRm9ybSd1biB2YWx1ZXMgc2lueWFsaW5lIGFib25lIG9sdXIgdmUgZGXEn2nFn2lrbGlrbGVyZGUga3VyYWxsYXLEsSDDp2FsxLHFn3TEsXLEsXIuXG4gICAqXG4gICAqIEVOOiBJbml0aWFsaXplcyB0aGUgZGVwZW5kZW5jeSB0cmFja2luZyBtZWNoYW5pc20uXG4gICAqIFN1YnNjcmliZXMgdG8gZm9ybSdzIHZhbHVlcyBzaWduYWwgYW5kIGV4ZWN1dGVzIHJ1bGVzIG9uIGNoYW5nZXMuXG4gICAqXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogRm9ybSBkZcSfZXJsZXJpbmkgacOnZXJlbiBzaW55YWwgLyBFTjogU2lnbmFsIGNvbnRhaW5pbmcgZm9ybSB2YWx1ZXNcbiAgICogQHBhcmFtIHNldEZpZWxkVmFsdWUgLSBUUjogQWxhbiBkZcSfZXJpIGF0YW1hIGZvbmtzaXlvbnUgLyBFTjogRmllbGQgdmFsdWUgc2V0dGVyIGZ1bmN0aW9uXG4gICAqIEBwYXJhbSByZXNldEZpZWxkIC0gVFI6IEFsYW4gc8SxZsSxcmxhbWEgZm9ua3NpeW9udSAvIEVOOiBGaWVsZCByZXNldCBmdW5jdGlvblxuICAgKlxuICAgKiBAdGhyb3dzIEVycm9yIC0gVFI6IETDtm5nw7xzZWwgYmHEn8SxbWzEsWzEsWsgdGVzcGl0IGVkaWxpcnNlIC8gRU46IElmIGNpcmN1bGFyIGRlcGVuZGVuY3kgZGV0ZWN0ZWRcbiAgICovXG4gIGluaXRpYWxpemUoXG4gICAgdmFsdWVzOiBTaWduYWw8UmVjb3JkPHN0cmluZywgdW5rbm93bj4+LFxuICAgIHNldEZpZWxkVmFsdWU6IChuYW1lOiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKSA9PiB2b2lkLFxuICAgIHJlc2V0RmllbGQ6IChuYW1lOiBzdHJpbmcpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgLy8gVFI6IMOWbmNla2kgZWZmZWN0J2xlcmkgdGVtaXpsZVxuICAgIC8vIEVOOiBDbGVhbiB1cCBwcmV2aW91cyBlZmZlY3RzXG4gICAgdGhpcy5jbGVhbnVwKCk7XG5cbiAgICAvLyBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayBrb250cm9sw7xcbiAgICAvLyBFTjogQ2lyY3VsYXIgZGVwZW5kZW5jeSBjaGVja1xuICAgIGlmICh0aGlzLmhhc0NpcmN1bGFyRGVwZW5kZW5jeSgpKSB7XG4gICAgICBjb25zdCBjeWNsZXMgPSB0aGlzLmZpbmRDaXJjdWxhckRlcGVuZGVuY2llcygpO1xuICAgICAgY29uc3QgY3ljbGVTdHIgPSBjeWNsZXMubWFwKGMgPT4gYy5qb2luKCcg4oaSICcpKS5qb2luKCcsICcpO1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgICBgW3ppZ25hbF0gRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB0ZXNwaXQgZWRpbGRpOiAke2N5Y2xlU3RyfS4gYCArXG4gICAgICAgIGBCdSBzb25zdXogZMO2bmfDvHllIG5lZGVuIG9sdXIuIEFsYW4gYmHEn8SxbWzEsWzEsWtsYXLEsW7EsSBnw7Z6ZGVuIGdlw6dpcmluLmBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBbZmllbGROYW1lLCBkZXBdIG9mIHRoaXMuZGVwZW5kZW5jaWVzKSB7XG4gICAgICAvLyBUUjogRHVydW0gc2lueWFsbGVyaW5pIG9sdcWfdHVyXG4gICAgICAvLyBFTjogQ3JlYXRlIHN0YXRlIHNpZ25hbHNcbiAgICAgIGNvbnN0IHZpc2libGUgPSBzaWduYWwodHJ1ZSk7XG4gICAgICBjb25zdCBlbmFibGVkID0gc2lnbmFsKHRydWUpO1xuICAgICAgY29uc3QgY29tcHV0ZWRWYWx1ZSA9IHNpZ25hbDx1bmtub3duPih1bmRlZmluZWQpO1xuXG4gICAgICB0aGlzLmZpZWxkU3RhdGVzLnNldChmaWVsZE5hbWUsIHsgdmlzaWJsZSwgZW5hYmxlZCwgY29tcHV0ZWRWYWx1ZSB9KTtcblxuICAgICAgLy8gVFI6IEJhxJ/EsW1sxLFsxLFrbGFyxLEgaXpsZW1layBpw6dpbiBlZmZlY3Qgb2x1xZ90dXJcbiAgICAgIC8vIEVOOiBDcmVhdGUgZWZmZWN0IHRvIHdhdGNoIGRlcGVuZGVuY2llc1xuICAgICAgY29uc3QgY2xlYW51cCA9IGVmZmVjdCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGN1cnJlbnRWYWx1ZXMgPSB2YWx1ZXMoKTtcblxuICAgICAgICAvLyBUUjogR8O2csO8bsO8cmzDvGsga29udHJvbMO8XG4gICAgICAgIC8vIEVOOiBWaXNpYmlsaXR5IGNoZWNrXG4gICAgICAgIGlmIChkZXAuc2hvd1doZW4pIHtcbiAgICAgICAgICB2aXNpYmxlLnNldChkZXAuc2hvd1doZW4oY3VycmVudFZhbHVlcykpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVFI6IEFrdGlmbGlrIGtvbnRyb2zDvFxuICAgICAgICAvLyBFTjogRW5hYmxlZCBjaGVja1xuICAgICAgICBpZiAoZGVwLmVuYWJsZVdoZW4pIHtcbiAgICAgICAgICBlbmFibGVkLnNldChkZXAuZW5hYmxlV2hlbihjdXJyZW50VmFsdWVzKSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBUUjogSGVzYXBsYW1hXG4gICAgICAgIC8vIEVOOiBDb21wdXRhdGlvblxuICAgICAgICBpZiAoZGVwLmNvbXB1dGUpIHtcbiAgICAgICAgICBjb25zdCBjb21wdXRlZCA9IGRlcC5jb21wdXRlKGN1cnJlbnRWYWx1ZXMpO1xuICAgICAgICAgIGNvbXB1dGVkVmFsdWUuc2V0KGNvbXB1dGVkKTtcbiAgICAgICAgICAvLyBUUjogSGVzYXBsYW5hbiBkZcSfZXJpIGZvcm1hIHlhelxuICAgICAgICAgIC8vIEVOOiBXcml0ZSBjb21wdXRlZCB2YWx1ZSB0byBmb3JtXG4gICAgICAgICAgc2V0RmllbGRWYWx1ZShmaWVsZE5hbWUsIGNvbXB1dGVkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFRSOiBCYcSfxLFtbMSxbMSxayBkZcSfacWfaW0gY2FsbGJhY2snaVxuICAgICAgICAvLyBFTjogRGVwZW5kZW5jeSBjaGFuZ2UgY2FsbGJhY2tcbiAgICAgICAgaWYgKGRlcC5vbkRlcGVuZGVuY3lDaGFuZ2UpIHtcbiAgICAgICAgICBjb25zdCBjb250ZXh0OiBEZXBlbmRlbmN5Q29udGV4dCA9IHtcbiAgICAgICAgICAgIGZpZWxkTmFtZSxcbiAgICAgICAgICAgIHJlc2V0OiAoKSA9PiByZXNldEZpZWxkKGZpZWxkTmFtZSksXG4gICAgICAgICAgICBzZXRWYWx1ZTogKHZhbHVlKSA9PiBzZXRGaWVsZFZhbHVlKGZpZWxkTmFtZSwgdmFsdWUpLFxuICAgICAgICAgIH07XG4gICAgICAgICAgZGVwLm9uRGVwZW5kZW5jeUNoYW5nZShjdXJyZW50VmFsdWVzLCBjb250ZXh0KTtcbiAgICAgICAgfVxuICAgICAgfSwgeyBhbGxvd1NpZ25hbFdyaXRlczogdHJ1ZSB9KTtcblxuICAgICAgdGhpcy5lZmZlY3RDbGVhbnVwcy5wdXNoKGNsZWFudXAuZGVzdHJveS5iaW5kKGNsZWFudXApKTtcbiAgICB9XG5cbiAgICB0aGlzLmluaXRpYWxpemVkID0gdHJ1ZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogQmlyIGFsYW7EsW4gYmHEn8SxbWzEsWzEsWsgZHVydW11bnUgZ2V0aXJpci5cbiAgICpcbiAgICogRU46IEdldHMgdGhlIGRlcGVuZGVuY3kgc3RhdGUgb2YgYSBmaWVsZC5cbiAgICpcbiAgICogQHBhcmFtIGZpZWxkTmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxuICAgKiBAcmV0dXJucyBUUjogQmHEn8SxbWzEsWzEsWsgZHVydW11IHZleWEgdW5kZWZpbmVkIC8gRU46IERlcGVuZGVuY3kgc3RhdGUgb3IgdW5kZWZpbmVkXG4gICAqL1xuICBnZXRTdGF0ZShmaWVsZE5hbWU6IHN0cmluZyk6IEZpZWxkRGVwZW5kZW5jeVN0YXRlIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5maWVsZFN0YXRlcy5nZXQoZmllbGROYW1lKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogQWxhbsSxbiDFn3UgYW4gZ8O2csO8bsO8ciBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cbiAgICpcbiAgICogRU46IENoZWNrcyBpZiB0aGUgZmllbGQgaXMgY3VycmVudGx5IHZpc2libGUuXG4gICAqXG4gICAqIEBwYXJhbSBmaWVsZE5hbWUgLSBUUjogQWxhbiBhZMSxIC8gRU46IEZpZWxkIG5hbWVcbiAgICogQHJldHVybnMgVFI6IEfDtnLDvG7DvHJsw7xrIGR1cnVtdSAvIEVOOiBWaXNpYmlsaXR5IHN0YXR1c1xuICAgKi9cbiAgaXNWaXNpYmxlKGZpZWxkTmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmZpZWxkU3RhdGVzLmdldChmaWVsZE5hbWUpO1xuICAgIHJldHVybiBzdGF0ZT8udmlzaWJsZSgpID8/IHRydWU7XG4gIH1cblxuICAvKipcbiAgICogVFI6IEFsYW7EsW4gxZ91IGFuIGFrdGlmIChlbmFibGVkKSBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cbiAgICpcbiAgICogRU46IENoZWNrcyBpZiB0aGUgZmllbGQgaXMgY3VycmVudGx5IGVuYWJsZWQuXG4gICAqXG4gICAqIEBwYXJhbSBmaWVsZE5hbWUgLSBUUjogQWxhbiBhZMSxIC8gRU46IEZpZWxkIG5hbWVcbiAgICogQHJldHVybnMgVFI6IEFrdGlmbGlrIGR1cnVtdSAvIEVOOiBFbmFibGVkIHN0YXR1c1xuICAgKi9cbiAgaXNFbmFibGVkKGZpZWxkTmFtZTogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmZpZWxkU3RhdGVzLmdldChmaWVsZE5hbWUpO1xuICAgIHJldHVybiBzdGF0ZT8uZW5hYmxlZCgpID8/IHRydWU7XG4gIH1cblxuICAvKipcbiAgICogVFI6IEFsYW7EsW4gaGVzYXBsYW5txLHFnyBkZcSfZXJpbmkgZ2V0aXJpci5cbiAgICpcbiAgICogRU46IEdldHMgdGhlIGNvbXB1dGVkIHZhbHVlIG9mIHRoZSBmaWVsZC5cbiAgICpcbiAgICogQHBhcmFtIGZpZWxkTmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxuICAgKiBAcmV0dXJucyBUUjogSGVzYXBsYW5txLHFnyBkZcSfZXIgLyBFTjogQ29tcHV0ZWQgdmFsdWVcbiAgICovXG4gIGdldENvbXB1dGVkVmFsdWUoZmllbGROYW1lOiBzdHJpbmcpOiB1bmtub3duIHtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuZmllbGRTdGF0ZXMuZ2V0KGZpZWxkTmFtZSk7XG4gICAgcmV0dXJuIHN0YXRlPy5jb21wdXRlZFZhbHVlKCk7XG4gIH1cblxuICAvKipcbiAgICogVFI6IEJpciBhbGFuxLFuIGhhbmdpIGFsYW5sYXJhIGJhxJ9sxLEgb2xkdcSfdW51IGxpc3RlbGVyLlxuICAgKlxuICAgKiBFTjogTGlzdHMgd2hpY2ggZmllbGRzIGEgZmllbGQgZGVwZW5kcyBvbi5cbiAgICpcbiAgICogQHBhcmFtIGZpZWxkTmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxuICAgKiBAcmV0dXJucyBUUjogQmHEn8SxbWzEsWzEsWsgbGlzdGVzaSAvIEVOOiBMaXN0IG9mIGRlcGVuZGVuY2llc1xuICAgKi9cbiAgZ2V0RGVwZW5kZW5jaWVzKGZpZWxkTmFtZTogc3RyaW5nKTogc3RyaW5nW10ge1xuICAgIHJldHVybiB0aGlzLmRlcGVuZGVuY2llcy5nZXQoZmllbGROYW1lKT8uZGVwZW5kc09uID8/IFtdO1xuICB9XG5cbiAgLyoqXG4gICAqIFRSOiBWZXJpbGVuIGJpciBhbGFuYSBiYcSfxLFtbMSxIG9sYW4gZGnEn2VyIGFsYW5sYXLEsSBsaXN0ZWxlci5cbiAgICpcbiAgICogRU46IExpc3RzIG90aGVyIGZpZWxkcyB0aGF0IGRlcGVuZCBvbiBhIGdpdmVuIGZpZWxkLlxuICAgKlxuICAgKiBAcGFyYW0gZmllbGROYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXG4gICAqIEByZXR1cm5zIFRSOiBCYcSfxLFtbMSxIGFsYW4gbGlzdGVzaSAvIEVOOiBMaXN0IG9mIGRlcGVuZGVudCBmaWVsZHNcbiAgICovXG4gIGdldERlcGVuZGVudHMoZmllbGROYW1lOiBzdHJpbmcpOiBzdHJpbmdbXSB7XG4gICAgY29uc3QgZGVwZW5kZW50czogc3RyaW5nW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IFtuYW1lLCBkZXBdIG9mIHRoaXMuZGVwZW5kZW5jaWVzKSB7XG4gICAgICBpZiAoZGVwLmRlcGVuZHNPbi5pbmNsdWRlcyhmaWVsZE5hbWUpKSB7XG4gICAgICAgIGRlcGVuZGVudHMucHVzaChuYW1lKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRlcGVuZGVudHM7XG4gIH1cblxuICAvKipcbiAgICogVFI6IETDtm5nw7xzZWwgYmHEn8SxbWzEsWzEsWsgb2x1cCBvbG1hZMSxxJ/EsW7EsSBrb250cm9sIGVkZXIuXG4gICAqXG4gICAqIEVOOiBDaGVja3MgaWYgdGhlcmUgaXMgYSBjaXJjdWxhciBkZXBlbmRlbmN5LlxuICAgKlxuICAgKiBAcmV0dXJucyBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB2YXJzYSB0cnVlIC8gRU46IFRydWUgaWYgY2lyY3VsYXIgZGVwZW5kZW5jeSBleGlzdHNcbiAgICovXG4gIGhhc0NpcmN1bGFyRGVwZW5kZW5jeSgpOiBib29sZWFuIHtcbiAgICBjb25zdCB2aXNpdGVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgcmVjdXJzaW9uU3RhY2sgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGNvbnN0IGhhc0N5Y2xlID0gKG5vZGU6IHN0cmluZyk6IGJvb2xlYW4gPT4ge1xuICAgICAgaWYgKHJlY3Vyc2lvblN0YWNrLmhhcyhub2RlKSkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAodmlzaXRlZC5oYXMobm9kZSkpIHJldHVybiBmYWxzZTtcblxuICAgICAgdmlzaXRlZC5hZGQobm9kZSk7XG4gICAgICByZWN1cnNpb25TdGFjay5hZGQobm9kZSk7XG5cbiAgICAgIGNvbnN0IGRlcHMgPSB0aGlzLmRlcGVuZGVuY2llcy5nZXQobm9kZSk/LmRlcGVuZHNPbiA/PyBbXTtcbiAgICAgIGZvciAoY29uc3QgZGVwIG9mIGRlcHMpIHtcbiAgICAgICAgaWYgKGhhc0N5Y2xlKGRlcCkpIHJldHVybiB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZWN1cnNpb25TdGFjay5kZWxldGUobm9kZSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgbmFtZSBvZiB0aGlzLmRlcGVuZGVuY2llcy5rZXlzKCkpIHtcbiAgICAgIGlmIChoYXNDeWNsZShuYW1lKSkgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB6aW5jaXJsZXJpbmkgYnVsdXIuXG4gICAqXG4gICAqIEVOOiBGaW5kcyBjaXJjdWxhciBkZXBlbmRlbmN5IGNoYWlucy5cbiAgICpcbiAgICogQHJldHVybnMgVFI6IETDtm5nw7xzZWwgemluY2lyIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBjaXJjdWxhciBjaGFpbnNcbiAgICovXG4gIGZpbmRDaXJjdWxhckRlcGVuZGVuY2llcygpOiBzdHJpbmdbXVtdIHtcbiAgICBjb25zdCBjeWNsZXM6IHN0cmluZ1tdW10gPSBbXTtcbiAgICBjb25zdCB2aXNpdGVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgcmVjdXJzaW9uU3RhY2sgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBwYXRoOiBzdHJpbmdbXSA9IFtdO1xuXG4gICAgY29uc3QgZmluZEN5Y2xlcyA9IChub2RlOiBzdHJpbmcpOiB2b2lkID0+IHtcbiAgICAgIGlmIChyZWN1cnNpb25TdGFjay5oYXMobm9kZSkpIHtcbiAgICAgICAgY29uc3QgY3ljbGVTdGFydCA9IHBhdGguaW5kZXhPZihub2RlKTtcbiAgICAgICAgaWYgKGN5Y2xlU3RhcnQgIT09IC0xKSB7XG4gICAgICAgICAgY3ljbGVzLnB1c2goWy4uLnBhdGguc2xpY2UoY3ljbGVTdGFydCksIG5vZGVdKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh2aXNpdGVkLmhhcyhub2RlKSkgcmV0dXJuO1xuXG4gICAgICB2aXNpdGVkLmFkZChub2RlKTtcbiAgICAgIHJlY3Vyc2lvblN0YWNrLmFkZChub2RlKTtcbiAgICAgIHBhdGgucHVzaChub2RlKTtcblxuICAgICAgY29uc3QgZGVwcyA9IHRoaXMuZGVwZW5kZW5jaWVzLmdldChub2RlKT8uZGVwZW5kc09uID8/IFtdO1xuICAgICAgZm9yIChjb25zdCBkZXAgb2YgZGVwcykge1xuICAgICAgICBmaW5kQ3ljbGVzKGRlcCk7XG4gICAgICB9XG5cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICByZWN1cnNpb25TdGFjay5kZWxldGUobm9kZSk7XG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgbmFtZSBvZiB0aGlzLmRlcGVuZGVuY2llcy5rZXlzKCkpIHtcbiAgICAgIHZpc2l0ZWQuY2xlYXIoKTtcbiAgICAgIHJlY3Vyc2lvblN0YWNrLmNsZWFyKCk7XG4gICAgICBwYXRoLmxlbmd0aCA9IDA7XG4gICAgICBmaW5kQ3ljbGVzKG5hbWUpO1xuICAgIH1cblxuICAgIHJldHVybiBjeWNsZXM7XG4gIH1cblxuICAvKipcbiAgICogVFI6IFTDvG0gZWZmZWN0J2xlcmkgdmUgZHVydW1sYXLEsSB0ZW1pemxlci5cbiAgICpcbiAgICogRU46IENsZWFucyB1cCBhbGwgZWZmZWN0cyBhbmQgc3RhdGVzLlxuICAgKi9cbiAgY2xlYW51cCgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNsZWFudXAgb2YgdGhpcy5lZmZlY3RDbGVhbnVwcykge1xuICAgICAgY2xlYW51cCgpO1xuICAgIH1cbiAgICB0aGlzLmVmZmVjdENsZWFudXBzID0gW107XG4gICAgdGhpcy5maWVsZFN0YXRlcy5jbGVhcigpO1xuICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSBmYWxzZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBUUjogUmVzb2x2ZXInxLFuIGJhxZ9sYXTEsWzEsXAgYmHFn2xhdMSxbG1hZMSxxJ/EsW7EsSBkw7ZuZXIuXG4gICAqXG4gICAqIEVOOiBSZXR1cm5zIHdoZXRoZXIgdGhlIHJlc29sdmVyIGlzIGluaXRpYWxpemVkLlxuICAgKi9cbiAgaXNJbml0aWFsaXplZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5pbml0aWFsaXplZDtcbiAgfVxufVxuXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gVFI6IFlheWfEsW4gQmHEn8SxbWzEsWzEsWsgS2FsxLFwbGFyxLEgKEZhY3RvcnkgRnVuY3Rpb25zKVxuLy8gRU46IENvbW1vbiBEZXBlbmRlbmN5IFBhdHRlcm5zIChGYWN0b3J5IEZ1bmN0aW9ucylcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbi8qKlxuICogVFI6IFPEsWsga3VsbGFuxLFsYW4gYmHEn8SxbWzEsWzEsWsgc2VuYXJ5b2xhcsSxIGnDp2luIHlhcmTEsW1jxLEgxZ9hYmxvbmxhci5cbiAqIEtvZCB0ZWtyYXLEsW7EsSDDtm5sZW1layB2ZSBva3VuYWJpbGlybGnEn2kgYXJ0xLFybWFrIGnDp2luIGt1bGxhbsSxbMSxci5cbiAqXG4gKiBFTjogSGVscGVyIHRlbXBsYXRlcyBmb3IgY29tbW9uIGRlcGVuZGVuY3kgc2NlbmFyaW9zLlxuICogVXNlZCB0byBwcmV2ZW50IGNvZGUgZHVwbGljYXRpb24gYW5kIGltcHJvdmUgcmVhZGFiaWxpdHkuXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIGNvbnN0IGRlcGVuZGVuY2llcyA9IHtcbiAqICAgY2l0eTogRGVwZW5kZW5jeVBhdHRlcm5zLnNob3dXaGVuRXF1YWxzKCdjb3VudHJ5JywgJ1RSJyksXG4gKiAgIHN0YXRlOiBEZXBlbmRlbmN5UGF0dGVybnMuc2hvd1doZW5FcXVhbHMoJ2NvdW50cnknLCAnVVMnKSxcbiAqICAgdG90YWw6IERlcGVuZGVuY3lQYXR0ZXJucy5tdWx0aXBseShbJ3F1YW50aXR5JywgJ3ByaWNlJ10pLFxuICogICBmdWxsTmFtZTogRGVwZW5kZW5jeVBhdHRlcm5zLmNvbmNhdChbJ2ZpcnN0TmFtZScsICdsYXN0TmFtZSddLCAnICcpXG4gKiB9O1xuICpcbiAqIHJlc29sdmVyLnJlZ2lzdGVyQWxsKGRlcGVuZGVuY2llcyk7XG4gKiBgYGBcbiAqL1xuZXhwb3J0IGNvbnN0IERlcGVuZGVuY3lQYXR0ZXJucyA9IHtcbiAgLyoqXG4gICAqIFRSOiBCYcWfa2EgYmlyIGFsYW7EsW4gZGXEn2VyaSBYJ2UgZcWfaXRzZSBnw7ZzdGVyLlxuICAgKlxuICAgKiBFTjogU2hvdyBpZiBhbm90aGVyIGZpZWxkJ3MgdmFsdWUgZXF1YWxzIFguXG4gICAqL1xuICBzaG93V2hlbkVxdWFsczogKGRlcGVuZHNPbjogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xuICAgIGRlcGVuZHNPbjogW2RlcGVuZHNPbl0sXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IHZhbHVlc1tkZXBlbmRzT25dID09PSB2YWx1ZSxcbiAgfSksXG5cbiAgLyoqXG4gICAqIFRSOiBCYcWfa2EgYmlyIGFsYW7EsW4gZGXEn2VyaSBkb2x1eXNhIChUcnV0aHkpIGfDtnN0ZXIuXG4gICAqXG4gICAqIEVOOiBTaG93IGlmIGFub3RoZXIgZmllbGQncyB2YWx1ZSBpcyBUcnV0aHkuXG4gICAqL1xuICBzaG93V2hlblRydXRoeTogKGRlcGVuZHNPbjogc3RyaW5nKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XG4gICAgZGVwZW5kc09uOiBbZGVwZW5kc09uXSxcbiAgICBzaG93V2hlbjogKHZhbHVlcykgPT4gQm9vbGVhbih2YWx1ZXNbZGVwZW5kc09uXSksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogQmHFn2thIGJpciBhbGFuxLFuIGRlxJ9lcmkgYm/Fn3NhIChGYWxzeSkgZ8O2c3Rlci5cbiAgICpcbiAgICogRU46IFNob3cgaWYgYW5vdGhlciBmaWVsZCdzIHZhbHVlIGlzIEZhbHN5LlxuICAgKi9cbiAgc2hvd1doZW5GYWxzeTogKGRlcGVuZHNPbjogc3RyaW5nKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XG4gICAgZGVwZW5kc09uOiBbZGVwZW5kc09uXSxcbiAgICBzaG93V2hlbjogKHZhbHVlcykgPT4gIXZhbHVlc1tkZXBlbmRzT25dLFxuICB9KSxcblxuICAvKipcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbsSxbiBkZcSfZXJpIHZlcmlsZW4gbGlzdGVkZXlzZSBnw7ZzdGVyLlxuICAgKlxuICAgKiBFTjogU2hvdyBpZiBhbm90aGVyIGZpZWxkJ3MgdmFsdWUgaXMgaW4gdGhlIGdpdmVuIGxpc3QuXG4gICAqL1xuICBzaG93V2hlbkluOiAoZGVwZW5kc09uOiBzdHJpbmcsIGFsbG93ZWRWYWx1ZXM6IHVua25vd25bXSk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xuICAgIGRlcGVuZHNPbjogW2RlcGVuZHNPbl0sXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IGFsbG93ZWRWYWx1ZXMuaW5jbHVkZXModmFsdWVzW2RlcGVuZHNPbl0pLFxuICB9KSxcblxuICAvKipcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbsSxbiBkZcSfZXJpIHZlcmlsZW4gbGlzdGVkZSBERcSexLBMU0UgZ8O2c3Rlci5cbiAgICpcbiAgICogRU46IFNob3cgaWYgYW5vdGhlciBmaWVsZCdzIHZhbHVlIGlzIE5PVCBpbiB0aGUgZ2l2ZW4gbGlzdC5cbiAgICovXG4gIHNob3dXaGVuTm90SW46IChkZXBlbmRzT246IHN0cmluZywgZXhjbHVkZWRWYWx1ZXM6IHVua25vd25bXSk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xuICAgIGRlcGVuZHNPbjogW2RlcGVuZHNPbl0sXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+ICFleGNsdWRlZFZhbHVlcy5pbmNsdWRlcyh2YWx1ZXNbZGVwZW5kc09uXSksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogQmHFn2thIGJpciBhbGFuIGJvxZ9zYSBidSBhbGFuxLEgcGFzaWYgeWFwLlxuICAgKlxuICAgKiBFTjogRGlzYWJsZSB0aGlzIGZpZWxkIGlmIGFub3RoZXIgZmllbGQgaXMgZW1wdHkuXG4gICAqL1xuICBkaXNhYmxlV2hlbkVtcHR5OiAoZGVwZW5kc09uOiBzdHJpbmcpOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IFtkZXBlbmRzT25dLFxuICAgIGVuYWJsZVdoZW46ICh2YWx1ZXMpID0+IHZhbHVlc1tkZXBlbmRzT25dICE9IG51bGwgJiYgdmFsdWVzW2RlcGVuZHNPbl0gIT09ICcnLFxuICB9KSxcblxuICAvKipcbiAgICogVFI6IEJpcmRlbiBmYXpsYSBhbGFuxLFuIHNhecSxc2FsIHRvcGxhbcSxbsSxIGhlc2FwbGEuXG4gICAqXG4gICAqIEVOOiBDb21wdXRlIHRoZSBudW1lcmljYWwgc3VtIG9mIG11bHRpcGxlIGZpZWxkcy5cbiAgICovXG4gIHN1bTogKGZpZWxkczogc3RyaW5nW10pOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICBjb21wdXRlOiAodmFsdWVzKSA9PiBmaWVsZHMucmVkdWNlKChzdW0sIGYpID0+IHN1bSArIChOdW1iZXIodmFsdWVzW2ZdKSB8fCAwKSwgMCksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogxLBraSBhbGFuxLFuIMOnYXJwxLFtxLFuxLEgaGVzYXBsYS5cbiAgICpcbiAgICogRU46IENvbXB1dGUgdGhlIHByb2R1Y3Qgb2YgdHdvIGZpZWxkcy5cbiAgICovXG4gIG11bHRpcGx5OiAoZmllbGRzOiBbc3RyaW5nLCBzdHJpbmddKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XG4gICAgZGVwZW5kc09uOiBmaWVsZHMsXG4gICAgY29tcHV0ZTogKHZhbHVlcykgPT4gKE51bWJlcih2YWx1ZXNbZmllbGRzWzBdXSkgfHwgMCkgKiAoTnVtYmVyKHZhbHVlc1tmaWVsZHNbMV1dKSB8fCAwKSxcbiAgfSksXG5cbiAgLyoqXG4gICAqIFRSOiBCaXJkZW4gZmF6bGEgYWxhbsSxIHN0cmluZyBvbGFyYWsgYmlybGXFn3Rpci5cbiAgICpcbiAgICogRU46IENvbmNhdGVuYXRlIG11bHRpcGxlIGZpZWxkcyBhcyBzdHJpbmcuXG4gICAqL1xuICBjb25jYXQ6IChmaWVsZHM6IHN0cmluZ1tdLCBzZXBhcmF0b3IgPSAnICcpOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICBjb21wdXRlOiAodmFsdWVzKSA9PiBmaWVsZHMubWFwKChmKSA9PiB2YWx1ZXNbZl0gPz8gJycpLmZpbHRlcihCb29sZWFuKS5qb2luKHNlcGFyYXRvciksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogQmHEn8SxbWzEsSBvbHVuYW4gYWxhbiBkZcSfacWfaXJzZSBidSBhbGFuxLEgc8SxZsSxcmxhLlxuICAgKlxuICAgKiBFTjogUmVzZXQgdGhpcyBmaWVsZCBpZiB0aGUgZGVwZW5kZW50IGZpZWxkIGNoYW5nZXMuXG4gICAqL1xuICByZXNldE9uQ2hhbmdlOiAoZGVwZW5kc09uOiBzdHJpbmcpOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IFtkZXBlbmRzT25dLFxuICAgIG9uRGVwZW5kZW5jeUNoYW5nZTogKF8sIGN0eCkgPT4gY3R4LnJlc2V0KCksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogQmHEn8SxbWzEsSBvbHVuYW4gYWxhbmxhcsSxbiBoZXBzaSBkb2x1eXNhIGfDtnN0ZXIuXG4gICAqXG4gICAqIEVOOiBTaG93IGlmIGFsbCBkZXBlbmRlbnQgZmllbGRzIGFyZSBmaWxsZWQuXG4gICAqL1xuICBzaG93V2hlbkFsbEZpbGxlZDogKGZpZWxkczogc3RyaW5nW10pOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICBzaG93V2hlbjogKHZhbHVlcykgPT4gZmllbGRzLmV2ZXJ5KGYgPT4gdmFsdWVzW2ZdICE9IG51bGwgJiYgdmFsdWVzW2ZdICE9PSAnJyksXG4gIH0pLFxuXG4gIC8qKlxuICAgKiBUUjogQmHEn8SxbWzEsSBvbHVuYW4gYWxhbmxhcsSxbiBoZXJoYW5naSBiaXJpIGRvbHV5c2EgZ8O2c3Rlci5cbiAgICpcbiAgICogRU46IFNob3cgaWYgYW55IG9mIHRoZSBkZXBlbmRlbnQgZmllbGRzIGFyZSBmaWxsZWQuXG4gICAqL1xuICBzaG93V2hlbkFueUZpbGxlZDogKGZpZWxkczogc3RyaW5nW10pOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcbiAgICBkZXBlbmRzT246IGZpZWxkcyxcbiAgICBzaG93V2hlbjogKHZhbHVlcykgPT4gZmllbGRzLnNvbWUoZiA9PiB2YWx1ZXNbZl0gIT0gbnVsbCAmJiB2YWx1ZXNbZl0gIT09ICcnKSxcbiAgfSksXG59O1xuIl19