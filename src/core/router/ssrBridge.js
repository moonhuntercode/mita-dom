// @ts-check
import { reportarErrorMita } from '../errorHub.js';

/**
 * 🌉 Puente Oficial SSR Híbrido Avanzado (Express / Node ↔ SPA Light DOM) — v2.11.0.
 *
 * - Middlewares encadenados (`middlewares: [mw1, mw2]`) + `guardiaAntesDeNavegar` (bloqueo/redirección).
 * - Prefetch inteligente con caché TTL (`precargarRuta(url)`) para transiciones instantáneas al hover/viewport.
 * - Restauración de scroll por ruta, preservación de `#hash` y `customElements.upgrade()` en islas montadas.
 * - Actualiza `history.pushState` ANTES de montar `<main>`, garantizando lectura consistente de la URL.
 */

/**
 * Crea un navegador híbrido SSR+SPA avanzado, configurable y testeable.
 * @param {Object} [opciones={}]
 * @param {string} [opciones.endpointPagina='/api/v1/page']
 * @param {string} [opciones.selectorMain='main']
 * @param {number} [opciones.prefetchTtlMs=30000]
 * @param {Array<(ctx: { destino: string, actual: string }) => boolean | { permitir?: boolean, redirigirA?: string } | Promise<any>>} [opciones.middlewares]
 * @param {(destino: string) => string} [opciones.resolverUrlEndpoint]
 * @param {(destino: string) => boolean | { permitir?: boolean, redirigirA?: string } | Promise<boolean | { permitir?: boolean, redirigirA?: string }>} [opciones.guardiaAntesDeNavegar]
 * @param {(pagina: { url: string, title?: string, mainHtml?: string, initialState?: any, desdePrefetch?: boolean }) => void} [opciones.alNavegar]
 * @param {(destino: string, error: Error) => void} [opciones.alFallarNavegacion]
 * @param {typeof fetch} [opciones.fetchImpl]
 */
export function crearNavegadorMita(opciones = {}) {
  const endpointPagina = opciones.endpointPagina || '/api/v1/page';
  const selectorMain = opciones.selectorMain || 'main';
  const prefetchTtlMs = typeof opciones.prefetchTtlMs === 'number' ? opciones.prefetchTtlMs : 30000;
  const middlewares = Array.isArray(opciones.middlewares) ? opciones.middlewares : [];
  const fetchFn = opciones.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);

  /** @type {Map<string, { expiraEn: number, data: any, status: number }>} */
  const cachePrefetch = new Map();
  /** @type {Map<string, number>} */
  const scrollPorRuta = new Map();
  let rutaActualLocal = typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/';

  const normalizarDestino = (raw) => {
    const str = String(raw || '/').trim() || '/';
    return str.startsWith('/') ? str : `/${str}`;
  };

  const construirUrlApi = (rutaSinHash) => (
    typeof opciones.resolverUrlEndpoint === 'function'
      ? opciones.resolverUrlEndpoint(rutaSinHash)
      : `${endpointPagina}?url=${encodeURIComponent(rutaSinHash)}`
  );

  /**
   * Precarga una ruta SSR en segundo plano y la almacena en caché TTL para navegación instantánea.
   * @param {string} destinoRaw
   * @returns {Promise<boolean>}
   */
  async function precargarRuta(destinoRaw) {
    if (!fetchFn) return false;
    const destino = normalizarDestino(destinoRaw).split('#')[0] || '/';
    const existente = cachePrefetch.get(destino);
    if (existente && existente.expiraEn > Date.now()) return true;
    try {
      const res = await fetchFn(construirUrlApi(destino), { headers: { Accept: 'application/json' } });
      if (!res.ok) return false;
      const data = await res.json();
      cachePrefetch.set(destino, { expiraEn: Date.now() + prefetchTtlMs, data, status: res.status });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Navega a una ruta interna aplicando middlewares, guardias, prefetch caché y scroll restoration.
   * @param {string} destinoRaw
   * @param {{ reemplazarHistorial?: boolean, restaurarScroll?: boolean, omitirCache?: boolean }} [opts={}]
   * @returns {Promise<{ ok: boolean, url: string, bloqueado?: boolean, redirigidoA?: string, status?: number, desdePrefetch?: boolean }>}
   */
  async function navegarA(destinoRaw, opts = {}) {
    const destinoCompleto = normalizarDestino(destinoRaw);
    const [rutaSinHash, hashFrag = ''] = destinoCompleto.split('#');
    const destino = rutaSinHash || '/';

    // 1. Middlewares encadenados + guardiaAntesDeNavegar
    const cadena = [...middlewares];
    if (typeof opciones.guardiaAntesDeNavegar === 'function') {
      cadena.push(({ destino: d }) => opciones.guardiaAntesDeNavegar(d));
    }

    for (const mw of cadena) {
      const veredicto = await mw({ destino, actual: rutaActualLocal });
      if (veredicto === false) return { ok: false, url: destino, bloqueado: true };
      if (veredicto && typeof veredicto === 'object') {
        if (veredicto.redirigirA && veredicto.redirigirA !== destino) {
          return navegarA(veredicto.redirigirA, { reemplazarHistorial: true });
        }
        if (veredicto.permitir === false) return { ok: false, url: destino, bloqueado: true };
      }
    }

    if (!fetchFn) {
      throw new Error('[MitaDOM] crearNavegadorMita requiere fetch disponible.');
    }

    if (typeof window !== 'undefined' && typeof window.scrollY === 'number') {
      scrollPorRuta.set(rutaActualLocal, window.scrollY);
    }

    try {
      let data;
      let status = 200;
      let desdePrefetch = false;
      const hit = !opts.omitirCache ? cachePrefetch.get(destino) : null;
      if (hit && hit.expiraEn > Date.now()) {
        data = hit.data;
        status = hit.status;
        desdePrefetch = true;
      } else {
        const res = await fetchFn(construirUrlApi(destino), { headers: { Accept: 'application/json' } });
        status = res.status;
        if (!res.ok) {
          throw Object.assign(new Error(`Error HTTP ${res.status} al cargar ${destino}`), { status: res.status });
        }
        data = await res.json();
      }

      // Orden crítico: actualizar URL en history ANTES de montar el nuevo <main>
      if (typeof window !== 'undefined' && window.history) {
        if (opts.reemplazarHistorial && typeof window.history.replaceState === 'function') {
          window.history.replaceState({ url: destinoCompleto }, '', destinoCompleto);
        } else if (typeof window.history.pushState === 'function') {
          window.history.pushState({ url: destinoCompleto }, '', destinoCompleto);
        }
      }

      if (typeof document !== 'undefined') {
        if (data.title) document.title = data.title;
        if (typeof data.mainHtml === 'string') {
          const actualMain = document.querySelector(selectorMain);
          if (actualMain) {
            const tpl = document.createElement('template');
            tpl.innerHTML = data.mainHtml.trim();
            const nuevoMain = tpl.content.firstElementChild;
            if (nuevoMain) {
              actualMain.replaceWith(nuevoMain);
              if (typeof customElements !== 'undefined' && typeof customElements.upgrade === 'function') {
                customElements.upgrade(nuevoMain);
              }
            }
          }
        }
        if (hashFrag) {
          document.getElementById(hashFrag)?.scrollIntoView?.();
        } else if (opts.restaurarScroll && scrollPorRuta.has(destino) && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, scrollPorRuta.get(destino) || 0);
        } else if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo(0, 0);
        }
      }

      rutaActualLocal = destino;
      if (typeof opciones.alNavegar === 'function') {
        opciones.alNavegar({ url: destinoCompleto, title: data.title, mainHtml: data.mainHtml, initialState: data.initialState, desdePrefetch });
      }
      return { ok: true, url: destinoCompleto, status, desdePrefetch };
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

  return {
    navegarA,
    precargarRuta,
    limpiarPrefetch: () => cachePrefetch.clear(),
    obtenerScrollGuardado: (ruta) => scrollPorRuta.get(normalizarDestino(ruta).split('#')[0]) ?? 0
  };
}

/**
 * Habilita prefetch predictivo en enlaces internos (`<a href="/...">`) al pasar el puntero (`pointerenter`)
 * o recibir foco de teclado (`focusin`), reutilizando `navegador.precargarRuta()`.
 * @param {{ precargarRuta: (destino: string) => Promise<any> }} navegador Instancia devuelta por `crearNavegadorMita`
 * @param {{ raiz?: Document | Element, selector?: string, ignorarAtributo?: string, alPrecargar?: (href: string) => void }} [opciones]
 * @returns {() => void} Función de limpieza RAII para desconectar los listeners
 */
export function habilitarPrefetchEnlaces(navegador, opciones = {}) {
  const raiz = opciones.raiz || (typeof document !== 'undefined' ? document : null);
  if (!raiz || !navegador || typeof navegador.precargarRuta !== 'function') return () => {};

  const selector = opciones.selector || 'a[href^="/"]';
  const ignorarAttr = opciones.ignorarAtributo || 'data-mita-no-prefetch';
  const enVuelo = new Set();

  const dispararPrefetch = (ev) => {
    const objetivo = /** @type {Element | null} */ (ev?.target);
    const enlace = objetivo && typeof objetivo.closest === 'function' ? objetivo.closest(selector) : null;
    if (!enlace || enlace.hasAttribute(ignorarAttr)) return;
    const href = enlace.getAttribute('href') || '';
    if (!href || href.startsWith('//') || href.startsWith('#') || enVuelo.has(href)) return;

    enVuelo.add(href);
    Promise.resolve(navegador.precargarRuta(href))
      .then(() => {
        if (typeof opciones.alPrecargar === 'function') opciones.alPrecargar(href);
      })
      .finally(() => {
        enVuelo.delete(href);
      });
  };

  raiz.addEventListener('pointerenter', dispararPrefetch, true);
  raiz.addEventListener('focusin', dispararPrefetch, true);

  return () => {
    raiz.removeEventListener('pointerenter', dispararPrefetch, true);
    raiz.removeEventListener('focusin', dispararPrefetch, true);
    enVuelo.clear();
  };
}
