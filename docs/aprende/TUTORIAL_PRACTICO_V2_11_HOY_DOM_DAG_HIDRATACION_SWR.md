# 🎓 Tutorial Práctico `v2.11.0` — Entendiendo Todas las Mejoras de Hoy Paso a Paso (+ Cómo se Reparó Cada Fallo QA)

**Fecha (Bolivia):** `2026-12-07` · **Versión:** `mita-dom v2.11.0`  
**Objetivo:** Que cualquier desarrollador (o tú mismo dentro de 6 meses) entienda **en 10 minutos** por qué nació cada primitiva de `v2.11.0`, cómo usarla con ejemplos reales y qué errores reales de producción y QA se resolvieron hoy.

---

## 1. Mapa Rápido: ¿Qué Cambió Hoy y Por Qué Importa?

| Mejora de Hoy | Problema Real que Resuelve | Primitiva Oficial (`v2.11.0`) |
| :--- | :--- | :--- |
| **1. Cero `innerHTML`** | `⚠️ [MitaDOM DX Linter] Estás abusando de 'this.innerHTML'` + riesgo XSS + pérdida de foco al repintar formularios | `h()`, `fragmento()`, `reemplazarHijos()`, `actualizarTexto()`, `montarRaiz()`, `establecerHtmlSeguro()` (`mita-dom/dom`) |
| **2. Signals Push-Pull DAG** | Recálculos duplicados/glitches en grafos diamante (`A → B, C → D`), ciclos infinitos y ramas `if` innecesarias | `signal()`, `computed()`, `effect()`, `batch()`, `programarMicrotarea()` (`mita-dom/dag`) |
| **3. SSR Isomórfico + Hidratación Determinista** | Mantener 2 templates distintos (servidor vs cliente) y destruir/recrear DOM SSR al hidratar | `crearArbolVNode()`, `renderizarVNodeAString()`, `marcarIslaSSR()`, `hidratarConCursor()`, `hidratarIslaDiferida()` (`mita-dom/hydrate`) |
| **4. Routing Híbrido Avanzado** | Navegación lenta sin precarga, guardias repetitivas y pérdida de posición de scroll | `crearNavegadorMita({ middlewares, prefetchTtlMs })` + `precargarRuta()` (`mita-dom/router`) |
| **5. Data Fetching SWR + Backoff** | Pantallas en blanco al volver a una vista, caídas transitorias `502`/`503`/`504` y botones lentos sin feedback optimista | `cliente.get(url, { reintentos: 2 })` + `crearConsultaSWR()` con `mutarOptimista()` (`mita-dom/http`) |

---

## 2. Tutorial Paso a Paso: Construye un Módulo Completo sin `innerHTML`

### Paso 1 — Estado Reactivo Sin Glitches (`mita-dom/dag`)

```js
import { signal, computed, batch } from 'mita-dom/dag';

const anuncios = signal([
  { id: 1, titulo: 'Alquiler tienda Av. Cívica', likes: 4 },
  { id: 2, titulo: 'Técnico laptops Potosí', likes: 9 }
]);
const filtro = signal('');

// Evaluación perezosa (Pull): solo recalcula cuando cambia `anuncios` o `filtro` y alguien lo lee
const anunciosFiltrados = computed(() => {
  const q = filtro.get().trim().toLowerCase();
  return anuncios.get().filter((a) => !q || a.titulo.toLowerCase().includes(q));
});

const resumen = computed(() => `Mostrando ${anunciosFiltrados.get().length} anuncio(s)`);

// Batch atómico: 2 cambios = 1 sola actualización de DOM
batch(() => {
  filtro.set('potosí');
});
```

### Paso 2 — Renderizado Granular Anti-XSS (`mita-dom/dom`)

```js
import { h, conAmbitoDom, reemplazarHijos, fragmento } from 'mita-dom/dom';

function VistaCatalogo({ onLike }) {
  const { resultado: nodo, limpiar } = conAmbitoDom(() =>
    h(
      'section',
      { className: 'catalog-island' },
      h('p', {}, resumen), // TextNode reactivo: nunca reparsea HTML ni hace innerHTML
      h(
        'ul',
        { className: 'listings-grid' },
        fragmento(
          anunciosFiltrados.get().map((item) =>
            h(
              'li',
              { dataset: { adId: item.id } },
              h('strong', {}, item.titulo),
              h('button', { type: 'button', onClick: () => onLike(item.id) }, `👍 ${item.likes}`)
            )
          )
        )
      )
    )
  );
  return { nodo, limpiar };
}
```

### Paso 3 — Mismo Componente en SSR + Hidratación con Cursor (`mita-dom/hydrate`)

```js
// Servidor Node.js (Express):
import { crearArbolVNode, renderizarVNodeAString } from 'mita-dom/dom';
import { marcarIslaSSR } from 'mita-dom/hydrate';

const htmlSSR = renderizarVNodeAString(
  marcarIslaSSR('catalogo', 'visible', {}, crearArbolVNode(() => h('article', {}, h('p', {}, resumen))))
);

// Cliente Navegador (adopta nodos SSR sin destruirlos; si hay mismatch, aplica fallback seguro):
import { hidratarConCursor, hidratarIslaDiferida } from 'mita-dom/hydrate';

const islaEl = document.querySelector('[data-mita-island="catalogo"]');
hidratarIslaDiferida(islaEl, () => {
  hidratarConCursor(islaEl, () => h('article', {}, h('p', {}, resumen)));
}, 'visible');
```

---

## 3. Cómo se Repararon los 3 Hallazgos del Gate QA de `v2.11.0` (Aprendizaje Real)

Al ejecutar `npm run qa` por primera vez en `v2.11.0`, el gate automático atrapó **3 problemas reales** antes de commitear:

| # | Fallo Detectado por QA | Causa Raíz Exacta | Cómo se Reparó (Sin Ignorar Tests ni Linters) |
| :-: | :--- | :--- | :--- |
| **1** | `test/docs-cobertura-api.test.js`: faltaban 25 símbolos nuevos en `AUTO_API_REFERENCIA.md` | `scripts/auto-docs.js` tenía un listado explícito de archivos y aún no incluía `domGranular.js`, `signalsDag.js`, `hydrationCursor.js` ni `httpSwr.js` | Se registraron los 4 nuevos módulos en las categorías oficiales de `scripts/auto-docs.js` y se regeneró `AUTO_API_REFERENCIA.md` (`100%` cobertura). |
| **2** | `test/router-maduro-y-streaming-ssr.test.js`: `TypeError` al consultar `[data-dt-pill]` en JSDOM multi-realm | `domGranular.js` comprobaba `child instanceof Node` contra el `globalThis.Node`, que en tests multi-realm de JSDOM puede no coincidir con `dom.window.Node` | Se creó `esNodoDom(val)` validando `typeof val.nodeType === 'number'` (100% agnóstico de realm/iframe/JSDOM) en `domGranular.js` y `render.js`. |
| **3** | `test/router-modular-y-ssr-bridge.test.js`: `src/core/httpClient.js` alcanzó `362` líneas (límite estricto `<= 300`) | Agregar reintentos backoff + `crearConsultaSWR` en el mismo archivo superó el presupuesto modular de 300 líneas | Se extrajo `crearConsultaSWR` al módulo dedicado `src/core/httpSwr.js` (`~95` líneas) y se re-exportó desde `httpClient.js` (`~270` líneas) y `src/index.js`. |

---

## 4. Glosario Rápido para Revisión

- **Multi-Realm DOM (`nodeType` vs `instanceof Node`):** En entornos con múltiples contextos globales (iframes o JSDOM), `instanceof Node` puede devolver `false` para elementos válidos de otro realm; verificar `typeof val.nodeType === 'number'` es seguro y estándar.
- **Presupuesto Modular (`<= 300` líneas en `mita-dom`):** Regla arquitectónica verificada por test automático que evita archivos monolíticos difíciles de mantener.
- **Git Flow Local (Sin Push Prematuro):** Trabajar en rama `feat/...` con commits atómicos y QA al 100% permite revisar, probar y auditar antes de fusionar en `main` y publicar en NPM.

---

## 🚀 Extensión `v2.12.0`: Cómo Aplicar los Nuevos Keywords Estables y Beta

1. **Retornar nodos directo desde `MitaElement.render()` (0 `innerHTML`):** retorna `h(...)` o `fragmento(...)` y el motor usa `replaceChildren()` automáticamente.
2. **Islas automáticas con `iniciarIslasAutomaticas()`:** etiqueta tu HTML SSR con `data-mita-isla` + `data-mita-modulo` + `data-mita-hydrate="visible"` y deja que Mita haga `import()` diferido.
3. **Prefetch instantáneo con `habilitarPrefetchEnlaces(nav)`:** precarga rutas al pasar el mouse (`pointerenter`) o navegar con teclado (`focusin`).
4. **Paquete ultracompacto `mita-dom/core` (`< 5 KB gzip`):** importa desde `'mita-dom/core'` si solo necesitas DOM granular + DAG + Hidratación.
5. **Investigar y auditar con `mita-dom/beta` + `npm run qa:bot`:** usa `inspeccionarGrafoDag()`, `ejecutarMiniBenchmarkDom()` y `npx mita audit:gaps` para comprobar qué falta testear o ejemplificar.

👉 **Profundiza cada keyword por niveles (N1 → N5) con justificación y casos de uso:** [GUIA_INVESTIGACION_CASOS_DE_USO_Y_KEYWORDS_V2_12.md](./GUIA_INVESTIGACION_CASOS_DE_USO_Y_KEYWORDS_V2_12.md)

