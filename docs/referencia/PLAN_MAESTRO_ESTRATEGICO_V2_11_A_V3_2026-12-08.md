# 🧭 Plan Maestro Estratégico y Seguimiento Vivo (`✅ Hecho` vs `🔜 Pendiente`) — `mita-dom v2.11.0 → v3.0.0` + `busca-en-potosi`

**Último corte (Bolivia):** `2026-12-08` · **Versión actual en rama Git Flow:** `mita-dom v2.11.0` (`feat/v2.11.0-granular-dom-dag-signals-hydrate-routing`, local sin push)

---

## 1. Tablero Maestro de Seguimiento (Qué Ya se Resolvió vs Qué Falta Exactamente)

| Frente Competitivo | Ítem / Entregable | Estado | Cómo se Resolvió / Qué Falta Exactamente | Evidencia (Archivo + Test) |
| :--- | :--- | :---: | :--- | :--- |
| **1. Cero `innerHTML` & DOM Granular** | Primitivas `h()`, `fragmento()`, `reemplazarHijos()`, `actualizarTexto()`, `montarRaiz()`, `establecerHtmlSeguro()`, `conAmbitoDom()` | **✅ Hecho (`v2.11.0`)** | Implementadas en `mita-dom/dom` con soporte multi-realm (`esNodoDom` vía `nodeType`) y `0 innerHTML` | `src/core/domGranular.js` · `test/v211-dom-granular-dag-hydration-routing-swr.test.js` |
| **1. Cero `innerHTML` & DOM Granular** | `renderCondicional()` aceptando `Node \| DocumentFragment` y `MitaDevtoolsPanel` con `0 innerHTML` | **✅ Hecho (`v2.11.0`)** | `render.js` usa `replaceChildren` si recibe nodos; `devtoolsPanel.js` reescrito 100% con `h()` + `actualizarTexto()` | `src/core/render.js`, `src/core/devtoolsPanel.js` |
| **1. Cero `innerHTML` & DOM Granular** | `MitaElement.render()` soportando retorno `Node \| DocumentFragment` + migración Oleada 2 en `busca-en-potosi` (6 formularios estáticos restantes) | **🔜 Pendiente (`v2.12 / v3.0`)** | En `mita-dom`, permitir que `render()` devuelva nodos y monte con `this.replaceChildren()`; en `busca-en-potosi`, migrar `potosi-auth-form`, `potosi-bot-assistant`, `potosi-pwa-controls`, `potosi-report-modal`, `potosi-smart-search` y `potosi-admin-credentials` | Planificado para Fase 6 (`v0.24.0` / `v2.12.0`) |
| **2. Reactividad Push-Pull DAG** | `signal()`, `computed()`, `effect()`, `batch()`, `programarMicrotarea()` con orden topológico glitch-free, DFS 3 colores, poda `if` y corte `Object.is` | **✅ Hecho (`v2.11.0`)** | Implementado en `mita-dom/dag` e integrado directamente con `h()` (`TextNode` y props reactivas sin recrear nodos) | `src/core/signalsDag.js` · `test/v211-...test.js` |
| **2. Reactividad Push-Pull DAG** | Unificar `Signal` clásico (`src/core/signals.js`) sobre el motor DAG en `v3.0.0` | **🔜 Pendiente (`v3.0.0`)** | Hoy coexisten `signals.js` (retrocompatible 100%) y `signalsDag.js` (`mita-dom/dag`); en `v3.0.0` unificar motor interno conservando guards/persistKey | Roadmap `v3.0.0` |
| **3. SSR Isomórfico & Hidratación** | `h()` isomórfico (`crearArbolVNode` + `renderizarVNodeAString`), `marcarIslaSSR`, `hidratarConCursor` (fallback mismatch aislado) e `hidratarIslaDiferida` (`load`/`idle`/`visible`) | **✅ Hecho (`v2.11.0`)** | Implementado en `mita-dom/dom` + `mita-dom/hydrate`; adopta nodos SSR existentes sin destruirlos | `src/core/hydrationCursor.js` · `test/v211-...test.js` |
| **3. SSR Isomórfico & Hidratación** | Auto-descubrimiento global de islas `[data-mita-island]` con `import()` dinámico diferido + Resumibilidad total | **🔜 Pendiente (`v3.0.0`)** | Falta un cargador automático `iniciarIslasAutomaticas(registroModulos)` que lea `data-mita-island` + `data-mita-hydrate` y dispare `import()` perezoso | Roadmap `v3.0.0` |
| **4. Routing & Data Fetching** | `crearNavegadorMita` con middlewares encadenados, `precargarRuta` (prefetch TTL), scroll restoration, `#hash` y `customElements.upgrade` | **✅ Hecho (`v2.11.0`)** | Implementado en `src/core/router/ssrBridge.js` | `test/v211-...test.js` + `test/router-modular-y-ssr-bridge.test.js` |
| **4. Routing & Data Fetching** | Reintentos backoff exponencial (`502/503/504`) + `crearConsultaSWR` con `mutarOptimista` y rollback automático | **✅ Hecho (`v2.11.0`)** | Implementado en `src/core/httpClient.js` + `src/core/httpSwr.js` (modular `<= 300` líneas) | `test/v211-...test.js` |
| **5. Performance Budget, Benchmarks & Compilador** | Split `mita-dom/core` **`< 5 KB gzip`** (`h` + `signalsDag` + `hydrate`), benchmarks automatizados en CI (`krausest/js-framework-benchmark` 1k/10k filas) y plugin compilador Vite opcional | **🔜 Pendiente (`v3.0.0`)** | Hoy el bundle monolítico `dist/mita-dom.js` incluye las 43 utilidades (`76 KB` gz); falta entry dedicado `dist/mita-dom-core.js` `< 5 KB` gz + script `npm run bench` en GitHub Actions | Roadmap `v3.0.0` |
| **6. DevTools v2 & Docs Portal** | Documentación `v2.11.0` + Tutorial + Glosario + Guía Publish sincronizados en `example-mita-spa-01-js` | **✅ Hecho (`v2.11.0`)** | Registrados en `README.md`, `INDEX_MAESTRO_DOCUMENTACION.md`, `mita-docs-nav.html` y sincronizados con `sync-docs.js` | `example-mita-spa-01-js/src/componentes/mita-docs-nav/mita-docs-nav.html` |
| **6. DevTools v2 & Docs Portal** | Visor visual de Grafo DAG de signals dentro de `<mita-devtools>` + Laboratorios interactivos `v2.11.0` en `example-mita-spa-01-js` | **🔜 Pendiente (`v2.12 / v3.0`)** | Agregar un nuevo laboratorio vivo en `/laboratorio` probando diamante glitch-free, `establecerHtmlSeguro` y `hidratarConCursor` | Siguiente iteración UI Docs |

---

## 2. Cómo Se Resolvieron los Problemas Reales de Esta Iteración (`v2.11.0`)

1. **`⚠️ [MitaDOM DX Linter] Estás abusando de 'this.innerHTML'` (detectado en producción):** Se creó `domGranular.js` (`h`, `fragmento`, `reemplazarHijos`, `actualizarTexto`, `montarRaiz`, `establecerHtmlSeguro`), se migraron 25 componentes en `busca-en-potosi` y se reescribió `devtoolsPanel.js` en `mita-dom` a **0 `innerHTML`**.
2. **Error multi-realm en JSDOM (`instanceof Node` devolvía `false`):** En `domGranular.js` y `render.js` se reemplazó `child instanceof Node` por `esNodoDom(v)` (`typeof v.nodeType === 'number'`), logrando compatibilidad 100% entre navegador real, iframes y JSDOM multi-realm.
3. **Violación del límite modular `<= 300` líneas en `httpClient.js` (`362` líneas):** Se extrajo `crearConsultaSWR` a `src/core/httpSwr.js` (`95` líneas) manteniendo `httpClient.js` en `~270` líneas.
4. **Cobertura `100%` en `AUTO_API_REFERENCIA.md`:** Se registraron `domGranular.js`, `signalsDag.js`, `hydrationCursor.js` y `httpSwr.js` en `scripts/auto-docs.js` (`43 módulos, 211 símbolos`).

---

## 3. Próximos Pasos Exactos (Antes de `v3.0.0` y Antes de Publicar)

1. **Revisar y aprobar localmente en Git Flow** (rama `feat/v2.11.0-granular-dom-dag-signals-hydrate-routing`, **sin push aún**).
2. **Decidir si liberar `v2.11.0` ahora** siguiendo `docs/referencia/GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md`, **o** agregar primero:
   - Entry dedicado **`mita-dom/core` `< 5 KB gzip`** (`vite.config.js` multi-entry).
   - Script de benchmarks **`npm run bench`** (1,000 y 10,000 nodos: crear, actualizar, swap, borrar).
   - Auto-cargador de islas **`iniciarIslasAutomaticas()`** con `import()` diferido.
   - `MitaElement.render()` soportando retorno `Node | DocumentFragment`.
