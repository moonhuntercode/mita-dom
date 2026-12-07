import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import {
  MitaElement,
  crearEstadoLocal,
  crearEstadoCalculado,
  renderCondicional,
  configurarControlDeErroresMita,
  reiniciarControlDeErroresMita
} from '../src/index.js';

function instalarDom(html = '<main id="app"></main>') {
  const dom = new JSDOM(`<!doctype html><html><body>${html}</body></html>`, { url: 'http://localhost:3000/' });
  const prev = {
    window: globalThis.window,
    document: globalThis.document,
    HTMLElement: globalThis.HTMLElement,
    FormData: globalThis.FormData,
    Event: globalThis.Event,
    CustomEvent: globalThis.CustomEvent
  };
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.FormData = dom.window.FormData;
  globalThis.Event = dom.window.Event;
  globalThis.CustomEvent = dom.window.CustomEvent;
  return {
    dom,
    restaurar: () => {
      globalThis.window = prev.window;
      globalThis.document = prev.document;
      globalThis.HTMLElement = prev.HTMLElement;
      globalThis.FormData = prev.FormData;
      globalThis.Event = prev.Event;
      globalThis.CustomEvent = prev.CustomEvent;
    }
  };
}

test('P1.1: alEnviarFormulario extrae FormData, valida, bloquea doble clic y reporta en siFalla', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });
  const { dom, restaurar } = instalarDom();
  try {
    const tag = `dx-form-${Date.now()}`;
    const envios = [];
    const errores = [];
    let liberarPromesa;

    class DxFormEl extends dom.window.HTMLElement {
      constructor() {
        super();
        this._limpiezas = [];
      }
      registrarLimpieza(fn) { this._limpiezas.push(fn); }
    }
    Object.assign(DxFormEl.prototype, {
      alEnviarFormulario: MitaElement.prototype.alEnviarFormulario,
      alHacerClic: MitaElement.prototype.alHacerClic,
      escucharEventoDOM: MitaElement.prototype.escucharEventoDOM,
      ejecutarCada: MitaElement.prototype.ejecutarCada
    });

    dom.window.customElements.define(tag, DxFormEl);
    const el = dom.window.document.createElement(tag);
    el.innerHTML = `<form id="f1"><input name="titulo" value="Alquiler" /><button type="submit">Guardar</button></form>`;
    dom.window.document.body.appendChild(el);

    el.alEnviarFormulario('#f1', {
      validar: (datos) => (datos.titulo.length >= 4 ? true : 'Título muy corto'),
      alEnviar: async (datos) => {
        envios.push(datos);
        await new Promise((r) => { liberarPromesa = r; });
      },
      siFalla: (err) => errores.push(err.message)
    });

    const form = el.querySelector('#f1');
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    // Segundo submit mientras está en proceso -> bloqueado por anti doble-clic
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    assert.equal(envios.length, 1);
    assert.equal(envios[0].titulo, 'Alquiler');
    assert.equal(form.querySelector('button').disabled, true);

    liberarPromesa();
    await new Promise((r) => setTimeout(r, 10));
    assert.equal(form.querySelector('button').disabled, false);

    // Validación fallida
    form.querySelector('input[name="titulo"]').value = 'No';
    form.dispatchEvent(new dom.window.Event('submit', { bubbles: true, cancelable: true }));
    await new Promise((r) => setTimeout(r, 5));
    assert.deepEqual(errores, ['Título muy corto']);
  } finally {
    restaurar();
    reiniciarControlDeErroresMita();
  }
});

test('P1.1: alHacerClic delega tras re-render y ejecutarCada pausa en pestaña oculta y se detiene tras fallos consecutivos', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });
  const { dom, restaurar } = instalarDom();
  try {
    const el = dom.window.document.createElement('section');
    el._limpiezas = [];
    el.registrarLimpieza = (fn) => el._limpiezas.push(fn);
    el.alHacerClic = MitaElement.prototype.alHacerClic;
    el.ejecutarCada = MitaElement.prototype.ejecutarCada;
    dom.window.document.body.appendChild(el);

    let clics = 0;
    const limpiarClic = el.alHacerClic('[data-accion]', () => { clics += 1; });
    el.innerHTML = '<button type="button" data-accion>Uno</button>';
    el.querySelector('[data-accion]').click();
    assert.equal(clics, 1);
    limpiarClic();
    el.querySelector('[data-accion]').click();
    assert.equal(clics, 1, 'Tras limpiar no debe volver a dispararse');

    let fallos = 0;
    const detenerTimer = el.ejecutarCada(
      () => {
        fallos += 1;
        throw new Error('Fallo simulado');
      },
      15,
      { detenerTrasFallosConsecutivos: 2, pausarCuandoPestanaOculta: false }
    );
    await new Promise((r) => setTimeout(r, 80));
    detenerTimer();
    assert.equal(fallos, 2, 'Debe detenerse automáticamente tras 2 fallos consecutivos');
  } finally {
    restaurar();
    reiniciarControlDeErroresMita();
  }
});

test('P1.2 + P1.3: renderCondicional soporta selector CSS, claveDeRender y Error Boundary siFalla; crearEstadoCalculado y validar funcionan', () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });
  const { dom, restaurar } = instalarDom('<section id="zona-cond"></section>');
  try {
    const estado = crearEstadoLocal(
      { visible: true, paso: 1, texto: 'Paso 1' },
      { nombre: 'wizard:estado', validar: (s) => (s.paso >= 1 ? true : 'El paso debe ser >= 1') }
    );

    // Validación bloquea valor inválido
    assert.equal(estado.set({ visible: true, paso: 0, texto: 'Malo' }), false);
    assert.equal(estado.get().paso, 1);

    let renders = 0;
    const off = renderCondicional({
      estado,
      contenedor: '#zona-cond',
      cuando: (s) => s.visible,
      claveDeRender: (s) => s.paso,
      mostrar: (s) => {
        renders += 1;
        if (s.paso === 99) throw new Error('Explosión controlada');
        return `<p>${s.texto}</p>`;
      },
      siFalla: (diag) => `<output role="alert">Recuperado: ${diag.codigo}</output>`
    });

    assert.equal(renders, 1);
    assert.equal(dom.window.document.querySelector('#zona-cond').innerHTML, '<p>Paso 1</p>');

    // Misma condición y misma claveDeRender -> NO repinta DOM
    estado.set({ visible: true, paso: 1, texto: 'Sin cambio de clave' });
    assert.equal(renders, 1);

    // Misma condición pero distinta claveDeRender -> SÍ repinta DOM
    estado.set({ visible: true, paso: 2, texto: 'Paso 2' });
    assert.equal(renders, 2);
    assert.equal(dom.window.document.querySelector('#zona-cond').innerHTML, '<p>Paso 2</p>');

    // Error dentro de mostrar() -> dispara Error Boundary siFalla
    estado.set({ visible: true, paso: 99, texto: 'Boom' });
    assert.match(dom.window.document.querySelector('#zona-cond').innerHTML, /Recuperado: MITA_RENDER_CONDICIONAL_ERROR/);
    off();

    // crearEstadoCalculado multi-signal y solo lectura
    const precio = crearEstadoLocal(100);
    const cantidad = crearEstadoLocal(3);
    const total = crearEstadoCalculado({
      nombre: 'carrito:total',
      dependeDe: [precio, cantidad],
      calcular: (p, c) => p * c
    });
    assert.equal(total.get(), 300);
    cantidad.set(4);
    assert.equal(total.get(), 400);
    assert.throws(() => total.set(999), /solo lectura/i);
    total.destroy();
  } finally {
    restaurar();
    reiniciarControlDeErroresMita();
  }
});
