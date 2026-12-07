// @ts-check
import { reportarErrorMita } from './errorHub.js';

/**
 * Helpers verbosos y seguros con auto-limpieza para `MitaElement` (Prioridad P1.1).
 * Reducen el boilerplate de `addEventListener`, `FormData`, anti doble-clic y timers pausables.
 */

/**
 * Convierte un `<form>` en un objeto plano leyendo todos sus controles vía `FormData`.
 * @param {HTMLFormElement} formulario
 * @returns {Record<string, any>}
 */
export function extraerDatosFormulario(formulario) {
  /** @type {Record<string, any>} */
  const datos = {};
  if (typeof FormData === 'undefined') return datos;
  const fd = new FormData(formulario);
  for (const [clave, valor] of fd.entries()) {
    if (Object.prototype.hasOwnProperty.call(datos, clave)) {
      if (!Array.isArray(datos[clave])) datos[clave] = [datos[clave]];
      datos[clave].push(valor);
    } else {
      datos[clave] = valor;
    }
  }
  return datos;
}

/**
 * Escucha un evento DOM en un nodo, `window`, `document` o selector y devuelve función de limpieza.
 * @param {any} componente
 * @param {EventTarget | string | null} objetivo
 * @param {string} evento
 * @param {(ev: Event) => void} manejador
 * @param {AddEventListenerOptions | boolean} [opciones]
 * @returns {() => void}
 */
export function conectarEventoDOM(componente, objetivo, evento, manejador, opciones) {
  const destino =
    typeof objetivo === 'string' && typeof componente.querySelector === 'function'
      ? componente.querySelector(objetivo)
      : objetivo;
  if (!destino || typeof destino.addEventListener !== 'function') {
    return () => {};
  }
  destino.addEventListener(evento, manejador, opciones);
  const limpiar = () => destino.removeEventListener(evento, manejador, opciones);
  if (typeof componente.registrarLimpieza === 'function') {
    componente.registrarLimpieza(limpiar);
  }
  return limpiar;
}

/**
 * Registra un clic delegado sobre el componente que sobrevive a re-renders internos.
 * @param {any} componente
 * @param {string} selector
 * @param {(elemento: Element, evento: Event) => void | Promise<void>} manejador
 * @returns {() => void}
 */
export function conectarClicDelegado(componente, selector, manejador) {
  const tag = (componente.tagName || 'mita-element').toLowerCase();
  const listener = (/** @type {Event} */ evento) => {
    const target = /** @type {Element | null} */ (evento.target);
    const encontrado = target && typeof target.closest === 'function' ? target.closest(selector) : null;
    if (!encontrado || (typeof componente.contains === 'function' && !componente.contains(encontrado))) {
      return;
    }
    try {
      const resultado = manejador(encontrado, evento);
      if (resultado && typeof resultado.then === 'function') {
        resultado.catch((err) => {
          reportarErrorMita({
            codigo: 'MITA_CLICK_ERROR',
            tipo: 'DOM_EVENT_ERROR',
            componente: tag,
            fase: `alHacerClic(${selector})`,
            error: err
          });
        });
      }
    } catch (err) {
      reportarErrorMita({
        codigo: 'MITA_CLICK_ERROR',
        tipo: 'DOM_EVENT_ERROR',
        componente: tag,
        fase: `alHacerClic(${selector})`,
        error: err
      });
    }
  };
  return conectarEventoDOM(componente, componente, 'click', listener);
}

/**
 * Maneja el envío de un formulario con `preventDefault()`, extracción de `datos`, bloqueo anti doble-clic y error handling.
 * @param {any} componente
 * @param {string} selector
 * @param {Object} opciones
 * @param {(datos: Record<string, any>, formulario: HTMLFormElement) => boolean | string | null | undefined} [opciones.validar]
 * @param {(datos: Record<string, any>, contexto: { formulario: HTMLFormElement, evento: Event }) => void | Promise<void>} opciones.alEnviar
 * @param {(error: Error, contexto: { formulario: HTMLFormElement, datos: Record<string, any> }) => void} [opciones.siFalla]
 * @param {boolean} [opciones.bloquearMientrasEnvia=true]
 * @returns {() => void}
 */
export function conectarEnvioFormulario(componente, selector, opciones) {
  const tag = (componente.tagName || 'mita-element').toLowerCase();
  const bloquear = opciones?.bloquearMientrasEnvia !== false;
  const enProceso = new WeakSet();

  const listener = async (/** @type {Event} */ evento) => {
    const target = /** @type {Element | null} */ (evento.target);
    const form = /** @type {HTMLFormElement | null} */ (
      target && typeof target.closest === 'function' ? target.closest(selector) : null
    );
    if (!form) return;
    evento.preventDefault();
    if (bloquear && enProceso.has(form)) return;

    const datos = extraerDatosFormulario(form);
    const botonSubmit = /** @type {HTMLButtonElement | null} */ (form.querySelector('button[type="submit"], input[type="submit"]'));

    try {
      if (typeof opciones.validar === 'function') {
        const resVal = opciones.validar(datos, form);
        if (resVal === false || typeof resVal === 'string') {
          throw new Error(typeof resVal === 'string' ? resVal : 'Revisa los datos del formulario.');
        }
      }
      enProceso.add(form);
      if (bloquear && botonSubmit) botonSubmit.disabled = true;
      await opciones.alEnviar(datos, { formulario: form, evento });
    } catch (err) {
      const errorObj = err instanceof Error ? err : new Error(String(err));
      reportarErrorMita({
        codigo: 'MITA_FORM_ERROR',
        tipo: 'FORM_SUBMIT_ERROR',
        componente: tag,
        fase: `alEnviarFormulario(${selector})`,
        error: errorObj
      });
      if (typeof opciones.siFalla === 'function') {
        opciones.siFalla(errorObj, { formulario: form, datos });
      }
    } finally {
      enProceso.delete(form);
      if (bloquear && botonSubmit) botonSubmit.disabled = false;
    }
  };

  return conectarEventoDOM(componente, componente, 'submit', listener);
}

/**
 * Ejecuta una tarea periódica inteligente que se pausa al ocultar pestaña, se detiene tras fallos consecutivos y se limpia al desmontar.
 * @param {any} componente
 * @param {() => void | Promise<void>} tarea
 * @param {number} intervaloMs
 * @param {Object} [opciones={}]
 * @param {boolean} [opciones.pausarCuandoPestanaOculta=true]
 * @param {number} [opciones.detenerTrasFallosConsecutivos=3]
 * @param {boolean} [opciones.ejecutarAlInicio=false]
 * @param {(error: Error, fallos: number) => void} [opciones.siFalla]
 * @returns {() => void}
 */
export function conectarTareaPeriodica(componente, tarea, intervaloMs, opciones = {}) {
  const tag = (componente.tagName || 'mita-element').toLowerCase();
  const pausarOculta = opciones.pausarCuandoPestanaOculta !== false;
  const maxFallos = typeof opciones.detenerTrasFallosConsecutivos === 'number' ? opciones.detenerTrasFallosConsecutivos : 3;
  let fallosConsecutivos = 0;
  let activo = true;
  let enEjecucion = false;

  const ejecutarCiclo = async () => {
    if (!activo || enEjecucion) return;
    if (pausarOculta && typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    enEjecucion = true;
    try {
      await tarea();
      fallosConsecutivos = 0;
    } catch (err) {
      fallosConsecutivos += 1;
      const errorObj = err instanceof Error ? err : new Error(String(err));
      reportarErrorMita({
        codigo: 'MITA_TIMER_ERROR',
        tipo: 'PERIODIC_TASK_ERROR',
        componente: tag,
        fase: 'ejecutarCada',
        error: errorObj
      });
      if (typeof opciones.siFalla === 'function') opciones.siFalla(errorObj, fallosConsecutivos);
      if (maxFallos > 0 && fallosConsecutivos >= maxFallos) detener();
    } finally {
      enEjecucion = false;
    }
  };

  const timerId = setInterval(ejecutarCiclo, Math.max(10, Number(intervaloMs) || 1000));
  const detener = () => {
    if (!activo) return;
    activo = false;
    clearInterval(timerId);
  };

  if (typeof componente.registrarLimpieza === 'function') {
    componente.registrarLimpieza(detener);
  }
  if (opciones.ejecutarAlInicio) {
    ejecutarCiclo();
  }
  return detener;
}
