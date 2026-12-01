// @ts-check
/**
 * 🛠️ MitaDOM DevTools Panel (`<mita-devtools>`) — v2.9.0
 * Inspector visual en vivo 100% Light DOM semántico (0 Shadow DOM, 0 dependencias externas).
 * Permite auditar en tiempo real:
 * - Data Router (ruta, params, searchParams, Pending UI, loaders, actions, errores, fetchers)
 * - Signals Compartidos (`listarEstadosCompartidos`)
 * - Estrategia de Render e Hidratación (`CSR` / `SSR` / `SSG` / `HYBRID` Islands)
 * - Diagnósticos de Agentes IA (`obtenerDiagnosticosAgente`)
 */

import { MitaElement } from './mitaElement.js';
import { listarEstadosCompartidos } from './signals.js';
import { obtenerDiagnosticosAgente, limpiarDiagnosticosAgente } from './asyncGraph.js';

function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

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
 * Monta el contenido interactivo de DevTools dentro de cualquier contenedor Light DOM
 * (reutilizado por `<mita-devtools>` y por `montarDevtoolsMita()` para compatibilidad total navegador + JSDOM).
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
  host.innerHTML = `
    <aside class="mita-devtools-shell" data-mita-devtools="true">
      <header class="mita-devtools-bar">
        <strong class="mita-devtools-title">🛠️ MitaDOM DevTools</strong>
        <output class="mita-devtools-pill" data-dt-pill>idle</output>
        <menu class="mita-devtools-actions">
          <li><button type="button" data-dt-action="toggle">Abrir Panel</button></li>
          <li><button type="button" data-dt-action="refresh">🔄 Refrescar</button></li>
          <li><button type="button" data-dt-action="revalidate">⚡ Revalidar</button></li>
          <li><button type="button" data-dt-action="clear-diag">🧹 Limpiar Diagnósticos</button></li>
        </menu>
      </header>
      <section class="mita-devtools-body" data-dt-body hidden>
        <details open>
          <summary>🧭 Data Router &amp; Navigation</summary>
          <pre data-dt-router></pre>
        </details>
        <details open>
          <summary>📡 Signals Compartidos</summary>
          <pre data-dt-signals></pre>
        </details>
        <details>
          <summary>💧 Hidratación &amp; Estrategia de Render</summary>
          <pre data-dt-hydration></pre>
        </details>
        <details>
          <summary>🤖 Diagnósticos de Agentes IA</summary>
          <pre data-dt-agent></pre>
        </details>
      </section>
    </aside>
  `;

  const actualizarVista = () => {
    const snap = crearSnapshotDevtools(fuentes);
    const pill = host.querySelector('[data-dt-pill]');
    if (pill) {
      const ruta = snap.router?.url || 'sin-router';
      const estadoNav = snap.router?.navegacion?.estado || 'idle';
      pill.textContent = `${ruta} • ${estadoNav} • ${snap.signalsCompartidos.length} signals`;
    }

    const rEl = host.querySelector('[data-dt-router]');
    if (rEl) rEl.innerHTML = escaparHtml(formatearJsonSeguro(snap.router || { aviso: 'Sin Data Router conectado' }));

    const sEl = host.querySelector('[data-dt-signals]');
    if (sEl) sEl.innerHTML = escaparHtml(formatearJsonSeguro(snap.signalsCompartidos));

    const hEl = host.querySelector('[data-dt-hydration]');
    if (hEl) hEl.innerHTML = escaparHtml(formatearJsonSeguro(snap.hidratacion || { modo: 'CSR' }));

    const aEl = host.querySelector('[data-dt-agent]');
    if (aEl) aEl.innerHTML = escaparHtml(formatearJsonSeguro(snap.diagnosticosAgente));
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
      const body = host.querySelector('[data-dt-body]');
      if (body) /** @type {HTMLElement} */ (body).hidden = !abierto;
      btn.textContent = abierto ? 'Cerrar Panel' : 'Abrir Panel';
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
 * Web Component nativo `<mita-devtools>` en Light DOM semántico.
 * Se conecta opcionalmente a un `router` (`panel.conectar({ router, hidratacion })`).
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
 * Funciona de forma idéntica en navegadores reales (`<mita-devtools>`) y en entornos multi-realm / JSDOM.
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
