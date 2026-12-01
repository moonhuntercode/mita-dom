# 🛡️ Referencia: Rules of MitaDOM, Lints, DevTools, Agentes IA y Legacy APIs

- **Equivalente en `react.dev/reference`:** *Rules of React*, *ESLint Plugin*, *React DevTools & Agents* y *Legacy React APIs*.

---

## 1. 📜 Las 5 Reglas de MitaDOM (*Rules of MitaDOM*)

1. **Regla 1 — Light DOM Semántico + CSS `@scope` (Prohibido Shadow DOM y `display: none` de seguridad):**
   - Usa HTML5 semántico (`<main>`, `<section>`, `<article>`, `<nav>`, `<aside>`, `<output>`, `<details>`).
   - Para vistas condicionales o paneles de administrador, usa **`renderCondicional()` / `this.mostrarSi()`** que destruye los nodos reales del DOM.
2. **Regla 2 — Mutaciones Granulares (Nunca reescribas `innerHTML` dentro de un `suscribir` o `crearEfecto`):**
   - Pinta el esqueleto HTML **una sola vez** en `render()`.
   - En `alMontar()`, conecta `this.vincularTexto()` o modifica atributos/nodos puntuales. El profiler de MitaDOM avisa si abusas de `innerHTML`.
3. **Regla 3 — Cero Bucles y Cero Fugas de Memoria (`sinRastrear` + Limpieza RAII):**
   - Si dentro de `crearEfecto()` lees o mutas un Signal auxiliar que NO debe volver a disparar el efecto, envuélvelo en **`sinRastrear(() => ...)`**.
   - Toda suscripción o listener debe registrarse con `this.registrarLimpieza()` (o `crearAmbitoConLimpiezaAutomatica()`).
4. **Regla 4 — SSR 100% Request-Scoped (Cero Estado Global Compartido en Servidor):**
   - Usa siempre `crearManejadorPeticionSSR()`, `crearContextoRouter()` y `crearHeadPorPeticion()`. Jamás guardes sesiones de usuario ni `<title>` en variables globales del módulo en Node/Express.
5. **Regla 5 — Defensa en 3 Capas + `safeNext` en Servidor:**
   - Valida autenticación en Middleware HTTP, Pathless Route Guard y dentro de cada Server Function (`crearGuardiaTresCapas`), y valida cualquier `?next=` con `validarSiguienteRutaSegura()` en servidor.

---

## 2. 🔍 Lints y Automatización de Calidad (Checklist Ejecutable)

| Regla / Check Automatizado | Comando | Qué Valida |
| :--- | :--- | :--- |
| **ESLint Estricto** | `npm run lint` | Variables sin usar, errores de scope, cero `eslint-disable` injustificados y cero `persistKey` duplicados |
| **Stylelint + Dead CSS** | `npm run lint:css` / `npm run test:css` | CSS3 puro Mobile-First (`@media (min-width: ...)`) sin clases muertas |
| **Cobertura Documental 100%** | `npm run docs:auto` + `test/docs-cobertura-api.test.js` | Garantiza que **todo `export` de `src/index.js`** figure en `AUTO_API_REFERENCIA.md` |
| **Integridad de Rutas `/docs`** | `test/integridad-rutas.test.js` | Garantiza que ningún enlace `<a href="/docs/...">` dé `404` |
| **Paridad Producción Vercel** | `npm run test:vercel` | Valida que cada símbolo importado de `'mita-dom'` exista en el paquete NPM instalado |
| **Presupuesto de Bundle** | `npm run test:bundle` | Garantiza que ningún chunk JS supere `500 kB` |
| **Chequeo Pre-Publicación** | `npm run release:check` | Corre toda la suite + `npm pack --dry-run` antes de publicar en NPM |

---

## 3. 🛠️ DevTools y Agentes IA (`mita-dom/devtools-panel` y `skills/`)

- **`<mita-devtools>` (`montarDevtoolsMita({ router, hidratacion })`):** panel interactivo en Light DOM que muestra ruta, `params`, `searchParams`, estado Pending UI (`idle`/`loading`/`submitting`), `datosLoaders`, Signals compartidos, estrategia de hidratación e islas, y diagnósticos IA en vivo.
- **Consola `window.mita`:** `mita.profile()` (detecta renders `> 16.6ms` / 60 FPS), `mita.raw()`, `mita.clear()`.
- **Diagnósticos para Agentes IA:** `emitirDiagnosticoAgente(codigo, detalles)` + guía empaquetada en NPM [`skills/reactivity-diagnostics/SKILL.md`](../../skills/reactivity-diagnostics/SKILL.md) para que cualquier agente IA repare errores `[MITA_*]` automáticamente.

---

## 4. 🕰️ Legacy APIs (Obsoletas — Qué Usar en Código Nuevo)

Estas APIs se mantienen por retrocompatibilidad (`0` breaking changes en `v2.x`), pero **NO** se recomiendan en proyectos nuevos:

| API Legacy (Evitar en código nuevo) | Por qué quedó atrás | Reemplazo Oficial en `v2.9.0` |
| :--- | :--- | :--- |
| `signal.value` | Menos explícito para interceptores y trazabilidad | **`signal.get()`**, **`signal.set()`**, **`signal.patch()`**, **`signal.update()`** |
| `crearEstadoGlobal(val)` suelto | Sin nombre auditable ni documentación de reglas | **`crearEstadoCompartido('dominio:clave', val, opts)`** + **`obtenerEstadoCompartido()`** |
| `<mita-router>` con `<template data-path>` | Solo soporta match exacto sin `:params`, sin rutas anidadas ni loaders | **`crearRouterNavegador()`** + **`<mita-outlet>`** (`mita-dom/router`) |
| `renderizarVistaUniversal()` para SSR concurrente en Express | Usa `globalThis.__SSR_CONTEXT__` y singleton `MitaMeta` | **`crearManejadorPeticionSSR()`** + **`crearHeadPorPeticion()`** + **`renderizarStreamSSR()`** (`mita-dom/streaming`) |
| `this.connectedCallback()` + `render()` manual dentro de `alMontar()` | Causaba dobles renders y limpiezas olvidadas | **`alCrear()` → `render()` → `alMontar()` → `alCambiarProp()` → `alDesmontar()`** |
