// @ts-check
/**
 * 💚 MitaDOM Vue 3 DX Ergonomics (`mita-dom/vue-dx`) — v2.9.0
 * Incorpora las mejores ideas de Experiencia de Desarrollo (DX) de Vue 3 sobre
 * Signals granulares y Web Components nativos (Light DOM, 0 Virtual DOM, 0 dependencias):
 * - `computado(fn)`: valor calculado reactivo multi-signal (como `computed()` de Vue 3)
 * - `observar(fuente, cb, opts)`: observador explícito con `(valorNuevo, valorAnterior)` (como `watch()`)
 * - `observarEfecto(fn)`: efecto auto-rastreado (como `watchEffect()`)
 * - `definirProps(el, esquema)`: props validadas con defaults y coerción automática (como `defineProps()`)
 * - `definirEmits(el, nombres)`: emisor de eventos validado contra typos (como `defineEmits()`)
 * - `proveer(clave, valor)` / `inyectar(clave, defecto)`: inyección de dependencias padre -> nieto (`provide`/`inject`)
 * - `vincularModelo(signal, inputEl, opts)`: enlace bidireccional `v-model` con `.trim`, `.number` y `.lazy`
 */

import { crearEstadoLocal, crearEfecto, sinRastrear } from './signals.js';

const registroProveedores = new Map();

function aKebabCase(str) {
  return String(str).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/**
 * Crea un valor reactivo derivado que auto-rastrea **múltiples** Signals (equivalente a `computed()` de Vue 3).
 * @template T
 * @param {() => T} calcularFn
 * @returns {{ get: () => T, suscribir: (cb: (val: T) => void) => () => void, destruir: () => void }}
 */
export function computado(calcularFn) {
  const interno = crearEstadoLocal(sinRastrear(calcularFn));
  const detener = crearEfecto(() => {
    const siguiente = calcularFn();
    sinRastrear(() => {
      if (!Object.is(interno.get(), siguiente)) {
        interno.set(siguiente);
      }
    });
  });

  return {
    get: () => interno.get(),
    suscribir: (cb) => interno.suscribir(cb),
    destruir() {
      detener();
      interno.destroy();
    }
  };
}

/**
 * Observa un Signal o función getter y ejecuta `callback(valorNuevo, valorAnterior)` solo cuando cambia (equivalente a `watch()` de Vue 3).
 * @template T
 * @param {{ get: () => T } | (() => T)} fuente
 * @param {(nuevo: T, anterior: T | undefined) => void} callback
 * @param {{ inmediato?: boolean, unaVez?: boolean }} [opciones={}]
 * @returns {() => void} Función para detener la observación
 */
export function observar(fuente, callback, opciones = {}) {
  const leer = typeof fuente === 'function' ? fuente : () => fuente.get();
  let esPrimeraVez = true;
  /** @type {T | undefined} */
  let anterior;
  let detenido = false;

  const detener = crearEfecto(() => {
    if (detenido) return;
    const actual = leer();

    if (esPrimeraVez) {
      esPrimeraVez = false;
      if (opciones.inmediato) {
        sinRastrear(() => callback(actual, undefined));
        if (opciones.unaVez) {
          detenido = true;
          detener();
        }
      }
      anterior = actual;
      return;
    }

    if (!Object.is(actual, anterior)) {
      const previo = anterior;
      anterior = actual;
      sinRastrear(() => callback(actual, previo));
      if (opciones.unaVez) {
        detenido = true;
        detener();
      }
    }
  });

  return () => {
    detenido = true;
    detener();
  };
}

/**
 * Alias ergonómico de `crearEfecto(fn)` (equivalente a `watchEffect()` de Vue 3).
 * @param {() => void} fn
 * @returns {() => void}
 */
export function observarEfecto(fn) {
  return crearEfecto(fn);
}

function convertirValorSegunTipo(valorCrudo, tipo) {
  if (valorCrudo === null || valorCrudo === undefined) return valorCrudo;
  if (tipo === Number) {
    const n = Number(valorCrudo);
    return Number.isNaN(n) ? valorCrudo : n;
  }
  if (tipo === Boolean) {
    if (typeof valorCrudo === 'boolean') return valorCrudo;
    if (valorCrudo === '' || valorCrudo === 'true') return true;
    if (valorCrudo === 'false') return false;
    return Boolean(valorCrudo);
  }
  if (tipo === Array || tipo === Object) {
    if (typeof valorCrudo === 'string') {
      try {
        return JSON.parse(valorCrudo);
      } catch {
        return valorCrudo;
      }
    }
    return valorCrudo;
  }
  if (tipo === String) return String(valorCrudo);
  return valorCrudo;
}

/**
 * Lee, convierte y valida props de un Web Component con defaults y avisos claros (equivalente a `defineProps()` de Vue 3).
 * @param {HTMLElement | Record<string, any>} elemento
 * @param {Record<string, { tipo?: Function, requerido?: boolean, defecto?: any, validador?: (v: any) => boolean }>} esquema
 * @returns {{ props: Record<string, any>, advertencias: string[], valido: boolean }}
 */
export function definirProps(elemento, esquema) {
  /** @type {Record<string, any>} */
  const props = {};
  /** @type {string[]} */
  const advertencias = [];

  for (const [nombre, regla] of Object.entries(esquema || {})) {
    const attrKebab = aKebabCase(nombre);
    let valor = undefined;

    if (elemento && typeof elemento.hasAttribute === 'function' && elemento.hasAttribute(attrKebab)) {
      valor = elemento.getAttribute(attrKebab);
    } else if (elemento && elemento.props && nombre in elemento.props) {
      valor = elemento.props[nombre];
    } else if (elemento && nombre in elemento && typeof elemento[nombre] !== 'function') {
      valor = elemento[nombre];
    }

    if (valor === undefined || valor === null) {
      if (regla.defecto !== undefined) {
        valor = typeof regla.defecto === 'function' ? regla.defecto() : regla.defecto;
      } else if (regla.requerido) {
        advertencias.push(`Prop requerida "${nombre}" (atributo "${attrKebab}") faltante.`);
      }
    } else if (regla.tipo) {
      valor = convertirValorSegunTipo(valor, regla.tipo);
      const tipoValido =
        (regla.tipo === String && typeof valor === 'string') ||
        (regla.tipo === Number && typeof valor === 'number' && !Number.isNaN(valor)) ||
        (regla.tipo === Boolean && typeof valor === 'boolean') ||
        (regla.tipo === Array && Array.isArray(valor)) ||
        (regla.tipo === Object && typeof valor === 'object' && valor !== null && !Array.isArray(valor));

      if (!tipoValido) {
        advertencias.push(`Prop "${nombre}" esperaba tipo ${regla.tipo.name}, pero recibió ${typeof valor}.`);
      }
    }

    if (valor !== undefined && typeof regla.validador === 'function' && !regla.validador(valor)) {
      advertencias.push(`Prop "${nombre}" no cumplió su función validadora personalizada.`);
    }

    props[nombre] = valor;
  }

  return {
    props,
    advertencias,
    valido: advertencias.length === 0
  };
}

/**
 * Crea un emisor de `CustomEvent` validado contra una lista declarada de eventos (equivalente a `defineEmits()` de Vue 3).
 * Previene errores silenciosos por nombres mal escritos.
 *
 * @param {EventTarget} elemento
 * @param {string[]} eventosPermitidos
 * @returns {(nombreEvento: string, detalle?: any) => boolean}
 */
export function definirEmits(elemento, eventosPermitidos = []) {
  const conjunto = new Set(eventosPermitidos);

  return function emitir(nombreEvento, detalle = null) {
    if (conjunto.size > 0 && !conjunto.has(nombreEvento)) {
      throw new Error(
        `[MitaDOM definirEmits] El evento "${nombreEvento}" no está declarado. Eventos permitidos: ${eventosPermitidos.join(', ')}.`
      );
    }
    const CtorEvent =
      // @ts-ignore
      elemento?.ownerDocument?.defaultView?.CustomEvent || globalThis.CustomEvent;
    const ev = new CtorEvent(nombreEvento, {
      detail: detalle,
      bubbles: true,
      composed: true
    });
    return elemento.dispatchEvent(ev);
  };
}

/**
 * Provee un servicio o configuración por clave para cualquier componente descendiente (`provide()` de Vue 3).
 * @template T
 * @param {string | symbol} clave
 * @param {T} valor
 * @returns {() => void} Función para retirar el proveedor al desmontar
 */
export function proveer(clave, valor) {
  registroProveedores.set(clave, valor);
  return () => {
    if (registroProveedores.get(clave) === valor) {
      registroProveedores.delete(clave);
    }
  };
}

/**
 * Inyecta un valor provisto previamente por un ancestro o módulo raíz (`inject()` de Vue 3).
 * @template T
 * @param {string | symbol} clave
 * @param {T} [valorPorDefecto]
 * @returns {T}
 */
export function inyectar(clave, valorPorDefecto) {
  if (registroProveedores.has(clave)) {
    return registroProveedores.get(clave);
  }
  return /** @type {T} */ (valorPorDefecto);
}

/**
 * Enlace bidireccional de formularios (`v-model` de Vue 3 en 1 línea) sobre un Signal nativo.
 * Soporta `<input>`, `<textarea>`, `<select>`, `checkbox` y modificadores `{ trim, number, lazy }`.
 *
 * @param {{ get: () => any, set: (v: any) => any, suscribir: (cb: (v: any) => void) => () => void }} signal
 * @param {HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null} campo
 * @param {{ trim?: boolean, number?: boolean, lazy?: boolean }} [modificadores={}]
 * @returns {() => void} Función de limpieza para `this.registrarLimpieza()`
 */
export function vincularModelo(signal, campo, modificadores = {}) {
  if (!campo) return () => {};

  const esCheckbox = campo.tagName === 'INPUT' && /** @type {HTMLInputElement} */ (campo).type === 'checkbox';
  const tipoEvento = modificadores.lazy || esCheckbox || campo.tagName === 'SELECT' ? 'change' : 'input';

  const escribirAlDom = (valor) => {
    if (esCheckbox) {
      const boolVal = Boolean(valor);
      if (/** @type {HTMLInputElement} */ (campo).checked !== boolVal) {
        /** @type {HTMLInputElement} */ (campo).checked = boolVal;
      }
    } else {
      const strVal = valor === null || valor === undefined ? '' : String(valor);
      if (campo.value !== strVal) {
        campo.value = strVal;
      }
    }
  };

  const leerDesdeDom = () => {
    if (esCheckbox) {
      signal.set(Boolean(/** @type {HTMLInputElement} */ (campo).checked));
      return;
    }
    let val = campo.value;
    if (modificadores.trim && typeof val === 'string') val = val.trim();
    if (modificadores.number) {
      const num = Number(val);
      signal.set(Number.isNaN(num) ? val : num);
      return;
    }
    signal.set(val);
  };

  const stopSignal = signal.suscribir(escribirAlDom);
  campo.addEventListener(tipoEvento, leerDesdeDom);

  return () => {
    stopSignal();
    campo.removeEventListener(tipoEvento, leerDesdeDom);
  };
}
