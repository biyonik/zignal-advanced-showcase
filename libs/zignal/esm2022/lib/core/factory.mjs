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
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmFjdG9yeS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvY29yZS9mYWN0b3J5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLE9BQU8sRUFBQyxVQUFVLEVBQUMsTUFBTSxlQUFlLENBQUM7QUFFekMsT0FBTyxFQUFDLGNBQWMsRUFBRSxxQkFBcUIsRUFBQyxNQUFNLFlBQVksQ0FBQztBQUNqRSxPQUFPLEVBQUMsV0FBVyxFQUFDLE1BQU0sV0FBVyxDQUFDOztBQUV0Qzs7Ozs7Ozs7OztHQVVHO0FBRUg7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7R0F3Q0c7QUFFSCxNQUFNLE9BQU8sYUFBYTtJQUN0Qjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BMkJHO0lBQ0gsS0FBSyxDQUFDLE9BQTBCO1FBQzVCLE9BQU8sT0FBTyxDQUFDLEdBQUcsQ0FBQyxDQUFDLE1BQU0sRUFBRSxFQUFFLENBQUMsSUFBSSxDQUFDLFdBQVcsQ0FBQyxNQUFNLENBQUMsQ0FBQyxDQUFDO0lBQzdELENBQUM7SUFFRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OztPQW1CRztJQUNILFdBQVcsQ0FBQyxNQUF1QjtRQUMvQixNQUFNLEVBQUMsSUFBSSxFQUFFLElBQUksRUFBRSxLQUFLLEVBQUUsTUFBTSxFQUFFLFlBQVksRUFBQyxHQUFHLE1BQU0sQ0FBQztRQUV6RCxxQ0FBcUM7UUFDckMsb0NBQW9DO1FBQ3BDLElBQUksQ0FBQyxxQkFBcUIsQ0FBQyxJQUFJLENBQUMsRUFBRSxDQUFDO1lBQy9CLE9BQU8sQ0FBQyxJQUFJLENBQ1IsaUNBQWlDLElBQUksOEJBQThCLEVBQ25FLCtCQUErQixJQUFJLG1DQUFtQyxDQUN6RSxDQUFDO1lBQ0YsT0FBTyxJQUFJLFdBQVcsQ0FBQyxJQUFJLEVBQUUsS0FBSyxJQUFJLElBQUksRUFBRSxNQUFhLENBQUMsQ0FBQztRQUMvRCxDQUFDO1FBRUQsTUFBTSxVQUFVLEdBQUcsY0FBYyxDQUFDLElBQUksQ0FBQyxDQUFDO1FBRXhDLCtCQUErQjtRQUMvQiw0QkFBNEI7UUFDNUIsSUFBSSxDQUFDO1lBQ0QsTUFBTSxXQUFXLEdBQUc7Z0JBQ2hCLEdBQUcsTUFBTTtnQkFDVCxZQUFZO2FBQ2YsQ0FBQztZQUVGLE9BQU8sSUFBSSxVQUFVLENBQUMsSUFBSSxFQUFFLEtBQUssSUFBSSxJQUFJLEVBQUUsV0FBVyxDQUFDLENBQUM7UUFDNUQsQ0FBQztRQUFDLE9BQU8sS0FBSyxFQUFFLENBQUM7WUFDYixPQUFPLENBQUMsS0FBSyxDQUNULFlBQVksSUFBSSw4QkFBOEIsRUFDOUMsaUNBQWlDLElBQUksSUFBSSxFQUN6QyxLQUFLLENBQ1IsQ0FBQztZQUNGLDhCQUE4QjtZQUM5Qix3QkFBd0I7WUFDeEIsT0FBTyxJQUFJLFdBQVcsQ0FBQyxJQUFJLEVBQUUsS0FBSyxJQUFJLElBQUksRUFBRSxFQUFFLENBQUMsQ0FBQztRQUNwRCxDQUFDO0lBQ0wsQ0FBQztJQUVEOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O09BeUJHO0lBQ0gsV0FBVyxDQUNQLE1BQXlDO1FBRXpDLE1BQU0sTUFBTSxHQUFrQyxFQUFFLENBQUM7UUFFakQsS0FBSyxNQUFNLENBQUMsU0FBUyxFQUFFLE9BQU8sQ0FBQyxJQUFJLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDLEVBQUUsQ0FBQztZQUN4RCxNQUFNLENBQUMsU0FBUyxDQUFDLEdBQUcsSUFBSSxDQUFDLEtBQUssQ0FBQyxPQUFPLENBQUMsQ0FBQztRQUM1QyxDQUFDO1FBRUQsT0FBTyxNQUFNLENBQUM7SUFDbEIsQ0FBQztJQUVEOzs7T0FHRztJQUNILFFBQVEsQ0FBQyxNQUFxQjtRQUMxQixPQUFPLE1BQU0sQ0FBQyxHQUFHLENBQUMsS0FBSyxDQUFDLEVBQUUsQ0FBQyxJQUFJLENBQUMsYUFBYSxDQUFDLEtBQUssQ0FBQyxDQUFDLENBQUM7SUFDMUQsQ0FBQztJQUVEOzs7T0FHRztJQUNILGFBQWEsQ0FBQyxLQUFrQjtRQUM1QixNQUFNLE1BQU0sR0FBRyxFQUFFLEdBQUcsS0FBSyxDQUFDLE1BQU0sRUFBRSxDQUFDO1FBRW5DLElBQUksTUFBTSxDQUFDLE9BQU8sWUFBWSxNQUFNLEVBQUUsQ0FBQztZQUNuQyxNQUFNLENBQUMsT0FBTyxHQUFHLE1BQU0sQ0FBQyxPQUFPLENBQUMsTUFBTSxDQUFDO1FBQzNDLENBQUM7UUFFRCxPQUFPO1lBQ0gsSUFBSSxFQUFFLEtBQUssQ0FBQyxJQUFJO1lBQ2hCLElBQUksRUFBRSxLQUFLLENBQUMsSUFBSTtZQUNoQixLQUFLLEVBQUUsS0FBSyxDQUFDLEtBQUs7WUFDbEIsTUFBTTtTQUNULENBQUM7SUFDTixDQUFDO3dHQXhKUSxhQUFhOzRHQUFiLGFBQWEsY0FERCxNQUFNOzs0RkFDbEIsYUFBYTtrQkFEekIsVUFBVTttQkFBQyxFQUFDLFVBQVUsRUFBRSxNQUFNLEVBQUMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQge0luamVjdGFibGV9IGZyb20gJ0Bhbmd1bGFyL2NvcmUnO1xyXG5pbXBvcnQge0lGaWVsZCwgRmllbGRKc29uU2NoZW1hfSBmcm9tICcuL2ludGVyZmFjZXMnO1xyXG5pbXBvcnQge0ZJRUxEX1JFR0lTVFJZLCBpc0ZpZWxkVHlwZVJlZ2lzdGVyZWR9IGZyb20gJy4vcmVnaXN0cnknO1xyXG5pbXBvcnQge1N0cmluZ0ZpZWxkfSBmcm9tICcuLi9maWVsZHMnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IEpTT04gxZ9lbWFzxLFuZGFuIGRpbmFtaWsgb2xhcmFrIGZpZWxkIGluc3RhbmNlJ2xhcsSxIG9sdcWfdHVyYW4gZmFjdG9yeSBzZXJ2aXNpLlxyXG4gKiBCYWNrZW5kLWRyaXZlbiBmb3JtIHlhcMSxbGFuZMSxcm1hbGFyxLFuxLEgZGVzdGVrbGVyLlxyXG4gKlxyXG4gKiBFTjogRmFjdG9yeSBzZXJ2aWNlIHRoYXQgZHluYW1pY2FsbHkgY3JlYXRlcyBmaWVsZCBpbnN0YW5jZXMgZnJvbSBKU09OIHNjaGVtYS5cclxuICogU3VwcG9ydHMgYmFja2VuZC1kcml2ZW4gZm9ybSBjb25maWd1cmF0aW9ucy5cclxuICpcclxuICogQGF1dGhvciBBaG1ldCBBTFRVTiA8YWhtZXQuYWx0dW42MEBnbWFpbC5jb20+XHJcbiAqIEBzZWUgaHR0cHM6Ly9naXRodWIuY29tL2JpeW9uaWsvemlnbmFsXHJcbiAqL1xyXG5cclxuLyoqXHJcbiAqIFRSOiBKU09OIMWfZW1hc8SxbmRhbiBGaWVsZCBuZXNuZWxlcmkgb2x1xZ90dXJhbiBBbmd1bGFyIHNlcnZpc2kuXHJcbiAqXHJcbiAqIEJ1IHNlcnZpcywgYmFja2VuZCdkZW4gdmV5YSBKU09OIGRvc3lhbGFyxLFuZGFuIGdlbGVuIGZvcm0gdGFuxLFtbGFyxLFuxLFcclxuICogcGFyc2UgZWRlcmVrIGlsZ2lsaSBGaWVsZCBzxLFuxLFmbGFyxLFuxLFuIGluc3RhbmNlJ2xhcsSxbsSxIG9sdcWfdHVydXIuXHJcbiAqXHJcbiAqIFRlbWVsIGt1bGxhbsSxbSBzZW5hcnlvbGFyxLE6XHJcbiAqIC0gQmFja2VuZC1kcml2ZW4gZGluYW1payBmb3JtbGFyXHJcbiAqIC0gSlNPTiBjb25maWd1cmF0aW9uIGlsZSBmb3JtIG9sdcWfdHVybWFcclxuICogLSBSdW50aW1lJ2RhIGZvcm0gxZ9lbWFzxLEgecO8a2xlbWVcclxuICpcclxuICogRU46IEFuZ3VsYXIgc2VydmljZSB0aGF0IGNyZWF0ZXMgRmllbGQgb2JqZWN0cyBmcm9tIEpTT04gc2NoZW1hLlxyXG4gKlxyXG4gKiBUaGlzIHNlcnZpY2UgcGFyc2VzIGZvcm0gZGVmaW5pdGlvbnMgY29taW5nIGZyb20gYmFja2VuZCBvciBKU09OIGZpbGVzXHJcbiAqIGFuZCBjcmVhdGVzIGluc3RhbmNlcyBvZiBjb3JyZXNwb25kaW5nIEZpZWxkIGNsYXNzZXMuXHJcbiAqXHJcbiAqIE1haW4gdXNlIGNhc2VzOlxyXG4gKiAtIEJhY2tlbmQtZHJpdmVuIGR5bmFtaWMgZm9ybXNcclxuICogLSBGb3JtIGNyZWF0aW9uIHdpdGggSlNPTiBjb25maWd1cmF0aW9uXHJcbiAqIC0gUnVudGltZSBmb3JtIHNjaGVtYSBsb2FkaW5nXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogQENvbXBvbmVudCh7Li4ufSlcclxuICogY2xhc3MgTXlDb21wb25lbnQge1xyXG4gKiAgIHByaXZhdGUgZmFjdG9yeSA9IGluamVjdChTY2hlbWFGYWN0b3J5KTtcclxuICpcclxuICogICBuZ09uSW5pdCgpIHtcclxuICogICAgIC8vIEJhY2tlbmQnZGVuIGdlbGVuIEpTT05cclxuICogICAgIGNvbnN0IGpzb25TY2hlbWE6IEZpZWxkSnNvblNjaGVtYVtdID0gW1xyXG4gKiAgICAgICB7IHR5cGU6ICdzdHJpbmcnLCBuYW1lOiAnZW1haWwnLCBsYWJlbDogJ0UtcG9zdGEnLCBjb25maWc6IHsgcmVxdWlyZWQ6IHRydWUsIGVtYWlsOiB0cnVlIH0gfSxcclxuICogICAgICAgeyB0eXBlOiAnZGF0ZScsIG5hbWU6ICdiaXJ0aERhdGUnLCBsYWJlbDogJ0RvxJ91bSBUYXJpaGknIH1cclxuICogICAgIF07XHJcbiAqXHJcbiAqICAgICAvLyBGaWVsZCBpbnN0YW5jZSdsYXLEsSBvbHXFn3R1clxyXG4gKiAgICAgY29uc3QgZmllbGRzID0gdGhpcy5mYWN0b3J5LnBhcnNlKGpzb25TY2hlbWEpO1xyXG4gKiAgICAgLy8gZmllbGRzID0gW1N0cmluZ0ZpZWxkLCBEYXRlRmllbGRdXHJcbiAqICAgfVxyXG4gKiB9XHJcbiAqIGBgYFxyXG4gKi9cclxuQEluamVjdGFibGUoe3Byb3ZpZGVkSW46ICdyb290J30pXHJcbmV4cG9ydCBjbGFzcyBTY2hlbWFGYWN0b3J5IHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IEpTT04gxZ9lbWEgZGl6aXNpbmkgcGFyc2UgZWRlcmVrIEZpZWxkIGluc3RhbmNlJ2xhcsSxIG9sdcWfdHVydXIuXHJcbiAgICAgKlxyXG4gICAgICogSGVyIMWfZW1hIG9iamVzaSBpw6dpbjpcclxuICAgICAqIDEuIFJlZ2lzdHJ5J2RlbiBpbGdpbGkgRmllbGQgc8SxbsSxZsSxbsSxIGJ1bHVyXHJcbiAgICAgKiAyLiBTxLFuxLFmxLFuIGluc3RhbmNlJ8SxbsSxIGNvbmZpZyBpbGUgb2x1xZ90dXJ1clxyXG4gICAgICogMy4gQnVsdW5hbWF6c2EgZmFsbGJhY2sgb2xhcmFrIFN0cmluZ0ZpZWxkIGt1bGxhbsSxclxyXG4gICAgICpcclxuICAgICAqIEVOOiBQYXJzZXMgSlNPTiBzY2hlbWEgYXJyYXkgYW5kIGNyZWF0ZXMgRmllbGQgaW5zdGFuY2VzLlxyXG4gICAgICpcclxuICAgICAqIEZvciBlYWNoIHNjaGVtYSBvYmplY3Q6XHJcbiAgICAgKiAxLiBGaW5kcyB0aGUgY29ycmVzcG9uZGluZyBGaWVsZCBjbGFzcyBmcm9tIHJlZ2lzdHJ5XHJcbiAgICAgKiAyLiBDcmVhdGVzIGNsYXNzIGluc3RhbmNlIHdpdGggY29uZmlnXHJcbiAgICAgKiAzLiBVc2VzIFN0cmluZ0ZpZWxkIGFzIGZhbGxiYWNrIGlmIG5vdCBmb3VuZFxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBzY2hlbWFzIC0gVFI6IFBhcnNlIGVkaWxlY2VrIEpTT04gxZ9lbWEgZGl6aXNpXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgIEVOOiBKU09OIHNjaGVtYSBhcnJheSB0byBwYXJzZVxyXG4gICAgICogQHJldHVybnMgVFI6IE9sdcWfdHVydWxhbiBGaWVsZCBpbnN0YW5jZSdsYXLEsSBkaXppc2lcclxuICAgICAqICAgICAgICAgIEVOOiBBcnJheSBvZiBjcmVhdGVkIEZpZWxkIGluc3RhbmNlc1xyXG4gICAgICpcclxuICAgICAqIEBleGFtcGxlXHJcbiAgICAgKiBgYGB0eXBlc2NyaXB0XHJcbiAgICAgKiBjb25zdCBmaWVsZHMgPSBmYWN0b3J5LnBhcnNlKFtcclxuICAgICAqICAgeyB0eXBlOiAnc3RyaW5nJywgbmFtZTogJ25hbWUnLCBsYWJlbDogJ0FkJyB9LFxyXG4gICAgICogICB7IHR5cGU6ICdudW1iZXInLCBuYW1lOiAnYWdlJywgbGFiZWw6ICdZYcWfJywgY29uZmlnOiB7IG1pbjogMCB9IH1cclxuICAgICAqIF0pO1xyXG4gICAgICogYGBgXHJcbiAgICAgKi9cclxuICAgIHBhcnNlKHNjaGVtYXM6IEZpZWxkSnNvblNjaGVtYVtdKTogSUZpZWxkPGFueT5bXSB7XHJcbiAgICAgICAgcmV0dXJuIHNjaGVtYXMubWFwKChzY2hlbWEpID0+IHRoaXMuY3JlYXRlRmllbGQoc2NoZW1hKSk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogVGVrIGJpciBKU09OIMWfZW1hc8SxbmRhbiBGaWVsZCBpbnN0YW5jZSfEsSBvbHXFn3R1cnVyLlxyXG4gICAgICpcclxuICAgICAqIEVOOiBDcmVhdGVzIGEgRmllbGQgaW5zdGFuY2UgZnJvbSBhIHNpbmdsZSBKU09OIHNjaGVtYS5cclxuICAgICAqXHJcbiAgICAgKiBAcGFyYW0gc2NoZW1hIC0gVFI6IEZpZWxkIMWfZW1hc8SxXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IEZpZWxkIHNjaGVtYVxyXG4gICAgICogQHJldHVybnMgVFI6IE9sdcWfdHVydWxhbiBGaWVsZCBpbnN0YW5jZSfEsVxyXG4gICAgICogICAgICAgICAgRU46IENyZWF0ZWQgRmllbGQgaW5zdGFuY2VcclxuICAgICAqXHJcbiAgICAgKiBAZXhhbXBsZVxyXG4gICAgICogYGBgdHlwZXNjcmlwdFxyXG4gICAgICogY29uc3QgZW1haWxGaWVsZCA9IGZhY3RvcnkuY3JlYXRlRmllbGQoe1xyXG4gICAgICogICB0eXBlOiAnc3RyaW5nJyxcclxuICAgICAqICAgbmFtZTogJ2VtYWlsJyxcclxuICAgICAqICAgbGFiZWw6ICdFLXBvc3RhJyxcclxuICAgICAqICAgY29uZmlnOiB7IHJlcXVpcmVkOiB0cnVlLCBlbWFpbDogdHJ1ZSB9XHJcbiAgICAgKiB9KTtcclxuICAgICAqIGBgYFxyXG4gICAgICovXHJcbiAgICBjcmVhdGVGaWVsZChzY2hlbWE6IEZpZWxkSnNvblNjaGVtYSk6IElGaWVsZDxhbnk+IHtcclxuICAgICAgICBjb25zdCB7dHlwZSwgbmFtZSwgbGFiZWwsIGNvbmZpZywgZGVmYXVsdFZhbHVlfSA9IHNjaGVtYTtcclxuXHJcbiAgICAgICAgLy8gVFI6IFJlZ2lzdHJ5J2RlbiBmaWVsZCBzxLFuxLFmxLFuxLEgYWxcclxuICAgICAgICAvLyBFTjogR2V0IGZpZWxkIGNsYXNzIGZyb20gcmVnaXN0cnlcclxuICAgICAgICBpZiAoIWlzRmllbGRUeXBlUmVnaXN0ZXJlZCh0eXBlKSkge1xyXG4gICAgICAgICAgICBjb25zb2xlLndhcm4oXHJcbiAgICAgICAgICAgICAgICBgWmlnbmFsOiBCaWxpbm1leWVuIGFsYW4gdGlwaSBcIiR7dHlwZX1cIi4gU3RyaW5nRmllbGQga3VsbGFuxLFsxLF5b3IuYCxcclxuICAgICAgICAgICAgICAgIGBaaWduYWw6IFVua25vd24gZmllbGQgdHlwZSBcIiR7dHlwZX1cIi4gVXNpbmcgU3RyaW5nRmllbGQgYXMgZmFsbGJhY2suYFxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgICAgICByZXR1cm4gbmV3IFN0cmluZ0ZpZWxkKG5hbWUsIGxhYmVsID8/IG5hbWUsIGNvbmZpZyBhcyBhbnkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgY29uc3QgRmllbGRDbGFzcyA9IEZJRUxEX1JFR0lTVFJZW3R5cGVdO1xyXG5cclxuICAgICAgICAvLyBUUjogRmllbGQgaW5zdGFuY2UnxLEgb2x1xZ90dXJcclxuICAgICAgICAvLyBFTjogQ3JlYXRlIGZpZWxkIGluc3RhbmNlXHJcbiAgICAgICAgdHJ5IHtcclxuICAgICAgICAgICAgY29uc3QgZmllbGRDb25maWcgPSB7XHJcbiAgICAgICAgICAgICAgICAuLi5jb25maWcsXHJcbiAgICAgICAgICAgICAgICBkZWZhdWx0VmFsdWUsXHJcbiAgICAgICAgICAgIH07XHJcblxyXG4gICAgICAgICAgICByZXR1cm4gbmV3IEZpZWxkQ2xhc3MobmFtZSwgbGFiZWwgPz8gbmFtZSwgZmllbGRDb25maWcpO1xyXG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XHJcbiAgICAgICAgICAgIGNvbnNvbGUuZXJyb3IoXHJcbiAgICAgICAgICAgICAgICBgWmlnbmFsOiBcIiR7bmFtZX1cIiBhbGFuxLEgb2x1xZ90dXJ1bHVya2VuIGhhdGEuYCxcclxuICAgICAgICAgICAgICAgIGBaaWduYWw6IEVycm9yIGNyZWF0aW5nIGZpZWxkIFwiJHtuYW1lfVwiLmAsXHJcbiAgICAgICAgICAgICAgICBlcnJvclxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgICAgICAvLyBUUjogSGF0YSBkdXJ1bXVuZGEgZmFsbGJhY2tcclxuICAgICAgICAgICAgLy8gRU46IEZhbGxiYWNrIG9uIGVycm9yXHJcbiAgICAgICAgICAgIHJldHVybiBuZXcgU3RyaW5nRmllbGQobmFtZSwgbGFiZWwgPz8gbmFtZSwge30pO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBCaXJkZW4gZmF6bGEgxZ9lbWF5xLEgZ3J1cGxhciBoYWxpbmRlIHBhcnNlIGVkZXIuXHJcbiAgICAgKiBGb3JtIHNlY3Rpb24nbGFyxLEgdmV5YSB0YWInbGFyxLEgacOnaW4ga3VsbGFuxLHFn2zEsWTEsXIuXHJcbiAgICAgKlxyXG4gICAgICogRU46IFBhcnNlcyBtdWx0aXBsZSBzY2hlbWFzIGluIGdyb3Vwcy5cclxuICAgICAqIFVzZWZ1bCBmb3IgZm9ybSBzZWN0aW9ucyBvciB0YWJzLlxyXG4gICAgICpcclxuICAgICAqIEBwYXJhbSBncm91cHMgLSBUUjogR3J1cCBhZMSxIC0+IMWfZW1hbGFyIG1hcCdpXHJcbiAgICAgKiAgICAgICAgICAgICAgICAgRU46IEdyb3VwIG5hbWUgLT4gc2NoZW1hcyBtYXBcclxuICAgICAqIEByZXR1cm5zIFRSOiBHcnVwIGFkxLEgLT4gZmllbGQnbGFyIG1hcCdpXHJcbiAgICAgKiAgICAgICAgICBFTjogR3JvdXAgbmFtZSAtPiBmaWVsZHMgbWFwXHJcbiAgICAgKlxyXG4gICAgICogQGV4YW1wbGVcclxuICAgICAqIGBgYHR5cGVzY3JpcHRcclxuICAgICAqIGNvbnN0IGdyb3VwZWRGaWVsZHMgPSBmYWN0b3J5LnBhcnNlR3JvdXBzKHtcclxuICAgICAqICAgcGVyc29uYWw6IFtcclxuICAgICAqICAgICB7IHR5cGU6ICdzdHJpbmcnLCBuYW1lOiAnbmFtZScsIGxhYmVsOiAnQWQnIH0sXHJcbiAgICAgKiAgICAgeyB0eXBlOiAnZGF0ZScsIG5hbWU6ICdiaXJ0aERhdGUnLCBsYWJlbDogJ0RvxJ91bSBUYXJpaGknIH1cclxuICAgICAqICAgXSxcclxuICAgICAqICAgY29udGFjdDogW1xyXG4gICAgICogICAgIHsgdHlwZTogJ3N0cmluZycsIG5hbWU6ICdlbWFpbCcsIGxhYmVsOiAnRS1wb3N0YScgfSxcclxuICAgICAqICAgICB7IHR5cGU6ICdzdHJpbmcnLCBuYW1lOiAncGhvbmUnLCBsYWJlbDogJ1RlbGVmb24nIH1cclxuICAgICAqICAgXVxyXG4gICAgICogfSk7XHJcbiAgICAgKiBgYGBcclxuICAgICAqL1xyXG4gICAgcGFyc2VHcm91cHMoXHJcbiAgICAgICAgZ3JvdXBzOiBSZWNvcmQ8c3RyaW5nLCBGaWVsZEpzb25TY2hlbWFbXT5cclxuICAgICk6IFJlY29yZDxzdHJpbmcsIElGaWVsZDxhbnk+W10+IHtcclxuICAgICAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIElGaWVsZDxhbnk+W10+ID0ge307XHJcblxyXG4gICAgICAgIGZvciAoY29uc3QgW2dyb3VwTmFtZSwgc2NoZW1hc10gb2YgT2JqZWN0LmVudHJpZXMoZ3JvdXBzKSkge1xyXG4gICAgICAgICAgICByZXN1bHRbZ3JvdXBOYW1lXSA9IHRoaXMucGFyc2Uoc2NoZW1hcyk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gcmVzdWx0O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEZpZWxkIGRpemlzaW5pIEpTT04gxZ9lbWFzxLFuYSBkw7Zuw7zFn3TDvHLDvHIuXHJcbiAgICAgKiBFTjogQ29udmVydHMgZmllbGQgYXJyYXkgdG8gSlNPTiBzY2hlbWEuXHJcbiAgICAgKi9cclxuICAgIHRvU2NoZW1hKGZpZWxkczogSUZpZWxkPGFueT5bXSk6IEZpZWxkSnNvblNjaGVtYVtdIHtcclxuICAgICAgICByZXR1cm4gZmllbGRzLm1hcChmaWVsZCA9PiB0aGlzLmZpZWxkVG9TY2hlbWEoZmllbGQpKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBUZWsgYmlyIEZpZWxkJ8SxIEpTT04gxZ9lbWFzxLFuYSBkw7Zuw7zFn3TDvHLDvHIuXHJcbiAgICAgKiBFTjogQ29udmVydHMgc2luZ2xlIEZpZWxkIHRvIEpTT04gc2NoZW1hLlxyXG4gICAgICovXHJcbiAgICBmaWVsZFRvU2NoZW1hKGZpZWxkOiBJRmllbGQ8YW55Pik6IEZpZWxkSnNvblNjaGVtYSB7XHJcbiAgICAgICAgY29uc3QgY29uZmlnID0geyAuLi5maWVsZC5jb25maWcgfTtcclxuXHJcbiAgICAgICAgaWYgKGNvbmZpZy5wYXR0ZXJuIGluc3RhbmNlb2YgUmVnRXhwKSB7XHJcbiAgICAgICAgICAgIGNvbmZpZy5wYXR0ZXJuID0gY29uZmlnLnBhdHRlcm4uc291cmNlO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgdHlwZTogZmllbGQudHlwZSxcclxuICAgICAgICAgICAgbmFtZTogZmllbGQubmFtZSxcclxuICAgICAgICAgICAgbGFiZWw6IGZpZWxkLmxhYmVsLFxyXG4gICAgICAgICAgICBjb25maWcsXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxufVxyXG4iXX0=