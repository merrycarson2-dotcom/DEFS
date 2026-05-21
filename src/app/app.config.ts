import { ApplicationConfig, provideBrowserGlobalErrorListeners, LOCALE_ID, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { registerLocaleData } from '@angular/common';
import localeFa from '@angular/common/locales/fa';
import { RTL } from '@progress/kendo-angular-l10n';

import { routes } from './app.routes';

registerLocaleData(localeFa);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: LOCALE_ID, useValue: 'fa-IR' },
    { provide: RTL, useValue: true }
  ]
};
