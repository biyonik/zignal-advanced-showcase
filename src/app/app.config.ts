import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { MaterialUIAdapter, provideUIAdapter } from '@biyonik/zignal';
import { provideZignalMaterial } from '@biyonik/zignal/material';
import { provideNativeDateAdapter } from '@angular/material/core';

import { routes } from './app.routes';

// Material adapter with configuration
const materialAdapter = new MaterialUIAdapter({
  appearance: 'outline',
  color: 'primary',
  floatLabel: 'auto',
  subscriptSizing: 'dynamic'
});

// Register all Material components
provideZignalMaterial(materialAdapter);

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideAnimations(),
    provideNativeDateAdapter(),
    provideUIAdapter(materialAdapter)
  ]
};
