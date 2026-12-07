// @ts-check
import { construirAnaliticaMejoraMita } from './errorAnalytics.js';

/**
 * 🩺 Centro Único de Errores y Diagnóstico de MitaDOM (`v2.10.0` — Prioridad P0).
 *
 * Unifica en un solo contrato JSON los errores provenientes de:
 * - Suscriptores de `Signal.notificar()`
 * - Ciclo de vida y `escucharEstado()` de `MitaElement`
 * - Errores globales de `telemetry.js` (`window.onerror` y `unhandledrejection`)
 *
 * Incluye clasificación nativa para filtrar ruido ajeno de extensiones del navegador
 * (`content-script-start.js`, `Could not establish connection. Receiving end does not exist`,
 * `message channel closed`, bloqueadores como Kaspersky `main.js?attr=`).
 */

export const MITA_ERROR_EVENT = 'mita:error';

const PATRONES_EXTENSION = [
  /chrome-extension:\/\//i,
  /moz-extension:\/\//i,
  /safari-extension:\/\//i,
  /edge-extension:\/\//i,
  /content-script(?:-start)?\.js/i,
  /could not establish connection/i,
  /receiving end does not exist/i,
  /message channel closed before a response was received/i,
  /the message port closed before a response was received/i,
  /extension context invalidated/i,
  /abn\/main\.(?:css|js)/i,
  /main\.js\?attr=/i,
  /kaspersky/i,
  /grammarly/i
];

const PATRONES_RED = [
  /failed to fetch/i,
  /networkerror/i,
  /load failed/i,
  /err_connection_refused/i,
  /err_network/i
];

/**
 * @typedef {'aplicacion' | 'extension_navegador' | 'red_externa'} OrigenErrorMita
 */

/**
 * @typedef {Object} DiagnosticoErrorMita
 * @property {string} codigo
 * @property {string} tipo
 * @property {OrigenErrorMita} origen
 * @property {boolean} ignorado
 * @property {string} componente
 * @property {string | null} nombreEstado
 * @property {string} fase
 * @property {string} mensaje
 * @property {string} sugerencia
 * @property {string | null} archivo
 * @property {number | null} linea
 * @property {string | undefined} stack
 * @property {string} timestamp
 * @property {string} url
 */

const estadoHub = {
  ignorarRuidoDeExtensiones: true,
  limiteHistorial: 50,
  mostrarEnConsola: true,
  totalReportados: 0,
  totalRuidoExtensionesIgnorado: 0,
  /** @type {Array<DiagnosticoErrorMita>} */
  historial: [],
  /** @type {Set<(diagnostico: DiagnosticoErrorMita) => void>} */
  suscriptores: new Set()
};

/**
 * Clasifica el origen de un error para separar fallos propios de ruido de extensiones.
 * @param {Error | string | { mensaje?: string, message?: string, archivo?: string, source?: string, stack?: string } | null | undefined} entrada
 * @returns {{ origen: OrigenErrorMita, esRuidoExterno: boolean, razon: string }}
 */
export function clasificarOrigenError(entrada) {
  let texto = '';
  if (typeof entrada === 'string') {
    texto = entrada;
  } else if (entrada instanceof Error) {
    texto = `${entrada.message || ''} ${entrada.stack || ''}`;
  } else if (entrada && typeof entrada === 'object') {
    texto = `${entrada.mensaje || entrada.message || ''} ${entrada.archivo || entrada.source || ''} ${entrada.stack || ''}`;
  }

  for (const patron of PATRONES_EXTENSION) {
    if (patron.test(texto)) {
      return {
        origen: 'extension_navegador',
        esRuidoExterno: true,
        razon: `Coincide con firma de extensión externa (${patron.source}).`
      };
    }
  }

  for (const patron of PATRONES_RED) {
    if (patron.test(texto)) {
      return {
        origen: 'red_externa',
        esRuidoExterno: false,
        razon: 'Error de conectividad o servidor no alcanzable.'
      };
    }
  }

  return { origen: 'aplicacion', esRuidoExterno: false, razon: 'Error interno de la aplicación.' };
}

/**
 * Genera una sugerencia práctica en español según el tipo de fallo detectado.
 * @param {string} mensaje
 * @param {string | null} nombreEstado
 * @returns {string}
 */
function construirSugerencia(mensaje, nombreEstado) {
  if (/cannot read properties of (?:undefined|null)/i.test(mensaje)) {
    const ref = nombreEstado ? ` en el estado "${nombreEstado}"` : '';
    return `Usa acceso opcional (?.) y valores por defecto${ref} antes de leer propiedades anidadas.`;
  }
  if (/is not a function/i.test(mensaje)) {
    return 'Verifica que el método o callback exista y esté correctamente importado antes de invocarlo.';
  }
  if (/failed to fetch|err_connection_refused/i.test(mensaje)) {
    return 'El servidor o API no respondió. Verifica que el backend esté activo o aplica manejo offline.';
  }
  return 'Revisa el componente, la fase indicada y el stacktrace en el diagnóstico.';
}

/**
 * Suscribe un observador global a todos los errores propios detectados por MitaDOM.
 * @param {(diagnostico: DiagnosticoErrorMita) => void} callback
 * @returns {() => void} Función para desuscribir
 */
export function suscribirErroresMita(callback) {
  if (typeof callback !== 'function') return () => {};
  estadoHub.suscriptores.add(callback);
  return () => {
    estadoHub.suscriptores.delete(callback);
  };
}

/**
 * Configura el comportamiento del Centro Único de Errores de MitaDOM.
 * @param {Object} [opciones={}]
 * @param {boolean} [opciones.ignorarRuidoDeExtensiones] Ignora errores de extensiones del navegador (por defecto `true`)
 * @param {number} [opciones.limiteHistorial] Máximo de errores retenidos en memoria FIFO (por defecto `50`)
 * @param {boolean} [opciones.mostrarEnConsola] Si imprime el error formateado en consola (por defecto `true`)
 * @param {(diagnostico: DiagnosticoErrorMita) => void} [opciones.alDetectarError] Callback global para Bot, Logger o UI
 * @returns {() => void} Función de limpieza para desuscribir `alDetectarError`
 */
export function configurarControlDeErroresMita(opciones = {}) {
  if (typeof opciones.ignorarRuidoDeExtensiones === 'boolean') {
    estadoHub.ignorarRuidoDeExtensiones = opciones.ignorarRuidoDeExtensiones;
  }
  if (typeof opciones.limiteHistorial === 'number' && opciones.limiteHistorial >= 1) {
    estadoHub.limiteHistorial = Math.min(500, Math.round(opciones.limiteHistorial));
  }
  if (typeof opciones.mostrarEnConsola === 'boolean') {
    estadoHub.mostrarEnConsola = opciones.mostrarEnConsola;
  }
  if (typeof opciones.alDetectarError === 'function') {
    return suscribirErroresMita(opciones.alDetectarError);
  }
  return () => {};
}

/**
 * Registra y distribuye un error al Centro Único de Errores de MitaDOM.
 * @param {Object} entrada
 * @param {string} [entrada.codigo='MITA_RUNTIME_ERROR']
 * @param {string} [entrada.tipo='RUNTIME_ERROR']
 * @param {string} [entrada.componente='app']
 * @param {string | null} [entrada.nombreEstado=null]
 * @param {string} [entrada.fase='runtime']
 * @param {Error | unknown} [entrada.error]
 * @param {string} [entrada.mensaje]
 * @param {string} [entrada.sugerencia]
 * @param {string | null} [entrada.archivo=null]
 * @param {number | null} [entrada.linea=null]
 * @param {string} [entrada.stack]
 * @returns {DiagnosticoErrorMita}
 */
export function reportarErrorMita(entrada = {}) {
  const errObj = entrada.error instanceof Error ? entrada.error : null;
  const mensaje = String(entrada.mensaje || errObj?.message || (entrada.error ? String(entrada.error) : 'Error desconocido'));
  const stack = entrada.stack || errObj?.stack;
  const archivo = entrada.archivo ? String(entrada.archivo) : null;
  const linea = typeof entrada.linea === 'number' ? entrada.linea : null;
  const nombreEstado = entrada.nombreEstado ? String(entrada.nombreEstado) : null;
  const clasificacion = clasificarOrigenError({ mensaje, archivo: archivo || '', stack: stack || '' });
  const ignorado = Boolean(clasificacion.origen === 'extension_navegador' && estadoHub.ignorarRuidoDeExtensiones);

  /** @type {DiagnosticoErrorMita} */
  const diagnostico = {
    codigo: String(entrada.codigo || 'MITA_RUNTIME_ERROR'),
    tipo: String(entrada.tipo || 'RUNTIME_ERROR'),
    origen: clasificacion.origen,
    ignorado,
    componente: String(entrada.componente || 'app'),
    nombreEstado,
    fase: String(entrada.fase || 'runtime'),
    mensaje,
    sugerencia: String(entrada.sugerencia || construirSugerencia(mensaje, nombreEstado)),
    archivo,
    linea,
    stack,
    timestamp: new Date().toISOString(),
    url: typeof window !== 'undefined' && window.location ? window.location.href : 'node'
  };

  estadoHub.totalReportados += 1;

  if (ignorado) {
    estadoHub.totalRuidoExtensionesIgnorado += 1;
    return diagnostico;
  }

  estadoHub.historial.push(diagnostico);
  if (estadoHub.historial.length > estadoHub.limiteHistorial) {
    estadoHub.historial.shift();
  }

  if (estadoHub.mostrarEnConsola) {
    const estadoTag = nombreEstado ? ` [estado: ${nombreEstado}]` : '';
    console.error(
      `🔥 [MitaDOM ${diagnostico.codigo}] <${diagnostico.componente}> (${diagnostico.fase})${estadoTag}: ${diagnostico.mensaje}\n💡 Sugerencia: ${diagnostico.sugerencia}`,
      errObj || ''
    );
  }

  for (const listener of Array.from(estadoHub.suscriptores)) {
    try {
      listener(diagnostico);
    } catch {
      // Aislamiento: un fallo en un suscriptor del hub jamás debe romper la app
    }
  }

  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(MITA_ERROR_EVENT, { detail: diagnostico }));
    } catch {
      // Entorno sin soporte completo de CustomEvent
    }
  }

  return diagnostico;
}

/**
 * Devuelve una copia inmutable del historial actual de errores propios capturados.
 * @returns {Array<DiagnosticoErrorMita>}
 */
export function obtenerHistorialErroresMita() {
  return [...estadoHub.historial];
}

/**
 * Limpia el historial de errores registrados (mantiene configuración y suscriptores).
 */
export function limpiarHistorialErroresMita() {
  estadoHub.historial.length = 0;
}

/**
 * Reinicia configuración, historial y suscriptores del hub (útil en suites de pruebas).
 */
export function reiniciarControlDeErroresMita() {
  estadoHub.ignorarRuidoDeExtensiones = true;
  estadoHub.limiteHistorial = 50;
  estadoHub.mostrarEnConsola = true;
  estadoHub.totalReportados = 0;
  estadoHub.totalRuidoExtensionesIgnorado = 0;
  estadoHub.historial.length = 0;
  estadoHub.suscriptores.clear();
}

/**
 * 📊 Genera analítica agregada de errores, ruido filtrado y recomendaciones para mejorar `mita-dom`.
 */
export function obtenerAnaliticaMejoraMita() {
  return construirAnaliticaMejoraMita(estadoHub);
}
