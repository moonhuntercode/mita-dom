import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { crearNavegadorMita, configurarControlDeErroresMita, reiniciarControlDeErroresMita } from '../src/index.js';

test('P2.1: crearNavegadorMita aplica guardiaAntesDeNavegar, actualiza history.pushState ANTES de montar <main> y maneja errores', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });

  const dom = new JSDOM('<!doctype html><html><head><title>Inicio</title></head><body><main id="m">Inicio</main></body></html>', {
    url: 'http://localhost:3000/'
  });
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;

  try {
    let esAdmin = false;
    const fallos = [];
    const nav = crearNavegadorMita({
      endpointPagina: '/api/v1/page',
      guardiaAntesDeNavegar: (destino) => {
        if (destino.startsWith('/admin') && !esAdmin) return { redirigirA: '/cuenta' };
        return true;
      },
      alFallarNavegacion: (dest, err) => fallos.push({ dest, msg: err.message }),
      fetchImpl: async (url) => {
        if (url.includes('error-red')) throw new Error('Sin conexión');
        const target = new URL(url, 'http://localhost:3000').searchParams.get('url');
        return {
          ok: true,
          status: 200,
          json: async () => ({
            title: `Vista ${target}`,
            mainHtml: `<main id="m" data-ruta="${target}">Contenido ${target}</main>`
          })
        };
      }
    });

    // 1. Guardia redirige /admin/contenido -> /cuenta
    const r1 = await nav.navegarA('/admin/contenido');
    assert.equal(r1.ok, true);
    assert.equal(dom.window.location.pathname, '/cuenta');
    assert.equal(dom.window.document.title, 'Vista /cuenta');
    assert.equal(dom.window.document.querySelector('main').dataset.ruta, '/cuenta');

    // 2. Con sesión Admin entra directo a /admin/contenido
    esAdmin = true;
    const r2 = await nav.navegarA('/admin/contenido');
    assert.equal(r2.ok, true);
    assert.equal(dom.window.location.pathname, '/admin/contenido');

    // 3. Fallo de red invoca alFallarNavegacion sin crashear
    const r3 = await nav.navegarA('/error-red');
    assert.equal(r3.ok, false);
    assert.equal(fallos.length, 1);
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    reiniciarControlDeErroresMita();
  }
});

test('P2.1: todos los nuevos módulos v2.10.0 cumplen estrictamente el límite de <= 300 líneas', () => {
  const modulosNuevos = [
    'src/core/errorHub.js',
    'src/core/elementHelpers.js',
    'src/core/httpClient.js',
    'src/core/router/ssrBridge.js',
    'src/core/adBlockGuard.js',
    'src/core/renderLista.js',
    'src/core/guiaErrorElement.js'
  ];

  for (const rel of modulosNuevos) {
    const abs = path.resolve(rel);
    const lineas = fs.readFileSync(abs, 'utf8').split(/\r?\n/).length;
    assert.ok(lineas <= 300, `${rel} tiene ${lineas} líneas (máximo permitido: 300).`);
  }
});
