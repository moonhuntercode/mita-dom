import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { auditarAntiAdBlocker, auditarCodigoAntiAdBlocker } from '../src/index.js';

test('P2.2: auditarCodigoAntiAdBlocker detecta clases bloqueables y sugiere alternativas seguras', () => {
  const codigoInseguro = `
    <section class="ads-grid">
      <article class="ad-card">Oferta</article>
      <aside class="sponsor-card">Aliado</aside>
    </section>
  `;
  const hallazgos = auditarCodigoAntiAdBlocker(codigoInseguro, 'vista.html');
  assert.equal(hallazgos.length, 3);
  assert.equal(hallazgos[0].clase, 'ads-grid');
  assert.equal(hallazgos[0].alternativa, 'listings-grid');
  assert.equal(hallazgos[1].clase, 'ad-card');
  assert.equal(hallazgos[1].alternativa, 'listing-card');
  assert.equal(hallazgos[2].clase, 'sponsor-card');
  assert.equal(hallazgos[2].alternativa, 'aliado-card');

  const codigoSeguro = '<section class="listings-grid"><article class="listing-card"></article></section>';
  assert.equal(auditarCodigoAntiAdBlocker(codigoSeguro, 'seguro.html').length, 0);
});

test('P2.2: auditarAntiAdBlocker detecta nodos DOM con clases bloqueables y elementos colapsados con display:none', () => {
  const dom = new JSDOM(`<!doctype html><html><body>
    <section class="listings-grid">
      <article class="ad-card" style="display: none;">Oculto por Kaspersky</article>
      <article class="listing-card" data-mita-visible style="display: none;">Colapsado</article>
    </section>
  </body></html>`);
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;

  try {
    const reporte = auditarAntiAdBlocker(dom.window.document);
    assert.equal(reporte.limpio, false);
    assert.equal(reporte.clasesBloqueables.length, 1);
    assert.equal(reporte.clasesBloqueables[0].clase, 'ad-card');
    assert.equal(reporte.elementosColapsados.length, 2);
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
  }
});
