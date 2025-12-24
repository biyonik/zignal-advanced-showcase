import { z } from 'zod';
import { BaseField } from './base.field';
import { FieldConfig } from '../core';
/**
 * @fileoverview
 * TR: Renk seçimi için kullanılan ColorField sınıfı.
 * HEX, RGB ve HSL formatlarını destekler.
 *
 * EN: ColorField class used for color selection.
 * Supports HEX, RGB, and HSL formats.
 *
 * @author Ahmet ALTUN <ahmet.altun60@gmail.com>
 * @see https://github.com/biyonik/zignal
 */
/**
 * TR: Desteklenen renk formatları.
 * EN: Supported color formats.
 */
export type ColorFormat = 'hex' | 'rgb' | 'hsl';
/**
 * TR: ColorField için genişletilmiş yapılandırma seçenekleri.
 * EN: Extended configuration options for ColorField.
 */
export interface ColorFieldConfig extends FieldConfig {
    /**
     * TR: Renk formatı.
     * EN: Color format.
     * @default 'hex'
     */
    format?: ColorFormat;
    /**
     * TR: Alfa (transparency) desteği.
     * EN: Alpha (transparency) support.
     * @default false
     */
    alpha?: boolean;
    /**
     * TR: Önceden tanımlı renk seçenekleri.
     * EN: Predefined color presets.
     */
    presets?: string[];
    /**
     * TR: Özel renk seçimine izin ver.
     * EN: Allow custom color selection.
     * @default true
     */
    allowCustom?: boolean;
    /**
     * TR: Swatches gösterilsin mi?
     * EN: Should swatches be shown?
     * @default true
     */
    showSwatches?: boolean;
}
/**
 * TR: Renk seçimi için Zignal alan implementasyonu.
 *
 * Desteklenen formatlar:
 * - HEX: #RGB, #RRGGBB, #RGBA, #RRGGBBAA
 * - RGB: rgb(r, g, b), rgba(r, g, b, a)
 * - HSL: hsl(h, s%, l%), hsla(h, s%, l%, a)
 *
 * EN: Zignal field implementation for color selection.
 *
 * Supported formats:
 * - HEX: #RGB, #RRGGBB, #RGBA, #RRGGBBAA
 * - RGB: rgb(r, g, b), rgba(r, g, b, a)
 * - HSL: hsl(h, s%, l%), hsla(h, s%, l%, a)
 *
 * @example
 * ```typescript
 * // HEX renk seçimi
 * const brandColor = new ColorField('brandColor', 'Marka Rengi', {
 *   required: true,
 *   format: 'hex',
 *   presets: ['#FF0000', '#00FF00', '#0000FF']
 * });
 *
 * // Alfa destekli RGB
 * const bgColor = new ColorField('bgColor', 'Arkaplan Rengi', {
 *   format: 'rgb',
 *   alpha: true
 * });
 * ```
 */
export declare class ColorField extends BaseField<string> {
    readonly config: ColorFieldConfig;
    readonly type = "color";
    constructor(name: string, label: string, config?: ColorFieldConfig);
    /**
     * TR: Kullanılan formatı döndürür.
     * EN: Returns the format being used.
     */
    get format(): ColorFormat;
    /**
     * TR: Renk validasyonu için Zod şemasını oluşturur.
     * EN: Creates Zod schema for color validation.
     */
    schema(): z.ZodType<string>;
    /**
     * TR: Geçerli pattern'leri döndürür.
     * EN: Returns valid patterns.
     */
    private getValidPatterns;
    /**
     * TR: Format adını döndürür.
     * EN: Returns format name.
     */
    private getFormatName;
    /**
     * TR: Rengi belirtilen formata dönüştürür.
     * EN: Converts color to specified format.
     */
    convert(value: string, toFormat: ColorFormat): string | null;
    /**
     * TR: Herhangi bir renk formatını RGB'ye dönüştürür.
     * EN: Converts any color format to RGB.
     */
    private toRgb;
    /**
     * TR: RGB'yi HEX'e dönüştürür.
     * EN: Converts RGB to HEX.
     */
    private rgbToHex;
    /**
     * TR: RGB'yi HSL'e dönüştürür.
     * EN: Converts RGB to HSL.
     */
    private rgbToHsl;
    /**
     * TR: HSL'i RGB'ye dönüştürür.
     * EN: Converts HSL to RGB.
     */
    private hslToRgb;
    /**
     * TR: Rengi görüntüler.
     * EN: Displays color.
     */
    present(value: string | null): string;
    /**
     * TR: Rengi HEX formatında export eder.
     * EN: Exports color in HEX format.
     */
    toExport(value: string | null): string | null;
    /**
     * TR: Rengi import eder ve normalize eder.
     * EN: Imports and normalizes color.
     */
    fromImport(raw: unknown): string | null;
    /**
     * TR: Preset renkleri döndürür.
     * EN: Returns preset colors.
     */
    getPresets(): string[];
}
