import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import {
  actualizarTexto,
  agruparActualizaciones,
  batch,
  computed,
  conAmbitoDom,
  crearArbolVNode,
  crearClienteHttpMita,
  crearConsultaSWR,
  crearEstadoLocal,
  crearNavegadorMita,
  effect,
  establecerHtmlSeguro,
  fragmento,
  h,
  hidratarConCursor,
  hidratarIslaDiferida,
  marcarIslaSSR,
  montarDevtoolsMita,
  montarRaiz,
  programarMicrotarea,
  reemplazarHijos,
  renderCondicional,
  renderizarVNodeAString,
  signal
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function withJsdom(html, fn) {
  const dom = new JSDOM(html, { url: 'https://buscaenpotosi.info.bo/' });
  const prev = {
    window: globalThis.window,
    document: globalThis.document,
    Node: globalThis.Node,
    DOMParser: globalThis.DOMParser
  };
  globalThis.window = /** @type {any} */ (dom.window);
  globalThis.document = dom.window.document;
  globalThis.Node = dom.window.Node;
  globalThis.DOMParser = dom.window.DOMParser;
  try {
    return fn(dom);
  } finally {
    globalThis.window = prev.window;
    globalThis.document = prev.document;
    globalThis.Node = prev.Node;
    globalThis.DOMParser = prev.DOMParser;
    dom.window.close();
  }
}

test('v2.11.0 [DAG Signals]: diamante glitch-free (A -> B, C -> D), batch() transaccional, corte temprano y poda dinámica if', () => {
  const a = signal(10, { nombre: 'a' });
  const b = computed(() => a.get() * 2, { nombre: 'b' });
  const c = computed(() => a.get() + 5, { nombre: 'c' });
  let evalsD = 0;
  const d = computed(() => {
    evalsD += 1;
    return b.get() + c.get();
  }, { nombre: 'd' });

  const historial = [];
  const stop = effect(() => {
    historial.push(d.get());
  });
  assert.deepEqual(historial, [35]);
  assert.equal(evalsD, 1);

  a.set(20);
  // Sin glitch: D se evalúa 1 sola vez para a=20 -> (40 + 25 = 65)
  assert.deepEqual(historial, [35, 65]);
  assert.equal(evalsD, 2);

  // Batch transaccional: 3 escrituras -> 1 sola ejecución del efecto
  batch(() => {
    a.set(30);
    a.set(40);
    a.set(50);
  });
  assert.deepEqual(historial, [35, 65, 155]);
  assert.equal(evalsD, 3);

  // Corte temprano (Object.is): escribir el mismo valor no dispara efecto
  a.set(50);
  assert.equal(evalsD, 3);

  // Poda dinámica de dependencias en rama condicional
  const activarB = signal(true);
  const ramaA = signal('uno');
  const ramaB = signal('dos');
  let lecturasCond = 0;
  const cond = computed(() => {
    lecturasCond += 1;
    return activarB.get() ? ramaB.get() : ramaA.get();
  });
  assert.equal(cond.get(), 'dos');
  activarB.set(false);
  assert.equal(cond.get(), 'uno');
  const prevLecturas = lecturasCond;
  ramaB.set('dos-modificado');
  assert.equal(cond.get(), 'uno');
  assert.equal(lecturasCond, prevLecturas);

  stop();
  assert.equal(typeof agruparActualizaciones, 'function');
});

test('v2.11.0 [DAG Signals]: detecta ciclo circular con DFS/evaluación y lanza MITA_DAG_CYCLE_ERROR', () => {
  let c2;
  const c1 = computed(() => c2.get() + 1, { nombre: 'ciclo1' });
  c2 = computed(() => c1.get() + 1, { nombre: 'ciclo2' });
  assert.throws(() => c1.get(), (err) => err?.codigo === 'MITA_DAG_CYCLE_ERROR');
});

test('v2.11.0 [Microtask Scheduler]: programarMicrotarea agrupa ejecuciones repetidas en el mismo tick', async () => {
  let count = 0;
  const tarea = () => { count += 1; };
  programarMicrotarea(tarea);
  programarMicrotarea(tarea);
  programarMicrotarea(tarea);
  await new Promise((r) => queueMicrotask(r));
  assert.equal(count, 1);
});

test('v2.11.0 [DOM Granular + Anti-XSS]: h() isomórfico (SSR string y DOM real), TextNode reactivo, DocumentFragment y establecerHtmlSeguro()', () => {
  // 1) SSR Isomórfico (sin DOM global)
  const contadorSsr = signal(12);
  const vnode = crearArbolVNode(() =>
    marcarIslaSSR(
      'kpi-visitas',
      'visible',
      { inicial: 12 },
      h('article', { className: 'kpi-card' }, h('strong', {}, contadorSsr), h('p', {}, '<script>alert(1)</script>'))
    )
  );
  const html = renderizarVNodeAString(vnode);
  assert.ok(html.includes('data-mita-island="kpi-visitas"'));
  assert.ok(html.includes('data-mita-hydrate="visible"'));
  assert.ok(html.includes('<strong>12</strong>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));

  // 2) En DOM real (JSDOM): reactividad de grano fino + RAII + anti-XSS
  withJsdom('<main id="app"></main>', () => {
    const app = document.getElementById('app');
    const root = montarRaiz(app, 'section', { id: 'zona-segura' });
    const count = signal(1);
    let clics = 0;
    const { resultado: card, limpiar } = conAmbitoDom(() =>
      h(
        'article',
        { className: 'card' },
        h('span', {}, count),
        h('button', { type: 'button', onClick: () => { clics += 1; } }, 'Sumar')
      )
    );
    reemplazarHijos(root, fragmento(card));
    const spanText = card.querySelector('span').firstChild;
    count.set(2);
    assert.equal(card.querySelector('span').textContent, '2');
    assert.equal(card.querySelector('span').firstChild, spanText);

    card.querySelector('button').click();
    assert.equal(clics, 1);
    limpiar();
    count.set(99);
    assert.equal(card.querySelector('span').textContent, '2');

    // Saneamiento HTML externo
    const cms = h('article', {});
    establecerHtmlSeguro(cms, '<p>Texto <strong>real</strong></p><script>evil()</script><img src=x onerror=alert(1)><a href="javascript:alert(1)">Link</a>');
    assert.equal(cms.querySelector('script'), null);
    assert.equal(cms.querySelector('img'), null);
    assert.equal(cms.querySelector('strong').textContent, 'real');
    assert.equal(cms.querySelector('a').hasAttribute('href'), false);
    actualizarTexto(cms.querySelector('strong'), 'Potosí');
    assert.equal(cms.querySelector('strong').textContent, 'Potosí');
  });
});

test('v2.11.0 [Hidratación Determinista e Islas]: adopta nodos SSR sin recrearlos y aplica fallback aislado ante mismatch', () => {
  withJsdom('<section id="isla"><article class="box"><p>Hola</p><button type="button">Clic</button></article></section>', () => {
    const isla = document.getElementById('isla');
    const originalArticle = isla.querySelector('article');
    const originalBtn = isla.querySelector('button');
    const saludo = signal('Hola');
    let clics = 0;

    const res = hidratarConCursor(isla, () =>
      h('article', { className: 'box' }, h('p', {}, saludo), h('button', { type: 'button', onClick: () => { clics += 1; } }, 'Clic'))
    );
    assert.equal(res.ok, true);
    assert.equal(res.fallbackCliente, false);
    assert.equal(isla.querySelector('article'), originalArticle);
    originalBtn.click();
    assert.equal(clics, 1);
    saludo.set('Hola Potosí');
    assert.equal(isla.querySelector('p').textContent, 'Hola Potosí');
    res.limpiar();

    // Mismatch controlado -> fallback limpio en cliente sin romper el resto del documento
    let avisoMismatch = '';
    const badRes = hidratarConCursor(
      isla,
      () => h('aside', {}, h('p', {}, 'Recuperado')),
      { alDetectarMismatch: (d) => { avisoMismatch = d; } }
    );
    assert.equal(badRes.fallbackCliente, true);
    assert.ok(avisoMismatch.includes('Esperado <aside>'));
    assert.equal(isla.querySelector('aside p').textContent, 'Recuperado');
    badRes.limpiar();

    // Hidratación diferida client:load / client:visible
    let cargada = false;
    hidratarIslaDiferida(isla, () => { cargada = true; }, 'visible');
    assert.equal(cargada, true);
    assert.equal(isla.getAttribute('data-mita-hydrated'), 'true');
  });
});

test('v2.11.0 [Routing Avanzado]: crearNavegadorMita soporta middlewares encadenados, precargarRuta (prefetch TTL) y upgrade de islas', async () => {
  let llamadasRed = 0;
  const fetchMock = async (url) => {
    llamadasRed += 1;
    return {
      ok: true,
      status: 200,
      json: async () => ({ title: `Vista ${url}`, mainHtml: '<main id="m"><h1>Cargado</h1></main>' })
    };
  };

  const nav = crearNavegadorMita({
    fetchImpl: fetchMock,
    middlewares: [
      ({ destino }) => (destino === '/secreto' ? { redirigirA: '/login' } : true),
      ({ destino }) => (destino === '/prohibido' ? false : true)
    ]
  });

  // Prefetch + navegación instantánea desde caché (1 sola llamada de red total)
  const preOk = await nav.precargarRuta('/empresas');
  assert.equal(preOk, true);
  assert.equal(llamadasRed, 1);

  const resPrefetch = await nav.navegarA('/empresas');
  assert.equal(resPrefetch.ok, true);
  assert.equal(resPrefetch.desdePrefetch, true);
  assert.equal(llamadasRed, 1);

  // Middleware de redirección y bloqueo
  const resRedir = await nav.navegarA('/secreto');
  assert.equal(resRedir.url, '/login');
  const resBlock = await nav.navegarA('/prohibido');
  assert.equal(resBlock.bloqueado, true);
});

test('v2.11.0 [Data Fetching Pro]: reintentos backoff exponencial y crearConsultaSWR con mutación optimista + rollback', async () => {
  let intentos = 0;
  const cliente = crearClienteHttpMita({
    origenBase: 'https://api.test',
    fetchImpl: async (url) => {
      intentos += 1;
      if (intentos === 1 && url.includes('/flaky')) {
        return { ok: false, status: 503, headers: new Headers({ 'content-type': 'application/json' }), text: async () => '{"error":"temporal"}' };
      }
      return { ok: true, status: 200, headers: new Headers({ 'content-type': 'application/json' }), text: async () => JSON.stringify({ items: [{ id: 1, likes: 5 }] }) };
    }
  });

  const dataFlaky = await cliente.get('/flaky', { reintentos: 2, backoffBaseMs: 10 });
  assert.equal(intentos, 2);
  assert.equal(dataFlaky.items[0].likes, 5);

  const swr = crearConsultaSWR({ cliente, ruta: '/anuncios', nombre: 'swr:test', staleMs: 60000 });
  await swr.revalidar();
  assert.equal(swr.estado.get().datos.items[0].likes, 5);

  // Mutación optimista que falla en backend -> rollback automático garantizado
  const failMut = await swr.mutarOptimista(
    (prev) => ({ items: [{ ...prev.items[0], likes: 6 }] }),
    async () => { throw new Error('Error 500 simulado'); }
  );
  assert.equal(failMut.ok, false);
  assert.equal(failMut.revertido, true);
  assert.equal(swr.estado.get().datos.items[0].likes, 5);
  swr.limpiar();
});

test('v2.11.0 [Cero innerHTML Interno]: renderCondicional soporta nodos reales y devtoolsPanel.js no usa innerHTML', () => {
  const devtoolsSrc = fs.readFileSync(path.join(ROOT, 'src/core/devtoolsPanel.js'), 'utf-8');
  assert.equal(/\.innerHTML\s*=/.test(devtoolsSrc), false);

  withJsdom('<section id="slot"></section>', () => {
    const slot = document.getElementById('slot');
    const activo = crearEstadoLocal(true, { nombre: 'ui:cond-nodos' });
    const stop = renderCondicional({
      estado: activo,
      contenedor: slot,
      cuando: (v) => Boolean(v),
      mostrar: () => h('p', { className: 'ok' }, 'Nodo real activo'),
      sino: () => h('p', { className: 'off' }, 'Nodo real inactivo')
    });
    assert.equal(slot.querySelector('p.ok').textContent, 'Nodo real activo');
    activo.set(false);
    assert.equal(slot.querySelector('p.off').textContent, 'Nodo real inactivo');
    stop();

    const dt = montarDevtoolsMita({ contenedor: document.body });
    assert.ok(document.querySelector('[data-mita-devtools="true"]'));
    dt.destruir();
  });
});
