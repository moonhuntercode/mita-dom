# 💚 Guía DX Estilo Vue 3, TypeScript/JS Autocompletado y Alias en Vite (`mita-dom/vue-dx`)

- **Fecha:** `2026-11-29`
- **Subpath Export con Tipos TS/JS:** `import { ... } from 'mita-dom/vue-dx';`

MitaDOM toma las mejores ergonomías de **Vue 3** (`computed`, `watch`, `defineProps`, `defineEmits`, `provide`/`inject`, `v-model`) sin Virtual DOM ni compilador obligatorio, sumado a **autocompletado pleno en VS Code (tanto para `.js` con `jsconfig.json` como para `.ts`)**.

---

## 1. 💚 APIs de DX Estilo Vue 3 (Sintaxis Limpia y Legible)

### A. `computado()`, `observar()` (`watch`) y `vincularModelo()` (`v-model`)
```js
import { crearEstadoLocal } from 'mita-dom/signals';
import { computado, observar, vincularModelo } from 'mita-dom/vue-dx';

const precio = crearEstadoLocal(120);
const cantidad = crearEstadoLocal(2);

// 1. computed() multi-signal: se recalcula solo cuando cambia precio O cantidad
const total = computado(() => precio.get() * cantidad.get());

// 2. watch() explícito con (nuevo, anterior)
const stopWatch = observar(total, (nuevo, anterior) => {
  console.log(`Total cambió de Bs. ${anterior} a Bs. ${nuevo}`);
});

// 3. v-model bidireccional en 1 línea (con modificadores .trim, .number, .lazy)
const nombre = crearEstadoLocal('Victor');
const stopModel = vincularModelo(nombre, document.querySelector('#input-nombre'), { trim: true });
```

### B. `definirProps()`, `definirEmits()` y `proveer()` / `inyectar()`
```js
import { MitaElement } from 'mita-dom/element';
import { definirProps, definirEmits, proveer, inyectar } from 'mita-dom/vue-dx';

// Padre provee un servicio/tema sin pasar props por 4 niveles:
const limpiarTema = proveer('app:tema', { moneda: 'Bs.', idioma: 'es-BO' });

export class TarjetaProducto extends MitaElement {
  alMontar() {
    // 1. defineProps: lee atributos kebab-case, convierte tipos y valida requeridos
    const { props, advertencias } = definirProps(this, {
      titulo: { tipo: String, requerido: true },
      precio: { tipo: Number, defecto: 0 },
      disponible: { tipo: Boolean, defecto: true }
    });
    if (advertencias.length > 0) console.warn(advertencias);

    // 2. defineEmits: evita bugs por eventos mal escritos (lanza error claro si no está declarado)
    const emitir = definirEmits(this, ['agregar-carrito', 'ver-detalle']);

    // 3. inject: lee el servicio provisto por el padre
    const tema = inyectar('app:tema', { moneda: 'Bs.' });

    this.querySelector('.btn-add')?.addEventListener('click', () => {
      emitir('agregar-carrito', { titulo: props.titulo, total: `${tema.moneda} ${props.precio}` });
    });
  }
}
```

---

## 2. 🔷 Autocompletado Real para JS + TS y Alias en Vite (`@/`)

Desde `mita-dom@2.9.0`, **los 13 Subpath Exports** en `package.json` declaran `{ "types": "./types/index.d.ts", "default": "..." }`. Eso significa autocompletado inmediato al importar desde `'mita-dom'`, `'mita-dom/signals'`, `'mita-dom/vue-dx'`, `'mita-dom/router'`, `'mita-dom/streaming'` o `'mita-dom/ssr-pro'`.

### Paso 1: Configurar Alias en `vite.config.js` en 2 Líneas
```js
import { defineConfig } from 'vite';
import { mitaHmrPlugin, crearAliasViteMita } from 'mita-dom';

export default defineConfig({
  resolve: {
    // Crea automáticamente @, @componentes, @stores, @paginas, @utils y @assets
    alias: crearAliasViteMita(process.cwd())
  },
  plugins: [mitaHmrPlugin()]
});
```

### Paso 2: Activar Autocompletado en VS Code para JavaScript Puro (`jsconfig.json`) o TypeScript (`tsconfig.json`)
Puedes generar este JSON automáticamente llamando `generarJsConfigAlias()`:

```json
{
  "compilerOptions": {
    "target": "ES2024",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "checkJs": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@componentes/*": ["src/componentes/*"],
      "@stores/*": ["src/store/*"],
      "@paginas/*": ["src/paginas/*"],
      "@utils/*": ["src/utils/*"],
      "@assets/*": ["src/assets/*"]
    }
  },
  "include": ["src/**/*", "test/**/*"]
}
```

### Paso 3: Usar Alias Limpios + `// @ts-check` en tus Archivos `.js`
```js
// @ts-check
import { crearEstadoLocal } from 'mita-dom/signals';
import { computado, observar } from 'mita-dom/vue-dx';
import { formatoMoneda } from '@utils/formato.js';
import { carritoStore } from '@stores/carritoStore.js';
```

---

## 3. 🚀 Plan Oficial de Publicación `mita-dom@2.9.0` (Git + `gh` CLI + NPM + Vercel)

```bash
# 1. Verificar todo el pipeline QA antes de tocar Git o NPM
cd E:\investigations\webs\mita-dom
npm run release:check

# 2. Commit limpio + Tag SemVer + Push a GitHub
git status
git add .
git commit -m "feat(v2.9.0): Data Router, Streaming SSR, Suspense, SSR 6 Niveles, Vue 3 DX y Referencia API"
git push origin main
git tag -a v2.9.0 -m "Release v2.9.0 — Data Router Maduro, Streaming SSR, Suspense, SSR Pro y Vue 3 DX"
git push origin v2.9.0

# 3. Crear GitHub Release oficial usando gh CLI con el changelog 2026-11-29
gh release create v2.9.0 --title "MitaDOM v2.9.0 — Router Maduro, Streaming SSR, Suspense, SSR Pro y Vue 3 DX" --notes-file changelogs/2026-11-29-v2.9.0.md

# 4. Publicar paquete en NPM
npm publish

# 5. Actualizar el portal docs-mita-dom (example-mita-spa-01-js) y desplegar en Vercel
cd E:\investigations\webs\example-mita-spa-01-js
npm install mita-dom@^2.9.0
npm run qa
git add .
git commit -m "docs(v2.9.0): Referencia API estilo react.dev, Glosario Educativo, UX buscador y mita-dom@2.9.0"
git push origin main
```
