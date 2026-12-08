// @ts-check
/**
 * 🤖 Mita Gap Bot — Auditor Automático de Brechas (Tests, Ejemplos, Keywords y Roadmap)
 * Escanea:
 *  1) Todos los exports públicos de `src/index.js`
 *  2) Toda la suite `test/*.test.js`
 *  3) Todas las guías educativas `docs/aprende/*.md`
 *  4) Todos los planes `docs/referencia/PLAN_*.md` y `ROADMAP_V3.md`
 *
 * Genera:
 *  - `docs/referencia/INFORME_BOT_BRECHAS_Y_PENDIENTES_AUTO.md`
 *  - `docs/referencia/AUTO_BOT_BRECHAS.json`
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { auditarBrechasProyectoMita } from '../src/core/betaLab.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function extraerExportsIndex(rutaArchivo) {
  const src = fs.readFileSync(rutaArchivo, 'utf8');
  const simbolos = new Set();

  for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
    const bloque = m[1];
    for (const parte of bloque.split(',')) {
      const limpia = parte.trim().replace(/\s+as\s+/g, ' as ');
      if (!limpia) continue;
      const alias = limpia.includes(' as ') ? limpia.split(' as ')[1].trim() : limpia;
      if (/^[A-Za-z0-9_$]+$/.test(alias)) simbolos.add(alias);
    }
  }
  return Array.from(simbolos).sort();
}

function concatenarCarpeta(dir, ext = '.js') {
  if (!fs.existsSync(dir)) return '';
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n');
}

export function ejecutarBotBrechas(raizProyecto = ROOT, opciones = { escribirDocs: true }) {
  const pkg = JSON.parse(fs.readFileSync(path.join(raizProyecto, 'package.json'), 'utf8'));
  const exportsPublicos = extraerExportsIndex(path.join(raizProyecto, 'src', 'index.js'));
  const textoTests = concatenarCarpeta(path.join(raizProyecto, 'test'), '.test.js');
  const textoDocsAprende = concatenarCarpeta(path.join(raizProyecto, 'docs', 'aprende'), '.md');

  const archivosRoadmap = [
    path.join(raizProyecto, 'docs', 'referencia', 'PLAN_MAESTRO_ESTRATEGICO_V2_11_A_V3_2026-12-08.md'),
    path.join(raizProyecto, 'docs', 'referencia', 'PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md'),
    path.join(raizProyecto, 'docs', 'referencia', 'ROADMAP_V3.md')
  ].filter((p) => fs.existsSync(p));

  const textoRoadmap = archivosRoadmap.map((p) => fs.readFileSync(p, 'utf8')).join('\n');

  const resultado = auditarBrechasProyectoMita({
    exportsPublicos,
    textoTests,
    textoDocsAprende,
    textoRoadmap
  });

  if (opciones.escribirDocs) {
    const fecha = new Date().toISOString().split('T')[0];
    const r = resultado.resumen;
    const listaSinTest = resultado.faltanTestear.length > 0
      ? resultado.faltanTestear.map((s) => `- \`${s}\``).join('\n')
      : '- ✅ Ninguno: 100% de los exports públicos aparecen verificados en `test/*.test.js`.';

    const listaSinEjemplo = resultado.faltanEjemplos.length > 0
      ? resultado.faltanEjemplos.slice(0, 40).map((s) => `- \`${s}\``).join('\n')
      : '- ✅ Ninguno: todos los keywords públicos tienen referencia o caso de uso en `docs/aprende/`.';

    const listaPendientes = resultado.roadmap.pendientes.length > 0
      ? resultado.roadmap.pendientes.slice(0, 30).map((p) => `- ${p}`).join('\n')
      : '- ✅ Sin pendientes abiertos en los planes analizados.';

    const md = `# 🤖 Informe Automático del Bot Auditor de Brechas (\`mita-dom v${pkg.version}\`)

> **Generado automáticamente por \`npm run qa:bot\` (\`scripts/mita-gap-bot.js\`)** · Fecha: \`${fecha}\`
> Este informe permite detectar de un vistazo qué falta **testear**, qué keywords faltan **ejemplificar en tutoriales/laboratorios** y qué ítems de la **planificación** siguen en beta o pendientes.

---

## 📊 Resumen Ejecutivo de Cobertura Real

| Indicador Auditado | Resultado | Estado |
| :--- | :---: | :---: |
| **Exports públicos en \`src/index.js\`** | \`${r.totalExports}\` símbolos | 📦 |
| **Cobertura de Tests (\`test/*.test.js\`)** | \`${r.testeados}/${r.totalExports}\` (\`${r.coberturaTestsPct}%\`) | ${r.coberturaTestsPct >= 95 ? '✅ Óptimo' : '🟡 Mejorar'} |
| **Cobertura de Ejemplos en \`docs/aprende/\`** | \`${r.ejemplificados}/${r.totalExports}\` (\`${r.coberturaEjemplosPct}%\`) | ${r.coberturaEjemplosPct >= 80 ? '✅ Sólido' : '🟡 En expansión'} |
| **Ítems de Roadmap Cumplidos (\`✅\`)** | \`${r.roadmapCumplidos}\` | ✅ |
| **Ítems en Laboratorio Beta (\`🧪\`)** | \`${r.roadmapEnBeta}\` | 🧪 |
| **Ítems Pendientes Abiertos (\`🔜 / [ ]\`)** | \`${r.roadmapPendientes}\` | 📋 |
| **Avance Ponderado de Planificación** | \`${r.roadmapAvancePct}%\` | 🚀 |

---

## 🎯 Recomendaciones Prioritarias del Bot

${resultado.recomendaciones.map((rec, i) => `${i + 1}. ${rec}`).join('\n')}

---

## 🧪 1. Símbolos / Keywords Sin Cobertura Directa en \`test/*.test.js\` (${resultado.faltanTestear.length})

${listaSinTest}

---

## 📚 2. Keywords Pendientes de Ejemplo Dedicado en \`docs/aprende/\` (${resultado.faltanEjemplos.length}${resultado.faltanEjemplos.length > 40 ? ', mostrando primeros 40' : ''})

${listaSinEjemplo}

---

## 🗺️ 3. Ítems Pendientes Detectados en Planificación (${resultado.roadmap.pendientes.length})

${listaPendientes}

---

## 🛠️ Cómo Ejecutar Este Bot en Cualquier Momento

\`\`\`powershell
npm run qa:bot
# o desde CLI instalado:
npx mita audit:gaps
\`\`\`
`;

    fs.writeFileSync(path.join(raizProyecto, 'docs', 'referencia', 'INFORME_BOT_BRECHAS_Y_PENDIENTES_AUTO.md'), md, 'utf8');
    fs.writeFileSync(
      path.join(raizProyecto, 'docs', 'referencia', 'AUTO_BOT_BRECHAS.json'),
      JSON.stringify({ version: pkg.version, fecha, ...resultado }, null, 2),
      'utf8'
    );
  }

  return resultado;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const res = ejecutarBotBrechas(ROOT, { escribirDocs: true });
  const r = res.resumen;
  console.log(
    `🤖 [mita-gap-bot] Exports: ${r.totalExports} | Tests: ${r.testeados}/${r.totalExports} (${r.coberturaTestsPct}%) | ` +
    `Ejemplos aprende: ${r.ejemplificados}/${r.totalExports} (${r.coberturaEjemplosPct}%) | ` +
    `Roadmap: ✅ ${r.roadmapCumplidos} · 🧪 ${r.roadmapEnBeta} · 🔜 ${r.roadmapPendientes} (${r.roadmapAvancePct}%)`
  );
}
