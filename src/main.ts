import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';

import { routes } from '@app/app.routes';
import { AppComponent } from '@app/app.component';

import { MultiService } from '@app/services/multi.service';
import { TokenInterceptor } from '@devfu/common';
import { JWTInterceptor } from '@devfu/common';
import { PaginatorIntl } from '@devfu/common';
import { AppSettingsService } from '@devfu/common';
import { LOCALE_ID } from '@angular/core';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { ScriptService } from '@devfu/common';
import { UserService } from '@devfu/common';
import { provideDevfuTransloco } from '@devfu/common';
import { importProvidersFrom } from '@angular/core';
import { MatNativeDateModule } from '@angular/material/core';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import {provideAnimations} from '@angular/platform-browser/animations';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {providePrimeNG} from 'primeng/config';
import customPreset from '@app/helpers/primeng-preset.helper';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    AppSettingsService.forRoot(),
    JWTInterceptor.forRoot(),
    MultiService,
    PaginatorIntl.forRoot(),
    ScriptService,
    TokenInterceptor.forRoot(),
    UserService,
    importProvidersFrom(MatNativeDateModule),
    provideDevfuTransloco(),
    provideHttpClient(withInterceptorsFromDi()),
    provideAnimations(),
    {provide: LOCALE_ID, useValue: 'en-AU'},
    {provide: MAT_DATE_LOCALE, useValue: 'en-AU'},
    {provide: MAT_SNACK_BAR_DEFAULT_OPTIONS, useValue: {duration: 3000}},
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: customPreset
      }
    })
  ],
});
