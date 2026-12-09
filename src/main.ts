/**
 * =====================================================================
 *  src/main.ts · Arranque de Akaven Catálogo
 * ---------------------------------------------------------------------
 *  Novedad frente a MiTiendita: provideHttpClient() habilita el
 *  "teléfono" de Angular para llamar a una API por internet.
 * =====================================================================
 */
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { RouteReuseStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withComponentInputBinding()),   // los parámetros de la URL llegan a los input()
    provideHttpClient(withFetch()),                       // HttpClient para consumir la API
  ],
}).catch((err) => console.error(err));
