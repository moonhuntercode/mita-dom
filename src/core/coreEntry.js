// @ts-check
/**
 * ⚡ mita-dom/core — Sub-paquete ultracompacto (< 5 KB gzip)
 * Incluye únicamente las primitivas esenciales del motor moderno:
 * 1) DOM Granular 0 innerHTML (h, fragmento, reemplazarHijos, actualizarTexto, establecerHtmlSeguro, conAmbitoDom)
 * 2) Signals Push-Pull DAG Glitch-Free (signal, computed, effect, batch, programarMicrotarea)
 * 3) Hidratación Determinista e Islas (marcarIslaSSR, hidratarConCursor, hidratarIslaDiferida, iniciarIslasAutomaticas)
 */
export {
  h,
  fragmento,
  reemplazarHijos,
  actualizarTexto,
  montarRaiz,
  establecerHtmlSeguro,
  crearAmbitoDom,
  conAmbitoDom,
  crearArbolVNode,
  materializarVNode,
  renderizarVNodeAString,
  esSignalReactivo,
  escaparHtmlSeguro,
  registrarLimpiezaDom
} from './domGranular.js';

export {
  crearSenalDag,
  signal,
  crearComputadoDag,
  computed,
  crearEfectoDag,
  effect,
  agruparActualizaciones,
  batch,
  programarMicrotarea
} from './signalsDag.js';

export {
  marcarIslaSSR,
  hidratarConCursor,
  hidratarIslaDiferida,
  iniciarIslasAutomaticas
} from './hydrationCursor.js';
