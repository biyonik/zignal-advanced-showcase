import { MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { BaseMatField } from '../base-mat-field';
import * as i0 from "@angular/core";
export declare class ZgMatChipsComponent extends BaseMatField<any[]> {
    readonly separatorKeysCodes: number[];
    /**
     * TR: Tüm seçenekleri computed olarak çeker.
     */
    readonly allOptions: import("@angular/core").Signal<import("@biyonik/zignal").SelectOption<any>[]>;
    /**
     * TR: Seçili olan değerlerin etiketlerini (label) bulur.
     */
    readonly selectedOptions: import("@angular/core").Signal<import("@biyonik/zignal").SelectOption<any>[]>;
    /**
     * TR: Henüz seçilmemiş olan seçenekleri listeler (Autocomplete için).
     */
    readonly remainingOptions: import("@angular/core").Signal<import("@biyonik/zignal").SelectOption<any>[]>;
    /**
     * TR: Listeden bir değer çıkarır.
     */
    remove(value: any): void;
    /**
     * TR: Autocomplete listesinden seçim yapıldığında çalışır.
     */
    selected(event: MatAutocompleteSelectedEvent): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<ZgMatChipsComponent, never>;
    static ɵcmp: i0.ɵɵComponentDeclaration<ZgMatChipsComponent, "zg-mat-chips", never, {}, {}, never, never, true, never>;
}
