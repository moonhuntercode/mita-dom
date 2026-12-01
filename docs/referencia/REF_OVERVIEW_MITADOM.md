# 📖 MitaDOM Reference Overview (`v2.9.0` — Estilo `react.dev/reference`)

- **Fecha:** `2026-11-29`
- **Versión:** `mita-dom@2.9.0` (`12` Subpath Exports, `0` dependencias externas)
- **Para aprender desde cero con laboratorios vivos:** visita `/laboratorio` (17 lecciones interactivas responsive).

Esta referencia está organizada en **subsecciones funcionales** (inspiradas en `react.dev/reference/react`) para que encuentres al instante **qué hace cada palabra reservada/API, por qué se creó, para qué sirve, cómo usarla bien (✅) y qué anti-patrón evitar (❌)**.

---

## 🧭 Mapa de Subsecciones Oficiales

### 1. ⚡ `mita-dom` Core (Signals, Hooks y Async Graph)
- **[Signals y Hooks (`REF_SIGNALS_Y_HOOKS`)](/docs/ref_signals_y_hooks):** `crearEstadoLocal`, `crearEstadoCompartido`, `obtenerEstadoCompartido`, `crearEfecto`, **`sinRastrear`** (`untrack`), `Signal.derivar`, `crearMemoAsincrono`, `crearEstadoVinculado` (`linkedSignal`), `crearEstadoOptimistaConRollback`, `crearRecurso`.
- **[API Auto-Generada A–Z (`AUTO_API_REFERENCIA`)](/docs/auto_api_referencia):** inventario completo generado automáticamente desde `src/` mediante `npm run docs:auto` (verificado por test automatizado al 100%).

### 2. 🧩 `mita-dom/element` & DOM (Componentes, Ciclo de Vida y Directivas HTML)
- **[Componentes, Ciclo de Vida y Directivas (`/docs/ref_componentes_ciclo_y_directivas`)](/docs/ref_componentes_ciclo_y_directivas):** `MitaElement`, orden exacto de los 8 hooks (`alCrear` → `alAntesDeRenderizar` → `render` → `alMontar` → `alCambiarProp` → `alActualizar` → auto-limpieza → `alDesmontar`), `vincularTexto`, `renderCondicional`, `<mita-outlet>`, `<mita-devtools>`, y **Directivas/Atributos HTML Reservados** (`mita-client`, `mita-server`, `data-mita-on-click`, `data-mita-suspense`).

### 3. 🌐 `mita-dom/router`, `mita-dom/streaming` y `mita-dom/ssr-pro` (Client, Server & Static APIs)
- **[Client, Server, Static y Router APIs (`/docs/ref_client_server_y_static_apis`)](/docs/ref_client_server_y_static_apis):**
  - **Client APIs:** `hidratarSegunEstrategia`, `hidratarConsultaUnaVez` ("Queries Render Once"), `detectarDesajusteHidratacion`, `esperarDatos`, `crearLimiteSuspense`, `activarResumabilidadPorDelegacion`, `crearClienteSSE`, `crearClienteWebSocket`.
  - **Server APIs:** `crearManejadorPeticionSSR`, `crearMiddlewareExpressSSR`, `renderizarStreamSSR`, `diferirEnStream`, `definirComponenteServidor`, `crearFuncionServidor`, `crearFuncionServidorEnVivo`, `crearRespuestaSSE`, `crearCookie` (HMAC-SHA256), `crearGuardiaTresCapas`, `validarSiguienteRutaSegura` (`safeNext`).
  - **Static & Infra APIs:** `renderizarAStringSSR`, `resolverManifiestoVite`, `generarLinksPrefetch`, `crearCacheLRU`, `crearCacheISR`, `aplicarETagAResponse` (`304`), `comprimirRespuestaHTTP` (`gzip`), `construirRutasDesdeMapaArchivos`.

### 4. 🛡️ Rules of MitaDOM, Lints, DevTools, Agents & Legacy APIs
- **[Rules, Lints, DevTools y Legacy APIs (`/docs/ref_rules_lints_devtools_y_legacy`)](/docs/ref_rules_lints_devtools_y_legacy):**
  - Las **5 Reglas de MitaDOM** (equivalente a *Rules of React*).
  - **DevTools & Agents:** `<mita-devtools>`, `window.mita.profile()`, `emitirDiagnosticoAgente()`, `skills/reactivity-diagnostics/SKILL.md`.
  - **Legacy APIs:** qué APIs antiguas están obsoletas y su reemplazo moderno exacto.

---

## 🤖 Cómo Automatizar lo Más Importante en Tus Proyectos MitaDOM

| Tarea Crítica | Comando / Mecanismo Automatizado | Qué Previene Automáticamente |
| :--- | :--- | :--- |
| **Auto-Documentar API + Changelogs** | `npm run docs:auto` (`scripts/auto-docs.js`) | Documentación desactualizada o changelogs sin consolidar |
| **Auditar Cobertura Documental 100%** | `test/docs-cobertura-api.test.js` (dentro de `npm test`) | Exportar una nueva función en `src/index.js` olvidando documentarla |
| **Sincronizar Docs en el Portal SPA** | `node scripts/sync-docs.js` (`prebuild`) | Enlaces rotos o docs viejos en Vercel |
| **Verificar Rutas y Enlaces `/docs/...`** | `test/integridad-rutas.test.js` | Links `404` en el índice lateral `<mita-docs-nav>` |
| **Verificar Paridad Local vs NPM/Vercel** | `npm run test:vercel` (`scripts/check-npm-parity.js`) | Errores `[MISSING_EXPORT]` al desplegar en Vercel |
| **Verificar Bundle `< 500 kB` y CSS Muerto** | `npm run test:css` + `npm run test:bundle` | Clases CSS sin usar y chunks gigantes |
| **Pipeline Completo Pre-Release / CI** | `npm run release:check` (`.github/workflows/ci.yml`) | Publicar en NPM sin pasar lint, stylelint, build, tests y `npm pack` |
