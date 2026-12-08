# 🗺️ Plan de Acción Priorizado, Estrategia de Testeo y KPIs — `mita-dom` (`v2.9.0` → `v2.10.0` / `v3.0.0`)

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Versión base auditada:** `mita-dom v2.9.0` (`E:\investigations\webs\mita-dom`)  
**Evidencia de producción incorporada:** Incidentes reales resueltos en `busca-en-potosi` (`v0.16.0 → v0.17.5`, VPS Debian 13, MySQL 8.4, Chrome + Kaspersky Anti-Banner, PWA/Push, SSE).

> **Principio rector:** Priorizar **legibilidad absoluta, claridad explícita, DX mantenible, UI/UX educativa y control total de errores**, aunque la sintaxis sea más verbosa. Cada cambio debe quedar documentado, justificado, probado automáticamente y explicado en el glosario.

---

## 1. Resumen Ejecutivo de Auditoría (`v2.9.0`)

La auditoría del código real de `mita-dom v2.9.0` reveló **7 brechas estructurales** confirmadas por archivo y línea:

| # | Brecha Detectada en `mita-dom v2.9.0` | Evidencia Exacta en el Repositorio | Riesgo Real Confirmado en Producción |
| :-: | :--- | :--- | :--- |
| **1** | **Agujero negro de errores en Signals** | `src/core/signals.js:254-263` (`notificar()`) hace `try/catch` y solo ejecuta `console.error(...)`. | Explotó `TypeError: Cannot read properties of undefined (reading 'engine')` y ni `telemetry`, ni `asyncGraph`, ni el Bot de la app lo detectaron. |
| **2** | **Telemetría sin filtro de ruido de extensiones** | `src/core/telemetry.js:55` captura toda `unhandledrejection` sin clasificar origen. | Errores ajenos de Chrome (`content-script-start.js: Could not establish connection. Receiving end does not exist`, `message channel closed`, Kaspersky `main.js?attr=`) contaminan los logs reales. |
| **3** | **Data Fetching mínimo sin validación JSON ni cancelación** | `src/core/resource.js` tiene solo `29` líneas (sin `AbortController`, sin `recargar()`, sin check `Content-Type`). | Una ruta equivocada (`/ops/hosting-status` sin `/api/v1`) devolvió HTML `200 OK`, se parseó como `{}` y provocó crashes silenciosos 40 líneas después. |
| **4** | **Sobrecarga de sintaxis y sinónimos en la raíz** | `src/index.js` exporta `115+` símbolos con 3 routers, 3 renders condicionales, 6 creadores de estado y demos (`CIENTIFICOS_DEMO`) mezclados. | Alta fricción cognitiva (*"no está clara la sintaxis"*), inconsistencia entre proyectos y mantenimiento más caro. |
| **5** | **Router monolítico de 1.624 líneas sin puente SSR Express** | `src/core/dataRouter.js` concentra `1.624` líneas en un solo archivo. | Difícil de mantener y auditar; obliga a proyectos SSR híbridos como `busca-en-potosi` a escribir su propio router manual. |
| **6** | **Sin guardia Anti-AdBlocker / ocultamiento externo** | Ni `devtoolsPanel.js` ni `bin/mita.js` verifican clases bloqueables (`ad-*`, `ads-*`, `sponsor-*`) ni colapsos `display: none` externos. | Kaspersky Anti-Banner (`abn/main.css`) ocultó en PC todas las tarjetas `.ad-card` (`height: 0px`) mientras en celulares se veían normal. |
| **7** | **Tipos duplicados y 3 sistemas de diagnóstico aislados** | Existen `mita-dom.d.ts` y `types/index.d.ts` por separado; `signals.js`, `telemetry.js` y `asyncGraph.js` no comparten bus. | Autocompletado inconsistente y trazabilidad fragmentada. |

---

## 2. Matriz de Prioridades (Orden Estricto de Ejecución: P0 → P1 → P2 → P3)

### 🔴 Prioridad P0 — Crítico / Bloqueante (`v2.10.0` · ✅ COMPLETADO `2026-12-07`)

*Objetivo: Cero errores ciegos, cero falsos positivos de extensiones y trazabilidad completa en cada fallo.*

| ID | Cambio a Implementar | Archivos Objetivo | Justificación Técnica (Por qué es P0) | Estado |
| :-: | :--- | :--- | :--- | :---: |
| **P0.1** | **Centro Único de Errores (`errorHub.js`)** con `configurarControlDeErroresMita`, `reportarErrorMita` y evento global `mita:error`. | `src/core/errorHub.js`, `src/core/telemetry.js`, `src/index.js`, `package.json` (`./errors`). | Unifica los sistemas antes desconectados en un único contrato JSON legible por humanos, Bots y Agentes IA. | **✅ Hecho (`v2.10.0`)** |
| **P0.2** | **Clasificador Nativo de Origen de Errores (`clasificarOrigenError`)** filtrando ruido de extensiones + guarda `typeof requestAnimationFrame === 'function'` en `telemetry.js`. | `src/core/errorHub.js`, `src/core/telemetry.js`. | Evita falsas alarmas de extensiones (`content-script-start.js`, `message channel closed`, Kaspersky `main.js?attr=`) y elimina `ReferenceError: requestAnimationFrame` en Node/JSDOM. | **✅ Hecho (`v2.10.0`)** |
| **P0.3** | **Identidad en `Signal` y propagación desde `notificar()` al `errorHub` y a `MitaElement.alError`**. | `src/core/signals.js`, `src/core/mitaElement.js`, `test/error-hub-y-extensiones.test.js`. | Cuando falla `database.engine`, el desarrollador y el Bot ven `componente`, `nombreEstado` y `sugerencia` accionable al instante. | **✅ Hecho (`v2.10.0`)** |

---

### 🟠 Prioridad P1 — Alto Impacto DX, Sintaxis Clara y Data Fetching Real (`v2.10.0` – `v2.11.0` · Semana 2)

*Objetivo: Reducir el boilerplate en `>= 60%`, unificar la sintaxis en el "Núcleo Dorado de 8 Primitivas" y blindar la capa HTTP.*

| ID | Cambio a Implementar | Archivos Objetivo | Justificación Técnica (Por qué es P1) | Criterio de Aceptación |
| :-: | :--- | :--- | :--- | :--- |
| **P1.1** | **Helpers verbosos con auto-limpieza en `MitaElement`:** `alEnviarFormulario`, `alHacerClic`, `escucharEventoDOM`, `ejecutarCada({ pausarCuandoPestanaOculta, detenerTrasFallosConsecutivos })`. | `src/core/mitaElement.js` (o helper `src/core/elementHelpers.js` `<= 220` líneas para mantener `<= 300` líneas). | Elimina el 65% de código repetitivo (`addEventListener` + `removeEventListener` + `FormData` + anti doble-clic + `visibilitychange`) y previene fugas de timers como el polling en pestañas ocultas. | Al desmontar el componente, `0` listeners y `0` timers quedan activos; doble clic bloqueado automáticamente. |
| **P1.2** | **Evolución de `renderCondicional` / `mostrarSi`:** agregar `claveDeRender`, soporte de selector CSS en `contenedor` y Error Boundary local `siFalla`. | `src/core/render.js`. | Resuelve el bug visto en `potosi-pwa-controls` (cuando el booleano `cuando()` no cambia pero un texto/botón interno sí) y evita que un error dentro de un template rompa toda la vista. | `mostrarSi` solo muta el DOM cuando cambia `cuando()` o `claveDeRender()`, y renderiza `siFalla(diag)` ante excepción. |
| **P1.3** | **Estado Calculado unificado (`crearEstadoCalculado`) y validación opcional `validar` en estados.** | `src/core/signals.js`. | Da una única sintaxis explícita con objeto nombrado (`{ nombre, dependeDe, calcular }`) reemplazando la confusión entre `derivar`, `computado` y efectos manuales. | Retro-compatible con `derivar`/`computado`; `validar` avisa en dev si entra un campo inválido/undefined. |
| **P1.4** | **Cliente HTTP Profesional (`mita-dom/http`):** `crearClienteHttpMita` + `crearConsultaReactiva`. | `src/core/httpClient.js` (nuevo `<= 280` líneas), `package.json` (`./http`). | Reemplaza el `resource.js` de 29 líneas. Valida `Content-Type: application/json` (atrapa al instante rutas que devuelven HTML por error), usa `AbortController` anti race-conditions, deduplicación sin promesas huérfanas (`finally().catch()`), circuit breaker offline (15 s) y `resolverOrigenBase` (Local PC ↔ VPS). | `GET /ruta-inexistente` que devuelve HTML lanza `MITA_HTTP_HTML_INESPERADO`; `ERR_CONNECTION_REFUSED` activa circuit breaker sin `unhandledrejection`. |

---

### 🟡 Prioridad P2 — Arquitectura Sostenible, Routing Modular y Guardia Anti-AdBlocker (`v2.11.0` · Semana 3)

*Objetivo: Eliminar deuda técnica estructural (`1.624` líneas en un archivo), consolidar tipos y proteger la UI contra AdBlockers.*

| ID | Cambio a Implementar | Archivos Objetivo | Justificación Técnica (Por qué es P2) | Criterio de Aceptación |
| :-: | :--- | :--- | :--- | :--- |
| **P2.1** | **Modularizar `dataRouter.js` (1.624 líneas) en 5 módulos `<= 300` líneas** + puente oficial SSR Express (`crearNavegadorMita`). | `src/core/router/{matcher,guards,navigation,ssrBridge,index}.js` + re-export en `src/core/dataRouter.js`. | Hace el router auditable y permite que proyectos Express SSR híbridos (`/api/v1/page`) usen el router oficial de `mita-dom` en lugar de duplicar código por proyecto. | Ningún archivo de `src/core/router/` supera `300` líneas y todos los tests previos de `router-maduro-y-streaming-ssr.test.js` pasan al `100%`. |
| **P2.2** | **Auditor Anti-AdBlocker y Geometría en `<mita-devtools>` + CLI `npx mita audit`.** | `src/core/devtoolsPanel.js`, `bin/mita.js`, `src/utils/cliSimulator.js`. | Bloquea en CI y avisa en vivo si existen clases `.ad-*`, `.ads-*`, `.sponsor-*` (ocultadas por Kaspersky/uBlock), `<div>` innecesarios o elementos con hijos colapsados en `display: none`. | `npx mita audit` detecta `.ad-card` y falla con mensaje educativo y alternativa recomendada (`.listing-card`). |
| **P2.3** | **Consolidación de Tipos `.d.ts` y limpieza de `src/index.js`.** | `types/index.d.ts`, `mita-dom.d.ts` (re-exportar o retirar duplicado), `src/index.js`, `package.json`. | Una sola fuente de verdad de TypeScript garantiza autocompletado fiel en VS Code/Antigravity. Mover demos (`CIENTIFICOS_DEMO`) a `mita-dom/demos` limpia la API pública. | `test/docs-cobertura-api.test.js` verifica 100% de paridad entre `src/index.js`, `types/index.d.ts` y `AUTO_API_REFERENCIA.md`. |

---

### 🟢 Prioridad P3 — Madurez `v3.0.0`, UI/UX Educativa y Migración Real (`v3.0.0` · Semana 4)

*Objetivo: Renderizado de listas sin pérdida de foco, experiencia educativa de primera clase y validación cuantitativa de KPIs en producción.*

| ID | Cambio a Implementar | Archivos Objetivo | Justificación Técnica (Por qué es P3) | Criterio de Aceptación |
| :-: | :--- | :--- | :--- | :--- |
| **P3.1** | **`renderizarLista` keyed en Light DOM** (actualización diferencial por `claveUnica`). | `src/core/render.js` (o `src/core/renderLista.js` `<= 220` líneas). | Evita destruir formularios inline o perder foco de inputs cuando una lista se actualiza en tiempo real (ej. CRUD de anuncios/delivery). | Actualizar 1 ítem de 50 conserva la instancia DOM y el foco de los otros 49 ítems. |
| **P3.2** | **UI/UX Educativa (`<mita-guia-error>` + Modo Rayos X en `<mita-devtools>`).** | `src/core/devtoolsPanel.js`, `src/core/guiaErrorElement.js` (subpath tree-shakeable). | Convierte cada fallo en una lección accionable (Qué pasó / Dónde / Cómo arreglarlo / Copiar para IA) y muestra renders y Signals en vivo para onboarding y tutoriales. | `0` bytes en bundle de producción si no se importa; 100% HTML5 semántico (`0 <div>`). |
| **P3.3** | **Adopción y medición de KPIs en `busca-en-potosi`.** | Proyecto consumidor `busca-en-potosi` + reporte de KPIs reales. | Valida con datos reales la reducción de líneas de código, 100% visibilidad de errores y 0 regresiones en Chrome Headless. | Cumplir al 100% las metas del Tablero de KPIs (Sección 4). |

---

## 3. Plan Completo de Testeo y Verificación (Pirámide QA)

Todo cambio en `mita-dom` debe incluir sus pruebas **antes de cerrar el PR/release**, siguiendo el pipeline oficial del repo (`npm run qa` + `npm run test:vitest` + `npm run release:check`).

### 3.1 Suites de Pruebas a Crear / Ampliar por Prioridad

| Prioridad | Archivo de Test | Qué Escenarios Verifica Exactamente | Herramienta |
| :-: | :--- | :--- | :--- |
| **P0** | `test/error-hub-y-extensiones.test.js` | (1) Error dentro de `Signal.notificar()` llega a `alDetectarError` con `nombreEstado` y `componente`. (2) `content-script-start.js` / `Receiving end does not exist` / `message channel closed` / `main.js?attr=` son clasificados como `extension_navegador` y **NO** contaminan la cola de errores propios. (3) Hook `MitaElement.alError` se ejecuta al fallar un suscriptor de `escucharEstado()`. | `node --test` |
| **P1** | `test/dx-verbosa-mita-element.test.js` | (1) `alEnviarFormulario` previene `submit`, bloquea doble clic, extrae `datos` y captura rechazos en `siFalla`. (2) `alHacerClic` delegado funciona tras re-render y se limpia al desmontar. (3) `ejecutarCada` se pausa cuando `document.visibilityState === 'hidden'` y se detiene tras `detenerTrasFallosConsecutivos`. (4) `mostrarSi` respeta `claveDeRender` y pinta `siFalla` ante excepción. | `vitest` (`jsdom`) |
| **P1** | `test/http-client-resiliencia.test.js` | (1) Respuesta `200 OK` con `Content-Type: text/html` cuando se espera JSON lanza `MITA_HTTP_HTML_INESPERADO` con pista clara. (2) Deduplicación GET simultánea sin `unhandledrejection` al fallar la red. (3) `AbortController` cancela consultas viejas en `crearConsultaReactiva`. (4) Circuit breaker offline detiene cascadas durante `esperaSinConexionMs`. (5) `resolverOrigenBase` alterna Local PC ↔ VPS limpiando caché. | `node --test` |
| **P2** | `test/router-modular-y-ssr-bridge.test.js` | (1) Paridad 100% con `router-maduro-y-streaming-ssr.test.js`. (2) `crearNavegadorMita` consume `/api/v1/page`, aplica `guardiaAntesDeNavegar` (Solo Admin), actualiza `<main>` y cae a recarga segura si falla red. (3) Ningún archivo en `src/core/router/` excede `300` líneas. | `node --test` + `vitest` |
| **P2** | `test/auditor-anti-adblocker.test.js` | (1) `auditarAntiAdBlocker` detecta `.ad-card`, `.ads-grid`, `.sponsor-card` y sugiere `.listing-card` / `.aliado-card`. (2) Detecta elementos visibles con hijos cuyo estilo computado fue forzado a `display: none`. | `vitest` (`jsdom`) |
| **P3** | `test/render-lista-keyed.test.js` | (1) `renderizarLista` actualiza solo ítems modificados/agregados/eliminados preservando nodos y foco de inputs de ítems sin cambios. (2) Muestra `cuandoEstaVacia` cuando la lista queda en `0`. | `vitest` (`jsdom`) |
| **Docs** | `test/docs-cobertura-api.test.js` | (1) `100%` de exports en `src/index.js` figuran en `AUTO_API_REFERENCIA.md`. (2) Cero borradores incompletos (WIP) y cero archivos `< 400` chars en `docs/`. (3) Existencia de este Plan Priorizado y la Guía Canónica de 8 Primitivas. | `node --test` |

### 3.2 Comandos Obligatorios del Gate QA en `mita-dom`

```powershell
# 1. Pipeline QA completo (Auto-Docs + Build Vite + ESLint + Stylelint + Node Test)
npm run qa

# 2. Suite DOM/JSDOM granular con Vitest
npm run test:vitest

# 3. Verificación final de empaquetado NPM sin archivos basura
npm run release:check
```

---

## 4. Tablero Maestro de KPIs (Valor Técnico y Facilidad de Mantenimiento)

| # | KPI | Fórmula / Fuente Exacta | Línea Base (`v2.9.0`) | Meta `v2.10.0` | Meta `v3.0.0` |
| :-: | :--- | :--- | :---: | :---: | :---: |
| **1** | **Tasa de Visibilidad de Errores (`TVE`)** | `(Errores recibidos por errorHub / Errores inyectados en Signals+DOM+HTTP) × 100` | `~55%` | **`100%`** | **`100%`** |
| **2** | **Tasa de Ruido de Extensiones (`TRE`)** | `(Falsos reportes de extensiones Chrome / Total reportes) × 100` | `> 40%` | **`0%`** | **`0%`** |
| **3** | **Tiempo Medio de Diagnóstico (`MTTD`)** | Minutos desde el error hasta identificar archivo, estado y causa raíz | `15–40 min` | **`< 2 min`** | **`< 1 min`** |
| **4** | **Índice de Claridad de API (`ICA`)** | N.º de primitivas oficiales necesarias para un módulo CRUD completo | `18+` dispersas | **`8` primitivas** | **`8` primitivas** |
| **5** | **Reducción de Boilerplate (`RBP`)** | Líneas promedio de wiring manual (`addEventListener` + `cleanup` + `FormData`) por componente | `~28 líneas` | **`<= 10 líneas` (`-64%`)** | **`<= 8 líneas`** |
| **6** | **Modularidad del Core (`MOD`)** | `%` de archivos en `src/core/` con `<= 300` líneas (`dataRouter.js` hoy = `1.624`) | `~85%` | `Router en 5 módulos` | **`100% <= 300` líneas** |
| **7** | **Incidencias Anti-AdBlocker / Overflow** | Fallos visuales detectados en `npx mita audit` y Chrome Headless | Detectados en prod | **`0` en CI** | **`0` en CI** |
| **8** | **Peso Gzip del Núcleo (`dist/mita-dom.js`)** | Tamaño comprimido gzip reportado por `vite build` | `59.71 kB` gz (`207.24 kB` raw) | **`<= 25 kB` gz** (núcleo modular) | **`<= 16 kB` gz** (subpaths tree-shakeables) |

---

## 5. Protocolo Obligatorio de Documentación por Cada Cambio

Ninguna mejora (`P0.1` a `P3.3`) se considera terminada si no deja trazabilidad completa siguiendo esta plantilla fija en `changelogs/YYYY-MM-DD-vX.Y.Z.md` y en `docs/`:

1. **Qué problema real resolvimos** (mensaje exacto de error o fricción de UX/DX).
2. **Causa raíz exacta** (archivo y línea donde nacía el fallo).
3. **Solución Antes vs Después** (bloques de código completos y copiables).
4. **Justificación arquitectónica (Por qué esta solución y qué complejidad evitamos — YAGNI)**.
5. **Prueba automática que blinda el cambio** (nombre exacto del archivo `test/*.test.js`).
6. **Término(s) añadidos/actualizados en el Glosario** (`docs/aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md`).
7. **Sincronización automática ejecutada:** `npm run docs:auto` (actualiza `AUTO_API_REFERENCIA.md` y `CHANGELOG.md`).

---

## 6. Enlaces Relacionados dentro de `docs/`

- **Guía Canónica de las 8 Primitivas + Glosario Técnico Completo:** [docs/aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md](../aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md)
- **Roadmap V3 actualizado:** [docs/referencia/ROADMAP_V3.md](./ROADMAP_V3.md)
- **Referencia Automática de API:** [docs/referencia/AUTO_API_REFERENCIA.md](./AUTO_API_REFERENCIA.md)
- **Bitácora Histórica de Errores:** [docs/referencia/BITACORA_ERRORES_Y_APRENDIZAJE_2026-11-22.md](./BITACORA_ERRORES_Y_APRENDIZAJE_2026-11-22.md)

---

## 7. Tablero Vivo de Seguimiento (`✅ Hecho` vs `❌ Pendiente` — Corte `2026-12-07`)

### 7.1 Avance por Prioridad (`P0` → `P3`)

| ID | Ítem del Plan | Estado | Evidencia / Qué Falta |
| :-: | :--- | :---: | :--- |
| **P0.1** | Centro Único de Errores (`src/core/errorHub.js` + `mita-dom/errors`) | **✅ Hecho (`v2.10.0`)** | Implementado, tipado en `types/index.d.ts`, exportado y probado. |
| **P0.2** | Filtro de extensiones Chrome/Kaspersky + guarda `requestAnimationFrame` en `telemetry.js` | **✅ Hecho (`v2.10.0`)** | `0%` ruido de extensiones y `0` `ReferenceError` en Node/JSDOM. |
| **P0.3** | Identidad `nombre` en `Signal` + propagación `notificar()` → `errorHub` → `MitaElement.alError` | **✅ Hecho (`v2.10.0`)** | Probado con el bug real `Cannot read properties of undefined (reading 'engine')`. |
| **P1.1** | Helpers verbosos con auto-limpieza (`alEnviarFormulario`, `alHacerClic`, `escucharEventoDOM`, `ejecutarCada`) | **✅ Hecho (`v2.10.0`)** | `src/core/elementHelpers.js` + `MitaElement` + `test/dx-verbosa-mita-element.test.js`. |
| **P1.2** | Evolución `mostrarSi` / `renderCondicional` (`claveDeRender`, selector CSS, Error Boundary `siFalla`) | **✅ Hecho (`v2.10.0`)** | `src/core/render.js` + `test/dx-verbosa-mita-element.test.js`. |
| **P1.3** | `crearEstadoCalculado({ nombre, dependeDe, calcular })` + opción `validar` en estados | **✅ Hecho (`v2.10.0`)** | `src/core/signals.js` + `test/dx-verbosa-mita-element.test.js`. |
| **P1.4** | Cliente HTTP Profesional (`mita-dom/http`: `crearClienteHttpMita`, JSON check, `AbortController`, circuit breaker) | **✅ Hecho (`v2.10.0`)** | `src/core/httpClient.js` + `test/http-client-resiliencia.test.js`. |
| **P2.1** | Puente SSR Express (`crearNavegadorMita` en `src/core/router/ssrBridge.js`) + módulos nuevos `<= 300` líneas | **✅ Hecho (`v2.10.0` + `v2.11.0`)** | Evolucionado en `v2.11.0` con middlewares encadenados, `precargarRuta` (prefetch TTL), scroll restoration y `customElements.upgrade`. |
| **P4.1** | **Motor Granular Cero `innerHTML` e Isomorfismo SSR (`src/core/domGranular.js` + `mita-dom/dom`)** | **✅ Hecho (`v2.11.0`)** | `h()` (Browser DOM + Node SSR VNode), `fragmento()`, `reemplazarHijos()`, `actualizarTexto()`, `montarRaiz()`, `establecerHtmlSeguro()`, `renderCondicional` con nodos y `devtoolsPanel` con `0 innerHTML`. |
| **P4.2** | **Motor Reactivo Push-Pull DAG Glitch-Free (`src/core/signalsDag.js` + `mita-dom/dag`)** | **✅ Hecho (`v2.11.0`)** | Push-Pull lazy, orden topológico en diamantes, DFS 3 colores (`MITA_DAG_CYCLE_ERROR`), poda dinámica `if`, corte temprano `Object.is`, `batch()` y `programarMicrotarea()`. |
| **P4.3** | **Hidratación Determinista e Islas (`src/core/hydrationCursor.js` + `mita-dom/hydrate`)** | **✅ Hecho (`v2.11.0`)** | `marcarIslaSSR`, `hidratarConCursor` (adopta nodos SSR sin recrear + fallback aislado en mismatch) y `hidratarIslaDiferida` (`load`, `idle`, `visible`). |
| **P4.4** | **Data Fetching Resiliente (`crearConsultaSWR` + Reintentos Backoff Exponencial en `mita-dom/http`)** | **✅ Hecho (`v2.11.0`)** | Stale-While-Revalidate + `mutarOptimista` con rollback automático ante error + backoff `502/503/504`. |
| **P5.1** | **Core `< 5 KB gzip` (`mita-dom/core`), CI Benchmarks (`js-framework-benchmark`) y Compilador Vite opcional (`v3.0.0`)** | **🔜 Siguiente Fase (`v3.0.0`)** | Planificado tras validar `v2.11.0` en `busca-en-potosi` y `example-mita-spa-01-js`. |
| **P2.2** | Auditor Anti-AdBlocker (`.ad-*`/`.ads-*`/`.sponsor-*`) y Geometría (`mita-dom/audit` + `npx mita audit`) | **✅ Hecho (`v2.10.0`)** | `src/core/adBlockGuard.js` + `bin/mita.js` + `test/auditor-anti-adblocker.test.js`. |
| **P2.3** | Unificar `mita-dom.d.ts` duplicado con `types/index.d.ts` (1 sola fuente de verdad) | **✅ Hecho (`v2.10.0`)** | `mita-dom.d.ts` re-exporta `./types/index` (retiro de demos legacy queda para v3.0 semver major). |
| **P3.1** | `renderizarLista` keyed en Light DOM (actualización diferencial sin perder foco de inputs) | **✅ Hecho (`v2.10.0`)** | `src/core/renderLista.js` + `test/render-lista-keyed.test.js`. |
| **P3.2** | `<mita-guia-error>` visual educativa (`mita-dom/guia-error`, 0 `<div>`, tree-shakeable) | **✅ Hecho (`v2.10.0`)** | `src/core/guiaErrorElement.js` + `test/render-lista-keyed.test.js`. |
| **P3.3** | Adopción y medición de KPIs en `busca-en-potosi` tras publicar en NPM | **⏳ Tras `npm publish`** | Se ejecuta al publicar `mita-dom@2.10.0` en NPM y hacer `npm install mita-dom@2.10.0` en `busca-en-potosi`. |

### 7.2 Seguimiento de Tests y Documentación

| Área | Archivo / Entregable | Estado |
| :--- | :--- | :---: |
| **Test P0** | `test/error-hub-y-extensiones.test.js` (`4/4 PASS`) | **✅ Hecho** |
| **Test P1 (DX)** | `test/dx-verbosa-mita-element.test.js` (`3/3 PASS`) | **✅ Hecho** |
| **Test P1 (HTTP)** | `test/http-client-resiliencia.test.js` (`3/3 PASS`) | **✅ Hecho** |
| **Test P2 (Router)** | `test/router-modular-y-ssr-bridge.test.js` (`2/2 PASS`) | **✅ Hecho** |
| **Test P2 (AdBlock)** | `test/auditor-anti-adblocker.test.js` (`2/2 PASS`) | **✅ Hecho** |
| **Test P3 (Lista Keyed + Guía)** | `test/render-lista-keyed.test.js` (`2/2 PASS`) | **✅ Hecho** |
| **Docs UI (15 min)** | `docs/aprende/GUIA_EN_15_MINUTOS_MITA_DOM_2026-12-07.md` + enlace en `example-mita-spa-01-js` | **✅ Hecho** |
| **Docs UI (8 Primitivas)** | `docs/aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md` + enlace en `example-mita-spa-01-js` | **✅ Hecho** |
| **Docs UI (Publicar NPM)** | `docs/referencia/GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md` + enlace en `example-mita-spa-01-js` | **✅ Hecho** |
| **Docs UI (Changelog v2.10.0)** | `changelogs/2026-12-07-v2.10.0.md` + `AUTO_API_REFERENCIA.md` (`160` símbolos) | **✅ Hecho** |
| **Publicación en vivo NPM/GH** | `git tag v2.10.0` + `gh release create` + `npm publish --access public` | **❌ Falta (tu terminal)** |
