// @ts-check
import { crearEstadoLocal } from './signals.js';
import { reportarErrorMita } from './errorHub.js';

/**
 * 🌐 Cliente HTTP Profesional y Consultas Reactivas de MitaDOM (`mita-dom/http` — Prioridad P1.4).
 *
 * - Valida `Content-Type` JSON (atrapa rutas que devuelven HTML 200 OK por error con `MITA_HTTP_HTML_INESPERADO`).
 * - Deduplica peticiones `GET` simultáneas sin promesas huérfanas (`finally().catch(() => {})`).
 * - Soporta cancelación con `AbortController`, circuit breaker offline y `resolverOrigenBase` (Local PC ↔ VPS).
 */

/**
 * Crea un cliente HTTP resiliente para consumir APIs REST / JSON.
 * @param {Object} [config={}]
 * @param {string} [config.origenBase='']
 * @param {() => string} [config.resolverOrigenBase]
 * @param {() => Record<string, string>} [config.obtenerHeaders]
 * @param {number} [config.esperaSinConexionMs=15000]
 * @param {typeof fetch} [config.fetchImpl]
 */
export function crearClienteHttpMita(config = {}) {
  const esperaSinConexionMs = typeof config.esperaSinConexionMs === 'number' ? config.esperaSinConexionMs : 15000;
  const fetchFn = config.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
  /** @type {Map<string, Promise<any>>} */
  const enVuelo = new Map();
  /** @type {Map<string, { expiraEn: number, datos: any }>} */
  const cacheGet = new Map();
  let circuitoAbiertoHasta = 0;

  const resolverUrl = (ruta) => {
    const base = typeof config.resolverOrigenBase === 'function'
      ? String(config.resolverOrigenBase() || '')
      : String(config.origenBase || '');
    if (/^https?:\/\//i.test(ruta)) return ruta;
    return `${base.replace(/\/+$/, '')}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
  };

  /**
   * Ejecuta una petición HTTP con protección JSON, deduplicación GET y circuit breaker.
   * @param {string} ruta
   * @param {Object} [opciones={}]
   * @param {string} [opciones.metodo='GET']
   * @param {any} [opciones.cuerpo]
   * @param {Record<string, string>} [opciones.headers]
   * @param {AbortSignal} [opciones.signal]
   * @param {boolean} [opciones.esperarJson=true]
   * @param {number} [opciones.cacheMs=0]
   * @param {boolean} [opciones.omitirCache=false]
   * @returns {Promise<any>}
   */
  async function solicitar(ruta, opciones = {}) {
    if (!fetchFn) {
      throw Object.assign(new Error('Fetch API no está disponible en este entorno.'), { codigo: 'MITA_HTTP_SIN_FETCH' });
    }

    const metodo = String(opciones.metodo || 'GET').toUpperCase();
    const esperarJson = opciones.esperarJson !== false;
    const urlFinal = resolverUrl(ruta);

    if (Date.now() < circuitoAbiertoHasta) {
      const err = Object.assign(
        new Error('Servidor temporalmente sin conexión (circuit breaker activo). Reintenta en unos segundos.'),
        { codigo: 'MITA_HTTP_CIRCUIT_OPEN', esRed: true }
      );
      throw err;
    }

    if (metodo === 'GET' && !opciones.omitirCache) {
      const hit = cacheGet.get(urlFinal);
      if (hit && hit.expiraEn > Date.now()) return hit.datos;
      if (!opciones.signal && enVuelo.has(urlFinal)) return enVuelo.get(urlFinal);
    }

    const headersBase = typeof config.obtenerHeaders === 'function' ? (config.obtenerHeaders() || {}) : {};
    /** @type {Record<string, string>} */
    const headers = {
      ...(esperarJson ? { Accept: 'application/json' } : {}),
      ...(opciones.cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headersBase,
      ...(opciones.headers || {})
    };

    const ejecutar = (async () => {
      const maxReintentos = Math.max(0, Math.min(5, Number(opciones.reintentos) || 0));
      const backoffBaseMs = Math.max(20, Number(opciones.backoffBaseMs) || 150);
      let respuesta;
      let intento = 0;

      while (true) {
        try {
          respuesta = await fetchFn(urlFinal, {
            method: metodo,
            headers,
            signal: opciones.signal,
            body: opciones.cuerpo !== undefined
              ? (typeof opciones.cuerpo === 'string' ? opciones.cuerpo : JSON.stringify(opciones.cuerpo))
              : undefined
          });
          const esTransitorio = respuesta.status === 502 || respuesta.status === 503 || respuesta.status === 504;
          if (esTransitorio && intento < maxReintentos) {
            intento += 1;
            await new Promise((r) => setTimeout(r, backoffBaseMs * (2 ** (intento - 1))));
            continue;
          }
          break;
        } catch (err) {
          if (err && err.name === 'AbortError') throw err;
          if (intento < maxReintentos) {
            intento += 1;
            await new Promise((r) => setTimeout(r, backoffBaseMs * (2 ** (intento - 1))));
            continue;
          }
          circuitoAbiertoHasta = Date.now() + esperaSinConexionMs;
          const errorRed = Object.assign(
            new Error(`Error de red al conectar con ${urlFinal}: ${err?.message || err}`),
            { codigo: 'MITA_HTTP_NETWORK_ERROR', esRed: true, causa: err }
          );
          reportarErrorMita({ codigo: 'MITA_HTTP_NETWORK_ERROR', tipo: 'HTTP_ERROR', componente: 'httpClient', fase: metodo, error: errorRed });
          throw errorRed;
        }
      }

      circuitoAbiertoHasta = 0;
      const contentType = String(respuesta.headers?.get?.('content-type') || '');
      const texto = await respuesta.text();

      if (esperarJson) {
        const pareceHtml = /text\/html/i.test(contentType) || /^\s*<(?:!doctype|html)/i.test(texto);
        if (pareceHtml) {
          const errHtml = Object.assign(
            new Error(`Se esperaba JSON desde ${urlFinal} pero el servidor devolvió HTML (status ${respuesta.status}). Revisa si falta el prefijo /api/v1.`),
            { codigo: 'MITA_HTTP_HTML_INESPERADO', status: respuesta.status, url: urlFinal }
          );
          reportarErrorMita({
            codigo: 'MITA_HTTP_HTML_INESPERADO',
            tipo: 'HTTP_ERROR',
            componente: 'httpClient',
            fase: metodo,
            error: errHtml,
            sugerencia: 'Verifica que la ruta exista en tu backend API y que no esté cayendo en el fallback SSR/HTML.'
          });
          throw errHtml;
        }
      }

      let datos = texto;
      if (esperarJson && texto) {
        try {
          datos = JSON.parse(texto);
        } catch (err) {
          throw Object.assign(new Error(`Respuesta JSON inválida desde ${urlFinal}: ${err.message}`), {
            codigo: 'MITA_HTTP_JSON_INVALIDO',
            status: respuesta.status
          });
        }
      } else if (esperarJson) {
        datos = null;
      }

      if (!respuesta.ok) {
        const msgServidor = datos && typeof datos === 'object' ? (datos.error || datos.message) : null;
        throw Object.assign(new Error(msgServidor || `Error HTTP ${respuesta.status} en ${urlFinal}`), {
          codigo: `MITA_HTTP_${respuesta.status}`,
          status: respuesta.status,
          payload: datos
        });
      }

      if (metodo === 'GET' && opciones.cacheMs && opciones.cacheMs > 0) {
        cacheGet.set(urlFinal, { expiraEn: Date.now() + opciones.cacheMs, datos });
      }
      return datos;
    })();

    if (metodo === 'GET' && !opciones.signal) {
      enVuelo.set(urlFinal, ejecutar);
      // Evitar Uncaught (in promise) al limpiar la tabla enVuelo cuando la petición falla
      ejecutar.finally(() => {
        enVuelo.delete(urlFinal);
      }).catch(() => {});
    }

    return ejecutar;
  }

  return {
    solicitar,
    get: (ruta, ops = {}) => solicitar(ruta, { ...ops, metodo: 'GET' }),
    post: (ruta, cuerpo, ops = {}) => solicitar(ruta, { ...ops, metodo: 'POST', cuerpo }),
    patch: (ruta, cuerpo, ops = {}) => solicitar(ruta, { ...ops, metodo: 'PATCH', cuerpo }),
    put: (ruta, cuerpo, ops = {}) => solicitar(ruta, { ...ops, metodo: 'PUT', cuerpo }),
    delete: (ruta, ops = {}) => solicitar(ruta, { ...ops, metodo: 'DELETE' }),
    limpiarCache: () => {
      cacheGet.clear();
      circuitoAbiertoHasta = 0;
    },
    estaCircuitoAbierto: () => Date.now() < circuitoAbiertoHasta
  };
}

/**
 * Crea una consulta reactiva con `AbortController` automático (cancela consultas anteriores ante race conditions).
 * @template T
 * @param {Object} opciones
 * @param {ReturnType<typeof crearClienteHttpMita>} opciones.cliente
 * @param {string} [opciones.nombre='consulta-http']
 * @param {string | (() => string)} opciones.ruta
 * @param {T | null} [opciones.valorInicial=null]
 * @param {boolean} [opciones.cargarAlInicio=false]
 * @param {(raw: any) => T} [opciones.transformar]
 */
export function crearConsultaReactiva({
  cliente,
  nombre = 'consulta-http',
  ruta,
  valorInicial = null,
  cargarAlInicio = false,
  transformar = (x) => x
}) {
  const estado = crearEstadoLocal(
    { cargando: false, datos: valorInicial, error: null, actualizadoEn: null },
    { nombre }
  );
  /** @type {AbortController | null} */
  let controladorActivo = null;

  const cancelar = () => {
    if (controladorActivo) {
      controladorActivo.abort();
      controladorActivo = null;
    }
  };

  const recargar = async (opcionesExtra = {}) => {
    cancelar();
    controladorActivo = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const miControlador = controladorActivo;
    estado.patch({ cargando: true, error: null });

    try {
      const url = typeof ruta === 'function' ? ruta() : ruta;
      const crudo = await cliente.get(url, { ...opcionesExtra, signal: miControlador?.signal });
      if (miControlador?.signal?.aborted) return null;
      const datos = transformar(crudo);
      estado.patch({ cargando: false, datos, error: null, actualizadoEn: new Date().toISOString() });
      return datos;
    } catch (err) {
      if (err && err.name === 'AbortError') return null;
      estado.patch({ cargando: false, error: err instanceof Error ? err.message : String(err) });
      return null;
    }
  };

  if (cargarAlInicio) {
    recargar().catch(() => {});
  }

  return {
    estado,
    recargar,
    cancelar,
    limpiar: () => {
      cancelar();
      estado.destroy();
    }
  };
}

export { crearConsultaSWR } from './httpSwr.js';
