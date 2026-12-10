/**
 * =====================================================================
 *  pages/favoritos/favoritos.page.ts · RETO 1 · Mis favoritos
 * ---------------------------------------------------------------------
 *  No llama a la API: muestra lo que FavoritosService guardó en el
 *  celular (Preferences). Reutiliza <app-tarjeta-producto>.
 * =====================================================================
 */
import { Component, inject } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol, IonIcon, IonNote,
  ToastController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { heartOutline } from 'ionicons/icons';
import { CarritoService } from '../../services/carrito.service';
import { FavoritosService } from '../../services/favoritos.service';
import { ProductoResumen } from '../../models/producto.model';
import { TarjetaProductoComponent } from '../../components/tarjeta-producto/tarjeta-producto.component';
import { BotonCarritoComponent } from '../../components/boton-carrito/boton-carrito.component';

@Component({
  selector: 'app-favoritos',
  template: `
    <ion-header>
      <ion-toolbar color="secondary">
        <ion-buttons slot="start"><ion-menu-button></ion-menu-button></ion-buttons>
        <ion-title>Favoritos</ion-title>
        <app-boton-carrito slot="end" />
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="barra"><ion-note>{{ favoritos.cantidad() }} guardados en este celular</ion-note></div>
      <ion-grid>
        <ion-row>
          @for (p of favoritos.lista(); track p.id) {
            <ion-col size="6" size-md="4" size-lg="3">
              <!-- Aquí el corazón siempre está lleno: tocarlo lo quita de la lista -->
              <app-tarjeta-producto [producto]="p" [esFavorito]="true"
                                    (agregar)="alAgregar($event)" (favorito)="favoritos.alternar($event)" />
            </ion-col>
          } @empty {
            <ion-col size="12">
              <div class="estado"><ion-icon name="heart-outline"></ion-icon><p>Aún no tienes favoritos. Toca el ♡ de un producto para guardarlo aquí.</p></div>
            </ion-col>
          }
        </ion-row>
      </ion-grid>
    </ion-content>`,
  styleUrls: ['../catalogo/catalogo.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol, IonIcon, IonNote,
    TarjetaProductoComponent, BotonCarritoComponent],
})
export class FavoritosPage {
  favoritos = inject(FavoritosService);
  private carrito = inject(CarritoService);
  private toast = inject(ToastController);

  constructor() { addIcons({ heartOutline }); }

  async alAgregar(p: ProductoResumen): Promise<void> {
    this.carrito.agregar(p);
    (await this.toast.create({ message: `🛒 "${p.title}" agregado`, duration: 1200, position: 'top' })).present();
  }
}
