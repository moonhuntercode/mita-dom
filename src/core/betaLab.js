// @ts-check
/**
 * 🧪 mita-dom/beta — Laboratorio Beta Oficial (v2.12.0+)
 * Herramientas experimentales listas para testear, investigar y comprobar su valor real
 * antes de congelarlas en `v3.0.0`:
 *  1) `inspeccionarGrafoDag()` — Telemetría del grafo Push-Pull DAG para DevTools.
 *  2) `ejecutarMiniBenchmarkDom()` — Micro-benchmark reproducible estilo krausest (h + TextNode).
 *  3) `auditarBrechasProyectoMita()` — Motor del Bot Auditor de cobertura de tests, ejemplos y roadmap.
 */
import { h, fragmento, reemplazarHijos, actualizarTexto } from './domGranular.js';
import { signal } from './signalsDag.js';

/**
 * 🧪 [BETA] Inspecciona un mapa de nodos DAG (`signal` / `computed`) y devuelve su snapshot diagnóstico
 * para depuración en consola o futuro visor visual dentro de `<mita-devtools>`.
 * @param {Record<string, any>} mapaNodos Diccionario `{ nombreNodo: signalOComputado }`
 * @returns {{ total: number, senales: number, computados: number, nodos: Array<{ nombre: string, tipo: 'signal' | 'computed' | 'desconocido', valor: any, esReactivo: boolean }> }}
 */
export function inspeccionarGrafoDag(mapaNodos = {}) {
  const entradas = Object.entries(mapaNodos || {});
  let senales = 0;
  let computados = 0;
  const nodos = [];

  for (const [nombre, nodo] of entradas) {
    const esComputado = Boolean(nodo && typeof nodo.get === 'function' && typeof nodo.set !== 'function');
    const esSenal = Boolean(nodo && typeof nodo.get === 'function' && typeof nodo.set === 'function');
    const tipo = esSenal ? 'signal' : esComputado ? 'computed' : 'desconocido';

    if (tipo === 'signal') senales++;
    if (tipo === 'computed') computados++;

    let valor = undefined;
    if (nodo && typeof nodo.get === 'function') {
      try {
        valor = nodo.get();
      } catch (err) {
        valor = `[ERROR: ${err instanceof Error ? err.message : String(err)}]`;
      }
    }

    nodos.push({
      nombre,
      tipo,
      valor,
      esReactivo: tipo !== 'desconocido'
    });
  }

  return { total: nodos.length, senales, computados, nodos };
}

/**
 * 🧪 [BETA] Ejecuta un micro-benchmark reproducible estilo `krausest/js-framework-benchmark`
 * midiendo creación de `filas` con `h()` + `fragmento()`, mutación granular de `TextNode`,
 * intercambio de nodos (swap) y limpieza final sin usar `innerHTML`.
 * @param {{ contenedor: Element, filas?: number, mutaciones?: number, presupuestoMs?: number }} opciones
 * @returns {{ filas: number, mutaciones: number, crearMs: number, actualizarMs: number, swapMs: number, limpiarMs: number, totalMs: number, cumplePresupuesto: boolean, presupuestoMs: number }}
 */
export function ejecutarMiniBenchmarkDom(opciones) {
  const contenedor = opciones?.contenedor;
  if (!contenedor || typeof contenedor.replaceChildren !== 'function') {
    throw new Error('ejecutarMiniBenchmarkDom requiere un contenedor DOM válido con replaceChildren().');
  }
  const filas = Math.max(10, Number(opciones.filas) || 200);
  const mutaciones = Math.max(1, Number(opciones.mutaciones) || Math.min(50, filas));
  const presupuestoMs = Number(opciones.presupuestoMs) || 500;
  const ahora = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());

  // 1. Creación masiva con DocumentFragment + h() (0 innerHTML)
  const t0 = ahora();
  const textos = [];
  const lista = h('ul', { class: 'mita-bench-lista' });
  const frag = fragmento();
  for (let i = 0; i < filas; i++) {
    const estadoFila = signal(`Fila #${i + 1}`);
    const span = h('span', { class: 'mita-bench-texto' }, estadoFila);
    textos.push(span);
    frag.appendChild(h('li', { 'data-id': String(i + 1) }, span));
  }
  lista.appendChild(frag);
  reemplazarHijos(contenedor, lista);
  const t1 = ahora();

  // 2. Actualización granular de TextNodes sin re-parsear HTML
  for (let i = 0; i < mutaciones; i++) {
    actualizarTexto(textos[i], `Fila #${i + 1} (actualizada)`);
  }
  const t2 = ahora();

  // 3. Swap de nodos reales (primero ↔ último)
  if (lista.children.length >= 2) {
    const primero = lista.firstElementChild;
    const ultimo = lista.lastElementChild;
    if (primero && ultimo && primero !== ultimo) {
      lista.insertBefore(ultimo, primero);
      lista.appendChild(primero);
    }
  }
  const t3 = ahora();

  // 4. Limpieza total
  reemplazarHijos(contenedor);
  const t4 = ahora();

  const crearMs = Number((t1 - t0).toFixed(2));
  const actualizarMs = Number((t2 - t1).toFixed(2));
  const swapMs = Number((t3 - t2).toFixed(2));
  const limpiarMs = Number((t4 - t3).toFixed(2));
  const totalMs = Number((t4 - t0).toFixed(2));

  return {
    filas,
    mutaciones,
    crearMs,
    actualizarMs,
    swapMs,
    limpiarMs,
    totalMs,
    presupuestoMs,
    cumplePresupuesto: totalMs <= presupuestoMs
  };
}

/**
 * 🧪 [BETA] Motor puro del Bot Auditor de Brechas de MitaDOM.
 * Analiza qué exports públicos faltan testear, qué exports carecen de ejemplo educativo
 * y cuál es el porcentaje real de cumplimiento del Roadmap (`✅`, `🧪`, `❌`).
 * @param {{ exportsPublicos: string[], textoTests: string, textoDocsAprende: string, textoRoadmap: string }} entrada
 * @returns {{
 *   resumen: {
 *     totalExports: number,
 *     testeados: number,
 *     sinTest: number,
 *     coberturaTestsPct: number,
 *     ejemplificados: number,
 *     sinEjemplo: number,
 *     coberturaEjemplosPct: number,
 *     roadmapCumplidos: number,
 *     roadmapEnBeta: number,
 *     roadmapPendientes: number,
 *     roadmapAvancePct: number
 *   },
 *   faltanTestear: string[],
 *   faltanEjemplos: string[],
 *   roadmap: { cumplidos: string[], enBeta: string[], pendientes: string[] },
 *   recomendaciones: string[]
 * }}
 */
export function auditarBrechasProyectoMita(entrada) {
  const exportsUnicos = Array.from(new Set(entrada?.exportsPublicos || [])).sort();
  const textoTests = String(entrada?.textoTests || '');
  const textoDocsAprende = String(entrada?.textoDocsAprende || '');
  const textoRoadmap = String(entrada?.textoRoadmap || '');

  const faltanTestear = [];
  const faltanEjemplos = [];

  for (const simbolo of exportsUnicos) {
    const rx = new RegExp(`\\b${simbolo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    if (!rx.test(textoTests)) faltanTestear.push(simbolo);
    if (!rx.test(textoDocsAprende)) faltanEjemplos.push(simbolo);
  }

  const cumplidos = [];
  const enBeta = [];
  const pendientes = [];

  for (const lineaRaw of textoRoadmap.split(/\r?\n/)) {
    const linea = lineaRaw.trim();
    if (/^-\s*\[x\]/i.test(linea) || /✅\s*Hecho|✅\s*Cumplido/i.test(linea)) {
      cumplidos.push(linea.replace(/^-\s*\[x\]\s*/i, ''));
    } else if (/🧪\s*Beta|\[BETA\]/i.test(linea)) {
      enBeta.push(linea.replace(/^-\s*\[\s*\]\s*/, ''));
    } else if (/^-\s*\[\s\]/.test(linea) || /🔜\s*Pendiente|❌\s*Pendiente/i.test(linea)) {
      pendientes.push(linea.replace(/^-\s*\[\s*\]\s*/, ''));
    }
  }

  const totalExports = exportsUnicos.length;
  const testeados = totalExports - faltanTestear.length;
  const ejemplificados = totalExports - faltanEjemplos.length;
  const coberturaTestsPct = totalExports > 0 ? Number(((testeados / totalExports) * 100).toFixed(1)) : 100;
  const coberturaEjemplosPct = totalExports > 0 ? Number(((ejemplificados / totalExports) * 100).toFixed(1)) : 100;

  const totalRoadmap = cumplidos.length + enBeta.length + pendientes.length;
  const roadmapAvancePct = totalRoadmap > 0
    ? Number((((cumplidos.length + enBeta.length * 0.5) / totalRoadmap) * 100).toFixed(1))
    : 100;

  const recomendaciones = [];
  if (faltanTestear.length > 0) {
    recomendaciones.push(`Priorizar pruebas unitarias para ${faltanTestear.length} símbolo(s): ${faltanTestear.slice(0, 6).join(', ')}.`);
  }
  if (faltanEjemplos.length > 0) {
    recomendaciones.push(`Añadir casos de uso copiables en docs/aprende/ para ${faltanEjemplos.length} keyword(s): ${faltanEjemplos.slice(0, 6).join(', ')}.`);
  }
  if (pendientes.length > 0) {
    recomendaciones.push(`Quedan ${pendientes.length} ítem(s) abiertos en la planificación; evaluar prototipo en mita-dom/beta antes de congelar en v3.0.`);
  }
  if (recomendaciones.length === 0) {
    recomendaciones.push('Cobertura total de tests, ejemplos y roadmap al día. Listo para release estable.');
  }

  return {
    resumen: {
      totalExports,
      testeados,
      sinTest: faltanTestear.length,
      coberturaTestsPct,
      ejemplificados,
      sinEjemplo: faltanEjemplos.length,
      coberturaEjemplosPct,
      roadmapCumplidos: cumplidos.length,
      roadmapEnBeta: enBeta.length,
      roadmapPendientes: pendientes.length,
      roadmapAvancePct
    },
    faltanTestear,
    faltanEjemplos,
    roadmap: { cumplidos, enBeta, pendientes },
    recomendaciones
  };
}
