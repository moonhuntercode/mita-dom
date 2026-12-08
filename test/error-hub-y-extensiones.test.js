import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MitaElement,
  crearEstadoLocal,
  crearEstadoCompartido,
  eliminarEstadoCompartido,
  clasificarOrigenError,
  configurarControlDeErroresMita,
  reportarErrorMita,
  obtenerHistorialErroresMita,
  obtenerAnaliticaMejoraMita,
  reiniciarControlDeErroresMita
} from '../src/index.js';
import { telemetry } from '../src/core/telemetry.js';

test('P0.1 + P0.3: un crash en Signal.notificar() llega a alDetectarError con nombreEstado, componente y sugerencia sin romper otros suscriptores', () => {
  reiniciarControlDeErroresMita();
  const capturados = [];
  const detener = configurarControlDeErroresMita({
    mostrarEnConsola: false,
    alDetectarError: (diag) => capturados.push(diag)
  });

  const devopsEstado = crearEstadoLocal({ database: { engine: 'mysql' } }, { nombre: 'devops:telemetria' });
  let otroSuscriptorLlamado = 0;

  devopsEstado.suscribir((st) => {
    // Simula el bug real de producción: leer .engine cuando database llega undefined
    if (st.dispararFallo) {
      return st.database.engine;
    }
    return null;
  });
  devopsEstado.suscribir(() => {
    otroSuscriptorLlamado += 1;
  });

  devopsEstado.set({ database: undefined, dispararFallo: true });

  assert.equal(capturados.length, 1);
  assert.equal(capturados[0].codigo, 'MITA_SIGNAL_ERROR');
  assert.equal(capturados[0].nombreEstado, 'devops:telemetria');
  assert.match(capturados[0].mensaje, /engine/i);
  assert.match(capturados[0].sugerencia, /\?\./);
  assert.equal(otroSuscriptorLlamado, 2, 'El aislamiento debe proteger al resto de suscriptores');
  assert.equal(obtenerHistorialErroresMita().length, 1);

  detener();
  reiniciarControlDeErroresMita();
});

test('P0.2: clasificarOrigenError y reportarErrorMita filtran ruido de extensiones Chrome/Kaspersky sin contaminar el historial', () => {
  reiniciarControlDeErroresMita();
  const capturados = [];
  configurarControlDeErroresMita({
    ignorarRuidoDeExtensiones: true,
    mostrarEnConsola: false,
    alDetectarError: (diag) => capturados.push(diag)
  });

  const ruidos = [
    { message: 'Could not establish connection. Receiving end does not exist.', source: 'content-script-start.js' },
    { message: 'A listener indicated an asynchronous response by returning true, but the message channel closed before a response was received' },
    { message: 'Error in chrome-extension://abcdef/inject.js' },
    { message: 'Blocked by Kaspersky abn/main.css', source: 'https://gc.kis.v2.scr.kaspersky-labs.com/main.js?attr=123' }
  ];

  for (const ruido of ruidos) {
    const clasif = clasificarOrigenError(ruido);
    assert.equal(clasif.origen, 'extension_navegador');
    assert.equal(clasif.esRuidoExterno, true);
    const diag = reportarErrorMita({ mensaje: ruido.message, archivo: ruido.source || null });
    assert.equal(diag.ignorado, true);
  }

  assert.equal(capturados.length, 0, 'El ruido de extensiones no debe disparar alDetectarError');
  assert.equal(obtenerHistorialErroresMita().length, 0, 'El ruido de extensiones no debe contaminar el historial');

  // Un error real de aplicación sí debe pasar
  const real = reportarErrorMita({ componente: 'potosi-catalogo', fase: 'render', mensaje: 'Cannot read properties of undefined (reading "length")' });
  assert.equal(real.origen, 'aplicacion');
  assert.equal(real.ignorado, false);
  assert.equal(capturados.length, 1);
  assert.equal(obtenerHistorialErroresMita().length, 1);

  reiniciarControlDeErroresMita();
});

test('P0.3: MitaElement.escucharEstado() identifica el tag del componente, el nombreEstado y dispara alError()', () => {
  reiniciarControlDeErroresMita();
  const capturadosHub = [];
  const capturadosComponente = [];

  configurarControlDeErroresMita({
    mostrarEnConsola: false,
    alDetectarError: (diag) => capturadosHub.push(diag)
  });

  const estadoCompartido = crearEstadoCompartido('admin:devops', { database: { engine: 'mysql' } });

  class DevopsDemoElement extends MitaElement {
    constructor() {
      super();
      this.tagName = 'POTOSI-ADMIN-DEVOPS';
    }

    alError(err, fase, diagnostico) {
      capturadosComponente.push({ err, fase, diagnostico });
    }
  }

  const el = new DevopsDemoElement();
  el.escucharEstado(estadoCompartido, (st) => {
    if (st.romper) return st.database.engine;
    return null;
  });

  estadoCompartido.set({ database: undefined, romper: true });

  assert.equal(capturadosHub.length, 1);
  assert.equal(capturadosHub[0].componente, 'potosi-admin-devops');
  assert.equal(capturadosHub[0].nombreEstado, 'admin:devops');
  assert.equal(capturadosHub[0].fase, 'escucharEstado');
  assert.equal(capturadosComponente.length, 1);
  assert.equal(capturadosComponente[0].fase, 'escucharEstado');
  assert.equal(capturadosComponente[0].diagnostico.nombreEstado, 'admin:devops');

  eliminarEstadoCompartido('admin:devops');
  reiniciarControlDeErroresMita();
});

test('P0.2: telemetry.init() opera sin ReferenceError cuando no existe requestAnimationFrame y filtra unhandledrejection de extensiones', () => {
  reiniciarControlDeErroresMita();
  const capturados = [];
  configurarControlDeErroresMita({
    mostrarEnConsola: false,
    alDetectarError: (diag) => capturados.push(diag)
  });

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevRaf = globalThis.requestAnimationFrame;
  const listeners = new Map();

  try {
    globalThis.requestAnimationFrame = undefined;
    globalThis.window = {
      location: { href: 'http://localhost:3000/admin' },
      addEventListener: (ev, fn) => listeners.set(ev, fn),
      dispatchEvent: () => true
    };
    globalThis.document = {
      addEventListener: (ev, fn) => listeners.set(`doc:${ev}`, fn)
    };
    telemetry.isTracking = false;
    telemetry.clear();
    telemetry.init();

    // Disparar click sin requestAnimationFrame -> 0 ReferenceError
    const clickHandler = listeners.get('doc:click');
    assert.equal(typeof clickHandler, 'function');
    clickHandler({ target: { closest: () => ({ getAttribute: () => 'guardar', tagName: 'BUTTON', id: 'btn1', className: 'btn' }) } });

    // Disparar unhandledrejection de extensión -> debe filtrarse
    const rejHandler = listeners.get('unhandledrejection');
    rejHandler({ reason: new Error('Could not establish connection. Receiving end does not exist.') });
    assert.equal(capturados.length, 0);

    // Disparar unhandledrejection propio -> debe capturarse
    rejHandler({ reason: new Error('Error real en fetch de anuncios') });
    assert.equal(capturados.length, 1);
    assert.equal(capturados[0].codigo, 'MITA_PROMISE_ERROR');
  } finally {
    telemetry.isTracking = false;
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.requestAnimationFrame = prevRaf;
    reiniciarControlDeErroresMita();
  }
});


test('Analítica de Mejora Continua: obtenerAnaliticaMejoraMita agrega topErrores, porComponente, tasaRuidoFiltradoPct y recomendaciones', () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ ignorarRuidoDeExtensiones: true, mostrarEnConsola: false });

  reportarErrorMita({ mensaje: 'Could not establish connection. Receiving end does not exist.', archivo: 'content-script-start.js' });
  reportarErrorMita({ codigo: 'MITA_SIGNAL_ERROR', componente: 'potosi-admin-devops', fase: 'escucharEstado', mensaje: "Cannot read properties of undefined (reading 'engine')" });
  reportarErrorMita({ codigo: 'MITA_HTTP_HTML_INESPERADO', componente: 'httpClient', fase: 'GET', mensaje: 'HTML inesperado' });

  const analitica = obtenerAnaliticaMejoraMita();
  assert.equal(analitica.totalEventosProcesados, 3);
  assert.equal(analitica.ruidoExtensionesFiltrado, 1);
  assert.equal(analitica.erroresPropiosCapturados, 2);
  assert.equal(analitica.tasaRuidoFiltradoPct, 33);
  assert.equal(analitica.porCodigo.MITA_SIGNAL_ERROR, 1);
  assert.equal(analitica.porComponente['potosi-admin-devops'], 1);
  assert.ok(analitica.recomendacionesParaMitaDom.length >= 2);
  reiniciarControlDeErroresMita();
});
