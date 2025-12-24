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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmllbGQtZGVwZW5kZW5jeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9maWVsZC1kZXBlbmRlbmN5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBRSxNQUFNLEVBQUUsTUFBTSxFQUFVLE1BQU0sZUFBZSxDQUFDO0FBNkp2RDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0FnQ0c7QUFDSCxNQUFNLE9BQU8sa0JBQWtCO0lBQ3JCLFlBQVksR0FBRyxJQUFJLEdBQUcsRUFBMkIsQ0FBQztJQUNsRCxXQUFXLEdBQUcsSUFBSSxHQUFHLEVBQWdDLENBQUM7SUFDdEQsY0FBYyxHQUFtQixFQUFFLENBQUM7SUFDcEMsV0FBVyxHQUFHLEtBQUssQ0FBQztJQUU1Qjs7Ozs7OztPQU9HO0lBQ0gsUUFBUSxDQUFDLFNBQWlCLEVBQUUsVUFBMkI7UUFDckQsSUFBSSxDQUFDLFlBQVksQ0FBQyxHQUFHLENBQUMsU0FBUyxFQUFFLFVBQVUsQ0FBQyxDQUFDO0lBQy9DLENBQUM7SUFFRDs7Ozs7O09BTUc7SUFDSCxXQUFXLENBQUMsWUFBNkM7UUFDdkQsS0FBSyxNQUFNLENBQUMsU0FBUyxFQUFFLFVBQVUsQ0FBQyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsWUFBWSxDQUFDLEVBQUUsQ0FBQztZQUNuRSxJQUFJLENBQUMsUUFBUSxDQUFDLFNBQVMsRUFBRSxVQUFVLENBQUMsQ0FBQztRQUN2QyxDQUFDO0lBQ0gsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7T0FZRztJQUNILFVBQVUsQ0FDUixNQUF1QyxFQUN2QyxhQUFxRCxFQUNyRCxVQUFrQztRQUVsQyxpQ0FBaUM7UUFDakMsZ0NBQWdDO1FBQ2hDLElBQUksQ0FBQyxPQUFPLEVBQUUsQ0FBQztRQUVmLG1DQUFtQztRQUNuQyxnQ0FBZ0M7UUFDaEMsSUFBSSxJQUFJLENBQUMscUJBQXFCLEVBQUUsRUFBRSxDQUFDO1lBQ2pDLE1BQU0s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QkFBaUIsRUFBRSxDQUFDLE1BQWdCLEVBQW1CLEVBQUUsQ0FBQyxDQUFDO1FBQ3pELFNBQVMsRUFBRSxNQUFNO1FBQ2pCLFFBQVEsRUFBRSxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sQ0FBQyxDQUFDLENBQUMsSUFBSSxJQUFJLElBQUksTUFBTSxDQUFDLENBQUMsQ0FBQyxLQUFLLEVBQUUsQ0FBQztLQUMvRSxDQUFDO0lBRUY7Ozs7T0FJRztJQUNILGlCQUFpQixFQUFFLENBQUMsTUFBZ0IsRUFBbUIsRUFBRSxDQUFDLENBQUM7UUFDekQsU0FBUyxFQUFFLE1BQU07UUFDakIsUUFBUSxFQUFFLENBQUMsTUFBTSxFQUFFLEVBQUUsQ0FBQyxNQUFNLENBQUMsSUFBSSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxDQUFDLENBQUMsQ0FBQyxJQUFJLElBQUksSUFBSSxNQUFNLENBQUMsQ0FBQyxDQUFDLEtBQUssRUFBRSxDQUFDO0tBQzlFLENBQUM7Q0FDSCxDQUFDIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgc2lnbmFsLCBlZmZlY3QsIFNpZ25hbCB9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IEFsYW4gYmHEn8SxbWzEsWzEsWtsYXLEsSB2ZSBrb8WfdWxsdSBnw7Zyw7xuw7xybMO8ay9ha3RpZmxpayB5w7ZuZXRpbWkuXHJcbiAqIEJpciBhbGFuxLFuIGRpxJ9lciBhbGFubGFyYSBiYcSfbMSxIG9sYXJhayBnw7Zyw7xuw7xyL2dpemxpIHZleWEgYWt0aWYvcGFzaWYgb2xtYXPEsW7EsSBzYcSfbGFyLlxyXG4gKiBBeXLEsWNhIGhlc2FwbGFubcSxxZ8gZGXEn2VybGVyIChjb21wdXRlZCB2YWx1ZXMpIGnDp2luIGRlc3RlayBzdW5hci5cclxuICpcclxuICogRU46IEZpZWxkIGRlcGVuZGVuY2llcyBhbmQgY29uZGl0aW9uYWwgdmlzaWJpbGl0eS9lbmFibGVtZW50IG1hbmFnZW1lbnQuXHJcbiAqIEFsbG93cyBhIGZpZWxkIHRvIGJlIHZpc2libGUvaGlkZGVuIG9yIGVuYWJsZWQvZGlzYWJsZWQgYmFzZWQgb24gb3RoZXIgZmllbGRzLlxyXG4gKiBBbHNvIHByb3ZpZGVzIHN1cHBvcnQgZm9yIGNvbXB1dGVkIHZhbHVlcy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBCaXIgYWxhbsSxbiBkacSfZXIgYWxhbmxhcmEgb2xhbiBiYcSfxLFtbMSxbMSxxJ/EsW7EsSB0YW7EsW1sYXlhbiB5YXDEsWxhbmTEsXJtYS5cclxuICogc2hvd1doZW4sIGVuYWJsZVdoZW4gdmUgY29tcHV0ZSBnaWJpIGtvxZ91bGx1IGRhdnJhbsSxxZ9sYXLEsSB0YW7EsW1sYXIuXHJcbiAqXHJcbiAqIEVOOiBDb25maWd1cmF0aW9uIGRlZmluaW5nIGEgZmllbGQncyBkZXBlbmRlbmN5IG9uIG90aGVyIGZpZWxkcy5cclxuICogRGVmaW5lcyBjb25kaXRpb25hbCBiZWhhdmlvcnMgbGlrZSBzaG93V2hlbiwgZW5hYmxlV2hlbiwgYW5kIGNvbXB1dGUuXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gQmFzaXQgc2hvd1doZW5cclxuICogY29uc3QgZGVwZW5kZW5jeTogRmllbGREZXBlbmRlbmN5ID0ge1xyXG4gKiAgIGRlcGVuZHNPbjogWydjb3VudHJ5J10sXHJcbiAqICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IHZhbHVlc1snY291bnRyeSddID09PSAnVFInXHJcbiAqIH07XHJcbiAqXHJcbiAqIC8vIEhlc2FwbGFubcSxxZ8gZGXEn2VyXHJcbiAqIGNvbnN0IHRvdGFsRGVwOiBGaWVsZERlcGVuZGVuY3kgPSB7XHJcbiAqICAgZGVwZW5kc09uOiBbJ3F1YW50aXR5JywgJ3ByaWNlJ10sXHJcbiAqICAgY29tcHV0ZTogKHZhbHVlcykgPT4gKHZhbHVlc1sncXVhbnRpdHknXSBhcyBudW1iZXIpICogKHZhbHVlc1sncHJpY2UnXSBhcyBudW1iZXIpXHJcbiAqIH07XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGludGVyZmFjZSBGaWVsZERlcGVuZGVuY3kge1xyXG4gIC8qKlxyXG4gICAqIFRSOiBCdSBhbGFuxLFuIGJhxJ9sxLEgb2xkdcSfdSBkacSfZXIgYWxhbmxhcsSxbiBpc2ltbGVyaS5cclxuICAgKiBCdSBhbGFubGFyZGFraSBkZcSfacWfaWtsaWtsZXIgaXpsZW5pci5cclxuICAgKlxyXG4gICAqIEVOOiBOYW1lcyBvZiBvdGhlciBmaWVsZHMgdGhpcyBmaWVsZCBkZXBlbmRzIG9uLlxyXG4gICAqIENoYW5nZXMgaW4gdGhlc2UgZmllbGRzIGFyZSB0cmFja2VkLlxyXG4gICAqL1xyXG4gIGRlcGVuZHNPbjogc3RyaW5nW107XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBBbGFuxLFuIGfDtnLDvG7DvHIgb2x1cCBvbG1heWFjYcSfxLFuxLEgYmVsaXJsZXllbiBrb8WfdWwgZm9ua3NpeW9udS5cclxuICAgKiB0cnVlIGTDtm5lcnNlIGFsYW4gZ8O2c3RlcmlsaXIsIGZhbHNlIGTDtm5lcnNlIGdpemxlbmlyLlxyXG4gICAqXHJcbiAgICogRU46IENvbmRpdGlvbmFsIGZ1bmN0aW9uIGRldGVybWluaW5nIHdoZXRoZXIgdGhlIGZpZWxkIHdpbGwgYmUgdmlzaWJsZS5cclxuICAgKiBJZiByZXR1cm5zIHRydWUsIHRoZSBmaWVsZCBpcyBzaG93bjsgaWYgZmFsc2UsIGl0J3MgaGlkZGVuLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIHZhbHVlcyAtIFRSOiBUw7xtIGZvcm0gZGXEn2VybGVyaSAvIEVOOiBBbGwgZm9ybSB2YWx1ZXNcclxuICAgKiBAcmV0dXJucyBUUjogR8O2csO8bsO8cmzDvGsgZHVydW11IC8gRU46IFZpc2liaWxpdHkgc3RhdHVzXHJcbiAgICovXHJcbiAgc2hvd1doZW4/OiAodmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gYm9vbGVhbjtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEFsYW7EsW4gYWt0aWYgKGVuYWJsZWQpIG9sdXAgb2xtYXlhY2HEn8SxbsSxIGJlbGlybGV5ZW4ga2/Fn3VsIGZvbmtzaXlvbnUuXHJcbiAgICogdHJ1ZSBkw7ZuZXJzZSBhbGFuIGTDvHplbmxlbmViaWxpciwgZmFsc2UgZMO2bmVyc2UgZGlzYWJsZWQgb2x1ci5cclxuICAgKlxyXG4gICAqIEVOOiBDb25kaXRpb25hbCBmdW5jdGlvbiBkZXRlcm1pbmluZyB3aGV0aGVyIHRoZSBmaWVsZCB3aWxsIGJlIGVuYWJsZWQuXHJcbiAgICogSWYgcmV0dXJucyB0cnVlLCB0aGUgZmllbGQgaXMgZWRpdGFibGU7IGlmIGZhbHNlLCBpdCdzIGRpc2FibGVkLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIHZhbHVlcyAtIFRSOiBUw7xtIGZvcm0gZGXEn2VybGVyaSAvIEVOOiBBbGwgZm9ybSB2YWx1ZXNcclxuICAgKiBAcmV0dXJucyBUUjogQWt0aWZsaWsgZHVydW11IC8gRU46IEVuYWJsZWQgc3RhdHVzXHJcbiAgICovXHJcbiAgZW5hYmxlV2hlbj86ICh2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSA9PiBib29sZWFuO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogQWxhbsSxbiBkZcSfZXJpbmkgZGnEn2VyIGFsYW5sYXJhIGfDtnJlIG90b21hdGlrIGhlc2FwbGF5YW4gZm9ua3NpeW9uLlxyXG4gICAqIMOWcm46IFRvcGxhbSA9IE1pa3RhciDDlyBCaXJpbSBGaXlhdFxyXG4gICAqXHJcbiAgICogRU46IEZ1bmN0aW9uIHRoYXQgYXV0b21hdGljYWxseSBjb21wdXRlcyB0aGUgZmllbGQncyB2YWx1ZSBiYXNlZCBvbiBvdGhlciBmaWVsZHMuXHJcbiAgICogRS5nLiwgVG90YWwgPSBRdWFudGl0eSDDlyBVbml0IFByaWNlXHJcbiAgICpcclxuICAgKiBAcGFyYW0gdmFsdWVzIC0gVFI6IFTDvG0gZm9ybSBkZcSfZXJsZXJpIC8gRU46IEFsbCBmb3JtIHZhbHVlc1xyXG4gICAqIEByZXR1cm5zIFRSOiBIZXNhcGxhbm3EscWfIGRlxJ9lciAvIEVOOiBDb21wdXRlZCB2YWx1ZVxyXG4gICAqL1xyXG4gIGNvbXB1dGU/OiAodmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikgPT4gdW5rbm93bjtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxJ/EsW1sxLEgb2x1bmFuIGFsYW5sYXIgZGXEn2nFn3RpxJ9pbmRlIMOnYWzEscWfYWNhayBjYWxsYmFjay5cclxuICAgKiBBUEkgw6dhxJ9yxLFzxLEgeWFwbWFrIHZleWEgc2XDp2VuZWtsZXJpIGfDvG5jZWxsZW1layBpw6dpbiBrdWxsYW7EsWzEsXIuXHJcbiAgICpcclxuICAgKiBFTjogQ2FsbGJhY2sgdG8gcnVuIHdoZW4gZGVwZW5kZW50IGZpZWxkcyBjaGFuZ2UuXHJcbiAgICogVXNlZCB0byBtYWtlIEFQSSBjYWxscyBvciB1cGRhdGUgb3B0aW9ucy5cclxuICAgKlxyXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogVMO8bSBmb3JtIGRlxJ9lcmxlcmkgLyBFTjogQWxsIGZvcm0gdmFsdWVzXHJcbiAgICogQHBhcmFtIGNvbnRleHQgLSBUUjogQmHEn2xhbSBuZXNuZXNpIC8gRU46IENvbnRleHQgb2JqZWN0XHJcbiAgICovXHJcbiAgb25EZXBlbmRlbmN5Q2hhbmdlPzogKHZhbHVlczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIGNvbnRleHQ6IERlcGVuZGVuY3lDb250ZXh0KSA9PiB2b2lkIHwgUHJvbWlzZTx2b2lkPjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBCYcSfxLFtbMSxbMSxayB0ZXRpa2xlbmRpxJ9pbmRlIHNhxJ9sYW5hbiBhcmHDpyBzZXRpLlxyXG4gKiBBbGFuxLEgc8SxZsSxcmxhbWEgdmV5YSBkZcSfZXIgYXRhbWEgeWV0a2lzaSB2ZXJpci5cclxuICpcclxuICogRU46IFRvb2xzZXQgcHJvdmlkZWQgd2hlbiBhIGRlcGVuZGVuY3kgaXMgdHJpZ2dlcmVkLlxyXG4gKiBHcmFudHMgYXV0aG9yaXR5IHRvIHJlc2V0IHRoZSBmaWVsZCBvciBzZXQgdmFsdWUuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIERlcGVuZGVuY3lDb250ZXh0IHtcclxuICAvKipcclxuICAgKiBUUjogQmHEn8SxbWzEsWzEscSfxLFuIGFpdCBvbGR1xJ91IGFsYW4gYWTEsS5cclxuICAgKlxyXG4gICAqIEVOOiBOYW1lIG9mIHRoZSBmaWVsZCB0aGUgZGVwZW5kZW5jeSBiZWxvbmdzIHRvLlxyXG4gICAqL1xyXG4gIGZpZWxkTmFtZTogc3RyaW5nO1xyXG5cclxuICAvKipcclxuICAgKiBUUjogQWxhbsSxIHZhcnNhecSxbGFuIGRlxJ9lcmluZSBzxLFmxLFybGFyLlxyXG4gICAqXHJcbiAgICogRU46IFJlc2V0cyB0aGUgZmllbGQgdG8gaXRzIGRlZmF1bHQgdmFsdWUuXHJcbiAgICovXHJcbiAgcmVzZXQ6ICgpID0+IHZvaWQ7XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBBbGFuYSB5ZW5pIGRlxJ9lciBhdGFyLlxyXG4gICAqXHJcbiAgICogRU46IFNldHMgYSBuZXcgdmFsdWUgdG8gdGhlIGZpZWxkLlxyXG4gICAqL1xyXG4gIHNldFZhbHVlOiAodmFsdWU6IHVua25vd24pID0+IHZvaWQ7XHJcbn1cclxuXHJcbi8qKlxyXG4gKiBUUjogQmlyIGFsYW7EsW4gaGVzYXBsYW5txLHFnyBiYcSfxLFtbMSxbMSxayBkdXJ1bXUuXHJcbiAqIFVJIGJpbGXFn2VubGVyaSBidSBzaW55YWxsZXJpIGRpbmxleWVyZWsga2VuZGlsZXJpbmkgZ8O8bmNlbGxlci5cclxuICpcclxuICogRU46IENvbXB1dGVkIGRlcGVuZGVuY3kgc3RhdGUgb2YgYSBmaWVsZC5cclxuICogVUkgY29tcG9uZW50cyB1cGRhdGUgdGhlbXNlbHZlcyBieSBsaXN0ZW5pbmcgdG8gdGhlc2Ugc2lnbmFscy5cclxuICovXHJcbmV4cG9ydCBpbnRlcmZhY2UgRmllbGREZXBlbmRlbmN5U3RhdGUge1xyXG4gIC8qKlxyXG4gICAqIFRSOiBBbGFuxLFuIGfDtnLDvG7DvHIgb2x1cCBvbG1hZMSxxJ/EsS5cclxuICAgKlxyXG4gICAqIEVOOiBXaGV0aGVyIHRoZSBmaWVsZCBpcyB2aXNpYmxlLlxyXG4gICAqL1xyXG4gIHZpc2libGU6IFNpZ25hbDxib29sZWFuPjtcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEFsYW7EsW4gYWt0aWYgKGVuYWJsZWQpIG9sdXAgb2xtYWTEscSfxLEuXHJcbiAgICpcclxuICAgKiBFTjogV2hldGhlciB0aGUgZmllbGQgaXMgZW5hYmxlZC5cclxuICAgKi9cclxuICBlbmFibGVkOiBTaWduYWw8Ym9vbGVhbj47XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBIZXNhcGxhbm3EscWfIGRlxJ9lciAoY29tcHV0ZSBmb25rc2l5b251IHZhcnNhKS5cclxuICAgKlxyXG4gICAqIEVOOiBDb21wdXRlZCB2YWx1ZSAoaWYgY29tcHV0ZSBmdW5jdGlvbiBleGlzdHMpLlxyXG4gICAqL1xyXG4gIGNvbXB1dGVkVmFsdWU6IFNpZ25hbDx1bmtub3duPjtcclxufVxyXG5cclxuLyoqXHJcbiAqIFRSOiBGb3JtIGnDp2luZGVraSBhbGFuIGJhxJ/EsW1sxLFsxLFrbGFyxLFuxLEgecO2bmV0ZW4gc8SxbsSxZi5cclxuICogQW5ndWxhciBTaWduYWxzIHZlIGVmZmVjdCBrdWxsYW5hcmFrIHJlYWt0aWYgYmHEn8SxbWzEsWzEsWsgaXpsZW1lIHNhxJ9sYXIuXHJcbiAqXHJcbiAqIEVOOiBDbGFzcyBtYW5hZ2luZyBmaWVsZCBkZXBlbmRlbmNpZXMgd2l0aGluIGEgZm9ybS5cclxuICogUHJvdmlkZXMgcmVhY3RpdmUgZGVwZW5kZW5jeSB0cmFja2luZyB1c2luZyBBbmd1bGFyIFNpZ25hbHMgYW5kIGVmZmVjdHMuXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogY29uc3QgcmVzb2x2ZXIgPSBuZXcgRGVwZW5kZW5jeVJlc29sdmVyKCk7XHJcbiAqXHJcbiAqIC8vIEJhxJ/EsW1sxLFsxLFrIHRhbsSxbWxhXHJcbiAqIHJlc29sdmVyLnJlZ2lzdGVyKCdjaXR5Jywge1xyXG4gKiAgIGRlcGVuZHNPbjogWydjb3VudHJ5J10sXHJcbiAqICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IHZhbHVlc1snY291bnRyeSddICE9IG51bGwsXHJcbiAqICAgb25EZXBlbmRlbmN5Q2hhbmdlOiAoXywgY3R4KSA9PiBjdHgucmVzZXQoKVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gSGVzYXBsYW1hIGJhxJ/EsW1sxLFsxLHEn8SxXHJcbiAqIHJlc29sdmVyLnJlZ2lzdGVyKCd0b3RhbCcsIHtcclxuICogICBkZXBlbmRzT246IFsncXVhbnRpdHknLCAncHJpY2UnXSxcclxuICogICBjb21wdXRlOiAodmFsdWVzKSA9PiAodmFsdWVzWydxdWFudGl0eSddIHx8IDApICogKHZhbHVlc1sncHJpY2UnXSB8fCAwKVxyXG4gKiB9KTtcclxuICpcclxuICogLy8gRm9ybSBkZcSfZXJsZXJpIGlsZSBiYcWfbGF0XHJcbiAqIHJlc29sdmVyLmluaXRpYWxpemUoZm9ybVZhbHVlc1NpZ25hbCwgc2V0RmllbGRWYWx1ZSwgcmVzZXRGaWVsZCk7XHJcbiAqXHJcbiAqIC8vIFVJJ2RhIGt1bGxhblxyXG4gKiBAaWYgKHJlc29sdmVyLmlzVmlzaWJsZSgnY2l0eScpKSB7XHJcbiAqICAgPGlucHV0IGZvcm1Db250cm9sTmFtZT1cImNpdHlcIiAvPlxyXG4gKiB9XHJcbiAqIGBgYFxyXG4gKi9cclxuZXhwb3J0IGNsYXNzIERlcGVuZGVuY3lSZXNvbHZlciB7XHJcbiAgcHJpdmF0ZSBkZXBlbmRlbmNpZXMgPSBuZXcgTWFwPHN0cmluZywgRmllbGREZXBlbmRlbmN5PigpO1xyXG4gIHByaXZhdGUgZmllbGRTdGF0ZXMgPSBuZXcgTWFwPHN0cmluZywgRmllbGREZXBlbmRlbmN5U3RhdGU+KCk7XHJcbiAgcHJpdmF0ZSBlZmZlY3RDbGVhbnVwczogKCgpID0+IHZvaWQpW10gPSBbXTtcclxuICBwcml2YXRlIGluaXRpYWxpemVkID0gZmFsc2U7XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBCaXIgYWxhbiBpw6dpbiBiYcSfxLFtbMSxbMSxayBrdXJhbMSxIGtheWRlZGVyLlxyXG4gICAqXHJcbiAgICogRU46IFJlZ2lzdGVycyBhIGRlcGVuZGVuY3kgcnVsZSBmb3IgYSBmaWVsZC5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBmaWVsZE5hbWUgLSBUUjogQmHEn8SxbWzEsWzEscSfxLFuIGFpdCBvbGR1xJ91IGFsYW4gLyBFTjogRmllbGQgdGhlIGRlcGVuZGVuY3kgYmVsb25ncyB0b1xyXG4gICAqIEBwYXJhbSBkZXBlbmRlbmN5IC0gVFI6IEJhxJ/EsW1sxLFsxLFrIHRhbsSxbcSxIC8gRU46IERlcGVuZGVuY3kgZGVmaW5pdGlvblxyXG4gICAqL1xyXG4gIHJlZ2lzdGVyKGZpZWxkTmFtZTogc3RyaW5nLCBkZXBlbmRlbmN5OiBGaWVsZERlcGVuZGVuY3kpOiB2b2lkIHtcclxuICAgIHRoaXMuZGVwZW5kZW5jaWVzLnNldChmaWVsZE5hbWUsIGRlcGVuZGVuY3kpO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJpcmRlbiBmYXpsYSBiYcSfxLFtbMSxbMSxxJ/EsSB0ZWsgc2VmZXJkZSBrYXlkZWRlci5cclxuICAgKlxyXG4gICAqIEVOOiBSZWdpc3RlcnMgbXVsdGlwbGUgZGVwZW5kZW5jaWVzIGF0IG9uY2UuXHJcbiAgICpcclxuICAgKiBAcGFyYW0gZGVwZW5kZW5jaWVzIC0gVFI6IEJhxJ/EsW1sxLFsxLFrIGhhcml0YXPEsSAvIEVOOiBEZXBlbmRlbmNpZXMgbWFwXHJcbiAgICovXHJcbiAgcmVnaXN0ZXJBbGwoZGVwZW5kZW5jaWVzOiBSZWNvcmQ8c3RyaW5nLCBGaWVsZERlcGVuZGVuY3k+KTogdm9pZCB7XHJcbiAgICBmb3IgKGNvbnN0IFtmaWVsZE5hbWUsIGRlcGVuZGVuY3ldIG9mIE9iamVjdC5lbnRyaWVzKGRlcGVuZGVuY2llcykpIHtcclxuICAgICAgdGhpcy5yZWdpc3RlcihmaWVsZE5hbWUsIGRlcGVuZGVuY3kpO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxJ/EsW1sxLFsxLFrIGl6bGVtZSBtZWthbml6bWFzxLFuxLEgYmHFn2xhdMSxci5cclxuICAgKiBGb3JtJ3VuIHZhbHVlcyBzaW55YWxpbmUgYWJvbmUgb2x1ciB2ZSBkZcSfacWfaWtsaWtsZXJkZSBrdXJhbGxhcsSxIMOnYWzEscWfdMSxcsSxci5cclxuICAgKlxyXG4gICAqIEVOOiBJbml0aWFsaXplcyB0aGUgZGVwZW5kZW5jeSB0cmFja2luZyBtZWNoYW5pc20uXHJcbiAgICogU3Vic2NyaWJlcyB0byBmb3JtJ3MgdmFsdWVzIHNpZ25hbCBhbmQgZXhlY3V0ZXMgcnVsZXMgb24gY2hhbmdlcy5cclxuICAgKlxyXG4gICAqIEBwYXJhbSB2YWx1ZXMgLSBUUjogRm9ybSBkZcSfZXJsZXJpbmkgacOnZXJlbiBzaW55YWwgLyBFTjogU2lnbmFsIGNvbnRhaW5pbmcgZm9ybSB2YWx1ZXNcclxuICAgKiBAcGFyYW0gc2V0RmllbGRWYWx1ZSAtIFRSOiBBbGFuIGRlxJ9lcmkgYXRhbWEgZm9ua3NpeW9udSAvIEVOOiBGaWVsZCB2YWx1ZSBzZXR0ZXIgZnVuY3Rpb25cclxuICAgKiBAcGFyYW0gcmVzZXRGaWVsZCAtIFRSOiBBbGFuIHPEsWbEsXJsYW1hIGZvbmtzaXlvbnUgLyBFTjogRmllbGQgcmVzZXQgZnVuY3Rpb25cclxuICAgKlxyXG4gICAqIEB0aHJvd3MgRXJyb3IgLSBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB0ZXNwaXQgZWRpbGlyc2UgLyBFTjogSWYgY2lyY3VsYXIgZGVwZW5kZW5jeSBkZXRlY3RlZFxyXG4gICAqL1xyXG4gIGluaXRpYWxpemUoXHJcbiAgICB2YWx1ZXM6IFNpZ25hbDxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4sXHJcbiAgICBzZXRGaWVsZFZhbHVlOiAobmFtZTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bikgPT4gdm9pZCxcclxuICAgIHJlc2V0RmllbGQ6IChuYW1lOiBzdHJpbmcpID0+IHZvaWRcclxuICApOiB2b2lkIHtcclxuICAgIC8vIFRSOiDDlm5jZWtpIGVmZmVjdCdsZXJpIHRlbWl6bGVcclxuICAgIC8vIEVOOiBDbGVhbiB1cCBwcmV2aW91cyBlZmZlY3RzXHJcbiAgICB0aGlzLmNsZWFudXAoKTtcclxuXHJcbiAgICAvLyBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayBrb250cm9sw7xcclxuICAgIC8vIEVOOiBDaXJjdWxhciBkZXBlbmRlbmN5IGNoZWNrXHJcbiAgICBpZiAodGhpcy5oYXNDaXJjdWxhckRlcGVuZGVuY3koKSkge1xyXG4gICAgICBjb25zdCBjeWNsZXMgPSB0aGlzLmZpbmRDaXJjdWxhckRlcGVuZGVuY2llcygpO1xyXG4gICAgICBjb25zdCBjeWNsZVN0ciA9IGN5Y2xlcy5tYXAoYyA9PiBjLmpvaW4oJyDihpIgJykpLmpvaW4oJywgJyk7XHJcbiAgICAgIHRocm93IG5ldyBFcnJvcihcclxuICAgICAgICBgW3ppZ25hbF0gRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB0ZXNwaXQgZWRpbGRpOiAke2N5Y2xlU3RyfS4gYCArXHJcbiAgICAgICAgYEJ1IHNvbnN1eiBkw7ZuZ8O8eWUgbmVkZW4gb2x1ci4gQWxhbiBiYcSfxLFtbMSxbMSxa2xhcsSxbsSxIGfDtnpkZW4gZ2XDp2lyaW4uYFxyXG4gICAgICApO1xyXG4gICAgfVxyXG5cclxuICAgIGZvciAoY29uc3QgW2ZpZWxkTmFtZSwgZGVwXSBvZiB0aGlzLmRlcGVuZGVuY2llcykge1xyXG4gICAgICAvLyBUUjogRHVydW0gc2lueWFsbGVyaW5pIG9sdcWfdHVyXHJcbiAgICAgIC8vIEVOOiBDcmVhdGUgc3RhdGUgc2lnbmFsc1xyXG4gICAgICBjb25zdCB2aXNpYmxlID0gc2lnbmFsKHRydWUpO1xyXG4gICAgICBjb25zdCBlbmFibGVkID0gc2lnbmFsKHRydWUpO1xyXG4gICAgICBjb25zdCBjb21wdXRlZFZhbHVlID0gc2lnbmFsPHVua25vd24+KHVuZGVmaW5lZCk7XHJcblxyXG4gICAgICB0aGlzLmZpZWxkU3RhdGVzLnNldChmaWVsZE5hbWUsIHsgdmlzaWJsZSwgZW5hYmxlZCwgY29tcHV0ZWRWYWx1ZSB9KTtcclxuXHJcbiAgICAgIC8vIFRSOiBCYcSfxLFtbMSxbMSxa2xhcsSxIGl6bGVtZWsgacOnaW4gZWZmZWN0IG9sdcWfdHVyXHJcbiAgICAgIC8vIEVOOiBDcmVhdGUgZWZmZWN0IHRvIHdhdGNoIGRlcGVuZGVuY2llc1xyXG4gICAgICBjb25zdCBjbGVhbnVwID0gZWZmZWN0KCgpID0+IHtcclxuICAgICAgICBjb25zdCBjdXJyZW50VmFsdWVzID0gdmFsdWVzKCk7XHJcblxyXG4gICAgICAgIC8vIFRSOiBHw7Zyw7xuw7xybMO8ayBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogVmlzaWJpbGl0eSBjaGVja1xyXG4gICAgICAgIGlmIChkZXAuc2hvd1doZW4pIHtcclxuICAgICAgICAgIHZpc2libGUuc2V0KGRlcC5zaG93V2hlbihjdXJyZW50VmFsdWVzKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogQWt0aWZsaWsga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IEVuYWJsZWQgY2hlY2tcclxuICAgICAgICBpZiAoZGVwLmVuYWJsZVdoZW4pIHtcclxuICAgICAgICAgIGVuYWJsZWQuc2V0KGRlcC5lbmFibGVXaGVuKGN1cnJlbnRWYWx1ZXMpKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiBIZXNhcGxhbWFcclxuICAgICAgICAvLyBFTjogQ29tcHV0YXRpb25cclxuICAgICAgICBpZiAoZGVwLmNvbXB1dGUpIHtcclxuICAgICAgICAgIGNvbnN0IGNvbXB1dGVkID0gZGVwLmNvbXB1dGUoY3VycmVudFZhbHVlcyk7XHJcbiAgICAgICAgICBjb21wdXRlZFZhbHVlLnNldChjb21wdXRlZCk7XHJcbiAgICAgICAgICAvLyBUUjogSGVzYXBsYW5hbiBkZcSfZXJpIGZvcm1hIHlhelxyXG4gICAgICAgICAgLy8gRU46IFdyaXRlIGNvbXB1dGVkIHZhbHVlIHRvIGZvcm1cclxuICAgICAgICAgIHNldEZpZWxkVmFsdWUoZmllbGROYW1lLCBjb21wdXRlZCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogQmHEn8SxbWzEsWzEsWsgZGXEn2nFn2ltIGNhbGxiYWNrJ2lcclxuICAgICAgICAvLyBFTjogRGVwZW5kZW5jeSBjaGFuZ2UgY2FsbGJhY2tcclxuICAgICAgICBpZiAoZGVwLm9uRGVwZW5kZW5jeUNoYW5nZSkge1xyXG4gICAgICAgICAgY29uc3QgY29udGV4dDogRGVwZW5kZW5jeUNvbnRleHQgPSB7XHJcbiAgICAgICAgICAgIGZpZWxkTmFtZSxcclxuICAgICAgICAgICAgcmVzZXQ6ICgpID0+IHJlc2V0RmllbGQoZmllbGROYW1lKSxcclxuICAgICAgICAgICAgc2V0VmFsdWU6ICh2YWx1ZSkgPT4gc2V0RmllbGRWYWx1ZShmaWVsZE5hbWUsIHZhbHVlKSxcclxuICAgICAgICAgIH07XHJcbiAgICAgICAgICBkZXAub25EZXBlbmRlbmN5Q2hhbmdlKGN1cnJlbnRWYWx1ZXMsIGNvbnRleHQpO1xyXG4gICAgICAgIH1cclxuICAgICAgfSwgeyBhbGxvd1NpZ25hbFdyaXRlczogdHJ1ZSB9KTtcclxuXHJcbiAgICAgIHRoaXMuZWZmZWN0Q2xlYW51cHMucHVzaChjbGVhbnVwLmRlc3Ryb3kuYmluZChjbGVhbnVwKSk7XHJcbiAgICB9XHJcblxyXG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogQmlyIGFsYW7EsW4gYmHEn8SxbWzEsWzEsWsgZHVydW11bnUgZ2V0aXJpci5cclxuICAgKlxyXG4gICAqIEVOOiBHZXRzIHRoZSBkZXBlbmRlbmN5IHN0YXRlIG9mIGEgZmllbGQuXHJcbiAgICpcclxuICAgKiBAcGFyYW0gZmllbGROYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXHJcbiAgICogQHJldHVybnMgVFI6IEJhxJ/EsW1sxLFsxLFrIGR1cnVtdSB2ZXlhIHVuZGVmaW5lZCAvIEVOOiBEZXBlbmRlbmN5IHN0YXRlIG9yIHVuZGVmaW5lZFxyXG4gICAqL1xyXG4gIGdldFN0YXRlKGZpZWxkTmFtZTogc3RyaW5nKTogRmllbGREZXBlbmRlbmN5U3RhdGUgfCB1bmRlZmluZWQge1xyXG4gICAgcmV0dXJuIHRoaXMuZmllbGRTdGF0ZXMuZ2V0KGZpZWxkTmFtZSk7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogQWxhbsSxbiDFn3UgYW4gZ8O2csO8bsO8ciBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cclxuICAgKlxyXG4gICAqIEVOOiBDaGVja3MgaWYgdGhlIGZpZWxkIGlzIGN1cnJlbnRseSB2aXNpYmxlLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIGZpZWxkTmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxyXG4gICAqIEByZXR1cm5zIFRSOiBHw7Zyw7xuw7xybMO8ayBkdXJ1bXUgLyBFTjogVmlzaWJpbGl0eSBzdGF0dXNcclxuICAgKi9cclxuICBpc1Zpc2libGUoZmllbGROYW1lOiBzdHJpbmcpOiBib29sZWFuIHtcclxuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5maWVsZFN0YXRlcy5nZXQoZmllbGROYW1lKTtcclxuICAgIHJldHVybiBzdGF0ZT8udmlzaWJsZSgpID8/IHRydWU7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogQWxhbsSxbiDFn3UgYW4gYWt0aWYgKGVuYWJsZWQpIG9sdXAgb2xtYWTEscSfxLFuxLEga29udHJvbCBlZGVyLlxyXG4gICAqXHJcbiAgICogRU46IENoZWNrcyBpZiB0aGUgZmllbGQgaXMgY3VycmVudGx5IGVuYWJsZWQuXHJcbiAgICpcclxuICAgKiBAcGFyYW0gZmllbGROYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXHJcbiAgICogQHJldHVybnMgVFI6IEFrdGlmbGlrIGR1cnVtdSAvIEVOOiBFbmFibGVkIHN0YXR1c1xyXG4gICAqL1xyXG4gIGlzRW5hYmxlZChmaWVsZE5hbWU6IHN0cmluZyk6IGJvb2xlYW4ge1xyXG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmZpZWxkU3RhdGVzLmdldChmaWVsZE5hbWUpO1xyXG4gICAgcmV0dXJuIHN0YXRlPy5lbmFibGVkKCkgPz8gdHJ1ZTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBBbGFuxLFuIGhlc2FwbGFubcSxxZ8gZGXEn2VyaW5pIGdldGlyaXIuXHJcbiAgICpcclxuICAgKiBFTjogR2V0cyB0aGUgY29tcHV0ZWQgdmFsdWUgb2YgdGhlIGZpZWxkLlxyXG4gICAqXHJcbiAgICogQHBhcmFtIGZpZWxkTmFtZSAtIFRSOiBBbGFuIGFkxLEgLyBFTjogRmllbGQgbmFtZVxyXG4gICAqIEByZXR1cm5zIFRSOiBIZXNhcGxhbm3EscWfIGRlxJ9lciAvIEVOOiBDb21wdXRlZCB2YWx1ZVxyXG4gICAqL1xyXG4gIGdldENvbXB1dGVkVmFsdWUoZmllbGROYW1lOiBzdHJpbmcpOiB1bmtub3duIHtcclxuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5maWVsZFN0YXRlcy5nZXQoZmllbGROYW1lKTtcclxuICAgIHJldHVybiBzdGF0ZT8uY29tcHV0ZWRWYWx1ZSgpO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJpciBhbGFuxLFuIGhhbmdpIGFsYW5sYXJhIGJhxJ9sxLEgb2xkdcSfdW51IGxpc3RlbGVyLlxyXG4gICAqXHJcbiAgICogRU46IExpc3RzIHdoaWNoIGZpZWxkcyBhIGZpZWxkIGRlcGVuZHMgb24uXHJcbiAgICpcclxuICAgKiBAcGFyYW0gZmllbGROYW1lIC0gVFI6IEFsYW4gYWTEsSAvIEVOOiBGaWVsZCBuYW1lXHJcbiAgICogQHJldHVybnMgVFI6IEJhxJ/EsW1sxLFsxLFrIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBkZXBlbmRlbmNpZXNcclxuICAgKi9cclxuICBnZXREZXBlbmRlbmNpZXMoZmllbGROYW1lOiBzdHJpbmcpOiBzdHJpbmdbXSB7XHJcbiAgICByZXR1cm4gdGhpcy5kZXBlbmRlbmNpZXMuZ2V0KGZpZWxkTmFtZSk/LmRlcGVuZHNPbiA/PyBbXTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBWZXJpbGVuIGJpciBhbGFuYSBiYcSfxLFtbMSxIG9sYW4gZGnEn2VyIGFsYW5sYXLEsSBsaXN0ZWxlci5cclxuICAgKlxyXG4gICAqIEVOOiBMaXN0cyBvdGhlciBmaWVsZHMgdGhhdCBkZXBlbmQgb24gYSBnaXZlbiBmaWVsZC5cclxuICAgKlxyXG4gICAqIEBwYXJhbSBmaWVsZE5hbWUgLSBUUjogQWxhbiBhZMSxIC8gRU46IEZpZWxkIG5hbWVcclxuICAgKiBAcmV0dXJucyBUUjogQmHEn8SxbWzEsSBhbGFuIGxpc3Rlc2kgLyBFTjogTGlzdCBvZiBkZXBlbmRlbnQgZmllbGRzXHJcbiAgICovXHJcbiAgZ2V0RGVwZW5kZW50cyhmaWVsZE5hbWU6IHN0cmluZyk6IHN0cmluZ1tdIHtcclxuICAgIGNvbnN0IGRlcGVuZGVudHM6IHN0cmluZ1tdID0gW107XHJcbiAgICBmb3IgKGNvbnN0IFtuYW1lLCBkZXBdIG9mIHRoaXMuZGVwZW5kZW5jaWVzKSB7XHJcbiAgICAgIGlmIChkZXAuZGVwZW5kc09uLmluY2x1ZGVzKGZpZWxkTmFtZSkpIHtcclxuICAgICAgICBkZXBlbmRlbnRzLnB1c2gobmFtZSk7XHJcbiAgICAgIH1cclxuICAgIH1cclxuICAgIHJldHVybiBkZXBlbmRlbnRzO1xyXG4gIH1cclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IETDtm5nw7xzZWwgYmHEn8SxbWzEsWzEsWsgb2x1cCBvbG1hZMSxxJ/EsW7EsSBrb250cm9sIGVkZXIuXHJcbiAgICpcclxuICAgKiBFTjogQ2hlY2tzIGlmIHRoZXJlIGlzIGEgY2lyY3VsYXIgZGVwZW5kZW5jeS5cclxuICAgKlxyXG4gICAqIEByZXR1cm5zIFRSOiBEw7ZuZ8O8c2VsIGJhxJ/EsW1sxLFsxLFrIHZhcnNhIHRydWUgLyBFTjogVHJ1ZSBpZiBjaXJjdWxhciBkZXBlbmRlbmN5IGV4aXN0c1xyXG4gICAqL1xyXG4gIGhhc0NpcmN1bGFyRGVwZW5kZW5jeSgpOiBib29sZWFuIHtcclxuICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcclxuICAgIGNvbnN0IHJlY3Vyc2lvblN0YWNrID0gbmV3IFNldDxzdHJpbmc+KCk7XHJcblxyXG4gICAgY29uc3QgaGFzQ3ljbGUgPSAobm9kZTogc3RyaW5nKTogYm9vbGVhbiA9PiB7XHJcbiAgICAgIGlmIChyZWN1cnNpb25TdGFjay5oYXMobm9kZSkpIHJldHVybiB0cnVlO1xyXG4gICAgICBpZiAodmlzaXRlZC5oYXMobm9kZSkpIHJldHVybiBmYWxzZTtcclxuXHJcbiAgICAgIHZpc2l0ZWQuYWRkKG5vZGUpO1xyXG4gICAgICByZWN1cnNpb25TdGFjay5hZGQobm9kZSk7XHJcblxyXG4gICAgICBjb25zdCBkZXBzID0gdGhpcy5kZXBlbmRlbmNpZXMuZ2V0KG5vZGUpPy5kZXBlbmRzT24gPz8gW107XHJcbiAgICAgIGZvciAoY29uc3QgZGVwIG9mIGRlcHMpIHtcclxuICAgICAgICBpZiAoaGFzQ3ljbGUoZGVwKSkgcmV0dXJuIHRydWU7XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIHJlY3Vyc2lvblN0YWNrLmRlbGV0ZShub2RlKTtcclxuICAgICAgcmV0dXJuIGZhbHNlO1xyXG4gICAgfTtcclxuXHJcbiAgICBmb3IgKGNvbnN0IG5hbWUgb2YgdGhpcy5kZXBlbmRlbmNpZXMua2V5cygpKSB7XHJcbiAgICAgIGlmIChoYXNDeWNsZShuYW1lKSkgcmV0dXJuIHRydWU7XHJcbiAgICB9XHJcbiAgICByZXR1cm4gZmFsc2U7XHJcbiAgfVxyXG5cclxuICAvKipcclxuICAgKiBUUjogRMO2bmfDvHNlbCBiYcSfxLFtbMSxbMSxayB6aW5jaXJsZXJpbmkgYnVsdXIuXHJcbiAgICpcclxuICAgKiBFTjogRmluZHMgY2lyY3VsYXIgZGVwZW5kZW5jeSBjaGFpbnMuXHJcbiAgICpcclxuICAgKiBAcmV0dXJucyBUUjogRMO2bmfDvHNlbCB6aW5jaXIgbGlzdGVzaSAvIEVOOiBMaXN0IG9mIGNpcmN1bGFyIGNoYWluc1xyXG4gICAqL1xyXG4gIGZpbmRDaXJjdWxhckRlcGVuZGVuY2llcygpOiBzdHJpbmdbXVtdIHtcclxuICAgIGNvbnN0IGN5Y2xlczogc3RyaW5nW11bXSA9IFtdO1xyXG4gICAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xyXG4gICAgY29uc3QgcmVjdXJzaW9uU3RhY2sgPSBuZXcgU2V0PHN0cmluZz4oKTtcclxuICAgIGNvbnN0IHBhdGg6IHN0cmluZ1tdID0gW107XHJcblxyXG4gICAgY29uc3QgZmluZEN5Y2xlcyA9IChub2RlOiBzdHJpbmcpOiB2b2lkID0+IHtcclxuICAgICAgaWYgKHJlY3Vyc2lvblN0YWNrLmhhcyhub2RlKSkge1xyXG4gICAgICAgIGNvbnN0IGN5Y2xlU3RhcnQgPSBwYXRoLmluZGV4T2Yobm9kZSk7XHJcbiAgICAgICAgaWYgKGN5Y2xlU3RhcnQgIT09IC0xKSB7XHJcbiAgICAgICAgICBjeWNsZXMucHVzaChbLi4ucGF0aC5zbGljZShjeWNsZVN0YXJ0KSwgbm9kZV0pO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm47XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIGlmICh2aXNpdGVkLmhhcyhub2RlKSkgcmV0dXJuO1xyXG5cclxuICAgICAgdmlzaXRlZC5hZGQobm9kZSk7XHJcbiAgICAgIHJlY3Vyc2lvblN0YWNrLmFkZChub2RlKTtcclxuICAgICAgcGF0aC5wdXNoKG5vZGUpO1xyXG5cclxuICAgICAgY29uc3QgZGVwcyA9IHRoaXMuZGVwZW5kZW5jaWVzLmdldChub2RlKT8uZGVwZW5kc09uID8/IFtdO1xyXG4gICAgICBmb3IgKGNvbnN0IGRlcCBvZiBkZXBzKSB7XHJcbiAgICAgICAgZmluZEN5Y2xlcyhkZXApO1xyXG4gICAgICB9XHJcblxyXG4gICAgICBwYXRoLnBvcCgpO1xyXG4gICAgICByZWN1cnNpb25TdGFjay5kZWxldGUobm9kZSk7XHJcbiAgICB9O1xyXG5cclxuICAgIGZvciAoY29uc3QgbmFtZSBvZiB0aGlzLmRlcGVuZGVuY2llcy5rZXlzKCkpIHtcclxuICAgICAgdmlzaXRlZC5jbGVhcigpO1xyXG4gICAgICByZWN1cnNpb25TdGFjay5jbGVhcigpO1xyXG4gICAgICBwYXRoLmxlbmd0aCA9IDA7XHJcbiAgICAgIGZpbmRDeWNsZXMobmFtZSk7XHJcbiAgICB9XHJcblxyXG4gICAgcmV0dXJuIGN5Y2xlcztcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBUw7xtIGVmZmVjdCdsZXJpIHZlIGR1cnVtbGFyxLEgdGVtaXpsZXIuXHJcbiAgICpcclxuICAgKiBFTjogQ2xlYW5zIHVwIGFsbCBlZmZlY3RzIGFuZCBzdGF0ZXMuXHJcbiAgICovXHJcbiAgY2xlYW51cCgpOiB2b2lkIHtcclxuICAgIGZvciAoY29uc3QgY2xlYW51cCBvZiB0aGlzLmVmZmVjdENsZWFudXBzKSB7XHJcbiAgICAgIGNsZWFudXAoKTtcclxuICAgIH1cclxuICAgIHRoaXMuZWZmZWN0Q2xlYW51cHMgPSBbXTtcclxuICAgIHRoaXMuZmllbGRTdGF0ZXMuY2xlYXIoKTtcclxuICAgIHRoaXMuaW5pdGlhbGl6ZWQgPSBmYWxzZTtcclxuICB9XHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBSZXNvbHZlcifEsW4gYmHFn2xhdMSxbMSxcCBiYcWfbGF0xLFsbWFkxLHEn8SxbsSxIGTDtm5lci5cclxuICAgKlxyXG4gICAqIEVOOiBSZXR1cm5zIHdoZXRoZXIgdGhlIHJlc29sdmVyIGlzIGluaXRpYWxpemVkLlxyXG4gICAqL1xyXG4gIGlzSW5pdGlhbGl6ZWQoKTogYm9vbGVhbiB7XHJcbiAgICByZXR1cm4gdGhpcy5pbml0aWFsaXplZDtcclxuICB9XHJcbn1cclxuXHJcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XHJcbi8vIFRSOiBZYXlnxLFuIEJhxJ/EsW1sxLFsxLFrIEthbMSxcGxhcsSxIChGYWN0b3J5IEZ1bmN0aW9ucylcclxuLy8gRU46IENvbW1vbiBEZXBlbmRlbmN5IFBhdHRlcm5zIChGYWN0b3J5IEZ1bmN0aW9ucylcclxuLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cclxuXHJcbi8qKlxyXG4gKiBUUjogU8SxayBrdWxsYW7EsWxhbiBiYcSfxLFtbMSxbMSxayBzZW5hcnlvbGFyxLEgacOnaW4geWFyZMSxbWPEsSDFn2FibG9ubGFyLlxyXG4gKiBLb2QgdGVrcmFyxLFuxLEgw7ZubGVtZWsgdmUgb2t1bmFiaWxpcmxpxJ9pIGFydMSxcm1hayBpw6dpbiBrdWxsYW7EsWzEsXIuXHJcbiAqXHJcbiAqIEVOOiBIZWxwZXIgdGVtcGxhdGVzIGZvciBjb21tb24gZGVwZW5kZW5jeSBzY2VuYXJpb3MuXHJcbiAqIFVzZWQgdG8gcHJldmVudCBjb2RlIGR1cGxpY2F0aW9uIGFuZCBpbXByb3ZlIHJlYWRhYmlsaXR5LlxyXG4gKlxyXG4gKiBAZXhhbXBsZVxyXG4gKiBgYGB0eXBlc2NyaXB0XHJcbiAqIGNvbnN0IGRlcGVuZGVuY2llcyA9IHtcclxuICogICBjaXR5OiBEZXBlbmRlbmN5UGF0dGVybnMuc2hvd1doZW5FcXVhbHMoJ2NvdW50cnknLCAnVFInKSxcclxuICogICBzdGF0ZTogRGVwZW5kZW5jeVBhdHRlcm5zLnNob3dXaGVuRXF1YWxzKCdjb3VudHJ5JywgJ1VTJyksXHJcbiAqICAgdG90YWw6IERlcGVuZGVuY3lQYXR0ZXJucy5tdWx0aXBseShbJ3F1YW50aXR5JywgJ3ByaWNlJ10pLFxyXG4gKiAgIGZ1bGxOYW1lOiBEZXBlbmRlbmN5UGF0dGVybnMuY29uY2F0KFsnZmlyc3ROYW1lJywgJ2xhc3ROYW1lJ10sICcgJylcclxuICogfTtcclxuICpcclxuICogcmVzb2x2ZXIucmVnaXN0ZXJBbGwoZGVwZW5kZW5jaWVzKTtcclxuICogYGBgXHJcbiAqL1xyXG5leHBvcnQgY29uc3QgRGVwZW5kZW5jeVBhdHRlcm5zID0ge1xyXG4gIC8qKlxyXG4gICAqIFRSOiBCYcWfa2EgYmlyIGFsYW7EsW4gZGXEn2VyaSBYJ2UgZcWfaXRzZSBnw7ZzdGVyLlxyXG4gICAqXHJcbiAgICogRU46IFNob3cgaWYgYW5vdGhlciBmaWVsZCdzIHZhbHVlIGVxdWFscyBYLlxyXG4gICAqL1xyXG4gIHNob3dXaGVuRXF1YWxzOiAoZGVwZW5kc09uOiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XHJcbiAgICBkZXBlbmRzT246IFtkZXBlbmRzT25dLFxyXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IHZhbHVlc1tkZXBlbmRzT25dID09PSB2YWx1ZSxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbsSxbiBkZcSfZXJpIGRvbHV5c2EgKFRydXRoeSkgZ8O2c3Rlci5cclxuICAgKlxyXG4gICAqIEVOOiBTaG93IGlmIGFub3RoZXIgZmllbGQncyB2YWx1ZSBpcyBUcnV0aHkuXHJcbiAgICovXHJcbiAgc2hvd1doZW5UcnV0aHk6IChkZXBlbmRzT246IHN0cmluZyk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xyXG4gICAgZGVwZW5kc09uOiBbZGVwZW5kc09uXSxcclxuICAgIHNob3dXaGVuOiAodmFsdWVzKSA9PiBCb29sZWFuKHZhbHVlc1tkZXBlbmRzT25dKSxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbsSxbiBkZcSfZXJpIGJvxZ9zYSAoRmFsc3kpIGfDtnN0ZXIuXHJcbiAgICpcclxuICAgKiBFTjogU2hvdyBpZiBhbm90aGVyIGZpZWxkJ3MgdmFsdWUgaXMgRmFsc3kuXHJcbiAgICovXHJcbiAgc2hvd1doZW5GYWxzeTogKGRlcGVuZHNPbjogc3RyaW5nKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XHJcbiAgICBkZXBlbmRzT246IFtkZXBlbmRzT25dLFxyXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+ICF2YWx1ZXNbZGVwZW5kc09uXSxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbsSxbiBkZcSfZXJpIHZlcmlsZW4gbGlzdGVkZXlzZSBnw7ZzdGVyLlxyXG4gICAqXHJcbiAgICogRU46IFNob3cgaWYgYW5vdGhlciBmaWVsZCdzIHZhbHVlIGlzIGluIHRoZSBnaXZlbiBsaXN0LlxyXG4gICAqL1xyXG4gIHNob3dXaGVuSW46IChkZXBlbmRzT246IHN0cmluZywgYWxsb3dlZFZhbHVlczogdW5rbm93bltdKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XHJcbiAgICBkZXBlbmRzT246IFtkZXBlbmRzT25dLFxyXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IGFsbG93ZWRWYWx1ZXMuaW5jbHVkZXModmFsdWVzW2RlcGVuZHNPbl0pLFxyXG4gIH0pLFxyXG5cclxuICAvKipcclxuICAgKiBUUjogQmHFn2thIGJpciBhbGFuxLFuIGRlxJ9lcmkgdmVyaWxlbiBsaXN0ZWRlIERFxJ7EsExTRSBnw7ZzdGVyLlxyXG4gICAqXHJcbiAgICogRU46IFNob3cgaWYgYW5vdGhlciBmaWVsZCdzIHZhbHVlIGlzIE5PVCBpbiB0aGUgZ2l2ZW4gbGlzdC5cclxuICAgKi9cclxuICBzaG93V2hlbk5vdEluOiAoZGVwZW5kc09uOiBzdHJpbmcsIGV4Y2x1ZGVkVmFsdWVzOiB1bmtub3duW10pOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcclxuICAgIGRlcGVuZHNPbjogW2RlcGVuZHNPbl0sXHJcbiAgICBzaG93V2hlbjogKHZhbHVlcykgPT4gIWV4Y2x1ZGVkVmFsdWVzLmluY2x1ZGVzKHZhbHVlc1tkZXBlbmRzT25dKSxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxZ9rYSBiaXIgYWxhbiBib8Wfc2EgYnUgYWxhbsSxIHBhc2lmIHlhcC5cclxuICAgKlxyXG4gICAqIEVOOiBEaXNhYmxlIHRoaXMgZmllbGQgaWYgYW5vdGhlciBmaWVsZCBpcyBlbXB0eS5cclxuICAgKi9cclxuICBkaXNhYmxlV2hlbkVtcHR5OiAoZGVwZW5kc09uOiBzdHJpbmcpOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcclxuICAgIGRlcGVuZHNPbjogW2RlcGVuZHNPbl0sXHJcbiAgICBlbmFibGVXaGVuOiAodmFsdWVzKSA9PiB2YWx1ZXNbZGVwZW5kc09uXSAhPSBudWxsICYmIHZhbHVlc1tkZXBlbmRzT25dICE9PSAnJyxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJpcmRlbiBmYXpsYSBhbGFuxLFuIHNhecSxc2FsIHRvcGxhbcSxbsSxIGhlc2FwbGEuXHJcbiAgICpcclxuICAgKiBFTjogQ29tcHV0ZSB0aGUgbnVtZXJpY2FsIHN1bSBvZiBtdWx0aXBsZSBmaWVsZHMuXHJcbiAgICovXHJcbiAgc3VtOiAoZmllbGRzOiBzdHJpbmdbXSk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xyXG4gICAgZGVwZW5kc09uOiBmaWVsZHMsXHJcbiAgICBjb21wdXRlOiAodmFsdWVzKSA9PiBmaWVsZHMucmVkdWNlKChzdW0sIGYpID0+IHN1bSArIChOdW1iZXIodmFsdWVzW2ZdKSB8fCAwKSwgMCksXHJcbiAgfSksXHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiDEsGtpIGFsYW7EsW4gw6dhcnDEsW3EsW7EsSBoZXNhcGxhLlxyXG4gICAqXHJcbiAgICogRU46IENvbXB1dGUgdGhlIHByb2R1Y3Qgb2YgdHdvIGZpZWxkcy5cclxuICAgKi9cclxuICBtdWx0aXBseTogKGZpZWxkczogW3N0cmluZywgc3RyaW5nXSk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xyXG4gICAgZGVwZW5kc09uOiBmaWVsZHMsXHJcbiAgICBjb21wdXRlOiAodmFsdWVzKSA9PiAoTnVtYmVyKHZhbHVlc1tmaWVsZHNbMF1dKSB8fCAwKSAqIChOdW1iZXIodmFsdWVzW2ZpZWxkc1sxXV0pIHx8IDApLFxyXG4gIH0pLFxyXG5cclxuICAvKipcclxuICAgKiBUUjogQmlyZGVuIGZhemxhIGFsYW7EsSBzdHJpbmcgb2xhcmFrIGJpcmxlxZ90aXIuXHJcbiAgICpcclxuICAgKiBFTjogQ29uY2F0ZW5hdGUgbXVsdGlwbGUgZmllbGRzIGFzIHN0cmluZy5cclxuICAgKi9cclxuICBjb25jYXQ6IChmaWVsZHM6IHN0cmluZ1tdLCBzZXBhcmF0b3IgPSAnICcpOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcclxuICAgIGRlcGVuZHNPbjogZmllbGRzLFxyXG4gICAgY29tcHV0ZTogKHZhbHVlcykgPT4gZmllbGRzLm1hcCgoZikgPT4gdmFsdWVzW2ZdID8/ICcnKS5maWx0ZXIoQm9vbGVhbikuam9pbihzZXBhcmF0b3IpLFxyXG4gIH0pLFxyXG5cclxuICAvKipcclxuICAgKiBUUjogQmHEn8SxbWzEsSBvbHVuYW4gYWxhbiBkZcSfacWfaXJzZSBidSBhbGFuxLEgc8SxZsSxcmxhLlxyXG4gICAqXHJcbiAgICogRU46IFJlc2V0IHRoaXMgZmllbGQgaWYgdGhlIGRlcGVuZGVudCBmaWVsZCBjaGFuZ2VzLlxyXG4gICAqL1xyXG4gIHJlc2V0T25DaGFuZ2U6IChkZXBlbmRzT246IHN0cmluZyk6IEZpZWxkRGVwZW5kZW5jeSA9PiAoe1xyXG4gICAgZGVwZW5kc09uOiBbZGVwZW5kc09uXSxcclxuICAgIG9uRGVwZW5kZW5jeUNoYW5nZTogKF8sIGN0eCkgPT4gY3R4LnJlc2V0KCksXHJcbiAgfSksXHJcblxyXG4gIC8qKlxyXG4gICAqIFRSOiBCYcSfxLFtbMSxIG9sdW5hbiBhbGFubGFyxLFuIGhlcHNpIGRvbHV5c2EgZ8O2c3Rlci5cclxuICAgKlxyXG4gICAqIEVOOiBTaG93IGlmIGFsbCBkZXBlbmRlbnQgZmllbGRzIGFyZSBmaWxsZWQuXHJcbiAgICovXHJcbiAgc2hvd1doZW5BbGxGaWxsZWQ6IChmaWVsZHM6IHN0cmluZ1tdKTogRmllbGREZXBlbmRlbmN5ID0+ICh7XHJcbiAgICBkZXBlbmRzT246IGZpZWxkcyxcclxuICAgIHNob3dXaGVuOiAodmFsdWVzKSA9PiBmaWVsZHMuZXZlcnkoZiA9PiB2YWx1ZXNbZl0gIT0gbnVsbCAmJiB2YWx1ZXNbZl0gIT09ICcnKSxcclxuICB9KSxcclxuXHJcbiAgLyoqXHJcbiAgICogVFI6IEJhxJ/EsW1sxLEgb2x1bmFuIGFsYW5sYXLEsW4gaGVyaGFuZ2kgYmlyaSBkb2x1eXNhIGfDtnN0ZXIuXHJcbiAgICpcclxuICAgKiBFTjogU2hvdyBpZiBhbnkgb2YgdGhlIGRlcGVuZGVudCBmaWVsZHMgYXJlIGZpbGxlZC5cclxuICAgKi9cclxuICBzaG93V2hlbkFueUZpbGxlZDogKGZpZWxkczogc3RyaW5nW10pOiBGaWVsZERlcGVuZGVuY3kgPT4gKHtcclxuICAgIGRlcGVuZHNPbjogZmllbGRzLFxyXG4gICAgc2hvd1doZW46ICh2YWx1ZXMpID0+IGZpZWxkcy5zb21lKGYgPT4gdmFsdWVzW2ZdICE9IG51bGwgJiYgdmFsdWVzW2ZdICE9PSAnJyksXHJcbiAgfSksXHJcbn07XHJcbiJdfQ==