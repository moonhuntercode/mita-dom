// @ts-check
/**
 * 🧱 Motor Granular Light DOM & VNode Isomórfico (`mita-dom/dom` — v2.11.0).
 *
 * - Cero `innerHTML` directo: construye nodos nativos (`createElement`, `TextNode`, `DocumentFragment`, `replaceChildren`).
 * - 100% Isomórfico: en navegador devuelve `HTMLElement` / `DocumentFragment`; en Node.js (SSR sin DOM)
 *   devuelve VNodes ligeros serializables a HTML5 seguro con `renderizarVNodeAString()`.
 * - Reactividad de grano fino: pasar un `Signal` como hijo o prop enlaza solo el `TextNode` o atributo exacto.
 */

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
]);

const ALLOWED_SAFE_TAGS = new Set([
  'a', 'article', 'aside', 'b', 'blockquote', 'br', 'code', 'dd', 'details', 'dl', 'dt',
  'em', 'figcaption', 'figure', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'footer',
  'hr', 'i', 'li', 'main', 'mark', 'menu', 'nav', 'ol', 'p', 'pre', 'section', 'small',
  'span', 'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul'
]);

const ALLOWED_SAFE_ATTRS = new Set([
  'aria-label', 'aria-live', 'class', 'colspan', 'href', 'id', 'open', 'rel', 'role', 'rowspan', 'target', 'title'
]);

/** @type {{ registrar: (fn: () => void) => void, limpiar: () => void } | null} */
let ambitoActivo = null;
let modoVNodeForzado = false;

/**
 * Detecta si un valor cumple el contrato de Signal reactivo (`get` + `suscribir`).
 * @param {any} val
 * @returns {boolean}
 */
export function esSignalReactivo(val) {
  return Boolean(val && typeof val === 'object' && typeof val.suscribir === 'function' && typeof val.get === 'function');
}

/**
 * Escapa texto para serialización HTML segura en SSR.
 * @param {any} texto
 * @returns {string}
 */
export function escaparHtmlSeguro(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Crea un ámbito RAII para recolectar y limpiar todas las suscripciones creadas por `h()`.
 */
export function crearAmbitoDom() {
  /** @type {Array<() => void>} */
  const limpiezas = [];
  return {
    registrar(fn) {
      if (typeof fn === 'function') limpiezas.push(fn);
    },
    limpiar() {
      while (limpiezas.length > 0) {
        const fn = limpiezas.pop();
        try { fn?.(); } catch { /* aislamiento de limpieza */ }
      }
    }
  };
}

/**
 * Ejecuta una función recolectando automáticamente sus suscripciones reactivas de `h()`.
 * @template T
 * @param {() => T} fn
 * @returns {{ resultado: T, limpiar: () => void }}
 */
export function conAmbitoDom(fn) {
  const anterior = ambitoActivo;
  const actual = crearAmbitoDom();
  ambitoActivo = actual;
  try {
    const resultado = fn();
    return { resultado, limpiar: actual.limpiar };
  } finally {
    ambitoActivo = anterior;
  }
}

/**
 * Ejecuta una fábrica `h()` forzando salida VNode isomórfica (usado por SSR y Cursor de Adopción).
 * @template T
 * @param {() => T} fn
 * @returns {T}
 */
export function crearArbolVNode(fn) {
  const prev = modoVNodeForzado;
  modoVNodeForzado = true;
  try {
    return fn();
  } finally {
    modoVNodeForzado = prev;
  }
}

/**
 * Registra una función de limpieza dentro del ámbito activo de `conAmbitoDom()`.
 * @param {(() => void) | null | undefined} unsub
 */
export function registrarLimpiezaDom(unsub) {
  if (ambitoActivo && typeof unsub === 'function') ambitoActivo.registrar(unsub);
}

function registrarLimpiezaActiva(unsub) {
  registrarLimpiezaDom(unsub);
}

function aplanarHijos(items, out = []) {
  for (const item of items) {
    if (item === null || item === undefined || item === false) continue;
    if (Array.isArray(item)) aplanarHijos(item, out);
    else out.push(item);
  }
  return out;
}

function esNodoDom(val) {
  return Boolean(val && typeof val === 'object' && typeof val.nodeType === 'number');
}

function agregarHijosDom(parent, children) {
  for (const child of aplanarHijos(children)) {
    if (esSignalReactivo(child)) {
      const textNode = document.createTextNode(String(child.get() ?? ''));
      parent.append(textNode);
      registrarLimpiezaActiva(child.suscribir((val) => {
        const next = String(val ?? '');
        if (textNode.nodeValue !== next) textNode.nodeValue = next;
      }));
    } else if (esNodoDom(child)) {
      parent.append(child);
    } else if (child && typeof child === 'object' && child.$$mitaVNode) {
      parent.append(materializarVNode(child));
    } else {
      parent.append(document.createTextNode(String(child)));
    }
  }
}

/**
 * Crea un nodo DOM nativo (en navegador) o un VNode isomórfico (en Node SSR / modo adopción).
 * Inmune a XSS: todo texto hijo se inserta como `TextNode` (o escapado en SSR).
 * @param {string} tag
 * @param {Record<string, any>} [props={}]
 * @param {...any} children
 * @returns {any}
 */
export function h(tag, props = {}, ...children) {
  const usarVNode = modoVNodeForzado || typeof document === 'undefined';
  if (usarVNode) {
    return {
      $$mitaVNode: true,
      tag: String(tag).toLowerCase(),
      props: props && typeof props === 'object' ? { ...props } : {},
      children: aplanarHijos(children)
    };
  }

  const el = document.createElement(tag);
  if (props && typeof props === 'object') {
    for (const [key, value] of Object.entries(props)) {
      if (value === null || value === undefined || value === false) continue;
      if (esSignalReactivo(value)) {
        const aplicar = (v) => {
          if (key === 'className') el.className = String(v ?? '');
          else if (key === 'hidden') el.hidden = Boolean(v);
          else if (key === 'disabled' && 'disabled' in el) /** @type {any} */ (el).disabled = Boolean(v);
          else if (key === 'value' && 'value' in el) /** @type {any} */ (el).value = String(v ?? '');
          else if (v === null || v === undefined || v === false) el.removeAttribute(key);
          else el.setAttribute(key, v === true ? '' : String(v));
        };
        registrarLimpiezaActiva(value.suscribir(aplicar));
      } else if (key.startsWith('on') && typeof value === 'function') {
        const eventName = key.slice(2).toLowerCase();
        el.addEventListener(eventName, value);
        registrarLimpiezaActiva(() => el.removeEventListener(eventName, value));
      } else if (key === 'className') {
        el.className = String(value);
      } else if (key === 'dataset' && typeof value === 'object') {
        for (const [dKey, dVal] of Object.entries(value)) {
          if (dVal !== undefined && dVal !== null) el.dataset[dKey] = String(dVal);
        }
      } else if (key === 'style' && typeof value === 'object') {
        Object.assign(el.style, value);
      } else if (key === 'value' && 'value' in el) {
        /** @type {any} */ (el).value = String(value);
      } else if (key === 'checked' && 'checked' in el) {
        /** @type {any} */ (el).checked = Boolean(value);
      } else if (key === 'hidden') {
        el.hidden = Boolean(value);
      } else if (value === true) {
        el.setAttribute(key, '');
      } else {
        el.setAttribute(key, String(value));
      }
    }
  }
  agregarHijosDom(el, children);
  return el;
}

/**
 * Materializa un VNode isomórfico a nodos DOM reales en el navegador.
 * @param {any} vnode
 * @returns {Node}
 */
export function materializarVNode(vnode) {
  if (!vnode || !vnode.$$mitaVNode) {
    return document.createTextNode(String(esSignalReactivo(vnode) ? vnode.get() : (vnode ?? '')));
  }
  if (vnode.tag === '#fragment') {
    const frag = document.createDocumentFragment();
    agregarHijosDom(frag, vnode.children || []);
    return frag;
  }
  const prev = modoVNodeForzado;
  modoVNodeForzado = false;
  try {
    return h(vnode.tag, vnode.props || {}, ...(vnode.children || []));
  } finally {
    modoVNodeForzado = prev;
  }
}

/**
 * Construye un `DocumentFragment` (navegador) o fragmento VNode (SSR) para montaje por lote (1 reflow).
 * @param {...any} children
 * @returns {any}
 */
export function fragmento(...children) {
  if (modoVNodeForzado || typeof document === 'undefined') {
    return { $$mitaVNode: true, tag: '#fragment', props: {}, children: aplanarHijos(children) };
  }
  const frag = document.createDocumentFragment();
  agregarHijosDom(frag, children);
  return frag;
}

/**
 * Reemplaza todos los hijos de un nodo de forma atómica (`replaceChildren`, 1 solo reflow, 0 `innerHTML`).
 * @param {Element | null} el
 * @param {...any} children
 */
export function reemplazarHijos(el, ...children) {
  if (!el) return;
  const frag = fragmento(...children);
  el.replaceChildren(frag);
}

/**
 * Actualiza solo el `textContent` si cambió el valor (0 XSS, 0 reflow redundante).
 * @param {Element | null} el
 * @param {any} valor
 */
export function actualizarTexto(el, valor) {
  if (!el) return;
  const next = String(valor ?? '');
  if (el.textContent !== next) el.textContent = next;
}

/**
 * Monta un contenedor raíz semántico dentro de un Web Component sin `this.innerHTML`.
 * @param {HTMLElement} host
 * @param {string} [tag='section']
 * @param {Record<string, any>} [props={}]
 * @returns {HTMLElement}
 */
export function montarRaiz(host, tag = 'section', props = {}) {
  const root = h(tag, props);
  host.replaceChildren(root);
  return root;
}

function sanitizarNodoParseado(node) {
  if (node.nodeType === 3) return document.createTextNode(node.textContent || '');
  if (node.nodeType !== 1) return null;
  const tag = node.tagName.toLowerCase();
  if (!ALLOWED_SAFE_TAGS.has(tag)) return null;
  const cleanEl = document.createElement(tag);
  for (const attr of Array.from(node.attributes || [])) {
    const name = attr.name.toLowerCase();
    const val = String(attr.value || '').trim();
    if (name.startsWith('on') || !ALLOWED_SAFE_ATTRS.has(name)) continue;
    if (name === 'href' && /^(javascript|data|vbscript):/i.test(val.replace(/\s+/g, ''))) continue;
    cleanEl.setAttribute(name, val);
  }
  for (const child of Array.from(node.childNodes || [])) {
    const safeChild = sanitizarNodoParseado(child);
    if (safeChild) cleanEl.append(safeChild);
  }
  return cleanEl;
}

/**
 * Inserta HTML externo de forma segura usando la Sanitizer API nativa (`el.setHTML`)
 * o `DOMParser` + allowlist estricta (nunca `innerHTML` directo).
 * @param {Element | null} el
 * @param {string} htmlString
 */
export function establecerHtmlSeguro(el, htmlString) {
  if (!el) return;
  const raw = String(htmlString ?? '');
  if (typeof (/** @type {any} */ (el).setHTML) === 'function') {
    /** @type {any} */ (el).setHTML(raw);
    return;
  }
  if (typeof DOMParser === 'undefined') {
    actualizarTexto(el, raw);
    return;
  }
  const doc = new DOMParser().parseFromString(raw, 'text/html');
  const frag = document.createDocumentFragment();
  for (const child of Array.from(doc.body?.childNodes || [])) {
    const safeNode = sanitizarNodoParseado(child);
    if (safeNode) frag.append(safeNode);
  }
  el.replaceChildren(frag);
}

/**
 * Serializa un VNode isomórfico (producido por `h()` / `fragmento()` en Node.js) a string HTML5 seguro.
 * @param {any} node
 * @returns {string}
 */
export function renderizarVNodeAString(node) {
  if (node === null || node === undefined || node === false) return '';
  if (Array.isArray(node)) return node.map(renderizarVNodeAString).join('');
  if (esSignalReactivo(node)) return escaparHtmlSeguro(node.get());
  if (typeof node !== 'object' || !node.$$mitaVNode) return escaparHtmlSeguro(node);
  if (node.tag === '#fragment') return (node.children || []).map(renderizarVNodeAString).join('');

  const tag = String(node.tag || 'section').replace(/[^a-z0-9-]/gi, '');
  const attrs = [];
  for (const [key, rawVal] of Object.entries(node.props || {})) {
    const value = esSignalReactivo(rawVal) ? rawVal.get() : rawVal;
    if (value === null || value === undefined || value === false || key.startsWith('on')) continue;
    if (key === 'className') {
      if (value) attrs.push(`class="${escaparHtmlSeguro(value)}"`);
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dk, dv] of Object.entries(value)) {
        if (dv === undefined || dv === null) continue;
        const kebab = dk.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
        attrs.push(`data-${kebab}="${escaparHtmlSeguro(dv)}"`);
      }
    } else if (key === 'style' && typeof value === 'object') {
      const css = Object.entries(value)
        .map(([sk, sv]) => `${sk.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${sv}`)
        .join(';');
      if (css) attrs.push(`style="${escaparHtmlSeguro(css)}"`);
    } else if (value === true) {
      attrs.push(key);
    } else {
      attrs.push(`${key}="${escaparHtmlSeguro(value)}"`);
    }
  }
  const attrStr = attrs.length ? ` ${attrs.join(' ')}` : '';
  if (VOID_TAGS.has(tag)) return `<${tag}${attrStr}>`;
  const inner = (node.children || []).map(renderizarVNodeAString).join('');
  return `<${tag}${attrStr}>${inner}</${tag}>`;
}
