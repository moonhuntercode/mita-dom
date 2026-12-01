# 🧩 Referencia: Componentes, Ciclo de Vida y Directivas HTML (`mita-dom/element`)

- **Equivalente en `react.dev/reference/react/components` + `directives`:** Componentes base, Error Boundaries, Portales/Outlets y Directivas.
- **Laboratorios interactivos:** `/laboratorio` — Lecciones **2 (`condicional`), 5 (`reusables`), 13 (`props`), 16 (`solid2`) y 17 (`v28syntax`)**.

---

## 1. `MitaElement` y el Orden Oficial del Ciclo de Vida

- **Importación:** `import { MitaElement } from 'mita-dom/element';`
- **¿Por qué se creó?** Los Web Components nativos (`HTMLElement`) exigen mucho boilerplate manual (`connectedCallback`, `disconnectedCallback`, `attributeChangedCallback`, parsing de atributos kebab-case y manejo manual de errores que rompen toda la vista). `MitaElement` unifica un ciclo de vida claro en español sobre **Light DOM**, con **Error Boundary automático** y **auto-limpieza RAII** al desmontar.

| Orden | Hook / Método | Cuándo se Ejecuta | Uso Recomendado |
| :---: | :--- | :--- | :--- |
| 1 | `alCrear()` | En el `constructor` (antes del DOM) | Crear `crearEstadoLocal()` e inicializar propiedades |
| 2 | `alAntesDeRenderizar()` | Justo antes de `render()` | Validar props/roles (`this.setAttribute('role', ...)`) |
| 3 | `render()` | Pinta Light DOM una sola vez (envuelto en Error Boundary) | Inyectar `this.innerHTML = templateHtml` |
| 4 | `alMontar()` | Después de `render()` (DOM hijo garantizado) | Conectar `this.vincularTexto()`, `this.mostrarSi()`, `this.escucharEstado()` y listeners con `this.registrarLimpieza()` |
| 5 | `alCambiarProp(propCamel, antes, ahora)` | Al mutar un atributo de `observedAttributes` | Actualizar solo el nodo afectado sin repintar todo |
| 6 | `alActualizar(motivo)` | Al llamar `this.solicitarActualizacion(motivo)` | Sincronizar estado tras actualización explícita |
| 7 | `fallbackUI(error)` / `alError(error, fase)` | Si `render()` o un hook lanza excepción | Mostrar alerta segura sin tumbar la página |
| 8 | `alDesmontar()` | Al salir del DOM (**después** de ejecutar `_limpiezas`) | Llamar `.destroy()` en Signals locales o cerrar sockets |

#### ✅ Métodos de Auto-Limpieza y Diagnóstico en `MitaElement`
- **`this.vincularTexto(signal, selectorONodo, formateador?)`:** actualiza solo `textContent` preservando el mismo `TextNode` (`0` XSS, auto-limpiado).
- **`this.mostrarSi({ estado, contenedor, cuando, mostrar, sino })`:** wrapper auto-limpiado de `renderCondicional()` que **monta/destruye nodos reales** del DOM (prohibido ocultar pantallas sensibles con `display: none`).
- **`this.escucharEstado(signal, cb)`:** suscribe y auto-limpia al desmontar.
- **`this.registrarLimpieza(fn)`:** registra cualquier `removeEventListener`, `clearInterval` o `detener()`.
- **`this.obtenerCicloDeVida()`:** devuelve `{ componente, faseActual, montado, renders, limpiezasPendientes }`.

---

## 2. Componentes Nativos Integrados (Built-in Components)

| Etiqueta HTML | Importación | ¿Por qué se creó y para qué sirve? |
| :--- | :--- | :--- |
| `<mita-outlet></mita-outlet>` | `mita-dom/router` (`montarRouterEnContenedor`) | Punto de inserción semántico para **rutas anidadas** sin envolver con `<div>`. |
| `<mita-devtools>` | `mita-dom/devtools-panel` (`montarDevtoolsMita`) | Panel de inspección en vivo en Light DOM (Router, Signals, Hidratación/Islas y Diagnósticos IA). |
| `<mita-router>` | `mita-dom` (auto-registrado) | Router declarativo simple con `<template data-path="/...">` y animaciones WAAPI (para SPAs ligeras). |

---

## 3. Directivas y Atributos HTML Reservados de MitaDOM

A diferencia de las directivas de compilador en React (`"use client"`, `"use server"`), MitaDOM usa **atributos HTML5 estándar** que cualquier servidor (Express, Node, Cloudflare, Nginx) y navegador entienden directamente:

| Atributo / Directiva HTML | Valores Válidos | ¿Por qué se creó y qué hace exactamente? |
| :--- | :--- | :--- |
| **`mita-client`** | `"only"` \| `"interaction"` \| `"visible"` \| `"idle"` | **Islands Architecture & Partial Hydration:** en SSR/Hybrid el servidor deja el contenido ligero y el cliente (`hidratarSegunEstrategia`) hidrata **solo esa isla** al cargar (`only`), al primer clic/hover (`interaction`), al entrar en viewport (`visible`) o en tiempo ocioso (`idle`). |
| **`mita-server`** | `"only"` | **Zero-JS Server Island:** le indica al cliente que ese bloque fue renderizado en el servidor y `MitaElement` **no** debe volver a ejecutar `render()` en el navegador. |
| **`data-mita-isla`** | `"nombre-isla"` | Identifica qué función hidratadora del mapa `islas` corresponde a un nodo `[mita-client]`. |
| **`data-mita-on-click`** | `"claveAccion"` | **Resumability (`activarResumabilidadPorDelegacion`):** delega el clic a nivel documento sin hidratar el componente al arrancar; carga el módulo perezosamente recién al hacer clic. |
| **`data-mita-state-id`** | `"claveEstado"` | Conecta un elemento resumible con su porción de estado serializado en `<script id="mita-resumable-state">`. |
| **`data-mita-suspense`** | `"idFragmento"` | Marcador que usa **Streaming SSR (`renderizarStreamSSR`)** para que `window.__mitaSwap(id)` reemplace el fallback por el HTML real cuando llega el chunk diferido. |
| **`data-mita-server-component`** | `"nombre"` | Etiqueta semántica generada por `definirComponenteServidor()` (0 KB de JS en cliente). |
