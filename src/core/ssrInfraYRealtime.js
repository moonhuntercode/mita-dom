// @ts-check
/**
 * 🚀 MitaDOM Plataforma SSR Profesional — 6 Niveles (`mita-dom/ssr-pro`) — v2.9.0
 *
 * Cubre las piezas de infraestructura, tiempo real y DX de un SSR competitivo sobre Express 5 + Node 24 + Vite 8 + Edge:
 * - Nivel 1: `renderizarAStringSSR`, `detectarDesajusteHidratacion` (hydration mismatch detector)
 * - Nivel 2: `resolverManifiestoVite` (`manifest.json` -> `<script>`, `<link rel="stylesheet">`, `modulepreload`), `generarLinksPrefetch`
 * - Nivel 3 (Tiempo Real): `crearRespuestaSSE`, `crearClienteSSE`, `crearClienteWebSocket` (reconexión backoff + cola)
 * - Nivel 4 (Diferenciadores): `definirComponenteServidor` (0 KB JS en cliente), `serializarEstadoResumible` + `activarResumabilidadPorDelegacion`
 * - Nivel 5 (Infraestructura): `crearCacheLRU`, `crearCacheISR` (TTL + stale-while-revalidate + adaptador Redis), `calcularETag`, `aplicarETagAResponse` (`304`), `comprimirRespuestaHTTP` (`gzip` nativo)
 * - Nivel 6 (DX): `construirRutasDesdeMapaArchivos` (File-Based Routing: `pages/index.js`, `[id].js`, `[...slug].js`, `_layout.js`, `api/*`)
 */

import { crearEstadoLocal } from './signals.js';
import { renderizarStreamSSR, leerStreamComoTexto, escaparJsonParaHtml } from './streamingSsr.js';

function escaparAtributo(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ============================================================================
// NIVEL 1: renderToString + DETECCIÓN DE HYDRATION MISMATCH
// ============================================================================

/**
 * Renderiza un documento SSR completo a `string` HTML (`renderToString` equivalente).
 * Útil para SSG, caché HTML, bots o respuestas no-streaming.
 *
 * @param {{
 *   head?: string,
 *   shell: string,
 *   fragmentosDiferidos?: any[],
 *   datosHidratacion?: Record<string, any> | null,
 *   lang?: string,
 *   tiempoMaximoMs?: number
 * }} opciones
 * @returns {Promise<string>}
 */
export async function renderizarAStringSSR(opciones) {
  const stream = renderizarStreamSSR(opciones);
  return leerStreamComoTexto(stream);
}

/**
 * Compara la estructura/firma del HTML entregado por servidor contra lo esperado por el cliente
 * para detectar **Hydration Mismatches** sin romper la aplicación.
 *
 * @param {HTMLElement | null} nodoServidor
 * @param {string} htmlEsperadoCliente
 * @returns {{ coincide: boolean, diferencias: string[], firmaServidor: string, firmaCliente: string }}
 */
export function detectarDesajusteHidratacion(nodoServidor, htmlEsperadoCliente) {
  const normalizar = (html) =>
    String(html ?? '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s+/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();

  const firmaServidor = normalizar(nodoServidor?.innerHTML || '');
  const firmaCliente = normalizar(htmlEsperadoCliente || '');
  const diferencias = [];

  if (!nodoServidor) {
    diferencias.push('Contenedor raíz de servidor no encontrado en el DOM.');
  } else if (firmaServidor !== firmaCliente) {
    diferencias.push(
      `Desajuste de contenido SSR vs Cliente (servidor=${firmaServidor.length} chars, cliente=${firmaCliente.length} chars).`
    );
  }

  return {
    coincide: diferencias.length === 0,
    diferencias,
    firmaServidor,
    firmaCliente
  };
}

// ============================================================================
// NIVEL 2: VITE ASSET MANIFEST (`manifest.json`) + PREFETCH / MODULEPRELOAD
// ============================================================================

/**
 * Resuelve recursivamente el `manifest.json` generado por Vite (`build.manifest: true`)
 * devolviendo `<link rel="stylesheet">`, `<link rel="modulepreload">`, `<link rel="prefetch">` y `<script type="module">`.
 *
 * @param {Record<string, { file: string, css?: string[], imports?: string[], isEntry?: boolean }>} manifiesto
 * @param {string} entrada Ej: `'src/entry-client.js'`
 * @param {{ base?: string, entradasPrefetch?: string[] }} [opciones={}]
 */
export function resolverManifiestoVite(manifiesto, entrada, opciones = {}) {
  const base = (opciones.base || '/').replace(/\/?$/, '/');
  const scripts = new Set();
  const estilos = new Set();
  const modulepreloads = new Set();
  const prefetches = new Set();
  const visitados = new Set();

  const resolverUrl = (archivo) => `${base}${String(archivo || '').replace(/^\/+/, '')}`;

  const recorrer = (clave, esRaiz) => {
    if (!clave || visitados.has(clave)) return;
    const item = manifiesto?.[clave];
    if (!item) return;
    visitados.add(clave);

    if (item.file) {
      if (esRaiz) scripts.add(resolverUrl(item.file));
      else modulepreloads.add(resolverUrl(item.file));
    }
    if (Array.isArray(item.css)) {
      item.css.forEach((cssFile) => estilos.add(resolverUrl(cssFile)));
    }
    if (Array.isArray(item.imports)) {
      item.imports.forEach((imp) => recorrer(imp, false));
    }
  };

  recorrer(entrada, true);

  if (Array.isArray(opciones.entradasPrefetch)) {
    for (const futura of opciones.entradasPrefetch) {
      const item = manifiesto?.[futura];
      if (item?.file) prefetches.add(resolverUrl(item.file));
      if (Array.isArray(item?.css)) {
        item.css.forEach((c) => prefetches.add(resolverUrl(c)));
      }
    }
  }

  const headTags = [
    ...Array.from(estilos).map((href) => `<link rel="stylesheet" href="${escaparAtributo(href)}">`),
    ...Array.from(modulepreloads).map((href) => `<link rel="modulepreload" href="${escaparAtributo(href)}">`),
    ...Array.from(prefetches).map((href) => `<link rel="prefetch" href="${escaparAtributo(href)}">`)
  ];

  const scriptTags = Array.from(scripts).map(
    (src) => `<script type="module" src="${escaparAtributo(src)}"></script>`
  );

  return {
    scripts: Array.from(scripts),
    estilos: Array.from(estilos),
    modulepreloads: Array.from(modulepreloads),
    prefetches: Array.from(prefetches),
    headHtml: headTags.join('\n'),
    scriptsHtml: scriptTags.join('\n')
  };
}

/**
 * Genera etiquetas `<link rel="prefetch">` y `<link rel="modulepreload">` para rutas futuras.
 * @param {string[]} urls
 * @param {{ tipo?: 'prefetch' | 'modulepreload' }} [opciones={}]
 * @returns {string}
 */
export function generarLinksPrefetch(urls = [], opciones = {}) {
  const rel = opciones.tipo === 'modulepreload' ? 'modulepreload' : 'prefetch';
  return urls
    .filter(Boolean)
    .map((u) => `<link rel="${rel}" href="${escaparAtributo(u)}">`)
    .join('\n');
}

// ============================================================================
// NIVEL 3: TIEMPO REAL — SSE (SERVIDOR + CLIENTE) Y WEBSOCKETS RECONECTABLES
// ============================================================================

/**
 * Crea una respuesta HTTP **Server-Sent Events (SSE)** estándar (`text/event-stream`).
 * Compatible con Node.js 24, Express 5 (`crearMiddlewareExpressSSR`), Cloudflare Workers, Deno y Bun.
 *
 * @param {(canal: {
 *   enviar: (datos: any, opts?: { evento?: string, id?: string, retryMs?: number }) => void,
 *   comentario: (texto: string) => void,
 *   cerrar: () => void
 * }) => void | Promise<void>} alConectar
 * @param {{ headers?: HeadersInit, signal?: AbortSignal }} [opciones={}]
 * @returns {Response}
 */
export function crearRespuestaSSE(alConectar, opciones = {}) {
  const encoder = new TextEncoder();
  let cerrado = false;

  const stream = new ReadableStream({
    async start(controller) {
      const canal = {
        enviar(datos, opts = {}) {
          if (cerrado) return;
          let frame = '';
          if (opts.id !== undefined) frame += `id: ${opts.id}\n`;
          if (opts.evento) frame += `event: ${opts.evento}\n`;
          if (typeof opts.retryMs === 'number') frame += `retry: ${opts.retryMs}\n`;
          const payload = typeof datos === 'string' ? datos : JSON.stringify(datos);
          for (const linea of payload.split('\n')) {
            frame += `data: ${linea}\n`;
          }
          frame += '\n';
          controller.enqueue(encoder.encode(frame));
        },
        comentario(texto) {
          if (cerrado) return;
          controller.enqueue(encoder.encode(`: ${texto}\n\n`));
        },
        cerrar() {
          if (cerrado) return;
          cerrado = true;
          controller.close();
        }
      };

      opciones.signal?.addEventListener('abort', () => canal.cerrar(), { once: true });

      try {
        await alConectar(canal);
      } catch (err) {
        if (!cerrado) {
          canal.enviar({ error: err?.message || String(err) }, { evento: 'error' });
          canal.cerrar();
        }
      }
    }
  });

  const headers = new Headers(opciones.headers);
  headers.set('content-type', 'text/event-stream; charset=utf-8');
  headers.set('cache-control', 'no-cache, no-transform');
  headers.set('connection', 'keep-alive');

  return new Response(stream, { status: 200, headers });
}

/**
 * Cliente SSE reactivo conectado a un `Signal` de MitaDOM (ideal para notificaciones, dashboards y logs).
 * @param {string} url
 * @param {{ eventos?: string[], EventSourceImpl?: any, parseJson?: boolean }} [opciones={}]
 */
export function crearClienteSSE(url, opciones = {}) {
  const ES = opciones.EventSourceImpl || globalThis.EventSource;
  const parseJson = opciones.parseJson !== false;
  const estado = crearEstadoLocal({
    conectado: false,
    ultimoEvento: null,
    datos: null,
    error: null
  });

  if (!ES) {
    estado.patch({ error: 'EventSource no disponible en este entorno.' });
    return { estado, cerrar() { estado.destroy(); } };
  }

  const fuente = new ES(url);

  const manejarMensaje = (nombreEvento, ev) => {
    let payload = ev?.data;
    if (parseJson && typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch {
        // Mantener string plano si no es JSON
      }
    }
    estado.patch({
      conectado: true,
      ultimoEvento: nombreEvento,
      datos: payload,
      error: null
    });
  };

  fuente.onopen = () => estado.patch({ conectado: true, error: null });
  fuente.onerror = () => estado.patch({ conectado: false, error: 'Reconectando SSE...' });
  fuente.onmessage = (ev) => manejarMensaje('message', ev);

  if (Array.isArray(opciones.eventos)) {
    for (const nombre of opciones.eventos) {
      fuente.addEventListener?.(nombre, (ev) => manejarMensaje(nombre, ev));
    }
  }

  return {
    estado,
    fuente,
    cerrar() {
      fuente.close?.();
      estado.patch({ conectado: false });
      estado.destroy();
    }
  };
}

/**
 * Cliente **WebSocket bidireccional** con reconexión automática (backoff exponencial),
 * cola de mensajes offline y estado reactivo en `Signal` (chats, colaboración, cursores).
 *
 * @param {string} url
 * @param {{
 *   autoReconectar?: boolean,
 *   maxReintentos?: number,
 *   retrasoBaseMs?: number,
 *   WebSocketImpl?: any
 * }} [opciones={}]
 */
export function crearClienteWebSocket(url, opciones = {}) {
  const WS = opciones.WebSocketImpl || globalThis.WebSocket;
  const autoReconectar = opciones.autoReconectar !== false;
  const maxReintentos = opciones.maxReintentos ?? 5;
  const retrasoBaseMs = opciones.retrasoBaseMs ?? 200;

  const estado = crearEstadoLocal({
    estado: 'conectando',
    ultimoMensaje: null,
    mensajes: /** @type {any[]} */ ([]),
    reintentos: 0,
    error: null
  });

  /** @type {any} */
  let socket = null;
  let cerradoManual = false;
  let timerReconexion = null;
  /** @type {string[]} */
  const colaPendiente = [];

  const conectar = () => {
    if (!WS || cerradoManual) return;
    estado.patch({ estado: 'conectando', error: null });
    socket = new WS(url);

    socket.onopen = () => {
      estado.patch({ estado: 'abierto', reintentos: 0, error: null });
      while (colaPendiente.length > 0 && socket?.readyState === 1) {
        const msg = colaPendiente.shift();
        if (msg !== undefined) socket.send(msg);
      }
    };

    socket.onmessage = (ev) => {
      let dato = ev?.data;
      if (typeof dato === 'string') {
        try {
          dato = JSON.parse(dato);
        } catch {
          // Mantener texto plano
        }
      }
      const prev = estado.get().mensajes;
      estado.patch({
        ultimoMensaje: dato,
        mensajes: [...prev, dato]
      });
    };

    socket.onerror = () => {
      estado.patch({ error: 'Error de conexión WebSocket' });
    };

    socket.onclose = () => {
      if (cerradoManual) {
        estado.patch({ estado: 'cerrado' });
        return;
      }
      const actual = estado.get();
      if (autoReconectar && actual.reintentos < maxReintentos) {
        const siguiente = actual.reintentos + 1;
        const espera = retrasoBaseMs * 2 ** (siguiente - 1);
        estado.patch({ estado: 'reconectando', reintentos: siguiente });
        timerReconexion = setTimeout(conectar, espera);
      } else {
        estado.patch({ estado: 'cerrado' });
      }
    };
  };

  conectar();

  return {
    estado,
    enviar(payload) {
      const serializado = typeof payload === 'string' ? payload : JSON.stringify(payload);
      if (socket && socket.readyState === 1) {
        socket.send(serializado);
        return { enviado: true, encolado: false };
      }
      colaPendiente.push(serializado);
      return { enviado: false, encolado: true };
    },
    cerrar() {
      cerradoManual = true;
      if (timerReconexion) clearTimeout(timerReconexion);
      socket?.close?.();
      estado.patch({ estado: 'cerrado' });
      estado.destroy();
    }
  };
}

// ============================================================================
// NIVEL 4: COMPONENTES SOLO-SERVIDOR HTML + RESUMABILITY LIGERA (TIPO QWIK)
// ============================================================================

/**
 * Define un **Componente Solo-Servidor Asíncrono** (0 KB de JS enviado al cliente).
 * Ejecuta consultas SQL/ORM directamente en servidor y retorna HTML5 semántico puro.
 *
 * @template P
 * @param {string} nombre
 * @param {(props: P, contexto?: any) => Promise<string> | string} renderAsyncFn
 */
export function definirComponenteServidor(nombre, renderAsyncFn) {
  return {
    nombre,
    soloServidor: true,
    /**
     * @param {P} props
     * @param {any} [contexto]
     */
    async renderizarEnServidor(props, contexto) {
      const html = await renderAsyncFn(props, contexto);
      return `<section data-mita-server-component="${escaparAtributo(nombre)}">${String(html ?? '')}</section>`;
    }
  };
}

/**
 * Serializa el estado resumible (tipo Qwik) en un bloque `<script type="application/json">`
 * para reanudar sin hidratar en el arranque (`0` ejecución JS inicial).
 *
 * @param {Record<string, any>} estadoPorId
 * @returns {string}
 */
export function serializarEstadoResumible(estadoPorId) {
  return `<script id="mita-resumable-state" type="application/json">${escaparJsonParaHtml(estadoPorId)}</script>`;
}

/**
 * Activa **Resumability por Delegación Global** (`0` hidratación al cargar).
 * Escucha eventos delegados en `raiz` y recién cuando el usuario interactúa con un nodo
 * `data-mita-on-click="accionClave"` reanuda el estado serializado y ejecuta el cargador perezoso.
 *
 * @param {{
 *   raiz?: Document | HTMLElement,
 *   cargadoresAccion: Record<string, () => Promise<(ctx: { elemento: HTMLElement, estado: any, guardarEstado: (nuevo: any) => void, evento: Event }) => void | Promise<void>>>
 * }} config
 */
export function activarResumabilidadPorDelegacion(config) {
  const raiz = config.raiz || (typeof document !== 'undefined' ? document : null);
  const cargadores = config.cargadoresAccion || {};
  if (!raiz) return { destruir() {}, obtenerEstado: () => ({}) };

  const scriptEstado = raiz.querySelector?.('#mita-resumable-state');
  let estadoGlobal = {};
  if (scriptEstado?.textContent) {
    try {
      estadoGlobal = JSON.parse(scriptEstado.textContent);
    } catch {
      estadoGlobal = {};
    }
  }

  const manejadorClick = async (evento) => {
    const objetivo = /** @type {HTMLElement | null} */ (evento.target?.closest?.('[data-mita-on-click]'));
    if (!objetivo) return;
    const claveAccion = objetivo.getAttribute('data-mita-on-click');
    const claveEstado = objetivo.getAttribute('data-mita-state-id') || claveAccion;
    if (!claveAccion || typeof cargadores[claveAccion] !== 'function') return;

    const handler = await cargadores[claveAccion]();
    await handler({
      elemento: objetivo,
      estado: estadoGlobal[claveEstado],
      guardarEstado(nuevo) {
        estadoGlobal[claveEstado] = nuevo;
      },
      evento
    });
  };

  raiz.addEventListener('click', manejadorClick);

  return {
    obtenerEstado: () => ({ ...estadoGlobal }),
    destruir() {
      raiz.removeEventListener('click', manejadorClick);
    }
  };
}

// ============================================================================
// NIVEL 5: INFRAESTRUCTURA — CACHÉ LRU / REDIS / ISR, ETAGS (304) Y COMPRESIÓN
// ============================================================================

/**
 * Caché **LRU (Least Recently Used)** en memoria con complejidad O(1).
 * Compatible con la interfaz `{ get, set, delete, clear }` para alternar con Redis.
 * @param {number} [capacidadMaxima=100]
 */
export function crearCacheLRU(capacidadMaxima = 100) {
  const mapa = new Map();
  return {
    get(clave) {
      if (!mapa.has(clave)) return undefined;
      const valor = mapa.get(clave);
      mapa.delete(clave);
      mapa.set(clave, valor);
      return valor;
    },
    set(clave, valor) {
      if (mapa.has(clave)) mapa.delete(clave);
      else if (mapa.size >= capacidadMaxima) {
        const masAntigua = mapa.keys().next().value;
        if (masAntigua !== undefined) mapa.delete(masAntigua);
      }
      mapa.set(clave, valor);
    },
    delete(clave) {
      return mapa.delete(clave);
    },
    clear() {
      mapa.clear();
    },
    size() {
      return mapa.size;
    }
  };
}

/**
 * Motor **ISR (Incremental Static Regeneration)** por ruta con caché LRU o adaptador externo (**Redis**).
 * - Dentro de `ttlSegundos`: responde instantáneo (`HIT`).
 * - Dentro de `staleWhileRevalidateSegundos`: responde versión previa al instante (`STALE`) y regenera en background.
 * - Expirado o inexistente: regenera y almacena (`MISS`).
 *
 * @param {{
 *   ttlSegundos?: number,
 *   staleWhileRevalidateSegundos?: number,
 *   capacidadMaxima?: number,
 *   almacen?: { get: (k: string) => any, set: (k: string, v: any) => any, delete: (k: string) => any }
 * }} [opciones={}]
 */
export function crearCacheISR(opciones = {}) {
  const ttlMs = (opciones.ttlSegundos ?? 60) * 1000;
  const swrMs = (opciones.staleWhileRevalidateSegundos ?? 300) * 1000;
  const almacen = opciones.almacen || crearCacheLRU(opciones.capacidadMaxima ?? 100);
  const revalidacionesEnCurso = new Map();

  return {
    /**
     * @template T
     * @param {string} clave
     * @param {() => Promise<T> | T} generadorFn
     * @returns {Promise<{ valor: T, estadoCache: 'HIT' | 'STALE' | 'MISS', revalidandoEnFondo: boolean }>}
     */
    async obtenerORegenerar(clave, generadorFn) {
      const ahora = Date.now();
      const registro = await almacen.get(clave);

      if (registro && ahora < registro.expiraEn) {
        return { valor: registro.valor, estadoCache: 'HIT', revalidandoEnFondo: false };
      }

      if (registro && ahora < registro.staleHasta) {
        if (!revalidacionesEnCurso.has(clave)) {
          const tarea = Promise.resolve()
            .then(() => generadorFn())
            .then(async (nuevoValor) => {
              const t = Date.now();
              await almacen.set(clave, {
                valor: nuevoValor,
                expiraEn: t + ttlMs,
                staleHasta: t + ttlMs + swrMs
              });
            })
            .catch(() => {})
            .finally(() => revalidacionesEnCurso.delete(clave));
          revalidacionesEnCurso.set(clave, tarea);
        }
        return { valor: registro.valor, estadoCache: 'STALE', revalidandoEnFondo: true };
      }

      const valorNuevo = await generadorFn();
      const t = Date.now();
      await almacen.set(clave, {
        valor: valorNuevo,
        expiraEn: t + ttlMs,
        staleHasta: t + ttlMs + swrMs
      });
      return { valor: valorNuevo, estadoCache: 'MISS', revalidandoEnFondo: false };
    },

    async invalidar(clave) {
      await almacen.delete(clave);
    },

    esperarRevalidacion(clave) {
      return revalidacionesEnCurso.get(clave) || Promise.resolve();
    }
  };
}

/**
 * Calcula un **ETag débil (`W/"..."`)** usando SHA-256 (Web Crypto API, compatible Node 24 y Edge).
 * @param {string | Uint8Array} contenido
 * @returns {Promise<string>}
 */
export async function calcularETag(contenido) {
  const bytes = typeof contenido === 'string' ? new TextEncoder().encode(contenido) : contenido;
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  const hashHex = Array.from(new Uint8Array(hashBuffer))
    .slice(0, 12)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return `W/"${bytes.byteLength.toString(16)}-${hashHex}"`;
}

/**
 * Aplica `ETag` a un `Response` y devuelve **`304 Not Modified`** (0 bytes de body) si coincide `If-None-Match`.
 * @param {Request} request
 * @param {Response} response
 * @returns {Promise<Response>}
 */
export async function aplicarETagAResponse(request, response) {
  const cuerpo = await response.clone().text();
  const etag = await calcularETag(cuerpo);
  const headers = new Headers(response.headers);
  headers.set('ETag', etag);

  const ifNoneMatch = request.headers.get('if-none-match');
  if (ifNoneMatch && ifNoneMatch.split(',').map((s) => s.trim()).includes(etag)) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(cuerpo, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

/**
 * Comprime un `Response` HTTP con `CompressionStream` (`gzip` / `deflate`) según `Accept-Encoding`.
 * Evita comprimir respuestas vacías, `304`, ya comprimidas o menores a `umbralBytes`.
 *
 * @param {Request} request
 * @param {Response} response
 * @param {{ umbralBytes?: number }} [opciones={}]
 * @returns {Promise<Response>}
 */
export async function comprimirRespuestaHTTP(request, response, opciones = {}) {
  const umbralBytes = opciones.umbralBytes ?? 1024;
  if (
    typeof globalThis.CompressionStream === 'undefined' ||
    !response.body ||
    response.status === 204 ||
    response.status === 304 ||
    response.headers.get('content-encoding')
  ) {
    return response;
  }

  const accept = (request.headers.get('accept-encoding') || '').toLowerCase();
  const algoritmo = accept.includes('gzip') ? 'gzip' : accept.includes('deflate') ? 'deflate' : null;
  if (!algoritmo) return response;

  const texto = await response.clone().text();
  const bytes = new TextEncoder().encode(texto);
  if (bytes.byteLength < umbralBytes) return response;

  const streamComp = new Response(bytes).body.pipeThrough(new globalThis.CompressionStream(algoritmo));
  const headers = new Headers(response.headers);
  headers.set('Content-Encoding', algoritmo);
  headers.delete('Content-Length');
  const vary = headers.get('Vary');
  headers.set('Vary', vary ? `${vary}, Accept-Encoding` : 'Accept-Encoding');

  return new Response(streamComp, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

// ============================================================================
// NIVEL 6: DX — FILE-BASED ROUTING (`pages/index.js`, `[id].js`, `[...slug].js`, `_layout.js`)
// ============================================================================

function convertirSegmentoArchivo(seg) {
  const catchAll = seg.match(/^\[\.\.\.(.+)\]$/);
  if (catchAll) return '*';
  const opcional = seg.match(/^\[\[(.+)\]\]$/);
  if (opcional) return `:${opcional[1]}?`;
  const dinamico = seg.match(/^\[(.+)\]$/);
  if (dinamico) return `:${dinamico[1]}`;
  return seg;
}

function puntajeEspecificidadRuta(ruta) {
  if (ruta.index) return 1000;
  const p = String(ruta.path || '');
  if (p.includes('*')) return 1;
  const segs = p.split('/').filter(Boolean);
  let score = 100;
  for (const s of segs) {
    score += s.startsWith(':') ? 10 : 50;
  }
  return score;
}

/**
 * Convierte un mapa de módulos por archivo (compatible con `import.meta.glob('./pages/**\/*.js')` de Vite
 * o escaneo con `fs` en Node) en un árbol de rutas listo para `crearRouterDatos` y `crearManejadorPeticionSSR`.
 *
 * Convenciones soportadas:
 * - `pages/index.js` -> `{ index: true }` (`/`)
 * - `pages/about.js` -> `{ path: '/about' }`
 * - `pages/products/[id].js` -> `{ path: '/products/:id' }`
 * - `pages/blog/[...slug].js` -> `{ path: '/blog/*' }`
 * - `pages/api/users.js` -> `{ path: '/api/users', loader, action }` (Resource Route)
 * - `pages/_layout.js` -> envuelve todas las rutas hijas con `<mita-outlet></mita-outlet>`
 *
 * @param {Record<string, Record<string, any>>} mapaArchivos
 * @param {{ prefijoBase?: string }} [opciones={}]
 * @returns {Array<Record<string, any>>}
 */
export function construirRutasDesdeMapaArchivos(mapaArchivos, opciones = {}) {
  const prefijoBase = (opciones.prefijoBase || 'pages').replace(/^\/+|\/+$/g, '');
  let moduloLayoutRaiz = null;
  const rutasHijas = [];

  for (const [rutaArchivo, modulo] of Object.entries(mapaArchivos || {})) {
    const limpia = rutaArchivo
      .replace(/\\/g, '/')
      .replace(/^\.?\//, '')
      .replace(new RegExp(`^${prefijoBase}/`), '')
      .replace(/\.(jsx?|tsx?|mjs)$/, '');

    if (limpia === '_layout') {
      moduloLayoutRaiz = modulo;
      continue;
    }

    const segmentos = limpia.split('/').filter(Boolean);
    const ultimo = segmentos[segmentos.length - 1];
    const esIndex = ultimo === 'index';
    const segsRuta = (esIndex ? segmentos.slice(0, -1) : segmentos).map(convertirSegmentoArchivo);
    const pathFinal = segsRuta.length === 0 ? '/' : `/${segsRuta.join('/')}`;

    const defRuta = {
      id: `file:${limpia}`,
      ...(esIndex && segsRuta.length === 0 ? { index: true } : { path: pathFinal }),
      loader: modulo.loader || modulo.getServerData,
      action: modulo.action,
      meta: modulo.meta,
      middlewares: modulo.middlewares || (modulo.middleware ? [modulo.middleware] : undefined),
      errorBoundary: modulo.errorBoundary || modulo.ErrorBoundary,
      render: modulo.render || (typeof modulo.default === 'function' ? modulo.default : undefined)
    };

    rutasHijas.push(defRuta);
  }

  // Ordenar por especificidad: index y estáticas primero, :params luego, * al final
  rutasHijas.sort((a, b) => puntajeEspecificidadRuta(b) - puntajeEspecificidadRuta(a));

  if (moduloLayoutRaiz) {
    return [
      {
        id: 'file:_layout',
        path: '/',
        loader: moduloLayoutRaiz.loader || moduloLayoutRaiz.getServerData,
        meta: moduloLayoutRaiz.meta,
        middlewares: moduloLayoutRaiz.middlewares,
        errorBoundary: moduloLayoutRaiz.errorBoundary || moduloLayoutRaiz.ErrorBoundary,
        render: moduloLayoutRaiz.render || moduloLayoutRaiz.default,
        children: rutasHijas.map((r) =>
          r.index ? r : { ...r, path: String(r.path || '').replace(/^\//, '') }
        )
      }
    ];
  }

  return rutasHijas;
}
