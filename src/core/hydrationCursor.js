// @ts-check
/**
 * 💧 Hidratación Determinista sin Diffing y Arquitectura de Islas (`mita-dom/hydrate` — v2.11.0).
 *
 * - Algoritmo de Cursor de Adopción Determinista: adopta el DOM ya generado por SSR adjuntando
 *   listeners `on*` y enlaces reactivos `Signal` sin destruir ni recrear nodos existentes.
 * - Aislamiento de fallas ante mismatch: si el HTML SSR no coincide con el VNode esperado,
 *   aborta solo esa isla, registra diagnóstico y renderiza limpiamente desde cliente.
 * - Estrategias de Islas: `client:load`, `client:idle` (`requestIdleCallback`) y `client:visible` (`IntersectionObserver`).
 */

import {
  conAmbitoDom,
  crearArbolVNode,
  esSignalReactivo,
  h,
  materializarVNode,
  reemplazarHijos,
  registrarLimpiezaDom
} from './domGranular.js';

/**
 * Envuelve un VNode SSR en un marcador semántico de isla hidratable.
 * @param {string} nombreIsla
 * @param {'load' | 'idle' | 'visible'} [estrategia='load']
 * @param {Record<string, any>} [props={}]
 * @param {...any} contenido
 */
export function marcarIslaSSR(nombreIsla, estrategia = 'load', props = {}, ...contenido) {
  return crearArbolVNode(() =>
    h(
      'section',
      {
        dataset: {
          mitaIsland: nombreIsla,
          mitaHydrate: estrategia,
          mitaProps: JSON.stringify(props || {})
        }
      },
      ...contenido
    )
  );
}

/**
 * Hidrata un contenedor SSR adoptando los nodos DOM existentes mediante Cursor Determinista.
 * Si detecta un mismatch estructural, aplica fallback seguro solo en ese contenedor.
 *
 * @param {Element | null} contenedor Nodo DOM con HTML ya renderizado por SSR
 * @param {() => any} fabricaVNode Función que construye el árbol usando `h()`
 * @param {{ alDetectarMismatch?: (detalle: string) => void }} [opciones={}]
 * @returns {{ ok: boolean, adoptados: number, mismatches: string[], fallbackCliente: boolean, limpiar: () => void }}
 */
export function hidratarConCursor(contenedor, fabricaVNode, opciones = {}) {
  if (!contenedor || typeof fabricaVNode !== 'function') {
    return { ok: false, adoptados: 0, mismatches: ['Contenedor o fábrica inválida'], fallbackCliente: false, limpiar: () => {} };
  }

  const vnodeRaiz = crearArbolVNode(fabricaVNode);
  /** @type {string[]} */
  const mismatches = [];
  let adoptados = 0;

  const { limpiar } = conAmbitoDom(() => {
    const adoptarElemento = (domNode, vnode) => {
      if (!vnode || typeof vnode !== 'object' || !vnode.$$mitaVNode) return true;
      if (vnode.tag === '#fragment') {
        return adoptarHijos(domNode, vnode.children || []);
      }
      if (!domNode || domNode.nodeType !== 1 || domNode.tagName.toLowerCase() !== vnode.tag) {
        mismatches.push(`Esperado <${vnode.tag}> pero se encontró ${domNode ? `<${String(domNode.tagName || domNode.nodeName).toLowerCase()}>` : 'vacío'}`);
        return false;
      }

      adoptados += 1;
      // Adjuntar listeners `on*` y props reactivas `Signal` sobre el nodo SSR adoptado
      for (const [key, value] of Object.entries(vnode.props || {})) {
        if (value === null || value === undefined || value === false) continue;
        if (esSignalReactivo(value)) {
          registrarLimpiezaDom(value.suscribir((v) => {
            if (key === 'className') domNode.className = String(v ?? '');
            else if (key === 'hidden') domNode.hidden = Boolean(v);
            else if (key === 'disabled' && 'disabled' in domNode) /** @type {any} */ (domNode).disabled = Boolean(v);
            else if (key === 'value' && 'value' in domNode) /** @type {any} */ (domNode).value = String(v ?? '');
            else if (v === null || v === undefined || v === false) domNode.removeAttribute(key);
            else domNode.setAttribute(key, v === true ? '' : String(v));
          }));
        } else if (key.startsWith('on') && typeof value === 'function') {
          const evName = key.slice(2).toLowerCase();
          domNode.addEventListener(evName, value);
          registrarLimpiezaDom(() => domNode.removeEventListener(evName, value));
        }
      }

      return adoptarHijos(domNode, vnode.children || []);
    };

    const adoptarHijos = (domParent, vChildren) => {
      const domNodes = Array.from(domParent.childNodes || []).filter(
        (n) => !(n.nodeType === 3 && !String(n.nodeValue || '').trim() && vChildren.every((c) => c && c.$$mitaVNode))
      );
      let cursor = 0;

      for (const vChild of vChildren) {
        if (vChild === null || vChild === undefined || vChild === false) continue;
        const domChild = domNodes[cursor];

        if (esSignalReactivo(vChild)) {
          if (domChild && domChild.nodeType === 3) {
            adoptados += 1;
            registrarLimpiezaDom(vChild.suscribir((val) => {
              const next = String(val ?? '');
              if (domChild.nodeValue !== next) domChild.nodeValue = next;
            }));
            cursor += 1;
            continue;
          }
          mismatches.push(`Esperado TextNode reactivo en posición ${cursor}`);
          return false;
        }

        if (vChild && typeof vChild === 'object' && vChild.$$mitaVNode) {
          if (!adoptarElemento(domChild, vChild)) return false;
          cursor += 1;
          continue;
        }

        // Texto estático
        if (domChild && domChild.nodeType === 3) {
          adoptados += 1;
          cursor += 1;
        } else {
          mismatches.push(`Esperado TextNode estático "${String(vChild).slice(0, 20)}" en posición ${cursor}`);
          return false;
        }
      }
      return true;
    };

    const primerHijo = contenedor.firstElementChild;
    if (vnodeRaiz && vnodeRaiz.$$mitaVNode && vnodeRaiz.tag === '#fragment') {
      adoptarHijos(contenedor, vnodeRaiz.children || []);
    } else {
      adoptarElemento(primerHijo, vnodeRaiz);
    }
  });

  if (mismatches.length > 0) {
    limpiar();
    if (typeof opciones.alDetectarMismatch === 'function') {
      opciones.alDetectarMismatch(mismatches.join(' | '));
    }
    const fallback = conAmbitoDom(() => materializarVNode(vnodeRaiz));
    reemplazarHijos(contenedor, fallback.resultado);
    return { ok: true, adoptados: 0, mismatches, fallbackCliente: true, limpiar: fallback.limpiar };
  }

  return { ok: true, adoptados, mismatches: [], fallbackCliente: false, limpiar };
}

/**
 * Hidrata una isla de forma diferida según su estrategia (`load`, `idle`, `visible`).
 * @param {Element | null} elemento
 * @param {() => void | Promise<void>} cargadorFn
 * @param {'load' | 'idle' | 'visible'} [estrategia='load']
 * @returns {() => void} Función para cancelar antes de que dispare
 */
export function hidratarIslaDiferida(elemento, cargadorFn, estrategia = 'load') {
  if (!elemento || typeof cargadorFn !== 'function') return () => {};
  let ejecutado = false;
  let cancelado = false;

  const ejecutar = () => {
    if (ejecutado || cancelado) return;
    ejecutado = true;
    elemento.setAttribute('data-mita-hydrated', 'true');
    cargadorFn();
  };

  if (estrategia === 'load') {
    ejecutar();
    return () => { cancelado = true; };
  }

  if (estrategia === 'idle') {
    if (typeof requestIdleCallback === 'function') {
      const id = requestIdleCallback(() => ejecutar());
      return () => {
        cancelado = true;
        if (typeof cancelIdleCallback === 'function') cancelIdleCallback(id);
      };
    }
    const timer = setTimeout(ejecutar, 1);
    return () => {
      cancelado = true;
      clearTimeout(timer);
    };
  }

  if (estrategia === 'visible') {
    if (typeof IntersectionObserver === 'function') {
      const obs = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          obs.disconnect();
          ejecutar();
        }
      });
      obs.observe(elemento);
      return () => {
        cancelado = true;
        obs.disconnect();
      };
    }
    ejecutar();
    return () => { cancelado = true; };
  }

  ejecutar();
  return () => { cancelado = true; };
}

/**
 * Escanea un contenedor buscando islas declarativas `[data-mita-isla][data-mita-modulo]`
 * y ejecuta su carga diferida (`load`, `idle`, `visible`) mediante `import()` perezoso.
 * @param {Record<string, () => Promise<any>>} registroModulos Mapa `{ nombreModulo: () => import('./isla.js') }`
 * @param {{ raiz?: Document | Element, alHidratar?: (info: { nombre: string, modulo: string, estrategia: string, elemento: Element }) => void, alFallar?: (err: Error, info: { nombre: string, modulo: string, elemento: Element }) => void }} [opciones]
 * @returns {{ total: number, islas: Array<{ nombre: string, modulo: string, estrategia: string }>, limpiar: () => void }}
 */
export function iniciarIslasAutomaticas(registroModulos = {}, opciones = {}) {
  const raiz = opciones.raiz || (typeof document !== 'undefined' ? document : null);
  if (!raiz || typeof raiz.querySelectorAll !== 'function') {
    return { total: 0, islas: [], limpiar: () => {} };
  }

  const nodos = Array.from(raiz.querySelectorAll('[data-mita-isla][data-mita-modulo]'));
  const canceladores = [];
  const islas = [];

  for (const elemento of nodos) {
    if (elemento.getAttribute('data-mita-hydrated') === 'true') continue;
    const nombre = elemento.getAttribute('data-mita-isla') || 'isla';
    const modulo = elemento.getAttribute('data-mita-modulo') || '';
    const estrategiaRaw = elemento.getAttribute('data-mita-hydrate') || elemento.getAttribute('mita-client') || 'load';
    /** @type {'load' | 'idle' | 'visible'} */
    const estrategia = estrategiaRaw === 'idle' || estrategiaRaw === 'visible' ? estrategiaRaw : 'load';
    const cargador = registroModulos[modulo];
    if (typeof cargador !== 'function') continue;

    islas.push({ nombre, modulo, estrategia });

    const cancelar = hidratarIslaDiferida(elemento, async () => {
      try {
        const mod = await cargador();
        const inicializar = typeof mod === 'function'
          ? mod
          : typeof mod?.default === 'function'
            ? mod.default
            : typeof mod?.hidratar === 'function'
              ? mod.hidratar
              : null;
        if (inicializar) await inicializar(elemento);
        if (typeof opciones.alHidratar === 'function') {
          opciones.alHidratar({ nombre, modulo, estrategia, elemento });
        }
      } catch (err) {
        const errorObj = err instanceof Error ? err : new Error(String(err));
        if (typeof opciones.alFallar === 'function') {
          opciones.alFallar(errorObj, { nombre, modulo, estrategia, elemento });
        }
      }
    }, estrategia);

    canceladores.push(cancelar);
  }

  return {
    total: islas.length,
    islas,
    limpiar: () => {
      while (canceladores.length > 0) {
        const fn = canceladores.pop();
        if (typeof fn === 'function') fn();
      }
    }
  };
}
