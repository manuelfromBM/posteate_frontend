# Contrato de API Posteate — frontend vs. backend real

> **Estado: borrador para discutir con el equipo.**
>
> Versión anterior de este documento: pura especulación desde el frontend
> (mocks + tipos TypeScript), sin mirar el backend. Esta versión ya compara
> eso contra lo que **realmente existe** en `posteate_backend` — su esquema
> SQL (`database/sql/Schema/schema.sql`, `docs/database/schema-v1.md`) y sus
> rutas/DTOs en Go (`internal/modules/*`). El backend no está conectado ni
> desplegado todavía (el frontend sigue funcionando 100% con mocks vía
> `NEXT_PUBLIC_USE_MOCKS`), pero el modelo de datos y buena parte de los
> endpoints ya están escritos — no es una hoja en blanco.
>
> Las tablas y columnas del backend **tampoco son definitivas** — su equipo
> sigue pensando el modelo. Este documento no le pide "constrúyelo así"; le
> muestra dónde el frontend ya construyó algo que no calza con lo que existe
> hoy, para decidir juntos **quién se adapta**: si el frontend ajusta su
> diseño a lo que el backend ya tiene, o si el backend amplía su modelo
> porque el frontend necesita algo real que falta.
>
> Fuente de verdad de cada lado: TypeScript en `apps/web/lib/types/*.ts` para
> el frontend; Go en `internal/modules/*/domain/entities` para el backend.

---

## 1. Convenciones generales

- **Base URL**: `NEXT_PUBLIC_API_BASE_URL`, hoy `http://localhost:8080/api`
  (ver `apps/web/lib/config/env.ts`). El backend monta todo bajo
  `/api/v1/...` (ver `internal/routes`).
- **Formato**: JSON para todo. **Corrección respecto al borrador anterior:**
  el backend real decodifica `POST /posts` como JSON puro
  (`post_controller.go: decodeJSON`), **no** `multipart/form-data`. Las
  imágenes no viajan como archivo — ver §5.2.
- **Envelope de respuesta — ya está decidido en el backend, no es una
  propuesta:**
  - Éxito: `{ "data": ... }` (a veces con `"meta"`, ver paginación abajo).
  - Error: `{ "error": { "code": "...", "message": "..." } }`.
  - El frontend hoy (`apps/web/lib/http/http-client.ts`) sólo mira
    `response.ok` y no desenvuelve `data` ni parsea `error` — **hay que
    adaptar el cliente HTTP** a este envelope real, no al propuesto en la
    versión anterior de este documento (que por suerte coincide en forma).
- **IDs**: el backend usa `BIGINT` (número) como PK real, pero las rutas
  públicas identifican categorías por **slug** (`/categories/:slug`), no por
  id numérico. Ubicaciones y posts sí usan el id numérico en la URL
  (`/posts/:id`, `/locations/:id`). El frontend hoy trata todo como `string`
  opaco — compatible con slugs, pero hay que decidir si tipamos los ids
  numéricos como `string` (más simple) o `number` en el frontend.
- **Fechas**: ISO 8601, sin cambios.
- **Autenticación**: ⚠️ **sigue sin definir.** `o_posts.user_id` es
  `BIGINT NULL` — el esquema ya contempla posts sin dueño, pero no hay nada
  que identifique quién publica. Las rutas de escritura (`POST /posts`,
  `POST /locations`) hoy sólo están protegidas por una API key de
  servidor-a-servidor (`POSTS_WRITE_API_KEY`, header
  `X-Posteate-Write-Key`), **no por sesión de usuario**. Sigue siendo el
  punto más importante a resolver (ver §7, punto 1).
- **Paginación**: `GET /posts` **ya existe y pagina** — query params
  `limit`/`offset` (default 20/0), filtros `category`, `status`, `q`,
  `location`, `attribute[slug]=valor`; responde
  `{ "data": [...], "meta": { "total", "limit", "offset" } }`.

---

## 2. Categorías

Rutas reales (`internal/modules/categories/presentation/http/routes.go`):

| Método | Ruta | Uso |
|---|---|---|
| GET | `/categories` | lista (query `active=true\|false`) |
| GET | `/categories/:slug` | detalle |
| GET | `/categories/:slug/subcategories` | hijos directos |
| GET | `/categories/:slug/attributes` | atributos efectivos (= nuestro "schema") |
| GET | `/categories/tree` | árbol completo (admin) |
| POST/PUT/PATCH/DELETE `/categories...` | gestión (admin, `X-Admin-API-Key`) |
| POST `/categories/category-requests` | proponer categoría nueva |
| POST `/categories/attribute-requests` | proponer atributo nuevo |

### Diferencias con lo que el frontend asume hoy

1. **No es un árbol de 2 niveles fijo.** `o_categories` tiene `parent_id` y
   profundidad arbitraria — el backend ya sembró Compra y venta con 2
   niveles reales de hijos (`docs/database/schema-v1.md`). El frontend
   (`Category.subcategories: Subcategory[]`) asume exactamente 2 niveles.
   **A decidir:** ¿el frontend sigue sólo 2 niveles por ahora (ignora
   nietos), o hay que pedir un endpoint tipo `GET /categories/:slug/tree`
   que devuelva todo el subárbol?
2. **`subcategories` y `attributes` son dos llamadas, no una.** Nuestro
   mock junta todo en un objeto `Category`; el backend requiere
   `GET /:slug/subcategories` + `GET /:slug/attributes` por separado (y sólo
   cuando el usuario ya eligió la categoría padre).
3. **No hay `icon`.** Ni en `o_categories` ni en `metadata` hay nada
   reservado para esto hoy. Sigue siendo pregunta abierta: ¿el backend
   agrega una columna/`metadata.icon`, o el ícono queda 100% en config
   estática del frontend (mapeado por `slug`, ver Apéndice A)?
4. **Sólo las categorías "hoja" aceptan posts** (`allows_posts=true` +
   sin hijos, validado por trigger). Una categoría padre con subcategorías
   nunca es publicable directamente — coincide con la intención del
   frontend, sólo falta reflejarlo explícito (hoy el mock no modela
   categorías intermedias no publicables).

### Atributos / "schema de campos" (§ antes llamado "schema de categoría")

`GET /categories/:slug/attributes` devuelve (`CategoryAttribute`):

```json
{
  "data": [
    {
      "attribute_id": 12,
      "attribute_name": "Precio",
      "attribute_slug": "precio",
      "data_type": "number",
      "is_required": true,
      "is_visible": true,
      "is_filterable": true,
      "config": { "unit": "CLP" },
      "source_category_id": 4
    }
  ]
}
```

**Diferencias clave con `FieldSchema` del frontend:**

- `data_type` real: `text | textarea | number | boolean | date | datetime | select | multiselect | url`.
  **No existe `currency`** — es `number` + algo en `config` (a definir qué
  forma tiene ese `config` para que el frontend sepa "esto se formatea como
  plata").
- Tampoco existen `card-select` / `segmented` / `checkbox-group` como tipos
  de dato — son decisiones de **presentación** del frontend, no tipos. Un
  `data_type: "select"` podría pintarse como dropdown, segmented o cards;
  `multiselect` como checkbox-group. **A decidir:** ¿agregamos una pista de
  presentación en `config` (ej. `config.display: "cards"`), o el frontend
  decide la presentación por su cuenta según el número de `options`?
- `options` (los valores posibles de un `select`/`multiselect`) no aparecen
  en este DTO — habría que confirmar dónde viven (¿dentro de `config` como
  JSON libre? ¿otro endpoint?).
- Nombres de campo son `snake_case` (`attribute_slug`, `is_required`), el
  frontend usa `camelCase` (`key`, `required`) — mapeo directo, sin pérdida,
  pero hay que escribirlo.

---

## 3. Ubicaciones — el cambio más grande

Rutas reales (`internal/modules/locations/presentation/http/routes.go`):

| Método | Ruta | Uso |
|---|---|---|
| GET | `/locations/countries` | lista de países |
| GET | `/locations/countries/:countryCode/divisions?parent_id=&type=` | hijos de una división (drill-down genérico) |
| GET | `/locations/:id` | una ubicación de post (`o_post_locations`) por id |
| POST | `/locations` | crea una ubicación de post (requiere `X-Posteate-Write-Key`) |

**No existe "comuna/sector".** El backend modela geografía como un árbol
genérico `o_countries → o_administrative_division_types → o_administrative_divisions`
(nivel 1 = región, nivel 2 = provincia, nivel 3 = comuna para Chile), ya
sembrado completo: **16 regiones, 56 provincias, 346 comunas**
(`database/sql/seed/geography.sql`). Una publicación sólo puede apuntar a
una **división hoja** (en la práctica, comuna) — no hay ningún nivel por
debajo de comuna en el catálogo.

Esto significa que nuestro `Sector` (con su propio id, nombre y
`lat`/`lng`) **no tiene equivalente en el backend**. Lo más cercano es
`o_post_locations.locality`, que es texto libre, no un catálogo:

```ts
// Lo que el backend modela de verdad (o_post_locations / LocationInput):
interface LocationInput {
  division_id: number;   // comuna (división hoja), obligatorio
  locality?: string;     // texto libre — "sector" sería esto
  street?: string;
  street_number?: string;
  latitude?: number;     // por publicación, no centroide de catálogo
  longitude?: number;
}
```

**Puntos a decidir con el equipo:**

1. ¿Eliminamos el concepto de "sector" del formulario y lo reemplazamos por
   un input de texto libre (`locality`) debajo del dropdown de comuna? Es lo
   que más se parece a lo ya construido.
2. El pin del mapa (lat/lng) **sí tiene dónde vivir** (`o_post_locations.latitude/longitude`)
   y es por publicación, no un centroide fijo — esto valida el diseño
   híbrido mapa+dropdown que ya construimos, sólo que el resultado final no
   se resuelve a un "sectorId" sino que se guarda tal cual junto con
   `division_id` y `locality` libre.
3. **Ubicación y publicación son dos llamadas, no un solo payload.** Hay que
   `POST /locations` primero (obtener `location_id`), y recién después
   `POST /posts` con ese id. Nuestro `PostDraft` hoy junta `comunaId` +
   `sectorId` directo en el mismo objeto que el resto del post.
4. `POST /locations` exige una API key de servidor
   (`POSTS_WRITE_API_KEY`/`X-Posteate-Write-Key`) — **no se puede llamar
   directo desde el navegador** sin exponer la key. Esto bloquea el flujo
   actual tal cual está armado: o el frontend pasa por un endpoint propio
   de Next.js que reenvía con la key (nunca en el cliente), o el backend
   expone esta escritura sin key para tráfico público una vez haya otra
   forma de autenticar/limitar abuso. Importante aclararlo pronto.
5. El árbol de divisiones es genérico (región→provincia→comuna) pero el
   frontend sólo necesita el último nivel para el selector. ¿Pedimos un
   endpoint directo `GET /locations/comunas` (atajo, nivel fijo), o el
   frontend resuelve el drill-down completo con `divisions?parent_id=`
   (3 llamadas encadenadas: país→regiones→provincias→comunas) cada vez que
   abre el formulario?
6. `lat`/`lng` reales por comuna (para centrar el mapa antes de que el
   usuario mueva el pin) no están en el catálogo de divisiones — habría que
   pedirlos aparte o seguir con una tabla estática en el frontend sólo para
   centrar el mapa inicialmente.

---

## 4. Publicaciones

Rutas reales (`internal/modules/posts/presentation/http/routes.go`):

| Método | Ruta | Uso |
|---|---|---|
| POST | `/posts` | crear (requiere `X-Posteate-Write-Key`) |
| GET | `/posts` | listar/feed, paginado y filtrable |
| GET | `/posts/:id` | detalle |
| PUT | `/posts/:id` | reemplazar (requiere key) |
| PATCH | `/posts/:id` | editar parcial (requiere key) |
| DELETE | `/posts/:id` | eliminar (requiere key) |

**Corrección importante respecto al borrador anterior:** estas cinco rutas
**ya existen implementadas**, no son "lo que falta pedir". Lo que falta es
decidir cómo el frontend las consume (auth para saber qué puede editar cada
quién, sobre todo).

### 4.1 `POST /posts` — forma real del body

```json
{
  "category_slug": "compra-venta-electronica",
  "title": "Bicicleta aro 26 en buen estado",
  "description": "...",
  "location": null,
  "location_id": 123,
  "status": "draft",
  "attributes": { "precio": 50000, "condicion": "usado" },
  "images": [
    {
      "storage_key": "posts/abc123/cover.jpg",
      "image_url": "https://cdn.posteate.cl/posts/abc123/cover.jpg",
      "is_cover": true,
      "sort_order": 0,
      "mime_type": "image/jpeg",
      "width": 1200,
      "height": 900
    }
  ]
}
```

**Diferencias clave con el `PostDraft` del frontend:**

1. **`category_slug`, no `category_id`.** Renombrar y confirmar que el
   frontend ya tiene el slug disponible en ese punto (sí lo tiene, viene de
   `GET /categories`).
2. **Las imágenes no se suben acá.** El backend espera que el archivo ya
   esté en algún storage y sólo reciba la referencia
   (`storage_key`/`image_url`/metadata). **Falta por completo definir un
   endpoint de subida** (`POST /uploads` o similar) que reciba el binario y
   devuelva esos campos. Sin eso, el frontend no tiene a quién subirle los
   `File[]` que junta hoy en el paso de fotos.
3. **No existe `expires_at` en el request de creación.** Según
   `docs/database/schema-v1.md`, el backend lo calcula solo: **15 días por
   defecto** para la mayoría de las categorías; para `eventos-actividades`
   intenta parsear una fecha o rango explícito del título/descripción, y si
   es ambiguo cae también a 15 días. **Nuestro paso completo de "¿Hasta
   cuándo debería mantenerse activa? (7/14/30 días, fecha, sin
   vencimiento)" no tiene dónde aterrizar tal cual está.** A decidir:
   - ¿Se elimina esa parte de la UI y confiamos en la lógica automática del
     backend (más simple, pero el usuario pierde control)?
   - ¿O el backend agrega un campo opcional para que el cliente *sugiera*
     una duración, dentro de límites que el servidor valide?
4. **No existe ningún campo de contacto** (WhatsApp/llamada/correo/otro) en
   `Post`/`PostInput`/el esquema SQL. Vacío total. Opciones para discutir:
   perfil de usuario (cuando exista auth) con contacto por defecto, un
   atributo dinámico más (poco natural, es un dato del publicador, no del
   producto), o una columna/tabla nueva dedicada en `o_posts`.
5. **`subcategoryId` no se manda en el post.** La categoría final del post
   ya es la hoja (`category_slug` de la hoja elegida); "categoría" y
   "subcategoría" en el frontend son sólo dos niveles de navegación hacia
   esa hoja, no dos campos separados que viajen juntos.
6. **Proponer categoría nueva es un flujo totalmente aparte, no atado al
   post.** `POST /categories/category-requests` necesita
   `parent_category_id` (numérico) + `name` + `suggested_slug` +
   `description`, y sólo funciona si esa categoría padre tiene
   `allow_user_category_requests=true`. Devuelve `{ id, status: "pending" }`
   — **no crea ni publica nada automáticamente**, y no hay ningún
   "fallback" implícito. Nuestro flujo actual (publicar de inmediato bajo
   `fallbackCategoryId` mientras se revisa la propuesta) **es una decisión
   de producto que el backend hoy no soporta** — habría que:
   a) pedir al usuario que publique igual en la categoría de respaldo
      (una llamada a `POST /posts` normal) y, por separado, mandar la
      propuesta (`POST /categories/category-requests`), sin vincular ambas
      en el backend; o
   b) pedirle al backend que agregue esa relación (guardar en el post qué
      `category_request_id` quedó pendiente, y migrarlo si se aprueba).
7. **`attributes` sigue siendo un bag libre** (`map[string]json.RawMessage`
   en Go) — coincide con el frontend. Falta confirmar si el backend valida
   esas claves contra `get_effective_category_attributes` al recibir el
   post, o si confía en el cliente.
8. **`status`** en el request de creación existe (`draft` por defecto
   probablemente) — a diferencia del frontend, que no modela "borrador":
   siempre publica directo. A decidir si vale la pena ofrecer guardar
   borrador.

### 4.2 Lo que el schema ya prevé y el frontend todavía no toca

`database/sql/Schema/schema.sql` ya tiene tablas para likes
(`o_post_likes`), comentarios (`o_post_comments`), reposts
(`o_post_reposts`), guardados (`o_post_bookmarks`) y postulaciones
(`o_applications`, pensado para la categoría Empleos). Ninguna de estas
tiene todavía un lugar en el frontend — no hace falta diseñarlas ahora, pero
vale la pena que el equipo sepa que la base de datos ya las contempla.

---

## 5. Imágenes — resumen de lo que falta definir

Ya existen límites por categoría en `o_category_settings`
(`min_images`, `max_images`, `require_cover`, `allowed_mime_types`,
`max_image_size_mb`) — eso responde varias preguntas que antes estaban
abiertas. Lo que **falta** es el endpoint de subida en sí: a qué URL se
manda el binario, qué devuelve exactamente (debe calzar con
`PostImageInput`: `storage_key`, `image_url`, `mime_type`, `width`,
`height`, `file_size_bytes`), y si exige la misma `X-Posteate-Write-Key` o
algo distinto pensado para subir desde el navegador.

---

## 6. DTOs — frontend (TypeScript) vs. backend (Go), lado a lado

```ts
// ===== FRONTEND (apps/web/lib/types) =====

type IconKey = "home" | "shopping-bag" | "car" | "briefcase" | "wrench"
  | "party-popper" | "paw-print" | "search" | "tag" | "megaphone"
  | "newspaper" | "sparkles";

interface Category {
  id: string; slug: string; name: string; description: string;
  icon: IconKey; subcategories: Subcategory[]; // no existe en backend
}

type FieldKind = "text" | "textarea" | "number" | "currency" | "date"
  | "select" | "card-select" | "segmented" | "checkbox-group";

interface Comuna { id: string; name: string; lat: number; lng: number; }
interface Sector { id: string; name: string; comunaId: string; lat: number; lng: number; } // no existe en backend

interface PostDraft {
  title: string; description: string;
  categoryId: string; subcategoryId?: string;
  proposedCategory?: ProposedCategory;
  comunaId: string; sectorId?: string;
  attributes: Record<string, string | number | string[] | undefined>;
  images: File[];
  contact?: string;       // no existe en backend
  expiresAt?: string;     // no se envía al backend
}
```

```go
// ===== BACKEND (internal/modules/*/domain/entities) =====

type Category struct {
  ID int64; ParentID *int64; Name string; Slug string
  Description *string; Status string; AllowsPosts bool
  SortOrder int; Metadata json.RawMessage
  // sin Icon, sin Subcategories embebidas
}

type CategoryAttribute struct {
  AttributeID int64; AttributeName, AttributeSlug, DataType string
  IsRequired, IsVisible, IsFilterable, IsEnabled bool
  SortOrder int; Config json.RawMessage; SourceCategoryID int64
  // DataType: text|textarea|number|boolean|date|datetime|select|multiselect|url
  // sin "currency"; sin pistas de presentación fuera de Config
}

type Division struct {
  ID int64; CountryCode string; Type DivisionType
  ParentID *int64; Code, Name, Slug string
  // árbol genérico región→provincia→comuna, sin "sector"
}

type LocationInput struct {
  DivisionID int64; Locality, Street, StreetNumber *string
  Latitude, Longitude *float64
}

type PostInput struct {
  CategorySlug string; UserID *int64
  Title, Description string
  Location *string; LocationID *int64; Status string
  PublishedAt, ExpiresAt *time.Time // ExpiresAt: lo calcula el backend, no viaja en el request HTTP
  Attributes map[string]json.RawMessage
  Images []PostImageInput // referencias, no archivos
  // sin Contact
}

type PostImageInput struct {
  StorageKey, ImageURL string; IsCover bool; SortOrder int
  AltText, MimeType *string; FileSizeBytes *int64; Width, Height *int
}
```

---

## Apéndice A — valores válidos de `icon` (sigue siendo config del frontend)

`home`, `shopping-bag`, `car`, `briefcase`, `wrench`, `party-popper`,
`paw-print`, `search`, `tag`, `megaphone`, `newspaper`, `sparkles`
(mapeados en `apps/web/features/post-form/category-icons.tsx`).

## Apéndice B — `FieldKind` (frontend) → `data_type` (backend)

| `FieldKind` frontend | `data_type` backend | Nota |
|---|---|---|
| `text` | `text` | 1:1 |
| `textarea` | `textarea` | 1:1 |
| `number` | `number` | 1:1 |
| `currency` | `number` | sin tipo propio; necesita una pista en `config` |
| `date` | `date` / `datetime` | backend distingue fecha vs fecha-hora, frontend sólo tiene `date` |
| `select` | `select` | 1:1, pero backend no define `options` en el DTO actual |
| `card-select` | `select` | misma data, otra presentación |
| `segmented` | `select` | misma data, otra presentación |
| `checkbox-group` | `multiselect` | 1:1 en semántica |
| — | `boolean` | el frontend no tiene un `FieldKind` para esto todavía (¿checkbox simple?) |
| — | `url` | el frontend no tiene un `FieldKind` para esto todavía |

---

## 7. Preguntas consolidadas para la reunión

1. **Autenticación / identidad del publicador.** `user_id` ya existe en el
   esquema como nullable — ¿se resuelve ahora o se pospone y por ahora
   cualquiera "es dueño" de cualquier post?
2. **Endpoint de subida de imágenes**: falta por completo. ¿Quién lo
   construye y con qué forma de respuesta?
3. **`expires_at` automático**: ¿el frontend elimina su selector de
   vigencia, o el backend acepta una sugerencia opcional del cliente?
4. **Campo de contacto**: no existe en ningún lado del backend. ¿Dónde
   vive?
5. **"Sector"**: ¿se reemplaza por `locality` libre, o se pide al backend
   un nivel adicional bajo comuna?
6. **Ubicación como recurso aparte**: ¿cómo resolvemos que `POST /locations`
   necesite una API key de servidor si lo va a llamar el navegador?
7. **Flujo de "proponer categoría nueva"**: hoy es async y sin vínculo con
   el post — ¿el frontend publica igual en la categoría de respaldo (dos
   llamadas separadas), o se le pide al backend vincular ambas cosas?
8. **Pista de presentación de campos** (`select` como dropdown vs. cards
   vs. segmented; `currency` vs. `number` simple): ¿va en `config`?
9. **`options` de un campo `select`/`multiselect`**: ¿dónde viajan? No
   aparecen en `CategoryAttribute` tal como está hoy.
10. **Profundidad de categorías**: ¿el frontend se queda en 2 niveles fijos,
    o navegamos el árbol completo?
11. **Validación server-side de `attributes`** contra el schema efectivo de
    la categoría — ¿ya ocurre, se agrega?
12. **Ícono de categoría**: ¿sigue siendo config estática del frontend
    mapeada por `slug`, o se agrega al backend?
