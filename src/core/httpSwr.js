// @ts-check
import { crearEstadoLocal } from './signals.js';

/**
 * 🔄 Consulta SWR (Stale-While-Revalidate) + Mutación Optimista con Rollback Automático (v2.11.0).
 * Muestra instantáneamente el último valor cacheado mientras revalida en segundo plano.
 * @template T
 * @param {Object} opciones
 * @param {{ get: (ruta: string, ops?: Record<string, any>) => Promise<any> }} opciones.cliente
 * @param {string | (() => string)} opciones.ruta
 * @param {string} [opciones.nombre='consulta-swr']
 * @param {T | null} [opciones.valorInicial=null]
 * @param {number} [opciones.staleMs=15000]
 * @param {number} [opciones.reintentos=1]
 */
export function crearConsultaSWR({
  cliente,
  ruta,
  nombre = 'consulta-swr',
  valorInicial = null,
  staleMs = 15000,
  reintentos = 1
}) {
  const estado = crearEstadoLocal(
    { datos: valorInicial, cargando: false, revalidando: false, error: null, esStale: false, actualizadoEn: 0 },
    { nombre }
  );

  const revalidar = async ({ forzar = false } = {}) => {
    const actual = estado.get();
    const ahora = Date.now();
    const tieneDatos = actual.datos !== null && actual.datos !== undefined;
    if (!forzar && tieneDatos && actual.actualizadoEn > 0 && ahora - actual.actualizadoEn < staleMs) {
      return actual.datos;
    }
    estado.patch({
      cargando: !tieneDatos,
      revalidando: tieneDatos,
      esStale: tieneDatos,
      error: null
    });
    try {
      const url = typeof ruta === 'function' ? ruta() : ruta;
      const frescos = await cliente.get(url, { omitirCache: true, reintentos });
      estado.patch({
        datos: frescos,
        cargando: false,
        revalidando: false,
        esStale: false,
        error: null,
        actualizadoEn: Date.now()
      });
      return frescos;
    } catch (err) {
      estado.patch({
        cargando: false,
        revalidando: false,
        error: err instanceof Error ? err.message : String(err)
      });
      return null;
    }
  };

  /**
   * Aplica un cambio optimista inmediato en UI y revierte automáticamente si la petición al servidor falla.
   * @param {(anterior: T | null) => T} aplicarOptimistaFn
   * @param {() => Promise<T | void>} mutacionRemotaFn
   */
  const mutarOptimista = async (aplicarOptimistaFn, mutacionRemotaFn) => {
    const snapshotPrevio = estado.get().datos;
    const optimista = aplicarOptimistaFn(snapshotPrevio);
    estado.patch({ datos: optimista, error: null });
    try {
      const confirmado = await mutacionRemotaFn();
      if (confirmado !== undefined) {
        estado.patch({ datos: confirmado, actualizadoEn: Date.now(), esStale: false });
      }
      return { ok: true, datos: estado.get().datos };
    } catch (err) {
      estado.patch({
        datos: snapshotPrevio,
        error: err instanceof Error ? err.message : String(err)
      });
      return { ok: false, revertido: true, error: estado.get().error };
    }
  };

  return {
    estado,
    revalidar,
    mutarOptimista,
    limpiar: () => estado.destroy()
  };
}
