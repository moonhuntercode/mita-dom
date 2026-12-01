import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

import {
  renderizarAStringSSR,
  detectarDesajusteHidratacion,
  resolverManifiestoVite,
  generarLinksPrefetch,
  crearRespuestaSSE,
  crearClienteSSE,
  crearClienteWebSocket,
  definirComponenteServidor,
  serializarEstadoResumible,
  activarResumabilidadPorDelegacion,
  crearCacheLRU,
  crearCacheISR,
  calcularETag,
  aplicarETagAResponse,
  comprimirRespuestaHTTP,
  construirRutasDesdeMapaArchivos,
  crearManejadorPeticionSSR,
  leerStreamComoTexto
} from '../src/index.js';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

test('Nivel 1: renderizarAStringSSR y detectarDesajusteHidratacion (hydration mismatch)', async () => {
  const html = await renderizarAStringSSR({
    head: '<title>Nivel 1</title>',
    shell: '<main><h1>Hola SSR</h1></main>',
    datosHidratacion: { usuario: 'Ana' }
  });
  assert.ok(html.includes('<h1>Hola SSR</h1>'));
  assert.ok(html.includes('window.__MITA_HYDRATION__'));

  const dom = new JSDOM('<!doctype html><html><body><div id="root"><h1>Hola SSR</h1></div></body></html>');
  const root = dom.window.document.querySelector('#root');

  const ok = detectarDesajusteHidratacion(root, '<h1>Hola SSR</h1>');
  assert.equal(ok.coincide, true);
  assert.equal(ok.diferencias.length, 0);

  const mismatch = detectarDesajusteHidratacion(root, '<h1>Hola Cliente Distinto</h1>');
  assert.equal(mismatch.coincide, false);
  assert.equal(mismatch.diferencias.length, 1);
});

test('Nivel 2: resolverManifiestoVite (recursivo imports + css + prefetch) y generarLinksPrefetch', () => {
  const manifiestoMock = {
    'src/entry-client.js': {
      file: 'assets/main-abc.js',
      css: ['assets/main-abc.css'],
      imports: ['_vendor-xyz.js'],
      isEntry: true
    },
    '_vendor-xyz.js': {
      file: 'assets/vendor-xyz.js',
      css: ['assets/vendor-xyz.css']
    },
    'src/pages/about.js': {
      file: 'assets/about-123.js',
      css: ['assets/about-123.css']
    }
  };

  const res = resolverManifiestoVite(manifiestoMock, 'src/entry-client.js', {
    base: '/',
    entradasPrefetch: ['src/pages/about.js']
  });

  assert.deepEqual(res.scripts, ['/assets/main-abc.js']);
  assert.deepEqual(res.estilos, ['/assets/main-abc.css', '/assets/vendor-xyz.css']);
  assert.deepEqual(res.modulepreloads, ['/assets/vendor-xyz.js']);
  assert.deepEqual(res.prefetches, ['/assets/about-123.js', '/assets/about-123.css']);
  assert.ok(res.headHtml.includes('<link rel="stylesheet" href="/assets/main-abc.css">'));
  assert.ok(res.headHtml.includes('<link rel="modulepreload" href="/assets/vendor-xyz.js">'));
  assert.ok(res.headHtml.includes('<link rel="prefetch" href="/assets/about-123.js">'));
  assert.ok(res.scriptsHtml.includes('<script type="module" src="/assets/main-abc.js"></script>'));

  const links = generarLinksPrefetch(['/assets/next.js'], { tipo: 'modulepreload' });
  assert.equal(links, '<link rel="modulepreload" href="/assets/next.js">');
});

test('Nivel 3: SSE (servidor text/event-stream + cliente reactivo) y WebSocket con cola + reconexión', async () => {
  // 1. SSE Servidor
  const resSSE = crearRespuestaSSE(async (canal) => {
    canal.comentario('heartbeat');
    canal.enviar({ kpi: 42 }, { evento: 'metricas', id: 'ev-1', retryMs: 2000 });
    canal.cerrar();
  });
  assert.equal(resSSE.headers.get('content-type'), 'text/event-stream; charset=utf-8');
  const textoSSE = await leerStreamComoTexto(resSSE.body);
  assert.ok(textoSSE.includes(': heartbeat'));
  assert.ok(textoSSE.includes('id: ev-1'));
  assert.ok(textoSSE.includes('event: metricas'));
  assert.ok(textoSSE.includes('data: {"kpi":42}'));

  // 2. SSE Cliente
  class MockEventSource {
    constructor(url) {
      this.url = url;
      this.listeners = new Map();
    }
    addEventListener(nombre, fn) {
      this.listeners.set(nombre, fn);
    }
    emitir(nombre, data) {
      const fn = this.listeners.get(nombre);
      if (fn) fn({ data });
    }
    close() {
      this.cerrado = true;
    }
  }
  const clienteSSE = crearClienteSSE('/api/eventos', {
    eventos: ['metricas'],
    EventSourceImpl: MockEventSource
  });
  clienteSSE.fuente.emitir('metricas', JSON.stringify({ kpi: 99 }));
  assert.equal(clienteSSE.estado.get().conectado, true);
  assert.deepEqual(clienteSSE.estado.get().datos, { kpi: 99 });
  clienteSSE.cerrar();

  // 3. WebSocket Cliente (cola offline + envío al abrir + reconexión backoff)
  const instanciasWS = [];
  class MockWS {
    constructor(url) {
      this.url = url;
      this.readyState = 0; // CONNECTING
      this.enviados = [];
      instanciasWS.push(this);
    }
    abrir() {
      this.readyState = 1; // OPEN
      this.onopen?.();
    }
    simularMensaje(data) {
      this.onmessage?.({ data });
    }
    simularCaida() {
      this.readyState = 3;
      this.onclose?.();
    }
    send(data) {
      this.enviados.push(data);
    }
    close() {
      this.readyState = 3;
    }
  }

  const ws = crearClienteWebSocket('wss://mita.local/chat', {
    WebSocketImpl: MockWS,
    retrasoBaseMs: 15,
    maxReintentos: 2
  });

  // Enviar mientras está conectando -> se encola
  const rEnc = ws.enviar({ texto: 'Hola' });
  assert.equal(rEnc.encolado, true);
  instanciasWS[0].abrir();
  assert.deepEqual(instanciasWS[0].enviados, ['{"texto":"Hola"}']);

  // Recibir mensaje del servidor
  instanciasWS[0].simularMensaje('{"de":"Ana","texto":"Listo"}');
  assert.equal(ws.estado.get().ultimoMensaje.de, 'Ana');

  // Caída -> reconexión automática
  instanciasWS[0].simularCaida();
  assert.equal(ws.estado.get().estado, 'reconectando');
  await esperar(25);
  assert.equal(instanciasWS.length, 2);
  ws.cerrar();
});

test('Nivel 4: definirComponenteServidor (0 KB JS cliente) y Resumability por delegación (tipo Qwik)', async () => {
  const ListaProductos = definirComponenteServidor('lista-productos', async ({ limite }) => {
    return `<ul><li>Producto 1 (limite=${limite})</li></ul>`;
  });
  const htmlServer = await ListaProductos.renderizarEnServidor({ limite: 5 });
  assert.ok(htmlServer.includes('data-mita-server-component="lista-productos"'));
  assert.ok(htmlServer.includes('limite=5'));

  // Resumability: 0 carga inicial, carga perezosa recién al hacer clic
  const dom = new JSDOM(`
    <!doctype html><html><body>
      <button id="btn-sumar" data-mita-on-click="sumar" data-mita-state-id="contador">0</button>
      ${serializarEstadoResumible({ contador: 10 })}
    </body></html>
  `);

  let moduloCargado = false;
  const res = activarResumabilidadPorDelegacion({
    raiz: dom.window.document,
    cargadoresAccion: {
      sumar: async () => {
        moduloCargado = true;
        return ({ elemento, estado, guardarEstado }) => {
          const nuevo = estado + 1;
          guardarEstado(nuevo);
          elemento.textContent = String(nuevo);
        };
      }
    }
  });

  assert.equal(moduloCargado, false);
  dom.window.document.querySelector('#btn-sumar').click();
  await esperar(10);
  assert.equal(moduloCargado, true);
  assert.equal(dom.window.document.querySelector('#btn-sumar').textContent, '11');
  assert.equal(res.obtenerEstado().contador, 11);
  res.destruir();
});

test('Nivel 5: Caché LRU, ISR (HIT / STALE + regeneración background), ETag 304 y Compresión gzip', async () => {
  // 1. LRU evicción correcta
  const lru = crearCacheLRU(2);
  lru.set('a', 1);
  lru.set('b', 2);
  assert.equal(lru.get('a'), 1); // 'a' pasa a ser reciente, 'b' es la más antigua
  lru.set('c', 3);
  assert.equal(lru.get('b'), undefined);
  assert.equal(lru.get('a'), 1);
  assert.equal(lru.get('c'), 3);

  // 2. ISR: MISS -> HIT -> STALE (revalida en background) -> HIT actualizado
  let version = 0;
  const isr = crearCacheISR({ ttlSegundos: 0.03, staleWhileRevalidateSegundos: 1 });
  const r1 = await isr.obtenerORegenerar('/home', () => `HTML-v${++version}`);
  assert.equal(r1.estadoCache, 'MISS');
  assert.equal(r1.valor, 'HTML-v1');

  const r2 = await isr.obtenerORegenerar('/home', () => `HTML-v${++version}`);
  assert.equal(r2.estadoCache, 'HIT');
  assert.equal(r2.valor, 'HTML-v1');

  await esperar(40);
  const r3 = await isr.obtenerORegenerar('/home', () => `HTML-v${++version}`);
  assert.equal(r3.estadoCache, 'STALE');
  assert.equal(r3.valor, 'HTML-v1');
  assert.equal(r3.revalidandoEnFondo, true);
  await isr.esperarRevalidacion('/home');

  const r4 = await isr.obtenerORegenerar('/home', () => `HTML-v${++version}`);
  assert.equal(r4.estadoCache, 'HIT');
  assert.equal(r4.valor, 'HTML-v2');

  // 3. ETag + 304 Not Modified
  const etag = await calcularETag('<p>hola</p>');
  assert.ok(etag.startsWith('W/"'));
  const req1 = new Request('http://mita.local/p');
  const res1 = await aplicarETagAResponse(req1, new Response('<p>hola</p>', { status: 200 }));
  assert.equal(res1.status, 200);
  const etagHeader = res1.headers.get('etag');

  const req304 = new Request('http://mita.local/p', { headers: { 'if-none-match': etagHeader } });
  const res304 = await aplicarETagAResponse(req304, new Response('<p>hola</p>', { status: 200 }));
  assert.equal(res304.status, 304);

  // 4. Compresión gzip nativa
  const cuerpoLargo = '<p>MitaDOM Bolivia SSR </p>'.repeat(100);
  const reqGzip = new Request('http://mita.local/p', { headers: { 'accept-encoding': 'gzip, deflate' } });
  const resComp = await comprimirRespuestaHTTP(reqGzip, new Response(cuerpoLargo, { status: 200 }), { umbralBytes: 100 });
  assert.equal(resComp.headers.get('content-encoding'), 'gzip');
  assert.ok(resComp.headers.get('vary').includes('Accept-Encoding'));
});

test('Nivel 6: File-Based Routing (pages/index.js, [id].js, [...slug].js, _layout.js, api/*) + Subpath ./ssr-pro', async () => {
  const rutas = construirRutasDesdeMapaArchivos({
    'pages/_layout.js': {
      render: () => '<section class="layout"><mita-outlet></mita-outlet></section>'
    },
    'pages/index.js': {
      render: () => '<h1>Inicio</h1>'
    },
    'pages/products/[id].js': {
      loader: ({ params }) => ({ id: params.id }),
      render: ({ datos }) => `<article>Prod ${datos.id}</article>`
    },
    'pages/blog/[...slug].js': {
      render: ({ params }) => `<article>Blog ${params['*']}</article>`
    },
    'pages/api/users.js': {
      loader: () => ({ ok: true, total: 3 })
    }
  });

  const manejador = crearManejadorPeticionSSR({ rutas, streaming: false });

  const htmlHome = await (await manejador(new Request('http://mita.local/'))).text();
  assert.ok(htmlHome.includes('<section class="layout"><h1>Inicio</h1></section>'));

  const htmlProd = await (await manejador(new Request('http://mita.local/products/88'))).text();
  assert.ok(htmlProd.includes('<article>Prod 88</article>'));

  const htmlBlog = await (await manejador(new Request('http://mita.local/blog/2026/ssr-streaming'))).text();
  assert.ok(htmlBlog.includes('<article>Blog 2026/ssr-streaming</article>'));

  const resApi = await manejador(new Request('http://mita.local/api/users'));
  assert.deepEqual(await resApi.json(), { ok: true, total: 3 });

  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  assert.equal(pkg.exports['./ssr-pro'].default, './src/core/ssrInfraYRealtime.js');
  assert.equal(pkg.exports['./ssr-pro'].types, './types/index.d.ts');
  assert.ok(fs.existsSync(path.resolve(pkg.exports['./ssr-pro'].default)));
});
