import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { JSDOM } from 'jsdom';

const baseDom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost:3000/' });
globalThis.window = baseDom.window;
globalThis.document = baseDom.window.document;
globalThis.HTMLElement = baseDom.window.HTMLElement;
globalThis.customElements = baseDom.window.customElements;

const {
  MitaElement,
  h,
  fragmento,
  signal,
  computed,
  iniciarIslasAutomaticas,
  crearNavegadorMita,
  habilitarPrefetchEnlaces,
  inspeccionarGrafoDag,
  ejecutarMiniBenchmarkDom,
  auditarBrechasProyectoMita
} = await import('../src/index.js');
const { ejecutarBotBrechas } = await import('../scripts/mita-gap-bot.js');

test('v2.12.0 [MitaElement Granular]: render() puede retornar un Node o DocumentFragment sin usar innerHTML', () => {
  const contador = signal(7);
  const tag = `mita-render-nodo-${Date.now()}`;

  class TarjetaGranular extends MitaElement {
    render() {
      return fragmento(
        h('h3', { class: 'titulo-card' }, 'Granular Real'),
        h('output', { class: 'valor-card' }, contador)
      );
    }
  }

  globalThis.customElements.define(tag, TarjetaGranular);
  const el = globalThis.document.createElement(tag);
  globalThis.document.body.appendChild(el);

  assert.equal(el.querySelector('.titulo-card')?.textContent, 'Granular Real');
  assert.equal(el.querySelector('.valor-card')?.textContent, '7');

  contador.set(42);
  assert.equal(el.querySelector('.valor-card')?.textContent, '42');
  el.remove();
});

test('v2.12.0 [Islas Automáticas]: iniciarIslasAutomaticas descubre [data-mita-isla][data-mita-modulo] y carga con import() diferido', async () => {
  const dom = new JSDOM(`<!doctype html><html><body>
    <section data-mita-isla="buscador" data-mita-modulo="buscador" data-mita-hydrate="load"></section>
    <section data-mita-isla="mapa" data-mita-modulo="mapa" data-mita-hydrate="idle"></section>
  </body></html>`);
  const prevDoc = globalThis.document;
  globalThis.document = dom.window.document;

  try {
    const hidratadas = [];
    const gestor = iniciarIslasAutomaticas(
      {
        buscador: async () => ({
          default: (el) => { el.setAttribute('data-ok', 'buscador'); }
        }),
        mapa: async () => ({
          hidratar: (el) => { el.setAttribute('data-ok', 'mapa'); }
        })
      },
      {
        raiz: dom.window.document,
        alHidratar: (info) => hidratadas.push(`${info.nombre}:${info.estrategia}`)
      }
    );

    assert.equal(gestor.total, 2);
    await new Promise((r) => setTimeout(r, 25));

    assert.ok(hidratadas.includes('buscador:load'));
    assert.ok(hidratadas.includes('mapa:idle'));
    assert.equal(dom.window.document.querySelector('[data-mita-isla="buscador"]').getAttribute('data-ok'), 'buscador');
    assert.equal(dom.window.document.querySelector('[data-mita-isla="mapa"]').getAttribute('data-ok'), 'mapa');
    gestor.limpiar();
  } finally {
    globalThis.document = prevDoc;
  }
});

test('v2.12.0 [Prefetch Predictivo]: habilitarPrefetchEnlaces precarga ruta al pointerenter/focusin e ignora data-mita-no-prefetch', async () => {
  const dom = new JSDOM(`<!doctype html><html><body>
    <nav>
      <a id="a1" href="/empresas">Empresas</a>
      <a id="a2" href="/admin" data-mita-no-prefetch>Admin</a>
    </nav>
    <main id="m">Inicio</main>
  </body></html>`, { url: 'http://localhost:3000/' });

  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;

  try {
    const urlsFetch = [];
    const nav = crearNavegadorMita({
      endpointPagina: '/api/v1/page',
      fetchImpl: async (url) => {
        urlsFetch.push(url);
        return {
          ok: true,
          status: 200,
          json: async () => ({ title: 'Empresas', mainHtml: '<main id="m">Empresas</main>' })
        };
      }
    });

    const precargados = [];
    const detener = habilitarPrefetchEnlaces(nav, {
      raiz: dom.window.document,
      alPrecargar: (href) => precargados.push(href)
    });

    dom.window.document.getElementById('a1').dispatchEvent(new dom.window.Event('pointerenter', { bubbles: true }));
    dom.window.document.getElementById('a2').dispatchEvent(new dom.window.Event('focusin', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 15));

    assert.deepEqual(precargados, ['/empresas']);
    assert.equal(urlsFetch.length, 1);

    detener();
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
  }
});

test('v2.12.0 [Core < 5 KB gzip]: dist/mita-core.js existe, es válido y pesa <= 5.00 KB gzip', () => {
  const rutaCore = path.resolve('dist/mita-core.js');
  assert.ok(fs.existsSync(rutaCore), 'Debe existir dist/mita-core.js generado por npm run build');
  const raw = fs.readFileSync(rutaCore);
  const gz = zlib.gzipSync(raw, { level: 9 });
  assert.ok(gz.length <= 5 * 1024, `dist/mita-core.js pesa ${(gz.length / 1024).toFixed(2)} KB gzip (máximo: 5.00 KB)`);
});

test('v2.12.0 [Beta Lab]: inspeccionarGrafoDag, ejecutarMiniBenchmarkDom y auditarBrechasProyectoMita operan en JSDOM y Node', () => {
  const precio = signal(100);
  const iva = computed(() => precio.get() * 0.13);
  const snap = inspeccionarGrafoDag({ precio, iva });
  assert.equal(snap.total, 2);
  assert.equal(snap.senales, 1);
  assert.equal(snap.computados, 1);
  assert.equal(snap.nodos.find((n) => n.nombre === 'iva')?.valor, 13);

  const dom = new JSDOM('<!doctype html><html><body><section id="bench"></section></body></html>');
  const prevDoc = globalThis.document;
  globalThis.document = dom.window.document;
  try {
    const bench = ejecutarMiniBenchmarkDom({
      contenedor: dom.window.document.getElementById('bench'),
      filas: 120,
      mutaciones: 40,
      presupuestoMs: 2000
    });
    assert.equal(bench.filas, 120);
    assert.equal(bench.mutaciones, 40);
    assert.equal(bench.cumplePresupuesto, true);
    assert.equal(dom.window.document.getElementById('bench').children.length, 0);
  } finally {
    globalThis.document = prevDoc;
  }

  const brechas = auditarBrechasProyectoMita({
    exportsPublicos: ['h', 'signal', 'funcionSinTest'],
    textoTests: 'h() signal()',
    textoDocsAprende: 'h() signal()',
    textoRoadmap: '- [x] Hecho 1\n- [ ] [BETA] Prueba\n- [ ] Pendiente 1'
  });
  assert.deepEqual(brechas.faltanTestear, ['funcionSinTest']);
  assert.equal(brechas.resumen.roadmapCumplidos, 1);
  assert.equal(brechas.resumen.roadmapEnBeta, 1);
  assert.equal(brechas.resumen.roadmapPendientes, 1);

  const reporteReal = ejecutarBotBrechas(process.cwd(), { escribirDocs: false });
  assert.ok(reporteReal.resumen.totalExports >= 180);
  assert.ok(reporteReal.resumen.coberturaTestsPct >= 70);
});
