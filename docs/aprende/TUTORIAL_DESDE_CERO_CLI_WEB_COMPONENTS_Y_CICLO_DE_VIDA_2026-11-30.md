# 🛠️ Tutorial Desde 0: CLI en Terminal, Web Components, Ciclo de Vida y Código Legible (`2026-11-30`)

- **Actualizado:** `2026-11-30`
- **Filosofía de este tutorial:** *El código explícito, claro y un poco más verboso es SIEMPRE mejor que código corto y críptico que nadie entiende en 2 semanas.*

---

## 💻 Parte 1: Usar el CLI `npx mita` desde Tu Terminal (Windows PowerShell y Linux)

No necesitas crear carpetas ni copiar plantillas a mano. MitaDOM incluye su propio generador CLI (`bin/mita.js`):

```powershell
# 1. Instalar MitaDOM en tu proyecto Vite
npm install mita-dom

# 2. Ver todos los comandos disponibles del CLI
npx mita help

# 3. Diagnosticar la salud de tu proyecto (Light DOM, CSS @scope, tests)
npx mita doctor

# 4. Previsualizar qué archivos crearía SIN escribir todavía en disco (--dry-run)
npx mita g component TarjetaProducto --dry-run

# 5. Generar la Tríada Modular real (HTML + CSS @scope + JS con ciclo de vida)
npx mita g component TarjetaProducto

# 6. Generar un Store compartido con Signals
npx mita g store carrito

# 7. Generar una página lista para modo Hybrid (SSR + Islas)
npx mita g page Catalogo --hybrid
```

### ¿Qué Archivos Crea `npx mita g component TarjetaProducto`?
```text
src/componentes/tarjeta-producto/
├── tarjeta-producto.html   <-- Estructura HTML5 semántica (sin <div> innecesarios)
├── tarjeta-producto.css    <-- Estilos aislados con @scope (tarjeta-producto) Mobile-First
└── tarjeta-producto.js     <-- Clase MitaElement con ciclo de vida claro y auto-limpieza
```

---

## 🧩 Parte 2: Web Components Desde 0 (Sin Saber Nada Previo)

Un **Web Component** es simplemente una **etiqueta HTML inventada por ti** que el navegador entiende de forma nativa (como `<tarjeta-producto></tarjeta-producto>`):

1. **Regla obligatoria del navegador:** el nombre de la etiqueta **siempre debe llevar un guion `-`** (ej. `tarjeta-producto`, `mi-boton`). Así el navegador la distingue de etiquetas nativas como `<section>` o `<button>`.
2. **Light DOM (sin Shadow DOM):** en MitaDOM el HTML interno de `<tarjeta-producto>` vive directo en la página. Eso permite SEO completo, accesibilidad real y variables CSS globales (`:root`).
3. **Atributos HTML → `this.props`:** si escribes `<tarjeta-producto titulo-corto="Café" precio-bs="45">`, MitaDOM convierte automáticamente `titulo-corto` en `this.props.tituloCorto` (o puedes validarlo con `definirProps()` de `mita-dom/vue-dx`).

---

## 🧬 Parte 3: El Ciclo de Vida Completo (Paso a Paso, Explícito y 100% Legible)

En MitaDOM **no necesitas adivinar cuándo existe el DOM ni cuándo limpiar memoria**. El orden garantizado es siempre:

```text
1. alCrear()             --> Crea tus Signals locales (aún NO hay HTML interno)
2. alAntesDeRenderizar() --> Opcional: configura atributos ARIA antes de pintar
3. render()              --> Pinta el HTML base UNA SOLA VEZ (protegido por Error Boundary)
4. alMontar()            --> El HTML YA EXISTE: conecta texto reactivo, v-model y eventos
5. alCambiarProp(...)    --> Si cambia un atributo observado, actualiza solo ese detalle
6. alActualizar(motivo)  --> Si llamas solicitarActualizacion(), reacciona de forma controlada
7. [Auto-Limpieza RAII]  --> Al quitar el componente del DOM, MitaDOM limpia todo lo registrado
8. alDesmontar()         --> Limpieza final opcional (destruir Signals locales o cerrar sockets)
```

### Ejemplo Completo Legible (Aunque Sea Verboso, Cada Línea Se Entiende Sola)

#### Archivo 1: `src/componentes/contador-ventas/contador-ventas.html`
```html
<article class="tarjeta-ventas" aria-labelledby="titulo-ventas">
  <header class="ventas-cabecera">
    <h3 id="titulo-ventas" class="ventas-titulo">Caja Diaria</h3>
    <output class="ventas-estado" aria-live="polite">Sin ventas todavía</output>
  </header>

  <section class="ventas-cuerpo">
    <label class="ventas-campo">
      Nombre del vendedor:
      <input type="text" class="input-vendedor" placeholder="Ej: Carlos Quispe" />
    </label>
    <p class="ventas-resumen">
      Total acumulado: <strong class="salida-total">Bs. 0</strong>
    </p>
  </section>

  <footer class="ventas-acciones">
    <button type="button" class="btn-sumar">+ Sumar Bs. 50</button>
    <button type="button" class="btn-reiniciar">↺ Reiniciar</button>
  </footer>
</article>
```

#### Archivo 2: `src/componentes/contador-ventas/contador-ventas.css`
```css
@scope (contador-ventas) {
  .tarjeta-ventas {
    display: grid;
    gap: 1rem;
    padding: 1.25rem;
    border-radius: 12px;
    border: 1px solid var(--color-borde);
    background: var(--color-superficie);
    color: var(--color-texto);
  }

  .ventas-acciones {
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
  }
}
```

#### Archivo 3: `src/componentes/contador-ventas/contador-ventas.js`
```js
// @ts-check
import { MitaElement } from 'mita-dom/element';
import { crearEstadoLocal } from 'mita-dom/signals';
import { computado, observar, vincularModelo } from 'mita-dom/vue-dx';
import plantillaHtml from './contador-ventas.html?raw';
import './contador-ventas.css';

export class ContadorVentas extends MitaElement {
  static get observedAttributes() {
    return ['titulo-caja'];
  }

  // PASO 1: Antes del DOM — crear estados locales claros y con nombres descriptivos
  alCrear() {
    this.nombreVendedor = crearEstadoLocal('Invitado');
    this.totalBolivianos = crearEstadoLocal(0);
    this.mensajeEstado = computado(() => {
      const monto = this.totalBolivianos.get();
      const vendedor = this.nombreVendedor.get();
      if (monto === 0) return `Turno listo (${vendedor})`;
      return `✅ ${vendedor} vendió Bs. ${monto}`;
    });
  }

  // PASO 2: Pintar la plantilla UNA sola vez (protegido por Error Boundary)
  render() {
    this.innerHTML = plantillaHtml;
  }

  // PASO 3: El DOM ya existe — conectar bindings granulares y eventos con limpieza automática
  alMontar() {
    const tituloNodo = this.querySelector('.ventas-titulo');
    if (tituloNodo && this.props.tituloCaja) {
      tituloNodo.textContent = this.props.tituloCaja;
    }

    // Actualiza SOLO el texto del nodo sin tocar el resto del HTML
    this.vincularTexto(this.totalBolivianos, '.salida-total', (monto) => `Bs. ${monto}`);

    // Observador explícito estilo Vue 3 para la etiqueta de estado
    const detenerEstado = observar(
      this.mensajeEstado,
      (textoNuevo) => {
        const salida = this.querySelector('.ventas-estado');
        if (salida) salida.textContent = textoNuevo;
      },
      { inmediato: true }
    );
    this.registrarLimpieza(detenerEstado);

    // v-model bidireccional en 1 línea para el input del vendedor
    const inputVendedor = this.querySelector('.input-vendedor');
    const detenerModelo = vincularModelo(this.nombreVendedor, inputVendedor, { trim: true });
    this.registrarLimpieza(detenerModelo);

    // Eventos explícitos y legibles
    const botonSumar = this.querySelector('.btn-sumar');
    const botonReiniciar = this.querySelector('.btn-reiniciar');

    const alHacerClickSumar = () => {
      this.totalBolivianos.update((actual) => actual + 50);
    };
    const alHacerClickReiniciar = () => {
      this.totalBolivianos.set(0);
    };

    botonSumar?.addEventListener('click', alHacerClickSumar);
    botonReiniciar?.addEventListener('click', alHacerClickReiniciar);

    this.registrarLimpieza(() => {
      botonSumar?.removeEventListener('click', alHacerClickSumar);
      botonReiniciar?.removeEventListener('click', alHacerClickReiniciar);
    });
  }

  // PASO 4: Si un padre cambia <contador-ventas titulo-caja="Caja Norte">
  alCambiarProp(nombreProp, _valorAnterior, valorNuevo) {
    if (nombreProp === 'tituloCaja') {
      const tituloNodo = this.querySelector('.ventas-titulo');
      if (tituloNodo) tituloNodo.textContent = valorNuevo;
    }
  }

  // PASO 5: Al quitar el componente del DOM, destruir Signals locales
  alDesmontar() {
    this.mensajeEstado.destruir();
    this.totalBolivianos.destroy();
    this.nombreVendedor.destroy();
  }
}

if (!customElements.get('contador-ventas')) {
  customElements.define('contador-ventas', ContadorVentas);
}
```

---

## 🧪 Parte 4: Checklist Oficial de Tests Automáticos y Manuales

### A. Tests Automáticos en Terminal (Antes de Cada Commit / Release)
```powershell
# En mita-dom (librería core):
npm run release:check
# Valida: docs:auto (100% exports + 0 WIP) -> build -> eslint -> stylelint -> 92+ tests -> npm pack --dry-run

# En tu aplicación SPA (example-mita-spa-01-js):
npm run qa
# Valida: sync-docs -> eslint -> lint:css (0 dead CSS) -> test:vercel -> vitest -> vite build -> test:bundle (< 500 kB)
```

### B. Checklist de Tests Manuales en Navegador (`npm run preview` → `http://localhost:4173`)
1. **Contraste y Legibilidad:** alternar `🌙 Modo Oscuro` / `☀️ Modo Claro` y comprobar que TODOS los textos, badges y botones se leen sin esfuerzo.
2. **Mobile-First (`360px`):** abrir DevTools → modo celular `360x800` → verificar `0` scroll horizontal, menú hamburguesa abriendo/cerrando con backdrop y tablas/código con scroll interno.
3. **Buscador Educativo en `/docs`:** pulsar chips `🏝️ Islas`, `🙈 sinRastrear`, `💚 Vue 3 DX` y `🛠️ Desde 0 / CLI` y confirmar que el contador de coincidencias actualiza en vivo y cada enlace abre sin `404`.
4. **Laboratorios Vivos (`/laboratorio`):** abrir Lección 17 (`sinRastrear`) y Lección 18 (`v29pro`: `v-model`, `Suspense`, `safeNext` y DevTools) y verificar interacción real sin errores en la consola del navegador.
5. **Atajos Directos de Ruta:** recargar o visitar `/glosario`, `/tutorial-cero`, `/referencia`, `/ssr` y comprobar que el `<title>` de la pestaña cambia automáticamente.
