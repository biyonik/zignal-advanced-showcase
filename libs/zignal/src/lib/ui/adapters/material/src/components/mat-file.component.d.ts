import { ElementRef } from '@angular/core';
import { BaseMatField } from '../base-mat-field';
import { FileFieldConfig, FileInfo } from '@biyonik/zignal';
import * as i0 from "@angular/core";
export declare class ZgMatFileComponent extends BaseMatField<FileInfo | FileInfo[] | null> {
    fileInput: ElementRef<HTMLInputElement>;
    readonly isDragover: import("@angular/core").WritableSignal<boolean>;
    readonly fileConfig: import("@angular/core").Signal<FileFieldConfig>;
    readonly fileAccept: import("@angular/core").Signal<string>;
    readonly fileHint: import("@angular/core").Signal<string>;
    readonly files: import("@angular/core").Signal<FileInfo[]>;
    openFilePicker(): void;
    onDragOver(event: DragEvent): void;
    onDragLeave(event: DragEvent): void;
    onDrop(event: DragEvent): Promise<void>;
    onFileChange(event: Event): Promise<void>;
    private processFiles;
    private createPreview;
    removeFile(file: FileInfo): void;
    getFileIcon(file: FileInfo): string;
    formatSize(bytes: number): string;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgMatFileComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgMatFileComponent, "zg-mat-file", never, {}, {}, never, never, true, never>;
}
