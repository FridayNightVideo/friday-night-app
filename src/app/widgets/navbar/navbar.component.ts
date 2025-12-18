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
        // adding barcode scanner icon for button
        const iconRegistry = inject(MatIconRegistry);
        const sanitizer = inject(DomSanitizer);
        iconRegistry.addSvgIcon('barcode_scanner', sanitizer.bypassSecurityTrustResourceUrl('assets/barcode_scanner.svg'));
    }
    ngOnInit() {
        this.#isAndroid = this.platform.ANDROID; // checking if device being used is Android, which is needed, as logout performs slightly differently for Android devices
        // if searchbar is displayed is navbar, which identifies lot and media view pages from other pages)
        if (this.displaySearchbar) {
            // if barcode scanner is meant to be displayed on navbar
            if (this.displayBarcodeScanner) {
                // checking if barcode scanner is available on device and setting the flag, where the button won't be displayed if barcode scanning is unavailable
                CapacitorScanEnabled().then(result => {
                    this.capacitorScanEnabled = result;
                });
            }
            // if searchbar value changes, however has debounce of 300ms to allow for less loading of media or lots while the user is still typing in the search bar
            this.searchControl.valueChanges.pipe(debounceTime(300)).subscribe(search => {
                this.searchbarValueChange.emit(search); // emitting the search string to the component, the navbar is on
            });
        }
    }
    navigateToLibrary() {
        if (this.router.url === '/media') {
            location.reload(); // reload page if user is already on the page that this function takes them to, allowing a refresh without having the click the refresh button
        }
        this.router.navigateByUrl('/media').then();
    }
    navigateToLotsView() {
        if (this.router.url === '/lot') {
            location.reload(); // reload page if user is already on the page that this function takes them to, allowing a refresh without having the click the refresh button
        }
        this.router.navigateByUrl('/lot').then();
    }
    addItem() {
        // if add button is displayed, navigate to relevant data entry page, sending as a query parameter, the searchbar's value as that is used to automatically fill a field in the data entry pages
        if (this.displaySearchbar) {
            this.router.navigateByUrl(`/${this.currentPage}/create`, {
                state: {
                    searchbarInput: this.searchbar.nativeElement.value
                }
            }).then();
        }
    }

    // styling for the searchbar toolbar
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

    // styling for the searchbar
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

    // styling for the add button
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

    // actions to be carried out to reset user when logout occurs
    logoutActions() {
        this.auth.logout(); // logging out of the app
        // loop to delete all printers saved in localStorage when user logouts
        for (let i = 0; i < Number(localStorage.getItem('numberOfPrinters')); i++) {
            let currentPrinterName: string | null = localStorage.getItem('printer'+(i+1).toString()); // get printer's name
            if (currentPrinterName) {
                let currentPrinterEndpoint: string | null = localStorage.getItem(currentPrinterName); // get printer's api endpoint
                if (currentPrinterEndpoint) {
                    localStorage.removeItem(currentPrinterName);
                }
            }
            localStorage.removeItem('printer'+(i+1).toString());
        }
        // deleting other printer management keys, when user logouts
        localStorage.removeItem('numberOfPrinters');
        localStorage.removeItem('currentPrinter');
        this.router.navigateByUrl('/login').then(); // navigating back to the login page
    }

    logout() {
        // Logging out any Google Accounts that are logged in
        SocialLogin.logout({
            provider: 'google'
        }).then(() => {
            this.logoutActions(); // resetting user's details upon logging out
        }).catch(() => {
            // ensuring user is still logging out the same way on Android, as error was occurring when user was not logged into a Google Account on their phone
            if (this.#isAndroid) {
                this.logoutActions(); // resetting user's details upon logging out
            }
        });
    }
    handleKeyUp(event: KeyboardEvent) {
        // if search bar is displayed, allowing keyboard shortcut that simulates the add button
        if (this.displaySearchbar) {
            // ctrl+enter keyboard shortcut
            if (event.key === 'Enter' && event.ctrlKey) {
                // simulating clicking the add button
                this.router.navigateByUrl(`/${this.currentPage}/create`, {
                    state: {
                        searchbarInput: this.searchbar.nativeElement.value
                    }
                }).then();
            }
        }
    }

    // resetting the value of the search bar
    resetSearchbar() {
        if (this.displaySearchbar) {
            this.searchControl.reset('');
        }
    }

    // setting focus to the searchbar
    focusSearchbar() {
        if (this.displaySearchbar) {
            this.searchbar.nativeElement.focus();
        }
    }

    // returning the current string in the search bar
    getSearchbarValue(): string {
        if (this.displaySearchbar) {
          return this.searchControl.value;
        }
        else {
          return '';
        }
    }

    // barcode or qr-code scanning function
    protected async capacitorScan(): Promise<void> {
        const barcodes = await CapacitorScan(); // scanning barcodes or qr-codes
        if (!barcodes?.length) {
            return; // return nothing if no barcodes or qr-code were found
        }
        // looping through array of barcodes or qr-codes found
        for (const barcode of barcodes) {
            const data = barcode.displayValue; // getting the barcode string value
            if (data != '') {
                // if barcode or qr-code is not empty, check if it starts with url for asset tag, which indicates it is one of the asset tag qr-codes
                if (data.startsWith('https://assett.ag/a/')) {
                    const assetTagParts = data.split('/'); // split the barcode by '/', so the base64 asset tag string can be extracted
                    this.mediaIDScanned.emit(assetTagParts[assetTagParts.length-1]); // returning the base64 string asset tag, which is the last substring after splitting the barcode by '/'.
                } else {
                    this.searchControl.setValue(data); // setting the value of the searchbar to the code found, as it is likely a barcode over a qr-code
                }
                break; // breaking loop because a barcode or qr-code has been found
            }
        }
        this.searchbar.nativeElement.focus(); // focusing searchbar after scanning has been completed
    }
}
