import { IField, FieldJsonSchema } from './interfaces';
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
export declare class SchemaFactory {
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
    parse(schemas: FieldJsonSchema[]): IField<any>[];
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
    createField(schema: FieldJsonSchema): IField<any>;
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
    parseGroups(groups: Record<string, FieldJsonSchema[]>): Record<string, IField<any>[]>;
    /**
     * TR: Field dizisini JSON şemasına dönüştürür.
     * EN: Converts field array to JSON schema.
     */
    toSchema(fields: IField<any>[]): FieldJsonSchema[];
    /**
     * TR: Tek bir Field'ı JSON şemasına dönüştürür.
     * EN: Converts single Field to JSON schema.
     */
    fieldToSchema(field: IField<any>): FieldJsonSchema;
    static ɵfac: i0.ɵɵFactoryDeclaration<SchemaFactory, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<SchemaFactory>;
}
