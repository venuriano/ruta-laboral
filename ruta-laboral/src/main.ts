import 'zone.js';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { Capacitor } from '@capacitor/core';
import { defineCustomElements } from 'jeep-sqlite/loader';

async function start(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    defineCustomElements(window);
    const jeep = document.createElement('jeep-sqlite');
    jeep.setAttribute('wasmpath', 'assets');
    document.body.appendChild(jeep);
    await customElements.whenDefined('jeep-sqlite');
  }
  await platformBrowserDynamic().bootstrapModule(AppModule);
}
start().catch((error) => {
  console.error(error);
  document.body.textContent = 'No se pudo iniciar Ruta Laboral. Recarga la aplicación.';
});
