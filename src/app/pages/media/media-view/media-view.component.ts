import {Component, OnInit, ViewChild} from '@angular/core';
import {
  IonButton,
  IonButtons,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonRow,
  IonSearchbar, IonToolbar
} from '@ionic/angular/standalone';
import {NavbarComponent} from '../../../widgets/navbar/navbar.component';
import {NgForOf} from '@angular/common';
import {MediaService} from '../../../services/media.service';
import {Media} from '../../../models/media.model';
import {Router} from '@angular/router';

@Component({
  selector: 'app-media-view',
  templateUrl: './media-view.component.html',
  styleUrls: ['./media-view.component.scss'],
  imports: [
    IonContent,
    IonHeader,
    NavbarComponent,
    IonButton,
    IonButtons,
    IonCol,
    IonGrid,
    IonRow,
    IonSearchbar,
    IonToolbar,
    NgForOf
  ]
})
export class MediaViewComponent  implements OnInit {

  media: Media[] = [];
  public results = [...this.media];
  @ViewChild(IonSearchbar) searchbar!: IonSearchbar;

  constructor(private mediaService: MediaService, protected router: Router) { }

  ngOnInit() {
    this.mediaService.getParents().subscribe(media_entries => {
      this.media = media_entries;
      this.results = this.media;
    })
  }
  addMedia() {
    this.router.navigateByUrl('/media/create').then();
  }
  handleInput(event: Event) {
    const target = event.target as HTMLIonSearchbarElement;
    const query = target.value?.toLowerCase().trim().split(" ").join("") || '';
    this.results = this.media.filter((m) => m.title.toLowerCase().trim().split(" ").join("").includes(query));
  }
  ionViewWillEnter() {
    if (this.router.url === '/dashboard') {
      this.router.navigateByUrl('/media').then();
    }
    this.searchbar.setFocus().then();
    this.mediaService.getParents().subscribe(media_entries => {
      this.media = media_entries;
      this.results = this.media;
    })
  }

  protected readonly Media = Media;
}
