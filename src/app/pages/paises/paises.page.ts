/**
 * =====================================================================
 *  pages/paises/paises.page.ts · RETO 5 · Otra API: países del mundo
 * ---------------------------------------------------------------------
 *  Reutiliza la MISMA estructura de carpetas que el catálogo:
 *    core/api.config.ts (+ api.secret.ts) → models/pais.model.ts
 *    → services/paises-api.service.ts → esta página.
 *  Y las mismas técnicas: skeleton, error con Reintentar, búsqueda con
 *  debounce y scroll infinito.
 * =====================================================================
 */
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonSearchbar, IonList, IonItem,
  IonThumbnail, IonLabel, IonNote, IonListHeader, IonButton, IonIcon, IonSkeletonText, IonInfiniteScroll,
  IonInfiniteScrollContent, InfiniteScrollCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline, refresh, earth } from 'ionicons/icons';
import { PaisesApiService } from '../../services/paises-api.service';
import { Pais } from '../../models/pais.model';
import { BotonCarritoComponent } from '../../components/boton-carrito/boton-carrito.component';

@Component({
  selector: 'app-paises',
  templateUrl: './paises.page.html',
  styles: [`ion-thumbnail { --border-radius: 8px; width: 64px; height: 44px; background: #EEF4FC; }
            ion-thumbnail img { object-fit: cover; }
            .estado { text-align: center; padding: 40px 20px; color: var(--ion-color-medium); }
            .estado ion-icon { font-size: 56px; }`],
  imports: [DecimalPipe, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonSearchbar, IonList,
    IonItem, IonThumbnail, IonLabel, IonNote, IonListHeader, IonButton, IonIcon, IonSkeletonText, IonInfiniteScroll,
    IonInfiniteScrollContent, BotonCarritoComponent],
})
export class PaisesPage implements OnInit {
  private api = inject(PaisesApiService);

  paises = signal<Pais[]>([]);
  total = signal(0);
  pagina = signal(0);
  hayMas = signal(false);
  texto = signal('');
  cargando = signal(true);
  error = signal<string | null>(null);
  esqueletos = Array.from({ length: 8 });
  hayResultados = computed(() => this.paises().length > 0);

  constructor() { addIcons({ cloudOfflineOutline, refresh, earth }); }

  ngOnInit(): void { this.cargar(); }

  /** (ionInput) del buscador, con debounce de 400 ms */
  alEscribir(evento: CustomEvent): void {
    const t = String(evento.detail.value ?? '').trim();
    this.texto.set(t);
    if (t.length === 0 || t.length >= 2) this.cargar();
  }

  /** Carga desde cero (al entrar, al buscar o al reintentar) */
  async cargar(): Promise<void> {
    const buscado = this.texto();
    this.cargando.set(true);
    this.error.set(null);
    try {
      const r = await this.api.listar(0, buscado);
      if (buscado !== this.texto()) return;                 // respuesta vieja: el usuario ya escribió otra cosa
      this.paises.set(r.data.objects);
      this.total.set(r.data.meta.total);
      this.hayMas.set(r.data.meta.more);
      this.pagina.set(0);
    } catch (e) {
      this.error.set(this.mensajeError(e));
    } finally {
      this.cargando.set(false);
    }
  }

  /** SCROLL INFINITO: siguiente página (offset + 20) */
  async cargarMas(evento: InfiniteScrollCustomEvent): Promise<void> {
    try {
      const siguiente = this.pagina() + 1;
      const r = await this.api.listar(siguiente, this.texto());
      this.paises.update((l) => [...l, ...r.data.objects]);
      this.hayMas.set(r.data.meta.more);
      this.pagina.set(siguiente);
    } catch {
      this.hayMas.set(false);
    } finally {
      evento.target.complete();
    }
  }

  capital(p: Pais): string {
    return p.capitals?.map((c) => c.name).filter(Boolean).join(', ') || 'Sin capital';
  }

  /** Traduce el error HTTP a un mensaje que el usuario entienda */
  private mensajeError(e: unknown): string {
    const status = e instanceof HttpErrorResponse ? e.status : 0;
    if (status === 401) return 'La clave de la API no es válida. Revisa src/app/core/api.secret.ts.';
    if (status === 403) return 'La API rechazó el pedido: autoriza "localhost" en tu clave (restcountries.com → API Keys).';
    if (status === 429) return 'Hiciste demasiados pedidos seguidos. Espera un momento y reintenta.';
    return 'No pudimos conectarnos con REST Countries. Revisa tu internet y que tu clave tenga "localhost" autorizado.';
  }
}
