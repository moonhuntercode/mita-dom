// @ts-check
/**
 * 🧭 MitaDOM Data Router Maduro (v2.9.0)
 * Inspirado en los 3 modos de React Router v7/v8 (Declarative, Data, Framework/Static)
 * pero 100% Web Standards, Light DOM semántico y reactividad granular con Signals.
 *
 * Incluye:
 * - Rutas anidadas (nested routes), params dinámicos (`:id`, `:opt?`, `*`), searchParams reactivos
 * - Loaders paralelos con AbortSignal (cancela race conditions) y Actions con revalidación automática
 * - Middlewares por ruta con contexto aislado (Request-Scoped)
 * - Fetchers independientes (`crearFetcher` sin cambiar la URL)
 * - Pending UI (`navegacion`: `idle` | `loading` | `submitting`)
 * - Navigation Blocking (`registrarBloqueador`), ScrollRestoration, Prefetch y ViewTransitions
 * - Cookies y Sesiones firmadas con HMAC-SHA256 (Web Crypto API)
 * - Error Boundaries por ruta (`crearErrorDeRuta`, `esErrorDeRuta`, `redirigir`, `respuestaDatos`)
 * - Testing Stub (`crearStubRutas`) y renderizador de outlets (`<mita-outlet>`)
 */

import { crearEstadoLocal } from './signals.js';

const SIMBOLO_DATOS_RUTA = Symbol.for('mita.router.datos');
const SIMBOLO_ERROR_RUTA = Symbol.for('mita.router.error');

// ============================================================================
// 1. UTILIDADES DE RUTAS, MATCHING Y PARAMS (ISOMÓRFICAS)
// ============================================================================

/**
 * Normaliza un segmento o pathname quitando barras duplicadas.
 * @param {string} ruta
 * @returns {string}
 */
function normalizarPathname(ruta) {
  if (!ruta || ruta === '/') return '/';
  let limpia = ruta.replace(/\/+/g, '/');
  if (!limpia.startsWith('/')) limpia = `/${limpia}`;
  if (limpia.length > 1 && limpia.endsWith('/')) limpia = limpia.slice(0, -1);
  return limpia;
}

/**
 * Une un prefijo padre con una sub-ruta hija.
 * @param {string} base
 * @param {string} [segmento='']
 * @returns {string}
 */
function unirRutas(base, segmento = '') {
  if (!segmento) return normalizarPathname(base || '/');
  if (segmento.startsWith('/')) return normalizarPathname(segmento);
  const b = base === '/' || !base ? '' : normalizarPathname(base);
  return normalizarPathname(`${b}/${segmento}`);
}

/**
 * Parsea una URL o ruta relativa en `{ pathname, search, hash }`.
 * @param {string} entrada
 * @returns {{ pathname: string, search: string, hash: string }}
 */
export function parsearRuta(entrada = '/') {
  const url = new URL(entrada || '/', 'http://mita.local');
  return {
    pathname: normalizarPathname(url.pathname),
    search: url.search || '',
    hash: url.hash || ''
  };
}

/**
 * Resuelve una ruta destino (absoluta o relativa) respecto a una ruta origen.
 * @param {string} destino
 * @param {string} [desde='/']
 * @returns {{ pathname: string, search: string, hash: string }}
 */
export function resolverRuta(destino, desde = '/') {
  const baseUrl = new URL(desde || '/', 'http://mita.local');
  const resuelta = new URL(destino || '.', baseUrl);
  return {
    pathname: normalizarPathname(resuelta.pathname),
    search: resuelta.search || '',
    hash: resuelta.hash || ''
  };
}

/**
 * Crea un `URLSearchParams` desde string, objeto o iterable.
 * @param {string | Record<string, string> | URLSearchParams} [inicial='']
 * @returns {URLSearchParams}
 */
export function crearSearchParams(inicial = '') {
  if (inicial instanceof URLSearchParams) return new URLSearchParams(inicial.toString());
  if (typeof inicial === 'string') return new URLSearchParams(inicial.startsWith('?') ? inicial.slice(1) : inicial);
  return new URLSearchParams(inicial);
}

/**
 * Genera una URL concreta rellenando `:param`, `:param?` y `*` splat (`generatePath`).
 * @param {string} patron
 * @param {Record<string, string | number | undefined | null>} [params={}]
 * @returns {string}
 */
export function generarRuta(patron, params = {}) {
  const segmentos = normalizarPathname(patron).split('/').filter(Boolean);
  const resultado = [];

  for (const seg of segmentos) {
    if (seg === '*') {
      const splat = params['*'];
      if (splat !== undefined && splat !== null && String(splat).length > 0) {
        resultado.push(String(splat).replace(/^\/+/, ''));
      }
      continue;
    }

    if (seg.startsWith(':')) {
      const esOpcional = seg.endsWith('?');
      const clave = esOpcional ? seg.slice(1, -1) : seg.slice(1);
      const valor = params[clave];
      if (valor === undefined || valor === null || valor === '') {
        if (esOpcional) continue;
        throw new Error(`[MitaRouter] Falta el parámetro obligatorio ":${clave}" para el patrón "${patron}".`);
      }
      resultado.push(encodeURIComponent(String(valor)));
      continue;
    }

    resultado.push(seg);
  }

  return resultado.length === 0 ? '/' : `/${resultado.join('/')}`;
}

/**
 * Evalúa si un patrón de ruta coincide con un `pathname` concreto (`matchPath`).
 * @param {string | { path: string, end?: boolean }} patronOConfig
 * @param {string} pathname
 * @returns {{ patron: string, pathname: string, pathnameBase: string, params: Record<string, string> } | null}
 */
export function matchRuta(patronOConfig, pathname) {
  const patron = typeof patronOConfig === 'string' ? patronOConfig : patronOConfig.path;
  const end = typeof patronOConfig === 'string' ? true : patronOConfig.end !== false;

  const rutaNorm = normalizarPathname(pathname);
  const patronNorm = normalizarPathname(patron);

  if (patronNorm === '/*') {
    return {
      patron: patronNorm,
      pathname: rutaNorm,
      pathnameBase: '/',
      params: { '*': rutaNorm.slice(1) }
    };
  }

  const pSegs = patronNorm === '/' ? [] : patronNorm.slice(1).split('/');
  const rSegs = rutaNorm === '/' ? [] : rutaNorm.slice(1).split('/');
  /** @type {Record<string, string>} */
  const params = {};
  const consumidos = [];

  let i = 0;
  let j = 0;

  while (i < pSegs.length) {
    const pSeg = pSegs[i];

    if (pSeg === '*') {
      params['*'] = rSegs.slice(j).map((s) => decodeURIComponent(s)).join('/');
      return {
        patron: patronNorm,
        pathname: rutaNorm,
        pathnameBase: consumidos.length ? `/${consumidos.join('/')}` : '/',
        params
      };
    }

    if (pSeg.startsWith(':')) {
      const esOpcional = pSeg.endsWith('?');
      const clave = esOpcional ? pSeg.slice(1, -1) : pSeg.slice(1);
      if (j < rSegs.length) {
        params[clave] = decodeURIComponent(rSegs[j]);
        consumidos.push(rSegs[j]);
        j += 1;
        i += 1;
        continue;
      }
      if (esOpcional) {
        i += 1;
        continue;
      }
      return null;
    }

    if (j >= rSegs.length || pSeg.toLowerCase() !== rSegs[j].toLowerCase()) {
      return null;
    }

    consumidos.push(rSegs[j]);
    i += 1;
    j += 1;
  }

  if (end && j !== rSegs.length) {
    return null;
  }

  return {
    patron: patronNorm,
    pathname: rutaNorm,
    pathnameBase: consumidos.length ? `/${consumidos.join('/')}` : '/',
    params
  };
}

/**
 * Empareja un árbol de rutas anidadas (`children`, `index`, `:params`, `*`) contra una ubicación (`matchRoutes`).
 * @param {Array<Record<string, any>>} rutas
 * @param {string | { pathname: string }} ubicacion
 * @returns {Array<{ ruta: Record<string, any>, params: Record<string, string>, pathname: string, pathnameBase: string }> | null}
 */
export function matchRutas(rutas, ubicacion) {
  const pathname =
    typeof ubicacion === 'string'
      ? parsearRuta(ubicacion).pathname
      : normalizarPathname(ubicacion?.pathname || '/');

  /**
   * @param {Array<Record<string, any>>} lista
   * @param {string} prefijo
   * @param {Record<string, string>} paramsAcumulados
   * @returns {Array<any> | null}
   */
  function buscar(lista, prefijo, paramsAcumulados) {
    for (const ruta of lista) {
      const tieneHijos = Array.isArray(ruta.children) && ruta.children.length > 0;

      if (ruta.index) {
        const mIndex = matchRuta({ path: prefijo || '/', end: true }, pathname);
        if (mIndex) {
          return [
            {
              ruta,
              params: { ...paramsAcumulados, ...mIndex.params },
              pathname,
              pathnameBase: mIndex.pathnameBase
            }
          ];
        }
        continue;
      }

      const patronCompleto = ruta.path !== undefined ? unirRutas(prefijo, ruta.path) : prefijo || '/';

      // Layout pathless o ruta con hijos: primero intentar match parcial y bajar a children
      if (tieneHijos) {
        const mParcial = matchRuta({ path: patronCompleto, end: false }, pathname);
        if (mParcial) {
          const nuevosParams = { ...paramsAcumulados, ...mParcial.params };
          const hijosMatch = buscar(ruta.children, patronCompleto, nuevosParams);
          if (hijosMatch) {
            return [
              {
                ruta,
                params: nuevosParams,
                pathname,
                pathnameBase: mParcial.pathnameBase
              },
              ...hijosMatch
            ];
          }
          // Si coincide exactamente con el padre y no hay hijo index
          const mExacto = matchRuta({ path: patronCompleto, end: true }, pathname);
          if (mExacto) {
            return [
              {
                ruta,
                params: { ...paramsAcumulados, ...mExacto.params },
                pathname,
                pathnameBase: mExacto.pathnameBase
              }
            ];
          }
        }
      } else {
        const mHoja = matchRuta({ path: patronCompleto, end: true }, pathname);
        if (mHoja) {
          return [
            {
              ruta,
              params: { ...paramsAcumulados, ...mHoja.params },
              pathname,
              pathnameBase: mHoja.pathnameBase
            }
          ];
        }
      }
    }
    return null;
  }

  return buscar(rutas, '', {});
}

// ============================================================================
// 2. RESPUESTAS HTTP, REDIRECCIONES, ERRORES Y CONTEXTO POR PETICIÓN
// ============================================================================

/**
 * Crea una respuesta de redirección HTTP estándar (`redirect`).
 * @param {string} url
 * @param {number | ResponseInit} [init=302]
 * @returns {Response}
 */
export function redirigir(url, init = 302) {
  const opciones = typeof init === 'number' ? { status: init } : { status: 302, ...init };
  const headers = new Headers(opciones.headers);
  headers.set('Location', url);
  return new Response(null, { ...opciones, headers });
}

/**
 * Envuelve datos con status y headers HTTP personalizados (`data()`).
 * @template T
 * @param {T} valor
 * @param {number | { status?: number, statusText?: string, headers?: HeadersInit }} [init=200]
 */
export function respuestaDatos(valor, init = 200) {
  const cfg = typeof init === 'number' ? { status: init } : init || {};
  return {
    [SIMBOLO_DATOS_RUTA]: true,
    datos: valor,
    status: cfg.status ?? 200,
    statusText: cfg.statusText ?? '',
    headers: new Headers(cfg.headers)
  };
}

/**
 * Crea una respuesta de error estructurada para Error Boundaries por ruta.
 * @param {number} status
 * @param {string} [statusText='Error de Ruta']
 * @param {any} [datos=null]
 */
export function crearErrorDeRuta(status, statusText = 'Error de Ruta', datos = null) {
  return {
    [SIMBOLO_ERROR_RUTA]: true,
    status,
    statusText,
    data: datos ?? statusText,
    internal: status === 404
  };
}

/**
 * Determina si un error atrapado es una respuesta de error HTTP de ruta (`isRouteErrorResponse`).
 * @param {any} error
 * @returns {boolean}
 */
export function esErrorDeRuta(error) {
  return Boolean(error && (error[SIMBOLO_ERROR_RUTA] === true || (typeof error === 'object' && typeof error.status === 'number' && 'statusText' in error)));
}

/**
 * Crea un contenedor de contexto tipado y aislado por navegación/petición HTTP (`RouterContextProvider`).
 * Evita usar `globalThis` compartido entre usuarios concurrentes en SSR.
 */
export function crearContextoRouter(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    get(clave) {
      return mapa.get(clave);
    },
    set(clave, valor) {
      mapa.set(clave, valor);
      return this;
    },
    has(clave) {
      return mapa.has(clave);
    },
    delete(clave) {
      return mapa.delete(clave);
    },
    toObject() {
      return Object.fromEntries(mapa.entries());
    }
  };
}

// ============================================================================
// 3. COOKIES Y SESIONES FIRMADAS (WEB CRYPTO HMAC-SHA256)
// ============================================================================

function codificarBase64Url(texto) {
  const bytes = new TextEncoder().encode(texto);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodificarBase64Url(b64) {
  const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4));
  const norm = b64.replace(/-/g, '+').replace(/_/g, '/') + pad;
  const bin = atob(norm);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function firmarHmac(payload, secreto) {
  const enc = new TextEncoder();
  const clave = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(secreto),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const firma = await globalThis.crypto.subtle.sign('HMAC', clave, enc.encode(payload));
  const bytes = new Uint8Array(firma);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function compararTiempoConstante(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Crea una cookie isomórfica (Web Standards) con firma opcional HMAC-SHA256 y rotación de secretos (`createCookie`).
 * @param {string} nombre
 * @param {{
 *   path?: string,
 *   maxAge?: number,
 *   httpOnly?: boolean,
 *   secure?: boolean,
 *   sameSite?: 'Lax' | 'Strict' | 'None',
 *   secrets?: string[]
 * }} [opciones={}]
 */
export function crearCookie(nombre, opciones = {}) {
  const cfgBase = {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    secure: false,
    secrets: [],
    ...opciones
  };

  return {
    nombre,
    esFirmada: Array.isArray(cfgBase.secrets) && cfgBase.secrets.length > 0,

    /**
     * Serializa un valor JSON a un encabezado `Set-Cookie`.
     * @param {any} valor
     * @param {Partial<typeof cfgBase>} [overrides={}]
     */
    async serializar(valor, overrides = {}) {
      const cfg = { ...cfgBase, ...overrides };
      const encoded = codificarBase64Url(JSON.stringify(valor));
      let token = encoded;

      if (cfg.secrets && cfg.secrets.length > 0) {
        const firma = await firmarHmac(encoded, cfg.secrets[0]);
        token = `${encoded}.${firma}`;
      }

      const partes = [`${nombre}=${token}`, `Path=${cfg.path || '/'}`];
      if (typeof cfg.maxAge === 'number') partes.push(`Max-Age=${Math.floor(cfg.maxAge)}`);
      if (cfg.httpOnly) partes.push('HttpOnly');
      if (cfg.secure) partes.push('Secure');
      if (cfg.sameSite) partes.push(`SameSite=${cfg.sameSite}`);
      return partes.join('; ');
    },

    /**
     * Lee y verifica la cookie desde el encabezado `Cookie` de un Request.
     * Devuelve `null` si no existe o si la firma HMAC fue alterada.
     * @param {string | null | undefined} headerCookie
     */
    async parsear(headerCookie) {
      if (!headerCookie) return null;
      const pares = headerCookie.split(';');
      let raw = null;
      for (const par of pares) {
        const idx = par.indexOf('=');
        if (idx === -1) continue;
        const k = par.slice(0, idx).trim();
        if (k === nombre) {
          raw = par.slice(idx + 1).trim();
          break;
        }
      }
      if (!raw) return null;

      try {
        if (cfgBase.secrets && cfgBase.secrets.length > 0) {
          const punto = raw.lastIndexOf('.');
          if (punto === -1) return null;
          const payload = raw.slice(0, punto);
          const firmaRecibida = raw.slice(punto + 1);
          let valida = false;
          for (const secreto of cfgBase.secrets) {
            const firmaEsperada = await firmarHmac(payload, secreto);
            if (compararTiempoConstante(firmaRecibida, firmaEsperada)) {
              valida = true;
              break;
            }
          }
          if (!valida) return null;
          return JSON.parse(decodificarBase64Url(payload));
        }
        return JSON.parse(decodificarBase64Url(raw));
      } catch {
        return null;
      }
    }
  };
}

function crearObjetoSesion(datosIniciales = {}, idInicial = '') {
  const mapa = new Map(Object.entries(datosIniciales || {}));
  return {
    id: idInicial,
    get(clave) {
      if (mapa.has(`__flash_${clave}`)) {
        const val = mapa.get(`__flash_${clave}`);
        mapa.delete(`__flash_${clave}`);
        return val;
      }
      return mapa.get(clave);
    },
    has(clave) {
      return mapa.has(clave) || mapa.has(`__flash_${clave}`);
    },
    set(clave, valor) {
      mapa.set(clave, valor);
    },
    flash(clave, valor) {
      mapa.set(`__flash_${clave}`, valor);
    },
    unset(clave) {
      mapa.delete(clave);
      mapa.delete(`__flash_${clave}`);
    },
    datos() {
      return Object.fromEntries(mapa.entries());
    }
  };
}

/**
 * Almacén de sesiones en cookie firmada (`createCookieSessionStorage`).
 * @param {{ cookie?: ReturnType<typeof crearCookie> | Record<string, any> }} [opciones={}]
 */
export function crearAlmacenSesionCookie(opciones = {}) {
  const cookie =
    opciones.cookie && typeof opciones.cookie.serializar === 'function'
      ? opciones.cookie
      : crearCookie(opciones.cookie?.nombre || '__mita_session', opciones.cookie || {});

  return {
    async obtenerSesion(cookieHeader) {
      const datos = (await cookie.parsear(cookieHeader)) || {};
      return crearObjetoSesion(datos);
    },
    async confirmarSesion(sesion, overrides = {}) {
      return cookie.serializar(sesion.datos(), overrides);
    },
    async destruirSesion(_sesion) {
      return cookie.serializar({}, { maxAge: 0 });
    }
  };
}

/**
 * Almacén de sesiones en memoria del servidor con ID en cookie (`createMemorySessionStorage`).
 * @param {{ cookie?: ReturnType<typeof crearCookie> | Record<string, any> }} [opciones={}]
 */
export function crearAlmacenSesionMemoria(opciones = {}) {
  const cookie =
    opciones.cookie && typeof opciones.cookie.serializar === 'function'
      ? opciones.cookie
      : crearCookie(opciones.cookie?.nombre || '__mita_sid', opciones.cookie || {});
  const registros = new Map();

  return {
    async obtenerSesion(cookieHeader) {
      const id = await cookie.parsear(cookieHeader);
      if (id && registros.has(id)) {
        return crearObjetoSesion(registros.get(id), id);
      }
      return crearObjetoSesion({}, '');
    },
    async confirmarSesion(sesion, overrides = {}) {
      const id = sesion.id || globalThis.crypto.randomUUID();
      registros.set(id, sesion.datos());
      return cookie.serializar(id, overrides);
    },
    async destruirSesion(sesion) {
      if (sesion?.id) registros.delete(sesion.id);
      return cookie.serializar('', { maxAge: 0 });
    }
  };
}

// ============================================================================
// 4. EJECUTOR DE COINCIDENCIAS (MIDDLEWARES + LOADERS + ACTIONS)
// ============================================================================

function obtenerIdRuta(ruta, indice) {
  return ruta.id || ruta.path || (ruta.index ? `index-${indice}` : `ruta-${indice}`);
}

function esRespuestaRedireccion(valor) {
  return (
    valor instanceof Response &&
    valor.status >= 300 &&
    valor.status < 400 &&
    Boolean(valor.headers.get('Location'))
  );
}

/**
 * Ejecuta middlewares + action (si aplica) + loaders en paralelo para una URL dada.
 * Reutilizado tanto por el Data Router del cliente como por el Manejador SSR del servidor.
 *
 * @param {Array<Record<string, any>>} rutas
 * @param {{
 *   url: string,
 *   metodo?: string,
 *   formData?: FormData | Record<string, any> | null,
 *   request?: Request,
 *   signal?: AbortSignal,
 *   contexto?: ReturnType<typeof crearContextoRouter>,
 *   datosPrevios?: Record<string, any>,
 *   ubicacionPrevia?: string | null
 * }} opciones
 */
export async function ejecutarCicloDeRuta(rutas, opciones) {
  const {
    url,
    metodo = 'GET',
    formData = null,
    signal,
    contexto = crearContextoRouter(),
    datosPrevios = {},
    ubicacionPrevia = null
  } = opciones;

  const parseada = parsearRuta(url);
  const fullUrl = new URL(`${parseada.pathname}${parseada.search}${parseada.hash}`, 'http://mita.local').href;
  const req =
    opciones.request ||
    new Request(fullUrl, {
      method: metodo,
      signal
    });

  const coincidencias = matchRutas(rutas, parseada.pathname);
  if (!coincidencias || coincidencias.length === 0) {
    return {
      tipo: 'error',
      status: 404,
      coincidencias: [],
      params: {},
      datosLoaders: {},
      datosAccion: null,
      errores: { root: crearErrorDeRuta(404, 'Not Found', `Ruta no encontrada: ${parseada.pathname}`) },
      headers: new Headers(),
      contexto
    };
  }

  const params = coincidencias[coincidencias.length - 1].params;
  const headersAcumulados = new Headers();
  let statusFinal = 200;

  // 1. Middlewares en orden (padre -> hijo)
  for (let i = 0; i < coincidencias.length; i += 1) {
    const { ruta } = coincidencias[i];
    const mws = Array.isArray(ruta.middlewares) ? ruta.middlewares : ruta.middleware ? [ruta.middleware] : [];
    for (const mw of mws) {
      try {
        const resMw = await mw({ request: req, params, contexto, signal });
        if (esRespuestaRedireccion(resMw)) {
          return {
            tipo: 'redireccion',
            status: resMw.status,
            destino: resMw.headers.get('Location'),
            response: resMw,
            coincidencias,
            params,
            datosLoaders: {},
            datosAccion: null,
            errores: {},
            headers: resMw.headers,
            contexto
          };
        }
        if (resMw instanceof Response) {
          return {
            tipo: 'respuesta',
            status: resMw.status,
            response: resMw,
            coincidencias,
            params,
            datosLoaders: {},
            datosAccion: null,
            errores: {},
            headers: resMw.headers,
            contexto
          };
        }
      } catch (err) {
        const idRuta = obtenerIdRuta(ruta, i);
        const statusErr = esErrorDeRuta(err) ? err.status : 500;
        return {
          tipo: 'error',
          status: statusErr,
          coincidencias,
          params,
          datosLoaders: {},
          datosAccion: null,
          errores: { [idRuta]: err },
          headers: headersAcumulados,
          contexto
        };
      }
    }
  }

  // 2. Action (para POST, PUT, PATCH, DELETE) sobre la hoja más profunda que tenga `action`
  let datosAccion = null;
  if (metodo !== 'GET' && metodo !== 'HEAD') {
    const hojaConAction = [...coincidencias].reverse().find((m) => typeof m.ruta.action === 'function');
    if (hojaConAction) {
      try {
        const resAction = await hojaConAction.ruta.action({
          request: req,
          params: hojaConAction.params,
          contexto,
          formData,
          signal
        });

        if (esRespuestaRedireccion(resAction)) {
          return {
            tipo: 'redireccion',
            status: resAction.status,
            destino: resAction.headers.get('Location'),
            response: resAction,
            coincidencias,
            params,
            datosLoaders: {},
            datosAccion: null,
            errores: {},
            headers: resAction.headers,
            contexto
          };
        }

        if (resAction instanceof Response) {
          return {
            tipo: 'respuesta',
            status: resAction.status,
            response: resAction,
            coincidencias,
            params,
            datosLoaders: {},
            datosAccion: null,
            errores: {},
            headers: resAction.headers,
            contexto
          };
        }

        if (resAction && resAction[SIMBOLO_DATOS_RUTA]) {
          statusFinal = resAction.status;
          resAction.headers.forEach((v, k) => headersAcumulados.append(k, v));
          datosAccion = resAction.datos;
        } else {
          datosAccion = resAction;
        }
      } catch (err) {
        const idErr = obtenerIdRuta(hojaConAction.ruta, coincidencias.length - 1);
        return {
          tipo: 'error',
          status: esErrorDeRuta(err) ? err.status : 500,
          coincidencias,
          params,
          datosLoaders: {},
          datosAccion: null,
          errores: { [idErr]: err },
          headers: headersAcumulados,
          contexto
        };
      }
    }
  }

  // 3. Loaders en paralelo para toda la cadena padre -> hijo
  /** @type {Record<string, any>} */
  const datosLoaders = {};
  /** @type {Record<string, any>} */
  const errores = {};
  /** @type {Response | null} */
  let redireccionLoader = null;
  /** @type {Response | null} */
  let respuestaDirecta = null;

  await Promise.all(
    coincidencias.map(async (match, idx) => {
      const id = obtenerIdRuta(match.ruta, idx);
      if (typeof match.ruta.loader !== 'function') return;

      // Optimización shouldRevalidate (igual que React Router)
      if (
        ubicacionPrevia &&
        id in datosPrevios &&
        typeof match.ruta.shouldRevalidate === 'function'
      ) {
        const debe = match.ruta.shouldRevalidate({
          ubicacionActual: ubicacionPrevia,
          siguienteUbicacion: `${parseada.pathname}${parseada.search}`,
          metodo,
          defaultShouldRevalidate: true
        });
        if (!debe) {
          datosLoaders[id] = datosPrevios[id];
          return;
        }
      }

      try {
        const res = await match.ruta.loader({
          request: req,
          params: match.params,
          contexto,
          signal
        });

        if (esRespuestaRedireccion(res)) {
          redireccionLoader = res;
          return;
        }

        if (res instanceof Response) {
          respuestaDirecta = res;
          return;
        }

        if (res && res[SIMBOLO_DATOS_RUTA]) {
          statusFinal = res.status;
          res.headers.forEach((v, k) => headersAcumulados.append(k, v));
          datosLoaders[id] = res.datos;
        } else {
          datosLoaders[id] = res;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        errores[id] = err;
        statusFinal = esErrorDeRuta(err) ? err.status : 500;
      }
    })
  );

  if (redireccionLoader) {
    return {
      tipo: 'redireccion',
      status: redireccionLoader.status,
      destino: redireccionLoader.headers.get('Location'),
      response: redireccionLoader,
      coincidencias,
      params,
      datosLoaders,
      datosAccion,
      errores,
      headers: redireccionLoader.headers,
      contexto
    };
  }

  if (respuestaDirecta) {
    return {
      tipo: 'respuesta',
      status: respuestaDirecta.status,
      response: respuestaDirecta,
      coincidencias,
      params,
      datosLoaders,
      datosAccion,
      errores,
      headers: respuestaDirecta.headers,
      contexto
    };
  }

  return {
    tipo: Object.keys(errores).length > 0 ? 'error' : 'ok',
    status: statusFinal,
    coincidencias,
    params,
    datosLoaders,
    datosAccion,
    errores,
    headers: headersAcumulados,
    contexto
  };
}

// ============================================================================
// 5. DATA ROUTER MULTI-MODO (NAVEGADOR, HASH, MEMORIA, ESTÁTICO, STUB)
// ============================================================================

/**
 * Crea un Data Router completo de MitaDOM con soporte de los 3 modos, loaders, actions,
 * fetchers, bloqueadores, prefetch, scroll restoration y view transitions.
 *
 * @param {Array<Record<string, any>>} rutas
 * @param {{
 *   modo?: 'memoria' | 'navegador' | 'hash' | 'estatico',
 *   entradasIniciales?: string[],
 *   indiceInicial?: number,
 *   datosHidratacion?: { datosLoaders?: Record<string, any>, datosAccion?: any, errores?: Record<string, any> } | null,
 *   viewTransition?: boolean,
 *   restaurarScrollAuto?: boolean
 * }} [opciones={}]
 */
export function crearRouterDatos(rutas, opciones = {}) {
  const modo = opciones.modo || (typeof window !== 'undefined' ? 'navegador' : 'memoria');
  const entradasIniciales = opciones.entradasIniciales || ['/'];
  let historial = [...entradasIniciales];
  let indiceHistorial =
    typeof opciones.indiceInicial === 'number'
      ? Math.max(0, Math.min(opciones.indiceInicial, historial.length - 1))
      : historial.length - 1;

  const leerUrlInicial = () => {
    if (modo === 'navegador' && typeof window !== 'undefined') {
      return `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }
    if (modo === 'hash' && typeof window !== 'undefined') {
      return window.location.hash.replace(/^#/, '') || '/';
    }
    return historial[indiceHistorial] || '/';
  };

  const urlInicial = leerUrlInicial();
  const parsedInicial = parsearRuta(urlInicial);
  const coincidenciasIniciales = matchRutas(rutas, parsedInicial.pathname) || [];

  const estado = crearEstadoLocal({
    inicializado: Boolean(opciones.datosHidratacion),
    ubicacion: parsedInicial,
    urlCompleta: `${parsedInicial.pathname}${parsedInicial.search}${parsedInicial.hash}`,
    tipoNavegacion: 'POP',
    navegacion: { estado: 'idle', destino: null, metodo: null },
    coincidencias: coincidenciasIniciales,
    params: coincidenciasIniciales.length ? coincidenciasIniciales[coincidenciasIniciales.length - 1].params : {},
    searchParams: crearSearchParams(parsedInicial.search),
    datosLoaders: opciones.datosHidratacion?.datosLoaders || {},
    datosAccion: opciones.datosHidratacion?.datosAccion ?? null,
    errores: opciones.datosHidratacion?.errores || {},
    status: 200
  });

  /** @type {AbortController | null} */
  let controladorActivo = null;
  let secuenciaNavegacion = 0;
  /** @type {Set<Function>} */
  const bloqueadores = new Set();
  const posicionesScroll = new Map();
  const cachePrefetch = new Map();
  /** @type {Set<ReturnType<typeof crearEstadoLocal>>} */
  const fetchersActivos = new Set();

  const guardarScrollActual = () => {
    if (typeof window === 'undefined') return;
    const clave = estado.get().urlCompleta;
    posicionesScroll.set(clave, { x: window.scrollX || 0, y: window.scrollY || 0 });
  };

  const aplicarRestauracionScroll = (urlClave, esPop) => {
    if (typeof window === 'undefined' || !opciones.restaurarScrollAuto) return;
    if (esPop && posicionesScroll.has(urlClave)) {
      const pos = posicionesScroll.get(urlClave);
      window.scrollTo?.(pos.x, pos.y);
    } else {
      window.scrollTo?.(0, 0);
    }
  };

  const sincronizarHistorialNavegador = (urlDestino, reemplazar) => {
    if (typeof window === 'undefined') return;
    if (modo === 'navegador' && window.history) {
      if (reemplazar) {
        window.history.replaceState({}, '', urlDestino);
      } else {
        window.history.pushState({}, '', urlDestino);
      }
    } else if (modo === 'hash') {
      window.location.hash = `#${urlDestino}`;
    }
  };

  const evaluarBloqueadores = (origen, destino, accion) => {
    for (const fn of bloqueadores) {
      const bloquea = fn({ ubicacionActual: origen, siguienteUbicacion: destino, accion });
      if (bloquea) return true;
    }
    return false;
  };

  /**
   * Navega a una ruta ejecutando bloqueadores, middlewares, loaders (con cancelación de race conditions) y redirecciones.
   * @param {string | number} destino
   * @param {{ reemplazar?: boolean, saltarBloqueadores?: boolean, _profundidadRedireccion?: number }} [opts={}]
   */
  async function navegar(destino, opts = {}) {
    if (typeof destino === 'number') {
      const nuevoIdx = Math.max(0, Math.min(historial.length - 1, indiceHistorial + destino));
      if (nuevoIdx === indiceHistorial && modo === 'memoria') return estado.get();
      indiceHistorial = nuevoIdx;
      return navegar(historial[indiceHistorial], { ...opts, reemplazar: true });
    }

    const profundidad = opts._profundidadRedireccion || 0;
    if (profundidad > 10) {
      throw new Error('[MitaRouter] Bucle de redirecciones detectado (> 10 saltos).');
    }

    const actual = estado.get();
    const resuelta = resolverRuta(destino, actual.ubicacion.pathname);
    const urlDestino = `${resuelta.pathname}${resuelta.search}${resuelta.hash}`;
    const tipo = opts.reemplazar ? 'REPLACE' : 'PUSH';

    if (!opts.saltarBloqueadores && evaluarBloqueadores(actual.ubicacion, resuelta, tipo)) {
      return { bloqueado: true, destino: urlDestino };
    }

    guardarScrollActual();

    if (controladorActivo) {
      controladorActivo.abort();
    }
    controladorActivo = new AbortController();
    const miSecuencia = ++secuenciaNavegacion;

    estado.patch({
      navegacion: { estado: 'loading', destino: urlDestino, metodo: 'GET' }
    });

    // Aprovechar caché de prefetch reciente (< 10s)
    const pref = cachePrefetch.get(urlDestino);
    let resultado;
    if (pref && Date.now() - pref.timestamp < 10_000) {
      cachePrefetch.delete(urlDestino);
      resultado = pref.resultado;
    } else {
      resultado = await ejecutarCicloDeRuta(rutas, {
        url: urlDestino,
        metodo: 'GET',
        signal: controladorActivo.signal,
        datosPrevios: actual.datosLoaders,
        ubicacionPrevia: actual.urlCompleta
      });
    }

    // Si otra navegación más nueva arrancó mientras esta cargaba, descartamos (0 race conditions)
    if (miSecuencia !== secuenciaNavegacion) {
      return { abortado: true, destino: urlDestino };
    }

    if (resultado.tipo === 'redireccion' && resultado.destino) {
      return navegar(resultado.destino, {
        reemplazar: true,
        saltarBloqueadores: true,
        _profundidadRedireccion: profundidad + 1
      });
    }

    if (modo === 'memoria') {
      if (opts.reemplazar) {
        historial[indiceHistorial] = urlDestino;
      } else {
        historial = historial.slice(0, indiceHistorial + 1);
        historial.push(urlDestino);
        indiceHistorial = historial.length - 1;
      }
    } else {
      sincronizarHistorialNavegador(urlDestino, Boolean(opts.reemplazar));
    }

    const aplicarEstado = () => {
      estado.set({
        inicializado: true,
        ubicacion: resuelta,
        urlCompleta: urlDestino,
        tipoNavegacion: tipo,
        navegacion: { estado: 'idle', destino: null, metodo: null },
        coincidencias: resultado.coincidencias,
        params: resultado.params,
        searchParams: crearSearchParams(resuelta.search),
        datosLoaders: resultado.datosLoaders,
        datosAccion: null,
        errores: resultado.errores,
        status: resultado.status
      });
      aplicarRestauracionScroll(urlDestino, tipo === 'POP');
    };

    if (
      opciones.viewTransition &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function'
    ) {
      document.startViewTransition(aplicarEstado);
    } else {
      aplicarEstado();
    }

    return estado.get();
  }

  /**
   * Envía un formulario/mutación a la `action` de la ruta destino y revalida loaders (`useSubmit`).
   * @param {string} destino
   * @param {{ metodo?: string, datos?: Record<string, any> | FormData }} [opts={}]
   */
  async function enviarAccion(destino, opts = {}) {
    const metodo = (opts.metodo || 'POST').toUpperCase();
    const actual = estado.get();
    const resuelta = resolverRuta(destino || actual.urlCompleta, actual.ubicacion.pathname);
    const urlDestino = `${resuelta.pathname}${resuelta.search}${resuelta.hash}`;

    if (controladorActivo) controladorActivo.abort();
    controladorActivo = new AbortController();
    const miSecuencia = ++secuenciaNavegacion;

    estado.patch({
      navegacion: { estado: 'submitting', destino: urlDestino, metodo }
    });

    const resultado = await ejecutarCicloDeRuta(rutas, {
      url: urlDestino,
      metodo,
      formData: opts.datos ?? null,
      signal: controladorActivo.signal,
      datosPrevios: actual.datosLoaders,
      ubicacionPrevia: actual.urlCompleta
    });

    if (miSecuencia !== secuenciaNavegacion) {
      return { abortado: true };
    }

    if (resultado.tipo === 'redireccion' && resultado.destino) {
      return navegar(resultado.destino, { reemplazar: true, saltarBloqueadores: true });
    }

    estado.set({
      inicializado: true,
      ubicacion: resuelta,
      urlCompleta: urlDestino,
      tipoNavegacion: 'PUSH',
      navegacion: { estado: 'idle', destino: null, metodo: null },
      coincidencias: resultado.coincidencias,
      params: resultado.params,
      searchParams: crearSearchParams(resuelta.search),
      datosLoaders: resultado.datosLoaders,
      datosAccion: resultado.datosAccion,
      errores: resultado.errores,
      status: resultado.status
    });

    return estado.get();
  }

  /**
   * Re-ejecuta los loaders de la ruta actual sin cambiar de URL (`useRevalidator`).
   */
  async function revalidar() {
    const actual = estado.get();
    const res = await ejecutarCicloDeRuta(rutas, {
      url: actual.urlCompleta,
      metodo: 'GET'
    });
    estado.patch({
      datosLoaders: res.datosLoaders,
      errores: res.errores,
      status: res.status
    });
    return estado.get();
  }

  /**
   * Crea un Fetcher independiente que llama `loader` o `action` sin cambiar la URL (`useFetcher`).
   */
  function crearFetcher() {
    const estadoFetcher = crearEstadoLocal({
      estado: 'idle',
      datos: null,
      error: null
    });
    fetchersActivos.add(estadoFetcher);

    return {
      estado: estadoFetcher,
      async cargar(urlObjetivo) {
        estadoFetcher.patch({ estado: 'loading', error: null });
        const res = await ejecutarCicloDeRuta(rutas, { url: urlObjetivo, metodo: 'GET' });
        const ultimaClave = Object.keys(res.datosLoaders).pop();
        const primerError = Object.values(res.errores)[0] || null;
        estadoFetcher.set({
          estado: 'idle',
          datos: ultimaClave ? res.datosLoaders[ultimaClave] : null,
          error: primerError
        });
        return estadoFetcher.get();
      },
      async enviar(urlObjetivo, { metodo = 'POST', datos = null, revalidarRuta = true } = {}) {
        estadoFetcher.patch({ estado: 'submitting', error: null });
        const res = await ejecutarCicloDeRuta(rutas, {
          url: urlObjetivo,
          metodo: metodo.toUpperCase(),
          formData: datos
        });
        const primerError = Object.values(res.errores)[0] || null;
        estadoFetcher.set({
          estado: 'idle',
          datos: res.datosAccion,
          error: primerError
        });
        if (revalidarRuta && !primerError) {
          await revalidar();
        }
        return estadoFetcher.get();
      },
      destruir() {
        fetchersActivos.delete(estadoFetcher);
        estadoFetcher.destroy();
      }
    };
  }

  /**
   * Precarga los loaders de una ruta destino para navegación instantánea (`PrefetchPageLinks`).
   * @param {string} urlObjetivo
   */
  async function precargarRuta(urlObjetivo) {
    const resuelta = resolverRuta(urlObjetivo, estado.get().ubicacion.pathname);
    const clave = `${resuelta.pathname}${resuelta.search}${resuelta.hash}`;
    const resultado = await ejecutarCicloDeRuta(rutas, { url: clave, metodo: 'GET' });
    cachePrefetch.set(clave, { timestamp: Date.now(), resultado });
    return resultado;
  }

  /**
   * Registra un bloqueador de navegación (`useBlocker`) para formularios con cambios sin guardar.
   * @param {(info: { ubicacionActual: any, siguienteUbicacion: any, accion: string }) => boolean} fn
   * @returns {() => void}
   */
  function registrarBloqueador(fn) {
    bloqueadores.add(fn);
    return () => bloqueadores.delete(fn);
  }

  /**
   * Inicializa la carga inicial de loaders de la ruta de arranque.
   */
  async function iniciar() {
    if (opciones.datosHidratacion) {
      return estado.get();
    }
    return navegar(urlInicial, { reemplazar: true, saltarBloqueadores: true });
  }

  // Listener nativo para Navigation API (`window.navigation`) con fallback a `popstate` / `hashchange`
  /** @type {(() => void) | null} */
  let limpiarEventosNavegador = null;
  let navegandoInternamente = false;
  const usarNavigationApi = opciones.usarNavigationApi !== false;

  if (
    modo === 'navegador' &&
    usarNavigationApi &&
    typeof window !== 'undefined' &&
    // @ts-ignore
    window.navigation &&
    // @ts-ignore
    typeof window.navigation.addEventListener === 'function'
  ) {
    // @ts-ignore
    const navApi = window.navigation;
    const alNavegarApi = (event) => {
      if (navegandoInternamente || !event?.canIntercept || event.downloadRequest) return;
      const urlDestino = new URL(event.destination.url, window.location.origin);
      if (urlDestino.origin !== window.location.origin) return;
      const rutaCompleta = `${urlDestino.pathname}${urlDestino.search}${urlDestino.hash}`;
      event.intercept({
        handler: async () => {
          navegandoInternamente = true;
          try {
            await navegar(rutaCompleta, { reemplazar: true });
          } finally {
            navegandoInternamente = false;
          }
        }
      });
    };
    navApi.addEventListener('navigate', alNavegarApi);
    limpiarEventosNavegador = () => navApi.removeEventListener('navigate', alNavegarApi);
  } else if (typeof window !== 'undefined' && (modo === 'navegador' || modo === 'hash')) {
    const alCambiar = () => {
      navegar(leerUrlInicial(), { reemplazar: true });
    };
    const tipoEvento = modo === 'hash' ? 'hashchange' : 'popstate';
    window.addEventListener(tipoEvento, alCambiar);
    limpiarEventosNavegador = () => window.removeEventListener(tipoEvento, alCambiar);
  }

  return {
    modo,
    estado,
    iniciar,
    navegar,
    reemplazar: (destino) => navegar(destino, { reemplazar: true }),
    enviarAccion,
    revalidar,
    crearFetcher,
    obtenerFetchersActivos: () => Array.from(fetchersActivos).map((f) => f.get()),
    precargarRuta,
    registrarBloqueador,
    restaurarScroll: () => aplicarRestauracionScroll(estado.get().urlCompleta, true),
    obtenerDatosLoader(idRuta) {
      return estado.get().datosLoaders[idRuta];
    },
    obtenerErrorRuta(idRuta) {
      return estado.get().errores[idRuta] ?? null;
    },
    destruir() {
      if (controladorActivo) controladorActivo.abort();
      if (limpiarEventosNavegador) limpiarEventosNavegador();
      bloqueadores.clear();
      cachePrefetch.clear();
      fetchersActivos.forEach((f) => f.destroy());
      fetchersActivos.clear();
      estado.destroy();
    }
  };
}

/** Atajo: Router en memoria (tests, Electron, widgets embebidos — `createMemoryRouter`). */
export function crearRouterMemoria(rutas, opciones = {}) {
  return crearRouterDatos(rutas, { ...opciones, modo: 'memoria' });
}

/** Atajo: Router de navegador (`History API` + `ViewTransitions` — `createBrowserRouter`). */
export function crearRouterNavegador(rutas, opciones = {}) {
  return crearRouterDatos(rutas, { ...opciones, modo: 'navegador' });
}

/** Atajo: Router por Hash (`#/ruta` — `createHashRouter`). */
export function crearRouterHash(rutas, opciones = {}) {
  return crearRouterDatos(rutas, { ...opciones, modo: 'hash' });
}

/**
 * Crea un manejador estático para SSR/SSG en servidor (`createStaticHandler`).
 * Cada llamada a `consultar(request)` está 100% aislada (Request-Scoped).
 * @param {Array<Record<string, any>>} rutas
 */
export function crearManejadorEstatico(rutas) {
  return {
    rutas,
    /**
     * @param {Request | string} requestOUrl
     * @param {{ formData?: any, contexto?: ReturnType<typeof crearContextoRouter> }} [opts={}]
     */
    async consultar(requestOUrl, opts = {}) {
      const req = typeof requestOUrl === 'string' ? new Request(new URL(requestOUrl, 'http://mita.local')) : requestOUrl;
      const u = new URL(req.url);
      return ejecutarCicloDeRuta(rutas, {
        url: `${u.pathname}${u.search}${u.hash}`,
        metodo: req.method || 'GET',
        request: req,
        formData: opts.formData ?? null,
        contexto: opts.contexto || crearContextoRouter()
      });
    }
  };
}

/**
 * Renderiza una cadena de rutas anidadas en Light DOM resolviendo `<mita-outlet></mita-outlet>`
 * y atrapando errores por ruta con `errorBoundary` (sin envolver con `<div>` innecesarios).
 *
 * @param {ReturnType<typeof crearRouterDatos>} router
 * @param {HTMLElement} contenedorRaiz
 * @returns {() => void} Función de limpieza para desmontar la suscripción
 */
export function montarRouterEnContenedor(router, contenedorRaiz) {
  const pintar = (snap) => {
    if (!contenedorRaiz) return;
    const { coincidencias, datosLoaders, datosAccion, errores, params } = snap;

    if (!coincidencias || coincidencias.length === 0) {
      const err404 = errores.root || crearErrorDeRuta(404, 'Not Found');
      contenedorRaiz.innerHTML = `<section role="alert" data-mita-error="404"><h2>${err404.status} — ${err404.statusText}</h2></section>`;
      return;
    }

    let contenedorActual = contenedorRaiz;

    for (let i = 0; i < coincidencias.length; i += 1) {
      const match = coincidencias[i];
      const id = obtenerIdRuta(match.ruta, i);
      const errorRuta = errores[id];
      const datosRuta = datosLoaders[id];

      let html = '';
      if (errorRuta) {
        if (typeof match.ruta.errorBoundary === 'function') {
          html = String(match.ruta.errorBoundary({ error: errorRuta, params }) ?? '');
        } else {
          const msg = esErrorDeRuta(errorRuta)
            ? `${errorRuta.status} ${errorRuta.statusText}`
            : errorRuta?.message || String(errorRuta);
          html = `<section role="alert" data-mita-route-error="${id}"><p>Error en ruta: ${msg}</p></section>`;
        }
        contenedorActual.innerHTML = html;
        break;
      }

      if (!snap.inicializado && typeof match.ruta.loader === 'function' && !(id in datosLoaders)) {
        const fb =
          typeof match.ruta.hydrateFallback === 'function'
            ? String(match.ruta.hydrateFallback({ params }) ?? '')
            : '<p aria-busy="true">Cargando ruta...</p>';
        contenedorActual.innerHTML = fb;
        break;
      }

      if (typeof match.ruta.render === 'function') {
        html = String(
          match.ruta.render({
            datos: datosRuta,
            datosAccion,
            params,
            ubicacion: snap.ubicacion,
            navegacion: snap.navegacion,
            router
          }) ?? ''
        );
      } else if (typeof match.ruta.elemento === 'string') {
        html = match.ruta.elemento;
      }

      contenedorActual.innerHTML = html;
      const outlet = contenedorActual.querySelector('mita-outlet');
      if (!outlet) break;
      contenedorActual = /** @type {HTMLElement} */ (outlet);
    }
  };

  return router.estado.suscribir(pintar);
}

/**
 * Helper de testing (`createRoutesStub`) para montar rutas aisladas con `loader`, `action` y `errorBoundary` en Vitest/Node.
 * @param {Array<Record<string, any>>} rutas
 * @param {{ entradasIniciales?: string[] }} [opciones={}]
 */
export function crearStubRutas(rutas, opciones = {}) {
  const router = crearRouterMemoria(rutas, {
    entradasIniciales: opciones.entradasIniciales || ['/']
  });

  return {
    router,
    async montarEn(contenedor) {
      const detener = montarRouterEnContenedor(router, contenedor);
      await router.iniciar();
      return {
        router,
        desmontar() {
          detener();
          router.destruir();
        }
      };
    }
  };
}

// ============================================================================
// 6. RUTAS PROTEGIDAS: DEFENSA EN 3 CAPAS + ANTI-OPEN-REDIRECT (`safeNext`)
// ============================================================================

/**
 * Valida un parámetro `next` de redirección post-login para prevenir **Open Redirect** (`safeNext`).
 * Acepta únicamente rutas relativas al mismo origen que inicien con un único `/`.
 * Rechaza `//attacker.example`, `/\attacker.example`, esquemas (`https:`, `javascript:`) y bucles a `rutaLogin`.
 * IMPORTANTE: Debe ejecutarse SIEMPRE en el servidor (action/endpoint), no solo en el formulario cliente.
 *
 * @param {unknown} valor
 * @param {string} [rutaLogin='/sign-in']
 * @returns {string | undefined}
 */
export function validarSiguienteRutaSegura(valor, rutaLogin = '/sign-in') {
  if (typeof valor !== 'string') return undefined;
  const limpia = valor.trim();
  if (!limpia.startsWith('/')) return undefined;
  if (limpia.startsWith('//') || limpia.startsWith('/\\')) return undefined;
  if (/[\r\n\t]/.test(limpia)) return undefined;
  const loginNorm = normalizarPathname(rutaLogin);
  if (limpia === loginNorm || limpia.startsWith(`${loginNorm}?`) || limpia.startsWith(`${loginNorm}/`)) {
    return undefined;
  }
  return limpia;
}

/**
 * Construye una **Defensa en 3 Capas** sincronizada sobre el mismo `userId` de sesión (patrón SolidStart):
 * 1. **Capa 1 (`middlewarePeticion`)**: protege peticiones HTTP completas (`/account/*`) respondiendo `302` antes de pintar HTML.
 * 2. **Capa 2 (`crearRutaProtegidaSinSegmento`)**: Pathless Route Guard que protege navegaciones cliente/SSR sin añadir segmento a la URL (`/sign-in` debe ir como hermana).
 * 3. **Capa 3 (`protegerFuncionServidor`)**: protege llamadas directas a funciones de servidor (`curl`, `/_server/*`) leyendo identidad únicamente del `contexto` de servidor.
 *
 * @param {{
 *   obtenerUsuarioId: (args: { request?: Request, contexto?: any }) => Promise<string | null | undefined> | string | null | undefined,
 *   rutaLogin?: string,
 *   prefijoProtegido?: string
 * }} config
 */
export function crearGuardiaTresCapas(config) {
  const rutaLogin = normalizarPathname(config.rutaLogin || '/sign-in');
  const prefijoProtegido = normalizarPathname(config.prefijoProtegido || '/account');

  const construirDestinoLogin = (destinoOriginal) => {
    const seguro = validarSiguienteRutaSegura(destinoOriginal, rutaLogin);
    if (!seguro) return rutaLogin;
    return `${rutaLogin}?next=${encodeURIComponent(seguro)}`;
  };

  /**
   * Capa 1: Middleware HTTP/Ruta — adjunta `userId` al contexto y redirige `302` si intenta entrar al prefijo protegido sin sesión.
   */
  const middlewarePeticion = async ({ request, contexto }) => {
    const userId = await config.obtenerUsuarioId({ request, contexto });
    if (contexto) contexto.set('userId', userId || null);

    if (request) {
      const u = new URL(request.url, 'http://mita.local');
      const rutaSolicitada = `${normalizarPathname(u.pathname)}${u.search}`;
      if (
        (u.pathname === prefijoProtegido || u.pathname.startsWith(`${prefijoProtegido}/`)) &&
        !userId
      ) {
        return redirigir(construirDestinoLogin(rutaSolicitada), 302);
      }
    }
    return undefined;
  };

  /**
   * Capa 2: Pathless Route Guard — agrupa rutas protegidas sin alterar la URL; redirige ANTES de renderizar.
   * @param {Array<Record<string, any>>} rutasHijas
   * @param {{ id?: string }} [opts={}]
   */
  const crearRutaProtegidaSinSegmento = (rutasHijas, opts = {}) => ({
    id: opts.id || 'guardia-usuario-pathless',
    loader: async ({ request, contexto }) => {
      const userId = contexto?.has('userId')
        ? contexto.get('userId')
        : await config.obtenerUsuarioId({ request, contexto });
      if (contexto) contexto.set('userId', userId || null);

      if (!userId) {
        const u = request ? new URL(request.url, 'http://mita.local') : null;
        const nextUrl = u ? `${normalizarPathname(u.pathname)}${u.search}` : prefijoProtegido;
        return redirigir(construirDestinoLogin(nextUrl), 302);
      }
      return { userId };
    },
    render: () => '<mita-outlet></mita-outlet>',
    children: rutasHijas
  });

  /**
   * Capa 3: Server Function Guard — exige `userId` desde el `contexto` (nunca desde argumentos del cliente).
   * @template {(...args: any[]) => any} T
   * @param {T} fnServidor
   */
  const protegerFuncionServidor = (fnServidor) => {
    return async (evento = {}, ...resto) => {
      const contexto = evento?.contexto;
      const userId = contexto?.has('userId')
        ? contexto.get('userId')
        : await config.obtenerUsuarioId({ request: evento?.request, contexto });

      if (!userId) {
        return redirigir(rutaLogin, 302);
      }
      return fnServidor({ ...evento, userId }, ...resto);
    };
  };

  return {
    rutaLogin,
    prefijoProtegido,
    construirDestinoLogin,
    validarSiguienteRutaSegura: (val) => validarSiguienteRutaSegura(val, rutaLogin),
    middlewarePeticion,
    crearRutaProtegidaSinSegmento,
    protegerFuncionServidor
  };
}

