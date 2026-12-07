// @ts-check
import { Signal } from './signals.js';
import { reportarErrorMita } from './errorHub.js';

/**
 * 📋 Renderizado Keyed de Listas en Light DOM (`renderizarLista` — Prioridad P3.1).
 *
 * Actualiza únicamente los ítems agregados, modificados o eliminados según `claveUnica`,
 * preservando intactos los nodos DOM y el foco de `<input>`/`<textarea>` en los ítems que no cambiaron.
 */

/**
 * Renderiza una colección reactiva con conciliación keyed sin destruir nodos existentes.
 * @template T, I
 * @param {Object} configuracion
 * @param {Signal<T>} configuracion.estado Signal fuente
 * @param {HTMLElement | string | null} configuracion.contenedor Nodo DOM o selector CSS donde montar los ítems
 * @param {ParentNode | null} [configuracion.raiz] Raíz opcional cuando `contenedor` es selector
 * @param {(estado: T) => Array<I>} [configuracion.obtenerItems] Extractor del arreglo desde el estado (por defecto asume que el estado ya es un Array)
 * @param {(item: I, indice: number) => string | number} configuracion.claveUnica Clave estable única por ítem (ej. `item.id`)
 * @param {(item: I, indice: number) => Element} configuracion.crearNodo Crea el nodo DOM para un ítem nuevo
 * @param {(nodo: Element, item: I, indice: number) => void} [configuracion.actualizarNodo] Actualiza un nodo existente cuando cambia el ítem
 * @param {() => string | Element} [configuracion.cuandoEstaVacia] Contenido a mostrar cuando hay 0 ítems
 * @returns {() => void} Función de limpieza
 */
export function renderizarLista(configuracion) {
  const {
    estado,
    contenedor,
    raiz = typeof document !== 'undefined' ? document : null,
    obtenerItems = (v) => (Array.isArray(v) ? v : []),
    claveUnica,
    crearNodo,
    actualizarNodo,
    cuandoEstaVacia
  } = configuracion || {};

  const mountNode =
    typeof contenedor === 'string' && raiz && typeof raiz.querySelector === 'function'
      ? /** @type {HTMLElement | null} */ (raiz.querySelector(contenedor))
      : /** @type {HTMLElement | null} */ (contenedor);

  if (!(estado instanceof Signal) || !mountNode || typeof claveUnica !== 'function' || typeof crearNodo !== 'function') {
    console.error('⚠️ [MitaDOM] renderizarLista requiere { estado, contenedor, claveUnica, crearNodo } válidos.');
    return () => {};
  }

  /** @type {Map<string, { nodo: Element, ultimoItem: I }>} */
  const mapaNodos = new Map();
  /** @type {Element | null} */
  let nodoVacio = null;

  const limpiarVacio = () => {
    if (nodoVacio && nodoVacio.parentNode === mountNode) {
      mountNode.removeChild(nodoVacio);
    }
    nodoVacio = null;
  };

  const conciliar = (valorEstado) => {
    try {
      const items = obtenerItems(valorEstado) || [];

      if (items.length === 0) {
        for (const entrada of mapaNodos.values()) {
          if (entrada.nodo.parentNode === mountNode) mountNode.removeChild(entrada.nodo);
        }
        mapaNodos.clear();
        if (typeof cuandoEstaVacia === 'function' && !nodoVacio) {
          const contenido = cuandoEstaVacia();
          if (typeof contenido === 'string') {
            mountNode.innerHTML = contenido;
            nodoVacio = mountNode.firstElementChild;
          } else if (contenido) {
            mountNode.appendChild(contenido);
            nodoVacio = contenido;
          }
        }
        return;
      }

      limpiarVacio();
      const clavesActuales = new Set();

      // 1. Crear o actualizar nodos por clave sin destruir los existentes
      /** @type {Array<{ clave: string, nodo: Element }>} */
      const ordenEsperado = items.map((item, indice) => {
        const clave = String(claveUnica(item, indice));
        clavesActuales.add(clave);
        const existente = mapaNodos.get(clave);

        if (existente) {
          if (existente.ultimoItem !== item && typeof actualizarNodo === 'function') {
            actualizarNodo(existente.nodo, item, indice);
          }
          existente.ultimoItem = item;
          return { clave, nodo: existente.nodo };
        }

        const nuevoNodo = crearNodo(item, indice);
        mapaNodos.set(clave, { nodo: nuevoNodo, ultimoItem: item });
        return { clave, nodo: nuevoNodo };
      });

      // 2. Eliminar nodos cuyas claves ya no existen
      for (const [clave, entrada] of Array.from(mapaNodos.entries())) {
        if (!clavesActuales.has(clave)) {
          if (entrada.nodo.parentNode === mountNode) mountNode.removeChild(entrada.nodo);
          mapaNodos.delete(clave);
        }
      }

      // 3. Alinear orden DOM solo cuando la posición real no coincide (preserva foco en nodos intactos)
      ordenEsperado.forEach(({ nodo }, idx) => {
        const actualEnPosicion = mountNode.children[idx];
        if (actualEnPosicion !== nodo) {
          mountNode.insertBefore(nodo, actualEnPosicion || null);
        }
      });
    } catch (err) {
      reportarErrorMita({
        codigo: 'MITA_LIST_RENDER_ERROR',
        tipo: 'LIST_RENDER_ERROR',
        componente: mountNode.id || mountNode.tagName?.toLowerCase?.() || 'renderizarLista',
        nombreEstado: estado.options?.nombre || estado.options?.persistKey || null,
        fase: 'renderizarLista',
        error: err
      });
    }
  };

  return estado.suscribir(conciliar);
}
