/**
 * =====================================================================
 *  pages/ofertas/ofertas.page.ts · RETO 2 · Ofertas (descuento ≥ 15 %)
 * ---------------------------------------------------------------------
 *  Hecha con la "receta" 14.3 de la guía: método nuevo en el servicio,
 *  ruta, opción en el menú y reutilizar <app-tarjeta-producto>.
 * =====================================================================
 */
import { Component, OnInit, inject, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol,
  IonSkeletonText, IonCard, IonCardContent, IonButton, IonIcon, IonNote, IonRefresher, IonRefresherContent,
  ToastController, RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, refresh, flame } from 'ionicons/icons';
import { ProductosApiService } from '../../services/productos-api.service';
import { CarritoService } from '../../services/carrito.service';
import { FavoritosService } from '../../services/favoritos.service';
import { ProductoResumen } from '../../models/producto.model';
import { TarjetaProductoComponent } from '../../components/tarjeta-producto/tarjeta-producto.component';
import { BotonCarritoComponent } from '../../components/boton-carrito/boton-carrito.component';

@Component({
  selector: 'app-ofertas',
  templateUrl: './ofertas.page.html',
  styleUrls: ['../catalogo/catalogo.page.scss'],          // mismo diseño que el catálogo
  imports: [IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol,
    IonSkeletonText, IonCard, IonCardContent, IonButton, IonIcon, IonNote, IonRefresher, IonRefresherContent,
    TarjetaProductoComponent, BotonCarritoComponent],
})
export class OfertasPage implements OnInit {
  private api = inject(ProductosApiService);
  private carrito = inject(CarritoService);
  private toast = inject(ToastController);
  favoritos = inject(FavoritosService);

  productos = signal<ProductoResumen[]>([]);
  cargando = signal(true);
  error = signal(false);
  esqueletos = Array.from({ length: 6 });

  constructor() { addIcons({ cloudOfflineOutline, refresh, flame }); }

  ngOnInit(): void { this.cargar(); }

  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(false);
    try {
      this.productos.set(await this.api.ofertas(15));
    } catch {
      this.error.set(true);
    } finally {
      this.cargando.set(false);
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    evento.target.complete();
  }

  async alAgregar(p: ProductoResumen): Promise<void> {
    this.carrito.agregar(p);
    (await this.toast.create({ message: `🛒 "${p.title}" agregado`, duration: 1200, position: 'top' })).present();
  }

  async alFavorito(p: ProductoResumen): Promise<void> {
    const agregado = this.favoritos.alternar(p);
    (await this.toast.create({ message: agregado ? '❤️ Agregado a favoritos' : 'Quitado de favoritos', duration: 1000, position: 'top' })).present();
  }
}
