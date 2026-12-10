/**
 * =====================================================================
 *  pages/catalogo/catalogo.page.ts · LISTA con SCROLL INFINITO
 * ---------------------------------------------------------------------
 *  La API tiene ~200 productos. No los pedimos todos de golpe: pedimos
 *  12, y cuando el usuario llega al final de la lista, pedimos 12 más.
 *  Analogía: el buffet que va reponiendo bandejas a medida que se vacían.
 *
 *  La MISMA página sirve para:
 *    /catalogo               → todos los productos
 *    /categoria/smartphones  → solo una categoría (llega "slug" como input)
 *
 *  RETO 1 · Corazón de favoritos en cada tarjeta.
 *  RETO 3 · Filtro por precio máximo con ion-range (desde el menú de ordenar).
 * =====================================================================
 */
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol, IonInfiniteScroll,
  IonInfiniteScrollContent, IonRefresher, IonRefresherContent, IonSkeletonText, IonCard, IonCardContent, IonButton, IonIcon,
  IonChip, IonLabel, IonNote, IonModal, IonRange, ActionSheetController, ToastController, InfiniteScrollCustomEvent, RefresherCustomEvent,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { swapVertical, cloudOfflineOutline, refresh, cash, closeCircle } from 'ionicons/icons';
import { CurrencyPipe } from '@angular/common';
import { ProductosApiService } from '../../services/productos-api.service';
import { CarritoService, precioFinal } from '../../services/carrito.service';
import { FavoritosService } from '../../services/favoritos.service';
import { Orden, ProductoResumen, RespuestaProductos } from '../../models/producto.model';
import { TarjetaProductoComponent } from '../../components/tarjeta-producto/tarjeta-producto.component';
import { BotonCarritoComponent } from '../../components/boton-carrito/boton-carrito.component';

const NOMBRES_ORDEN: Record<Orden, string> = {
  'relevancia': 'Relevancia', 'precio-asc': 'Menor precio', 'precio-desc': 'Mayor precio', 'rating': 'Mejor calificados',
};

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  styleUrls: ['./catalogo.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent, IonGrid, IonRow, IonCol,
    IonInfiniteScroll, IonInfiniteScrollContent, IonRefresher, IonRefresherContent, IonSkeletonText, IonCard,
    IonCardContent, IonButton, IonIcon, IonChip, IonLabel, IonNote, IonModal, IonRange, CurrencyPipe,
    TarjetaProductoComponent, BotonCarritoComponent],
})
export class CatalogoPage implements OnInit {
  private api = inject(ProductosApiService);
  private carrito = inject(CarritoService);
  private hojaAcciones = inject(ActionSheetController);
  private toast = inject(ToastController);
  favoritos = inject(FavoritosService);

  /** Route param: /categoria/:slug (si no viene, es el catálogo completo) */
  slug = input<string>();

  // ---------------- ESTADO de la pantalla ----------------
  productos = signal<ProductoResumen[]>([]);
  total = signal(0);
  pagina = signal(0);
  orden = signal<Orden>('relevancia');
  cargando = signal(true);                    // primera carga (muestra el esqueleto)
  error = signal<string | null>(null);

  /** ¿Quedan productos por pedir? (si ya tenemos todos, se apaga el scroll infinito) */
  hayMas = computed(() => this.productos().length < this.total());
  titulo = computed(() => this.slug() ? this.bonito(this.slug()!) : 'Catálogo');
  nombreOrden = computed(() => NOMBRES_ORDEN[this.orden()]);
  esqueletos = Array.from({ length: 6 });

  // ---------------- RETO 3 · Filtro por precio ----------------
  /** Precio máximo elegido (null = sin filtro) */
  precioMax = signal<number | null>(null);
  filtroAbierto = signal(false);
  /** Tope del ion-range: el producto más caro cargado, redondeado hacia arriba a 100 */
  precioTope = computed(() => Math.max(100, Math.ceil(Math.max(0, ...this.productos().map((p) => precioFinal(p))) / 100) * 100));
  /** Lo que se dibuja: los productos cargados que cumplen el filtro */
  visibles = computed(() => {
    const max = this.precioMax();
    return max === null ? this.productos() : this.productos().filter((p) => precioFinal(p) <= max);
  });

  constructor() { addIcons({ swapVertical, cloudOfflineOutline, refresh, cash, closeCircle }); }

  ngOnInit(): void { this.cargar(); }

  /** Pide una página a la API (según haya categoría o no) */
  private pedir(pagina: number): Promise<RespuestaProductos> {
    return this.slug()
      ? this.api.porCategoria(this.slug()!, pagina, this.orden())
      : this.api.listar(pagina, this.orden());
  }

  /** Carga desde cero (al entrar, al refrescar o al cambiar el orden) */
  async cargar(): Promise<void> {
    this.cargando.set(true);
    this.error.set(null);
    try {
      const r = await this.pedir(0);
      this.productos.set(r.products);
      this.total.set(r.total);
      this.pagina.set(0);
    } catch {
      this.error.set('No pudimos conectarnos con la tienda. Revisa tu internet.');
    } finally {
      this.cargando.set(false);
    }
  }

  /** SCROLL INFINITO: el usuario llegó al final → pedimos la siguiente página y la AGREGAMOS */
  async cargarMas(evento: InfiniteScrollCustomEvent): Promise<void> {
    try {
      const siguiente = this.pagina() + 1;
      const r = await this.pedir(siguiente);
      this.productos.update((lista) => [...lista, ...r.products]);   // agregar al final, no reemplazar
      this.pagina.set(siguiente);
    } catch {
      (await this.toast.create({ message: 'No se pudieron cargar más productos', duration: 1500 })).present();
    } finally {
      evento.target.complete();                                       // "listo, ya puedes volver a avisarme"
    }
  }

  async refrescar(evento: RefresherCustomEvent): Promise<void> {
    await this.cargar();
    evento.target.complete();
  }

  /** ACTION SHEET: menú de opciones que sube desde abajo (como el "Compartir" del celular) */
  async elegirOrden(): Promise<void> {
    const hoja = await this.hojaAcciones.create({
      header: 'Ordenar por',
      buttons: [
        ...(Object.keys(NOMBRES_ORDEN) as Orden[]).map((o) => ({
          text: (o === this.orden() ? '✓ ' : '') + NOMBRES_ORDEN[o],
          handler: () => { this.orden.set(o); this.cargar(); },
        })),
        // RETO 3: desde el mismo menú de ordenar se abre el filtro de precio
        { text: '💲 Precio máximo…', handler: () => { this.filtroAbierto.set(true); } },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await hoja.present();
  }

  /** Recibe el aviso (output) de la tarjeta hija */
  async alAgregar(p: ProductoResumen): Promise<void> {
    this.carrito.agregar(p);
    (await this.toast.create({ message: `🛒 "${p.title}" agregado`, duration: 1200, position: 'top' })).present();
  }

  /** RETO 3 · (ionChange) del ion-range */
  cambiarPrecio(evento: CustomEvent): void {
    const valor = Number(evento.detail.value);
    this.precioMax.set(valor >= this.precioTope() ? null : valor);   // al tope = sin filtro
  }
  quitarFiltro(): void { this.precioMax.set(null); }

  /** RETO 1 · Recibe el aviso (output) del corazón de la tarjeta */
  async alFavorito(p: ProductoResumen): Promise<void> {
    const agregado = this.favoritos.alternar(p);
    (await this.toast.create({ message: agregado ? '❤️ Agregado a favoritos' : 'Quitado de favoritos', duration: 1000, position: 'top' })).present();
  }

  /** "home-decoration" → "Home decoration" */
  private bonito(slug: string): string {
    const t = slug.replace(/-/g, ' ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
}
