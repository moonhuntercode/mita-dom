# ⚡ Ecosistema Vite 8, HMR, Alias y Code Splitting en MitaDOM (`v2.9.0`)

- **Actualizado:** `2026-11-30`
- **Compatibilidad:** Vite 8 (Rolldown + Oxc en Rust), Windows 11, Docker y Debian 13.

MitaDOM está diseñado para aprovechar **Vite 8** sin plugins pesados ni compiladores propietarios: plantillas `.html?raw`, CSS3 con `@scope`, HMR granular y minificación nativa con **Oxc** (`~350 ms`).

---

## 1. Configuración Oficial Recomendada (`vite.config.js`)

```js
// @ts-check
import { defineConfig } from 'vite';
import { mitaHmrPlugin, crearAliasViteMita } from 'mita-dom';

export default defineConfig({
  resolve: {
    // Alias automáticos: @, @componentes, @stores, @paginas, @utils, @assets
    alias: crearAliasViteMita(process.cwd())
  },
  plugins: [
    // Recarga limpia cuando editas plantillas .html?raw de Web Components
    mitaHmrPlugin()
  ],
  server: {
    historyApiFallback: true // Evita 404 al recargar rutas SPA (/docs, /laboratorio)
  },
  build: {
    manifest: true, // Genera .vite/manifest.json para resolverManifiestoVite() en Express SSR
    minify: true,   // Minificador nativo Oxc (Rust) en Vite 8: ~10x más rápido que Terser
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-mita-dom', test: /node_modules[\\/]mita-dom/ }
          ]
        }
      }
    }
  }
});
```

---

## 2. Cómo Funciona `mitaHmrPlugin()`
Cuando editas un archivo `.css`, Vite actualiza el estilo en milisegundos sin perder estado. Cuando editas una plantilla `.html` importada como `?raw` dentro de un Web Component (`import html from './mi-tarjeta.html?raw'`), `mitaHmrPlugin()` detecta el cambio y emite una recarga limpia para evitar que queden copias obsoletas del Custom Element en memoria.

---

## 3. Autocompletado de Alias en VS Code (`jsconfig.json` / `tsconfig.json`)
Para que `@componentes/...` y `@stores/...` tengan autocompletado real y Ctrl+Click en VS Code:

```js
import { generarJsConfigAlias } from 'mita-dom';
console.log(JSON.stringify(generarJsConfigAlias(), null, 2));
```

---

## 4. Conectar `.vite/manifest.json` en Producción SSR (Express 5 / Node 24)
```js
import fs from 'node:fs';
import { resolverManifiestoVite } from 'mita-dom/ssr-pro';

const manifest = JSON.parse(fs.readFileSync('dist/.vite/manifest.json', 'utf8'));
const assets = resolverManifiestoVite(manifest, 'src/main.js', {
  base: '/',
  entradasPrefetch: ['src/paginas/acerca.js']
});
// Inyecta assets.headHtml en <head> y assets.scriptsHtml antes de </body>
```
