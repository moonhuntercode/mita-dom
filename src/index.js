// @ts-check
/**
 * mita-dom - Librería Principal
 */

// 1. Motor Lógico (Signals, Router, Resources, Components)
export { MitaElement } from './core/mitaElement.js';
export {
  Signal,
  SignalDerivado,
  crearEstadoGlobal,
  crearEstadoLocal,
  crearEstadoCalculado,
  crearEfecto,
  sinRastrear,
  crearEstadoCompartido,
  obtenerEstadoCompartido,
  listarEstadosCompartidos,
  eliminarEstadoCompartido
} from './core/signals.js';
export {
  MITA_ERROR_EVENT,
  clasificarOrigenError,
  configurarControlDeErroresMita,
  suscribirErroresMita,
  reportarErrorMita,
  obtenerHistorialErroresMita,
  obtenerAnaliticaMejoraMita,
  limpiarHistorialErroresMita,
  reiniciarControlDeErroresMita
} from './core/errorHub.js';
export { renderCondicional, vincularTexto } from './core/render.js';
export { renderizarLista } from './core/renderLista.js';
export { extraerDatosFormulario } from './core/elementHelpers.js';
export { crearClienteHttpMita, crearConsultaReactiva, crearConsultaSWR } from './core/httpClient.js';
export {
  h,
  fragmento,
  reemplazarHijos,
  actualizarTexto,
  montarRaiz,
  establecerHtmlSeguro,
  crearAmbitoDom,
  conAmbitoDom,
  crearArbolVNode,
  materializarVNode,
  renderizarVNodeAString,
  esSignalReactivo,
  escaparHtmlSeguro,
  registrarLimpiezaDom
} from './core/domGranular.js';
export {
  crearSenalDag,
  signal,
  crearComputadoDag,
  computed,
  crearEfectoDag,
  effect,
  agruparActualizaciones,
  batch,
  programarMicrotarea
} from './core/signalsDag.js';
export {
  marcarIslaSSR,
  hidratarConCursor,
  hidratarIslaDiferida,
  iniciarIslasAutomaticas
} from './core/hydrationCursor.js';
export { crearNavegadorMita, habilitarPrefetchEnlaces } from './core/router/ssrBridge.js';
export {
  inspeccionarGrafoDag,
  ejecutarMiniBenchmarkDom,
  auditarBrechasProyectoMita
} from './core/betaLab.js';
export {
  ALTERNATIVAS_ANTI_ADBLOCK,
  REGEX_CLASES_BLOQUEABLES_ADBLOCK,
  auditarCodigoAntiAdBlocker,
  auditarAntiAdBlocker
} from './core/adBlockGuard.js';
export { rutaActual, navegarA } from './core/router.js';
export { crearRecurso } from './core/resource.js';
export { definirComponente } from './core/componentes.js';
export { MitaTween, Easings } from './core/mitaTween.js';
export { MitaAnim } from './core/mitaAnim.js';
export { MitaRouter } from './core/mitaRouter.js';
export {
  parsearRuta,
  resolverRuta,
  crearSearchParams,
  generarRuta,
  matchRuta,
  matchRutas,
  redirigir,
  respuestaDatos,
  crearErrorDeRuta,
  esErrorDeRuta,
  crearContextoRouter,
  crearCookie,
  crearAlmacenSesionCookie,
  crearAlmacenSesionMemoria,
  ejecutarCicloDeRuta,
  crearRouterDatos,
  crearRouterMemoria,
  crearRouterNavegador,
  crearRouterHash,
  crearManejadorEstatico,
  montarRouterEnContenedor,
  crearStubRutas,
  validarSiguienteRutaSegura,
  crearGuardiaTresCapas
} from './core/dataRouter.js';
export {
  escaparJsonParaHtml,
  esperarDatos,
  crearLimiteSuspense,
  diferirEnStream,
  esFragmentoStream,
  renderizarStreamSSR,
  leerStreamComoTexto,
  crearHeadPorPeticion,
  crearManejadorPeticionSSR,
  crearMiddlewareExpressSSR,
  leerDatosHidratacion,
  hidratarConsultaUnaVez,
  invalidarConsultaHidratada,
  invalidarTodasLasConsultasHidratadas,
  hidratarSegunEstrategia
} from './core/streamingSsr.js';
export {
  crearSnapshotDevtools,
  MitaDevtoolsPanel,
  montarDevtoolsMita
} from './core/devtoolsPanel.js';
export {
  renderizarAStringSSR,
  detectarDesajusteHidratacion,
  resolverManifiestoVite,
  generarLinksPrefetch,
  crearRespuestaSSE,
  crearClienteSSE,
  crearClienteWebSocket,
  definirComponenteServidor,
  serializarEstadoResumible,
  activarResumabilidadPorDelegacion,
  crearCacheLRU,
  crearCacheISR,
  calcularETag,
  aplicarETagAResponse,
  comprimirRespuestaHTTP,
  construirRutasDesdeMapaArchivos
} from './core/ssrInfraYRealtime.js';
export {
  computado,
  observar,
  observarEfecto,
  definirProps,
  definirEmits,
  proveer,
  inyectar,
  vincularModelo
} from './core/vueDx.js';
export { MitaMeta, renderizarVistaUniversal } from './core/ssr.js';
export {
  congelarProfundamenteInmutable,
  crearEstadoReactivoInmutable,
  leerEstadoInmutable,
  mutarEstadoConHistorial,
  obtenerHistorialDeMutaciones,
  renderizarSiSeCumpleCondicion,
  medirPresupuestoDeRenderizado,
  crearAmbitoConLimpiezaAutomatica,
  ejecutarSuiteVerificacionMita
} from './core/rustGuard.js';
export {
  obtenerUrlImagenCientifico,
  CIENTIFICOS_DEMO,
  pasarPropsAElemento,
  leerPropsDeElemento,
  renderizarVistaDiferida,
  crearFormularioReactivoConSignals
} from './core/propsYDefer.js';
export {
  CATALOGO_DIAGNOSTICOS_AGENTE,
  emitirDiagnosticoAgente,
  obtenerDiagnosticosAgente,
  limpiarDiagnosticosAgente,
  crearMemoAsincrono,
  crearEstadoVinculado,
  crearEstadoOptimistaConRollback,
  crearFuncionServidor,
  crearFuncionServidorEnVivo,
  ESTRATEGIAS_RENDER_MITA,
  definirEstrategiaRenderRuta,
  cambiarEstrategiaRender,
  obtenerMapaEstrategiasRender
} from './core/asyncGraph.js';

// Auto-definir componentes del framework
import { MitaRouter } from './core/mitaRouter.js';
if (typeof customElements !== 'undefined') {
  if (!customElements.get('mita-router')) {
    customElements.define('mita-router', MitaRouter);
  }
}

// 2. Utilidades de Seguridad, Moderación (Chat Anti-Spam), Filtración y Resiliencia
export { sanitizarTexto } from './seguridad.js';
export { mitaResult } from './utils/result.js';
export { crearControlSpam, filtrarColeccion } from './utils/chatGuard.js';
export { crearFormularioReusable, crearControladorAuth } from './utils/formBuilder.js';
export { crearGestorConsentimiento } from './utils/consentimiento.js';
export { simularComandoCliMita } from './utils/cliSimulator.js';
export {
  crearControladorCrudCategorias,
  crearControladorEstrategiaPorVista,
  crearGestorGamificacionLectura
} from './utils/crudCategorias.js';
export {
  obtenerHuellaDispositivoLocal,
  crearControladorPaginacion,
  crearFetcherConCacheYEstados,
  crearGestorPerfilesYDispositivo,
  crearControladorSalaChatYGrupos,
  crearSistemaModeracionAnuncios
} from './utils/uiModeracionYComunidad.js';
export {
  crearControladorFetchingPorModo,
  crearAccionServidorIsomorfica,
  ejecutarConsejeroMitaDoc,
  calcularRecomendacionSemVer,
  PALETAS_COLORES_MITA,
  crearGestorTemaYAnimacionNavegacion,
  crearGestorBitacoraPorHora
} from './utils/fullstackYDevtools.js';
import { telemetry, enableAIDevMode } from './core/telemetry.js';
export { telemetry, enableAIDevMode };

// 3. Backend Fullstack (ORM, Express 5), Plugins Vite y DX
export {
  crearRepositorioOrmMita,
  crearAdaptadorSequelizeMita,
  crearAdaptadorPrismaMita
} from './core/ormBridge.js';
export {
  crearRouterCrudExpressMita,
  crearMiddlewareErroresExpressMita,
  crearHandlerPaginaHibridaExpressMita
} from './core/expressKit.js';
export { mitaHmrPlugin, mitaVitePlugin, crearAliasViteMita, generarJsConfigAlias } from './plugins/vite.js';

// 4. Utilidades de DX y Telemetría
import { checkMitaDomVersion } from './core/versionCheck.js';
export { checkMitaDomVersion };

if (typeof window !== 'undefined') {
  // Configurar Mita Linter & Profiler global
  telemetry.init();
  
  // @ts-ignore
  window.mita = {
    profile: () => telemetry.profile(),
    diagnose: () => telemetry.profile(), // Alias por compatibilidad
    clear: () => telemetry.clear(),
    raw: () => telemetry.raw()
  };
  
  // Anuncio del profiler (silencioso en entornos de test/CI)
  const esEntornoTest =
    typeof process !== 'undefined' &&
    Boolean(process.env?.VITEST || process.env?.NODE_TEST_CONTEXT || process.env?.NODE_ENV === 'test');
  if (!esEntornoTest) {
    console.info('🤖 [Mita Profiler] Activo. Usa `mita.profile()` para diagnosticar latencias y cuellos de botella.');
  }

  // Retrasamos unos segundos para no afectar el LCP (Time to Interactive)
  setTimeout(() => checkMitaDomVersion(), 3000);
}
