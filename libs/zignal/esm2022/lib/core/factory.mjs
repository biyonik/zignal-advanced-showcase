import { Injectable } from '@angular/core';
import { FIELD_REGISTRY, isFieldTypeRegistered } from './registry';
import { StringField } from '../fields';
import * as i0 from "@angular/core";
/**
 * @fileoverview
 * TR: JSON şemasından dinamik olarak field instance'ları oluşturan factory servisi.
 * Backend-driven form yapılandırmalarını destekler.
 *
 * EN: Factory service that dynamically creates field instances from JSON schema.
 * Supports backend-driven form configurations.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: JSON şemasından Field nesneleri oluşturan Angular servisi.
 *
 * Bu servis, backend'den veya JSON dosyalarından gelen form tanımlarını
 * parse ederek ilgili Field sınıflarının instance'larını oluşturur.
 *
 * Temel kullanım senaryoları:
 * - Backend-driven dinamik formlar
 * - JSON configuration ile form oluşturma
 * - Runtime'da form şeması yükleme
 *
 * EN: Angular service that creates Field objects from JSON schema.
 *
 * This service parses form definitions coming from backend or JSON files
 * and creates instances of corresponding Field classes.
 *
 * Main use cases:
 * - Backend-driven dynamic forms
 * - Form creation with JSON configuration
 * - Runtime form schema loading
 *
 * @example
 * ```typescript
 * @Component({...})
 * class MyComponent {
 *   private factory = inject(SchemaFactory);
 *
 *   ngOnInit() {
 *     // Backend'den gelen JSON
 *     const jsonSchema: FieldJsonSchema[] = [
 *       { type: 'string', name: 'email', label: 'E-posta', config: { required: true, email: true } },
 *       { type: 'date', name: 'birthDate', label: 'Doğum Tarihi' }
 *     ];
 *
 *     // Field instance'ları oluştur
 *     const fields = this.factory.parse(jsonSchema);
 *     // fields = [StringField, DateField]
 *   }
 * }
 * ```
 */
export class SchemaFactory {
    /**
     * TR: JSON şema dizisini parse ederek Field instance'ları oluşturur.
     *
     * Her şema objesi için:
     * 1. Registry'den ilgili Field sınıfını bulur
     * 2. Sınıfın instance'ını config ile oluşturur
     * 3. Bulunamazsa fallback olarak StringField kullanır
     *
     * EN: Parses JSON schema array and creates Field instances.
     *
     * For each schema object:
     * 1. Finds the corresponding Field class from registry
     * 2. Creates class instance with config
     * 3. Uses StringField as fallback if not found
     *
     * @param schemas - TR: Parse edilecek JSON şema dizisi
     *                  EN: JSON schema array to parse
     * @returns TR: Oluşturulan Field instance'ları dizisi
     *          EN: Array of created Field instances
     *
     * @example
     * ```typescript
     * const fields = factory.parse([
     *   { type: 'string', name: 'name', label: 'Ad' },
     *   { type: 'number', name: 'age', label: 'Yaş', config: { min: 0 } }
     * ]);
     * ```
     */
    parse(schemas) {
        return schemas.map((schema) => this.createField(schema));
    }
    /**
     * TR: Tek bir JSON şemasından Field instance'ı oluşturur.
     *
     * EN: Creates a Field instance from a single JSON schema.
     *
     * @param schema - TR: Field şeması
     *                 EN: Field schema
     * @returns TR: Oluşturulan Field instance'ı
     *          EN: Created Field instance
     *
     * @example
     * ```typescript
     * const emailField = factory.createField({
     *   type: 'string',
     *   name: 'email',
     *   label: 'E-posta',
     *   config: { required: true, email: true }
     * });
     * ```
     */
    createField(schema) {
        const { type, name, label, config, defaultValue } = schema;
        // TR: Registry'den field sınıfını al
        // EN: Get field class from registry
        if (!isFieldTypeRegistered(type)) {
            console.warn(`Zignal: Bilinmeyen alan tipi "${type}". StringField kullanılıyor.`, `Zignal: Unknown field type "${type}". Using StringField as fallback.`);
            return new StringField(name, label ?? name, config);
        }
        const FieldClass = FIELD_REGISTRY[type];
        // TR: Field instance'ı oluştur
        // EN: Create field instance
        try {
            const fieldConfig = {
                ...config,
                defaultValue,
            };
            return new FieldClass(name, label ?? name, fieldConfig);
        }
        catch (error) {
            console.error(`Zignal: "${name}" alanı oluşturulurken hata.`, `Zignal: Error creating field "${name}".`, error);
            // TR: Hata durumunda fallback
            // EN: Fallback on error
            return new StringField(name, label ?? name, {});
        }
    }
    /**
     * TR: Birden fazla şemayı gruplar halinde parse eder.
     * Form section'ları veya tab'ları için kullanışlıdır.
     *
     * EN: Parses multiple schemas in groups.
     * Useful for form sections or tabs.
     *
     * @param groups - TR: Grup adı -> şemalar map'i
     *                 EN: Group name -> schemas map
     * @returns TR: Grup adı -> field'lar map'i
     *          EN: Group name -> fields map
     *
     * @example
     * ```typescript
     * const groupedFields = factory.parseGroups({
     *   personal: [
     *     { type: 'string', name: 'name', label: 'Ad' },
     *     { type: 'date', name: 'birthDate', label: 'Doğum Tarihi' }
     *   ],
     *   contact: [
     *     { type: 'string', name: 'email', label: 'E-posta' },
     *     { type: 'string', name: 'phone', label: 'Telefon' }
     *   ]
     * });
     * ```
     */
    parseGroups(groups) {
        const result = {};
        for (const [groupName, schemas] of Object.entries(groups)) {
            result[groupName] = this.parse(schemas);
        }
        return result;
    }
    /**
     * TR: Field dizisini JSON şemasına dönüştürür.
     * EN: Converts field array to JSON schema.
     */
    toSchema(fields) {
        return fields.map(field => this.fieldToSchema(field));
    }
    /**
     * TR: Tek bir Field'ı JSON şemasına dönüştürür.
     * EN: Converts single Field to JSON schema.
     */
    fieldToSchema(field) {
        const config = { ...field.config };
        if (config.pattern instanceof RegExp) {
            config.pattern = config.pattern.source;
        }
        return {
            type: field.type,
            name: field.name,
            label: field.label,
            config,
        };
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, providedIn: 'root' });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SchemaFactory, decorators: [{
            type: Injectable,
            args: [{ providedIn: 'root' }]
        }] });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmFjdG9yeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mYWN0b3J5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBQyxVQUFVLEVBQUMsTUFBTSxlQUFlLENBQUM7QUFFekMsT0FBTyxFQUFDLGNBQWMsRUFBRSxxQkFBcUIsRUFBQyxNQUFNLFlBQVksQ0FBQztBQUNqRSxPQUFPLEVBQUMsV0FBVyxFQUFDLE1BQU0sV0FBVyxDQUFDOztBQUV0Qzs7Ozs7Ozs7OztHQVVHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F3Q0c7QUFFSCxNQUFNLE9BQU8sYUFBYTtJQUN0Qjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BMkJHO0lBQ0gsS0FBSyxDQUFDLE9BQTBCO1FBQzVCLE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO0lBQzdELENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OztPQW1CRztJQUNILFdBQVcsQ0FBQyxNQUF1QjtRQUMvQixNQUFNLEVBQUMsSUFBSSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBQyxHQUFHLE1BQU0sQ0FBQztRQUV6RCxxQ0FBcUM7UUFDckMsb0NBQW9DO1FBQ3BDLElBQUksQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsRUFBRSxDQUFDO1lBQy9CLE9BQU8sQ0FBQyxJQUFJLENBQ1IsaUNBQWlDLElBQUksOEJBQThCLEVBQ25FLCtCQUErQixJQUFJLG1DQUFtQyxDQUN6RSxDQUFDO1lBQ0YsT0FBTyxJQUFJLFdBQVcsQ0FBQyxJQUFJLEVBQUUsS0FBSyxJQUFJLElBQUksRUFBRSxNQUFhLENBQUMsQ0FBQztRQUMvRCxDQUFDO1FBRUQsTUFBTSxVQUFVLEdBQUcsY0FBYyxDQUFDLElBQUksQ0FBQyxDQUFDO1FBRXhDLCtCQUErQjtRQUMvQiw0QkFBNEI7UUFDNUIsSUFBSSxDQUFDO1lBQ0QsTUFBTSxXQUFXLEdBQUc7Z0JBQ2hCLEdBQUcsTUFBTTtnQkFDVCxZQUFZO2FBQ2YsQ0FBQztZQUVGLE9BQU8sSUFBSSxVQUFVLENBQUMsSUFBSSxFQUFFLEtBQUssSUFBSSxJQUFJLEVBQUUsV0FBVyxDQUFDLENBQUM7UUFDNUQsQ0FBQztRQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7WUFDYixPQUFPLENBQUMsS0FBSyxDQUNULFlBQVksSUFBSSw4QkFBOEIsRUFDOUMsaUNBQWlDLElBQUksSUFBSSxFQUN6QyxLQUFLLENBQ1IsQ0FBQztZQUNGLDhCQUE4QjtZQUM5Qix3QkFBd0I7WUFDeEIsT0FBTyxJQUFJLFdBQVcsQ0FBQyxJQUFJLEVBQUUsS0FBSyxJQUFJLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNwRCxDQUFDO0lBQ0wsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BeUJHO0lBQ0gsV0FBVyxDQUNQLE1BQXlDO1FBRXpDLE1BQU0sTUFBTSxHQUFrQyxFQUFFLENBQUM7UUFFakQsS0FBSyxNQUFNLENBQUMsU0FBUyxFQUFFLE9BQU8sQ0FBQyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQztZQUN4RCxNQUFNLENBQUMsU0FBUyxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUM1QyxDQUFDO1FBRUQsT0FBTyxNQUFNLENBQUM7SUFDbEIsQ0FBQztJQUVEOzs7T0FHRztJQUNILFFBQVEsQ0FBQyxNQUFxQjtRQUMxQixPQUFPLE1BQU0sQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUM7SUFDMUQsQ0FBQztJQUVEOzs7T0FHRztJQUNILGFBQWEsQ0FBQyxLQUFrQjtRQUM1QixNQUFNLE1BQU0sR0FBRyxFQUFFLEdBQUcsS0FBSyxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBRW5DLElBQUksTUFBTSxDQUFDLE9BQU8sWUFBWSxNQUFNLEVBQUUsQ0FBQztZQUNuQyxNQUFNLENBQUMsT0FBTyxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQzNDLENBQUM7UUFFRCxPQUFPO1lBQ0gsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1lBQ2hCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtZQUNoQixLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7WUFDbEIsTUFBTTtTQUNULENBQUM7SUFDTixDQUFDO3dHQXhKUSxhQUFhOzRHQUFiLGFBQWEsY0FERCxNQUFNOzs0RkFDbEIsYUFBYTtrQkFEekIsVUFBVTttQkFBQyxFQUFDLFVBQVUsRUFBRSxNQUFNLEVBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge0luamVjdGFibGV9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xuaW1wb3J0IHtJRmllbGQsIEZpZWxkSnNvblNjaGVtYX0gZnJvbSAnLi9pbnRlcmZhY2VzJztcbmltcG9ydCB7RklFTERfUkVHSVNUUlksIGlzRmllbGRUeXBlUmVnaXN0ZXJlZH0gZnJvbSAnLi9yZWdpc3RyeSc7XG5pbXBvcnQge1N0cmluZ0ZpZWxkfSBmcm9tICcuLi9maWVsZHMnO1xuXG4vKipcbiAqIEBmaWxlb3ZlcnZpZXdcbiAqIFRSOiBKU09OIMWfZW1hc8SxbmRhbiBkaW5hbWlrIG9sYXJhayBmaWVsZCBpbnN0YW5jZSdsYXLEsSBvbHXFn3R1cmFuIGZhY3Rvcnkgc2VydmlzaS5cbiAqIEJhY2tlbmQtZHJpdmVuIGZvcm0geWFwxLFsYW5kxLFybWFsYXLEsW7EsSBkZXN0ZWtsZXIuXG4gKlxuICogRU46IEZhY3Rvcnkgc2VydmljZSB0aGF0IGR5bmFtaWNhbGx5IGNyZWF0ZXMgZmllbGQgaW5zdGFuY2VzIGZyb20gSlNPTiBzY2hlbWEuXG4gKiBTdXBwb3J0cyBiYWNrZW5kLWRyaXZlbiBmb3JtIGNvbmZpZ3VyYXRpb25zLlxuICpcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxuICogQHNlZSBodHRwczovL2dpdGh1Yi5jb20vYml5b25pay96aWduYWxcbiAqL1xuXG4vKipcbiAqIFRSOiBKU09OIMWfZW1hc8SxbmRhbiBGaWVsZCBuZXNuZWxlcmkgb2x1xZ90dXJhbiBBbmd1bGFyIHNlcnZpc2kuXG4gKlxuICogQnUgc2VydmlzLCBiYWNrZW5kJ2RlbiB2ZXlhIEpTT04gZG9zeWFsYXLEsW5kYW4gZ2VsZW4gZm9ybSB0YW7EsW1sYXLEsW7EsVxuICogcGFyc2UgZWRlcmVrIGlsZ2lsaSBGaWVsZCBzxLFuxLFmbGFyxLFuxLFuIGluc3RhbmNlJ2xhcsSxbsSxIG9sdcWfdHVydXIuXG4gKlxuICogVGVtZWwga3VsbGFuxLFtIHNlbmFyeW9sYXLEsTpcbiAqIC0gQmFja2VuZC1kcml2ZW4gZGluYW1payBmb3JtbGFyXG4gKiAtIEpTT04gY29uZmlndXJhdGlvbiBpbGUgZm9ybSBvbHXFn3R1cm1hXG4gKiAtIFJ1bnRpbWUnZGEgZm9ybSDFn2VtYXPEsSB5w7xrbGVtZVxuICpcbiAqIEVOOiBBbmd1bGFyIHNlcnZpY2UgdGhhdCBjcmVhdGVzIEZpZWxkIG9iamVjdHMgZnJvbSBKU09OIHNjaGVtYS5cbiAqXG4gKiBUaGlzIHNlcnZpY2UgcGFyc2VzIGZvcm0gZGVmaW5pdGlvbnMgY29taW5nIGZyb20gYmFja2VuZCBvciBKU09OIGZpbGVzXG4gKiBhbmQgY3JlYXRlcyBpbnN0YW5jZXMgb2YgY29ycmVzcG9uZGluZyBGaWVsZCBjbGFzc2VzLlxuICpcbiAqIE1haW4gdXNlIGNhc2VzOlxuICogLSBCYWNrZW5kLWRyaXZlbiBkeW5hbWljIGZvcm1zXG4gKiAtIEZvcm0gY3JlYXRpb24gd2l0aCBKU09OIGNvbmZpZ3VyYXRpb25cbiAqIC0gUnVudGltZSBmb3JtIHNjaGVtYSBsb2FkaW5nXG4gKlxuICogQGV4YW1wbGVcbiAqIGBgYHR5cGVzY3JpcHRcbiAqIEBDb21wb25lbnQoey4uLn0pXG4gKiBjbGFzcyBNeUNvbXBvbmVudCB7XG4gKiAgIHByaXZhdGUgZmFjdG9yeSA9IGluamVjdChTY2hlbWFGYWN0b3J5KTtcbiAqXG4gKiAgIG5nT25Jbml0KCkge1xuICogICAgIC8vIEJhY2tlbmQnZGVuIGdlbGVuIEpTT05cbiAqICAgICBjb25zdCBqc29uU2NoZW1hOiBGaWVsZEpzb25TY2hlbWFbXSA9IFtcbiAqICAgICAgIHsgdHlwZTogJ3N0cmluZycsIG5hbWU6ICdlbWFpbCcsIGxhYmVsOiAnRS1wb3N0YScsIGNvbmZpZzogeyByZXF1aXJlZDogdHJ1ZSwgZW1haWw6IHRydWUgfSB9LFxuICogICAgICAgeyB0eXBlOiAnZGF0ZScsIG5hbWU6ICdiaXJ0aERhdGUnLCBsYWJlbDogJ0RvxJ91bSBUYXJpaGknIH1cbiAqICAgICBdO1xuICpcbiAqICAgICAvLyBGaWVsZCBpbnN0YW5jZSdsYXLEsSBvbHXFn3R1clxuICogICAgIGNvbnN0IGZpZWxkcyA9IHRoaXMuZmFjdG9yeS5wYXJzZShqc29uU2NoZW1hKTtcbiAqICAgICAvLyBmaWVsZHMgPSBbU3RyaW5nRmllbGQsIERhdGVGaWVsZF1cbiAqICAgfVxuICogfVxuICogYGBgXG4gKi9cbkBJbmplY3RhYmxlKHtwcm92aWRlZEluOiAncm9vdCd9KVxuZXhwb3J0IGNsYXNzIFNjaGVtYUZhY3Rvcnkge1xuICAgIC8qKlxuICAgICAqIFRSOiBKU09OIMWfZW1hIGRpemlzaW5pIHBhcnNlIGVkZXJlayBGaWVsZCBpbnN0YW5jZSdsYXLEsSBvbHXFn3R1cnVyLlxuICAgICAqXG4gICAgICogSGVyIMWfZW1hIG9iamVzaSBpw6dpbjpcbiAgICAgKiAxLiBSZWdpc3RyeSdkZW4gaWxnaWxpIEZpZWxkIHPEsW7EsWbEsW7EsSBidWx1clxuICAgICAqIDIuIFPEsW7EsWbEsW4gaW5zdGFuY2UnxLFuxLEgY29uZmlnIGlsZSBvbHXFn3R1cnVyXG4gICAgICogMy4gQnVsdW5hbWF6c2EgZmFsbGJhY2sgb2xhcmFrIFN0cmluZ0ZpZWxkIGt1bGxhbsSxclxuICAgICAqXG4gICAgICogRU46IFBhcnNlcyBKU09OIHNjaGVtYSBhcnJheSBhbmQgY3JlYXRlcyBGaWVsZCBpbnN0YW5jZXMuXG4gICAgICpcbiAgICAgKiBGb3IgZWFjaCBzY2hlbWEgb2JqZWN0OlxuICAgICAqIDEuIEZpbmRzIHRoZSBjb3JyZXNwb25kaW5nIEZpZWxkIGNsYXNzIGZyb20gcmVnaXN0cnlcbiAgICAgKiAyLiBDcmVhdGVzIGNsYXNzIGluc3RhbmNlIHdpdGggY29uZmlnXG4gICAgICogMy4gVXNlcyBTdHJpbmdGaWVsZCBhcyBmYWxsYmFjayBpZiBub3QgZm91bmRcbiAgICAgKlxuICAgICAqIEBwYXJhbSBzY2hlbWFzIC0gVFI6IFBhcnNlIGVkaWxlY2VrIEpTT04gxZ9lbWEgZGl6aXNpXG4gICAgICogICAgICAgICAgICAgICAgICBFTjogSlNPTiBzY2hlbWEgYXJyYXkgdG8gcGFyc2VcbiAgICAgKiBAcmV0dXJucyBUUjogT2x1xZ90dXJ1bGFuIEZpZWxkIGluc3RhbmNlJ2xhcsSxIGRpemlzaVxuICAgICAqICAgICAgICAgIEVOOiBBcnJheSBvZiBjcmVhdGVkIEZpZWxkIGluc3RhbmNlc1xuICAgICAqXG4gICAgICogQGV4YW1wbGVcbiAgICAgKiBgYGB0eXBlc2NyaXB0XG4gICAgICogY29uc3QgZmllbGRzID0gZmFjdG9yeS5wYXJzZShbXG4gICAgICogICB7IHR5cGU6ICdzdHJpbmcnLCBuYW1lOiAnbmFtZScsIGxhYmVsOiAnQWQnIH0sXG4gICAgICogICB7IHR5cGU6ICdudW1iZXInLCBuYW1lOiAnYWdlJywgbGFiZWw6ICdZYcWfJywgY29uZmlnOiB7IG1pbjogMCB9IH1cbiAgICAgKiBdKTtcbiAgICAgKiBgYGBcbiAgICAgKi9cbiAgICBwYXJzZShzY2hlbWFzOiBGaWVsZEpzb25TY2hlbWFbXSk6IElGaWVsZDxhbnk+W10ge1xuICAgICAgICByZXR1cm4gc2NoZW1hcy5tYXAoKHNjaGVtYSkgPT4gdGhpcy5jcmVhdGVGaWVsZChzY2hlbWEpKTtcbiAgICB9XG5cbiAgICAvKipcbiAgICAgKiBUUjogVGVrIGJpciBKU09OIMWfZW1hc8SxbmRhbiBGaWVsZCBpbnN0YW5jZSfEsSBvbHXFn3R1cnVyLlxuICAgICAqXG4gICAgICogRU46IENyZWF0ZXMgYSBGaWVsZCBpbnN0YW5jZSBmcm9tIGEgc2luZ2xlIEpTT04gc2NoZW1hLlxuICAgICAqXG4gICAgICogQHBhcmFtIHNjaGVtYSAtIFRSOiBGaWVsZCDFn2VtYXPEsVxuICAgICAqICAgICAgICAgICAgICAgICBFTjogRmllbGQgc2NoZW1hXG4gICAgICogQHJldHVybnMgVFI6IE9sdcWfdHVydWxhbiBGaWVsZCBpbnN0YW5jZSfEsVxuICAgICAqICAgICAgICAgIEVOOiBDcmVhdGVkIEZpZWxkIGluc3RhbmNlXG4gICAgICpcbiAgICAgKiBAZXhhbXBsZVxuICAgICAqIGBgYHR5cGVzY3JpcHRcbiAgICAgKiBjb25zdCBlbWFpbEZpZWxkID0gZmFjdG9yeS5jcmVhdGVGaWVsZCh7XG4gICAgICogICB0eXBlOiAnc3RyaW5nJyxcbiAgICAgKiAgIG5hbWU6ICdlbWFpbCcsXG4gICAgICogICBsYWJlbDogJ0UtcG9zdGEnLFxuICAgICAqICAgY29uZmlnOiB7IHJlcXVpcmVkOiB0cnVlLCBlbWFpbDogdHJ1ZSB9XG4gICAgICogfSk7XG4gICAgICogYGBgXG4gICAgICovXG4gICAgY3JlYXRlRmllbGQoc2NoZW1hOiBGaWVsZEpzb25TY2hlbWEpOiBJRmllbGQ8YW55PiB7XG4gICAgICAgIGNvbnN0IHt0eXBlLCBuYW1lLCBsYWJlbCwgY29uZmlnLCBkZWZhdWx0VmFsdWV9ID0gc2NoZW1hO1xuXG4gICAgICAgIC8vIFRSOiBSZWdpc3RyeSdkZW4gZmllbGQgc8SxbsSxZsSxbsSxIGFsXG4gICAgICAgIC8vIEVOOiBHZXQgZmllbGQgY2xhc3MgZnJvbSByZWdpc3RyeVxuICAgICAgICBpZiAoIWlzRmllbGRUeXBlUmVnaXN0ZXJlZCh0eXBlKSkge1xuICAgICAgICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAgICAgICAgIGBaaWduYWw6IEJpbGlubWV5ZW4gYWxhbiB0aXBpIFwiJHt0eXBlfVwiLiBTdHJpbmdGaWVsZCBrdWxsYW7EsWzEsXlvci5gLFxuICAgICAgICAgICAgICAgIGBaaWduYWw6IFVua25vd24gZmllbGQgdHlwZSBcIiR7dHlwZX1cIi4gVXNpbmcgU3RyaW5nRmllbGQgYXMgZmFsbGJhY2suYFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIHJldHVybiBuZXcgU3RyaW5nRmllbGQobmFtZSwgbGFiZWwgPz8gbmFtZSwgY29uZmlnIGFzIGFueSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBGaWVsZENsYXNzID0gRklFTERfUkVHSVNUUllbdHlwZV07XG5cbiAgICAgICAgLy8gVFI6IEZpZWxkIGluc3RhbmNlJ8SxIG9sdcWfdHVyXG4gICAgICAgIC8vIEVOOiBDcmVhdGUgZmllbGQgaW5zdGFuY2VcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGNvbnN0IGZpZWxkQ29uZmlnID0ge1xuICAgICAgICAgICAgICAgIC4uLmNvbmZpZyxcbiAgICAgICAgICAgICAgICBkZWZhdWx0VmFsdWUsXG4gICAgICAgICAgICB9O1xuXG4gICAgICAgICAgICByZXR1cm4gbmV3IEZpZWxkQ2xhc3MobmFtZSwgbGFiZWwgPz8gbmFtZSwgZmllbGRDb25maWcpO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgICAgY29uc29sZS5lcnJvcihcbiAgICAgICAgICAgICAgICBgWmlnbmFsOiBcIiR7bmFtZX1cIiBhbGFuxLEgb2x1xZ90dXJ1bHVya2VuIGhhdGEuYCxcbiAgICAgICAgICAgICAgICBgWmlnbmFsOiBFcnJvciBjcmVhdGluZyBmaWVsZCBcIiR7bmFtZX1cIi5gLFxuICAgICAgICAgICAgICAgIGVycm9yXG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgLy8gVFI6IEhhdGEgZHVydW11bmRhIGZhbGxiYWNrXG4gICAgICAgICAgICAvLyBFTjogRmFsbGJhY2sgb24gZXJyb3JcbiAgICAgICAgICAgIHJldHVybiBuZXcgU3RyaW5nRmllbGQobmFtZSwgbGFiZWwgPz8gbmFtZSwge30pO1xuICAgICAgICB9XG4gICAgfVxuXG4gICAgLyoqXG4gICAgICogVFI6IEJpcmRlbiBmYXpsYSDFn2VtYXnEsSBncnVwbGFyIGhhbGluZGUgcGFyc2UgZWRlci5cbiAgICAgKiBGb3JtIHNlY3Rpb24nbGFyxLEgdmV5YSB0YWInbGFyxLEgacOnaW4ga3VsbGFuxLHFn2zEsWTEsXIuXG4gICAgICpcbiAgICAgKiBFTjogUGFyc2VzIG11bHRpcGxlIHNjaGVtYXMgaW4gZ3JvdXBzLlxuICAgICAqIFVzZWZ1bCBmb3IgZm9ybSBzZWN0aW9ucyBvciB0YWJzLlxuICAgICAqXG4gICAgICogQHBhcmFtIGdyb3VwcyAtIFRSOiBHcnVwIGFkxLEgLT4gxZ9lbWFsYXIgbWFwJ2lcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IEdyb3VwIG5hbWUgLT4gc2NoZW1hcyBtYXBcbiAgICAgKiBAcmV0dXJucyBUUjogR3J1cCBhZMSxIC0+IGZpZWxkJ2xhciBtYXAnaVxuICAgICAqICAgICAgICAgIEVOOiBHcm91cCBuYW1lIC0+IGZpZWxkcyBtYXBcbiAgICAgKlxuICAgICAqIEBleGFtcGxlXG4gICAgICogYGBgdHlwZXNjcmlwdFxuICAgICAqIGNvbnN0IGdyb3VwZWRGaWVsZHMgPSBmYWN0b3J5LnBhcnNlR3JvdXBzKHtcbiAgICAgKiAgIHBlcnNvbmFsOiBbXG4gICAgICogICAgIHsgdHlwZTogJ3N0cmluZycsIG5hbWU6ICduYW1lJywgbGFiZWw6ICdBZCcgfSxcbiAgICAgKiAgICAgeyB0eXBlOiAnZGF0ZScsIG5hbWU6ICdiaXJ0aERhdGUnLCBsYWJlbDogJ0RvxJ91bSBUYXJpaGknIH1cbiAgICAgKiAgIF0sXG4gICAgICogICBjb250YWN0OiBbXG4gICAgICogICAgIHsgdHlwZTogJ3N0cmluZycsIG5hbWU6ICdlbWFpbCcsIGxhYmVsOiAnRS1wb3N0YScgfSxcbiAgICAgKiAgICAgeyB0eXBlOiAnc3RyaW5nJywgbmFtZTogJ3Bob25lJywgbGFiZWw6ICdUZWxlZm9uJyB9XG4gICAgICogICBdXG4gICAgICogfSk7XG4gICAgICogYGBgXG4gICAgICovXG4gICAgcGFyc2VHcm91cHMoXG4gICAgICAgIGdyb3VwczogUmVjb3JkPHN0cmluZywgRmllbGRKc29uU2NoZW1hW10+XG4gICAgKTogUmVjb3JkPHN0cmluZywgSUZpZWxkPGFueT5bXT4ge1xuICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIElGaWVsZDxhbnk+W10+ID0ge307XG5cbiAgICAgICAgZm9yIChjb25zdCBbZ3JvdXBOYW1lLCBzY2hlbWFzXSBvZiBPYmplY3QuZW50cmllcyhncm91cHMpKSB7XG4gICAgICAgICAgICByZXN1bHRbZ3JvdXBOYW1lXSA9IHRoaXMucGFyc2Uoc2NoZW1hcyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBGaWVsZCBkaXppc2luaSBKU09OIMWfZW1hc8SxbmEgZMO2bsO8xZ90w7xyw7xyLlxuICAgICAqIEVOOiBDb252ZXJ0cyBmaWVsZCBhcnJheSB0byBKU09OIHNjaGVtYS5cbiAgICAgKi9cbiAgICB0b1NjaGVtYShmaWVsZHM6IElGaWVsZDxhbnk+W10pOiBGaWVsZEpzb25TY2hlbWFbXSB7XG4gICAgICAgIHJldHVybiBmaWVsZHMubWFwKGZpZWxkID0+IHRoaXMuZmllbGRUb1NjaGVtYShmaWVsZCkpO1xuICAgIH1cblxuICAgIC8qKlxuICAgICAqIFRSOiBUZWsgYmlyIEZpZWxkJ8SxIEpTT04gxZ9lbWFzxLFuYSBkw7Zuw7zFn3TDvHLDvHIuXG4gICAgICogRU46IENvbnZlcnRzIHNpbmdsZSBGaWVsZCB0byBKU09OIHNjaGVtYS5cbiAgICAgKi9cbiAgICBmaWVsZFRvU2NoZW1hKGZpZWxkOiBJRmllbGQ8YW55Pik6IEZpZWxkSnNvblNjaGVtYSB7XG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHsgLi4uZmllbGQuY29uZmlnIH07XG5cbiAgICAgICAgaWYgKGNvbmZpZy5wYXR0ZXJuIGluc3RhbmNlb2YgUmVnRXhwKSB7XG4gICAgICAgICAgICBjb25maWcucGF0dGVybiA9IGNvbmZpZy5wYXR0ZXJuLnNvdXJjZTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgICB0eXBlOiBmaWVsZC50eXBlLFxuICAgICAgICAgICAgbmFtZTogZmllbGQubmFtZSxcbiAgICAgICAgICAgIGxhYmVsOiBmaWVsZC5sYWJlbCxcbiAgICAgICAgICAgIGNvbmZpZyxcbiAgICAgICAgfTtcbiAgICB9XG59XG4iXX0=