import {Component, ElementRef, OnInit, ViewChild} from '@angular/core';
import {IonContent, IonHeader} from '@ionic/angular/standalone';
import {NavbarComponent} from '@app/widgets/navbar/navbar.component';
import {MediaService} from '@app/services/media.service';
import {Router} from '@angular/router';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {MatIcon} from '@angular/material/icon';
import {MatCard, MatCardAvatar, MatCardHeader, MatCardSubtitle, MatCardTitle} from '@angular/material/card';
import {MediaView} from '@app/models/media-view.model';
import {MatProgressBar} from '@angular/material/progress-bar';

@Component({
    selector: 'app-media-view',
    templateUrl: './media-view.component.html',
    styleUrls: ['./media-view.component.scss'],
    imports: [
        IonContent,
        IonHeader,
        NavbarComponent,
        FormsModule,
        MatIcon,
        ReactiveFormsModule,
        MatCard,
        MatCardHeader,
        MatCardSubtitle,
        MatCardTitle,
        MatCardAvatar,
        MatProgressBar
    ]
})
export class MediaViewComponent  implements OnInit {
    protected readonly Media = MediaView;
    protected media: MediaView[] = [];
    #clickedClear: boolean = false;
    #page: number = 1;
    #newPage: boolean = false;
    #pageHeights: number[] = [];
    protected loading: boolean = true;
    #numberOfMediaWithFilter: number = 0;
    protected numberOfMedia: number = 0;
    @ViewChild('toolbar') private toolbar!: NavbarComponent;
    @ViewChild('viewpoint') private viewpoint!: ElementRef<HTMLDivElement>;

    constructor(private mediaService: MediaService, protected router: Router) {}

    ngOnInit() {
        this.mediaService.getMediaCount('').subscribe(count => {
            this.#numberOfMediaWithFilter = count;
            this.numberOfMedia = this.#numberOfMediaWithFilter;
        });
        this.mediaService.getMediaForView(this.#page, '').subscribe(mediaEntries => {
            this.media = mediaEntries;
        });
    }
    searchbarValueChanges(search: string) {
        this.loading = true;
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        const query = search.toLowerCase().trim() || '';
        this.mediaService.getMediaCount(query).subscribe(count => {
            this.#numberOfMediaWithFilter = count;
        });
        this.mediaService.getMediaForView(this.#page, query).subscribe(mediaEntries => {
            this.media = mediaEntries;
            this.loading = false;
        });
    }
    viewMediaDetails(current_media: MediaView) {
        if (!this.#clickedClear) {
            this.router.navigateByUrl(`/media/${current_media.id}`).then();
        }
        this.#clickedClear = false;
    }
    viewScroll(event: any) {
        if (this.#page > 1 && event.target.scrollTop < 1 && !this.#newPage) {
            this.#newPage = true;
            this.#page--;
            this.#pageHeights.pop();
            this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue()).subscribe(entries => {
                if (this.#page % 2 == 0) {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1];
                }
                else {
                    this.viewpoint.nativeElement.scrollTop = this.#pageHeights[this.#page-1]-50;
                }
                this.media = entries;
                this.#newPage = false;
            });
        }
        const limit = event.target.scrollHeight-event.target.scrollTop-event.target.offsetHeight;
        if (limit < 1 && !this.#newPage) {
            this.#newPage = true;
            if (this.#page*15 < this.#numberOfMediaWithFilter) {
                if (this.#pageHeights.length == 0) {
                    this.#pageHeights.push(event.target.scrollHeight);
                }
                else {
                    this.#pageHeights.push(event.target.scrollHeight-this.#pageHeights[this.#page-2]);
                }
                this.mediaService.getMediaForView(this.#page, this.toolbar.getSearchbarValue()).subscribe(entries => {
                    if (this.#page > 1) {
                        if (this.#page % 2 == 0) {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2]+50;
                        }
                        else {
                            this.viewpoint.nativeElement.scrollTop = event.target.scrollTop-this.#pageHeights[this.#page-2];
                        }
                    }
                    this.media = entries;
                    this.#newPage = false;
                });
                this.#page++;
            }
            else {
                this.#newPage = false;
            }
        }
    }
    ionViewWillEnter() {
        if (this.router.url === '/dashboard') {
            this.router.navigateByUrl('/media').then();
        }
        this.#page = 1;
        this.#newPage = false;
        this.#pageHeights = [];
        this.viewpoint.nativeElement.scrollTop = 0;
        this.#numberOfMediaWithFilter = 0;
        this.numberOfMedia = 0;
        this.toolbar.resetSearchbar();
        this.toolbar.focusSearchbar();
        this.mediaService.getMediaCount('').subscribe(count => {
            this.#numberOfMediaWithFilter = count;
            this.numberOfMedia = this.#numberOfMediaWithFilter;
        });
        this.mediaService.getMediaForView(this.#page, '').subscribe(mediaEntries => {
            this.media = mediaEntries;
        });
    }
}
