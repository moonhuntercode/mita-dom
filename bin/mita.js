#!/usr/bin/env node
// @ts-check
import fs from 'fs';
import path from 'path';
import { simularComandoCliMita } from '../src/utils/cliSimulator.js';
import { auditarCodigoAntiAdBlocker } from '../src/core/adBlockGuard.js';
import { auditarBrechasProyectoMita } from '../src/core/betaLab.js';

const args = process.argv.slice(2);

// Comando v2.12.0: `npx mita audit:gaps` — audita qué falta testear, ejemplificar o implementar
if (args[0] === 'audit:gaps') {
  const root = process.cwd();
  const leerDirExt = (dir, ext) => {
    if (!fs.existsSync(dir)) return '';
    return fs.readdirSync(dir)
      .filter((f) => f.endsWith(ext))
      .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
      .join('\n');
  };
  const indexPath = path.join(root, 'src', 'index.js');
  const exportsPublicos = [];
  if (fs.existsSync(indexPath)) {
    const src = fs.readFileSync(indexPath, 'utf8');
    for (const m of src.matchAll(/export\s*\{([^}]+)\}/g)) {
      for (const parte of m[1].split(',')) {
        const alias = parte.trim().split(/\s+as\s+/).pop()?.trim() || '';
        if (/^[A-Za-z0-9_$]+$/.test(alias)) exportsPublicos.push(alias);
      }
    }
  }
  const rep = auditarBrechasProyectoMita({
    exportsPublicos,
    textoTests: leerDirExt(path.join(root, 'test'), '.test.js'),
    textoDocsAprende: leerDirExt(path.join(root, 'docs', 'aprende'), '.md'),
    textoRoadmap: leerDirExt(path.join(root, 'docs', 'referencia'), '.md')
  });
  const r = rep.resumen;
  console.log(`\n🤖 [Mita Audit Gaps] Exports: ${r.totalExports} | Tests: ${r.testeados}/${r.totalExports} (${r.coberturaTestsPct}%) | Ejemplos: ${r.ejemplificados}/${r.totalExports} (${r.coberturaEjemplosPct}%)`);
  console.log(`🗺️  Roadmap: ✅ ${r.roadmapCumplidos} · 🧪 ${r.roadmapEnBeta} · 🔜 ${r.roadmapPendientes} (${r.roadmapAvancePct}%)\n`);
  rep.recomendaciones.forEach((rec, i) => console.log(`  ${i + 1}. ${rec}`));
  console.log('');
  process.exit(0);
}

// Comando P2.2: `npx mita audit [directorio]` — escanea clases bloqueables por Kaspersky/uBlock
if (args[0] === 'audit') {
  const objetivo = path.resolve(process.cwd(), args[1] || 'src');
  if (!fs.existsSync(objetivo)) {
    console.error(`❌ [Mita Audit] No existe la ruta: ${objetivo}`);
    process.exit(1);
  }
  const hallazgos = [];
  const escanear = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!['node_modules', 'dist', '.git', 'coverage'].includes(entry.name)) escanear(full);
      } else if (/\.(js|html|css)$/i.test(entry.name) && entry.name !== 'adBlockGuard.js') {
        const codigo = fs.readFileSync(full, 'utf8');
        hallazgos.push(...auditarCodigoAntiAdBlocker(codigo, path.relative(process.cwd(), full)));
      }
    }
  };
  escanear(objetivo);
  if (hallazgos.length > 0) {
    console.error(`\n🚨 [Mita Audit] ${hallazgos.length} clase(s) bloqueable(s) por AdBlockers/Kaspersky detectada(s):`);
    hallazgos.forEach((h) => console.error(`  - ${h.archivo}:${h.linea} -> .${h.clase} (usa .${h.alternativa})`));
    process.exit(1);
  }
  console.log(`\n✅ [Mita Audit] 0 clases bloqueables por AdBlockers/Kaspersky en ${path.relative(process.cwd(), objetivo) || '.'}.\n`);
  process.exit(0);
}

const resultado = simularComandoCliMita(args.join(' '));

console.log(`\n🛠️  ${resultado.resumen}\n`);

if (resultado.tipo === 'help' || resultado.tipo === 'doctor') {
  console.log(resultado.archivos[0].contenido);
  process.exit(0);
}

const escribirEnDisco = !args.includes('--dry-run');
const rootDir = process.cwd();

resultado.archivos.forEach((archivo) => {
  const destino = path.resolve(rootDir, archivo.ruta);
  if (escribirEnDisco) {
    fs.mkdirSync(path.dirname(destino), { recursive: true });
    fs.writeFileSync(destino, archivo.contenido, 'utf-8');
    console.log(`✅ [Mita CLI] Archivo creado: ${archivo.ruta}`);
  } else {
    console.log(`📄 [Dry-Run] ${archivo.ruta}\n${archivo.contenido}`);
  }
});
