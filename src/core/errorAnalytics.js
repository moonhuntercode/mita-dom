// @ts-check

/**
 * 📊 Analítica de Mejora Continua para `mita-dom` (`v2.10.0`).
 * Calcula métricas de errores propios, ruido de extensiones filtrado y recomendaciones automáticas.
 */

/**
 * Construye el reporte de analítica a partir del estado interno de `errorHub`.
 * @param {{ historial: Array<any>, totalReportados: number, totalRuidoExtensionesIgnorado: number }} estadoHub
 */
export function construirAnaliticaMejoraMita(estadoHub) {
  /** @type {Record<string, number>} */
  const porCodigo = {};
  /** @type {Record<string, number>} */
  const porComponente = {};
  /** @type {Record<string, number>} */
  const porFase = {};

  for (const item of estadoHub.historial) {
    porCodigo[item.codigo] = (porCodigo[item.codigo] || 0) + 1;
    porComponente[item.componente] = (porComponente[item.componente] || 0) + 1;
    porFase[item.fase] = (porFase[item.fase] || 0) + 1;
  }

  const topErrores = Object.entries(porCodigo)
    .map(([codigo, total]) => ({ codigo, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const totalProcesados = estadoHub.totalReportados;
  const ruido = estadoHub.totalRuidoExtensionesIgnorado;
  const tasaRuidoFiltradoPct = totalProcesados > 0 ? Math.round((ruido / totalProcesados) * 100) : 0;

  /** @type {Array<string>} */
  const recomendaciones = [];
  if ((porCodigo.MITA_SIGNAL_ERROR || 0) > 0) {
    recomendaciones.push('Hay errores en suscriptores de Signal: usa `validar` en crearEstadoLocal y acceso opcional (?.).');
  }
  if ((porCodigo.MITA_HTTP_HTML_INESPERADO || 0) > 0) {
    recomendaciones.push('Se recibieron respuestas HTML inesperadas en APIs JSON: revisa prefijos /api/v1 y rutas del servidor.');
  }
  if ((porCodigo.MITA_HTTP_NETWORK_ERROR || 0) > 0) {
    recomendaciones.push('Errores de conectividad detectados: verifica el circuit breaker offline y modo Local↔VPS.');
  }
  if (recomendaciones.length === 0) {
    recomendaciones.push('Salud óptima: 0 errores propios críticos acumulados en la sesión actual.');
  }

  return {
    generadoEn: new Date().toISOString(),
    totalEventosProcesados: totalProcesados,
    erroresPropiosCapturados: estadoHub.historial.length,
    ruidoExtensionesFiltrado: ruido,
    tasaRuidoFiltradoPct,
    porCodigo,
    porComponente,
    porFase,
    topErrores,
    recomendacionesParaMitaDom: recomendaciones
  };
}
