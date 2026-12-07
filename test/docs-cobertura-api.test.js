import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as MitaDom from '../src/index.js';

test('Automatización Documental: 100% de los exports de src/index.js aparecen en AUTO_API_REFERENCIA.md', () => {
  const autoApiPath = path.resolve('docs/referencia/AUTO_API_REFERENCIA.md');
  assert.ok(fs.existsSync(autoApiPath), 'Debe existir docs/referencia/AUTO_API_REFERENCIA.md');
  const contenido = fs.readFileSync(autoApiPath, 'utf8');

  const simbolosPublicos = Object.keys(MitaDom);
  assert.ok(simbolosPublicos.length >= 60, `Se esperaban >= 60 exports públicos, se hallaron ${simbolosPublicos.length}`);

  const faltantes = simbolosPublicos.filter((simbolo) => !contenido.includes(`\`${simbolo}\``));
  assert.deepEqual(
    faltantes,
    [],
    `Faltan símbolos públicos en AUTO_API_REFERENCIA.md (ejecuta npm run docs:auto): ${faltantes.join(', ')}`
  );
});

test('Referencia Modular estilo react.dev/reference: existen las 5 guías REF_* con fichas profundas', () => {
  const verificaciones = [
    {
      archivo: 'docs/referencia/REF_OVERVIEW_MITADOM.md',
      palabras: ['Overview', 'npm run docs:auto', 'sinRastrear', 'test/docs-cobertura-api.test.js']
    },
    {
      archivo: 'docs/referencia/REF_SIGNALS_Y_HOOKS.md',
      palabras: ['sinRastrear', '¿Por qué se creó?', '¿Para qué sirve?', 'crearEstadoLocal', 'crearMemoAsincrono']
    },
    {
      archivo: 'docs/referencia/REF_COMPONENTES_CICLO_Y_DIRECTIVAS.md',
      palabras: ['MitaElement', 'alCrear', 'mita-client', 'mita-server', 'data-mita-on-click', '<mita-outlet>']
    },
    {
      archivo: 'docs/referencia/REF_CLIENT_SERVER_Y_STATIC_APIS.md',
      palabras: ['hidratarSegunEstrategia', 'hidratarConsultaUnaVez', 'renderizarStreamSSR', 'crearGuardiaTresCapas', 'validarSiguienteRutaSegura', 'resolverManifiestoVite', 'crearCacheISR']
    },
    {
      archivo: 'docs/referencia/REF_RULES_LINTS_DEVTOOLS_Y_LEGACY.md',
      palabras: ['Rules of MitaDOM', 'Legacy APIs', '<mita-devtools>', 'emitirDiagnosticoAgente', 'npm run release:check']
    }
  ];

  for (const v of verificaciones) {
    const abs = path.resolve(v.archivo);
    assert.ok(fs.existsSync(abs), `Falta página de referencia: ${v.archivo}`);
    const texto = fs.readFileSync(abs, 'utf8');
    for (const palabra of v.palabras) {
      assert.ok(texto.includes(palabra), `Falta "${palabra}" en ${v.archivo}`);
    }
  }
});

test('Calidad Documental Anti-WIP: ningún archivo .md en docs/ puede contener "Work in Progress" ni ser un stub vacío', () => {
  const docsDir = path.resolve('docs');
  const recolectarMd = (dir) => {
    const lista = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) lista.push(...recolectarMd(full));
      else if (entry.name.endsWith('.md')) lista.push(full);
    }
    return lista;
  };

  const archivosMd = recolectarMd(docsDir);
  assert.ok(archivosMd.length >= 40, `Se esperaban >= 40 archivos .md en docs/, hallados: ${archivosMd.length}`);

  const conWip = [];
  const muyCortos = [];
  for (const archivo of archivosMd) {
    const contenido = fs.readFileSync(archivo, 'utf8');
    const rel = path.relative(docsDir, archivo);
    if (/work in progress/i.test(contenido)) {
      conWip.push(rel);
    }
    if (contenido.trim().length < 400) {
      muyCortos.push(`${rel} (${contenido.trim().length} chars)`);
    }
  }

  assert.deepEqual(conWip, [], `Documentos todavía con "Work in Progress": ${conWip.join(', ')}`);
  assert.deepEqual(muyCortos, [], `Documentos demasiado cortos (< 400 chars): ${muyCortos.join(', ')}`);
});

test('Planificación Priorizada v2.10 -> v3.0 y Guía Canónica de 8 Primitivas existen y están completas en docs/', () => {
  const planPath = path.resolve('docs/referencia/PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md');
  const guiaPath = path.resolve('docs/aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md');
  const roadmapPath = path.resolve('docs/referencia/ROADMAP_V3.md');

  assert.ok(fs.existsSync(planPath), 'Debe existir PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md');
  assert.ok(fs.existsSync(guiaPath), 'Debe existir GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md');

  const plan = fs.readFileSync(planPath, 'utf8');
  for (const token of ['P0.1', 'P1.4', 'P2.1', 'P3.1', 'content-script-start.js', 'MTTD', 'TVE', 'npm run qa']) {
    assert.ok(plan.includes(token), `Falta "${token}" en PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md`);
  }

  const guia = fs.readFileSync(guiaPath, 'utf8');
  for (const token of ['Núcleo Dorado', 'crearEstadoLocal', 'mostrarSi', 'Glosario Técnico Completo', 'Anti-Banner', 'Circuit Breaker']) {
    assert.ok(guia.includes(token), `Falta "${token}" en GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md`);
  }

  const roadmap = fs.readFileSync(roadmapPath, 'utf8');
  assert.ok(roadmap.includes('PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md'), 'ROADMAP_V3.md debe enlazar al plan priorizado');
});
