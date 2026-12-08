# 🚀 Guía Completa `v2.11.0` — DOM Granular Cero `innerHTML`, Signals Push-Pull DAG, Hidratación Determinista, Routing Avanzado, Data Fetching SWR y SSR Isomórfico

**Versión:** `mita-dom v2.11.0` · **Fecha (Bolivia):** `2026-12-07`  
**Subpaths tree-shakeables:** `mita-dom/dom`, `mita-dom/dag`, `mita-dom/hydrate`, `mita-dom/http`, `mita-dom/router`

---

## 1. Motor Granular Cero `innerHTML` (`mita-dom/dom`)

`innerHTML` obliga al navegador a **reparsear** strings completos, destruye foco/accesibilidad y abre vectores de **XSS**. `mita-dom v2.11.0` incorpora primitivas nativas granulares e isomórficas:

| Escenario | Antes (Legacy) | Ahora (`mita-dom/dom`) | Beneficio |
| :--- | :--- | :--- | :--- |
| Texto plano | `el.innerHTML = nombre` | `actualizarTexto(el, nombre)` | `textContent` puro, 0 XSS, 0 reflow si no cambió |
| Crear nodos | `el.innerHTML = '<article>...'` | `h('article', { className: 'card' }, ...)` | Nodos nativos + `TextNode` + `Signal` directo en hijos/props |
| Montar raíz en componente | `this.innerHTML = '<section ...>'` | `montarRaiz(this, 'section', { ... })` | 0 `this.innerHTML` + devuelve nodo sin `querySelector` |
| Listas por lote | Concatenar strings | `fragmento(...items)` + `reemplazarHijos(ul, frag)` | `DocumentFragment` + `replaceChildren` = **1 solo reflow** |
| HTML externo / CMS | `el.innerHTML = cmsHtml` | `establecerHtmlSeguro(el, cmsHtml)` | `setHTML()` Sanitizer API o `DOMParser` con allowlist anti-XSS |

### Caso de Uso 1: Tarjeta Interactiva Anti-XSS con Reactividad Directa en `h()`

```js
import { h, conAmbitoDom, reemplazarHijos } from 'mita-dom/dom';
import { signal, computed } from 'mita-dom/dag';

const visitas = signal(1996, { nombre: 'visitas' });
const etiqueta = computed(() => `${visitas.get()} visitas reales (sin techo)`);

const { resultado: tarjeta, limpiar } = conAmbitoDom(() =>
  h(
    'article',
    { className: 'kpi-card', dataset: { origen: 'bolivia' } },
    h('strong', {}, etiqueta), // TextNode reactivo: solo muta su texto, nunca recrea <article>
    h('button', { type: 'button', onClick: () => visitas.update((n) => n + 1) }, '+1 visita')
  )
);

reemplazarHijos(document.querySelector('#zona-kpi'), tarjeta);
// Al desmontar el componente: limpiar() libera el listener y la suscripción sin fugas
```

### Caso de Uso 2: Saneamiento de HTML de CMS / Terceros sin Riesgo XSS

```js
import { establecerHtmlSeguro } from 'mita-dom/dom';

// Neutraliza automáticamente <script>, <iframe>, onerror y href="javascript:..."
establecerHtmlSeguro(
  document.querySelector('#articulo'),
  '<p>Bienvenido a <strong>Potosí</strong></p><script>alert("xss")</script><img src=x onerror="alert(1)">'
);
```

---

## 2. Motor Reactivo Push-Pull DAG Glitch-Free (`mita-dom/dag`)

A diferencia de suscripciones ingenuas que recalculan múltiples veces en grafos diamante (`A → B, C → D`), `mita-dom/dag` implementa:

1. **Push barato (`DIRTY` / `CHECK`) + Pull perezoso:** cambiar un signal solo marca suciedad; `computed()` solo recalcula al ser leído.
2. **Orden Topológico Glitch-Free:** en un diamante `A → B, C → D`, `D` se ejecuta **1 sola vez** viendo siempre valores consistentes.
3. **Detección de Ciclos (DFS 3 Colores):** lanza `MITA_DAG_CYCLE_ERROR` ante dependencias circulares en lugar de colgar la pestaña.
4. **Poda Dinámica de Ramas (`if`):** si un `computed` deja de leer un signal por una condición, se desuscribe automáticamente.
5. **Corte Temprano (`Object.is`) + `batch()` transaccional + `programarMicrotarea()`.**

### Caso de Uso 3: Grafo Diamante Glitch-Free + `batch()` Transaccional

```js
import { signal, computed, effect, batch } from 'mita-dom/dag';

const precioBs = signal(100);
const iva = computed(() => precioBs.get() * 0.13);
const total = computed(() => precioBs.get() + iva.get());

let ejecuciones = 0;
const detener = effect(() => {
  ejecuciones += 1;
  console.log(`Total consistente: Bs ${total.get()}`);
});

// Aunque `precioBs` afecta a `iva` y a `total` por dos caminos, el efecto corre 1 sola vez por cambio
batch(() => {
  precioBs.set(150);
  precioBs.set(200);
});
// Resultado: `Total consistente: Bs 226` (sin estados intermedios ni cálculos desperdiciados)
detener();
```

---

## 3. SSR Isomórfico y Hidratación Determinista (`mita-dom/dom` + `mita-dom/hydrate`)

El **mismo componente escrito con `h()`** se ejecuta en **Node.js (SSR)** generando HTML5 escapado y en el **navegador**, adoptando los nodos SSR ya existentes mediante el **Cursor de Adopción Determinista** (sin destruir DOM ni perder foco), con recuperación aislada ante *mismatch* e hidratación selectiva por islas (`client:load`, `client:idle`, `client:visible`).

### Caso de Uso 4: Mismo Componente en Servidor (Node SSR) y Cliente (Cursor de Adopción)

```js
// Vista compartida (src/shared/contadorVista.js)
import { h } from 'mita-dom/dom';

export function VistaContador({ conteo, alSumar }) {
  return h(
    'article',
    { className: 'contador-card' },
    h('p', {}, 'Visitas hoy: ', conteo),
    h('button', { type: 'button', onClick: alSumar }, 'Sumar +1')
  );
}

// 1) En Node.js (Express SSR):
import { crearArbolVNode, renderizarVNodeAString } from 'mita-dom/dom';
import { marcarIslaSSR } from 'mita-dom/hydrate';
import { signal } from 'mita-dom/dag';

const conteoSSR = signal(42);
const html = renderizarVNodeAString(
  marcarIslaSSR('contador', 'visible', { inicial: 42 }, crearArbolVNode(() => VistaContador({ conteo: conteoSSR })))
);

// 2) En el navegador (sin destruir los nodos SSR existentes):
import { hidratarConCursor, hidratarIslaDiferida } from 'mita-dom/hydrate';

const islaEl = document.querySelector('[data-mita-island="contador"]');
hidratarIslaDiferida(islaEl, () => {
  const conteo = signal(42);
  const res = hidratarConCursor(islaEl, () =>
    VistaContador({ conteo, alSumar: () => conteo.update((n) => n + 1) })
  );
  // res = { ok: true, adoptados: 4, mismatches: [], fallbackCliente: false, limpiar }
}, 'visible');
```

---

## 4. Routing Híbrido Avanzado (`mita-dom/router` — `crearNavegadorMita`)

`crearNavegadorMita()` ahora incorpora capacidades de router profesional manteniendo Light DOM puro:
- **Middlewares encadenados (`middlewares: [authMw, loggerMw]`):** cada middleware recibe `{ destino, actual }` y puede permitir (`true`), bloquear (`false`) o redirigir (`{ redirigirA: '/cuenta' }`).
- **Prefetch inteligente con caché TTL (`precargarRuta('/empresas')`):** precarga el JSON SSR al hacer hover o entrar al viewport para transiciones instantáneas (`desdePrefetch: true`).
- **Scroll Restoration + `#hash` + `customElements.upgrade()` automático.**

### Caso de Uso 5: Router Híbrido con Middlewares de Autenticación y Prefetch al Hover

```js
import { crearNavegadorMita } from 'mita-dom';

const navegador = crearNavegadorMita({
  endpointPagina: '/api/v1/page',
  prefetchTtlMs: 30000,
  middlewares: [
    ({ destino }) => {
      if (destino.startsWith('/admin') && !usuarioActual.esAdmin) {
        return { redirigirA: '/cuenta' };
      }
      return true;
    }
  ],
  alNavegar: ({ url, desdePrefetch }) => {
    console.log(`Navegó a ${url} (${desdePrefetch ? '⚡ instantáneo vía prefetch' : '🌐 red'})`);
  }
});

// Prefetch en hover sobre enlaces de navegación
document.addEventListener('pointerenter', (ev) => {
  const link = ev.target.closest?.('a[href^="/"]');
  if (link) navegador.precargarRuta(link.getAttribute('href'));
}, true);
```

---

## 5. Data Fetching Resiliente con Reintentos Backoff y SWR Optimista (`mita-dom/http`)

- **Reintentos con Backoff Exponencial:** `cliente.get('/api/v1/anuncios', { reintentos: 2, backoffBaseMs: 150 })` reintenta automáticamente ante caídas transitorias de red o HTTP `502`/`503`/`504`.
- **`crearConsultaSWR()` (Stale-While-Revalidate + Mutación Optimista):** entrega datos cacheados al instante, revalida en segundo plano y revierte automáticamente (`rollback`) si una mutación optimista falla en el servidor.

### Caso de Uso 6: Likes / Favoritos Instantáneos con SWR y Rollback Automático

```js
import { crearClienteHttpMita, crearConsultaSWR } from 'mita-dom/http';

const api = crearClienteHttpMita({ origenBase: '/api/v1' });
const anunciosSWR = crearConsultaSWR({
  cliente: api,
  ruta: '/announcements',
  nombre: 'swr:anuncios',
  staleMs: 15000,
  reintentos: 2
});

await anunciosSWR.revalidar();

// Mutación optimista: actualiza la UI al instante y revierte si falla el POST
const resultado = await anunciosSWR.mutarOptimista(
  (prev) => (prev || []).map((a) => (a.id === 10 ? { ...a, likes: a.likes + 1 } : a)),
  () => api.post('/announcements/10/react', { tipo: 'me_gusta' })
);
if (!resultado.ok) console.warn('Rollback aplicado automáticamente:', resultado.error);
```

---

## 6. Glosario Técnico Completo

| Término | Definición |
| :--- | :--- |
| **`innerHTML`** | Propiedad que reparsea HTML y reconstruye todo el subárbol DOM; costosa en CPU/reflows y riesgosa ante XSS si contiene datos no saneados. |
| **`textContent` / `actualizarTexto`** | Actualiza únicamente texto plano sin interpretar HTML; 100% seguro contra XSS de etiquetas. |
| **Hyperscript (`h()`)** | Fábrica declarativa de nodos DOM reales (`h(tag, props, ...children)`) o VNodes isomórficos en Node.js SSR. |
| **`DocumentFragment` / `fragmento()`** | Contenedor ligero fuera del árbol DOM activo que permite insertar decenas de nodos con **1 solo reflow**. |
| **`replaceChildren()` / `reemplazarHijos()`** | Reemplazo atómico de los hijos de un contenedor sin parseo de strings HTML. |
| **Sanitizer API (`setHTML`) / `establecerHtmlSeguro`** | Mecanismo seguro para insertar HTML externo eliminando `<script>`, `<iframe>`, atributos `on*` y esquemas `javascript:`. |
| **Reactividad de Grano Fino** | Propaga cambios de estado directamente al `TextNode` o atributo afectado sin Virtual DOM ni re-render completo del componente. |
| **Modelo Push-Pull (DAG)** | Marca dependencias sucias en $O(E)$ (Push) y recalcula valores derivados perezosamente solo al leerlos (Pull) sobre un Grafo Acíclico Dirigido. |
| **Glitch-Free (Orden Topológico)** | Garantía de que nodos derivados en grafos diamante nunca observan estados intermedios inconsistentes ni se recalculan dos veces. |
| **DFS 3 Colores** | Algoritmo de búsqueda en profundidad (`blanco/gris/negro`) para detectar ciclos de dependencias en tiempo lineal. |
| **Poda Dinámica de Dependencias** | Desuscripción automática de signals que pertenecían a ramas `if` no ejecutadas en la última evaluación. |
| **Batching Transaccional (`batch`)** | Agrupa múltiples escrituras de signals para disparar una única actualización de efectos y DOM al final. |
| **Cursor de Adopción Determinista** | Técnica de hidratación que adopta nodos SSR existentes en orden predecible sin destruirlos, aplicando fallback aislado si hay *mismatch*. |
| **Arquitectura de Islas (`client:*`)** | Estrategia de hidratación selectiva por prioridad: `load` (inmediato), `idle` (`requestIdleCallback`) y `visible` (`IntersectionObserver`). |
| **Prefetch con TTL** | Precarga en segundo plano del payload SSR de una ruta antes del clic para lograr navegación percibida instantánea. |
| **SWR (Stale-While-Revalidate)** | Patrón de Data Fetching que muestra datos cacheados inmediatamente mientras obtiene datos frescos en segundo plano. |
| **Mutación Optimista con Rollback** | Actualiza la UI antes de esperar al servidor y restaura el snapshot previo automáticamente si la red o el backend fallan. |
| **Backoff Exponencial** | Estrategia de reintentos espaciados exponencialmente ($150\text{ms}, 300\text{ms}, 600\text{ms}...$) ante fallos transitorios (`502`/`503`/`504`). |
