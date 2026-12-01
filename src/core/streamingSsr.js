// @ts-check
/**
 * 🌊 MitaDOM Streaming SSR (`ReadableStream` Out-of-Order) + Suspense / `<Await>` Isomórfico (v2.9.0)
 *
 * Resuelve 3 brechas clave de arquitecturas modernas (React 19 / React Router v8 / SolidStart / Qwik):
 * 1. Suspense & `<Await>` en Light DOM (`esperarDatos`, `crearLimiteSuspense`) con umbral anti-flash y Error Boundary.
 * 2. Streaming SSR real (`renderizarStreamSSR`, `diferirEnStream`) usando Web Streams estándar (`ReadableStream<Uint8Array>`):
 *    envía el `<head>` y el shell instantáneamente (TTFB mínimo) e inyecta chunks HTML out-of-order cuando cada promesa resuelve.
 * 3. SSR Request-Scoped (`crearManejadorPeticionSSR` + `crearMiddlewareExpressSSR`):
 *    100% aislado por petición (0 estado global compartido entre usuarios concurrentes), con soporte de
 *    Resource Routes, redirects HTTP `302`, status codes `404`/`500` e hidratación segura anti-XSS.
 */

import { crearContextoRouter, crearManejadorEstatico, esErrorDeRuta } from './dataRouter.js';

const SIMBOLO_FRAGMENTO_STREAM = Symbol.for('mita.ssr.fragmentoDiferido');

/**
 * Escapa JSON para incrustarlo en `<script>` sin vulnerabilidad XSS (`</script>`, `<!--`, U+2028/U+2029).
 * @param {any} valor
 * @returns {string}
 */
export function escaparJsonParaHtml(valor) {
  return JSON.stringify(valor ?? null)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function escaparTextoHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// 1. SUSPENSE & <AWAIT> EN CLIENTE (LIGHT DOM SEMÁNTICO)
// ============================================================================

/**
 * Primitiva `<Await>` / Suspense individual en Light DOM (`esperarDatos`).
 * - Muestra `fallback` mientras la promesa está pendiente (con `umbralMs` anti-parpadeo opcional).
 * - Al resolver, reemplaza con `mostrar(valor)`.
 * - Si falla, activa el Error Boundary local `enError(error)`.
 * - Devuelve `cancelar()` para evitar mutaciones si el componente se desmonta antes de terminar.
 *
 * @template T
 * @param {{
 *   promesa: Promise<T> | T,
 *   contenedor: HTMLElement | null,
 *   fallback?: string | (() => string),
 *   mostrar: (valor: T) => string,
 *   enError?: (error: Error) => string,
 *   umbralMs?: number
 * }} config
 * @returns {{ cancelar: () => void, listo: Promise<void> }}
 */
export function esperarDatos(config) {
  const {
    promesa,
    contenedor,
    fallback = '<p aria-busy="true">Cargando datos...</p>',
    mostrar,
    enError = (err) => `<section role="alert"><p>Error al cargar: ${escaparTextoHtml(err.message)}</p></section>`,
    umbralMs = 0
  } = config;

  let cancelado = false;
  let resuelto = false;
  let temporizador = null;

  const pintarFallback = () => {
    if (cancelado || resuelto || !contenedor) return;
    contenedor.setAttribute('aria-busy', 'true');
    contenedor.innerHTML = typeof fallback === 'function' ? fallback() : fallback;
  };

  if (umbralMs > 0) {
    temporizador = setTimeout(pintarFallback, umbralMs);
  } else {
    pintarFallback();
  }

  const listo = Promise.resolve(promesa)
    .then((valor) => {
      resuelto = true;
      if (temporizador) clearTimeout(temporizador);
      if (cancelado || !contenedor) return;
      contenedor.removeAttribute('aria-busy');
      contenedor.innerHTML = String(mostrar(valor) ?? '');
    })
    .catch((err) => {
      resuelto = true;
      if (temporizador) clearTimeout(temporizador);
      if (cancelado || !contenedor) return;
      contenedor.removeAttribute('aria-busy');
      const errorObj = err instanceof Error ? err : new Error(String(err));
      contenedor.innerHTML = String(enError(errorObj) ?? '');
    });

  return {
    listo,
    cancelar() {
      cancelado = true;
      if (temporizador) clearTimeout(temporizador);
    }
  };
}

/**
 * Frontera Suspense coordinada para múltiples promesas simultáneas (`crearLimiteSuspense`).
 * Mantiene un único `fallback` coherente hasta que todas las fuentes resuelven, evitando cascadas de spinners.
 *
 * @param {{
 *   contenedor: HTMLElement | null,
 *   fallback?: string | (() => string),
 *   enError?: (error: Error) => string,
 *   umbralMs?: number
 * }} opciones
 */
export function crearLimiteSuspense(opciones) {
  const {
    contenedor,
    fallback = '<p aria-busy="true">Cargando sección...</p>',
    enError = (err) => `<section role="alert"><p>Error en Suspense: ${escaparTextoHtml(err.message)}</p></section>`,
    umbralMs = 0
  } = opciones;

  let cancelacionActiva = null;

  return {
    /**
     * Espera un mapa de promesas `{ usuario: fetchUser(), pedidos: fetchOrders() }` y renderiza al estar todas listas.
     * @param {Record<string, Promise<any> | any>} mapaPromesas
     * @param {(resultados: Record<string, any>) => string} renderFinal
     */
    ejecutar(mapaPromesas, renderFinal) {
      if (cancelacionActiva) cancelacionActiva();
      const claves = Object.keys(mapaPromesas);
      const promesaConjunta = Promise.all(claves.map((k) => Promise.resolve(mapaPromesas[k]))).then((valores) => {
        /** @type {Record<string, any>} */
        const combinado = {};
        claves.forEach((k, idx) => {
          combinado[k] = valores[idx];
        });
        return combinado;
      });

      const handle = esperarDatos({
        promesa: promesaConjunta,
        contenedor,
        fallback,
        mostrar: renderFinal,
        enError,
        umbralMs
      });

      cancelacionActiva = handle.cancelar;
      return handle;
    },

    destruir() {
      if (cancelacionActiva) {
        cancelacionActiva();
        cancelacionActiva = null;
      }
    }
  };
}

// ============================================================================
// 2. STREAMING SSR REAL (OUT-OF-ORDER HTML STREAM CON ReadableStream)
// ============================================================================

/**
 * Micro-runtime inline (~240 bytes) para reemplazar placeholders de Suspense
 * a medida que llegan chunks HTML out-of-order desde el servidor.
 */
const SCRIPT_SWAP_STREAM =
  '<script>window.__mitaSwap=function(i){var t=document.getElementById("mita-tpl-"+i),s=document.querySelector(\'[data-mita-suspense="\'+i+\'"]\');if(t&&s){s.replaceWith(t.content.cloneNode(true));t.remove();}};</script>';

/**
 * Declara un fragmento asíncrono diferido para Streaming SSR (`diferirEnStream`).
 * Se pinta primero su `fallback` dentro del shell y cuando `promesa` resuelve
 * se transmite el HTML real en un chunk posterior del `ReadableStream`.
 *
 * @template T
 * @param {Promise<T> | (() => Promise<T>)} promesaOFabrica
 * @param {{
 *   id: string,
 *   fallback?: string,
 *   renderizar: (valor: T) => string,
 *   enError?: (error: Error) => string
 * }} opciones
 */
export function diferirEnStream(promesaOFabrica, opciones) {
  const {
    id,
    fallback = '<p aria-busy="true">Cargando...</p>',
    renderizar,
    enError = (err) => `<section role="alert"><p>Error diferido: ${escaparTextoHtml(err.message)}</p></section>`
  } = opciones;

  return {
    [SIMBOLO_FRAGMENTO_STREAM]: true,
    id,
    placeholderHtml: `<section data-mita-suspense="${escaparTextoHtml(id)}" aria-busy="true">${fallback}</section>`,
    resolver() {
      const promesa = typeof promesaOFabrica === 'function' ? promesaOFabrica() : promesaOFabrica;
      return Promise.resolve(promesa)
        .then((valor) => String(renderizar(valor) ?? ''))
        .catch((err) => {
          const errorObj = err instanceof Error ? err : new Error(String(err));
          return String(enError(errorObj) ?? '');
        });
    }
  };
}

/**
 * Determina si un objeto es un fragmento diferido creado con `diferirEnStream()`.
 * @param {any} valor
 * @returns {boolean}
 */
export function esFragmentoStream(valor) {
  return Boolean(valor && valor[SIMBOLO_FRAGMENTO_STREAM] === true);
}

/**
 * Renderiza un documento HTML completo en **Streaming SSR real** (`ReadableStream<Uint8Array>`).
 * - Chunk 1 inmediato: `<!doctype html>...<head>...</head><body>...shell con placeholders...`
 * - Chunks 2..N (out-of-order): `<template id="mita-tpl-ID">HTML</template><script>window.__mitaSwap("ID")</script>`
 * - Chunk final: `window.__MITA_HYDRATION__` escapado contra XSS + `</body></html>`.
 *
 * @param {{
 *   head?: string,
 *   shell: string,
 *   fragmentosDiferidos?: Array<ReturnType<typeof diferirEnStream>>,
 *   datosHidratacion?: Record<string, any> | null,
 *   lang?: string,
 *   tiempoMaximoMs?: number
 * }} opciones
 * @returns {ReadableStream<Uint8Array>}
 */
export function renderizarStreamSSR(opciones) {
  const {
    head = '<title>MitaDOM SSR Stream</title>',
    shell = '',
    fragmentosDiferidos = [],
    datosHidratacion = null,
    lang = 'es',
    tiempoMaximoMs = 8000
  } = opciones;

  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      const encolar = (texto) => controller.enqueue(encoder.encode(texto));

      // 1. Flush inmediato del shell + runtime de swap (TTFB instantáneo)
      const inicioHtml =
        `<!doctype html><html lang="${escaparTextoHtml(lang)}"><head>${head}</head><body>` +
        `${fragmentosDiferidos.length > 0 ? SCRIPT_SWAP_STREAM : ''}` +
        `${shell}`;
      encolar(inicioHtml);

      // 2. Transmitir cada fragmento diferido apenas resuelva (out-of-order)
      if (fragmentosDiferidos.length > 0) {
        let tiempoAgotado = false;
        const timer = setTimeout(() => {
          tiempoAgotado = true;
        }, tiempoMaximoMs);

        const tareas = fragmentosDiferidos.map((frag) =>
          Promise.race([
            frag.resolver(),
            new Promise((resolve) =>
              setTimeout(
                () => resolve(`<section role="alert" data-mita-timeout="${escaparTextoHtml(frag.id)}">Tiempo de espera excedido.</section>`),
                tiempoMaximoMs
              )
            )
          ]).then((htmlResuelto) => {
            if (tiempoAgotado) return;
            const idSeguro = escaparTextoHtml(frag.id);
            const idJs = escaparJsonParaHtml(frag.id);
            encolar(`<template id="mita-tpl-${idSeguro}">${htmlResuelto}</template><script>window.__mitaSwap(${idJs});</script>`);
          })
        );

        await Promise.all(tareas);
        clearTimeout(timer);
      }

      // 3. Inyectar estado hidratable serializado de forma segura y cerrar documento
      if (datosHidratacion !== null && datosHidratacion !== undefined) {
        encolar(`<script>window.__MITA_HYDRATION__=${escaparJsonParaHtml(datosHidratacion)};</script>`);
      }

      encolar('</body></html>');
      controller.close();
    }
  });
}

/**
 * Consume un `ReadableStream<Uint8Array>` completo a string UTF-8 (útil en SSG, tests o bots).
 * @param {ReadableStream<Uint8Array>} stream
 * @returns {Promise<string>}
 */
export async function leerStreamComoTexto(stream) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let salida = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    salida += decoder.decode(value, { stream: true });
  }
  salida += decoder.decode();
  return salida;
}

// ============================================================================
// 3. MANEJADOR SSR REQUEST-SCOPED (WEB FETCH STANDARD + ADAPTADOR EXPRESS)
// ============================================================================

/**
 * Crea un gestor de `<head>` aislado por petición HTTP (sin singletons globales).
 * Garantiza 0 contaminación entre usuarios concurrentes en Node/Express/Edge.
 */
export function crearHeadPorPeticion(tituloInicial = 'MitaDOM App') {
  let estado = { title: tituloInicial, meta: [], links: [] };
  return {
    useHead(cfg = {}) {
      estado = {
        title: cfg.title ?? estado.title,
        meta: Array.isArray(cfg.meta) ? cfg.meta : estado.meta,
        links: Array.isArray(cfg.links) ? cfg.links : estado.links
      };
    },
    renderHtml() {
      let html = `<title>${escaparTextoHtml(estado.title)}</title>`;
      for (const m of estado.meta) {
        const attrs = Object.entries(m)
          .map(([k, v]) => `${escaparTextoHtml(k)}="${escaparTextoHtml(v)}"`)
          .join(' ');
        html += `<meta ${attrs}>`;
      }
      for (const l of estado.links) {
        const attrs = Object.entries(l)
          .map(([k, v]) => `${escaparTextoHtml(k)}="${escaparTextoHtml(v)}"`)
          .join(' ');
        html += `<link ${attrs}>`;
      }
      return html;
    },
    obtener() {
      return { ...estado };
    }
  };
}

/**
 * Crea un manejador HTTP SSR/Streaming estándar (`(Request) => Promise<Response>`).
 * - 100% Request-Scoped: cada petición tiene su propio `contexto` y `head` aislados.
 * - Soporta Resource Routes (si la ruta no tiene `render` y su `loader`/`action` devuelve datos/Response).
 * - Soporta redirecciones (`302`), códigos `404`/`500`, headers personalizados y Streaming SSR con `diferirEnStream`.
 *
 * @param {{
 *   rutas: Array<Record<string, any>>,
 *   streaming?: boolean,
 *   lang?: string,
 *   tiempoMaximoMs?: number
 * }} config
 */
export function crearManejadorPeticionSSR(config) {
  const { rutas, streaming = true, lang = 'es', tiempoMaximoMs = 8000 } = config;
  const manejadorEstatico = crearManejadorEstatico(rutas);

  /**
   * @param {Request} request
   * @returns {Promise<Response>}
   */
  return async function manejarPeticion(request) {
    const headPeticion = crearHeadPorPeticion();
    const contexto = crearContextoRouter({ head: headPeticion });

    let formData = null;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      const ct = request.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        formData = await request.clone().json().catch(() => null);
      } else if (ct.includes('multipart/form-data') || ct.includes('application/x-www-form-urlencoded')) {
        formData = await request.clone().formData().catch(() => null);
      }
    }

    const res = await manejadorEstatico.consultar(request, { formData, contexto });

    if (res.tipo === 'redireccion' || res.tipo === 'respuesta') {
      return res.response;
    }

    // Resource Route: ruta hoja sin `render` ni `elemento` -> devolver JSON directamente
    const hoja = res.coincidencias[res.coincidencias.length - 1];
    if (hoja && !hoja.ruta.render && !hoja.ruta.elemento && res.tipo === 'ok') {
      const idHoja = hoja.ruta.id || hoja.ruta.path || 'index';
      const payload = res.datosAccion ?? res.datosLoaders[idHoja] ?? null;
      const headers = new Headers(res.headers);
      headers.set('content-type', 'application/json; charset=utf-8');
      return new Response(JSON.stringify(payload), { status: res.status, headers });
    }

    // Componer HTML anidado (padre -> hijo sustituyendo `<mita-outlet></mita-outlet>`)
    /** @type {Array<ReturnType<typeof diferirEnStream>>} */
    const fragmentosDiferidos = [];
    const registrarDiferido = (frag) => {
      fragmentosDiferidos.push(frag);
      return frag.placeholderHtml;
    };

    let shellHtml = '';
    if (res.coincidencias.length === 0) {
      const err404 = res.errores.root;
      headPeticion.useHead({ title: '404 — No encontrado' });
      shellHtml = `<main role="alert"><h1>404</h1><p>${escaparTextoHtml(err404?.data || 'Ruta no encontrada')}</p></main>`;
    } else {
      for (let i = 0; i < res.coincidencias.length; i += 1) {
        const match = res.coincidencias[i];
        const id = match.ruta.id || match.ruta.path || (match.ruta.index ? `index-${i}` : `ruta-${i}`);
        const errorRuta = res.errores[id];
        const datosRuta = res.datosLoaders[id];

        // Meta estática o dinámica por ruta (aislada a headPeticion!)
        if (typeof match.ruta.meta === 'function') {
          headPeticion.useHead(match.ruta.meta({ datos: datosRuta, params: match.params, contexto }));
        } else if (match.ruta.meta && typeof match.ruta.meta === 'object') {
          headPeticion.useHead(match.ruta.meta);
        }

        let bloque = '';
        if (errorRuta) {
          bloque =
            typeof match.ruta.errorBoundary === 'function'
              ? String(match.ruta.errorBoundary({ error: errorRuta, params: match.params }) ?? '')
              : `<section role="alert"><p>${escaparTextoHtml(esErrorDeRuta(errorRuta) ? `${errorRuta.status} ${errorRuta.statusText}` : errorRuta.message)}</p></section>`;
        } else if (typeof match.ruta.render === 'function') {
          bloque = String(
            match.ruta.render({
              datos: datosRuta,
              datosAccion: res.datosAccion,
              params: match.params,
              contexto,
              head: headPeticion,
              diferir: registrarDiferido
            }) ?? ''
          );
        } else if (typeof match.ruta.elemento === 'string') {
          bloque = match.ruta.elemento;
        }

        if (i === 0) {
          shellHtml = bloque;
        } else if (shellHtml.includes('<mita-outlet></mita-outlet>')) {
          shellHtml = shellHtml.replace('<mita-outlet></mita-outlet>', bloque);
        } else if (shellHtml.includes('<mita-outlet/>')) {
          shellHtml = shellHtml.replace('<mita-outlet/>', bloque);
        } else {
          shellHtml += bloque;
        }

        if (errorRuta) break;
      }
    }

    // Serializar solo loaders serializables (omitiendo funciones/promesas diferidas)
    /** @type {Record<string, any>} */
    const loadersHidratables = {};
    for (const [k, v] of Object.entries(res.datosLoaders)) {
      if (!esFragmentoStream(v) && typeof v !== 'function') {
        loadersHidratables[k] = v;
      }
    }

    const stream = renderizarStreamSSR({
      head: headPeticion.renderHtml(),
      shell: shellHtml,
      fragmentosDiferidos,
      datosHidratacion: {
        datosLoaders: loadersHidratables,
        datosAccion: res.datosAccion,
        status: res.status
      },
      lang,
      tiempoMaximoMs
    });

    const headers = new Headers(res.headers);
    headers.set('content-type', 'text/html; charset=utf-8');

    if (streaming) {
      return new Response(stream, { status: res.status, headers });
    }

    const htmlCompleto = await leerStreamComoTexto(stream);
    return new Response(htmlCompleto, { status: res.status, headers });
  };
}

/**
 * Adaptador ligero para conectar `crearManejadorPeticionSSR` directamente en Express 5 (`app.use(...)`).
 * Soporta tanto respuestas completas como Streaming SSR chunk-by-chunk vía `res.write()`.
 *
 * @param {(req: Request) => Promise<Response>} manejadorSSR
 */
export function crearMiddlewareExpressSSR(manejadorSSR) {
  return async function middlewareExpressMita(req, res, next) {
    try {
      const protocolo = req.protocol || 'http';
      const host = req.get?.('host') || req.headers?.host || 'localhost';
      const url = `${protocolo}://${host}${req.originalUrl || req.url}`;

      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers || {})) {
        if (Array.isArray(v)) {
          v.forEach((item) => headers.append(k, item));
        } else if (v !== undefined) {
          headers.set(k, String(v));
        }
      }

      /** @type {RequestInit} */
      const init = { method: req.method, headers };
      if (req.method !== 'GET' && req.method !== 'HEAD' && req.body !== undefined) {
        init.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
      }

      const webReq = new Request(url, init);
      const webRes = await manejadorSSR(webReq);

      res.status(webRes.status);
      webRes.headers.forEach((valor, clave) => {
        res.setHeader(clave, valor);
      });

      if (!webRes.body) {
        res.end();
        return;
      }

      const reader = webRes.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
      }
      res.end();
    } catch (err) {
      if (typeof next === 'function') next(err);
      else throw err;
    }
  };
}

// ============================================================================
// 4. HIDRATACIÓN UNIVERSAL (CSR / SSR / SSG / HYBRID ISLANDS) + QUERIES RENDER ONCE
// ============================================================================

const cacheConsultasHidratadas = new Map();

/**
 * Lee los datos de hidratación serializados por el servidor en `window.__MITA_HYDRATION__`.
 * @returns {{ datosLoaders?: Record<string, any>, datosAccion?: any, status?: number } | null}
 */
export function leerDatosHidratacion() {
  if (typeof globalThis === 'undefined') return null;
  // @ts-ignore
  return globalThis.window?.__MITA_HYDRATION__ || globalThis.__MITA_HYDRATION__ || null;
}

/**
 * Patrón **"Queries Render Once"** (adoptar datos SSR sin doble `fetch` en hidratación).
 * - Si el servidor ya serializó la clave en `window.__MITA_HYDRATION__.datosLoaders[clave]`,
 *   el cliente adopta ese valor instantáneamente (`0` peticiones HTTP redundantes).
 * - Tras mutaciones de sesión (`signIn` / `signOut`), llama a `invalidarConsultaHidratada(clave)`
 *   o `invalidarTodasLasConsultasHidratadas()` para volver a pedir datos frescos.
 *
 * @template T
 * @param {string} clave
 * @param {() => Promise<T> | T} fetcherFn
 * @param {{ datosHidratacion?: Record<string, any> | null }} [opciones={}]
 * @returns {Promise<{ valor: T, origen: 'cache' | 'hidratacion-ssr' | 'red' }>}
 */
export async function hidratarConsultaUnaVez(clave, fetcherFn, opciones = {}) {
  if (cacheConsultasHidratadas.has(clave)) {
    return { valor: cacheConsultasHidratadas.get(clave), origen: 'cache' };
  }

  const fuenteHidratacion = opciones.datosHidratacion ?? leerDatosHidratacion();
  const loaders = fuenteHidratacion?.datosLoaders || fuenteHidratacion;
  if (loaders && Object.prototype.hasOwnProperty.call(loaders, clave)) {
    const valorSSR = loaders[clave];
    cacheConsultasHidratadas.set(clave, valorSSR);
    return { valor: valorSSR, origen: 'hidratacion-ssr' };
  }

  const valorRed = await fetcherFn();
  cacheConsultasHidratadas.set(clave, valorRed);
  return { valor: valorRed, origen: 'red' };
}

/**
 * Invalida una consulta cacheada tras una mutación (ej. `signIn`, `signOut`, creación de pedido).
 * @param {string} clave
 */
export function invalidarConsultaHidratada(clave) {
  cacheConsultasHidratadas.delete(clave);
  const hid = leerDatosHidratacion();
  if (hid?.datosLoaders && Object.prototype.hasOwnProperty.call(hid.datosLoaders, clave)) {
    delete hid.datosLoaders[clave];
  }
}

/**
 * Invalida TODAS las consultas hidratadas (útil al iniciar o cerrar sesión para refrescar `<Header>` y rutas protegidas).
 */
export function invalidarTodasLasConsultasHidratadas() {
  cacheConsultasHidratadas.clear();
  const hid = leerDatosHidratacion();
  if (hid?.datosLoaders) {
    Object.keys(hid.datosLoaders).forEach((k) => delete hid.datosLoaders[k]);
  }
}

/**
 * Orquestador oficial de **Hidratación por Estrategia** (`CSR` | `SSR` | `SSG` | `HYBRID` Islands).
 * - **`CSR`**: monta la app completa en cliente desde cero.
 * - **`SSR`**: adopta `window.__MITA_HYDRATION__` sin re-fetch inicial y enlaza interactividad sobre el DOM del servidor.
 * - **`SSG`**: detecta HTML precompilado estático (`window.__MITA_SSG__`) y activa listeners sin reemplazar contenido SEO.
 * - **`HYBRID` (Islands)**: escanea nodos `[mita-client]` (`only`, `interaction`, `idle`, `visible`) e hidrata **solo las islas**
 *   registradas en `islas`, manteniendo `0` costo JS sobre el HTML estático circundante.
 *
 * @param {{
 *   modo?: 'CSR' | 'SSR' | 'SSG' | 'HYBRID',
 *   raiz?: HTMLElement | Document | null,
 *   islas?: Record<string, (elemento: HTMLElement, datos: any) => void | (() => void)>,
 *   datosHidratacion?: Record<string, any> | null,
 *   alHidratar?: (ctx: { modo: string, raiz: any, datos: any }) => void | (() => void)
 * }} [config={}]
 */
export function hidratarSegunEstrategia(config = {}) {
  const modo = (config.modo || 'HYBRID').toUpperCase();
  const raiz = config.raiz || (typeof document !== 'undefined' ? document : null);
  const datos = config.datosHidratacion ?? leerDatosHidratacion();
  const islasMap = config.islas || {};
  /** @type {Array<() => void>} */
  const limpiezas = [];
  /** @type {string[]} */
  const islasHidratadas = [];
  /** @type {string[]} */
  const islasDiferidas = [];

  if (modo === 'HYBRID' && raiz && typeof raiz.querySelectorAll === 'function') {
    const nodosIsla = Array.from(raiz.querySelectorAll('[mita-client]'));

    for (const nodo of nodosIsla) {
      const disparador = (nodo.getAttribute('mita-client') || 'only').toLowerCase();
      const nombreIsla = nodo.getAttribute('data-mita-isla') || nodo.tagName.toLowerCase();
      const hidratador = islasMap[nombreIsla];
      if (typeof hidratador !== 'function') continue;

      let yaHidratada = false;
      const ejecutarIsla = () => {
        if (yaHidratada) return;
        yaHidratada = true;
        nodo.setAttribute('data-mita-hydrated', 'true');
        islasHidratadas.push(nombreIsla);
        const stop = hidratador(/** @type {HTMLElement} */ (nodo), datos);
        if (typeof stop === 'function') limpiezas.push(stop);
      };

      if (disparador === 'only' || disparador === 'load') {
        ejecutarIsla();
      } else if (disparador === 'interaction') {
        islasDiferidas.push(nombreIsla);
        const onInteract = () => {
          ejecutarIsla();
          nodo.removeEventListener('pointerenter', onInteract);
          nodo.removeEventListener('click', onInteract);
          nodo.removeEventListener('focusin', onInteract);
        };
        nodo.addEventListener('pointerenter', onInteract, { once: true });
        nodo.addEventListener('click', onInteract, { once: true });
        nodo.addEventListener('focusin', onInteract, { once: true });
        limpiezas.push(() => {
          nodo.removeEventListener('pointerenter', onInteract);
          nodo.removeEventListener('click', onInteract);
          nodo.removeEventListener('focusin', onInteract);
        });
      } else if (disparador === 'idle') {
        islasDiferidas.push(nombreIsla);
        const timer = setTimeout(ejecutarIsla, 50);
        limpiezas.push(() => clearTimeout(timer));
      } else if (disparador === 'visible' && typeof IntersectionObserver !== 'undefined') {
        islasDiferidas.push(nombreIsla);
        const obs = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            obs.disconnect();
            ejecutarIsla();
          }
        });
        obs.observe(nodo);
        limpiezas.push(() => obs.disconnect());
      } else {
        ejecutarIsla();
      }
    }
  } else if (typeof config.alHidratar === 'function') {
    const stop = config.alHidratar({ modo, raiz, datos });
    if (typeof stop === 'function') limpiezas.push(stop);
  }

  return {
    modo,
    datosAdoptados: Boolean(datos),
    islasHidratadas,
    islasDiferidas,
    destruir() {
      while (limpiezas.length > 0) {
        const fn = limpiezas.pop();
        if (typeof fn === 'function') fn();
      }
    }
  };
}

