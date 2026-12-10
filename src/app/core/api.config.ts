/**
 * core/api.config.ts · Dirección de la API en UN solo lugar
 * Si mañana cambias de servidor, solo cambias esta línea.
 * DummyJSON: API pública y gratuita de pruebas (productos, categorías, carritos…).
 * Documentación: https://dummyjson.com/docs/products
 */
export const API_URL = 'https://dummyjson.com';

/** Cuántos productos pedimos por "página" (para el scroll infinito) */
export const TAMANO_PAGINA = 12;

/* =====================================================================
 *  RETO 5 · Otra API: REST Countries (países)
 *  Documentación: https://restcountries.com/docs/countries
 *  La CLAVE no va aquí: está en api.secret.ts (ese archivo NO se sube a GitHub).
 * ===================================================================== */
export const PAISES_URL = 'https://api.restcountries.com/countries/v5';

/** Cuántos países pedimos por página (la API acepta de 1 a 100) */
export const TAMANO_PAGINA_PAISES = 20;
