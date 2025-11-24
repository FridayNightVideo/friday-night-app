import {Component, ElementRef, EventEmitter, inject, Input, OnInit, Output, ViewChild} from '@angular/core';
import {Router} from '@angular/router';
import {MatCardModule} from '@angular/material/card';
import {MatToolbarModule} from '@angular/material/toolbar';
import {MatFabButton, MatIconButton, MatMiniFabButton} from '@angular/material/button';
import {IonToolbar} from '@ionic/angular/standalone';
import {FormControl, FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatFormField, MatSuffix} from '@angular/material/form-field';
import {MatIcon, MatIconRegistry} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {AuthenticationService} from '@devfu/common';
import {CapacitorScan, CapacitorScanEnabled} from '@app/helpers/barcode.helper';
import {DomSanitizer} from '@angular/platform-browser';
import {debounceTime} from 'rxjs';
import {SocialLogin} from "@capgo/capacitor-social-login";
import {Platform} from '@angular/cdk/platform';

@Component({
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
  imports: [
    MatCardModule,
    MatToolbarModule,
    IonToolbar,
    FormsModule,
    MatFabButton,
    MatFormField,
    MatIcon,
    MatIconButton,
    MatInput,
    MatMiniFabButton,
    MatSuffix,
    ReactiveFormsModule
  ]
})
export class NavbarComponent implements OnInit {
    @Input() currentPage: string = '';
    @Input() displaySearchbar: boolean = false;
    @Input() displayBarcodeScanner: boolean = false;
    @Output() private searchbarValueChange = new EventEmitter<string>();
    @Output() private mediaIDScanned = new EventEmitter<string>();
    protected readonly window = window;
    protected capacitorScanEnabled: boolean = false;
    protected searchControl: FormControl<string> = new FormControl<any>('');
    #isAndroid: boolean = false;
    @ViewChild('searchbar') private searchbar!: ElementRef<HTMLInputElement>;
    constructor(protected router: Router, private auth: AuthenticationService, private platform: Platform) {
        const iconRegistry = inject(MatIconRegistry);
        const sanitizer = inject(DomSanitizer);
        iconRegistry.addSvgIcon('barcode_scanner', sanitizer.bypassSecurityTrustResourceUrl('assets/barcode_scanner.svg'));
    }
    ngOnInit() {
        this.#isAndroid = this.platform.ANDROID;
        if (this.displaySearchbar) {
            if (this.displayBarcodeScanner) {
                CapacitorScanEnabled().then(result => {
                    this.capacitorScanEnabled = result;
                });
            }
            this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(search => {
                this.searchbarValueChange.emit(search);
            });
        }
    }
    navigateToLibrary() {
        if (this.router.url === '/media') {
            location.reload();
        }
        this.router.navigateByUrl('/media').then();
    }
    navigateToLotsView() {
        if (this.router.url === '/lot') {
            location.reload();
        }
        this.router.navigateByUrl('/lot').then();
    }
    addItem() {
        if (this.displaySearchbar) {
            this.router.navigateByUrl(`/${this.currentPage}/create`, {
                state: {
                    searchbarInput: this.searchbar.nativeElement.value
                }
            }).then();
        }
    }
    getSearchToolbarStyling(): string {
        if (this.router.url === '/media') {
            if (this.capacitorScanEnabled) {
                return 'search-toolbar-media-view-with-barcode-scanner'
            }
            else {
                return 'search-toolbar-media-view';
            }
        }
        else {
            return 'search-toolbar';
        }
    }
    getSearchbarStyling(): string {
        if (this.router.url === '/media') {
            if (this.capacitorScanEnabled) {
                return 'searchbar-field-media-view-with-barcode-scanner';
            }
            else {
                return 'searchbar-field-media-view';
            }
        }
        else {
            return 'searchbar-field';
        }
    }
    getAddButtonStyling(): string {
        if (this.router.url === '/media') {
            if (this.capacitorScanEnabled) {
                return 'add-button-with-barcode-scanner';
            }
            else {
                return 'add-button-media-view';
            }
        }
        else {
            return 'add-button';
        }
    }
    logout() {
        SocialLogin.logout({
            provider: 'google'
        }).then(() => {
            this.auth.logout();
            this.router.navigateByUrl('/login').then();
        }).catch(() => {
            if (this.#isAndroid) {
                this.auth.logout();
                this.router.navigateByUrl('/login').then();
            }
        });
    }
    handleKeyUp(event: KeyboardEvent) {
        if (this.displaySearchbar) {
            if (event.key === 'Enter' && event.ctrlKey) {
                this.router.navigateByUrl(`/${this.currentPage}/create`, {
                    state: {
                        searchbarInput: this.searchbar.nativeElement.value
                    }
                }).then();
            }
        }
    }
    resetSearchbar() {
        if (this.displaySearchbar) {
            this.searchControl.reset('');
        }
    }
    focusSearchbar() {
        if (this.displaySearchbar) {
            this.searchbar.nativeElement.focus();
        }
    }
    getSearchbarValue(): string {
        if (this.displaySearchbar) {
          return this.searchControl.value;
        }
        else {
          return '';
        }
    }
    protected async capacitorScan(): Promise<void> {
        const barcodes = await CapacitorScan();
        if (!barcodes?.length) {
            return;
        }
        for (const barcode of barcodes) {
            const data = barcode.displayValue;
            if (data != '') {
                if (data.startsWith('https://assett.ag/a/')) {
                    const assetTagParts = data.split('/');
                    this.mediaIDScanned.emit(assetTagParts[assetTagParts.length-1]);
                } else {
                    this.searchControl.setValue(data);
                }
                break;
            }
        }
        this.searchbar.nativeElement.focus();
    }
}
