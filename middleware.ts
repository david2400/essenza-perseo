import createMiddleware from 'next-intl/middleware';
import {NextResponse, type NextMiddleware} from 'next/server';
import {routing} from './shared/i18n/routing';
import {auth, AUTH_CONFIGURADO, LOGIN_OBLIGATORIO} from './auth';
import {COOKIE_ULTIMA_RUTA} from './server/lib/ruta-retorno';

const intl = createMiddleware(routing);

/** Rutas que no exigen sesion (sin el prefijo de idioma). */
const RUTAS_PUBLICAS = ['/auth/', '/baja/'];

/**
 * 1) Auth.js envuelve el middleware de idiomas para RENOVAR el token de access_control: el access
 *    token dura 10 min y la renovacion (callback jwt de auth.ts) solo queda guardada donde se puede
 *    escribir la cookie de sesion. En un Server Component no se puede; aqui si.
 * 2) El login es opcional: se deja pasar con o sin sesion. Solo con AUTH_REQUIRED=true, quien no
 *    tiene sesion (o se le vencio) se manda al login.
 */
const middleware = auth((req) => {
  const {pathname} = req.nextUrl;
  const sinIdioma = pathname.replace(/^\/(es|en)(?=\/|$)/, '') || '/';
  const esPublica = RUTAS_PUBLICAS.some((r) => sinIdioma.startsWith(r));

  if (LOGIN_OBLIGATORIO && !esPublica && !req.auth) {
    const idioma = pathname.match(/^\/(es|en)(?=\/|$)/)?.[1] ?? routing.defaultLocale;
    const login = new URL(`/${idioma}/auth/login`, req.nextUrl.origin);
    login.searchParams.set('expirada', '1');
    // Para volver a esta misma pagina (con sus filtros) despues de iniciar sesion.
    login.searchParams.set('callbackUrl', pathname + req.nextUrl.search);
    return NextResponse.redirect(login);
  }
  const respuesta = intl(req);
  // Un prefetch de <Link> (al ver o pasar el cursor por un enlace) no es una visita: si escribiera
  // la cookie, tras un 401 se volveria a una pagina que el usuario nunca abrio. Ademas se evita
  // un Set-Cookie por cada enlace prefetcheado.
  const esPrefetch =
    req.headers.has('next-router-prefetch') ||
    req.headers.get('purpose') === 'prefetch' ||
    req.headers.get('sec-purpose')?.includes('prefetch') === true;
  if (!esPublica && !esPrefetch) {
    // Ultima pagina visitada: si un backend responde 401 mientras se arma la pagina o en una
    // accion, server-fetch la usa como destino de vuelta tras el login.
    respuesta.cookies.set(COOKIE_ULTIMA_RUTA, pathname + req.nextUrl.search, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    });
  }
  return respuesta;
});

// Tipo explicito: el inferido de auth() apunta a tipos internos de next-auth y tsc no lo puede exportar (TS2742).
// Sin AUTH_SECRET no hay sesiones que leer ni renovar: solo idioma.
export default (AUTH_CONFIGURADO ? middleware : intl) as unknown as NextMiddleware;

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
  // auth.ts usa APIs de Node (Buffer, fetch al emisor): el middleware corre en Node, no en Edge.
  runtime: 'nodejs',
};
