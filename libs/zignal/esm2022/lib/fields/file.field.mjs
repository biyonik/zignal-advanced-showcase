import { z } from 'zod';
import { BaseField } from './base.field';
import { t } from '../core';
/**
 * TR: Yaygın MIME tipleri.
 * EN: Common MIME types.
 */
export const COMMON_MIME_TYPES = {
    // Images
    images: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
    // Documents
    documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    // Spreadsheets
    spreadsheets: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'text/csv'],
    // Archives
    archives: ['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed'],
    // Video
    video: ['video/mp4', 'video/webm', 'video/ogg'],
    // Audio
    audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
};
/**
 * TR: Dosya yükleme için Zignal alan implementasyonu.
 *
 * Desteklenen validasyon kuralları:
 * - `required`: Zorunlu alan kontrolü
 * - `accept`: İzin verilen MIME tipleri
 * - `maxSize`: Maksimum dosya boyutu
 * - `minSize`: Minimum dosya boyutu
 * - `multiple`: Çoklu dosya seçimi
 * - `maxFiles`: Maksimum dosya sayısı
 * - `extensions`: İzin verilen uzantılar
 *
 * EN: Zignal field implementation for file upload.
 *
 * Supported validation rules:
 * - `required`: Required field check
 * - `accept`: Allowed MIME types
 * - `maxSize`: Maximum file size
 * - `minSize`: Minimum file size
 * - `multiple`: Multiple file selection
 * - `maxFiles`: Maximum file count
 * - `extensions`: Allowed extensions
 *
 * @example
 * ```typescript
 * // Tek resim yükleme
 * const avatar = new FileField('avatar', 'Profil Fotoğrafı', {
 *   required: true,
 *   accept: COMMON_MIME_TYPES.images,
 *   maxSize: 5 * 1024 * 1024, // 5MB
 * });
 *
 * // Çoklu dosya yükleme
 * const attachments = new FileField('attachments', 'Ekler', {
 *   multiple: true,
 *   maxFiles: 5,
 *   maxSize: 10 * 1024 * 1024, // 10MB
 * });
 *
 * // PDF dosyası
 * const document = new FileField('document', 'Döküman', {
 *   accept: ['application/pdf'],
 *   extensions: ['.pdf'],
 * });
 * ```
 */
export class FileField extends BaseField {
    config;
    type = 'file';
    constructor(name, label, config = {}) {
        super(name, label, config);
        this.config = config;
    }
    /**
     * TR: Dosya validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for file validation.
     */
    schema() {
        const fileInfoSchema = z.object({
            name: z.string(),
            size: z.number(),
            type: z.string(),
            lastModified: z.number().optional(),
            url: z.string().optional(),
            preview: z.string().optional(),
        });
        // TR: Tek dosya için validasyon (tip olarak ZodType kullan)
        // EN: Validation for single file (use ZodType for type)
        let singleFileSchema = fileInfoSchema;
        // TR: MIME tipi kontrolü
        // EN: MIME type check
        if (this.config.accept?.length) {
            const acceptedTypes = this.config.accept;
            singleFileSchema = singleFileSchema.refine((file) => this.isAcceptedType(file.type, acceptedTypes), { message: t('file.acceptedTypes', { types: this.getAcceptDescription() }) });
        }
        // TR: Uzantı kontrolü
        // EN: Extension check
        if (this.config.extensions?.length) {
            const extensions = this.config.extensions;
            singleFileSchema = singleFileSchema.refine((file) => extensions.some(ext => file.name.toLowerCase().endsWith(ext.toLowerCase())), { message: t('file.acceptedExtensions', { extensions: this.config.extensions.join(', ') }) });
        }
        // TR: Boyut kontrolü
        // EN: Size check
        if (this.config.maxSize !== undefined) {
            const maxSize = this.config.maxSize;
            singleFileSchema = singleFileSchema.refine((file) => file.size <= maxSize, { message: t('file.maxSize', { maxSize: this.formatSize(maxSize) }) });
        }
        if (this.config.minSize !== undefined) {
            const minSize = this.config.minSize;
            singleFileSchema = singleFileSchema.refine((file) => file.size >= minSize, { message: t('file.maxSize', { maxSize: this.formatSize(minSize) }) });
        }
        // TR: Çoklu dosya mı?
        // EN: Multiple files?
        if (this.config.multiple) {
            let arraySchema = z.array(singleFileSchema);
            if (this.config.maxFiles !== undefined) {
                arraySchema = z.array(singleFileSchema).max(this.config.maxFiles, t('file.maxFiles', { maxFiles: this.config.maxFiles }));
            }
            return this.applyRequired(arraySchema);
        }
        return this.applyRequired(singleFileSchema);
    }
    /**
     * TR: MIME tipi kontrolü yapar.
     * EN: Checks MIME type.
     */
    isAcceptedType(fileType, acceptedTypes) {
        return acceptedTypes.some(accepted => {
            // TR: Wildcard desteği (image/*)
            // EN: Wildcard support (image/*)
            if (accepted.endsWith('/*')) {
                const prefix = accepted.slice(0, -1);
                return fileType.startsWith(prefix);
            }
            return fileType === accepted;
        });
    }
    /**
     * TR: Kabul edilen tiplerin açıklamasını döndürür.
     * EN: Returns description of accepted types.
     */
    getAcceptDescription() {
        const accept = this.config.accept ?? [];
        const descriptions = [];
        if (accept.some(a => a.startsWith('image/'))) {
            descriptions.push(t('file.acceptDescriptionImage'));
        }
        if (accept.includes('application/pdf')) {
            descriptions.push(t('file.acceptDescriptionPdf'));
        }
        if (accept.some(a => a.includes('word') || a.includes('document'))) {
            descriptions.push(t('file.acceptDescriptionWord'));
        }
        if (accept.some(a => a.includes('excel') || a.includes('spreadsheet') || a === 'text/csv')) {
            descriptions.push(t('file.acceptDescriptionExcel'));
        }
        return descriptions.length > 0
            ? descriptions.join(', ')
            : accept.join(', ');
    }
    /**
     * TR: Boyutu okunabilir formata dönüştürür.
     * EN: Converts size to readable format.
     */
    formatSize(bytes) {
        if (bytes === 0)
            return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    /**
     * TR: Dosya bilgisini gösterir.
     * EN: Displays file info.
     */
    present(value) {
        if (!value)
            return '-';
        if (Array.isArray(value)) {
            if (value.length === 0)
                return '-';
            return `${value.length} ${t('file.dictionaryMeaning')}`;
        }
        return value.name;
    }
    /**
     * TR: Dışa aktarım için dosya bilgisi.
     * EN: File info for export.
     */
    toExport(value) {
        if (!value)
            return null;
        if (Array.isArray(value)) {
            return value.map(f => ({
                name: f.name,
                size: f.size,
                type: f.type,
                url: f.url,
            }));
        }
        return {
            name: value.name,
            size: value.size,
            type: value.type,
            url: value.url,
        };
    }
    /**
     * TR: İçe aktarım için dosya bilgisi.
     * EN: File info for import.
     */
    fromImport(raw) {
        if (raw == null)
            return null;
        if (Array.isArray(raw) && this.config.multiple) {
            const files = raw
                .filter(item => this.isValidFileInfo(item))
                .map(item => item);
            return files.length > 0 ? files : null;
        }
        if (this.isValidFileInfo(raw)) {
            return raw;
        }
        return null;
    }
    /**
     * TR: Geçerli FileInfo nesnesi mi kontrol eder.
     * EN: Checks if valid FileInfo object.
     */
    isValidFileInfo(obj) {
        if (typeof obj !== 'object' || obj === null)
            return false;
        const file = obj;
        return (typeof file.name === 'string' &&
            typeof file.size === 'number' &&
            typeof file.type === 'string');
    }
    /**
     * TR: File nesnesinden FileInfo oluşturur.
     * EN: Creates FileInfo from File object.
     */
    createFileInfo(file, preview) {
        return {
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
            preview,
        };
    }
    /**
     * TR: HTML input için accept attribute değeri.
     * EN: Accept attribute value for HTML input.
     */
    getAcceptAttribute() {
        const parts = [];
        if (this.config.accept?.length) {
            parts.push(...this.config.accept);
        }
        if (this.config.extensions?.length) {
            parts.push(...this.config.extensions);
        }
        return parts.join(',');
    }
    /**
     * TR: Dosyanın resim olup olmadığını kontrol eder.
     * EN: Checks if file is an image.
     */
    isImage(file) {
        return file.type.startsWith('image/');
    }
    /**
     * TR: Dosya için ikon adı döndürür.
     * EN: Returns icon name for file.
     */
    getFileIcon(file) {
        const type = file.type;
        if (type.startsWith('image/'))
            return 'image';
        if (type.startsWith('video/'))
            return 'video';
        if (type.startsWith('audio/'))
            return 'audio';
        if (type === 'application/pdf')
            return 'pdf';
        if (type.includes('word') || type.includes('document'))
            return 'document';
        if (type.includes('excel') || type.includes('spreadsheet'))
            return 'spreadsheet';
        if (type.includes('zip') || type.includes('rar') || type.includes('7z'))
            return 'archive';
        return 'file';
    }
}
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiZmlsZS5maWVsZC5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9saWIvZmllbGRzL2ZpbGUuZmllbGQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFDLENBQUMsRUFBQyxNQUFNLEtBQUssQ0FBQztBQUN0QixPQUFPLEVBQUMsU0FBUyxFQUFDLE1BQU0sY0FBYyxDQUFDO0FBQ3ZDLE9BQU8sRUFBYyxDQUFDLEVBQUMsTUFBTSxTQUFTLENBQUM7QUFxR3ZDOzs7R0FHRztBQUNILE1BQU0sQ0FBQyxNQUFNLGlCQUFpQixHQUFHO0lBQzdCLFNBQVM7SUFDVCxNQUFNLEVBQUUsQ0FBQyxZQUFZLEVBQUUsV0FBVyxFQUFFLFdBQVcsRUFBRSxZQUFZLEVBQUUsZUFBZSxDQUFDO0lBQy9FLFlBQVk7SUFDWixTQUFTLEVBQUUsQ0FBQyxpQkFBaUIsRUFBRSxvQkFBb0IsRUFBRSx5RUFBeUUsQ0FBQztJQUMvSCxlQUFlO0lBQ2YsWUFBWSxFQUFFLENBQUMsMEJBQTBCLEVBQUUsbUVBQW1FLEVBQUUsVUFBVSxDQUFDO0lBQzNILFdBQVc7SUFDWCxRQUFRLEVBQUUsQ0FBQyxpQkFBaUIsRUFBRSw4QkFBOEIsRUFBRSw2QkFBNkIsQ0FBQztJQUM1RixRQUFRO0lBQ1IsS0FBSyxFQUFFLENBQUMsV0FBVyxFQUFFLFlBQVksRUFBRSxXQUFXLENBQUM7SUFDL0MsUUFBUTtJQUNSLEtBQUssRUFBRSxDQUFDLFlBQVksRUFBRSxXQUFXLEVBQUUsV0FBVyxDQUFDO0NBQ2xELENBQUM7QUFFRjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0dBNkNHO0FBQ0gsTUFBTSxPQUFPLFNBQVUsU0FBUSxTQUF1QztJQUtyQztJQUpwQixJQUFJLEdBQUcsTUFBTSxDQUFDO0lBQ3ZCLFlBQ0ksSUFBWSxFQUNaLEtBQWEsRUFDWSxTQUEwQixFQUFFO1FBRXJELEtBQUssQ0FBQyxJQUFJLEVBQUUsS0FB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IGZyb20gJy4vYmFzZS5maWVsZCc7XHJcbmltcG9ydCB7RmllbGRDb25maWcsIHR9IGZyb20gJy4uL2NvcmUnO1xyXG5cclxuLyoqXHJcbiAqIEBmaWxlb3ZlcnZpZXdcclxuICogVFI6IERvc3lhIHnDvGtsZW1lIGnDp2luIGt1bGxhbsSxbGFuIEZpbGVGaWVsZCBzxLFuxLFmxLEuXHJcbiAqIE1JTUUgdGlwaSwgYm95dXQgdmUgw6dva2x1IGRvc3lhIGtvbnRyb2zDvCBzYcSfbGFyLlxyXG4gKlxyXG4gKiBFTjogRmlsZUZpZWxkIGNsYXNzIHVzZWQgZm9yIGZpbGUgdXBsb2FkLlxyXG4gKiBQcm92aWRlcyBNSU1FIHR5cGUsIHNpemUsIGFuZCBtdWx0aXBsZSBmaWxlIGNvbnRyb2wuXHJcbiAqXHJcbiAqIEBhdXRob3IgQWhtZXQgQUxUVU4gPGFobWV0LmFsdHVuNjBAZ21haWwuY29tPlxyXG4gKiBAc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9iaXlvbmlrL3ppZ25hbFxyXG4gKi9cclxuXHJcbi8qKlxyXG4gKiBUUjogRG9zeWEgYmlsZ2lzaSBpbnRlcmZhY2UnaS5cclxuICogRU46IEZpbGUgaW5mbyBpbnRlcmZhY2UuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEZpbGVJbmZvIHtcclxuICAgIG5hbWU6IHN0cmluZztcclxuICAgIHNpemU6IG51bWJlcjtcclxuICAgIHR5cGU6IHN0cmluZztcclxuICAgIGxhc3RNb2RpZmllZD86IG51bWJlcjtcclxuICAgIC8vIFRSOiBTdW51Y3V5YSB5w7xrbGVuZGlrdGVuIHNvbnJha2kgVVJMXHJcbiAgICAvLyBFTjogVVJMIGFmdGVyIHVwbG9hZGVkIHRvIHNlcnZlclxyXG4gICAgdXJsPzogc3RyaW5nO1xyXG4gICAgLy8gVFI6IEJhc2U2NCB2ZXlhIGJsb2IgVVJMIChwcmV2aWV3IGnDp2luKVxyXG4gICAgLy8gRU46IEJhc2U2NCBvciBibG9iIFVSTCAoZm9yIHByZXZpZXcpXHJcbiAgICBwcmV2aWV3Pzogc3RyaW5nO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IEZpbGVGaWVsZCBpw6dpbiBnZW5pxZ9sZXRpbG1pxZ8geWFwxLFsYW5kxLFybWEgc2XDp2VuZWtsZXJpLlxyXG4gKiBFTjogRXh0ZW5kZWQgY29uZmlndXJhdGlvbiBvcHRpb25zIGZvciBGaWxlRmllbGQuXHJcbiAqL1xyXG5leHBvcnQgaW50ZXJmYWNlIEZpbGVGaWVsZENvbmZpZyBleHRlbmRzIEZpZWxkQ29uZmlnIHtcclxuICAgIC8qKlxyXG4gICAgICogVFI6IMSwemluIHZlcmlsZW4gTUlNRSB0aXBsZXJpLlxyXG4gICAgICogRU46IEFsbG93ZWQgTUlNRSB0eXBlcy5cclxuICAgICAqIEBleGFtcGxlIFsnaW1hZ2UvanBlZycsICdpbWFnZS9wbmcnLCAnYXBwbGljYXRpb24vcGRmJ11cclxuICAgICAqL1xyXG4gICAgYWNjZXB0Pzogc3RyaW5nW107XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogTWFrc2ltdW0gZG9zeWEgYm95dXR1IChieXRlIGNpbnNpbmRlbikuXHJcbiAgICAgKiBFTjogTWF4aW11bSBmaWxlIHNpemUgKGluIGJ5dGVzKS5cclxuICAgICAqIEBleGFtcGxlIDUgKiAxMDI0ICogMTAyNCAvLyA1TUJcclxuICAgICAqL1xyXG4gICAgbWF4U2l6ZT86IG51bWJlcjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNaW5pbXVtIGRvc3lhIGJveXV0dSAoYnl0ZSBjaW5zaW5kZW4pLlxyXG4gICAgICogRU46IE1pbmltdW0gZmlsZSBzaXplIChpbiBieXRlcykuXHJcbiAgICAgKi9cclxuICAgIG1pblNpemU/OiBudW1iZXI7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogw4dva2x1IGRvc3lhIHNlw6dpbWluZSBpemluIHZlci5cclxuICAgICAqIEVOOiBBbGxvdyBtdWx0aXBsZSBmaWxlIHNlbGVjdGlvbi5cclxuICAgICAqIEBkZWZhdWx0IGZhbHNlXHJcbiAgICAgKi9cclxuICAgIG11bHRpcGxlPzogYm9vbGVhbjtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBNYWtzaW11bSBkb3N5YSBzYXnEsXPEsSAobXVsdGlwbGU9dHJ1ZSBpc2UpLlxyXG4gICAgICogRU46IE1heGltdW0gZmlsZSBjb3VudCAoaWYgbXVsdGlwbGU9dHJ1ZSkuXHJcbiAgICAgKi9cclxuICAgIG1heEZpbGVzPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IMSwemluIHZlcmlsZW4gZG9zeWEgdXphbnTEsWxhcsSxIChNSU1FIHllcmluZSBrdWxsYW7EsWxhYmlsaXIpLlxyXG4gICAgICogRU46IEFsbG93ZWQgZmlsZSBleHRlbnNpb25zIChjYW4gYmUgdXNlZCBpbnN0ZWFkIG9mIE1JTUUpLlxyXG4gICAgICogQGV4YW1wbGUgWycuanBnJywgJy5wbmcnLCAnLnBkZiddXHJcbiAgICAgKi9cclxuICAgIGV4dGVuc2lvbnM/OiBzdHJpbmdbXTtcclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBSZXNpbSBpw6dpbiBtYWtzaW11bSBnZW5pxZ9saWsgKHB4KS5cclxuICAgICAqIEVOOiBNYXhpbXVtIHdpZHRoIGZvciBpbWFnZXMgKHB4KS5cclxuICAgICAqL1xyXG4gICAgbWF4V2lkdGg/OiBudW1iZXI7XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogUmVzaW0gacOnaW4gbWFrc2ltdW0gecO8a3Nla2xpayAocHgpLlxyXG4gICAgICogRU46IE1heGltdW0gaGVpZ2h0IGZvciBpbWFnZXMgKHB4KS5cclxuICAgICAqL1xyXG4gICAgbWF4SGVpZ2h0PzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFJlc2ltIGnDp2luIG1pbmltdW0gZ2VuacWfbGlrIChweCkuXHJcbiAgICAgKiBFTjogTWluaW11bSB3aWR0aCBmb3IgaW1hZ2VzIChweCkuXHJcbiAgICAgKi9cclxuICAgIG1pbldpZHRoPzogbnVtYmVyO1xyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IFJlc2ltIGnDp2luIG1pbmltdW0gecO8a3Nla2xpayAocHgpLlxyXG4gICAgICogRU46IE1pbmltdW0gaGVpZ2h0IGZvciBpbWFnZXMgKHB4KS5cclxuICAgICAqL1xyXG4gICAgbWluSGVpZ2h0PzogbnVtYmVyO1xyXG59XHJcblxyXG4vKipcclxuICogVFI6IFlheWfEsW4gTUlNRSB0aXBsZXJpLlxyXG4gKiBFTjogQ29tbW9uIE1JTUUgdHlwZXMuXHJcbiAqL1xyXG5leHBvcnQgY29uc3QgQ09NTU9OX01JTUVfVFlQRVMgPSB7XHJcbiAgICAvLyBJbWFnZXNcclxuICAgIGltYWdlczogWydpbWFnZS9qcGVnJywgJ2ltYWdlL3BuZycsICdpbWFnZS9naWYnLCAnaW1hZ2Uvd2VicCcsICdpbWFnZS9zdmcreG1sJ10sXHJcbiAgICAvLyBEb2N1bWVudHNcclxuICAgIGRvY3VtZW50czogWydhcHBsaWNhdGlvbi9wZGYnLCAnYXBwbGljYXRpb24vbXN3b3JkJywgJ2FwcGxpY2F0aW9uL3ZuZC5vcGVueG1sZm9ybWF0cy1vZmZpY2Vkb2N1bWVudC53b3JkcHJvY2Vzc2luZ21sLmRvY3VtZW50J10sXHJcbiAgICAvLyBTcHJlYWRzaGVldHNcclxuICAgIHNwcmVhZHNoZWV0czogWydhcHBsaWNhdGlvbi92bmQubXMtZXhjZWwnLCAnYXBwbGljYXRpb24vdm5kLm9wZW54bWxmb3JtYXRzLW9mZmljZWRvY3VtZW50LnNwcmVhZHNoZWV0bWwuc2hlZXQnLCAndGV4dC9jc3YnXSxcclxuICAgIC8vIEFyY2hpdmVzXHJcbiAgICBhcmNoaXZlczogWydhcHBsaWNhdGlvbi96aXAnLCAnYXBwbGljYXRpb24veC1yYXItY29tcHJlc3NlZCcsICdhcHBsaWNhdGlvbi94LTd6LWNvbXByZXNzZWQnXSxcclxuICAgIC8vIFZpZGVvXHJcbiAgICB2aWRlbzogWyd2aWRlby9tcDQnLCAndmlkZW8vd2VibScsICd2aWRlby9vZ2cnXSxcclxuICAgIC8vIEF1ZGlvXHJcbiAgICBhdWRpbzogWydhdWRpby9tcGVnJywgJ2F1ZGlvL3dhdicsICdhdWRpby9vZ2cnXSxcclxufTtcclxuXHJcbi8qKlxyXG4gKiBUUjogRG9zeWEgecO8a2xlbWUgacOnaW4gWmlnbmFsIGFsYW4gaW1wbGVtZW50YXN5b251LlxyXG4gKlxyXG4gKiBEZXN0ZWtsZW5lbiB2YWxpZGFzeW9uIGt1cmFsbGFyxLE6XHJcbiAqIC0gYHJlcXVpcmVkYDogWm9ydW5sdSBhbGFuIGtvbnRyb2zDvFxyXG4gKiAtIGBhY2NlcHRgOiDEsHppbiB2ZXJpbGVuIE1JTUUgdGlwbGVyaVxyXG4gKiAtIGBtYXhTaXplYDogTWFrc2ltdW0gZG9zeWEgYm95dXR1XHJcbiAqIC0gYG1pblNpemVgOiBNaW5pbXVtIGRvc3lhIGJveXV0dVxyXG4gKiAtIGBtdWx0aXBsZWA6IMOHb2tsdSBkb3N5YSBzZcOnaW1pXHJcbiAqIC0gYG1heEZpbGVzYDogTWFrc2ltdW0gZG9zeWEgc2F5xLFzxLFcclxuICogLSBgZXh0ZW5zaW9uc2A6IMSwemluIHZlcmlsZW4gdXphbnTEsWxhclxyXG4gKlxyXG4gKiBFTjogWmlnbmFsIGZpZWxkIGltcGxlbWVudGF0aW9uIGZvciBmaWxlIHVwbG9hZC5cclxuICpcclxuICogU3VwcG9ydGVkIHZhbGlkYXRpb24gcnVsZXM6XHJcbiAqIC0gYHJlcXVpcmVkYDogUmVxdWlyZWQgZmllbGQgY2hlY2tcclxuICogLSBgYWNjZXB0YDogQWxsb3dlZCBNSU1FIHR5cGVzXHJcbiAqIC0gYG1heFNpemVgOiBNYXhpbXVtIGZpbGUgc2l6ZVxyXG4gKiAtIGBtaW5TaXplYDogTWluaW11bSBmaWxlIHNpemVcclxuICogLSBgbXVsdGlwbGVgOiBNdWx0aXBsZSBmaWxlIHNlbGVjdGlvblxyXG4gKiAtIGBtYXhGaWxlc2A6IE1heGltdW0gZmlsZSBjb3VudFxyXG4gKiAtIGBleHRlbnNpb25zYDogQWxsb3dlZCBleHRlbnNpb25zXHJcbiAqXHJcbiAqIEBleGFtcGxlXHJcbiAqIGBgYHR5cGVzY3JpcHRcclxuICogLy8gVGVrIHJlc2ltIHnDvGtsZW1lXHJcbiAqIGNvbnN0IGF2YXRhciA9IG5ldyBGaWxlRmllbGQoJ2F2YXRhcicsICdQcm9maWwgRm90b8SfcmFmxLEnLCB7XHJcbiAqICAgcmVxdWlyZWQ6IHRydWUsXHJcbiAqICAgYWNjZXB0OiBDT01NT05fTUlNRV9UWVBFUy5pbWFnZXMsXHJcbiAqICAgbWF4U2l6ZTogNSAqIDEwMjQgKiAxMDI0LCAvLyA1TUJcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIMOHb2tsdSBkb3N5YSB5w7xrbGVtZVxyXG4gKiBjb25zdCBhdHRhY2htZW50cyA9IG5ldyBGaWxlRmllbGQoJ2F0dGFjaG1lbnRzJywgJ0VrbGVyJywge1xyXG4gKiAgIG11bHRpcGxlOiB0cnVlLFxyXG4gKiAgIG1heEZpbGVzOiA1LFxyXG4gKiAgIG1heFNpemU6IDEwICogMTAyNCAqIDEwMjQsIC8vIDEwTUJcclxuICogfSk7XHJcbiAqXHJcbiAqIC8vIFBERiBkb3N5YXPEsVxyXG4gKiBjb25zdCBkb2N1bWVudCA9IG5ldyBGaWxlRmllbGQoJ2RvY3VtZW50JywgJ0TDtmvDvG1hbicsIHtcclxuICogICBhY2NlcHQ6IFsnYXBwbGljYXRpb24vcGRmJ10sXHJcbiAqICAgZXh0ZW5zaW9uczogWycucGRmJ10sXHJcbiAqIH0pO1xyXG4gKiBgYGBcclxuICovXHJcbmV4cG9ydCBjbGFzcyBGaWxlRmllbGQgZXh0ZW5kcyBCYXNlRmllbGQ8RmlsZUluZm8gfCBGaWxlSW5mb1tdIHwgbnVsbD4ge1xyXG4gICAgcmVhZG9ubHkgdHlwZSA9ICdmaWxlJztcclxuICAgIGNvbnN0cnVjdG9yKFxyXG4gICAgICAgIG5hbWU6IHN0cmluZyxcclxuICAgICAgICBsYWJlbDogc3RyaW5nLFxyXG4gICAgICAgIHB1YmxpYyBvdmVycmlkZSByZWFkb25seSBjb25maWc6IEZpbGVGaWVsZENvbmZpZyA9IHt9XHJcbiAgICApIHtcclxuICAgICAgICBzdXBlcihuYW1lLCBsYWJlbCwgY29uZmlnKTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEb3N5YSB2YWxpZGFzeW9udSBpw6dpbiBab2QgxZ9lbWFzxLFuxLEgb2x1xZ90dXJ1ci5cclxuICAgICAqIEVOOiBDcmVhdGVzIFpvZCBzY2hlbWEgZm9yIGZpbGUgdmFsaWRhdGlvbi5cclxuICAgICAqL1xyXG4gICAgc2NoZW1hKCk6IHouWm9kVHlwZTxGaWxlSW5mbyB8IEZpbGVJbmZvW10gfCBudWxsPiB7XHJcbiAgICAgICAgY29uc3QgZmlsZUluZm9TY2hlbWEgPSB6Lm9iamVjdCh7XHJcbiAgICAgICAgICAgIG5hbWU6IHouc3RyaW5nKCksXHJcbiAgICAgICAgICAgIHNpemU6IHoubnVtYmVyKCksXHJcbiAgICAgICAgICAgIHR5cGU6IHouc3RyaW5nKCksXHJcbiAgICAgICAgICAgIGxhc3RNb2RpZmllZDogei5udW1iZXIoKS5vcHRpb25hbCgpLFxyXG4gICAgICAgICAgICB1cmw6IHouc3RyaW5nKCkub3B0aW9uYWwoKSxcclxuICAgICAgICAgICAgcHJldmlldzogei5zdHJpbmcoKS5vcHRpb25hbCgpLFxyXG4gICAgICAgIH0pIGFzIHouWm9kVHlwZTxGaWxlSW5mbz47XHJcblxyXG4gICAgICAgIC8vIFRSOiBUZWsgZG9zeWEgacOnaW4gdmFsaWRhc3lvbiAodGlwIG9sYXJhayBab2RUeXBlIGt1bGxhbilcclxuICAgICAgICAvLyBFTjogVmFsaWRhdGlvbiBmb3Igc2luZ2xlIGZpbGUgKHVzZSBab2RUeXBlIGZvciB0eXBlKVxyXG4gICAgICAgIGxldCBzaW5nbGVGaWxlU2NoZW1hOiB6LlpvZFR5cGU8RmlsZUluZm8+ID0gZmlsZUluZm9TY2hlbWE7XHJcblxyXG4gICAgICAgIC8vIFRSOiBNSU1FIHRpcGkga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IE1JTUUgdHlwZSBjaGVja1xyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5hY2NlcHQ/Lmxlbmd0aCkge1xyXG4gICAgICAgICAgICBjb25zdCBhY2NlcHRlZFR5cGVzID0gdGhpcy5jb25maWcuYWNjZXB0O1xyXG4gICAgICAgICAgICBzaW5nbGVGaWxlU2NoZW1hID0gc2luZ2xlRmlsZVNjaGVtYS5yZWZpbmUoXHJcbiAgICAgICAgICAgICAgICAoZmlsZSkgPT4gdGhpcy5pc0FjY2VwdGVkVHlwZShmaWxlLnR5cGUsIGFjY2VwdGVkVHlwZXMpLFxyXG4gICAgICAgICAgICAgICAge21lc3NhZ2U6IHQoJ2ZpbGUuYWNjZXB0ZWRUeXBlcycsIHt0eXBlczogdGhpcy5nZXRBY2NlcHREZXNjcmlwdGlvbigpfSl9XHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogVXphbnTEsSBrb250cm9sw7xcclxuICAgICAgICAvLyBFTjogRXh0ZW5zaW9uIGNoZWNrXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLmV4dGVuc2lvbnM/Lmxlbmd0aCkge1xyXG4gICAgICAgICAgICBjb25zdCBleHRlbnNpb25zID0gdGhpcy5jb25maWcuZXh0ZW5zaW9ucztcclxuICAgICAgICAgICAgc2luZ2xlRmlsZVNjaGVtYSA9IHNpbmdsZUZpbGVTY2hlbWEucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKGZpbGUpID0+IGV4dGVuc2lvbnMuc29tZShleHQgPT5cclxuICAgICAgICAgICAgICAgICAgICBmaWxlLm5hbWUudG9Mb3dlckNhc2UoKS5lbmRzV2l0aChleHQudG9Mb3dlckNhc2UoKSlcclxuICAgICAgICAgICAgICAgICksXHJcbiAgICAgICAgICAgICAgICB7bWVzc2FnZTogdCgnZmlsZS5hY2NlcHRlZEV4dGVuc2lvbnMnLCB7ZXh0ZW5zaW9uczogdGhpcy5jb25maWcuZXh0ZW5zaW9ucy5qb2luKCcsICcpfSl9XHJcbiAgICAgICAgICAgICk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICAvLyBUUjogQm95dXQga29udHJvbMO8XHJcbiAgICAgICAgLy8gRU46IFNpemUgY2hlY2tcclxuICAgICAgICBpZiAodGhpcy5jb25maWcubWF4U2l6ZSAhPT0gdW5kZWZpbmVkKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IG1heFNpemUgPSB0aGlzLmNvbmZpZy5tYXhTaXplO1xyXG4gICAgICAgICAgICBzaW5nbGVGaWxlU2NoZW1hID0gc2luZ2xlRmlsZVNjaGVtYS5yZWZpbmUoXHJcbiAgICAgICAgICAgICAgICAoZmlsZSkgPT4gZmlsZS5zaXplIDw9IG1heFNpemUsXHJcbiAgICAgICAgICAgICAgICB7bWVzc2FnZTogdCgnZmlsZS5tYXhTaXplJywge21heFNpemU6IHRoaXMuZm9ybWF0U2l6ZShtYXhTaXplKX0pfVxyXG4gICAgICAgICAgICApO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1pblNpemUgIT09IHVuZGVmaW5lZCkge1xyXG4gICAgICAgICAgICBjb25zdCBtaW5TaXplID0gdGhpcy5jb25maWcubWluU2l6ZTtcclxuICAgICAgICAgICAgc2luZ2xlRmlsZVNjaGVtYSA9IHNpbmdsZUZpbGVTY2hlbWEucmVmaW5lKFxyXG4gICAgICAgICAgICAgICAgKGZpbGUpID0+IGZpbGUuc2l6ZSA+PSBtaW5TaXplLFxyXG4gICAgICAgICAgICAgICAge21lc3NhZ2U6IHQoJ2ZpbGUubWF4U2l6ZScsIHttYXhTaXplOiB0aGlzLmZvcm1hdFNpemUobWluU2l6ZSl9KX1cclxuICAgICAgICAgICAgKTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC8vIFRSOiDDh29rbHUgZG9zeWEgbcSxP1xyXG4gICAgICAgIC8vIEVOOiBNdWx0aXBsZSBmaWxlcz9cclxuICAgICAgICBpZiAodGhpcy5jb25maWcubXVsdGlwbGUpIHtcclxuICAgICAgICAgICAgbGV0IGFycmF5U2NoZW1hOiB6LlpvZFR5cGU8RmlsZUluZm9bXT4gPSB6LmFycmF5KHNpbmdsZUZpbGVTY2hlbWEpO1xyXG5cclxuICAgICAgICAgICAgaWYgKHRoaXMuY29uZmlnLm1heEZpbGVzICE9PSB1bmRlZmluZWQpIHtcclxuICAgICAgICAgICAgICAgIGFycmF5U2NoZW1hID0gei5hcnJheShzaW5nbGVGaWxlU2NoZW1hKS5tYXgoXHJcbiAgICAgICAgICAgICAgICAgICAgdGhpcy5jb25maWcubWF4RmlsZXMsXHJcbiAgICAgICAgICAgICAgICAgICAgdCgnZmlsZS5tYXhGaWxlcycsIHttYXhGaWxlczogdGhpcy5jb25maWcubWF4RmlsZXN9KSxcclxuICAgICAgICAgICAgICAgICk7XHJcbiAgICAgICAgICAgIH1cclxuXHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoYXJyYXlTY2hlbWEpIGFzIHouWm9kVHlwZTxGaWxlSW5mbyB8IEZpbGVJbmZvW10gfCBudWxsPjtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIHJldHVybiB0aGlzLmFwcGx5UmVxdWlyZWQoc2luZ2xlRmlsZVNjaGVtYSkgYXMgei5ab2RUeXBlPEZpbGVJbmZvIHwgRmlsZUluZm9bXSB8IG51bGw+O1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IE1JTUUgdGlwaSBrb250cm9sw7wgeWFwYXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIE1JTUUgdHlwZS5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBpc0FjY2VwdGVkVHlwZShmaWxlVHlwZTogc3RyaW5nLCBhY2NlcHRlZFR5cGVzOiBzdHJpbmdbXSk6IGJvb2xlYW4ge1xyXG4gICAgICAgIHJldHVybiBhY2NlcHRlZFR5cGVzLnNvbWUoYWNjZXB0ZWQgPT4ge1xyXG4gICAgICAgICAgICAvLyBUUjogV2lsZGNhcmQgZGVzdGXEn2kgKGltYWdlLyopXHJcbiAgICAgICAgICAgIC8vIEVOOiBXaWxkY2FyZCBzdXBwb3J0IChpbWFnZS8qKVxyXG4gICAgICAgICAgICBpZiAoYWNjZXB0ZWQuZW5kc1dpdGgoJy8qJykpIHtcclxuICAgICAgICAgICAgICAgIGNvbnN0IHByZWZpeCA9IGFjY2VwdGVkLnNsaWNlKDAsIC0xKTtcclxuICAgICAgICAgICAgICAgIHJldHVybiBmaWxlVHlwZS5zdGFydHNXaXRoKHByZWZpeCk7XHJcbiAgICAgICAgICAgIH1cclxuICAgICAgICAgICAgcmV0dXJuIGZpbGVUeXBlID09PSBhY2NlcHRlZDtcclxuICAgICAgICB9KTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBLYWJ1bCBlZGlsZW4gdGlwbGVyaW4gYcOnxLFrbGFtYXPEsW7EsSBkw7ZuZMO8csO8ci5cclxuICAgICAqIEVOOiBSZXR1cm5zIGRlc2NyaXB0aW9uIG9mIGFjY2VwdGVkIHR5cGVzLlxyXG4gICAgICovXHJcbiAgICBwcml2YXRlIGdldEFjY2VwdERlc2NyaXB0aW9uKCk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgYWNjZXB0ID0gdGhpcy5jb25maWcuYWNjZXB0ID8/IFtdO1xyXG4gICAgICAgIGNvbnN0IGRlc2NyaXB0aW9uczogc3RyaW5nW10gPSBbXTtcclxuXHJcbiAgICAgICAgaWYgKGFjY2VwdC5zb21lKGEgPT4gYS5zdGFydHNXaXRoKCdpbWFnZS8nKSkpIHtcclxuICAgICAgICAgICAgZGVzY3JpcHRpb25zLnB1c2godCgnZmlsZS5hY2NlcHREZXNjcmlwdGlvbkltYWdlJykpO1xyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoYWNjZXB0LmluY2x1ZGVzKCdhcHBsaWNhdGlvbi9wZGYnKSkge1xyXG4gICAgICAgICAgICBkZXNjcmlwdGlvbnMucHVzaCh0KCdmaWxlLmFjY2VwdERlc2NyaXB0aW9uUGRmJykpO1xyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoYWNjZXB0LnNvbWUoYSA9PiBhLmluY2x1ZGVzKCd3b3JkJykgfHwgYS5pbmNsdWRlcygnZG9jdW1lbnQnKSkpIHtcclxuICAgICAgICAgICAgZGVzY3JpcHRpb25zLnB1c2godCgnZmlsZS5hY2NlcHREZXNjcmlwdGlvbldvcmQnKSk7XHJcbiAgICAgICAgfVxyXG4gICAgICAgIGlmIChhY2NlcHQuc29tZShhID0+IGEuaW5jbHVkZXMoJ2V4Y2VsJykgfHwgYS5pbmNsdWRlcygnc3ByZWFkc2hlZXQnKSB8fCBhID09PSAndGV4dC9jc3YnKSkge1xyXG4gICAgICAgICAgICBkZXNjcmlwdGlvbnMucHVzaCh0KCdmaWxlLmFjY2VwdERlc2NyaXB0aW9uRXhjZWwnKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gZGVzY3JpcHRpb25zLmxlbmd0aCA+IDBcclxuICAgICAgICAgICAgPyBkZXNjcmlwdGlvbnMuam9pbignLCAnKVxyXG4gICAgICAgICAgICA6IGFjY2VwdC5qb2luKCcsICcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IEJveXV0dSBva3VuYWJpbGlyIGZvcm1hdGEgZMO2bsO8xZ90w7xyw7xyLlxyXG4gICAgICogRU46IENvbnZlcnRzIHNpemUgdG8gcmVhZGFibGUgZm9ybWF0LlxyXG4gICAgICovXHJcbiAgICBmb3JtYXRTaXplKGJ5dGVzOiBudW1iZXIpOiBzdHJpbmcge1xyXG4gICAgICAgIGlmIChieXRlcyA9PT0gMCkgcmV0dXJuICcwIEJ5dGVzJztcclxuXHJcbiAgICAgICAgY29uc3QgayA9IDEwMjQ7XHJcbiAgICAgICAgY29uc3Qgc2l6ZXMgPSBbJ0J5dGVzJywgJ0tCJywgJ01CJywgJ0dCJ107XHJcbiAgICAgICAgY29uc3QgaSA9IE1hdGguZmxvb3IoTWF0aC5sb2coYnl0ZXMpIC8gTWF0aC5sb2coaykpO1xyXG5cclxuICAgICAgICByZXR1cm4gcGFyc2VGbG9hdCgoYnl0ZXMgLyBNYXRoLnBvdyhrLCBpKSkudG9GaXhlZCgyKSkgKyAnICcgKyBzaXplc1tpXTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBEb3N5YSBiaWxnaXNpbmkgZ8O2c3RlcmlyLlxyXG4gICAgICogRU46IERpc3BsYXlzIGZpbGUgaW5mby5cclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgcHJlc2VudCh2YWx1ZTogRmlsZUluZm8gfCBGaWxlSW5mb1tdIHwgbnVsbCk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKCF2YWx1ZSkgcmV0dXJuICctJztcclxuXHJcbiAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XHJcbiAgICAgICAgICAgIGlmICh2YWx1ZS5sZW5ndGggPT09IDApIHJldHVybiAnLSc7XHJcbiAgICAgICAgICAgIHJldHVybiBgJHt2YWx1ZS5sZW5ndGh9ICR7dCgnZmlsZS5kaWN0aW9uYXJ5TWVhbmluZycpfWA7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gdmFsdWUubmFtZTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiBExLHFn2EgYWt0YXLEsW0gacOnaW4gZG9zeWEgYmlsZ2lzaS5cclxuICAgICAqIEVOOiBGaWxlIGluZm8gZm9yIGV4cG9ydC5cclxuICAgICAqL1xyXG4gICAgb3ZlcnJpZGUgdG9FeHBvcnQodmFsdWU6IEZpbGVJbmZvIHwgRmlsZUluZm9bXSB8IG51bGwpOiB1bmtub3duIHtcclxuICAgICAgICBpZiAoIXZhbHVlKSByZXR1cm4gbnVsbDtcclxuXHJcbiAgICAgICAgaWYgKEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB2YWx1ZS5tYXAoZiA9PiAoe1xyXG4gICAgICAgICAgICAgICAgbmFtZTogZi5uYW1lLFxyXG4gICAgICAgICAgICAgICAgc2l6ZTogZi5zaXplLFxyXG4gICAgICAgICAgICAgICAgdHlwZTogZi50eXBlLFxyXG4gICAgICAgICAgICAgICAgdXJsOiBmLnVybCxcclxuICAgICAgICAgICAgfSkpO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIHtcclxuICAgICAgICAgICAgbmFtZTogdmFsdWUubmFtZSxcclxuICAgICAgICAgICAgc2l6ZTogdmFsdWUuc2l6ZSxcclxuICAgICAgICAgICAgdHlwZTogdmFsdWUudHlwZSxcclxuICAgICAgICAgICAgdXJsOiB2YWx1ZS51cmwsXHJcbiAgICAgICAgfTtcclxuICAgIH1cclxuXHJcbiAgICAvKipcclxuICAgICAqIFRSOiDEsMOnZSBha3RhcsSxbSBpw6dpbiBkb3N5YSBiaWxnaXNpLlxyXG4gICAgICogRU46IEZpbGUgaW5mbyBmb3IgaW1wb3J0LlxyXG4gICAgICovXHJcbiAgICBvdmVycmlkZSBmcm9tSW1wb3J0KHJhdzogdW5rbm93bik6IEZpbGVJbmZvIHwgRmlsZUluZm9bXSB8IG51bGwge1xyXG4gICAgICAgIGlmIChyYXcgPT0gbnVsbCkgcmV0dXJuIG51bGw7XHJcblxyXG4gICAgICAgIGlmIChBcnJheS5pc0FycmF5KHJhdykgJiYgdGhpcy5jb25maWcubXVsdGlwbGUpIHtcclxuICAgICAgICAgICAgY29uc3QgZmlsZXMgPSByYXdcclxuICAgICAgICAgICAgICAgIC5maWx0ZXIoaXRlbSA9PiB0aGlzLmlzVmFsaWRGaWxlSW5mbyhpdGVtKSlcclxuICAgICAgICAgICAgICAgIC5tYXAoaXRlbSA9PiBpdGVtIGFzIEZpbGVJbmZvKTtcclxuICAgICAgICAgICAgcmV0dXJuIGZpbGVzLmxlbmd0aCA+IDAgPyBmaWxlcyA6IG51bGw7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAodGhpcy5pc1ZhbGlkRmlsZUluZm8ocmF3KSkge1xyXG4gICAgICAgICAgICByZXR1cm4gcmF3IGFzIEZpbGVJbmZvO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgcmV0dXJuIG51bGw7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogR2XDp2VybGkgRmlsZUluZm8gbmVzbmVzaSBtaSBrb250cm9sIGVkZXIuXHJcbiAgICAgKiBFTjogQ2hlY2tzIGlmIHZhbGlkIEZpbGVJbmZvIG9iamVjdC5cclxuICAgICAqL1xyXG4gICAgcHJpdmF0ZSBpc1ZhbGlkRmlsZUluZm8ob2JqOiB1bmtub3duKTogb2JqIGlzIEZpbGVJbmZvIHtcclxuICAgICAgICBpZiAodHlwZW9mIG9iaiAhPT0gJ29iamVjdCcgfHwgb2JqID09PSBudWxsKSByZXR1cm4gZmFsc2U7XHJcbiAgICAgICAgY29uc3QgZmlsZSA9IG9iaiBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcclxuICAgICAgICByZXR1cm4gKFxyXG4gICAgICAgICAgICB0eXBlb2YgZmlsZS5uYW1lID09PSAnc3RyaW5nJyAmJlxyXG4gICAgICAgICAgICB0eXBlb2YgZmlsZS5zaXplID09PSAnbnVtYmVyJyAmJlxyXG4gICAgICAgICAgICB0eXBlb2YgZmlsZS50eXBlID09PSAnc3RyaW5nJ1xyXG4gICAgICAgICk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRmlsZSBuZXNuZXNpbmRlbiBGaWxlSW5mbyBvbHXFn3R1cnVyLlxyXG4gICAgICogRU46IENyZWF0ZXMgRmlsZUluZm8gZnJvbSBGaWxlIG9iamVjdC5cclxuICAgICAqL1xyXG4gICAgY3JlYXRlRmlsZUluZm8oZmlsZTogRmlsZSwgcHJldmlldz86IHN0cmluZyk6IEZpbGVJbmZvIHtcclxuICAgICAgICByZXR1cm4ge1xyXG4gICAgICAgICAgICBuYW1lOiBmaWxlLm5hbWUsXHJcbiAgICAgICAgICAgIHNpemU6IGZpbGUuc2l6ZSxcclxuICAgICAgICAgICAgdHlwZTogZmlsZS50eXBlLFxyXG4gICAgICAgICAgICBsYXN0TW9kaWZpZWQ6IGZpbGUubGFzdE1vZGlmaWVkLFxyXG4gICAgICAgICAgICBwcmV2aWV3LFxyXG4gICAgICAgIH07XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogSFRNTCBpbnB1dCBpw6dpbiBhY2NlcHQgYXR0cmlidXRlIGRlxJ9lcmkuXHJcbiAgICAgKiBFTjogQWNjZXB0IGF0dHJpYnV0ZSB2YWx1ZSBmb3IgSFRNTCBpbnB1dC5cclxuICAgICAqL1xyXG4gICAgZ2V0QWNjZXB0QXR0cmlidXRlKCk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW107XHJcblxyXG4gICAgICAgIGlmICh0aGlzLmNvbmZpZy5hY2NlcHQ/Lmxlbmd0aCkge1xyXG4gICAgICAgICAgICBwYXJ0cy5wdXNoKC4uLnRoaXMuY29uZmlnLmFjY2VwdCk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICBpZiAodGhpcy5jb25maWcuZXh0ZW5zaW9ucz8ubGVuZ3RoKSB7XHJcbiAgICAgICAgICAgIHBhcnRzLnB1c2goLi4udGhpcy5jb25maWcuZXh0ZW5zaW9ucyk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gcGFydHMuam9pbignLCcpO1xyXG4gICAgfVxyXG5cclxuICAgIC8qKlxyXG4gICAgICogVFI6IERvc3lhbsSxbiByZXNpbSBvbHVwIG9sbWFkxLHEn8SxbsSxIGtvbnRyb2wgZWRlci5cclxuICAgICAqIEVOOiBDaGVja3MgaWYgZmlsZSBpcyBhbiBpbWFnZS5cclxuICAgICAqL1xyXG4gICAgaXNJbWFnZShmaWxlOiBGaWxlSW5mbyk6IGJvb2xlYW4ge1xyXG4gICAgICAgIHJldHVybiBmaWxlLnR5cGUuc3RhcnRzV2l0aCgnaW1hZ2UvJyk7XHJcbiAgICB9XHJcblxyXG4gICAgLyoqXHJcbiAgICAgKiBUUjogRG9zeWEgacOnaW4gaWtvbiBhZMSxIGTDtm5kw7xyw7xyLlxyXG4gICAgICogRU46IFJldHVybnMgaWNvbiBuYW1lIGZvciBmaWxlLlxyXG4gICAgICovXHJcbiAgICBnZXRGaWxlSWNvbihmaWxlOiBGaWxlSW5mbyk6IHN0cmluZyB7XHJcbiAgICAgICAgY29uc3QgdHlwZSA9IGZpbGUudHlwZTtcclxuXHJcbiAgICAgICAgaWYgKHR5cGUuc3RhcnRzV2l0aCgnaW1hZ2UvJykpIHJldHVybiAnaW1hZ2UnO1xyXG4gICAgICAgIGlmICh0eXBlLnN0YXJ0c1dpdGgoJ3ZpZGVvLycpKSByZXR1cm4gJ3ZpZGVvJztcclxuICAgICAgICBpZiAodHlwZS5zdGFydHNXaXRoKCdhdWRpby8nKSkgcmV0dXJuICdhdWRpbyc7XHJcbiAgICAgICAgaWYgKHR5cGUgPT09ICdhcHBsaWNhdGlvbi9wZGYnKSByZXR1cm4gJ3BkZic7XHJcbiAgICAgICAgaWYgKHR5cGUuaW5jbHVkZXMoJ3dvcmQnKSB8fCB0eXBlLmluY2x1ZGVzKCdkb2N1bWVudCcpKSByZXR1cm4gJ2RvY3VtZW50JztcclxuICAgICAgICBpZiAodHlwZS5pbmNsdWRlcygnZXhjZWwnKSB8fCB0eXBlLmluY2x1ZGVzKCdzcHJlYWRzaGVldCcpKSByZXR1cm4gJ3NwcmVhZHNoZWV0JztcclxuICAgICAgICBpZiAodHlwZS5pbmNsdWRlcygnemlwJykgfHwgdHlwZS5pbmNsdWRlcygncmFyJykgfHwgdHlwZS5pbmNsdWRlcygnN3onKSkgcmV0dXJuICdhcmNoaXZlJztcclxuXHJcbiAgICAgICAgcmV0dXJuICdmaWxlJztcclxuICAgIH1cclxufSJdfQ==