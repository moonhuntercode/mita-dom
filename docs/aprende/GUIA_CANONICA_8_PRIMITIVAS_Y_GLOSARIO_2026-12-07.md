# 📘 Guía Canónica de `mita-dom` — Las 8 Primitivas Oficiales, Ejemplos Paso a Paso y Glosario Técnico

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Propósito:** Ser el **único punto de entrada claro y sin ambigüedades** para aprender, escribir y mantener proyectos reales con `mita-dom` (como `busca-en-potosi`) usando una sintaxis explícita, verbosa y fácil de leer.

---

## 1. Por Qué Existe Esta Guía (Regla de Una Sola Forma Oficial)

En `mita-dom v2.9.0`, el repositorio llegó a exportar más de `115` funciones con sinónimos históricos (3 routers, 3 renders condicionales, 6 creadores de estado). Eso hacía difícil responder una pregunta básica: *«¿Qué función debo usar hoy?»*.

**Regla de Oro de Sintaxis (v2.10+):**
1. **Una sola forma recomendada por tarea** (las 8 Primitivas de abajo cubren el 90% de cualquier aplicación real).
2. **Objetos nombrados en español claro** (`{ estado, cuando, mostrar, siFalla }`) en vez de 4 o 5 argumentos posicionales difíciles de recordar.
3. **Verbosidad a favor de la claridad:** escribir 2 líneas más claras ahorra horas de depuración 3 meses después.

---

## 2. Las 8 Primitivas del Núcleo Dorado (Explicadas Línea por Línea)

### 1) Estado Local (`crearEstadoLocal`) — Datos Privados de un Componente

```js
import { crearEstadoLocal } from 'mita-dom';

// ✅ Guarda datos que solo le importan a este componente (mueren al desmontarse).
// Pasar `nombre` y `componente` permite que, si algo falla, el error te diga exactamente
// dónde ocurrió en vez de mostrar un stack minificado anónimo.
const estadoPanel = crearEstadoLocal(
  { cargando: false, mensaje: '', items: [] },
  {
    nombre: 'admin:delivery-panel',
    componente: 'potosi-admin-delivery',
    validar: (siguiente) => Array.isArray(siguiente.items) || 'El campo "items" debe ser un arreglo.'
  }
);

// Leer valor actual:
const actual = estadoPanel.get();

// Actualizar solo una parte (sin borrar los otros campos):
estadoPanel.patch({ cargando: true });
```

**Justificación:** Identificar cada estado por `nombre` + `componente` elimina el problema del *error anónimo* (`at r (index.js:1036)`).

---

### 2) Estado Compartido (`crearEstadoCompartido`) — Datos Globales entre Componentes

```js
import { crearEstadoCompartido } from 'mita-dom';

// ✅ Se comparte entre Header, Catálogo y Admin sin imports circulares.
export const sesionEstado = crearEstadoCompartido(
  'potosi:sesion',
  { autenticado: false, token: null, usuario: null },
  {
    persistirLocal: true,
    descripcion: 'Sesión activa del usuario en toda la aplicación.'
  }
);
```

**Justificación:** Un único estado persistido evita desincronizaciones entre la barra superior (`<potosi-session-bar>`) y las vistas protegidas (`/admin`, `/mi-perfil`).

---

### 3) Estado Calculado (`crearEstadoCalculado` / `signal.derivar`) — Valores Derivados Sin Bucles

```js
// ✅ Se recalcula automáticamente SOLO cuando cambia `sesionEstado`.
// Nunca uses un efecto para copiar datos de un estado a otro (eso crea bucles infinitos).
const esAdmin = sesionEstado.derivar(
  (sesion) => Boolean(sesion.usuario && sesion.usuario.rol === 'admin')
);

// En v2.10+ sintaxis explícita equivalente (aún más legible):
// const esAdmin = crearEstadoCalculado({
//   nombre: 'potosi:es-admin',
//   dependeDe: sesionEstado,
//   calcular: (sesion) => Boolean(sesion.usuario?.rol === 'admin')
// });
```

---

### 4) Componente Light DOM (`MitaElement`) — Ciclo de Vida Predecible y Auto-Limpieza

```js
import { MitaElement, crearEstadoLocal } from 'mita-dom';

export class PotosiEjemplo extends MitaElement {
  // Paso 1: Constructor seguro (crea estados; todavía NO toques el DOM aquí)
  alCrear() {
    this.estado = crearEstadoLocal(
      { contador: 0, texto: 'Listo' },
      { nombre: 'ejemplo:estado', componente: 'potosi-ejemplo' }
    );
  }

  // Paso 2: Pinta la estructura HTML5 semántica inicial (0 <div> innecesarios)
  render() {
    return `
      <section class="ejemplo-panel">
        <output data-contador></output>
        <button type="button" data-sumar>➕ Sumar</button>
      </section>`;
  }

  // Paso 3: DOM ya existe — conecta señales y eventos con auto-limpieza garantizada
  alMontar() {
    // Actualiza solo el textContent del <output> sin reconstruir HTML
    this.vincularTexto(this.estado, '[data-contador]', (s) => `Total: ${s.contador}`);

    // En v2.10+: this.alHacerClic({ selector: '[data-sumar]', alHacerClic: ... })
    // Hoy (v2.9.0) con limpieza manual:
    const alClick = (e) => {
      if (!e.target.closest('[data-sumar]')) return;
      const actual = this.estado.get();
      this.estado.patch({ contador: actual.contador + 1 });
    };
    this.addEventListener('click', alClick);
    this.registrarLimpieza(() => this.removeEventListener('click', alClick));
  }

  // Paso 4: Barrera de error propia — si algo falla, la app no queda en blanco
  alError(error, fase) {
    console.warn(`Error controlado en fase ${fase}:`, error.message);
  }
}
```

---

### 5) Render Condicional Granular (`this.mostrarSi`) — Montar y Desmontar de Verdad

```js
// ❌ ANTI-PATRÓN: ocultar botones sensibles o duplicados con CSS `display: none`
// ✅ CORRECTO: desmontar del DOM cuando no corresponde usando `this.mostrarSi`
this.mostrarSi({
  estado: estadoPwa,
  contenedor: this.querySelector('[data-slot-push]'),
  cuando: (s) => s.soportado && !s.yaSuscrito,
  // En v2.10+: claveDeRender: (s) => `${s.permiso}-${s.cargando}` y siFalla: (diag) => ...
  mostrar: () => `<button class="btn btn-primary" type="button" data-activar-push>🔔 Activar notificaciones</button>`,
  sino: () => ''
});
```

**Justificación:** Desmontar de verdad garantiza que en `/admin` no exista ni un solo botón interno en el DOM hasta que el Administrador inicie sesión, y que el botón de notificaciones desaparezca realmente al activarse.

---

### 6) Data Fetching Resiliente (`mita-dom/http` planificado en P1.4)

```js
// ❌ PROBLEMA REAL EN PRODUCCIÓN:
// fetch('/ops/hosting-status') sin '/api/v1' devolvió HTML 200 OK -> res.json().catch(() => ({}))
// devolvió {} silenciosamente y explotó 40 líneas después con `Cannot read properties of undefined (reading 'engine')`.

// ✅ SOLUCIÓN EXPLÍCITA (P1.4 — mita-dom/http):
// const api = crearClienteHttpMita({
//   prefijoBase: '/api/v1',
//   esperarJsonPorDefecto: true,       // Falla AL INSTANTE si el servidor devolvió text/html!
//   deduplicarLecturasMs: 1500,        // Sin promesas huérfanas (.finally().catch())
//   esperaSinConexionMs: 15000,        // Circuit Breaker ante ERR_CONNECTION_REFUSED
//   resolverOrigenBase: () => obtenerOrigenApi() // Switcher 💻 Local PC ↔ ☁️ Nube VPS
// });
```

---

### 7) Routing y Navegación Unificada (`mita-dom/router` modularizado en P2.1)

```js
// ✅ Objetivo P2.1: 1 solo router modular (5 archivos <= 300 líneas) que sirve igual
// para SPA puro que para Express SSR Híbrido (`/api/v1/page`), con guardias Solo Admin:
//
// const navegador = crearNavegadorMita({
//   contenedorPrincipal: 'main.site-main',
//   endpointPaginaHibrida: '/api/v1/page',
//   ignorarEnlacesConAtributo: ['data-no-spa', 'data-category', 'download'],
//   guardiaAntesDeNavegar: ({ hacia, usuario }) => {
//     if (hacia.pathname.startsWith('/admin') && usuario?.rol !== 'admin') {
//       return { permitir: false, redirigirA: '/admin' };
//     }
//     return { permitir: true };
//   }
// });
```

---

### 8) Centro Único de Control de Errores (`mita-dom/errores` planificado en P0.1–P0.3)

```js
// ✅ Objetivo P0: 1 solo punto donde conectar tu Bot, Toast o Backend de monitoreo.
// Atrapa Signals + MitaElement + HTTP + Router, e ignora ruido de extensiones Chrome.
//
// configurarControlDeErroresMita({
//   ignorarRuidoDeExtensiones: true,
//   tiempoEsperaSinConexionMs: 15000,
//   alDetectarError: (diagnostico) => {
//     // diagnostico incluye: codigo, origen, componente, nombreEstado, ruta,
//     // mensajeHumano, mensajeTecnico, sugerencia, fechaHoraBolivia y stack
//     avisarConBot(diagnostico);
//   }
// });
```

---

## 3. Glosario Técnico Completo (Cómo Resolvimos Cada Problema Real)

| Término | Explicación Simple | Cómo Se Resolvió en Práctica Real |
| :--- | :--- | :--- |
| **Agujero Negro de Errores** | Cuando un `try/catch` captura un fallo y solo hace `console.error` sin avisar al resto del sistema. | `signals.js:260` ocultaba fallos al Bot; el Plan P0 lo conecta al `errorHub` + `telemetry` + `MitaElement.alError`. |
| **Content Script (Extensión)** | Script inyectado por una extensión de Chrome (no es código de tu proyecto). | `content-script-start.js: Could not establish connection. Receiving end does not exist` y `main.js?attr=` (Kaspersky) se filtran con el clasificador P0.2 para lograr `0%` falsos positivos. |
| **Anti-Banner / AdBlocker** | Extensión o antivirus que inyecta `display: none !important` a clases CSS con prefijo `ad-`, `ads-` o `sponsor-`. | En `busca-en-potosi v0.17.5` renombramos `.ad-card` → `.listing-card` y `.ads-grid` → `.listings-grid`; en P2.2 `mita-dom` lo bloqueará automáticamente desde `npx mita audit` y DevTools. |
| **Promesa Huérfana (`Unhandled Rejection`)** | Una `Promise` rechazada a la que nadie le agregó `.catch()`. | En `store.js`, `runner.finally(...)` creaba una promesa derivada sin `.catch()`. Solución: `runner.finally(...).catch(() => {})` y encapsularlo en `mita-dom/http`. |
| **Circuit Breaker (Disyuntor)** | Interruptor de protección que pausa envíos repetitivos durante X segundos cuando el servidor no responde (`ERR_CONNECTION_REFUSED`). | Evitó la cascada de `POST /api/v1/errors/client` al reiniciar `localhost:3000`. |
| **Race Condition (Condición de Carrera)** | Dos peticiones seguidas donde la vieja termina después y pisa los datos de la nueva. | Se resuelve cancelando la petición anterior con `AbortController` (`signalAbort`) en P1.4. |
| **Content-Type Guard** | Validación de que el servidor realmente devolvió `application/json` y no una página HTML (`text/html`). | Evita que olvidar `/api/v1` se convierta en `{}` silencioso y explote luego leyendo `database.engine`. |
| **Light DOM** | HTML estándar visible dentro de un Web Component (sin Shadow DOM cerrado). | Permite usar CSS3 Grid global, SEO SSR nativo y cero barreras de accesibilidad. |
| **Signal (Señal Reactiva)** | Contenedor reactivo que notifica solo a sus suscriptores cuando cambia el valor. | Permite actualizar el contador `#catalogo-contador` sin re-renderizar toda la página. |
| **Error Boundary (Barrera de Error)** | Protección local en un componente o bloque para mostrar un aviso claro sin romper toda la vista. | `alError()` en `MitaElement` y `siFalla` en `mostrarSi` (P1.2). |
| **`claveDeRender`** | Firma corta (ej. `"granted-false"`) que le indica a `mostrarSi` cuándo volver a pintar un bloque. | Soluciona botones que no se actualizaban cuando el booleano `cuando()` permanecía igual. |
| **Listas Keyed (`renderizarLista`)** | Actualizar solo los elementos que cambiaron usando su `id` único en vez de reescribir `innerHTML`. | Mantiene el foco de inputs abiertos al editar anuncios o usuarios inline en `/admin`. |
| **SSR Híbrido + Hidratación** | El servidor envía HTML completo (rápido y SEO) y el navegador despierta la interactividad. | Express sirve `/` en `< 250ms` y `<potosi-catalogo>` activa los filtros en el cliente. |
| **Tree-Shaking / Subpaths** | Dividir la librería (`mita-dom/http`, `mita-dom/router`, `mita-dom/devtools`) para empaquetar solo lo usado. | Mantiene `dist/mita-dom.js` liviano (`<= 16 kB` gzip) para redes móviles de Potosí y Bolivia. |
| **DX (Developer Experience)** | Facilidad para leer, escribir, depurar y mantener código sin frustración. | Sintaxis en español explícito con objetos nombrados + errores con sugerencia de solución. |
| **MTTD (Tiempo Medio de Diagnóstico)** | Tiempo que tardas desde que aparece un error hasta encontrar la causa raíz exacta. | Con `errorHub` + `nombreEstado` + `componente` baja de `15–40 min` a `< 2 min`. |
| **TVE (Tasa de Visibilidad de Errores)** | Porcentaje de errores reales capturados por el sistema de monitoreo central. | Objetivo `100%` (cerrando el punto ciego de `Signal.notificar()`). |
| **YAGNI (You Aren't Gonna Need It)** | No construir abstracciones complejas innecesarias; implementar lo directo, claro y probado. | Evita crear proxies complejos o frameworks pesados cuando soluciones nativas bastan. |


---

## Actualización v2.10.0 (2026-12-07) — Términos Añadidos al Glosario (Prioridad P0 ✅)

| Término Técnico | Qué Significa en Palabras Simples | Para Qué Sirve en `mita-dom` |
| :--- | :--- | :--- |
| **`errorHub` (`configurarControlDeErroresMita`)** | Centro único que recibe todos los errores propios de la app en un mismo formato JSON. | Evita que los errores de `Signal`, `MitaElement` y promesas se pierdan solo en `console.error`; permite conectar un Bot o Logger en 1 solo lugar. |
| **`clasificarOrigenError()`** | Detector que separa errores de tu app frente a ruido de extensiones del navegador (Chrome/Kaspersky). | Evita falsas alarmas como `content-script-start.js: Receiving end does not exist` o `message channel closed`. |
| **`MITA_ERROR_EVENT` (`mita:error`)** | Evento nativo del navegador disparado cada vez que ocurre un error propio de la aplicación. | Permite escuchar fallos desde herramientas de diagnóstico, barras de aviso o DevTools sin acoplarse al core. |
| **`MitaElement.alError(err, fase, diagnostico)`** | Método opcional de un Web Component que se ejecuta cuando falla `render`, `alMontar` o `escucharEstado`. | Permite mostrar un mensaje amigable al usuario sin tumbar el resto de la página. |
| **`crearClienteHttpMita` (`mita-dom/http`)** | Cliente HTTP con verificación JSON, deduplicación GET, `AbortController` y circuit breaker offline. | Atrapa al instante rutas que devuelven HTML por error (`MITA_HTTP_HTML_INESPERADO`) y soporta alternar Local PC ↔ VPS. |
| **`crearNavegadorMita`** | Puente oficial SSR Express ↔ SPA Light DOM con guardias y `history.pushState` previo al montaje. | Evita que un componente monte leyendo la URL anterior y centraliza el enrutamiento híbrido. |
| **`auditarAntiAdBlocker` / `npx mita audit`** | Escáner de clases CSS bloqueables por Kaspersky/uBlock (`.ad-*`, `.ads-*`, `.sponsor-*`). | Impide que tarjetas o listados queden invisibles (`display: none`) en PC de usuarios con antivirus/AdBlocker. |
| **`renderizarLista` (Keyed Light DOM)** | Actualización diferencial de listas comparando `claveUnica` sin destruir nodos intactos. | Mantiene el foco y el texto escrito dentro de `<input>` en formularios inline cuando la lista se actualiza. |
| **`<mita-guia-error>` (`mita-dom/guia-error`)** | Tarjeta visual educativa que escucha `errorHub` (0 `<div>`, tree-shakeable). | Muestra Qué pasó, Dónde y Cómo arreglarlo con botón para copiar el diagnóstico a un Agente IA. |
