import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: Dosya yükleme için kullanılan FileField sınıfı.
 * MIME tipi, boyut ve çoklu dosya kontrolü sağlar.
 *
 * EN: FileField class used for file upload.
 * Provides MIME type, size, and multiple file control.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Dosya bilgisi interface'i.
 * EN: File info interface.
 */
export interface FileInfo {
    name: string;
    size: number;
    type: string;
    lastModified?: number;
    url?: string;
    preview?: string;
}
/**
 * TR: FileField için genişletilmiş yapılandırma seçenekleri.
 * EN: Extended configuration options for FileField.
 */
export interface FileFieldConfig extends FieldConfig {
    /**
     * TR: İzin verilen MIME tipleri.
     * EN: Allowed MIME types.
     * @example ['image/jpeg', 'image/png', 'application/pdf']
     */
    accept?: string[];
    /**
     * TR: Maksimum dosya boyutu (byte cinsinden).
     * EN: Maximum file size (in bytes).
     * @example 5 * 1024 * 1024 // 5MB
     */
    maxSize?: number;
    /**
     * TR: Minimum dosya boyutu (byte cinsinden).
     * EN: Minimum file size (in bytes).
     */
    minSize?: number;
    /**
     * TR: Çoklu dosya seçimine izin ver.
     * EN: Allow multiple file selection.
     * @default false
     */
    multiple?: boolean;
    /**
     * TR: Maksimum dosya sayısı (multiple=true ise).
     * EN: Maximum file count (if multiple=true).
     */
    maxFiles?: number;
    /**
     * TR: İzin verilen dosya uzantıları (MIME yerine kullanılabilir).
     * EN: Allowed file extensions (can be used instead of MIME).
     * @example ['.jpg', '.png', '.pdf']
     */
    extensions?: string[];
    /**
     * TR: Resim için maksimum genişlik (px).
     * EN: Maximum width for images (px).
     */
    maxWidth?: number;
    /**
     * TR: Resim için maksimum yükseklik (px).
     * EN: Maximum height for images (px).
     */
    maxHeight?: number;
    /**
     * TR: Resim için minimum genişlik (px).
     * EN: Minimum width for images (px).
     */
    minWidth?: number;
    /**
     * TR: Resim için minimum yükseklik (px).
     * EN: Minimum height for images (px).
     */
    minHeight?: number;
}
/**
 * TR: Yaygın MIME tipleri.
 * EN: Common MIME types.
 */
export declare const COMMON_MIME_TYPES: {
    images: string[];
    documents: string[];
    spreadsheets: string[];
    archives: string[];
    video: string[];
    audio: string[];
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
export declare class FileField extends BaseField<FileInfo | FileInfo[] | null> {
    readonly config: FileFieldConfig;
    readonly type = "file";
    constructor(name: string, label: string, config?: FileFieldConfig);
    /**
     * TR: Dosya validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for file validation.
     */
    schema(): z.ZodType<FileInfo | FileInfo[] | null>;
    /**
     * TR: MIME tipi kontrolü yapar.
     * EN: Checks MIME type.
     */
    private isAcceptedType;
    /**
     * TR: Kabul edilen tiplerin açıklamasını döndürür.
     * EN: Returns description of accepted types.
     */
    private getAcceptDescription;
    /**
     * TR: Boyutu okunabilir formata dönüştürür.
     * EN: Converts size to readable format.
     */
    formatSize(bytes: number): string;
    /**
     * TR: Dosya bilgisini gösterir.
     * EN: Displays file info.
     */
    present(value: FileInfo | FileInfo[] | null): string;
    /**
     * TR: Dışa aktarım için dosya bilgisi.
     * EN: File info for export.
     */
    toExport(value: FileInfo | FileInfo[] | null): unknown;
    /**
     * TR: İçe aktarım için dosya bilgisi.
     * EN: File info for import.
     */
    fromImport(raw: unknown): FileInfo | FileInfo[] | null;
    /**
     * TR: Geçerli FileInfo nesnesi mi kontrol eder.
     * EN: Checks if valid FileInfo object.
     */
    private isValidFileInfo;
    /**
     * TR: File nesnesinden FileInfo oluşturur.
     * EN: Creates FileInfo from File object.
     */
    createFileInfo(file: File, preview?: string): FileInfo;
    /**
     * TR: HTML input için accept attribute değeri.
     * EN: Accept attribute value for HTML input.
     */
    getAcceptAttribute(): string;
    /**
     * TR: Dosyanın resim olup olmadığını kontrol eder.
     * EN: Checks if file is an image.
     */
    isImage(file: FileInfo): boolean;
    /**
     * TR: Dosya için ikon adı döndürür.
     * EN: Returns icon name for file.
     */
    getFileIcon(file: FileInfo): string;
}
