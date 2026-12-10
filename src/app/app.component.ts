/**
 * =====================================================================
 *  app.component.ts · MENÚ LATERAL (side menu) + SPLIT PANE
 * ---------------------------------------------------------------------
 *  <ion-split-pane>  → en celular el menú se ESCONDE (se abre con ☰ o
 *                      deslizando desde el borde izquierdo); en tablet o
 *                      PC se queda FIJO a la izquierda. Una sola línea
 *                      hace la app "responsive".
 *  <ion-menu>        → el panel del menú. contentId dice qué contenido
 *                      se desplaza cuando el menú se abre.
 *  <ion-menu-toggle> → al tocar una opción, el menú se cierra solo.
 *  Analogía: el menú es el ascensor del edificio; cada opción es un piso.
 *  Equivalente Android: Navigation Drawer.
 *
 *  Las categorías NO están escritas a mano: se piden a la API al iniciar.
 * =====================================================================
 */
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent, IonList, IonListHeader, IonMenuToggle,
  IonItem, IonIcon, IonLabel, IonNote, IonSkeletonText, IonRouterOutlet, IonBadge,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { grid, search, informationCircle, pricetag, cart, alertCircle, flame, heart, earth } from 'ionicons/icons';
import { ProductosApiService } from './services/productos-api.service';
import { CarritoService } from './services/carrito.service';
import { CarritoModalService } from './services/carrito-modal.service';
import { FavoritosService } from './services/favoritos.service';
import { Categoria } from './models/producto.model';
import { SplashComponent } from './components/splash/splash.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [RouterLink, RouterLinkActive, IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar, IonContent,
    IonList, IonListHeader, IonMenuToggle, IonItem, IonIcon, IonLabel, IonNote, IonSkeletonText, IonRouterOutlet, IonBadge, SplashComponent],
})
export class AppComponent {
  private api = inject(ProductosApiService);
  carrito = inject(CarritoService);
  modalCarrito = inject(CarritoModalService);
  favoritos = inject(FavoritosService);

  /** Opciones fijas del menú */
  paginas = [
    { titulo: 'Catálogo', url: '/catalogo', icono: 'grid' },
    { titulo: 'Buscar', url: '/buscar', icono: 'search' },
    { titulo: 'Ofertas', url: '/ofertas', icono: 'flame' },          // reto 2
    { titulo: 'Favoritos', url: '/favoritos', icono: 'heart' },      // reto 1
    { titulo: 'Países', url: '/paises', icono: 'earth' },            // reto 5
    { titulo: 'Acerca de', url: '/acerca', icono: 'information-circle' },
  ];

  /** Categorías que llegan de la API (null = todavía cargando) */
  categorias = signal<Categoria[] | null>(null);
  errorCategorias = signal(false);

  constructor() {
    addIcons({ grid, search, informationCircle, pricetag, cart, alertCircle, flame, heart, earth });
    this.carrito.cargar();
    this.favoritos.cargar();
    this.cargarCategorias();
  }

  async cargarCategorias(): Promise<void> {
    try {
      this.categorias.set(await this.api.categorias());
    } catch {
      this.errorCategorias.set(true);
      this.categorias.set([]);
    }
  }
}
