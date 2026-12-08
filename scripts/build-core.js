// @ts-check
/**
 * ⚡ Compilador dedicado de `mita-dom/core` (`dist/mita-core.js`)
 * Garantiza un bundle ultracompacto autocontenido (< 5 KB gzip) con:
 * DOM Granular (`h`, `fragmento`, `establecerHtmlSeguro`) + Signals DAG + Hidratación Determinista e Islas.
 */
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const entrada = path.join(ROOT, 'src', 'core', 'coreEntry.js');
const salida = path.join(ROOT, 'dist', 'mita-core.js');
const LIMITE_GZIP_BYTES = 5 * 1024; // 5 KB estrictos

await build({
  entryPoints: [entrada],
  bundle: true,
  format: 'esm',
  minify: true,
  target: ['es2022'],
  outfile: salida
});

const raw = fs.readFileSync(salida);
const gz = zlib.gzipSync(raw, { level: 9 });
const kbRaw = (raw.length / 1024).toFixed(2);
const kbGz = (gz.length / 1024).toFixed(2);

if (gz.length > LIMITE_GZIP_BYTES) {
  console.error(`❌ [build-core] dist/mita-core.js excede el presupuesto de 5.00 kB gzip (${kbGz} kB).`);
  process.exit(1);
}

console.log(`⚡ [build-core] dist/mita-core.js: ${kbRaw} kB │ gzip: ${kbGz} kB (presupuesto <= 5.00 kB ✅)`);
