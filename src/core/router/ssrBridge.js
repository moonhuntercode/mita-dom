// @ts-check
import { reportarErrorMita } from '../errorHub.js';

/**
 * 🌉 Puente Oficial SSR Híbrido (Express / Node ↔ SPA Light DOM) — Prioridad P2.1.
 *
 * Consume un endpoint JSON de páginas (ej. `/api/v1/page?url=/admin/contenido`)
 * aplicando guardias antes de navegar y actualizando `history.pushState` ANTES de
 * inyectar `<main>`, para que los Web Components montados lean siempre la URL actual.
 */

/**
 * Crea un navegador híbrido SSR+SPA configurable y testeable.
 * @param {Object} [opciones={}]
 * @param {string} [opciones.endpointPagina='/api/v1/page']
 * @param {string} [opciones.selectorMain='main']
 * @param {(destino: string) => string} [opciones.resolverUrlEndpoint]
 * @param {(destino: string) => boolean | { permitir?: boolean, redirigirA?: string } | Promise<boolean | { permitir?: boolean, redirigirA?: string }>} [opciones.guardiaAntesDeNavegar]
 * @param {(pagina: { url: string, title?: string, mainHtml?: string, initialState?: any }) => void} [opciones.alNavegar]
 * @param {(destino: string, error: Error) => void} [opciones.alFallarNavegacion]
 * @param {typeof fetch} [opciones.fetchImpl]
 */
export function crearNavegadorMita(opciones = {}) {
  const endpointPagina = opciones.endpointPagina || '/api/v1/page';
  const selectorMain = opciones.selectorMain || 'main';
  const fetchFn = opciones.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);

  /**
   * Navega a una ruta interna consumiendo el endpoint SSR híbrido.
   * @param {string} destinoRaw
   * @param {{ reemplazarHistorial?: boolean }} [opts={}]
   * @returns {Promise<{ ok: boolean, url: string, bloqueado?: boolean, redirigidoA?: string, status?: number }>}
   */
  async function navegarA(destinoRaw, opts = {}) {
    const destino = String(destinoRaw || '/').startsWith('/') ? String(destinoRaw || '/') : `/${destinoRaw}`;

    if (typeof opciones.guardiaAntesDeNavegar === 'function') {
      const veredicto = await opciones.guardiaAntesDeNavegar(destino);
      if (veredicto === false) {
        return { ok: false, url: destino, bloqueado: true };
      }
      if (veredicto && typeof veredicto === 'object') {
        if (veredicto.redirigirA && veredicto.redirigirA !== destino) {
          return navegarA(veredicto.redirigirA, { reemplazarHistorial: true });
        }
        if (veredicto.permitir === false) {
          return { ok: false, url: destino, bloqueado: true };
        }
      }
    }

    if (!fetchFn) {
      throw new Error('[MitaDOM] crearNavegadorMita requiere fetch disponible.');
    }

    const urlApi = typeof opciones.resolverUrlEndpoint === 'function'
      ? opciones.resolverUrlEndpoint(destino)
      : `${endpointPagina}?url=${encodeURIComponent(destino)}`;

    try {
      const res = await fetchFn(urlApi, { headers: { Accept: 'application/json' } });
      if (!res.ok) {
        throw Object.assign(new Error(`Error HTTP ${res.status} al cargar ${destino}`), { status: res.status });
      }
      const data = await res.json();

      // Orden crítico: actualizar la URL en history ANTES de montar el nuevo <main>
      if (typeof window !== 'undefined' && window.history) {
        if (opts.reemplazarHistorial && typeof window.history.replaceState === 'function') {
          window.history.replaceState({ url: destino }, '', destino);
        } else if (typeof window.history.pushState === 'function') {
          window.history.pushState({ url: destino }, '', destino);
        }
      }

      if (typeof document !== 'undefined') {
        if (data.title) document.title = data.title;
        if (typeof data.mainHtml === 'string') {
          const actualMain = document.querySelector(selectorMain);
          if (actualMain) {
            actualMain.outerHTML = data.mainHtml;
          }
        }
      }

      if (typeof opciones.alNavegar === 'function') {
        opciones.alNavegar({ url: destino, title: data.title, mainHtml: data.mainHtml, initialState: data.initialState });
      }
      return { ok: true, url: destino, status: res.status };
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      reportarErrorMita({
        codigo: 'MITA_NAV_ERROR',
        tipo: 'NAVIGATION_ERROR',
        componente: 'crearNavegadorMita',
        fase: 'navegarA',
        error: errorObj
      });
      if (typeof opciones.alFallarNavegacion === 'function') {
        opciones.alFallarNavegacion(destino, errorObj);
      }
      return { ok: false, url: destino, status: /** @type {any} */ (errorObj).status || 0 };
    }
  }

  return { navegarA };
}
