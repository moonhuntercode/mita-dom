import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import {
  crearEstadoLocal,
  renderizarLista,
  reportarErrorMita,
  configurarControlDeErroresMita,
  reiniciarControlDeErroresMita
} from '../src/index.js';
import { MitaGuiaErrorElement } from '../src/core/guiaErrorElement.js';

test('P3.1: renderizarLista keyed preserva nodos DOM e inputs de ítems sin cambios y pinta cuandoEstaVacia', () => {
  const dom = new JSDOM('<!doctype html><html><body><ul id="lista"></ul></body></html>');
  const prevDoc = globalThis.document;
  globalThis.document = dom.window.document;

  try {
    const estado = crearEstadoLocal([
      { id: 1, nombre: 'Alquiler Centro' },
      { id: 2, nombre: 'Delivery Moto' }
    ]);

    const item1Inicial = estado.get()[0];
    const item2Inicial = estado.get()[1];

    const off = renderizarLista({
      estado,
      contenedor: '#lista',
      claveUnica: (it) => it.id,
      crearNodo: (it) => {
        const li = dom.window.document.createElement('li');
        li.dataset.id = String(it.id);
        li.innerHTML = `<span>${it.nombre}</span><input type="text" value="" />`;
        return li;
      },
      actualizarNodo: (nodo, it) => {
        nodo.querySelector('span').textContent = it.nombre;
      },
      cuandoEstaVacia: () => '<li class="vacio">Sin elementos</li>'
    });

    const ul = dom.window.document.querySelector('#lista');
    const nodo1Antes = ul.children[0];
    const nodo2Antes = ul.children[1];
    nodo1Antes.querySelector('input').value = 'Texto que escribe el usuario';

    // Actualizar solo el ítem #2 y agregar #3; ítem #1 conserva referencia exacta e input intacto
    estado.set([item1Inicial, { ...item2Inicial, nombre: 'Delivery Auto' }, { id: 3, nombre: 'Electricista' }]);

    assert.equal(ul.children.length, 3);
    assert.strictEqual(ul.children[0], nodo1Antes, 'Debe conservar la misma instancia DOM del ítem #1');
    assert.equal(ul.children[0].querySelector('input').value, 'Texto que escribe el usuario');
    assert.strictEqual(ul.children[1], nodo2Antes, 'Debe actualizar in-place el nodo del ítem #2');
    assert.equal(ul.children[1].querySelector('span').textContent, 'Delivery Auto');

    // Vaciar lista -> renderiza cuandoEstaVacia
    estado.set([]);
    assert.equal(ul.children.length, 1);
    assert.equal(ul.querySelector('.vacio').textContent, 'Sin elementos');
    off();
  } finally {
    globalThis.document = prevDoc;
  }
});

test('P3.2: MitaGuiaErrorElement (mita-dom/guia-error) muestra diagnóstico educativo con 0 <div> y se cierra al pulsar ✕', () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });

  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;

  try {
    const tag = `mita-guia-test-${Date.now()}`;
    class GuiaTest extends dom.window.HTMLElement {
      constructor() {
        super();
        this._limpiezas = [];
      }
      registrarLimpieza(fn) { this._limpiezas.push(fn); }
    }
    Object.assign(GuiaTest.prototype, {
      alCrear: MitaGuiaErrorElement.prototype.alCrear,
      render: MitaGuiaErrorElement.prototype.render,
      alMontar: MitaGuiaErrorElement.prototype.alMontar,
      mostrarSi: Object.getPrototypeOf(MitaGuiaErrorElement.prototype).mostrarSi,
      alHacerClic: Object.getPrototypeOf(MitaGuiaErrorElement.prototype).alHacerClic
    });

    dom.window.customElements.define(tag, GuiaTest);
    const guia = dom.window.document.createElement(tag);
    dom.window.document.body.appendChild(guia);
    guia.alCrear();
    guia.render();
    guia.alMontar();

    reportarErrorMita({
      codigo: 'MITA_SIGNAL_ERROR',
      componente: 'potosi-admin-devops',
      nombreEstado: 'devops:telemetria',
      fase: 'escucharEstado',
      mensaje: "Cannot read properties of undefined (reading 'engine')"
    });

    assert.match(guia.innerHTML, /MITA_SIGNAL_ERROR/);
    assert.match(guia.innerHTML, /potosi-admin-devops/);
    assert.doesNotMatch(guia.innerHTML, /<div[\s>]/i, 'Debe ser 100% HTML5 semántico sin <div>');

    guia.querySelector('[data-mita-guia-cerrar]').click();
    assert.equal(guia.querySelector('.mita-guia-error-card'), null);
  } finally {
    globalThis.window = prevWin;
    globalThis.document = prevDoc;
    reiniciarControlDeErroresMita();
  }
});
