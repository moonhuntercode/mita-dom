// @ts-check

/**
 * 🗄️ Puente ORM y Repositorio Dual (MySQL/PostgreSQL ↔ Memoria) — `mita-dom/orm` (v2.10.0).
 *
 * Permite escribir repositorios de negocio una sola vez con validación, unicidad,
 * paginación segura y errores estandarizados (`MITA_ORM_VALIDATION`, `MITA_ORM_NOT_FOUND`,
 * `MITA_ORM_CONFLICT`), corriendo en memoria en tests (0 setup) y en Sequelize/Prisma en producción.
 */

/**
 * Crea un error tipado de capa ORM con `codigo` y `statusCode` HTTP.
 * @param {string} codigo
 * @param {string} mensaje
 * @param {number} statusCode
 */
function crearErrorOrm(codigo, mensaje, statusCode) {
  return Object.assign(new Error(mensaje), { codigo, statusCode });
}

/**
 * Filtra un objeto dejando solo las claves permitidas (evita Mass Assignment).
 * @param {Record<string, any>} datos
 * @param {Array<string> | null | undefined} camposPermitidos
 */
function sanitizarCampos(datos, camposPermitidos) {
  if (!Array.isArray(camposPermitidos) || camposPermitidos.length === 0) {
    return { ...(datos || {}) };
  }
  /** @type {Record<string, any>} */
  const limpio = {};
  for (const campo of camposPermitidos) {
    if (datos && Object.prototype.hasOwnProperty.call(datos, campo)) {
      limpio[campo] = datos[campo];
    }
  }
  return limpio;
}

/**
 * Adaptador 1-línea para modelos de Sequelize ORM (MySQL / PostgreSQL / SQLite).
 * @param {any} ModeloSequelize Modelo retornado por `sequelize.define(...)`
 */
export function crearAdaptadorSequelizeMita(ModeloSequelize) {
  return {
    motor: 'sequelize',
    async listar({ filtro = {}, limite = 50, salto = 0 } = {}) {
      const filas = await ModeloSequelize.findAll({ where: filtro, limit: limite, offset: salto, raw: true });
      return filas;
    },
    async contar(filtro = {}) {
      return Number(await ModeloSequelize.count({ where: filtro }));
    },
    async buscarPorId(id) {
      return (await ModeloSequelize.findByPk(id, { raw: true })) || null;
    },
    async buscarUno(filtro) {
      return (await ModeloSequelize.findOne({ where: filtro, raw: true })) || null;
    },
    async crear(datos) {
      const creado = await ModeloSequelize.create(datos);
      return typeof creado.toJSON === 'function' ? creado.toJSON() : creado;
    },
    async actualizar(id, cambios) {
      const instancia = await ModeloSequelize.findByPk(id);
      if (!instancia) return null;
      await instancia.update(cambios);
      return typeof instancia.toJSON === 'function' ? instancia.toJSON() : instancia;
    },
    async eliminar(id) {
      const borrados = await ModeloSequelize.destroy({ where: { id } });
      return Number(borrados) > 0;
    }
  };
}

/**
 * Adaptador 1-línea para delegados de Prisma Client (`prisma.anuncio`, `prisma.usuario`, etc.).
 * @param {any} modeloPrisma Delegado de tabla Prisma
 */
export function crearAdaptadorPrismaMita(modeloPrisma) {
  return {
    motor: 'prisma',
    async listar({ filtro = {}, limite = 50, salto = 0 } = {}) {
      return modeloPrisma.findMany({ where: filtro, take: limite, skip: salto });
    },
    async contar(filtro = {}) {
      return Number(await modeloPrisma.count({ where: filtro }));
    },
    async buscarPorId(id) {
      return (await modeloPrisma.findUnique({ where: { id } })) || null;
    },
    async buscarUno(filtro) {
      return (await modeloPrisma.findFirst({ where: filtro })) || null;
    },
    async crear(datos) {
      return modeloPrisma.create({ data: datos });
    },
    async actualizar(id, cambios) {
      const existe = await modeloPrisma.findUnique({ where: { id } });
      if (!existe) return null;
      return modeloPrisma.update({ where: { id }, data: cambios });
    },
    async eliminar(id) {
      const existe = await modeloPrisma.findUnique({ where: { id } });
      if (!existe) return false;
      await modeloPrisma.delete({ where: { id } });
      return true;
    }
  };
}

/**
 * Crea un adaptador en memoria con secuencia autoincremental (ideal para tests unitarios y prototipos).
 * @param {Array<Record<string, any>>} [datosIniciales=[]]
 */
function crearAdaptadorMemoria(datosIniciales = []) {
  let seq = 1;
  /** @type {Array<Record<string, any>>} */
  const filas = datosIniciales.map((item) => {
    const id = item.id ?? seq++;
    if (typeof id === 'number' && id >= seq) seq = id + 1;
    const ahora = new Date().toISOString();
    return { id, createdAt: ahora, updatedAt: ahora, ...item };
  });

  const coincide = (fila, filtro = {}) =>
    Object.entries(filtro || {}).every(([k, v]) => v === undefined || fila[k] === v);

  return {
    motor: 'memory',
    async listar({ filtro = {}, limite = 50, salto = 0 } = {}) {
      return filas.filter((f) => coincide(f, filtro)).slice(salto, salto + limite).map((f) => ({ ...f }));
    },
    async contar(filtro = {}) {
      return filas.filter((f) => coincide(f, filtro)).length;
    },
    async buscarPorId(id) {
      const encontrado = filas.find((f) => String(f.id) === String(id));
      return encontrado ? { ...encontrado } : null;
    },
    async buscarUno(filtro) {
      const encontrado = filas.find((f) => coincide(f, filtro));
      return encontrado ? { ...encontrado } : null;
    },
    async crear(datos) {
      const ahora = new Date().toISOString();
      const nuevo = { id: seq++, ...datos, createdAt: ahora, updatedAt: ahora };
      filas.push(nuevo);
      return { ...nuevo };
    },
    async actualizar(id, cambios) {
      const idx = filas.findIndex((f) => String(f.id) === String(id));
      if (idx === -1) return null;
      filas[idx] = { ...filas[idx], ...cambios, updatedAt: new Date().toISOString() };
      return { ...filas[idx] };
    },
    async eliminar(id) {
      const antes = filas.length;
      const idx = filas.findIndex((f) => String(f.id) === String(id));
      if (idx !== -1) filas.splice(idx, 1);
      return filas.length < antes;
    }
  };
}

/**
 * Crea un Repositorio ORM agnóstico (Sequelize, Prisma o Memoria) con validación, unicidad y paginación.
 * @param {Object} opciones
 * @param {string} opciones.nombre Nombre de la entidad (ej. `'anuncios'`)
 * @param {Array<string>} [opciones.camposPermitidos] Lista blanca de columnas editables (anti Mass-Assignment)
 * @param {Array<string>} [opciones.camposUnicos] Columnas que no pueden duplicarse (lanza `409 MITA_ORM_CONFLICT`)
 * @param {(datos: Record<string, any>, modo: 'crear' | 'actualizar') => boolean | string | Array<string>} [opciones.validar]
 * @param {any} [opciones.adaptador=null] Adaptador (`crearAdaptadorSequelizeMita`, `crearAdaptadorPrismaMita` o `null` para Memoria)
 * @param {Array<Record<string, any>>} [opciones.datosIniciales=[]] Semilla inicial cuando usa Memoria
 */
export function crearRepositorioOrmMita(opciones) {
  const {
    nombre = 'entidad',
    camposPermitidos = [],
    camposUnicos = [],
    validar = null,
    adaptador = null,
    datosIniciales = []
  } = opciones || {};

  const driver = adaptador || crearAdaptadorMemoria(datosIniciales);

  const verificarValidacion = (datos, modo) => {
    if (typeof validar !== 'function') return;
    const res = validar(datos, modo);
    if (res === false) {
      throw crearErrorOrm('MITA_ORM_VALIDATION', `Datos inválidos al ${modo} en "${nombre}".`, 400);
    }
    if (typeof res === 'string' && res.trim()) {
      throw crearErrorOrm('MITA_ORM_VALIDATION', res, 400);
    }
    if (Array.isArray(res) && res.length > 0) {
      throw crearErrorOrm('MITA_ORM_VALIDATION', res[0], 400);
    }
  };

  const verificarUnicidad = async (datos, idIgnorado = null) => {
    for (const campo of camposUnicos) {
      if (datos[campo] === undefined || datos[campo] === null || datos[campo] === '') continue;
      const existente = await driver.buscarUno({ [campo]: datos[campo] });
      if (existente && String(existente.id) !== String(idIgnorado)) {
        throw crearErrorOrm('MITA_ORM_CONFLICT', `Ya existe un registro en "${nombre}" con ${campo}="${datos[campo]}".`, 409);
      }
    }
  };

  return {
    nombre,
    motor: driver.motor || 'custom',
    async listar({ filtro = {}, pagina = 1, limite = 20 } = {}) {
      const lim = Math.min(100, Math.max(1, Number(limite) || 20));
      const pag = Math.max(1, Number(pagina) || 1);
      const salto = (pag - 1) * lim;
      const [items, total] = await Promise.all([
        driver.listar({ filtro, limite: lim, salto }),
        driver.contar(filtro)
      ]);
      return { items, total, pagina: pag, limite: lim, totalPaginas: Math.max(1, Math.ceil(total / lim)) };
    },
    async buscarPorId(id) {
      return driver.buscarPorId(id);
    },
    async crear(datosCrudos) {
      const limpio = sanitizarCampos(datosCrudos, camposPermitidos);
      verificarValidacion(limpio, 'crear');
      await verificarUnicidad(limpio);
      return driver.crear(limpio);
    },
    async actualizar(id, cambiosCrudos) {
      const limpio = sanitizarCampos(cambiosCrudos, camposPermitidos);
      verificarValidacion(limpio, 'actualizar');
      await verificarUnicidad(limpio, id);
      const actualizado = await driver.actualizar(id, limpio);
      if (!actualizado) {
        throw crearErrorOrm('MITA_ORM_NOT_FOUND', `Registro #${id} no encontrado en "${nombre}".`, 404);
      }
      return actualizado;
    },
    async eliminar(id) {
      const ok = await driver.eliminar(id);
      if (!ok) {
        throw crearErrorOrm('MITA_ORM_NOT_FOUND', `Registro #${id} no encontrado en "${nombre}".`, 404);
      }
      return { eliminado: true, id };
    }
  };
}
