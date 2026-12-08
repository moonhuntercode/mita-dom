// @ts-check
/**
 * ⚛️ Motor Reactivo Push-Pull DAG Glitch-Free (`mita-dom/dag` — v2.11.0).
 *
 * Implementa algoritmos modernos de reactividad de grano fino:
 * - Modelo Push-Pull sobre Grafo Acíclico Dirigido (DAG): marca `DIRTY` barato en Push y evalúa perezosamente en Pull.
 * - Orden Topológico Glitch-Free: en diamantes `A -> B, C -> D`, `D` se calcula 1 sola vez con estado 100% consistente.
 * - Detección de Ciclos con DFS de 3 Colores (0 = no visitado, 1 = visitando, 2 = visitado).
 * - Poda Dinámica de Dependencias (ramas `if` no ejecutadas se desuscriben automáticamente).
 * - Corte Temprano (`Object.is`) + Batching Transaccional (`agruparActualizaciones` / `batch`) + Microtask Scheduler.
 */

const CLEAN = 0;
const CHECK = 1;
const DIRTY = 2;

const COLOR_BLANCO = 0;
const COLOR_GRIS = 1;
const COLOR_NEGRO = 2;

/** @type {Array<any>} */
const pilaConsumidores = [];
let profundidadBatch = 0;
/** @type {Set<any>} */
const efectosPendientes = new Set();
/** @type {Set<() => void>} */
const colaMicrotareas = new Set();
let microtareaProgramada = false;

/**
 * Agrupa múltiples escrituras de signals en una sola transacción atómica (0 glitches, 1 solo ciclo de efectos).
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
export function agruparActualizaciones(fn) {
  profundidadBatch += 1;
  try {
    return fn();
  } finally {
    profundidadBatch -= 1;
    if (profundidadBatch === 0) drenarEfectosPendientes();
  }
}

export const batch = agruparActualizaciones;

/**
 * Programa una tarea coalescida en el microtask queue (`queueMicrotask`) evitando múltiples renders en el mismo tick.
 * @param {() => void} fn
 */
export function programarMicrotarea(fn) {
  if (typeof fn !== 'function') return;
  colaMicrotareas.add(fn);
  if (microtareaProgramada) return;
  microtareaProgramada = true;
  queueMicrotask(() => {
    microtareaProgramada = false;
    const tareas = Array.from(colaMicrotareas);
    colaMicrotareas.clear();
    for (const t of tareas) t();
  });
}

function desvincularDependencias(consumidor) {
  for (const fuente of consumidor._fuentes) {
    fuente._observadores.delete(consumidor);
  }
  consumidor._fuentes.clear();
}

function registrarDependencia(fuente) {
  const consumidor = pilaConsumidores[pilaConsumidores.length - 1];
  if (!consumidor) return;
  fuente._observadores.add(consumidor);
  consumidor._fuentes.add(fuente);
}

/**
 * Fase Push: propaga marcas `DIRTY` / `CHECK` en O(E) sin recalcular todavía.
 * Detecta ciclos con DFS de 3 colores sobre el subgrafo alcanzado.
 */
function propagarSuciedad(fuente) {
  /** @type {Map<any, number>} */
  const colores = new Map();
  const recorrer = (nodo, nivel) => {
    const color = colores.get(nodo) || COLOR_BLANCO;
    if (color === COLOR_GRIS) {
      throw Object.assign(
        new Error(`[MitaDOM DAG] Ciclo de dependencias detectado en "${nodo._nombre || 'computed'}".`),
        { codigo: 'MITA_DAG_CYCLE_ERROR' }
      );
    }
    if (color === COLOR_NEGRO) return;
    colores.set(nodo, COLOR_GRIS);

    for (const obs of nodo._observadores) {
      const marca = nivel === 0 ? DIRTY : CHECK;
      if (obs._estado < marca) obs._estado = marca;
      if (obs._esEfecto) {
        efectosPendientes.add(obs);
      } else {
        recorrer(obs, nivel + 1);
      }
    }
    colores.set(nodo, COLOR_NEGRO);
  };

  recorrer(fuente, 0);
  if (profundidadBatch === 0) drenarEfectosPendientes();
}

function drenarEfectosPendientes() {
  let guardia = 0;
  while (efectosPendientes.size > 0) {
    guardia += 1;
    if (guardia > 100) {
      efectosPendientes.clear();
      throw Object.assign(
        new Error('[MitaDOM DAG] Bucle infinito detectado al drenar efectos reactivos.'),
        { codigo: 'MITA_DAG_INFINITE_EFFECT' }
      );
    }
    const lote = Array.from(efectosPendientes).sort((a, b) => a._profundidad - b._profundidad);
    efectosPendientes.clear();
    for (const ef of lote) {
      if (!ef._detenido) ef._ejecutarSiNecesario();
    }
  }
}

/**
 * Crea un Signal DAG compatible con `.get()`, `.set()`, `.update()` y `.suscribir()` (integrable directo en `h()`).
 * @template T
 * @param {T} valorInicial
 * @param {{ nombre?: string }} [opciones={}]
 */
export function crearSenalDag(valorInicial, opciones = {}) {
  let valor = valorInicial;
  let version = 0;
  /** @type {Set<any>} */
  const observadores = new Set();

  const nodo = {
    _esSenal: true,
    _nombre: opciones.nombre || 'signal',
    _observadores: observadores,
    _version: () => version,
    get() {
      registrarDependencia(nodo);
      return valor;
    },
    set(nuevoValor) {
      if (Object.is(valor, nuevoValor)) return false;
      valor = nuevoValor;
      version += 1;
      propagarSuciedad(nodo);
      return true;
    },
    update(fn) {
      return nodo.set(fn(valor));
    },
    suscribir(cb) {
      return crearEfectoDag(() => cb(nodo.get()));
    }
  };

  return nodo;
}

export const signal = crearSenalDag;

/**
 * Crea un valor computado Push-Pull perezoso, Glitch-Free (orden topológico), con poda dinámica y corte temprano `Object.is`.
 * @template T
 * @param {() => T} calcularFn
 * @param {{ nombre?: string }} [opciones={}]
 */
export function crearComputadoDag(calcularFn, opciones = {}) {
  /** @type {any} */
  let valorCache;
  let inicializado = false;
  let version = 0;
  let evaluando = false;

  const nodo = {
    _esComputado: true,
    _esEfecto: false,
    _nombre: opciones.nombre || 'computed',
    _estado: DIRTY,
    _fuentes: new Set(),
    _versionesFuentes: new Map(),
    _observadores: new Set(),
    _version: () => version,
    _recalcularSiNecesario() {
      if (evaluando) {
        throw Object.assign(
          new Error(`[MitaDOM DAG] Ciclo circular detectado al evaluar "${nodo._nombre}".`),
          { codigo: 'MITA_DAG_CYCLE_ERROR' }
        );
      }
      if (nodo._estado === CLEAN && inicializado) return;

      if (nodo._estado === CHECK && inicializado) {
        let algunaCambio = false;
        for (const fuente of nodo._fuentes) {
          if (fuente._recalcularSiNecesario) fuente._recalcularSiNecesario();
          if (nodo._versionesFuentes.get(fuente) !== fuente._version()) {
            algunaCambio = true;
            break;
          }
        }
        if (!algunaCambio) {
          nodo._estado = CLEAN;
          return;
        }
      }

      // Poda dinámica: limpiamos dependencias viejas antes de volver a rastrear
      desvincularDependencias(nodo);
      nodo._versionesFuentes.clear();
      evaluando = true;
      pilaConsumidores.push(nodo);
      let siguiente;
      try {
        siguiente = calcularFn();
      } finally {
        pilaConsumidores.pop();
        evaluando = false;
      }

      for (const fuente of nodo._fuentes) {
        nodo._versionesFuentes.set(fuente, fuente._version());
      }
      nodo._estado = CLEAN;

      // Corte temprano (Early Exit): si el valor no cambió, no incrementamos versión
      if (!inicializado || !Object.is(valorCache, siguiente)) {
        valorCache = siguiente;
        inicializado = true;
        version += 1;
      }
    },
    get() {
      nodo._recalcularSiNecesario();
      registrarDependencia(nodo);
      return valorCache;
    },
    suscribir(cb) {
      return crearEfectoDag(() => cb(nodo.get()));
    }
  };

  return nodo;
}

export const computed = crearComputadoDag;

/**
 * Crea un efecto reactivo Glitch-Free con poda dinámica de dependencias y limpieza RAII.
 * @param {() => void | (() => void)} efectoFn
 * @returns {() => void} Función `detener()`
 */
export function crearEfectoDag(efectoFn) {
  /** @type {(() => void) | null} */
  let cleanupPrevio = null;

  const ef = {
    _esEfecto: true,
    _detenido: false,
    _estado: DIRTY,
    _profundidad: 1,
    _fuentes: new Set(),
    _versionesFuentes: new Map(),
    _ejecutarSiNecesario() {
      if (ef._detenido) return;
      if (ef._estado === CHECK) {
        let cambio = false;
        for (const fuente of ef._fuentes) {
          if (fuente._recalcularSiNecesario) fuente._recalcularSiNecesario();
          if (ef._versionesFuentes.get(fuente) !== fuente._version()) {
            cambio = true;
            break;
          }
        }
        if (!cambio) {
          ef._estado = CLEAN;
          return;
        }
      }

      if (cleanupPrevio) {
        try { cleanupPrevio(); } catch { /* ignore */ }
        cleanupPrevio = null;
      }
      desvincularDependencias(ef);
      ef._versionesFuentes.clear();
      pilaConsumidores.push(ef);
      let retorno;
      try {
        retorno = efectoFn();
      } finally {
        pilaConsumidores.pop();
      }
      if (typeof retorno === 'function') cleanupPrevio = retorno;
      for (const fuente of ef._fuentes) {
        ef._versionesFuentes.set(fuente, fuente._version());
      }
      ef._estado = CLEAN;
    }
  };

  ef._ejecutarSiNecesario();

  return () => {
    ef._detenido = true;
    efectosPendientes.delete(ef);
    desvincularDependencias(ef);
    if (cleanupPrevio) {
      try { cleanupPrevio(); } catch { /* ignore */ }
      cleanupPrevio = null;
    }
  };
}

export const effect = crearEfectoDag;
