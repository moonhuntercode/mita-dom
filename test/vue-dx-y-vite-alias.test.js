import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

import {
  crearEstadoLocal,
  computado,
  observar,
  observarEfecto,
  definirProps,
  definirEmits,
  proveer,
  inyectar,
  vincularModelo,
  crearAliasViteMita,
  generarJsConfigAlias
} from '../src/index.js';

test('Vue 3 DX: computado() multi-signal, observar() con (nuevo, anterior) y observarEfecto()', () => {
  const a = crearEstadoLocal(10);
  const b = crearEstadoLocal(5);
  const suma = computado(() => a.get() + b.get());

  assert.equal(suma.get(), 15);
  const historial = [];
  const stopObs = observar(suma, (nuevo, anterior) => {
    historial.push({ nuevo, anterior });
  });

  a.set(20);
  b.set(10);
  assert.equal(suma.get(), 30);
  assert.deepEqual(historial, [
    { nuevo: 25, anterior: 15 },
    { nuevo: 30, anterior: 25 }
  ]);

  let efectoRuns = 0;
  const stopEf = observarEfecto(() => {
    suma.get();
    efectoRuns += 1;
  });
  a.set(25);
  assert.equal(efectoRuns, 2);

  stopObs();
  stopEf();
  suma.destruir();
  a.destroy();
  b.destroy();
});

test('Vue 3 DX: definirProps(), definirEmits() validado y proveer()/inyectar()', () => {
  const dom = new JSDOM('<!doctype html><html><body><section id="card" titulo="Café" limite="15" activo="true"></section></body></html>');
  const el = dom.window.document.querySelector('#card');

  const res = definirProps(el, {
    titulo: { tipo: String, requerido: true },
    limite: { tipo: Number, defecto: 5 },
    activo: { tipo: Boolean, defecto: false },
    faltante: { tipo: String, requerido: true }
  });
  assert.equal(res.props.titulo, 'Café');
  assert.equal(res.props.limite, 15);
  assert.equal(res.props.activo, true);
  assert.equal(res.valido, false);
  assert.equal(res.advertencias.length, 1);

  // definirEmits valida nombres permitidos
  const emitir = definirEmits(el, ['guardar', 'cerrar']);
  let recibido = null;
  el.addEventListener('guardar', (e) => {
    recibido = e.detail;
  });
  emitir('guardar', { ok: true });
  assert.deepEqual(recibido, { ok: true });
  assert.throws(() => emitir('guardarr'), /no está declarado/);

  // proveer / inyectar
  const limpiar = proveer('cfg:bolivia', { moneda: 'Bs.' });
  assert.deepEqual(inyectar('cfg:bolivia'), { moneda: 'Bs.' });
  limpiar();
  assert.equal(inyectar('cfg:bolivia', 'USD'), 'USD');
});

test('Vue 3 DX: vincularModelo() (v-model bidireccional con trim, number y checkbox)', () => {
  const dom = new JSDOM(`
    <!doctype html><html><body>
      <input id="txt" type="text" />
      <input id="num" type="number" />
      <input id="chk" type="checkbox" />
    </body></html>
  `);
  const doc = dom.window.document;

  const nombre = crearEstadoLocal('Ana');
  const edad = crearEstadoLocal(20);
  const acepta = crearEstadoLocal(false);

  const s1 = vincularModelo(nombre, doc.querySelector('#txt'), { trim: true });
  const s2 = vincularModelo(edad, doc.querySelector('#num'), { number: true });
  const s3 = vincularModelo(acepta, doc.querySelector('#chk'));

  assert.equal(doc.querySelector('#txt').value, 'Ana');
  doc.querySelector('#txt').value = '  Victor  ';
  doc.querySelector('#txt').dispatchEvent(new dom.window.Event('input'));
  assert.equal(nombre.get(), 'Victor');

  doc.querySelector('#num').value = '35';
  doc.querySelector('#num').dispatchEvent(new dom.window.Event('input'));
  assert.equal(edad.get(), 35);

  doc.querySelector('#chk').checked = true;
  doc.querySelector('#chk').dispatchEvent(new dom.window.Event('change'));
  assert.equal(acepta.get(), true);

  // Dirección Signal -> DOM
  nombre.set('Bolivia');
  assert.equal(doc.querySelector('#txt').value, 'Bolivia');

  s1();
  s2();
  s3();
  nombre.destroy();
  edad.destroy();
  acepta.destroy();
});

test('Vite Alias + jsconfig/tsconfig autocompletado y AUTO_INDICE_KEYWORDS.json', () => {
  const alias = crearAliasViteMita('/app', { '@api': '/app/src/api' });
  assert.equal(alias['@'], '/app/src');
  assert.equal(alias['@componentes'], '/app/src/componentes');
  assert.equal(alias['@stores'], '/app/src/store');
  assert.equal(alias['@api'], '/app/src/api');

  const jsconfig = generarJsConfigAlias();
  assert.equal(jsconfig.compilerOptions.checkJs, true);
  assert.deepEqual(jsconfig.compilerOptions.paths['@/*'], ['src/*']);

  const indicePath = path.resolve('docs/referencia/AUTO_INDICE_KEYWORDS.json');
  assert.ok(fs.existsSync(indicePath), 'Debe existir AUTO_INDICE_KEYWORDS.json generado por npm run docs:auto');
  const indice = JSON.parse(fs.readFileSync(indicePath, 'utf8'));
  assert.ok(indice.totalSimbolos >= 80);
  assert.ok(indice.simbolos.some((s) => s.nombre === 'sinRastrear' && s.subpath === 'mita-dom/signals'));
  assert.ok(indice.simbolos.some((s) => s.nombre === 'vincularModelo' && s.subpath === 'mita-dom/vue-dx'));
});
