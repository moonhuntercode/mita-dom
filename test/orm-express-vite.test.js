import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  crearRepositorioOrmMita,
  crearAdaptadorSequelizeMita,
  crearAdaptadorPrismaMita,
  crearRouterCrudExpressMita,
  crearMiddlewareErroresExpressMita,
  crearHandlerPaginaHibridaExpressMita,
  mitaVitePlugin,
  configurarControlDeErroresMita,
  reiniciarControlDeErroresMita
} from '../src/index.js';

test('ORM: crearRepositorioOrmMita valida, previene Mass Assignment, exige unicidad (409), pagina y maneja 404', async () => {
  const repo = crearRepositorioOrmMita({
    nombre: 'anuncios',
    camposPermitidos: ['titulo', 'slug', 'precio'],
    camposUnicos: ['slug'],
    validar: (d, modo) => {
      if (modo === 'crear' && (!d.titulo || d.titulo.length < 4)) return 'Título demasiado corto.';
      return true;
    },
    datosIniciales: [{ id: 1, titulo: 'Alquiler Centro', slug: 'alquiler-centro', precio: 1200 }]
  });

  // Anti Mass-Assignment: ignora campo rolAdmin inyectado
  const creado = await repo.crear({ titulo: 'Servicio Eléctrico', slug: 'servicio-electrico', precio: 150, rolAdmin: true });
  assert.equal(creado.titulo, 'Servicio Eléctrico');
  assert.equal(creado.rolAdmin, undefined);

  // Unicidad -> 409 MITA_ORM_CONFLICT
  await assert.rejects(
    () => repo.crear({ titulo: 'Duplicado', slug: 'servicio-electrico', precio: 50 }),
    (err) => err.codigo === 'MITA_ORM_CONFLICT' && err.statusCode === 409
  );

  // Validación -> 400 MITA_ORM_VALIDATION
  await assert.rejects(
    () => repo.crear({ titulo: 'No', slug: 'corto' }),
    (err) => err.codigo === 'MITA_ORM_VALIDATION' && err.statusCode === 400
  );

  // Paginación
  const pag = await repo.listar({ pagina: 1, limite: 1 });
  assert.equal(pag.items.length, 1);
  assert.equal(pag.total, 2);
  assert.equal(pag.totalPaginas, 2);

  // Actualizar y Eliminar
  const act = await repo.actualizar(creado.id, { precio: 180 });
  assert.equal(act.precio, 180);
  const del = await repo.eliminar(creado.id);
  assert.equal(del.eliminado, true);

  // Eliminar inexistente -> 404 MITA_ORM_NOT_FOUND
  await assert.rejects(
    () => repo.eliminar(9999),
    (err) => err.codigo === 'MITA_ORM_NOT_FOUND' && err.statusCode === 404
  );
});

test('ORM: adaptadores Sequelize y Prisma ejecutan CRUD estándar sobre mocks', async () => {
  const filasSeq = [{ id: 10, nombre: 'Potosí' }];
  const seqModelMock = {
    findAll: async () => filasSeq,
    count: async () => filasSeq.length,
    findByPk: async (id) => filasSeq.find((f) => f.id === id) || null,
    findOne: async () => null,
    create: async (d) => ({ toJSON: () => ({ id: 11, ...d }) }),
    destroy: async () => 1
  };
  const repoSeq = crearRepositorioOrmMita({ nombre: 'ciudades', adaptador: crearAdaptadorSequelizeMita(seqModelMock) });
  assert.equal(repoSeq.motor, 'sequelize');
  const nuevoSeq = await repoSeq.crear({ nombre: 'Uyuni' });
  assert.equal(nuevoSeq.id, 11);

  const prismaMock = {
    findMany: async () => [{ id: 1, nombre: 'Tupiza' }],
    count: async () => 1,
    findUnique: async ({ where }) => (where.id === 1 ? { id: 1, nombre: 'Tupiza' } : null),
    findFirst: async () => null,
    create: async ({ data }) => ({ id: 2, ...data }),
    update: async ({ where, data }) => ({ id: where.id, ...data }),
    delete: async () => ({ id: 1 })
  };
  const repoPrisma = crearRepositorioOrmMita({ nombre: 'municipios', adaptador: crearAdaptadorPrismaMita(prismaMock) });
  assert.equal(repoPrisma.motor, 'prisma');
  const editadoPrisma = await repoPrisma.actualizar(1, { nombre: 'Tupiza Centro' });
  assert.equal(editadoPrisma.nombre, 'Tupiza Centro');
});

test('Express 5: crearRouterCrudExpressMita, middleware de errores y handler híbrido /api/v1/page', async () => {
  reiniciarControlDeErroresMita();
  configurarControlDeErroresMita({ mostrarEnConsola: false });

  const rutas = new Map();
  const fakeRouter = {
    get: (p, h) => rutas.set(`GET ${p}`, h),
    post: (p, h) => rutas.set(`POST ${p}`, h),
    patch: (p, h) => rutas.set(`PATCH ${p}`, h),
    delete: (p, h) => rutas.set(`DELETE ${p}`, h)
  };
  const repo = crearRepositorioOrmMita({
    nombre: 'items',
    camposPermitidos: ['nombre'],
    datosIniciales: [{ id: 1, nombre: 'Inicial' }]
  });

  crearRouterCrudExpressMita({
    router: fakeRouter,
    repositorio: repo,
    rutaBase: '/items',
    verificarPermiso: (req, accion) => (accion === 'eliminar' ? Boolean(req.esAdmin) : true)
  });

  const ejecutarRuta = async (clave, req = {}) => {
    let status = 200;
    let body = null;
    let errCapturado = null;
    const res = {
      headers: {},
      setHeader(k, v) { this.headers[k] = v; },
      status(s) { status = s; return this; },
      json(b) { body = b; return this; }
    };
    const handler = rutas.get(clave);
    await new Promise((resolve) => {
      handler(req, res, (err) => { errCapturado = err; resolve(); });
      setTimeout(resolve, 10);
    });
    return { status, body, errCapturado };
  };

  // GET lista
  const listRes = await ejecutarRuta('GET /items', { query: { pagina: '1', limite: '10' } });
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.items.length, 1);

  // DELETE sin permiso admin -> 403
  const forbidRes = await ejecutarRuta('DELETE /items/:id', { params: { id: 1 }, esAdmin: false });
  assert.equal(forbidRes.status, 403);
  assert.equal(forbidRes.body.codigo, 'MITA_EXPRESS_FORBIDDEN');

  // Middleware de errores oculta stack en producción
  const errMw = crearMiddlewareErroresExpressMita({ esProduccion: true });
  let errStatus = 0;
  let errBody = null;
  errMw(new Error('Fallo secreto DB'), { method: 'GET', url: '/x' }, {
    status(s) { errStatus = s; return this; },
    json(b) { errBody = b; return this; }
  }, () => {});
  assert.equal(errStatus, 500);
  assert.equal(errBody.detalleTecnico, undefined);

  // Handler página híbrida /api/v1/page
  const pageHandler = crearHandlerPaginaHibridaExpressMita({
    resolverVista: async (url) => ({ status: 200, title: `Vista ${url}`, mainHtml: '<main>OK</main>' })
  });
  let pageBody = null;
  await new Promise((resolve) => {
    pageHandler({ query: { url: '/admin' } }, {
      setHeader() {},
      status() { return this; },
      json(b) { pageBody = b; resolve(); }
    }, resolve);
  });
  assert.equal(pageBody.title, 'Vista /admin');
  assert.equal(pageBody.mainHtml, '<main>OK</main>');
  reiniciarControlDeErroresMita();
});

test('Vite: mitaVitePlugin inyecta aliases, dispara HMR en .html y bloquea clases Anti-AdBlocker en modo estricto', () => {
  const plugin = mitaVitePlugin({ raiz: '/app', auditarAdBlock: true, modoEstrictoAdBlock: true });
  const cfg = plugin.config();
  assert.equal(cfg.resolve.alias['@shared'], '/app/src/shared');
  assert.equal(cfg.resolve.alias['@styles'], '/app/src/styles');

  let wsEvento = null;
  plugin.handleHotUpdate({
    file: '/app/src/vista.html',
    server: { ws: { send: (ev) => { wsEvento = ev; } } },
    modules: ['m1']
  });
  assert.equal(wsEvento.type, 'full-reload');

  assert.throws(
    () => plugin.transform('<article class="ad-card">Hola</article>', '/app/src/card.html'),
    /Clases bloqueables por AdBlocker/
  );
  assert.equal(plugin.transform('<article class="listing-card">Hola</article>', '/app/src/card.html'), null);

  // Verificar techo <= 300 líneas en los 3 módulos fullstack
  for (const rel of ['src/core/ormBridge.js', 'src/core/expressKit.js', 'src/plugins/vite.js']) {
    const lineas = fs.readFileSync(path.resolve(rel), 'utf8').split(/\r?\n/).length;
    assert.ok(lineas <= 300, `${rel} tiene ${lineas} líneas (máximo 300).`);
  }
});
