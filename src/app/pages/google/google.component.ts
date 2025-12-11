import { Component, OnInit } from '@angular/core';
import {SocialLogin} from "@capgo/capacitor-social-login";
import {AppSettings} from "@app/app.settings";
import {Platform} from "@angular/cdk/platform";

@Component({
  selector: 'app-google',
  template: '',
  imports: []
})
export class GoogleComponent  implements OnInit {
  #iosDevice: boolean = false;

  constructor(private platform: Platform) { }

  async ngOnInit() {
      this.#iosDevice = this.platform.IOS; // checking if device is IOS device, as will have to use IOS client id to sign in with Google
      // initialising the Google login
      if (this.#iosDevice) {
          await SocialLogin.initialize({
              google: {
                  iOSClientId: AppSettings.IOS_GOOGLE_CLIENT_ID,
                  mode: 'online',
                  redirectUrl: AppSettings.GOOGLE_REDIRECT
              }
          }).then();
      }
      else {
          await SocialLogin.initialize({
              google: {
                  webClientId: AppSettings.WEB_GOOGLE_CLIENT_ID,
                  mode: 'online',
                  redirectUrl: AppSettings.GOOGLE_REDIRECT
              }
          }).then();
      }
  }
}
