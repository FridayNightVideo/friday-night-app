import {AfterViewInit, Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AppSettings} from "@app/app.settings";
import {AuthenticationService} from "@devfu/common";
import {Log} from '@devfu/common';
import {errorDescription} from '@devfu/common';
import {MatCard} from "@angular/material/card";
import {MatFormField} from "@angular/material/form-field";
import {MatInput, MatLabel} from "@angular/material/input";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {MatButton} from "@angular/material/button";
import {FormsModule} from "@angular/forms";
import {IonContent} from "@ionic/angular/standalone";
import {SocialLogin} from "@capgo/capacitor-social-login";
import {MatDivider} from "@angular/material/divider";
import {Platform} from "@angular/cdk/platform";

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    styleUrls: ['./login.component.scss'],
  imports: [
    MatCard,
    MatFormField,
    MatLabel,
    MatInput,
    MatProgressSpinner,
    MatButton,
    FormsModule,
    IonContent,
    MatDivider
  ]
})
export class LoginComponent implements OnInit, AfterViewInit {
    #router = inject(Router);
    #authService = inject(AuthenticationService);
    #activatedRoute = inject(ActivatedRoute);
    #isInitialized = false;
    loginData = {username: '', password: ''};
    error: any;
    isLoading = false;
    showSessionExpiredMessage = false;
    #iosDevice: boolean = false;
    #reloadNeeded = false;

    constructor(private platform: Platform) {
        Log.c("LoginComponent created ...");
    }

    onLogin() {
        this.isLoading = true;
        const promise = this.#authService.login(this.loginData.username, this.loginData.password)
            .then(x => {
                Log.d('Logged in!');
                this.#router.navigate(['media']).then();
            }).catch(err => {
                Log.e('There was an error logging in :(');
                this.error = errorDescription(err);
                this.isLoading = false;
                setTimeout(() => {
                    this.error = false;
                }, 5000);
            });
    }

    ngOnInit(): void {
        this.#iosDevice = this.platform.IOS;
        this.#reloadNeeded = false;
        this.#activatedRoute.queryParams.subscribe(queryParams => {
            if (queryParams.hasOwnProperty('session_expired')) {
                if (queryParams['session_expired'] == 'true') {
                    this.showSessionExpiredMessage = true;
                }
            }
            if (queryParams['token']) {
                this.#authService.updateToken(queryParams['token']);
                this.#authService.refreshWhoAmI().then(x => {
                    this.#router.navigate(['media']).then();
                });
                return;
            }
            if (queryParams['csrf_error']) {
                this.error = 'A security error occurred (CSFR Invalid). Please try again.';
            }
        });
        if (this.#authService.isAuthenticated()) {
            Log.d("Login - user is authenticated");
            this.#router.navigate(['media']).then();
            return;
        }
    }

    async ngAfterViewInit(): Promise<void> {
      if (AppSettings.GOOGLE_LOGIN_ENABLED) {
          await this.initializeProviders();
      }
    }

    async initializeProviders(): Promise<void> {
        if (this.#isInitialized) {
            return;
        }
        if (this.#iosDevice) {
            await SocialLogin.initialize({
                google: {
                    iOSClientId: AppSettings.IOS_GOOGLE_CLIENT_ID,
                    mode: 'online',
                    redirectUrl: AppSettings.GOOGLE_REDIRECT
                }
            });
        }
        else {
            await SocialLogin.initialize({
                google: {
                    webClientId: AppSettings.WEB_GOOGLE_CLIENT_ID,
                    mode: 'online',
                    redirectUrl: AppSettings.GOOGLE_REDIRECT
                }
            });
        }
        this.#isInitialized = true;
    }

    async googleLoginButton() {
        this.isLoading = true;
        if (!this.#isInitialized) {
            await this.initializeProviders();
        }
        try {
          const res = await SocialLogin.login({
            provider: 'google',
            options: {
              scopes: ['profile', 'email']
            }
          });
          const googleClientID = this.#iosDevice ? AppSettings.IOS_GOOGLE_CLIENT_ID : AppSettings.WEB_GOOGLE_CLIENT_ID;
          if ('idToken' in res.result) {
            const promise = await this.#authService.login(null, null, true, res.result.idToken, googleClientID)
              .then(x => {
                Log.d('Logged in!');
                this.#router.navigate(['media']).then();
              }).catch(err => {
                Log.e('There was an error logging in :(');
                this.error = errorDescription(err);
                this.isLoading = false;
                setTimeout(() => {
                  this.error = false;
                }, 5000);
              });
          }
          else {
            Log.e('There was an error logging in :(');
            Log.e('Invalid Google Login Response');
          }
        } catch (error) {
          this.isLoading = false;
          if (typeof error === 'object' && error && 'message' in error && typeof error.message === 'string' && error.message.toLowerCase().includes('popup closed')) {
              console.log(error.message);
          }
          else {
            console.log(error);
            setTimeout(() => {
                location.reload();
            }, 3000);
          }
        }
    }

    ionViewWillEnter() {
      if (this.#reloadNeeded) {
          this.#reloadNeeded = false;
          window.location.reload();
      }
    }

    ionViewWillLeave() {
       this.#reloadNeeded = true;
    }

  protected readonly AppSettings = AppSettings;
}
