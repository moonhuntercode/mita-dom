# 🔬 Guía de Investigación, Casos de Uso y Justificación de CADA Nuevo Keyword (`v2.11 → v2.12`)

**Actualizado:** `2026-12-08` · **Enfoque:** Separación por **Niveles de Conocimiento (N1 → N5)** y **Responsabilidades Arquitectónicas**.

> **¿Cómo usar esta guía?** Cada keyword nuevo está justificado con 4 preguntas de ingeniería:  
> 1) **¿Para qué sirve?** · 2) **¿Qué falla o deuda técnica evita?** · 3) **¿Cuándo usarlo vs cuándo NO usarlo?** · 4) **Ejemplo real copiable.**

---

## 🟢 Nivel 1 — DOM Granular Cero `innerHTML` (`mita-dom/dom` y `mita-dom/core`)

**Responsabilidad:** Construir y mutar nodos reales del navegador (o VNodes en Node SSR) eliminando inyección XSS y re-parseo destructivo del subárbol DOM.

| Keyword | Para Qué Sirve | Falla que Evita | Cuándo NO Usarlo |
| :--- | :--- | :--- | :--- |
| `h(tag, props, ...hijos)` | Crea un nodo DOM real (en navegador) o VNode ligero (en Node SSR) aceptando `Signal` directo en props/texto | XSS por interpolación de strings y repintado total con `innerHTML` | Para HTML externo confiable que ya viene serializado de Markdown (usa `establecerHtmlSeguro`) |
| `fragmento(...hijos)` | Agrupa múltiples nodos en un `DocumentFragment` antes de insertarlos en una sola operación | Múltiples reflows/repaints en bucles `for` | Si solo vas a insertar 1 único elemento raíz |
| `reemplazarHijos(el, ...hijos)` | Vacía e inserta nodos vía `el.replaceChildren()` sin invocar al parser HTML | Fugas de memoria y lentitud de `el.innerHTML = ''` | Si solo cambia un texto puntual (usa `actualizarTexto`) |
| `actualizarTexto(el, valor)` | Actualiza únicamente `el.textContent` evitando cambios redundantes si el valor no cambió | Pausar GIFs, perder foco en `<input>` y disparar el DX Linter | Si necesitas renderizar etiquetas HTML reales (`<strong>`, `<a>`) |
| `montarRaiz(host, tag, props)` | Crea o reutiliza el contenedor semántico raíz (`<section>`, `<article>`) de un Web Component sin usar `this.innerHTML` | Warning `⚠️ [MitaDOM DX Linter]` y destrucción de nodos existentes | En componentes puramente estáticos SSR-only (`mita-server="only"`) |
| `establecerHtmlSeguro(el, html)` | Inserta HTML rico saneado usando `Sanitizer API` (`el.setHTML`) o fallback `DOMParser` con allowlist (bloquea `<script>`, `onclick`, `javascript:`) | XSS al mostrar Markdown renderizado o contenido enriquecido | Para texto plano del usuario (usa `actualizarTexto`) |
| `conAmbitoDom(fn)` / `crearAmbitoDom()` / `registrarLimpiezaDom(fn)` | Patrón RAII que recolecta todas las suscripciones de Signals creadas dentro de `h()` y las libera en 1 llamada `limpiar()` | Memory leaks al desmontar vistas o modales dinámicos | Si tu nodo no tiene ningún Signal reactivo ni listener |
| `crearArbolVNode(fn)` / `materializarVNode(v)` / `renderizarVNodeAString(v)` | Permite usar la **misma función `h()`** para generar HTML en servidor (SSR) y adoptarlo en navegador | Duplicar plantillas HTML en backend y frontend | En SPAs 100% cliente sin SSR |
| `MitaElement.render()` retornando `Node \| DocumentFragment` *(v2.12)* | Permite que tu Web Component retorne directamente `h(...)` o `fragmento(...)` y Mita lo monte con `replaceChildren()` | Tener que escribir `this.innerHTML = ...` dentro de `render()` | Si prefieres mantener plantillas HTML legacy existentes (sigue siendo 100% compatible) |

### 🧪 Caso de Uso Real (Nivel 1): Tarjeta de Producto Segura + Reactiva (0 `innerHTML`)

```js
import { MitaElement, h, fragmento, signal } from 'mita-dom';

class TarjetaPrecio extends MitaElement {
  alCrear() {
    this.stock = signal(5);
  }
  render() {
    return fragmento(
      h('h3', {}, 'Café de Altura (Yungas)'),
      h('p', {}, 'Stock disponible: ', h('strong', {}, this.stock)),
      h('button', { type: 'button', onClick: () => this.stock.update((n) => Math.max(0, n - 1)) }, 'Comprar 1')
    );
  }
}
customElements.define('tarjeta-precio', TarjetaPrecio);
```

---

## 🟡 Nivel 2 — Motor Reactivo Push-Pull DAG (`mita-dom/dag` y `mita-dom/core`)

**Responsabilidad:** Garantizar cálculos derivados consistentes sin *glitches* (estados intermedios inconsistentes), sin ciclos infinitos y con mínimo trabajo de CPU.

| Keyword | Para Qué Sirve | Falla que Evita | Cuándo NO Usarlo |
| :--- | :--- | :--- | :--- |
| `signal(inicial)` / `crearSenalDag` | Estado atómico base del grafo DAG con corte temprano `Object.is` | Recálculos innecesarios cuando se asigna el mismo valor (`NaN` incluido) | Si necesitas persistencia automática `localStorage` + guards de rol (usa `crearEstadoGlobal` de `signals.js`) |
| `computed(fn)` / `crearComputadoDag` | Valor derivado perezoso (**Pull**): solo recalcula cuando alguien lo lee y alguna dependencia realmente cambió | Ejecutar fórmulas pesadas en segundo plano que nadie está mostrando | Para efectos secundarios (`fetch`, mutar DOM) — usa `effect()` |
| `effect(fn)` / `crearEfectoDag` | Reacciona automáticamente a los `signal`/`computed` leídos adentro, con poda dinámica en ramas `if` | Suscripciones fantasma a señales que ya no se usan en la rama activa | Para derivar datos puros (usa `computed()`) |
| `batch(fn)` / `agruparActualizaciones` | Agrupa N mutaciones de señales en una sola transacción atómica de notificación | Doble render o "efecto diamante" (`A → B, C → D` evaluando `D` dos veces) | En mutaciones simples de 1 sola señal |
| `programarMicrotarea(fn)` | Coalesce múltiples disparos repetidos en el mismo tick dentro de una sola microtask (`queueMicrotask`) | Ráfagas de actualizaciones síncronas que congelan el hilo principal | Cuando necesitas ejecución síncrona inmediata en la siguiente línea |

### 🧪 Caso de Uso Real (Nivel 2): Facturación en Diamante Glitch-Free

```js
import { signal, computed, effect, batch } from 'mita-dom/dag';

const precio = signal(100);
const cantidad = signal(2);
const subtotal = computed(() => precio.get() * cantidad.get());
const iva = computed(() => Number((subtotal.get() * 0.13).toFixed(2)));
const total = computed(() => subtotal.get() + iva.get());

const detener = effect(() => {
  console.log('Total consistente:', total.get());
});

// Cambia ambas variables pero el effect solo corre 1 vez (0 estados corruptos)
batch(() => {
  precio.set(150);
  cantidad.set(3);
});
detener();
```

---

## 🟠 Nivel 3 — Hidratación Determinista e Islas Automáticas (`mita-dom/hydrate` y `mita-dom/core`)

**Responsabilidad:** Reutilizar el HTML enviado por el servidor (SSR) sin destruirlo ni parpadear, descargando JS únicamente cuando y donde el usuario lo necesita.

| Keyword | Para Qué Sirve | Falla que Evita | Cuándo NO Usarlo |
| :--- | :--- | :--- | :--- |
| `marcarIslaSSR(nombre, estrategia, props, ...hijos)` | Marca en el HTML del servidor los límites y estrategia (`load`/`idle`/`visible`) de una isla interactiva | Enviar JS de toda la página cuando el 80% es contenido estático | En bloques 100% estáticos que jamás tendrán interactividad |
| `hidratarConCursor(contenedor, fabricaVNode, opts)` | Camina el DOM SSR existente en orden determinista conectando eventos/signals sin recrear nodos; si hay mismatch hace fallback aislado solo en esa isla | Parpadeo blanco al recargar o caída total de la app ante un mismatch SSR | En contenido puramente CSR creado desde cero en el cliente |
| `hidratarIslaDiferida(el, cargadorFn, estrategia)` | Ejecuta `cargadorFn` según `load` (ya), `idle` (`requestIdleCallback`) o `visible` (`IntersectionObserver`) | Bloquear el hilo principal (mal TBT/INP) hidratando gráficos debajo del fold | Para elementos críticos por encima del fold que el usuario pulsa al instante (`load`) |
| `iniciarIslasAutomaticas(registroModulos, opts)` *(v2.12)* | Escanea `[data-mita-isla][data-mita-modulo]` en la página y hace `import()` perezoso según `data-mita-hydrate` | Escribir `querySelector` e `IntersectionObserver` manual para cada isla de tu sitio | Si tu app solo tiene 1 isla pequeña y prefieres hidratación directa |

### 🧪 Caso de Uso Real (Nivel 3): Islas Automáticas con `import()` Diferido

```html
<section data-mita-isla="mapa-potosi" data-mita-modulo="mapa" data-mita-hydrate="visible">
  <p>Mapa interactivo (se descarga JS recién al hacer scroll)</p>
</section>
```

```js
import { iniciarIslasAutomaticas } from 'mita-dom/hydrate';

const gestor = iniciarIslasAutomaticas({
  mapa: () => import('./islas/mapaPotosi.js')
});
// Al desmontar la vista SPA:
// gestor.limpiar();
```

---

## 🔵 Nivel 4 — Routing Avanzado, Prefetch Predictivo y Data Fetching SWR

**Responsabilidad:** Navegación instantánea percibida (< 50ms), resistencia ante caídas temporales de red (`502`/`503`/`504`) y UX optimista con rollback garantizado.

| Keyword | Para Qué Sirve | Falla que Evita | Cuándo NO Usarlo |
| :--- | :--- | :--- | :--- |
| `crearNavegadorMita({ middlewares, prefetchTtlMs, restaurarScroll })` | Puente SPA ↔ SSR con middlewares encadenados, caché TTL, restauración de scroll, soporte `#hash` y `customElements.upgrade()` | Rebotes de scroll, islas sin activar tras navegar o guardias duplicadas | En sitios estáticos sin navegación SPA |
| `habilitarPrefetchEnlaces(nav, opts)` *(v2.12)* | Escucha `pointerenter` y `focusin` en `<a href="/...">` para precargar la siguiente ruta antes del clic (respeta `data-mita-no-prefetch`) | Latencia perceptible al hacer clic en menús o tarjetas | En enlaces destructivos (`/logout`) o rutas pesadas (añade `data-mita-no-prefetch`) |
| `crearConsultaSWR({ cliente, ruta, staleMs, reintentos })` | Muestra caché inmediata (`stale`), revalida en segundo plano y ofrece `mutarOptimista()` con rollback automático si falla el servidor | Pantallas con spinners constantes y datos inconsistentes cuando falla un `POST`/`PATCH` | En acciones de un solo uso sin caché (ej. descarga de PDF puntual) |
| Reintentos con Backoff Exponencial en `crearClienteHttpMita` | Reintenta automáticamente ante `502`/`503`/`504` o microcortes de red con espera exponencial | Errores falsos en conexiones móviles inestables (3G/4G) | En peticiones `POST` no idempotentes (por defecto solo reintenta `GET` o si lo habilitas explícitamente) |

---

## 🟣 Nivel 5 — Laboratorio Beta y Bot Auditor (`mita-dom/beta` + `npm run qa:bot`)

**Responsabilidad:** Probar, medir y auditar con datos reales **antes** de congelar APIs definitivas en `v3.0.0`.

| Keyword | Estado | Para Qué Sirve | Cómo Comprobar su Utilidad |
| :--- | :---: | :--- | :--- |
| `mita-dom/core` (`dist/mita-core.js`) | **✅ Estable** | Sub-paquete ultracompacto **`< 5 KB gzip`** (DOM Granular + DAG + Hidratación) | Importa desde `'mita-dom/core'` en widgets o micro-frontends con presupuesto estricto de KB |
| `inspeccionarGrafoDag(mapaNodos)` | **🧪 Beta** | Toma un snapshot tipado de tus `signal`/`computed` y sus valores actuales (capturando errores de ciclos) | Úsalo en pruebas y consola para validar el futuro visor gráfico en `<mita-devtools>` |
| `ejecutarMiniBenchmarkDom({ contenedor, filas, mutaciones })` | **🧪 Beta** | Mide en milisegundos creación masiva (`h` + `fragmento`), actualización granular `TextNode`, swap y limpieza | Compara regresiones de rendimiento entre versiones (base del futuro benchmark CI `krausest`) |
| `auditarBrechasProyectoMita(datos)` + `npx mita audit:gaps` | **🧪 Beta / CLI** | Audita automáticamente qué exports faltan testear, qué keywords faltan en `docs/aprende/` y qué ítems siguen pendientes en el Roadmap | Ejecuta `npm run qa:bot` o `npx mita audit:gaps` antes de cada release |

---

## 📖 Glosario de Investigación (Para Entender el Porqué de Cada Concepto)

- **Push-Pull DAG:** Modelo de reactividad donde los cambios se marcan hacia abajo (*Push* de marca "sucio") pero las fórmulas solo se recalculan cuando alguien lee el valor (*Pull* perezoso), en un Grafo Acíclico Dirigido (DAG).
- **Glitch (Efecto Diamante):** Bug clásico donde `D` depende de `B` y `C` (y ambos dependen de `A`); si `A` cambia, un motor ingenuo recalcula `D` dos veces (una vez con `B` nuevo y `C` viejo). `batch()` y Push-Pull eliminan esto por completo.
- **DFS 3 Colores:** Algoritmo de búsqueda en profundidad (*Blanco* no visitado, *Gris* en evaluación, *Negro* evaluado) para detectar ciclos (`A → B → A`) al instante y lanzar `MITA_DAG_CYCLE_ERROR` en vez de colgar la pestaña.
- **Poda Dinámica de Ramas:** Si un `computed` tiene `if (cond.get()) return a.get(); return b.get();` y `cond` es `false`, el motor desuscribe automáticamente a `a` para no desperdiciar CPU cuando `a` mute.
- **Hidratación con Cursor Determinista:** Algoritmo que recorre el DOM ya pintado por el servidor con un puntero hijo-por-hijo para conectar interactividad sin destruir el HTML inicial.
- **Mismatch Aislado:** Cuando el HTML del servidor difiere del cliente en una isla específica, solo esa isla se reconstruye en el cliente sin romper el resto del documento.
- **RAII (Resource Acquisition Is Initialization):** Patrón heredado de Rust/C++ donde cada recurso (listener, timer, suscripción) queda registrado en un ámbito y se libera en bloque al llamar `limpiar()` o desmontar el componente.
- **SWR (Stale-While-Revalidate):** Estrategia de caché HTTP/UI que entrega instantáneamente el dato guardado (aunque sea antiguo/*stale*) mientras solicita en silencio la versión fresca al servidor.
- **Prefetch Predictivo:** Descargar la respuesta de una ruta cuando el usuario acerca el puntero (`pointerenter`) o tabula (`focusin`) unos 100–300 ms antes de hacer clic, haciendo que la navegación se sienta instantánea.
- **Multi-Realm DOM (`nodeType`):** En entornos con `iframes` o JSDOM cada ventana tiene su propia clase `Node`, por lo que `el instanceof Node` puede dar `false`; verificar `typeof el.nodeType === 'number'` funciona en todos los realms.
