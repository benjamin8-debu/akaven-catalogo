# Akaven Catálogo · App que consume una API (sesión maratón 2)

Tienda de práctica con **Ionic + Angular + Capacitor** que consume la API pública **DummyJSON** (`https://dummyjson.com`).
Practica: `HttpClient` (GET y POST), menú lateral con split pane, scroll infinito, skeletons, action sheet, popover,
segmentos, acordeones, modal tipo hoja y componentes reutilizables con `input()` / `output()`.

```bash
npm install
ionic serve                              # navegador (necesita internet: los datos vienen de la API)
ionic cap run android -l --external      # en tu celular por USB con recarga automática
```


## Retos (punto 15 de la guía)

| Reto | Dónde está |
|---|---|
| 1. Favoritos | `services/favoritos.service.ts`, corazón en `components/tarjeta-producto`, pantalla `pages/favoritos` |
| 2. Ofertas (descuento ≥ 15 %) | `ofertas()` en `services/productos-api.service.ts`, pantalla `pages/ofertas` |
| 3. Filtro por precio (`ion-range`) | Catálogo → Ordenar → "Precio máximo…" (`pages/catalogo`) |
| 4. Compartir nativo (`@capacitor/share`) | `compartir()` en `pages/detalle/detalle.page.ts` |
| 5. Otra API: REST Countries | `core/api.config.ts`, `models/pais.model.ts`, `services/paises-api.service.ts`, `pages/paises` |

### Clave de REST Countries (reto 5)

La clave **no se sube a GitHub**. Si clonas el proyecto en otra PC:

```bash
cp src/app/core/api.secret.example.ts src/app/core/api.secret.ts
# luego pega tu clave rc_live_... dentro de api.secret.ts
```

En https://restcountries.com/api-keys agrega `localhost` como hostname permitido de tu clave
(sirve para `ionic serve` y para la app en Android).
