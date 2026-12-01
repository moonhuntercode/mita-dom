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
