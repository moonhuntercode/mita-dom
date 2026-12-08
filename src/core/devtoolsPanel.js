// @ts-check
/**
 * 🛠️ MitaDOM DevTools Panel (`<mita-devtools>`) — v2.11.0 (100% Granular Light DOM · 0 innerHTML).
 * Inspector visual en vivo 100% Light DOM semántico (0 Shadow DOM, 0 innerHTML, 0 dependencias externas).
 */

import { MitaElement } from './mitaElement.js';
import { listarEstadosCompartidos } from './signals.js';
import { obtenerDiagnosticosAgente, limpiarDiagnosticosAgente } from './asyncGraph.js';
import { actualizarTexto, h, reemplazarHijos } from './domGranular.js';

function formatearJsonSeguro(valor) {
  try {
    return JSON.stringify(valor, null, 2);
  } catch {
    return String(valor);
  }
}

/**
 * Crea un snapshot estructurado del estado actual de la aplicación para DevTools o consola (`mita.inspect()`).
 * @param {{ router?: any, hidratacion?: any }} [fuentes={}]
 */
export function crearSnapshotDevtools(fuentes = {}) {
  const estadoRouter = fuentes.router?.estado?.get?.() || null;
  const fetchers = fuentes.router?.obtenerFetchersActivos?.() || [];
  const estadosCompartidos = listarEstadosCompartidos();
  const diagnosticosAgente = obtenerDiagnosticosAgente();

  return {
    timestamp: new Date().toISOString(),
    router: estadoRouter
      ? {
          modo: fuentes.router.modo,
          url: estadoRouter.urlCompleta,
          params: estadoRouter.params,
          searchParams: Object.fromEntries(estadoRouter.searchParams?.entries?.() || []),
          navegacion: estadoRouter.navegacion,
          status: estadoRouter.status,
          datosLoaders: estadoRouter.datosLoaders,
          datosAccion: estadoRouter.datosAccion,
          errores: Object.keys(estadoRouter.errores || {}),
          fetchersCount: fetchers.length
        }
      : null,
    hidratacion: fuentes.hidratacion || null,
    signalsCompartidos: estadosCompartidos.map((s) => ({
      nombre: s.nombre,
      suscriptores: s.suscriptores,
      persistKey: s.persistKey,
      valorActual: s.valorActual
    })),
    diagnosticosAgente
  };
}

/**
 * Monta la interfaz de DevTools usando exclusivamente nodos nativos (`h` + `replaceChildren` + `textContent`).
 * @param {HTMLElement} host
 * @param {{ router?: any, hidratacion?: any }} [fuentesIniciales={}]
 */
function inicializarInterfazDevtools(host, fuentesIniciales = {}) {
  let fuentes = { router: null, hidratacion: null, ...fuentesIniciales };
  /** @type {(() => void) | null} */
  let stopRouter = null;
  let abierto = false;

  host.setAttribute('role', 'region');
  host.setAttribute('aria-label', 'MitaDOM DevTools');

  const pill = h('output', { className: 'mita-devtools-pill', dataset: { dtPill: '' } }, 'idle');
  const toggleBtn = h('button', { type: 'button', dataset: { dtAction: 'toggle' } }, 'Abrir Panel');
  const rEl = h('pre', { dataset: { dtRouter: '' } });
  const sEl = h('pre', { dataset: { dtSignals: '' } });
  const hEl = h('pre', { dataset: { dtHydration: '' } });
  const aEl = h('pre', { dataset: { dtAgent: '' } });
  const body = h(
    'section',
    { className: 'mita-devtools-body', dataset: { dtBody: '' }, hidden: true },
    h('details', { open: true }, h('summary', {}, '🧭 Data Router & Navigation'), rEl),
    h('details', { open: true }, h('summary', {}, '📡 Signals Compartidos'), sEl),
    h('details', {}, h('summary', {}, '💧 Hidratación & Estrategia de Render'), hEl),
    h('details', {}, h('summary', {}, '🤖 Diagnósticos de Agentes IA'), aEl)
  );

  const shell = h(
    'aside',
    { className: 'mita-devtools-shell', dataset: { mitaDevtools: 'true' } },
    h(
      'header',
      { className: 'mita-devtools-bar' },
      h('strong', { className: 'mita-devtools-title' }, '🛠️ MitaDOM DevTools'),
      pill,
      h(
        'menu',
        { className: 'mita-devtools-actions' },
        h('li', {}, toggleBtn),
        h('li', {}, h('button', { type: 'button', dataset: { dtAction: 'refresh' } }, '🔄 Refrescar')),
        h('li', {}, h('button', { type: 'button', dataset: { dtAction: 'revalidate' } }, '⚡ Revalidar')),
        h('li', {}, h('button', { type: 'button', dataset: { dtAction: 'clear-diag' } }, '🧹 Limpiar Diagnósticos'))
      )
    ),
    body
  );
  reemplazarHijos(host, shell);

  const actualizarVista = () => {
    const snap = crearSnapshotDevtools(fuentes);
    const ruta = snap.router?.url || 'sin-router';
    const estadoNav = snap.router?.navegacion?.estado || 'idle';
    actualizarTexto(pill, `${ruta} • ${estadoNav} • ${snap.signalsCompartidos.length} signals`);
    actualizarTexto(rEl, formatearJsonSeguro(snap.router || { aviso: 'Sin Data Router conectado' }));
    actualizarTexto(sEl, formatearJsonSeguro(snap.signalsCompartidos));
    actualizarTexto(hEl, formatearJsonSeguro(snap.hidratacion || { modo: 'CSR' }));
    actualizarTexto(aEl, formatearJsonSeguro(snap.diagnosticosAgente));
  };

  const conectar = (nuevasFuentes = {}) => {
    if (stopRouter) {
      stopRouter();
      stopRouter = null;
    }
    fuentes = { ...fuentes, ...nuevasFuentes };
    if (fuentes.router?.estado?.suscribir) {
      stopRouter = fuentes.router.estado.suscribir(() => actualizarVista());
    }
    actualizarVista();
  };

  const alClick = async (event) => {
    const btn = event.target?.closest?.('button[data-dt-action]');
    if (!btn) return;
    const accion = btn.getAttribute('data-dt-action');
    if (accion === 'toggle') {
      abierto = !abierto;
      body.hidden = !abierto;
      actualizarTexto(toggleBtn, abierto ? 'Cerrar Panel' : 'Abrir Panel');
      actualizarVista();
    } else if (accion === 'refresh') {
      actualizarVista();
    } else if (accion === 'revalidate') {
      if (typeof fuentes.router?.revalidar === 'function') {
        await fuentes.router.revalidar();
      }
      actualizarVista();
    } else if (accion === 'clear-diag') {
      limpiarDiagnosticosAgente();
      actualizarVista();
    }
  };

  host.addEventListener('click', alClick);
  conectar(fuentes);

  return {
    elemento: host,
    conectar,
    actualizarVista,
    destruir() {
      if (stopRouter) {
        stopRouter();
        stopRouter = null;
      }
      host.removeEventListener('click', alClick);
    }
  };
}

/**
 * Web Component nativo `<mita-devtools>` en Light DOM semántico (0 `innerHTML`).
 */
export class MitaDevtoolsPanel extends MitaElement {
  alCrear() {
    this._ctrl = null;
    this._fuentesPendientes = { router: null, hidratacion: null };
  }

  conectar(fuentes = {}) {
    this._fuentesPendientes = { ...this._fuentesPendientes, ...fuentes };
    this._ctrl?.conectar(this._fuentesPendientes);
  }

  actualizarVista() {
    this._ctrl?.actualizarVista();
  }

  alMontar() {
    this._ctrl = inicializarInterfazDevtools(this, this._fuentesPendientes);
    this.registrarLimpieza(() => {
      this._ctrl?.destruir();
      this._ctrl = null;
    });
  }
}

/**
 * Monta e inicializa rápidamente el panel DevTools Light DOM conectado al router y reporte de hidratación.
 * @param {{ contenedor?: HTMLElement, router?: any, hidratacion?: any }} [opciones={}]
 */
export function montarDevtoolsMita(opciones = {}) {
  const contenedor = opciones.contenedor || (typeof document !== 'undefined' ? document.body : null);
  const doc = contenedor?.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!contenedor || !doc) return null;

  const host = doc.createElement('section');
  host.setAttribute('data-mita-devtools-host', 'true');
  contenedor.appendChild(host);
  return inicializarInterfazDevtools(host, {
    router: opciones.router,
    hidratacion: opciones.hidratacion
  });
}
