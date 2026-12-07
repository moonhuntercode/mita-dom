// @ts-check
import { reportarErrorMita } from './errorHub.js';

/**
 * 🚂 Kit Oficial Node.js + Express 5 para MitaDOM (`mita-dom/express` — v2.10.0).
 *
 * Conecta directamente Express 5 con repositorios `mita-dom/orm`, manejo estandarizado
 * de errores JSON (sin filtrar stacktrace en producción) y el endpoint híbrido `/api/v1/page`
 * que consume `crearNavegadorMita()` en el cliente.
 */

/**
 * Envuelve un handler async de Express propagando errores a `next(err)`.
 * @param {(req: any, res: any, next: any) => Promise<any>} fn
 */
function manejarAsync(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Genera rutas CRUD REST (`GET /`, `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id`)
 * sobre un `express.Router()` conectadas a un repositorio `crearRepositorioOrmMita()`.
 *
 * @param {Object} configuracion
 * @param {any} configuracion.router Instancia de `express.Router()` (o router compatible)
 * @param {any} configuracion.repositorio Repositorio creado con `crearRepositorioOrmMita()`
 * @param {string} [configuracion.rutaBase='/'] Prefijo de la entidad (ej. `'/anuncios'`)
 * @param {(req: any, accion: 'listar' | 'ver' | 'crear' | 'actualizar' | 'eliminar') => boolean | Promise<boolean>} [configuracion.verificarPermiso]
 * @param {(evento: { accion: string, registro: any, req: any }) => void | Promise<void>} [configuracion.alMutarse]
 * @returns {any} El mismo router con las 5 rutas CRUD registradas
 */
export function crearRouterCrudExpressMita({
  router,
  repositorio,
  rutaBase = '/',
  verificarPermiso = null,
  alMutarse = null
}) {
  if (!router || !repositorio) {
    throw new Error('[MitaDOM Express] crearRouterCrudExpressMita requiere { router, repositorio }.');
  }

  const base = rutaBase === '/' ? '' : `/${String(rutaBase).replace(/^\/+|\/+$/g, '')}`;
  const rutaColeccion = base || '/';
  const rutaItem = `${base}/:id`;

  const exigirPermiso = async (req, res, accion) => {
    if (typeof verificarPermiso !== 'function') return true;
    const permitido = await verificarPermiso(req, accion);
    if (!permitido) {
      res.status(403).json({
        error: `No tienes permiso para "${accion}" en ${repositorio.nombre}.`,
        codigo: 'MITA_EXPRESS_FORBIDDEN'
      });
      return false;
    }
    return true;
  };

  router.get(rutaColeccion, manejarAsync(async (req, res) => {
    if (!(await exigirPermiso(req, res, 'listar'))) return;
    const pagina = Number(req.query?.pagina || req.query?.page || 1);
    const limite = Number(req.query?.limite || req.query?.limit || 20);
    const resultado = await repositorio.listar({ pagina, limite });
    res.status(200).json({ entidad: repositorio.nombre, motor: repositorio.motor, ...resultado });
  }));

  router.get(rutaItem, manejarAsync(async (req, res) => {
    if (!(await exigirPermiso(req, res, 'ver'))) return;
    const item = await repositorio.buscarPorId(req.params.id);
    if (!item) {
      return res.status(404).json({ error: `Registro #${req.params.id} no encontrado.`, codigo: 'MITA_ORM_NOT_FOUND' });
    }
    return res.status(200).json({ item });
  }));

  router.post(rutaColeccion, manejarAsync(async (req, res) => {
    if (!(await exigirPermiso(req, res, 'crear'))) return;
    const item = await repositorio.crear(req.body || {});
    if (typeof alMutarse === 'function') await alMutarse({ accion: 'crear', registro: item, req });
    res.status(201).json({ item, mensaje: `Creado en ${repositorio.nombre}.` });
  }));

  router.patch(rutaItem, manejarAsync(async (req, res) => {
    if (!(await exigirPermiso(req, res, 'actualizar'))) return;
    const item = await repositorio.actualizar(req.params.id, req.body || {});
    if (typeof alMutarse === 'function') await alMutarse({ accion: 'actualizar', registro: item, req });
    res.status(200).json({ item, mensaje: `Actualizado en ${repositorio.nombre}.` });
  }));

  router.delete(rutaItem, manejarAsync(async (req, res) => {
    if (!(await exigirPermiso(req, res, 'eliminar'))) return;
    const resDel = await repositorio.eliminar(req.params.id);
    if (typeof alMutarse === 'function') await alMutarse({ accion: 'eliminar', registro: resDel, req });
    res.status(200).json({ ...resDel, mensaje: `Eliminado de ${repositorio.nombre}.` });
  }));

  return router;
}

/**
 * Middleware central de errores Express 5 compatible con `MITA_ORM_*` y `errorHub`.
 * @param {{ esProduccion?: boolean, alError?: (err: Error, req: any, status: number) => void }} [opciones={}]
 */
export function crearMiddlewareErroresExpressMita(opciones = {}) {
  const esProduccion = opciones.esProduccion ?? (typeof process !== 'undefined' && process.env?.NODE_ENV === 'production');

  return function middlewareErroresMita(err, req, res, _next) {
    const status = Number(err?.statusCode || err?.status) || 500;
    const codigo = String(err?.codigo || `MITA_EXPRESS_${status}`);
    const mensaje = status >= 500 && esProduccion
      ? 'Error interno del servidor. Intenta nuevamente.'
      : String(err?.message || 'Error inesperado en el servidor.');

    if (status >= 500) {
      reportarErrorMita({
        codigo,
        tipo: 'EXPRESS_SERVER_ERROR',
        componente: 'express',
        fase: `${req?.method || 'REQ'} ${req?.originalUrl || req?.url || '/'}`,
        error: err
      });
    }

    if (typeof opciones.alError === 'function') {
      opciones.alError(err, req, status);
    }

    res.status(status).json({
      error: mensaje,
      codigo,
      ...(esProduccion ? {} : { detalleTecnico: err?.stack || undefined })
    });
  };
}

/**
 * Crea un handler Express para `/api/v1/page?url=...` compatible 100% con `crearNavegadorMita()`.
 * @param {{ resolverVista: (url: string, req: any) => Promise<{ status?: number, title: string, mainHtml: string, initialState?: any }> }} configuracion
 */
export function crearHandlerPaginaHibridaExpressMita({ resolverVista }) {
  if (typeof resolverVista !== 'function') {
    throw new Error('[MitaDOM Express] crearHandlerPaginaHibridaExpressMita requiere resolverVista(url, req).');
  }

  return manejarAsync(async (req, res) => {
    const urlObjetivo = String(req.query?.url || '/');
    const vista = await resolverVista(urlObjetivo, req);
    const status = Number(vista?.status) || 200;
    res.setHeader('Cache-Control', 'no-store');
    res.status(status).json({
      url: urlObjetivo,
      status,
      title: vista?.title || '',
      mainHtml: vista?.mainHtml || '',
      initialState: vista?.initialState ?? null
    });
  });
}
