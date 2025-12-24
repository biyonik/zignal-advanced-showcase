import { Component, computed, signal, ViewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { BaseMatField } from '../base-mat-field';
import { FileField } from '@biyonik/zignal';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/button";
import * as i2 from "@angular/material/icon";
export class ZgMatFileComponent extends BaseMatField {
    fileInput;
    isDragover = signal(false);
    fileConfig = computed(() => {
        return this.field.config;
    });
    fileAccept = computed(() => {
        if (this.field instanceof FileField) {
            return this.field.getAcceptAttribute();
        }
        return '';
    });
    fileHint = computed(() => {
        const config = this.fileConfig();
        const parts = [];
        if (config?.maxSize) {
            parts.push(`Max: ${this.formatSize(config.maxSize)}`);
        }
        if (config?.accept?.length) {
            parts.push(config.accept.join(', '));
        }
        return parts.join(' • ');
    });
    files = computed(() => {
        const val = this.state.value();
        if (!val)
            return [];
        return Array.isArray(val) ? val : [val];
    });
    openFilePicker() {
        if (!this.context().disabled) {
            this.fileInput.nativeElement.click();
        }
    }
    onDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(true);
    }
    onDragLeave(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(false);
    }
    async onDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        this.isDragover.set(false);
        const files = event.dataTransfer?.files;
        if (files) {
            await this.processFiles(files);
        }
    }
    async onFileChange(event) {
        const input = event.target;
        if (input.files) {
            await this.processFiles(input.files);
            input.value = ''; // Reset
        }
    }
    async processFiles(fileList) {
        const config = this.fileConfig();
        const fileInfos = [];
        for (let i = 0; i < fileList.length; i++) {
            const file = fileList[i];
            const preview = file.type.startsWith('image/')
                ? await this.createPreview(file)
                : undefined;
            fileInfos.push({
                name: file.name,
                size: file.size,
                type: file.type,
                lastModified: file.lastModified,
                preview
            });
        }
        if (config?.multiple) {
            const current = this.files();
            this.onChange([...current, ...fileInfos]);
        }
        else {
            this.onChange(fileInfos[0] ?? null);
        }
    }
    createPreview(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
    removeFile(file) {
        const config = this.fileConfig();
        if (config?.multiple) {
            const updated = this.files().filter(f => f.name !== file.name);
            this.onChange(updated.length > 0 ? updated : null);
        }
        else {
            this.onChange(null);
        }
    }
    getFileIcon(file) {
        if (file.type.startsWith('image/'))
            return 'image';
        if (file.type.startsWith('video/'))
            return 'videocam';
        if (file.type.startsWith('audio/'))
            return 'audiotrack';
        if (file.type.includes('pdf'))
            return 'picture_as_pdf';
        if (file.type.includes('word') || file.type.includes('document'))
            return 'description';
        if (file.type.includes('excel') || file.type.includes('spreadsheet'))
            return 'grid_on';
        return 'insert_drive_file';
    }
    formatSize(bytes) {
        if (bytes === 0)
            return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatFileComponent, deps: null, target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "17.3.12", type: ZgMatFileComponent, isStandalone: true, selector: "zg-mat-file", viewQueries: [{ propertyName: "fileInput", first: true, predicate: ["fileInput"], descendants: true }], usesInheritance: true, ngImport: i0, template: `
    <div class="zg-mat-file-container">
      <label class="zg-mat-file-label">{{ field.label }}</label>
      
      <input
        #fileInput
        type="file"
        [accept]="fileAccept()"
        [multiple]="fileConfig()?.multiple ?? false"
        [disabled]="context().disabled ?? false"
        (change)="onFileChange($event)"
        style="display: none"
      />
      
      <div 
        class="zg-mat-file-dropzone"
        [class.zg-mat-file-dropzone--dragover]="isDragover()"
        [class.zg-mat-file-dropzone--disabled]="context().disabled"
        (click)="openFilePicker()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)">
        
        <mat-icon class="zg-mat-file-icon">cloud_upload</mat-icon>
        <span class="zg-mat-file-text">
          Dosya seçmek için tıklayın veya sürükleyip bırakın
        </span>
        <span class="zg-mat-file-hint">
          {{ fileHint() }}
        </span>
      </div>
      
      @if (files().length > 0) {
        <div class="zg-mat-file-list">
          @for (file of files(); track file.name) {
            <div class="zg-mat-file-item">
              <mat-icon>{{ getFileIcon(file) }}</mat-icon>
              <span class="zg-mat-file-name">{{ file.name }}</span>
              <span class="zg-mat-file-size">{{ formatSize(file.size) }}</span>
              <button mat-icon-button 
                      (click)="removeFile(file)"
                      [disabled]="context().disabled">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 8px;">
          {{ error() }}
        </div>
      }
    </div>
  `, isInline: true, styles: [".zg-mat-file-container{margin-bottom:1rem}.zg-mat-file-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}.zg-mat-file-dropzone{border:2px dashed #ccc;border-radius:8px;padding:32px;text-align:center;cursor:pointer;transition:all .2s}.zg-mat-file-dropzone:hover{border-color:#3f51b5;background:#f5f5f5}.zg-mat-file-dropzone--dragover{border-color:#3f51b5;background:#e8eaf6}.zg-mat-file-dropzone--disabled{opacity:.5;cursor:not-allowed}.zg-mat-file-icon{font-size:48px;width:48px;height:48px;color:#9e9e9e}.zg-mat-file-text{display:block;margin-top:8px;color:#666}.zg-mat-file-hint{display:block;margin-top:4px;font-size:12px;color:#999}.zg-mat-file-list{margin-top:16px}.zg-mat-file-item{display:flex;align-items:center;gap:8px;padding:8px;background:#fafafa;border-radius:4px;margin-bottom:8px}.zg-mat-file-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-mat-file-size{color:#666;font-size:12px}\n"], dependencies: [{ kind: "ngmodule", type: MatButtonModule }, { kind: "component", type: i1.MatIconButton, selector: "button[mat-icon-button]", exportAs: ["matButton"] }, { kind: "ngmodule", type: MatIconModule }, { kind: "component", type: i2.MatIcon, selector: "mat-icon", inputs: ["color", "inline", "svgIcon", "fontSet", "fontIcon"], exportAs: ["matIcon"] }, { kind: "ngmodule", type: MatProgressBarModule }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: ZgMatFileComponent, decorators: [{
            type: Component,
            args: [{ selector: 'zg-mat-file', standalone: true, imports: [MatButtonModule, MatIconModule, MatProgressBarModule], template: `
    <div class="zg-mat-file-container">
      <label class="zg-mat-file-label">{{ field.label }}</label>
      
      <input
        #fileInput
        type="file"
        [accept]="fileAccept()"
        [multiple]="fileConfig()?.multiple ?? false"
        [disabled]="context().disabled ?? false"
        (change)="onFileChange($event)"
        style="display: none"
      />
      
      <div 
        class="zg-mat-file-dropzone"
        [class.zg-mat-file-dropzone--dragover]="isDragover()"
        [class.zg-mat-file-dropzone--disabled]="context().disabled"
        (click)="openFilePicker()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)">
        
        <mat-icon class="zg-mat-file-icon">cloud_upload</mat-icon>
        <span class="zg-mat-file-text">
          Dosya seçmek için tıklayın veya sürükleyip bırakın
        </span>
        <span class="zg-mat-file-hint">
          {{ fileHint() }}
        </span>
      </div>
      
      @if (files().length > 0) {
        <div class="zg-mat-file-list">
          @for (file of files(); track file.name) {
            <div class="zg-mat-file-item">
              <mat-icon>{{ getFileIcon(file) }}</mat-icon>
              <span class="zg-mat-file-name">{{ file.name }}</span>
              <span class="zg-mat-file-size">{{ formatSize(file.size) }}</span>
              <button mat-icon-button 
                      (click)="removeFile(file)"
                      [disabled]="context().disabled">
                <mat-icon>close</mat-icon>
              </button>
            </div>
          }
        </div>
      }

      @if (error()) {
        <div class="zg-mat-error" style="font-size: 12px; color: #f44336; margin-top: 8px;">
          {{ error() }}
        </div>
      }
    </div>
  `, styles: [".zg-mat-file-container{margin-bottom:1rem}.zg-mat-file-label{display:block;font-size:12px;color:#0009;margin-bottom:8px}.zg-mat-file-dropzone{border:2px dashed #ccc;border-radius:8px;padding:32px;text-align:center;cursor:pointer;transition:all .2s}.zg-mat-file-dropzone:hover{border-color:#3f51b5;background:#f5f5f5}.zg-mat-file-dropzone--dragover{border-color:#3f51b5;background:#e8eaf6}.zg-mat-file-dropzone--disabled{opacity:.5;cursor:not-allowed}.zg-mat-file-icon{font-size:48px;width:48px;height:48px;color:#9e9e9e}.zg-mat-file-text{display:block;margin-top:8px;color:#666}.zg-mat-file-hint{display:block;margin-top:4px;font-size:12px;color:#999}.zg-mat-file-list{margin-top:16px}.zg-mat-file-item{display:flex;align-items:center;gap:8px;padding:8px;background:#fafafa;border-radius:4px;margin-bottom:8px}.zg-mat-file-name{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zg-mat-file-size{color:#666;font-size:12px}\n"] }]
        }], propDecorators: { fileInput: [{
                type: ViewChild,
                args: ['fileInput']
            }] } });
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWF0LWZpbGUuY29tcG9uZW50LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vLi4vLi4vLi4vLi4vc3JjL2xpYi91aS9hZGFwdGVycy9tYXRlcmlhbC9zcmMvY29tcG9uZW50cy9tYXQtZmlsZS5jb21wb25lbnQudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBQUEsT0FBTyxFQUFFLFNBQVMsRUFBRSxRQUFRLEVBQUUsTUFBTSxFQUFjLFNBQVMsRUFBRSxNQUFNLGVBQWUsQ0FBQztBQUNuRixPQUFPLEVBQUUsZUFBZSxFQUFFLE1BQU0sMEJBQTBCLENBQUM7QUFDM0QsT0FBTyxFQUFFLGFBQWEsRUFBRSxNQUFNLHdCQUF3QixDQUFDO0FBQ3ZELE9BQU8sRUFBRSxvQkFBb0IsRUFBRSxNQUFNLGdDQUFnQyxDQUFDO0FBQ3RFLE9BQU8sRUFBRSxZQUFZLEVBQUUsTUFBTSxtQkFBbUIsQ0FBQztBQUNqRCxPQUFPLEVBQUMsU0FBUyxFQUE0QixNQUFNLGlCQUFpQixDQUFDOzs7O0FBcUlyRSxNQUFNLE9BQU8sa0JBQW1CLFNBQVEsWUFBMEM7SUFDdEQsU0FBUyxDQUFnQztJQUV4RCxVQUFVLEdBQUcsTUFBTSxDQUFDLEtBQUssQ0FBQyxDQUFDO0lBRTNCLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBMkIsRUFBRTtRQUN4RCxPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsTUFBeUIsQ0FBQztJQUNoRCxDQUFDLENBQUMsQ0FBQztJQUVNLFVBQVUsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQ3hDLElBQUksSUFBSSxDQUFDLEtBQUssWUFBWSxTQUFTLEVBQUUsQ0FBQztZQUNsQyxPQUFPLElBQUksQ0FBQyxLQUFLLENBQUMsa0JBQWtCLEVBQUUsQ0FBQztRQUMzQyxDQUFDO1FBQ0QsT0FBTyxFQUFFLENBQUM7SUFDZCxDQUFDLENBQUMsQ0FBQztJQUVNLFFBQVEsR0FBRyxRQUFRLENBQUMsR0FBVyxFQUFFO1FBQ3RDLE1BQU0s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cG9uZW50LCBjb21wdXRlZCwgc2lnbmFsLCBFbGVtZW50UmVmLCBWaWV3Q2hpbGQgfSBmcm9tICdAYW5ndWxhci9jb3JlJztcclxuaW1wb3J0IHsgTWF0QnV0dG9uTW9kdWxlIH0gZnJvbSAnQGFuZ3VsYXIvbWF0ZXJpYWwvYnV0dG9uJztcclxuaW1wb3J0IHsgTWF0SWNvbk1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL2ljb24nO1xyXG5pbXBvcnQgeyBNYXRQcm9ncmVzc0Jhck1vZHVsZSB9IGZyb20gJ0Bhbmd1bGFyL21hdGVyaWFsL3Byb2dyZXNzLWJhcic7XHJcbmltcG9ydCB7IEJhc2VNYXRGaWVsZCB9IGZyb20gJy4uL2Jhc2UtbWF0LWZpZWxkJztcclxuaW1wb3J0IHtGaWxlRmllbGQsIEZpbGVGaWVsZENvbmZpZywgRmlsZUluZm99IGZyb20gJ0BiaXlvbmlrL3ppZ25hbCc7XHJcblxyXG5AQ29tcG9uZW50KHtcclxuICAgIHNlbGVjdG9yOiAnemctbWF0LWZpbGUnLFxyXG4gICAgc3RhbmRhbG9uZTogdHJ1ZSxcclxuICAgIGltcG9ydHM6IFtNYXRCdXR0b25Nb2R1bGUsIE1hdEljb25Nb2R1bGUsIE1hdFByb2dyZXNzQmFyTW9kdWxlXSxcclxuICAgIHRlbXBsYXRlOiBgXHJcbiAgICA8ZGl2IGNsYXNzPVwiemctbWF0LWZpbGUtY29udGFpbmVyXCI+XHJcbiAgICAgIDxsYWJlbCBjbGFzcz1cInpnLW1hdC1maWxlLWxhYmVsXCI+e3sgZmllbGQubGFiZWwgfX08L2xhYmVsPlxyXG4gICAgICBcclxuICAgICAgPGlucHV0XHJcbiAgICAgICAgI2ZpbGVJbnB1dFxyXG4gICAgICAgIHR5cGU9XCJmaWxlXCJcclxuICAgICAgICBbYWNjZXB0XT1cImZpbGVBY2NlcHQoKVwiXHJcbiAgICAgICAgW211bHRpcGxlXT1cImZpbGVDb25maWcoKT8ubXVsdGlwbGUgPz8gZmFsc2VcIlxyXG4gICAgICAgIFtkaXNhYmxlZF09XCJjb250ZXh0KCkuZGlzYWJsZWQgPz8gZmFsc2VcIlxyXG4gICAgICAgIChjaGFuZ2UpPVwib25GaWxlQ2hhbmdlKCRldmVudClcIlxyXG4gICAgICAgIHN0eWxlPVwiZGlzcGxheTogbm9uZVwiXHJcbiAgICAgIC8+XHJcbiAgICAgIFxyXG4gICAgICA8ZGl2IFxyXG4gICAgICAgIGNsYXNzPVwiemctbWF0LWZpbGUtZHJvcHpvbmVcIlxyXG4gICAgICAgIFtjbGFzcy56Zy1tYXQtZmlsZS1kcm9wem9uZS0tZHJhZ292ZXJdPVwiaXNEcmFnb3ZlcigpXCJcclxuICAgICAgICBbY2xhc3MuemctbWF0LWZpbGUtZHJvcHpvbmUtLWRpc2FibGVkXT1cImNvbnRleHQoKS5kaXNhYmxlZFwiXHJcbiAgICAgICAgKGNsaWNrKT1cIm9wZW5GaWxlUGlja2VyKClcIlxyXG4gICAgICAgIChkcmFnb3Zlcik9XCJvbkRyYWdPdmVyKCRldmVudClcIlxyXG4gICAgICAgIChkcmFnbGVhdmUpPVwib25EcmFnTGVhdmUoJGV2ZW50KVwiXHJcbiAgICAgICAgKGRyb3ApPVwib25Ecm9wKCRldmVudClcIj5cclxuICAgICAgICBcclxuICAgICAgICA8bWF0LWljb24gY2xhc3M9XCJ6Zy1tYXQtZmlsZS1pY29uXCI+Y2xvdWRfdXBsb2FkPC9tYXQtaWNvbj5cclxuICAgICAgICA8c3BhbiBjbGFzcz1cInpnLW1hdC1maWxlLXRleHRcIj5cclxuICAgICAgICAgIERvc3lhIHNlw6dtZWsgacOnaW4gdMSxa2xhecSxbiB2ZXlhIHPDvHLDvGtsZXlpcCBixLFyYWvEsW5cclxuICAgICAgICA8L3NwYW4+XHJcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1tYXQtZmlsZS1oaW50XCI+XHJcbiAgICAgICAgICB7eyBmaWxlSGludCgpIH19XHJcbiAgICAgICAgPC9zcGFuPlxyXG4gICAgICA8L2Rpdj5cclxuICAgICAgXHJcbiAgICAgIEBpZiAoZmlsZXMoKS5sZW5ndGggPiAwKSB7XHJcbiAgICAgICAgPGRpdiBjbGFzcz1cInpnLW1hdC1maWxlLWxpc3RcIj5cclxuICAgICAgICAgIEBmb3IgKGZpbGUgb2YgZmlsZXMoKTsgdHJhY2sgZmlsZS5uYW1lKSB7XHJcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtZmlsZS1pdGVtXCI+XHJcbiAgICAgICAgICAgICAgPG1hdC1pY29uPnt7IGdldEZpbGVJY29uKGZpbGUpIH19PC9tYXQtaWNvbj5cclxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInpnLW1hdC1maWxlLW5hbWVcIj57eyBmaWxlLm5hbWUgfX08L3NwYW4+XHJcbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJ6Zy1tYXQtZmlsZS1zaXplXCI+e3sgZm9ybWF0U2l6ZShmaWxlLnNpemUpIH19PC9zcGFuPlxyXG4gICAgICAgICAgICAgIDxidXR0b24gbWF0LWljb24tYnV0dG9uIFxyXG4gICAgICAgICAgICAgICAgICAgICAgKGNsaWNrKT1cInJlbW92ZUZpbGUoZmlsZSlcIlxyXG4gICAgICAgICAgICAgICAgICAgICAgW2Rpc2FibGVkXT1cImNvbnRleHQoKS5kaXNhYmxlZFwiPlxyXG4gICAgICAgICAgICAgICAgPG1hdC1pY29uPmNsb3NlPC9tYXQtaWNvbj5cclxuICAgICAgICAgICAgICA8L2J1dHRvbj5cclxuICAgICAgICAgICAgPC9kaXY+XHJcbiAgICAgICAgICB9XHJcbiAgICAgICAgPC9kaXY+XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIEBpZiAoZXJyb3IoKSkge1xyXG4gICAgICAgIDxkaXYgY2xhc3M9XCJ6Zy1tYXQtZXJyb3JcIiBzdHlsZT1cImZvbnQtc2l6ZTogMTJweDsgY29sb3I6ICNmNDQzMzY7IG1hcmdpbi10b3A6IDhweDtcIj5cclxuICAgICAgICAgIHt7IGVycm9yKCkgfX1cclxuICAgICAgICA8L2Rpdj5cclxuICAgICAgfVxyXG4gICAgPC9kaXY+XHJcbiAgYCxcclxuICAgIHN0eWxlczogW2BcclxuICAgIC56Zy1tYXQtZmlsZS1jb250YWluZXIge1xyXG4gICAgICBtYXJnaW4tYm90dG9tOiAxcmVtO1xyXG4gICAgfVxyXG4gICAgLnpnLW1hdC1maWxlLWxhYmVsIHtcclxuICAgICAgZGlzcGxheTogYmxvY2s7XHJcbiAgICAgIGZvbnQtc2l6ZTogMTJweDtcclxuICAgICAgY29sb3I6IHJnYmEoMCwwLDAsLjYpO1xyXG4gICAgICBtYXJnaW4tYm90dG9tOiA4cHg7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtZHJvcHpvbmUge1xyXG4gICAgICBib3JkZXI6IDJweCBkYXNoZWQgI2NjYztcclxuICAgICAgYm9yZGVyLXJhZGl1czogOHB4O1xyXG4gICAgICBwYWRkaW5nOiAzMnB4O1xyXG4gICAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XHJcbiAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgdHJhbnNpdGlvbjogYWxsIDAuMnM7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtZHJvcHpvbmU6aG92ZXIge1xyXG4gICAgICBib3JkZXItY29sb3I6ICMzZjUxYjU7XHJcbiAgICAgIGJhY2tncm91bmQ6ICNmNWY1ZjU7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtZHJvcHpvbmUtLWRyYWdvdmVyIHtcclxuICAgICAgYm9yZGVyLWNvbG9yOiAjM2Y1MWI1O1xyXG4gICAgICBiYWNrZ3JvdW5kOiAjZThlYWY2O1xyXG4gICAgfVxyXG4gICAgLnpnLW1hdC1maWxlLWRyb3B6b25lLS1kaXNhYmxlZCB7XHJcbiAgICAgIG9wYWNpdHk6IDAuNTtcclxuICAgICAgY3Vyc29yOiBub3QtYWxsb3dlZDtcclxuICAgIH1cclxuICAgIC56Zy1tYXQtZmlsZS1pY29uIHtcclxuICAgICAgZm9udC1zaXplOiA0OHB4O1xyXG4gICAgICB3aWR0aDogNDhweDtcclxuICAgICAgaGVpZ2h0OiA0OHB4O1xyXG4gICAgICBjb2xvcjogIzllOWU5ZTtcclxuICAgIH1cclxuICAgIC56Zy1tYXQtZmlsZS10ZXh0IHtcclxuICAgICAgZGlzcGxheTogYmxvY2s7XHJcbiAgICAgIG1hcmdpbi10b3A6IDhweDtcclxuICAgICAgY29sb3I6ICM2NjY7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtaGludCB7XHJcbiAgICAgIGRpc3BsYXk6IGJsb2NrO1xyXG4gICAgICBtYXJnaW4tdG9wOiA0cHg7XHJcbiAgICAgIGZvbnQtc2l6ZTogMTJweDtcclxuICAgICAgY29sb3I6ICM5OTk7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtbGlzdCB7XHJcbiAgICAgIG1hcmdpbi10b3A6IDE2cHg7XHJcbiAgICB9XHJcbiAgICAuemctbWF0LWZpbGUtaXRlbSB7XHJcbiAgICAgIGRpc3BsYXk6IGZsZXg7XHJcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICAgIGdhcDogOHB4O1xyXG4gICAgICBwYWRkaW5nOiA4cHg7XHJcbiAgICAgIGJhY2tncm91bmQ6ICNmYWZhZmE7XHJcbiAgICAgIGJvcmRlci1yYWRpdXM6IDRweDtcclxuICAgICAgbWFyZ2luLWJvdHRvbTogOHB4O1xyXG4gICAgfVxyXG4gICAgLnpnLW1hdC1maWxlLW5hbWUge1xyXG4gICAgICBmbGV4OiAxO1xyXG4gICAgICBvdmVyZmxvdzogaGlkZGVuO1xyXG4gICAgICB0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcclxuICAgICAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcclxuICAgIH1cclxuICAgIC56Zy1tYXQtZmlsZS1zaXplIHtcclxuICAgICAgY29sb3I6ICM2NjY7XHJcbiAgICAgIGZvbnQtc2l6ZTogMTJweDtcclxuICAgIH1cclxuICBgXVxyXG59KVxyXG5leHBvcnQgY2xhc3MgWmdNYXRGaWxlQ29tcG9uZW50IGV4dGVuZHMgQmFzZU1hdEZpZWxkPEZpbGVJbmZvIHwgRmlsZUluZm9bXSB8IG51bGw+IHtcclxuICAgIEBWaWV3Q2hpbGQoJ2ZpbGVJbnB1dCcpIGZpbGVJbnB1dCE6IEVsZW1lbnRSZWY8SFRNTElucHV0RWxlbWVudD47XHJcblxyXG4gICAgcmVhZG9ubHkgaXNEcmFnb3ZlciA9IHNpZ25hbChmYWxzZSk7XHJcblxyXG4gICAgcmVhZG9ubHkgZmlsZUNvbmZpZyA9IGNvbXB1dGVkKCgpOiBGaWxlRmllbGRDb25maWcgfCBudWxsID0+IHtcclxuICAgICAgICByZXR1cm4gdGhpcy5maWVsZC5jb25maWcgYXMgRmlsZUZpZWxkQ29uZmlnO1xyXG4gICAgfSk7XHJcblxyXG4gICAgcmVhZG9ubHkgZmlsZUFjY2VwdCA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgPT4ge1xyXG4gICAgICAgIGlmICh0aGlzLmZpZWxkIGluc3RhbmNlb2YgRmlsZUZpZWxkKSB7XHJcbiAgICAgICAgICAgIHJldHVybiB0aGlzLmZpZWxkLmdldEFjY2VwdEF0dHJpYnV0ZSgpO1xyXG4gICAgICAgIH1cclxuICAgICAgICByZXR1cm4gJyc7XHJcbiAgICB9KTtcclxuXHJcbiAgICByZWFkb25seSBmaWxlSGludCA9IGNvbXB1dGVkKCgpOiBzdHJpbmcgPT4ge1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmlsZUNvbmZpZygpO1xyXG4gICAgICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xyXG5cclxuICAgICAgICBpZiAoY29uZmlnPy5tYXhTaXplKSB7XHJcbiAgICAgICAgICAgIHBhcnRzLnB1c2goYE1heDogJHt0aGlzLmZvcm1hdFNpemUoY29uZmlnLm1heFNpemUpfWApO1xyXG4gICAgICAgIH1cclxuICAgICAgICBpZiAoY29uZmlnPy5hY2NlcHQ/Lmxlbmd0aCkge1xyXG4gICAgICAgICAgICBwYXJ0cy5wdXNoKGNvbmZpZy5hY2NlcHQuam9pbignLCAnKSk7XHJcbiAgICAgICAgfVxyXG5cclxuICAgICAgICByZXR1cm4gcGFydHMuam9pbignIOKAoiAnKTtcclxuICAgIH0pO1xyXG5cclxuICAgIHJlYWRvbmx5IGZpbGVzID0gY29tcHV0ZWQoKCk6IEZpbGVJbmZvW10gPT4ge1xyXG4gICAgICAgIGNvbnN0IHZhbCA9IHRoaXMuc3RhdGUudmFsdWUoKTtcclxuICAgICAgICBpZiAoIXZhbCkgcmV0dXJuIFtdO1xyXG4gICAgICAgIHJldHVybiBBcnJheS5pc0FycmF5KHZhbCkgPyB2YWwgOiBbdmFsXTtcclxuICAgIH0pO1xyXG5cclxuICAgIG9wZW5GaWxlUGlja2VyKCk6IHZvaWQge1xyXG4gICAgICAgIGlmICghdGhpcy5jb250ZXh0KCkuZGlzYWJsZWQpIHtcclxuICAgICAgICAgICAgdGhpcy5maWxlSW5wdXQubmF0aXZlRWxlbWVudC5jbGljaygpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBvbkRyYWdPdmVyKGV2ZW50OiBEcmFnRXZlbnQpOiB2b2lkIHtcclxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xyXG4gICAgICAgIHRoaXMuaXNEcmFnb3Zlci5zZXQodHJ1ZSk7XHJcbiAgICB9XHJcblxyXG4gICAgb25EcmFnTGVhdmUoZXZlbnQ6IERyYWdFdmVudCk6IHZvaWQge1xyXG4gICAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XHJcbiAgICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XHJcbiAgICAgICAgdGhpcy5pc0RyYWdvdmVyLnNldChmYWxzZSk7XHJcbiAgICB9XHJcblxyXG4gICAgYXN5bmMgb25Ecm9wKGV2ZW50OiBEcmFnRXZlbnQpOiBQcm9taXNlPHZvaWQ+IHtcclxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xyXG4gICAgICAgIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xyXG4gICAgICAgIHRoaXMuaXNEcmFnb3Zlci5zZXQoZmFsc2UpO1xyXG5cclxuICAgICAgICBjb25zdCBmaWxlcyA9IGV2ZW50LmRhdGFUcmFuc2Zlcj8uZmlsZXM7XHJcbiAgICAgICAgaWYgKGZpbGVzKSB7XHJcbiAgICAgICAgICAgIGF3YWl0IHRoaXMucHJvY2Vzc0ZpbGVzKGZpbGVzKTtcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgYXN5bmMgb25GaWxlQ2hhbmdlKGV2ZW50OiBFdmVudCk6IFByb21pc2U8dm9pZD4ge1xyXG4gICAgICAgIGNvbnN0IGlucHV0ID0gZXZlbnQudGFyZ2V0IGFzIEhUTUxJbnB1dEVsZW1lbnQ7XHJcbiAgICAgICAgaWYgKGlucHV0LmZpbGVzKSB7XHJcbiAgICAgICAgICAgIGF3YWl0IHRoaXMucHJvY2Vzc0ZpbGVzKGlucHV0LmZpbGVzKTtcclxuICAgICAgICAgICAgaW5wdXQudmFsdWUgPSAnJzsgLy8gUmVzZXRcclxuICAgICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgcHJpdmF0ZSBhc3luYyBwcm9jZXNzRmlsZXMoZmlsZUxpc3Q6IEZpbGVMaXN0KTogUHJvbWlzZTx2b2lkPiB7XHJcbiAgICAgICAgY29uc3QgY29uZmlnID0gdGhpcy5maWxlQ29uZmlnKCk7XHJcbiAgICAgICAgY29uc3QgZmlsZUluZm9zOiBGaWxlSW5mb1tdID0gW107XHJcblxyXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZmlsZUxpc3QubGVuZ3RoOyBpKyspIHtcclxuICAgICAgICAgICAgY29uc3QgZmlsZSA9IGZpbGVMaXN0W2ldO1xyXG4gICAgICAgICAgICBjb25zdCBwcmV2aWV3ID0gZmlsZS50eXBlLnN0YXJ0c1dpdGgoJ2ltYWdlLycpXHJcbiAgICAgICAgICAgICAgICA/IGF3YWl0IHRoaXMuY3JlYXRlUHJldmlldyhmaWxlKVxyXG4gICAgICAgICAgICAgICAgOiB1bmRlZmluZWQ7XHJcblxyXG4gICAgICAgICAgICBmaWxlSW5mb3MucHVzaCh7XHJcbiAgICAgICAgICAgICAgICBuYW1lOiBmaWxlLm5hbWUsXHJcbiAgICAgICAgICAgICAgICBzaXplOiBmaWxlLnNpemUsXHJcbiAgICAgICAgICAgICAgICB0eXBlOiBmaWxlLnR5cGUsXHJcbiAgICAgICAgICAgICAgICBsYXN0TW9kaWZpZWQ6IGZpbGUubGFzdE1vZGlmaWVkLFxyXG4gICAgICAgICAgICAgICAgcHJldmlld1xyXG4gICAgICAgICAgICB9KTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIGlmIChjb25maWc/Lm11bHRpcGxlKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IGN1cnJlbnQgPSB0aGlzLmZpbGVzKCk7XHJcbiAgICAgICAgICAgIHRoaXMub25DaGFuZ2UoWy4uLmN1cnJlbnQsIC4uLmZpbGVJbmZvc10pO1xyXG4gICAgICAgIH0gZWxzZSB7XHJcbiAgICAgICAgICAgIHRoaXMub25DaGFuZ2UoZmlsZUluZm9zWzBdID8/IG51bGwpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBwcml2YXRlIGNyZWF0ZVByZXZpZXcoZmlsZTogRmlsZSk6IFByb21pc2U8c3RyaW5nPiB7XHJcbiAgICAgICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcclxuICAgICAgICAgICAgY29uc3QgcmVhZGVyID0gbmV3IEZpbGVSZWFkZXIoKTtcclxuICAgICAgICAgICAgcmVhZGVyLm9ubG9hZCA9ICgpID0+IHJlc29sdmUocmVhZGVyLnJlc3VsdCBhcyBzdHJpbmcpO1xyXG4gICAgICAgICAgICByZWFkZXIub25lcnJvciA9IHJlamVjdDtcclxuICAgICAgICAgICAgcmVhZGVyLnJlYWRBc0RhdGFVUkwoZmlsZSk7XHJcbiAgICAgICAgfSk7XHJcbiAgICB9XHJcblxyXG4gICAgcmVtb3ZlRmlsZShmaWxlOiBGaWxlSW5mbyk6IHZvaWQge1xyXG4gICAgICAgIGNvbnN0IGNvbmZpZyA9IHRoaXMuZmlsZUNvbmZpZygpO1xyXG4gICAgICAgIGlmIChjb25maWc/Lm11bHRpcGxlKSB7XHJcbiAgICAgICAgICAgIGNvbnN0IHVwZGF0ZWQgPSB0aGlzLmZpbGVzKCkuZmlsdGVyKGYgPT4gZi5uYW1lICE9PSBmaWxlLm5hbWUpO1xyXG4gICAgICAgICAgICB0aGlzLm9uQ2hhbmdlKHVwZGF0ZWQubGVuZ3RoID4gMCA/IHVwZGF0ZWQgOiBudWxsKTtcclxuICAgICAgICB9IGVsc2Uge1xyXG4gICAgICAgICAgICB0aGlzLm9uQ2hhbmdlKG51bGwpO1xyXG4gICAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICBnZXRGaWxlSWNvbihmaWxlOiBGaWxlSW5mbyk6IHN0cmluZyB7XHJcbiAgICAgICAgaWYgKGZpbGUudHlwZS5zdGFydHNXaXRoKCdpbWFnZS8nKSkgcmV0dXJuICdpbWFnZSc7XHJcbiAgICAgICAgaWYgKGZpbGUudHlwZS5zdGFydHNXaXRoKCd2aWRlby8nKSkgcmV0dXJuICd2aWRlb2NhbSc7XHJcbiAgICAgICAgaWYgKGZpbGUudHlwZS5zdGFydHNXaXRoKCdhdWRpby8nKSkgcmV0dXJuICdhdWRpb3RyYWNrJztcclxuICAgICAgICBpZiAoZmlsZS50eXBlLmluY2x1ZGVzKCdwZGYnKSkgcmV0dXJuICdwaWN0dXJlX2FzX3BkZic7XHJcbiAgICAgICAgaWYgKGZpbGUudHlwZS5pbmNsdWRlcygnd29yZCcpIHx8IGZpbGUudHlwZS5pbmNsdWRlcygnZG9jdW1lbnQnKSkgcmV0dXJuICdkZXNjcmlwdGlvbic7XHJcbiAgICAgICAgaWYgKGZpbGUudHlwZS5pbmNsdWRlcygnZXhjZWwnKSB8fCBmaWxlLnR5cGUuaW5jbHVkZXMoJ3NwcmVhZHNoZWV0JykpIHJldHVybiAnZ3JpZF9vbic7XHJcbiAgICAgICAgcmV0dXJuICdpbnNlcnRfZHJpdmVfZmlsZSc7XHJcbiAgICB9XHJcblxyXG4gICAgZm9ybWF0U2l6ZShieXRlczogbnVtYmVyKTogc3RyaW5nIHtcclxuICAgICAgICBpZiAoYnl0ZXMgPT09IDApIHJldHVybiAnMCBCJztcclxuICAgICAgICBjb25zdCBrID0gMTAyNDtcclxuICAgICAgICBjb25zdCBzaXplcyA9IFsnQicsICdLQicsICdNQicsICdHQiddO1xyXG4gICAgICAgIGNvbnN0IGkgPSBNYXRoLmZsb29yKE1hdGgubG9nKGJ5dGVzKSAvIE1hdGgubG9nKGspKTtcclxuICAgICAgICByZXR1cm4gcGFyc2VGbG9hdCgoYnl0ZXMgLyBNYXRoLnBvdyhrLCBpKSkudG9GaXhlZCgxKSkgKyAnICcgKyBzaXplc1tpXTtcclxuICAgIH1cclxufVxyXG4iXX0=