# 📋 Auditoría Exhaustiva de Planificación: Qué Se Cumplió (`✅`), Qué Está en Beta (`🧪`) y Qué Falta (`❌`) — `mita-dom v2.12.0` + Portal `example-mita-spa-01-js`

**Fecha de Corte:** `2026-12-08 (-04:00, Bolivia)`  
**Planes Auditados:**
1. `PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md` (P0 → P3 + P4)
2. `PLAN_MAESTRO_ESTRATEGICO_V2_11_A_V3_2026-12-08.md` (6 Frentes Competitivos)
3. `ROADMAP_V3.md` (Madurez v3.0 + Ecosistema 2D/Animaciones)
4. Portal de Documentación y Laboratorios (`E:\investigations\webs\example-mita-spa-01-js`)

---

## 1. Matriz Completa de Cumplimiento de Planificación

### ✅ Bloque A — Cumplido y Estable en Producción (`v2.10.0 → v2.12.0`)

| Plan / ID | Entregable Planificado | Versión Estable | Evidencia Verificada (Módulo + Test) |
| :--- | :--- | :---: | :--- |
| **P0.1 – P0.3** | Centro Único de Errores `errorHub.js`, filtro ruido extensiones Chrome/Kaspersky, conexión `Signal.notificar` + `MitaElement.alError` + `obtenerAnaliticaMejoraMita` | `v2.10.0` | `src/core/errorHub.js`, `src/core/errorAnalytics.js` · `test/error-hub-y-filtro-extensiones.test.js` |
| **P1.1 – P1.4** | Núcleo Dorado de 8 Primitivas (`alEnviarFormulario`, `alHacerClic`, `ejecutarCada`, `mostrarSi`, `vincularTexto`, `crearEstadoCalculado`) + Cliente HTTP resiliente (`mita-dom/http`) | `v2.10.0` | `src/core/elementHelpers.js`, `src/core/httpClient.js` · `test/dx-helpers-y-http.test.js` |
| **P2.1 – P2.3** | Modularización `ssrBridge.js` (`<= 300` líneas), Auditor Anti-AdBlocker (`npx mita audit`), consolidación `types/index.d.ts` | `v2.10.0` | `src/core/router/ssrBridge.js`, `src/core/adBlockGuard.js`, `types/index.d.ts` |
| **P3.1 – P3.2** | `renderizarLista` keyed en Light DOM + `<mita-guia-error>` educativo (`0 <div>`) | `v2.10.0` | `src/core/renderLista.js`, `src/core/guiaErrorElement.js` |
| **Fullstack** | `mita-dom/orm` (Sequelize/Prisma/Memoria), `mita-dom/express` (Express 5), `mita-dom/vite` (`mitaVitePlugin`) | `v2.10.0` | `src/core/ormBridge.js`, `src/core/expressKit.js`, `src/plugins/vite.js` |
| **Frente 1 (DOM)** | `mita-dom/dom`: `h()` isomórfico, `fragmento()`, `reemplazarHijos()`, `actualizarTexto()`, `montarRaiz()`, `establecerHtmlSeguro()`, `conAmbitoDom()` + `devtoolsPanel` `0 innerHTML` + `renderCondicional` con nodos | `v2.11.0` | `src/core/domGranular.js`, `src/core/devtoolsPanel.js`, `src/core/render.js` |
| **Frente 1 (v2.12)** | `MitaElement.render()` soportando retorno `Node \| DocumentFragment` (0 `innerHTML`) | **`v2.12.0`** | `src/core/mitaElement.js` · `test/v212-core-islas-prefetch-beta-bot.test.js` |
| **Frente 2 (DAG)** | `mita-dom/dag`: `signal`, `computed`, `effect`, `batch`, `programarMicrotarea` (diamante glitch-free, DFS 3 colores, poda `if`, `Object.is`) | `v2.11.0` | `src/core/signalsDag.js` · `test/v211-dom-granular-dag-hydration-routing-swr.test.js` |
| **Frente 3 (SSR/Islas)** | `mita-dom/hydrate`: `marcarIslaSSR`, `hidratarConCursor` (fallback aislado), `hidratarIslaDiferida` (`load`/`idle`/`visible`) + **`iniciarIslasAutomaticas()`** | `v2.11.0` + **`v2.12.0`** | `src/core/hydrationCursor.js` · `test/v211-...` + `test/v212-...` |
| **Frente 4 (Router/SWR)** | `crearNavegadorMita` (middlewares, prefetch TTL, scroll, `#hash`, `customElements.upgrade`) + **`habilitarPrefetchEnlaces()`** + `crearConsultaSWR` (optimistic rollback + backoff `502/503/504`) | `v2.11.0` + **`v2.12.0`** | `src/core/router/ssrBridge.js`, `src/core/httpSwr.js` |
| **Frente 5 (Core <5KB)** | Entry dedicado **`mita-dom/core`** (`dist/mita-core.js`) compilado y verificado estrictamente **`<= 5.00 KB gzip`** | **`v2.12.0`** | `src/core/coreEntry.js`, `scripts/build-core.js` · `test/v212-...` |
| **Roadmap V3 (1.A)** | Dependency Injection (`proveer` / `inyectar` en `mita-dom/vue-dx`) y ciclo completo | `v2.9.0` | `src/core/vueDx.js` |
| **Roadmap V3 (2.B)** | Animaciones nativas WAAPI (`MitaAnim`) + interpolación matemática (`MitaTween`, `Easings`) | `v2.7.0` | `src/core/mitaAnim.js`, `src/core/mitaTween.js` |

---

### 🧪 Bloque B — Disponible en Laboratorio Beta (`mita-dom/beta`) para Investigar y Testear

Estos módulos ya están **implementados, documentados y cubiertos por tests unitarios**, pero viven bajo `mita-dom/beta` para validar ergonomía y casos reales antes de congelar su API en `v3.0.0`:

| Capacidad Beta | Keyword / Comando | Qué Falta Comprobar Antes de Promover a Estable (`v3.0`) |
| :--- | :--- | :--- |
| **Telemetría del Grafo DAG** | `inspeccionarGrafoDag(mapa)` | Validar si conviene registro automático global de nodos DAG (opt-in en DEV) para pintarlo dentro de `<mita-devtools>` |
| **Micro-Benchmark DOM Reproducible** | `ejecutarMiniBenchmarkDom({ contenedor, filas })` | Correr en CI (GitHub Actions) con `1k` y `10k` filas comparando versiones para detectar regresiones de ms |
| **Bot Auditor de Brechas** | `auditarBrechasProyectoMita()` + `npm run qa:bot` + `npx mita audit:gaps` | Afinar heurísticas AST para distinguir menciones en texto vs llamadas ejecutables en `test/` y `docs/aprende/` |

---

### ❌ Bloque C — Pendientes Reales que Aún NO Están Implementados (`v2.13 / v3.0`)

| Área | Ítem Pendiente Exacto | Prioridad | Por Qué Aún No Se Implementó (Justificación) |
| :--- | :--- | :---: | :--- |
| **1. Motor Signals Unificado** | Unificar `Signal` clásico (`src/core/signals.js`) internamente sobre `signalsDag.js` conservando `guard`/`persistKey` | Alta (`v3.0.0`) | Requiere cambio mayor (`MAJOR`) para no arriesgar retrocompatibilidad en proyectos `v2.x` |
| **2. Visor Visual DAG en `<mita-devtools>`** | Pestaña visual de grafo padre→hijo en `devtoolsPanel.js` consumiendo `inspeccionarGrafoDag` | Media (`v2.13.0`) | Primero se valida el contrato de datos en `mita-dom/beta` |
| **3. MitaStore (Tipo Pinia con Time-Travel)** | Store centralizado `Action -> Mutation` con `IndexedDB` y Time-Travel Debugging (`ROADMAP_V3.md §1.B`) | Media (`v3.0.0`) | Evaluar demanda real frente a `crearEstadoCompartido` + `mutarEstadoConHistorial` (que ya cubren 80% del caso) |
| **4. Compilador Vite Opcional (Zero-Overhead)** | Plugin compilador que transforme plantillas estáticas a `cloneNode(true)` en build time | Baja (`v3.0.0`) | Complejidad alta; `mita-dom/core` (`< 5 KB`) + `h()` ya ofrece gran velocidad sin magia oculta |
| **5. Benchmark Automatizado en GitHub Actions** | Workflow `.github/workflows/benchmark.yml` publicando comparativa `1k`/`10k` nodos por PR | Media (`v2.13.0`) | Requiere definir umbral de hardware estable en runner CI |
| **6. Adaptador Gráfico 2D/3D (`<mita-galacean-canvas>`)** | Puente opcional para escenas 2D/3D (Galacean / Canvas 2D) (`ROADMAP_V3.md §2.A`) | Baja (Ecosistema externo) | Mejor como paquete satélite (`@mita-dom/galacean`) para no inflar el core |
| **7. Oleada 2 en `busca-en-potosi`** | Migrar los 6 formularios estáticos restantes (`potosi-auth-form`, `potosi-bot-assistant`, `potosi-pwa-controls`, `potosi-report-modal`, `potosi-smart-search`, `potosi-admin-credentials`) a `h()` | Media (`v0.24.0` Potosí) | Separado en el repo consumidor tras publicar `mita-dom@2.12.0` en NPM |

---

## 2. Plan de Casos de Uso, Ejemplos y Laboratorios Faltantes en `example-mita-spa-01-js`

Actualmente `example-mita-spa-01-js` cuenta con **17 laboratorios interactivos** orientados hasta `v2.9/v2.10` (Signals base, Ciclo de vida, Async Graph, Vue 3 DX, RustGuard, SSR básico).  
Para cerrar al 100% la brecha educativa de **`v2.11 → v2.12`** (una vez instalado `mita-dom@2.12.0` desde NPM en el portal), estos son los **6 nuevos laboratorios y bloques de ejemplos planificados**:

| # | Laboratorio / Ejemplo Planificado | Nivel | Keywords que Demuestra en Vivo | Qué Aprende el Desarrollador |
| :-: | :--- | :---: | :--- | :--- |
| **Lab 18** | **Escudo Anti-XSS & DOM Granular (0 `innerHTML`)** | 🟢 N1 | `h`, `fragmento`, `actualizarTexto`, `establecerHtmlSeguro`, `MitaElement.render()` | Comparación viva de `<img src=x onerror=alert(1)>` bloqueado vs texto plano y HTML saneado sin perder foco en `<input>` |
| **Lab 19** | **Diamante Glitch-Free + Detector de Ciclos DAG** | 🟡 N2 | `signal`, `computed`, `effect`, `batch`, `MITA_DAG_CYCLE_ERROR`, `inspeccionarGrafoDag` | Ver un contador real de ejecuciones: `2` sin `batch` vs `1` con `batch`, y disparar un ciclo controlado sin colgar el navegador |
| **Lab 20** | **Hidratación Determinista + Recuperación de Mismatch** | 🟠 N3 | `marcarIslaSSR`, `hidratarConCursor`, `hidratarIslaDiferida`, `iniciarIslasAutomaticas` | Inspeccionar cómo el mismo nodo DOM SSR conserva su referencia (`===`) tras hidratar y cómo un mismatch se recupera en aislamiento |
| **Lab 21** | **SWR Optimista + Simulador de Caída `503` con Rollback** | 🔵 N4 | `crearClienteHttpMita`, `crearConsultaSWR`, `mutarOptimista` | Botón "Simular servidor caído": la UI responde en 0 ms y revierte automáticamente tras agotarse los reintentos backoff |
| **Lab 22** | **Prefetch Predictivo y Middlewares de Navegación** | 🔵 N4 | `crearNavegadorMita`, `habilitarPrefetchEnlaces`, `precargarRuta` | Medir latencia `0 ms` al hacer hover sobre un enlace vs carga fría y probar bloqueo de middleware |
| **Lab 23** | **Arena Beta Lab: Benchmark `1k` Nodos + Bot Auditor** | 🟣 N5 | `ejecutarMiniBenchmarkDom`, `auditarBrechasProyectoMita`, `mita-dom/core` | Correr el benchmark de creación/actualización/swap en el navegador del estudiante y leer el JSON vivo del Bot Auditor |

> 💡 **Regla de Paridad (`test:vercel`):** Los Labs 18–23 que importen código JS ejecutable de `v2.11`/`v2.12` se activan en `example-mita-spa-01-js/src/` **inmediatamente después** de ejecutar `npm install mita-dom@2.12.0`, manteniendo mientras tanto toda la documentación, casos de uso copiables y planificador 100% visibles y navegables en el portal.
