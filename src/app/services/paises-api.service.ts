/**
 * =====================================================================
 *  services/paises-api.service.ts · RETO 5 · Habla con REST Countries
 * ---------------------------------------------------------------------
 *  Misma idea que productos-api.service.ts (HttpClient + firstValueFrom),
 *  con DOS diferencias:
 *   1. Esta API pide una CLAVE. Se envía en la cabecera (header):
 *        Authorization: Bearer rc_live_...
 *   2. La paginación usa "offset" (en DummyJSON se llamaba "skip").
 * =====================================================================
 */
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { PAISES_URL, TAMANO_PAGINA_PAISES } from '../core/api.config';
import { RESTCOUNTRIES_KEY } from '../core/api.secret';
import { RespuestaPaises } from '../models/pais.model';

@Injectable({ providedIn: 'root' })
export class PaisesApiService {
  private http = inject(HttpClient);

  /** La cabecera con la clave: la API rechaza cualquier pedido sin ella */
  private cabeceras = new HttpHeaders({ Authorization: `Bearer ${RESTCOUNTRIES_KEY}` });

  /**
   * GET /countries/v5?limit=20&offset=40&q=peru
   * Sin texto → todos los países por páginas. Con texto → búsqueda.
   */
  listar(pagina = 0, texto = ''): Promise<RespuestaPaises> {
    let params = new HttpParams()
      .set('limit', TAMANO_PAGINA_PAISES)
      .set('offset', pagina * TAMANO_PAGINA_PAISES);       // página 0 → offset 0 · página 1 → offset 20 …
    if (texto) params = params.set('q', texto);
    return firstValueFrom(this.http.get<RespuestaPaises>(PAISES_URL, { headers: this.cabeceras, params }));
  }
}
