import test from 'node:test';
import assert from 'node:assert/strict';
import {
  crearClienteHttpMita,
  crearConsultaReactiva,
  configurarControlDeErroresMita,
  reiniciarControlDeErroresMita
} from '../src/index.js';

function crearRespuestaMock({ ok = true, status = 200, contentType = 'application/json', body = '{}' }) {
  return {
    ok,
    status,
    headers: { get: (k) => (k.toLowerCase() === 'content-type' ? contentType : null) },
    text: async () => body
  };
}

test('P1.4: detecta HTML inesperado en respuesta 200 OK y lanza MITA_HTTP_HTML_INESPERADO', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });

  const cliente = crearClienteHttpMita({
    fetchImpl: async () => crearRespuestaMock({
      ok: true,
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: '<!doctype html><html><body>Fallback SSR</body></html>'
    })
  });

  await assert.rejects(
    () => cliente.get('/ops/hosting-status'),
    (err) => err.codigo === 'MITA_HTTP_HTML_INESPERADO' && /\/api\/v1/i.test(err.message)
  );
  reiniciarControlDeErroresMita();
});

test('P1.4: deduplica GET simultáneos, activa circuit breaker offline y alterna resolverOrigenBase (Local ↔ VPS)', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });

  let llamadas = 0;
  let origenActual = 'http://localhost:3000';
  let fallarRed = false;

  const cliente = crearClienteHttpMita({
    resolverOrigenBase: () => origenActual,
    esperaSinConexionMs: 5000,
    fetchImpl: async (url) => {
      llamadas += 1;
      if (fallarRed) throw new TypeError('Failed to fetch (ERR_CONNECTION_REFUSED)');
      await new Promise((r) => setTimeout(r, 15));
      return crearRespuestaMock({ body: JSON.stringify({ origen: url }) });
    }
  });

  // 2 GET simultáneos -> 1 sola llamada real a fetch
  const [r1, r2] = await Promise.all([cliente.get('/api/v1/anuncios'), cliente.get('/api/v1/anuncios')]);
  assert.equal(llamadas, 1);
  assert.equal(r1.origen, 'http://localhost:3000/api/v1/anuncios');
  assert.deepEqual(r1, r2);

  // Cambiar a VPS dinámicamente
  origenActual = 'https://buscaenpotosi.info.bo';
  const rVps = await cliente.get('/api/v1/anuncios');
  assert.equal(rVps.origen, 'https://buscaenpotosi.info.bo/api/v1/anuncios');

  // Error de red abre circuit breaker y evita llamadas redundantes
  fallarRed = true;
  await assert.rejects(() => cliente.get('/api/v1/salud'), (err) => err.codigo === 'MITA_HTTP_NETWORK_ERROR');
  assert.equal(cliente.estaCircuitoAbierto(), true);
  const llamadasAntes = llamadas;
  await assert.rejects(() => cliente.get('/api/v1/salud'), (err) => err.codigo === 'MITA_HTTP_CIRCUIT_OPEN');
  assert.equal(llamadas, llamadasAntes, 'Circuit breaker debe frenar la cascada de red');

  cliente.limpiarCache();
  assert.equal(cliente.estaCircuitoAbierto(), false);
  reiniciarControlDeErroresMita();
});

test('P1.4: crearConsultaReactiva cancela la petición anterior vía AbortController', async () => {
  let abortadas = 0;
  let turno = 0;
  const cliente = crearClienteHttpMita({
    fetchImpl: (url, opts) => new Promise((resolve, reject) => {
      turno += 1;
      const miTurno = turno;
      opts?.signal?.addEventListener('abort', () => {
        abortadas += 1;
        reject(Object.assign(new Error('Aborted'), { name: 'AbortError' }));
      });
      setTimeout(() => {
        if (!opts?.signal?.aborted) {
          resolve(crearRespuestaMock({ body: JSON.stringify({ turno: miTurno, url }) }));
        }
      }, miTurno === 1 ? 60 : 10);
    })
  });

  const consulta = crearConsultaReactiva({ cliente, nombre: 'test:anuncios', ruta: '/api/v1/anuncios' });
  const p1 = consulta.recargar();
  const p2 = consulta.recargar();
  await Promise.all([p1, p2]);

  assert.equal(abortadas, 1);
  assert.equal(consulta.estado.get().datos.turno, 2);
  assert.equal(consulta.estado.get().cargando, false);
  consulta.limpiar();
});
