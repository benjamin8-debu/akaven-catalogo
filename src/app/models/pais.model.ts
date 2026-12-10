/**
 * =====================================================================
 *  models/pais.model.ts · RETO 5 · La FORMA de los datos de REST Countries
 * ---------------------------------------------------------------------
 *  Escrito mirando la documentación de la API v5:
 *  https://restcountries.com/docs/countries
 *  Solo declaramos los campos que usamos. Casi todos llevan "?" (opcional)
 *  porque algunos países no tienen capital, por ejemplo.
 * =====================================================================
 */

/** Un país tal como llega dentro de data.objects */
export interface Pais {
  names: { common: string; official?: string };
  capitals?: { name?: string }[];
  flag?: { url_png?: string; url_svg?: string; emoji?: string };
  population?: number;
  region?: string;
  subregion?: string;
  area?: { kilometers?: number };
  codes?: { alpha_2?: string; alpha_3?: string };
  links?: { google_maps?: string };
}

/**
 * Respuesta de la API. Diferencia con DummyJSON: todo viene envuelto en "data",
 * los registros están en data.objects y la paginación en data.meta.
 */
export interface RespuestaPaises {
  data: {
    objects: Pais[];
    meta: {
      total: number;    // cuántos países cumplen la búsqueda
      count: number;    // cuántos vinieron en esta página
      limit: number;
      offset: number;   // desde dónde empieza esta página (como "skip" en DummyJSON)
      more: boolean;    // true = todavía hay más páginas
    };
  };
}
