import 'server-only';

import { cookies, headers as nextHeaders } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidateTag } from 'next/cache';
import { mensajeDeCampo } from './campos-perseo';
import { env } from './env';
import { COOKIE_ULTIMA_RUTA, rutaRetornoSegura } from './ruta-retorno';
import { ServerApiError, type ServerFetchOptions } from './types';

// ─── Helpers ────────────────────────────────────────────────────────────────

function buildUrl(path: string, params?: Record<string, unknown>, baseUrl?: string): string {
  const url = new URL(path, baseUrl ?? env.apiBaseUrl);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  // Token real de access_control guardado en la sesión de Auth.js (ver
  // auth.ts). Es lo que valida el backend; la cookie de sesión de abajo es
  // un JWE de Auth.js que ningún servicio puede verificar y queda solo como
  // compatibilidad. Import dinámico: auth.ts importa este módulo.
  try {
    const { auth } = await import('@/auth');
    const session = await auth();
    if (session?.accessToken) {
      return { Authorization: `Bearer ${session.accessToken}` };
    }
  } catch {
    // Fuera de un request (build) o sin sesión: se sigue con el fallback.
  }

  try {
    const cookieStore = await cookies();
    const token =
      // = SESSION_COOKIE de auth.ts (no se importa: auth.ts importa este módulo)
      cookieStore.get('essenza-perseo.session-token')?.value;

    if (token) {
      return { Authorization: `Bearer ${token}` };
    }
  } catch {
    // Outside of a request context (e.g. build time) – skip auth.
  }
  return {};
}

async function forwardedHeaders(): Promise<Record<string, string>> {
  try {
    const reqHeaders = await nextHeaders();
    const forwarded: Record<string, string> = {};
    const acceptLang = reqHeaders.get('accept-language');
    if (acceptLang) forwarded['Accept-Language'] = acceptLang;
    return forwarded;
  } catch {
    return {};
  }
}

/**
 * Manda al login conservando la pagina actual (cookie essenza_perseo_ultima_ruta). Lanza NEXT_REDIRECT.
 * Se usa cuando el backend responde 401 o cuando no hay sesion al armar una pagina.
 */
export async function redirigirAlLogin(): Promise<never> {
  let volverA = '/';
  try {
    volverA = rutaRetornoSegura((await cookies()).get(COOKIE_ULTIMA_RUTA)?.value);
  } catch {
    // fuera de un request: se vuelve al inicio
  }
  redirect(`/auth/login?expirada=1&callbackUrl=${encodeURIComponent(volverA)}`);
}

async function handleResponse<T>(response: Response): Promise<T> {
  // 401 = el backend no acepto el token (vencido, revocado o ausente): se vuelve a iniciar sesion.
  // La pagina de login muestra el boton "Continuar" (no redirige sola), asi que no hay bucle; si la
  // sesion de access_control sigue viva, entra sin pedir la contraseña otra vez.
  // redirect() lanza NEXT_REDIRECT: los try/catch que hacen "throw error" lo dejan pasar.
  if (response.status === 401) {
    await redirigirAlLogin();
  }
  if (!response.ok) {
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      body = await response.text().catch(() => null);
    }

    // Extract the most specific error message from the response body
    const errorMessage = extractErrorMessage(body, response.status);
    
    // Create a properly structured ServerApiError that can be caught
    const serverError = new ServerApiError({
      message: errorMessage,
      status: response.status,
      code: (body as any)?.code,
      details: body,
    });

    // Ensure the error can be properly caught by try-catch
    throw serverError;
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  // 200 sin cuerpo (p. ej. endpoints void de los gateways): no se intenta parsear JSON vacío
  const texto = await response.text();
  return (texto ? JSON.parse(texto) : undefined) as T;
}

// Helper function to extract error messages from various response formats
function extractErrorMessage(body: unknown, status: number): string {
  // If body is null or undefined, return status-based message
  if (!body) {
    return `El servicio respondió con un error (código ${status}).`;
  }

  // If body is a string, return it directly
  if (typeof body === 'string') {
    return body;
  }

  // If body is an object, try to extract the message from common properties
  if (typeof body === 'object' && body !== null) {
    const bodyObj = body as any;
    
    // Common error message properties in order of preference
    // sms_gateway SmsErrorResponse de plantillas: { detalle, errores: [{ variable, codigo, mensaje }] }
    // Se listan las variables con problema (desconocidas, faltantes, formato), no solo el resumen.
    if (Array.isArray(bodyObj.errores) && bodyObj.errores.length > 0) {
      const mensajes = bodyObj.errores
        .map((e: { mensaje?: unknown }) => (typeof e?.mensaje === 'string' ? e.mensaje : null))
        .filter(Boolean);
      if (mensajes.length) {
        // sms_gateway usa `detalle`; email_gateway usa `mensaje` como resumen.
        const titulo = typeof bodyObj.detalle === 'string' ? bodyObj.detalle : bodyObj.mensaje;
        const resumen = typeof titulo === 'string' ? `${titulo}: ` : '';
        return `${resumen}${mensajes.join('; ')}`;
      }
    }

    // sms_gateway (AdminErrorResponse / SmsErrorResponse): { codigo, mensaje, detalles[] }
    if (typeof bodyObj.mensaje === 'string') {
      const detalles = Array.isArray(bodyObj.detalles)
        ? bodyObj.detalles.filter((d: unknown) => typeof d === 'string' && d)
        : [];
      return detalles.length ? `${bodyObj.mensaje}: ${detalles.join('; ')}` : bodyObj.mensaje;
    }

    // Perseo: { message, field_errors: [{ field, message }] }. Se dice qué dato está mal, no solo el resumen.
    if (Array.isArray(bodyObj.field_errors) && bodyObj.field_errors.length > 0) {
      const mensajes = [...new Set(bodyObj.field_errors.map((e: { field?: unknown; message?: unknown }) => (typeof e?.message === 'string' ? mensajeDeCampo(e.field, e.message) : '')).filter(Boolean))];
      if (mensajes.length) return `${mensajes.join('. ')}.`;
    }

    const messageProps = [
      'detalle',     // sms_gateway SmsErrorResponse / SmsEnvioResponse
      'detail',      // Django/DRF style
      'message',     // Generic REST APIs
      'error',       // Some APIs
      'title',       // Some APIs include title
      'description', // Some APIs include description
      'msg',         // Short form
    ];

    for (const prop of messageProps) {
      if (bodyObj[prop] && typeof bodyObj[prop] === 'string') {
        return bodyObj[prop];
      }
    }

    // If the object has errors array (like validation errors)
    if (Array.isArray(bodyObj.errors) && bodyObj.errors.length > 0) {
      const firstError = bodyObj.errors[0];
      if (typeof firstError === 'string') {
        return firstError;
      }
      if (typeof firstError === 'object' && firstError.message) {
        return firstError.message;
      }
    }

    // If the object has field-specific errors (like validation errors)
    if (bodyObj.errors && typeof bodyObj.errors === 'object') {
      const fieldKeys = Object.keys(bodyObj.errors);
      if (fieldKeys.length > 0) {
        const firstField = fieldKeys[0] as string; // Explicit type assertion
        const fieldErrors = bodyObj.errors[firstField];
        if (Array.isArray(fieldErrors) && fieldErrors.length > 0) {
          return fieldErrors[0];
        }
      }
    }
  }

  // Fallback to status-based message
  return `El servicio respondió con un error (código ${status}).`;
}

// ─── Core fetch wrapper ─────────────────────────────────────────────────────

/**
 * Tiempo máximo de las lecturas (GET) hacia los backends. Sin este límite, si
 * un backend tardaba en responder, la página se quedaba
 * cargando minutos. Solo aplica a GET: las escrituras (p. ej. procesos de
 * nómina) pueden tardar legítimamente más.
 * Configurable con SERVER_FETCH_TIMEOUT_MS; 0 lo desactiva.
 */
const GET_TIMEOUT_MS = (() => {
  const v = Number(process.env.SERVER_FETCH_TIMEOUT_MS);
  return Number.isFinite(v) && v >= 0 ? v : 15_000;
})();

function senalConTimeout(method: string, signal?: AbortSignal | null): AbortSignal | undefined {
  if (method !== 'GET' || GET_TIMEOUT_MS === 0) return signal ?? undefined;
  const timeout = AbortSignal.timeout(GET_TIMEOUT_MS);
  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

/** Nombre del servicio para los mensajes que ve el usuario. */
function nombreServicio(baseUrl?: string): string {
  if (baseUrl === env.perseoBaseUrl) return 'Perseo';
  if (baseUrl === env.accessControlBaseUrl) return 'el servicio de personas y permisos';
  if (baseUrl === env.parametrosBaseUrl) return 'el servicio de parámetros';
  return 'el servicio';
}

/**
 * fetch rechaza con TimeoutError (AbortSignal.timeout) o con TypeError "fetch failed" si no hay conexión: se cambian
 * por un mensaje que el usuario entienda. La ruta y la causa quedan en el registro del servidor.
 */
function errorDeConexion(error: unknown, peticion: string, baseUrl?: string): unknown {
  console.error(peticion, error);
  if (error instanceof Error && error.name === 'TimeoutError') {
    const segundos = Math.round(GET_TIMEOUT_MS / 1000);
    return new Error(`No hubo respuesta de ${nombreServicio(baseUrl)} en ${segundos} segundos. Intente de nuevo.`);
  }
  if (error instanceof TypeError && error.message === 'fetch failed') {
    return new Error(`No hay conexión con ${nombreServicio(baseUrl)}. Intente de nuevo en unos minutos; si continúa, avise a soporte.`);
  }
  return error;
}

async function serverRequest<T>(
  method: string,
  path: string,
  opts: ServerFetchOptions & {
    body?: unknown;
    params?: Record<string, unknown>;
    baseUrl?: string;
  } = {},
): Promise<T> {
  try {
    const { body, params, revalidate, tags, signal, headers: extraHeaders, baseUrl } = opts;

    const [authHeaders, fwdHeaders] = await Promise.all([
      getAuthHeaders(),
      forwardedHeaders(),
    ]);

    const url = buildUrl(path, params, baseUrl);

    const fetchOptions: RequestInit & { next?: Record<string, unknown> } = {
      method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...authHeaders,
        ...fwdHeaders,
        ...extraHeaders,
      },
      signal: senalConTimeout(method, signal),
      next: {},
    };

    // Cache strategy
    if (revalidate !== undefined) {
      fetchOptions.next!.revalidate = revalidate;
    }
    if (tags?.length) {
      fetchOptions.next!.tags = tags;
    }

    // Only attach body for methods that support it
    if (body !== undefined && method !== 'GET' && method !== 'HEAD') {
      if (body instanceof FormData) {
        // multipart: fetch arma el Content-Type con el boundary
        delete (fetchOptions.headers as Record<string, string>)['Content-Type'];
        fetchOptions.body = body;
      } else {
        fetchOptions.body = JSON.stringify(body);
      }
    }

    if (env.isDev) {
      console.log(`[server-fetch] ${method} ${url}`);
    }
    const response = await fetch(url, fetchOptions);
    return handleResponse<T>(response);
  } catch (error) {
    throw errorDeConexion(error, `${method} ${path}`, opts.baseUrl);
  }

}

// ─── Public API ─────────────────────────────────────────────────────────────

export const serverFetch = {
  get<T>(path: string, opts?: ServerFetchOptions & { params?: Record<string, unknown> }) {
    return serverRequest<T>('GET', path, opts);
  },

  post<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('POST', path, { ...opts, body });
  },

  put<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PUT', path, { ...opts, body });
  },

  patch<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PATCH', path, { ...opts, body });
  },

  delete<T>(path: string, opts?: ServerFetchOptions) {
    return serverRequest<T>('DELETE', path, opts);
  },
} as const;

// ─── access_control client ─────────────────────────────────────────────────
// Mismo wrapper (headers, manejo de errores, cache de Next.js) pero apuntando
// al servicio access_control, que vive en un host/puerto distinto al backend
// de formacion_academica y no comparte el prefijo /api/kleverkids.

/**
 * Todos los controladores de access_control cuelgan de /api/access_control
 * (ApiPrefixConfiguration). Los repositorios pasan la ruta del recurso
 * ("/clients", "/auth/login"...) y aqui se antepone el prefijo una sola vez;
 * si la ruta ya lo trae se deja igual.
 */
const ACCESS_CONTROL_PREFIX = '/api/access_control';

export function rutaAccessControl(path: string): string {
  const conBarra = path.startsWith('/') ? path : `/${path}`;
  return conBarra === ACCESS_CONTROL_PREFIX || conBarra.startsWith(`${ACCESS_CONTROL_PREFIX}/`)
    ? conBarra
    : `${ACCESS_CONTROL_PREFIX}${conBarra}`;
}

export const accessControlFetch = {
  get<T>(path: string, opts?: ServerFetchOptions & { params?: Record<string, unknown> }) {
    return serverRequest<T>('GET', rutaAccessControl(path), { ...opts, baseUrl: env.accessControlBaseUrl });
  },

  post<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('POST', rutaAccessControl(path), { ...opts, body, baseUrl: env.accessControlBaseUrl });
  },

  put<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PUT', rutaAccessControl(path), { ...opts, body, baseUrl: env.accessControlBaseUrl });
  },

  patch<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PATCH', rutaAccessControl(path), { ...opts, body, baseUrl: env.accessControlBaseUrl });
  },

  delete<T>(path: string, opts?: ServerFetchOptions) {
    return serverRequest<T>('DELETE', rutaAccessControl(path), { ...opts, baseUrl: env.accessControlBaseUrl });
  },
} as const;

// ─── parametros client ──────────────────────────────────────────────────────
// Mismo wrapper, apuntando al servicio parametros (catalogos: tipos de
// documento, ciudades, etc.), que tampoco comparte host/puerto ni prefijo
// con formacion_academica o access_control.

export const parametrosFetch = {
  get<T>(path: string, opts?: ServerFetchOptions & { params?: Record<string, unknown> }) {
    return serverRequest<T>('GET', path, { ...opts, baseUrl: env.parametrosBaseUrl });
  },

  post<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('POST', path, { ...opts, body, baseUrl: env.parametrosBaseUrl });
  },

  put<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PUT', path, { ...opts, body, baseUrl: env.parametrosBaseUrl });
  },

  patch<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return serverRequest<T>('PATCH', path, { ...opts, body, baseUrl: env.parametrosBaseUrl });
  },

  delete<T>(path: string, opts?: ServerFetchOptions) {
    return serverRequest<T>('DELETE', path, { ...opts, baseUrl: env.parametrosBaseUrl });
  },
} as const;

// ─── perseo_java ────────────────────────────────────────────────────────────
// Backend del módulo PERSEO (nómina y hoja de vida del empleado). Todos sus controladores cuelgan
// de /api (ApiPrefixConfiguration de perseo_java): los repositorios pasan la ruta del recurso
// ("/payroll/employees", "/catalogs/areas"...) y aqui se antepone el prefijo una sola vez.
// El token de access_control (Bearer) lo valida perseo_java con essenza-security.

const PERSEO_PREFIX = '/api';

export function rutaPerseo(path: string): string {
  const conBarra = path.startsWith('/') ? path : `/${path}`;
  return conBarra === PERSEO_PREFIX || conBarra.startsWith(`${PERSEO_PREFIX}/`)
    ? conBarra
    : `${PERSEO_PREFIX}${conBarra}`;
}

/**
 * Etiqueta de caché de un catálogo de perseo_java: "/catalogs/areas/5?x=1" -> "perseo:/catalogs/areas".
 * null si la ruta no es de /catalogs (esas no se cachean entre peticiones).
 */
export function etiquetaCatalogo(path: string): string | null {
  const limpia = (path.split('?')[0] ?? '').replace(/^\/api(?=\/)/, '');
  const m = limpia.match(/^\/catalogs\/[^/]+/);
  return m ? `perseo:${m[0]}` : null;
}

/**
 * Tras crear, editar o borrar en /catalogs se invalida la caché de lectura de ese catálogo
 * (ver listaCruda en perseo-catalogos.ts), para todos los usuarios. Fuera de una Server Action
 * o Route Handler revalidateTag no aplica; ese error se ignora.
 */
async function conInvalidacion<T>(path: string, peticion: Promise<T>): Promise<T> {
  const r = await peticion;
  const etiqueta = etiquetaCatalogo(path);
  if (etiqueta) {
    try {
      revalidateTag(etiqueta);
    } catch {
      // Render de un Server Component: no hay caché que invalidar desde aquí.
    }
  }
  return r;
}

export const perseoFetch = {
  get<T>(path: string, opts?: ServerFetchOptions & { params?: Record<string, unknown> }) {
    return serverRequest<T>('GET', rutaPerseo(path), { ...opts, baseUrl: env.perseoBaseUrl });
  },

  post<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return conInvalidacion(path, serverRequest<T>('POST', rutaPerseo(path), { ...opts, body, baseUrl: env.perseoBaseUrl }));
  },

  put<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return conInvalidacion(path, serverRequest<T>('PUT', rutaPerseo(path), { ...opts, body, baseUrl: env.perseoBaseUrl }));
  },

  patch<T>(path: string, body?: unknown, opts?: ServerFetchOptions) {
    return conInvalidacion(path, serverRequest<T>('PATCH', rutaPerseo(path), { ...opts, body, baseUrl: env.perseoBaseUrl }));
  },

  /** `body` opcional: algunos DELETE de perseo_java reciben la lista de ids en el cuerpo. */
  delete<T>(path: string, opts?: ServerFetchOptions & { body?: unknown }) {
    return conInvalidacion(path, serverRequest<T>('DELETE', rutaPerseo(path), { ...opts, baseUrl: env.perseoBaseUrl }));
  },
} as const;

/**
 * Nombre del Content-Disposition. Spring envía `filename="=?UTF-8?Q?…?="` y `filename*=UTF-8''…`: manda la segunda
 * forma (RFC 6266); la primera solo se usa si es la única.
 */
export function nombreArchivo(disposicion: string | null): string {
  const extendido = /filename\*=(?:UTF-8|ISO-8859-1)?'[^']*'([^;]+)/i.exec(disposicion ?? '')?.[1]?.trim();
  if (extendido) {
    try {
      return decodeURIComponent(extendido);
    } catch {
      // Codificación inválida: se intenta con filename=.
    }
  }
  return /filename="?([^";]+)"?/i.exec(disposicion ?? '')?.[1]?.trim() || 'archivo.txt';
}

/**
 * Imagen de access_control como `data:` (foto de la persona); null si no hay (404). Se entrega dentro de la página
 * para no abrir una ruta propia que sirva datos personales.
 */
export async function accessControlImagen(path: string): Promise<string | null> {
  const [authHeaders, fwdHeaders] = await Promise.all([getAuthHeaders(), forwardedHeaders()]);
  const response = await fetch(buildUrl(rutaAccessControl(path), undefined, env.accessControlBaseUrl), {
    method: 'GET',
    headers: { Accept: '*/*', ...authHeaders, ...fwdHeaders },
    signal: senalConTimeout('GET'),
    cache: 'no-store',
  }).catch((error) => {
    throw errorDeConexion(error, `GET ${path}`, env.accessControlBaseUrl);
  });
  if (response.status === 404) return null;
  if (!response.ok) await handleResponse(response);
  const tipo = response.headers.get('content-type') ?? 'image/jpeg';
  return `data:${tipo};base64,${Buffer.from(await response.arrayBuffer()).toString('base64')}`;
}

/**
 * Descarga un archivo de perseo_java (planos PILA, banco, contables…). Devuelve el nombre del
 * Content-Disposition y el contenido en base64 para entregarlo al navegador sin alterar la codificación.
 */
export async function perseoArchivo(path: string, params?: Record<string, unknown>): Promise<{ nombre: string; base64: string }> {
  const [authHeaders, fwdHeaders] = await Promise.all([getAuthHeaders(), forwardedHeaders()]);
  const response = await fetch(buildUrl(rutaPerseo(path), params, env.perseoBaseUrl), {
    method: 'GET',
    headers: { Accept: '*/*', ...authHeaders, ...fwdHeaders },
    signal: senalConTimeout('GET'),
  }).catch((error) => {
    throw errorDeConexion(error, `GET ${path}`, env.perseoBaseUrl);
  });
  if (!response.ok) await handleResponse(response);
  const nombre = nombreArchivo(response.headers.get('content-disposition'));
  const base64 = Buffer.from(await response.arrayBuffer()).toString('base64');
  return { nombre, base64 };
}
