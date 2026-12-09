/**
 * =====================================================================
 *  app.routes.ts · Mapa de Akaven Catálogo
 * ---------------------------------------------------------------------
 *  Esta vez NO hay pestañas: la navegación principal es un MENÚ LATERAL
 *  (app.component.ts). Cada opción del menú lleva a una de estas rutas.
 *
 *  /catalogo                 → todos los productos
 *  /categoria/smartphones    → la MISMA pantalla, filtrada por categoría (route param)
 *  /buscar?q=phone           → búsqueda (query param: la búsqueda queda en la URL)
 *  /producto/5               → detalle del producto 5
 *  /acerca                   → información de la app y de la API
 * =====================================================================
 */
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo', loadComponent: () => import('./pages/catalogo/catalogo.page').then((m) => m.CatalogoPage) },
  // Reutilizamos CatalogoPage: si llega "slug", muestra solo esa categoría
  { path: 'categoria/:slug', loadComponent: () => import('./pages/catalogo/catalogo.page').then((m) => m.CatalogoPage) },
  { path: 'buscar', loadComponent: () => import('./pages/buscar/buscar.page').then((m) => m.BuscarPage) },
  { path: 'producto/:id', loadComponent: () => import('./pages/detalle/detalle.page').then((m) => m.DetallePage) },
  { path: 'acerca', loadComponent: () => import('./pages/acerca/acerca.page').then((m) => m.AcercaPage) },
  { path: '**', redirectTo: 'catalogo' },
];
