/**
 * =====================================================================
 *  components/tarjeta-producto · Componente REUTILIZABLE con input y output
 * ---------------------------------------------------------------------
 *  Uso:  <app-tarjeta-producto [producto]="p" (agregar)="alAgregar($event)"
 *                              [esFavorito]="..." (favorito)="alFavorito($event)" />
 *    input()  → datos que BAJAN del padre al hijo (el producto a mostrar)
 *    output() → avisos que SUBEN del hijo al padre ("tocaron Agregar")
 *  Analogía: la tarjeta es un empleado: recibe la mercadería (input) y
 *  cuando un cliente pide algo, avisa al jefe (output); el jefe decide.
 * =====================================================================
 */
import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { IonCard, IonCardContent, IonButton, IonIcon, IonBadge, IonImg } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cartOutline, heart, heartOutline } from 'ionicons/icons';
import { ProductoResumen } from '../../models/producto.model';
import { precioFinal } from '../../services/carrito.service';
import { EstrellasComponent } from '../estrellas/estrellas.component';

@Component({
  selector: 'app-tarjeta-producto',
  templateUrl: './tarjeta-producto.component.html',
  styleUrls: ['./tarjeta-producto.component.scss'],
  imports: [CurrencyPipe, RouterLink, IonCard, IonCardContent, IonButton, IonIcon, IonBadge, IonImg, EstrellasComponent],
})
export class TarjetaProductoComponent {
  producto = input.required<ProductoResumen>();
  agregar = output<ProductoResumen>();
  /** RETO 1 · ¿Está en favoritos? (lo decide el padre) */
  esFavorito = input(false);
  /** RETO 1 · output nuevo: avisa "tocaron el corazón" */
  favorito = output<ProductoResumen>();
  precioFinal = precioFinal;                 // para usar la función en el HTML

  constructor() { addIcons({ cartOutline, heart, heartOutline }); }

  alTocarAgregar(): void {
    this.agregar.emit(this.producto());      // ¡aviso al padre!
  }

  alTocarCorazon(evento: Event): void {
    evento.stopPropagation();                // que no abra el detalle (la foto es un enlace)
    this.favorito.emit(this.producto());
  }
}
