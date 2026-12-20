# Reporte: merge de `feature/formulario` en `master`

Fecha: 2026-12-20
Estado: conflictos resueltos y cambios en el stage. **No hay commit todavía.**

## Resumen

- Los 7 archivos en conflicto quedaron resueltos.
- El formulario de publicación funciona en **`/publish`** (con mocks).
- `next build` y lint pasan.
- Arreglé `startweb.command`, que no levantaba la web.

## Estructura elegida

Las ramas tenían estructuras distintas:

| | `master` | `feature/formulario` |
|---|---|---|
| Código | `apps/web/src/` | `apps/web/features/` y `apps/web/lib/` en la raíz |
| Alias `@/` | `./src/*` | `./*` |

Mantuve la de `master`, que es la documentada en `docs/IA/architecture.md`, y moví el código de la rama:

| Antes (rama) | Ahora |
|---|---|
| `features/post-form/` | `src/features/post-form/` |
| `lib/` | `src/lib/` (los imports `@/lib/...` no cambian) |
| `features/post-detail/` | `src/features/published-post/` (renombrado porque `master` ya tiene `src/features/post-detail`) |
| `app/publicar/page.tsx` | Eliminado. El formulario ahora está en `app/publish/page.tsx` |

## Archivos en conflicto

| Archivo | Resolución |
|---|---|
| `apps/web/app/layout.tsx` | Versión de `master` (`SiteHeader`, `lang="es-CL"`, metadata). |
| `apps/web/tsconfig.json` | Versión de `master` (`@/*` → `./src/*`). |
| `apps/web/next.config.js` | Combina ambos lados: rewrites de auth e imágenes de `master`, más el `allowedDevOrigins` (ngrok) de la rama. |
| `apps/web/package.json` | Versión de `master` (versiones desde el `catalog:`) más las dependencias de la rama: `leaflet`, `react-leaflet`, `lucide-react`, `react-hook-form` y `@types/leaflet`. No agregué ninguna nueva. |
| `apps/web/styles/global.css` | Versión de `master`, que ahora importa `variables.css` (los tokens que usa el formulario). |
| `packages/ui/package.json` | Versión de `master`. También eliminé los stubs `packages/ui/src/{web,native}/index.tsx`, porque `tsup` no los compila. |
| `pnpm-lock.yaml` | Regenerado con `pnpm install`. |

## Otros cambios

- **Reset de CSS acotado:** el formulario estaba hecho sobre un reset global (`* { margin: 0; padding: 0 }`) que `master` no tiene. En lugar de aplicarlo a todo el sitio, lo agregué con especificidad cero (`:where(.page) …`) solo a:
  - `src/features/post-form/PostForm.module.css`
  - `src/features/published-post/PostDetail.module.css`
  - `src/features/published-post/PostMessage.module.css`
- El enlace de `app/publicaciones/[slug]/not-found.tsx` ahora apunta a `/publish`.
- **`startweb.command`:** fallaba porque `apps/web/node_modules/.bin` tenía accesos directos viejos de la instalación de la rama, que apuntaban a carpetas inexistentes. Lo arreglé con `rm -rf apps/web/node_modules/.bin && pnpm install`. Si vuelve a pasar después de otro merge, se arregla igual.

## Verificación

- `next build`: OK. Rutas: `/`, `/publish`, `/posts/[id]`, `/publicaciones/[slug]`, `/search`, auth.
- ESLint (`--max-warnings 0`): OK.
- `/publish` responde 200 y renderiza el formulario.
- `startweb.command` levanta la web en `http://localhost:3000`.
- **No probé el formulario completo** (llenarlo y enviarlo) en un navegador.
- `/`, `/posts/[id]` y `/publicaciones/[slug]` (cuando la publicación no existe) responden 500 porque el backend de Go (`localhost:8080`) no estaba corriendo. No lo causó el merge.

## Pendientes / decisiones abiertas

1. **El formulario usa una API distinta al resto del sitio.**
   - Formulario: endpoints en español (`/categorias`, `/regiones`, `/comunas/:id/sectores`, `/imagenes`, `POST /publicaciones`) mediante `NEXT_PUBLIC_API_BASE_URL`, llamados desde el navegador.
   - Resto de `master`: rutas en inglés (`/categories`, `/communes`, `/posts`) mediante `POSTEATE_API_URL`, llamadas desde el servidor.
   - Con `NEXT_PUBLIC_USE_MOCKS` sin definir o distinto de `false`, el formulario funciona con mocks. Con el backend real, solo funciona si el backend todavía sirve las rutas en español.
   - Unificarlo cambia el contrato de la API y requiere un endpoint para crear publicaciones en el repo del backend.
2. **Hay dos páginas de detalle:** `/posts/[id]` (`master`) y `/publicaciones/[slug]` (rama). El enlace "Ver publicación" del formulario va a la segunda. Conviene dejar una sola.
3. **`/publish` no exige iniciar sesión,** aunque las reglas del producto dicen que se necesita cuenta para publicar.
4. **`src/features/publish/PublishComingSoon` quedó sin usar** (`PUBLISH_PATH` sí se sigue usando).
5. **Dos capas de datos en paralelo:** `src/lib/` (la del formulario) y `src/data/` + `src/domain/` (la de `master`). Habría que unificarlas a futuro.

## Próximo paso

Revisar los cambios y cerrar el merge con un commit (`git commit`). El commit no está hecho.
