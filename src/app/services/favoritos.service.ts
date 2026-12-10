/**
 * =====================================================================
 *  services/favoritos.service.ts · RETO 1 · Favoritos
 * ---------------------------------------------------------------------
 *  Igual que el carrito: vive en el celular (signals + Preferences).
 *  Lo usan las tarjetas (corazón) y la pantalla Favoritos.
 * =====================================================================
 */
import { Injectable, computed, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { ProductoResumen } from '../models/producto.model';

const CLAVE = 'micatalogo.favoritos';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly _lista = signal<ProductoResumen[]>([]);
  readonly lista = this._lista.asReadonly();
  readonly cantidad = computed(() => this._lista().length);

  /** Al iniciar: recupera los favoritos guardados */
  async cargar(): Promise<void> {
    const { value } = await Preferences.get({ key: CLAVE });
    if (value) this._lista.set(JSON.parse(value));
  }

  es(id: number): boolean {
    return this._lista().some((p) => p.id === id);
  }

  /** Si ya es favorito lo quita; si no, lo agrega. Devuelve true si quedó como favorito. */
  alternar(producto: ProductoResumen): boolean {
    const yaEsta = this.es(producto.id);
    this._lista.update((l) => (yaEsta ? l.filter((p) => p.id !== producto.id) : [producto, ...l]));
    Preferences.set({ key: CLAVE, value: JSON.stringify(this._lista()) });
    return !yaEsta;
  }
}
