# essenza-perseo

Frontend del módulo **PERSEO** (migración de nómina y hoja de vida del empleado de PHP a Java).
Creado con la misma configuración que `apps/astra-notify`: Next.js 15 (App Router) + React 19,
Tailwind 4, `@repo/ui`, next-intl (`es`/`en`), Auth.js contra access_control y React Query.

## Arranque

```bash
cp apps/essenza-perseo/.env.example apps/essenza-perseo/.env.local   # y completar
pnpm install                                   # desde la raíz del monorepo
pnpm --filter essenza-perseo dev               # http://localhost:3020
pnpm --filter essenza-perseo check-types
pnpm --filter essenza-perseo build
```

Puerto 3020 para no chocar con astra-notify (3000) ni con la cookie de sesión de otras apps
(la cookie se llama `essenza-perseo.session-token`, ver `auth.ts`).

## Backends

| Cliente (`server/lib/server-fetch.ts`) | Variable | Uso |
|---|---|---|
| `perseoFetch` | `PERSEO_API_URL` (dev `http://localhost:8020`) | perseo_java; antepone `/api` (`/payroll/employees`, `/catalogs/...`) |
| `accessControlFetch` | `ACCESS_CONTROL_API_URL` (dev `:8000`) | Login, usuarios y empresas (`/api/access_control`) |
| `parametrosFetch` | `PARAMETROS_API_URL` (dev `:8001`) | Catálogos compartidos |

Todas las llamadas van del servidor de Next al backend con el `Bearer` de access_control de la
sesión; el navegador nunca ve el token. Un 401 manda al login y vuelve a la última página.

## Estructura (igual que astra-notify)

```
app/[locale]/(protected)/<modulo>/<ruta>/page.tsx + actions.ts   páginas con sesión
app/[locale]/(public)/auth/login                                 login
modules/<modulo>/{components,models,schemas,scenes,utils}         UI por módulo
server/domains/<modulo>/{repository,queries,actions,types}.ts    acceso a perseo_java
shared/navegacion.ts                                             menú (barra lateral + inicio)
shared/i18n                                                      next-intl
```

Para agregar una pantalla: repositorio en `server/domains`, página y `actions.ts` en `app`, UI en
`modules` y la opción del menú en `shared/navegacion.ts`.
