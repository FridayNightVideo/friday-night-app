import {Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AppSettings} from "@devfu/common";
import {AuthenticationService} from "@devfu/common";
import {AppSettingsService} from "@devfu/common";
import {Log} from '@devfu/common';
import {errorDescription} from '@devfu/common';
import {MatCard} from "@angular/material/card";
import {MatFormField} from "@angular/material/form-field";
import {MatInput, MatLabel} from "@angular/material/input";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import {MatButton} from "@angular/material/button";
import {FormsModule} from "@angular/forms";
import {IonContent} from "@ionic/angular/standalone";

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
  ]
})
export class LoginComponent implements OnInit {
    #router = inject(Router);
    #authService = inject(AuthenticationService);
    #activatedRoute = inject(ActivatedRoute);
    #appSettingsService = inject(AppSettingsService);
    loginData = {username: '', password: ''};
    error: any;
    isLoading = false;
    showSessionExpiredMessage = false;
    appSettings!: AppSettings;
    #reloadNeeded = false;

    constructor() {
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
        this.#reloadNeeded = false;
        this.appSettings = this.#appSettingsService.getAppSettings();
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

    ionViewWillEnter() {
      if (this.#reloadNeeded) {
          this.#reloadNeeded = false;
          window.location.reload();
      }
    }

    ionViewWillLeave() {
       this.#reloadNeeded = true;
    }
}
