// MitaDOM Type Definitions para Autocompletado (DX)
export interface SignalOptions<T> {
  nombre?: string | null;
  validar?: (newValue: T, oldValue: T) => boolean | string;
  immutable?: boolean;
  persistKey?: string | null;
  storageAdapter?: {
    getItem(key: string): any;
    setItem(key: string, val: string): any;
    removeItem(key: string): any;
  } | null;
  guard?: (newValue: T, oldValue: T) => boolean;
  onMutate?: (newValue: T, oldValue: T) => void;
}

export interface SharedStateOptions<T> extends SignalOptions<T> {
  persistirLocal?: boolean;
  descripcion?: string;
  reglas?: string;
}

export class Signal<T> {
  constructor(initialValue: T, options?: SignalOptions<T>);
  get(): T;
  set(newValue: T): boolean;
  update(fn: (currentValue: T) => T): boolean;
  patch(partialValue: Partial<T>): boolean;
  reset(): void;
  destroy(): void;
  suscribir(callback: (value: T) => void): () => void;
  desuscribir(callback: (value: T) => void): void;
  derivar<U>(fn: (value: T) => U): SignalDerivado<U>;
}

export class SignalDerivado<T> extends Signal<T> {
  constructor(parentSignal: Signal<any>, computeFn: (val: any) => T);
}

export function crearEstadoLocal<T>(valorInicial: T, options?: SignalOptions<T>): Signal<T>;
export function crearEstadoGlobal<T>(valorInicial: T, options?: SignalOptions<T>): Signal<T>;
export function crearEstadoCalculado<R>(configuracion: {
  nombre?: string;
  dependeDe: Signal<any> | Array<Signal<any>>;
  calcular: (...valores: any[]) => R;
}): Signal<R>;
export function crearEfecto(fn: () => void): () => void;
export function sinRastrear<T>(fn: () => T): T;
export function crearEstadoCompartido<T>(
  nombreUnico: string,
  valorInicial: T,
  opciones?: SharedStateOptions<T>
): Signal<T>;
export function obtenerEstadoCompartido<T = any>(nombreUnico: string): Signal<T> | null;
export function listarEstadosCompartidos(): Array<{
  nombre: string;
  descripcion: string;
  reglas: string;
  persistKey: string | null;
  valorActual: any;
  suscriptores: number;
}>;
export function eliminarEstadoCompartido(nombreUnico: string): void;

export type OrigenErrorMita = 'aplicacion' | 'extension_navegador' | 'red_externa';

export interface DiagnosticoErrorMita {
  codigo: string;
  tipo: string;
  origen: OrigenErrorMita;
  ignorado: boolean;
  componente: string;
  nombreEstado: string | null;
  fase: string;
  mensaje: string;
  sugerencia: string;
  archivo: string | null;
  linea: number | null;
  stack?: string;
  timestamp: string;
  url: string;
}

export const MITA_ERROR_EVENT: 'mita:error';
export function clasificarOrigenError(
  entrada: Error | string | { mensaje?: string; message?: string; archivo?: string; source?: string; stack?: string } | null | undefined
): { origen: OrigenErrorMita; esRuidoExterno: boolean; razon: string };
export function configurarControlDeErroresMita(opciones?: {
  ignorarRuidoDeExtensiones?: boolean;
  limiteHistorial?: number;
  mostrarEnConsola?: boolean;
  alDetectarError?: (diagnostico: DiagnosticoErrorMita) => void;
}): () => void;
export function suscribirErroresMita(callback: (diagnostico: DiagnosticoErrorMita) => void): () => void;
export function reportarErrorMita(entrada?: {
  codigo?: string;
  tipo?: string;
  componente?: string;
  nombreEstado?: string | null;
  fase?: string;
  error?: unknown;
  mensaje?: string;
  sugerencia?: string;
  archivo?: string | null;
  linea?: number | null;
  stack?: string;
}): DiagnosticoErrorMita;
export function obtenerHistorialErroresMita(): Array<DiagnosticoErrorMita>;
export function obtenerAnaliticaMejoraMita(): {
  generadoEn: string;
  totalEventosProcesados: number;
  erroresPropiosCapturados: number;
  ruidoExtensionesFiltrado: number;
  tasaRuidoFiltradoPct: number;
  porCodigo: Record<string, number>;
  porComponente: Record<string, number>;
  porFase: Record<string, number>;
  topErrores: Array<{ codigo: string; total: number }>;
  recomendacionesParaMitaDom: Array<string>;
};
export function limpiarHistorialErroresMita(): void;
export function reiniciarControlDeErroresMita(): void;

export function extraerDatosFormulario(formulario: HTMLFormElement): Record<string, any>;

export function crearClienteHttpMita(config?: {
  origenBase?: string;
  resolverOrigenBase?: () => string;
  obtenerHeaders?: () => Record<string, string>;
  esperaSinConexionMs?: number;
  fetchImpl?: typeof fetch;
}): {
  solicitar: (ruta: string, opciones?: Record<string, any>) => Promise<any>;
  get: (ruta: string, opciones?: Record<string, any>) => Promise<any>;
  post: (ruta: string, cuerpo?: any, opciones?: Record<string, any>) => Promise<any>;
  patch: (ruta: string, cuerpo?: any, opciones?: Record<string, any>) => Promise<any>;
  put: (ruta: string, cuerpo?: any, opciones?: Record<string, any>) => Promise<any>;
  delete: (ruta: string, opciones?: Record<string, any>) => Promise<any>;
  limpiarCache: () => void;
  estaCircuitoAbierto: () => boolean;
};

export function crearConsultaReactiva<T = any>(opciones: {
  cliente: ReturnType<typeof crearClienteHttpMita>;
  nombre?: string;
  ruta: string | (() => string);
  valorInicial?: T | null;
  cargarAlInicio?: boolean;
  transformar?: (raw: any) => T;
}): {
  estado: Signal<{ cargando: boolean; datos: T | null; error: string | null; actualizadoEn: string | null }>;
  recargar: (opcionesExtra?: Record<string, any>) => Promise<T | null>;
  cancelar: () => void;
  limpiar: () => void;
};

export function crearNavegadorMita(opciones?: {
  endpointPagina?: string;
  selectorMain?: string;
  resolverUrlEndpoint?: (destino: string) => string;
  guardiaAntesDeNavegar?: (destino: string) => boolean | { permitir?: boolean; redirigirA?: string } | Promise<boolean | { permitir?: boolean; redirigirA?: string }>;
  alNavegar?: (pagina: { url: string; title?: string; mainHtml?: string; initialState?: any }) => void;
  alFallarNavegacion?: (destino: string, error: Error) => void;
  fetchImpl?: typeof fetch;
}): {
  navegarA: (destinoRaw: string, opts?: { reemplazarHistorial?: boolean }) => Promise<{ ok: boolean; url: string; bloqueado?: boolean; redirigidoA?: string; status?: number }>;
};

export const ALTERNATIVAS_ANTI_ADBLOCK: Record<string, string>;
export const REGEX_CLASES_BLOQUEABLES_ADBLOCK: RegExp;
export function auditarCodigoAntiAdBlocker(codigo: string, archivo?: string): Array<{ archivo: string; linea: number; clase: string; alternativa: string; mensaje: string }>;
export function auditarAntiAdBlocker(raiz?: ParentNode | null): {
  limpio: boolean;
  totalHallazgos: number;
  clasesBloqueables: Array<{ tag: string; clase: string; alternativa: string }>;
  elementosColapsados: Array<{ tag: string; id: string; clases: string; razon: string }>;
};

export function renderizarLista<T, I>(configuracion: {
  estado: Signal<T>;
  contenedor: HTMLElement | string | null;
  raiz?: ParentNode | null;
  obtenerItems?: (estado: T) => Array<I>;
  claveUnica: (item: I, indice: number) => string | number;
  crearNodo: (item: I, indice: number) => Element;
  actualizarNodo?: (nodo: Element, item: I, indice: number) => void;
  cuandoEstaVacia?: () => string | Element;
}): () => void;

export class MitaGuiaErrorElement extends HTMLElement {}
export function registrarGuiaErrorMita(): void;

export function crearAdaptadorSequelizeMita(ModeloSequelize: any): Record<string, any>;
export function crearAdaptadorPrismaMita(modeloPrisma: any): Record<string, any>;
export function crearRepositorioOrmMita(opciones: {
  nombre: string;
  camposPermitidos?: string[];
  camposUnicos?: string[];
  validar?: (datos: Record<string, any>, modo: 'crear' | 'actualizar') => boolean | string | string[];
  adaptador?: any;
  datosIniciales?: Array<Record<string, any>>;
}): {
  nombre: string;
  motor: string;
  listar: (opts?: { filtro?: Record<string, any>; pagina?: number; limite?: number }) => Promise<{ items: any[]; total: number; pagina: number; limite: number; totalPaginas: number }>;
  buscarPorId: (id: string | number) => Promise<any | null>;
  crear: (datos: Record<string, any>) => Promise<any>;
  actualizar: (id: string | number, cambios: Record<string, any>) => Promise<any>;
  eliminar: (id: string | number) => Promise<{ eliminado: boolean; id: string | number }>;
};

export function crearRouterCrudExpressMita(configuracion: {
  router: any;
  repositorio: ReturnType<typeof crearRepositorioOrmMita>;
  rutaBase?: string;
  verificarPermiso?: (req: any, accion: 'listar' | 'ver' | 'crear' | 'actualizar' | 'eliminar') => boolean | Promise<boolean>;
  alMutarse?: (evento: { accion: string; registro: any; req: any }) => void | Promise<void>;
}): any;
export function crearMiddlewareErroresExpressMita(opciones?: {
  esProduccion?: boolean;
  alError?: (err: Error, req: any, status: number) => void;
}): (err: any, req: any, res: any, next: any) => void;
export function crearHandlerPaginaHibridaExpressMita(configuracion: {
  resolverVista: (url: string, req: any) => Promise<{ status?: number; title: string; mainHtml: string; initialState?: any }>;
}): (req: any, res: any, next: any) => void;

export function mitaVitePlugin(opciones?: {
  raiz?: string;
  aliasExtra?: Record<string, string>;
  inyectarAlias?: boolean;
  hmrHtml?: boolean;
  auditarAdBlock?: boolean;
  modoEstrictoAdBlock?: boolean;
}): Record<string, any>;

export interface RenderCondicionalConfig<T> {
  estado: Signal<T>;
  contenedor: HTMLElement | null;
  cuando: (state: T) => boolean;
  mostrar: (state: T) => string;
  sino?: (state: T) => string;
  siempreActualizar?: boolean;
}

export function renderCondicional<T>(config: RenderCondicionalConfig<T>): () => void;
export function renderCondicional<T>(
  signal: Signal<T>,
  mountNode: HTMLElement | null,
  conditionFn: (state: T) => boolean,
  trueTemplate: (state: T) => string,
  falseTemplate?: (state: T) => string
): () => void;

export function vincularTexto<T>(
  signal: Signal<T>,
  nodo: HTMLElement | null,
  formateador?: (valor: T) => string
): () => void;

export class MitaElement extends HTMLElement {
  alCrear?(): void;
  alAntesDeRenderizar?(): void;
  alMontar?(): void | Promise<void>;
  alCambiarAtributo?(nombre: string, valorAnterior: string | null, valorNuevo: string | null): void;
  alCambiarProp?(nombreProp: string, valorAnterior: string | null, valorNuevo: string | null): void;
  alActualizar?(motivo: string): void;
  alDesmontar?(): void | Promise<void>;
  alError?(error: Error, fase: string): void;
  render?(): string | void | Promise<string | void>;
  fallbackUI?(error: Error): string;
  registrarLimpieza(limpiarFn: () => void): void;
  escucharEstado<T>(signal: Signal<T>, callback: (val: T) => void): () => void;
  mostrarSi<T>(configuracion: RenderCondicionalConfig<T>): () => void;
  vincularTexto<T>(
    signal: Signal<T>,
    selectorONodo: string | HTMLElement | null,
    formateador?: (valor: T) => string
  ): () => void;
  solicitarActualizacion(motivo?: string): void;
  obtenerCicloDeVida(): {
    componente: string;
    faseActual: string;
    montado: boolean;
    renders: number;
    limpiezasPendientes: number;
  };
}

export function definirComponente(nombre: string, configuracion: any): void;

export interface ControlSpamOptions {
  cooldownMs?: number;
  maxLongitud?: number;
  palabrasProhibidas?: string[];
  bloquearLinks?: boolean;
  bloquearDuplicados?: boolean;
}

export function crearControlSpam(opciones?: ControlSpamOptions): {
  evaluarMensaje(texto: string, usuario?: string): {
    permitido: boolean;
    motivo: string | null;
    textoLimpio: string;
    esperaMs: number;
  };
  reiniciar(): void;
};

export function filtrarColeccion<T>(
  coleccion: T[],
  filtros?: {
    busqueda?: string;
    categoria?: string;
    campoCategoria?: string;
    camposTexto?: string[];
  }
): T[];

export const MitaMeta: {
  useHead(config: { title?: string; meta?: Array<Record<string, string>> }): void;
  applyToDOM(): void;
  renderSSRHead(): string;
  obtenerEstado(): { title: string; meta: Array<Record<string, string>> };
};

export function renderizarVistaUniversal(
  VistaOClase: any,
  opciones?: {
    url?: string;
    modo?: 'ssr' | 'ssg' | 'hybrid' | 'csr' | 'spa';
    contexto?: Record<string, any>;
  }
): Promise<{
  modoAplicado: string;
  head: string;
  body: string;
  htmlDocumento: string;
}>;

export function crearFormularioReusable(opciones: {
  id?: string;
  titulo?: string;
  submitText?: string;
  fields: Array<{
    name: string;
    label: string;
    type?: 'text' | 'email' | 'password' | 'number' | 'textarea' | 'select' | 'checkbox';
    placeholder?: string;
    required?: boolean;
    pattern?: string;
    minLength?: number;
    errorMsg?: string;
    options?: Array<{ value: string; label: string }>;
    hidden?: boolean;
  }>;
  onSubmit?: (datos: Record<string, any>) => void | Promise<void>;
}): {
  id: string;
  render(): string;
  hydrate(contenedor?: HTMLElement | Document | null): () => void;
  montarEn(contenedor: HTMLElement | null): () => void;
};

export function crearControladorAuth(opciones?: {
  nombreEstado?: string;
  persistirLocal?: boolean;
}): {
  estado: Signal<any>;
  cambiarModo(modo: 'login' | 'registro'): void;
  iniciarSesion(credenciales: { email: string; password: string }): any;
  registrar(datos: { fullname: string; email: string; password: string; aceptoTerminos: boolean }): any;
  cerrarSesion(): void;
  montarFlujoCondicional(contenedor: HTMLElement | null): () => void;
};

export function crearGestorConsentimiento(opciones?: {
  nombreEstado?: string;
  persistirLocal?: boolean;
}): {
  estado: Signal<any>;
  aceptarTodo(): any;
  soloEsenciales(): any;
  guardarPreferencias(prefs: {
    terminosAceptados: boolean;
    cookiesPreferencias?: boolean;
    cookiesAnaliticas?: boolean;
  }): any;
  revocarConsentimiento(): void;
  actualizarTerminosYPoliticas(nuevasPoliticas?: {
    textoTerminos?: string;
    versionTerminos?: string;
    reglasAnalitica?: string;
    urlGuiaNube?: string;
  }): any;
  exportarSnapshotNube(): Record<string, any>;
  importarSnapshotNube(snapshot: Record<string, any>): any;
  registrarAnalitica(nombreEvento: string, metadata?: Record<string, any>): {
    enviado: boolean;
    motivo?: string;
    evento?: any;
  };
};

export function congelarProfundamenteInmutable<T>(valor: T): Readonly<T>;
export function crearEstadoReactivoInmutable<T>(
  nombreIdentificador: string,
  valorInicial: T,
  opciones?: {
    compartidoEntreComponentes?: boolean;
    persistirEnLocalStorage?: boolean;
    descripcionDelEstado?: string;
    reglasDeNegocio?: string;
    maximoSuscriptoresPermitidos?: number;
  }
): Signal<T>;
export function leerEstadoInmutable<T>(signal: Signal<T>): Readonly<T>;
export function mutarEstadoConHistorial<T>(
  signal: Signal<T>,
  nuevosDatosOMutador: Partial<T> | ((actual: Readonly<T>) => T),
  motivoDelCambio?: string
): Readonly<T>;
export function obtenerHistorialDeMutaciones(signal: Signal<any>): Array<{
  fecha: string;
  motivo: string;
  valorAnterior: any;
  valorNuevo: any;
}>;
export function renderizarSiSeCumpleCondicion<T>(config: {
  estadoReactivo: Signal<T>;
  contenedorDom: HTMLElement | null;
  condicionParaMostrar: (valorEstado: T) => boolean;
  plantillaHtmlSiSeCumple: (valorEstado: T) => string;
  plantillaHtmlSiNoSeCumple?: (valorEstado: T) => string;
}): () => void;
export function medirPresupuestoDeRenderizado<T>(
  nombreOperacion: string,
  operacionFn: () => T,
  presupuestoMaximoMs?: number
): {
  resultado: T;
  duracionMs: number;
  dentroDePresupuesto: boolean;
  alerta: string | null;
};
export function crearAmbitoConLimpiezaAutomatica(
  nombrePropietario: string,
  opciones?: { maxRecursos?: number }
): {
  nombrePropietario: string;
  vincularSignalConLimpieza<T>(signal: Signal<T>, callback: (val: Readonly<T>) => void, etiqueta?: string): () => void;
  ejecutarEfectoConLimpieza(efectoFn: () => void, etiqueta?: string): () => void;
  escucharEventoDomConLimpieza(elemento: EventTarget | null, nombreEvento: string, manejador: any): () => void;
  programarIntervaloConLimpieza(fn: () => void, milisegundos: number): () => void;
  liberarMemoriaCompleta(): number;
  reiniciarAmbitoParaNuevoRender(): void;
  auditarSaludDeMemoria(): {
    propietario: string;
    ambitoLiberado: boolean;
    recursosActivosCount: number;
    totalLiberadosHistorico: number;
    detalleRecursos: string[];
    posibleFugaDetectada: boolean;
    mensajeDiagnostico: string;
  };
};
export function ejecutarSuiteVerificacionMita(): {
  fecha: string;
  totalTests: number;
  totalAprobados: number;
  todoVerde: boolean;
  resultados: Array<{ id: string; nombre: string; aprobado: boolean; detalle: string }>;
};
export function simularComandoCliMita(comandoRaw: string): {
  comando: string;
  tipo: string;
  resumen: string;
  archivos: Array<{ ruta: string; contenido: string }>;
};

export function crearControladorCrudCategorias(opciones?: {
  nombreEstado?: string;
  persistirEnLocalStorage?: boolean;
  registrosIniciales?: Array<Record<string, any>>;
  categoriasPermitidas?: string[];
}): {
  estado: Signal<any>;
  leerEstadoInmutable(): any;
  aplicarFiltrosDeBusqueda(nuevosFiltros?: {
    textoBusqueda?: string;
    categoriaActiva?: string;
    soloDestacados?: boolean;
  }): any;
  listarRegistrosFiltrados(filtrosOverride?: {
    textoBusqueda?: string;
    categoriaActiva?: string;
    soloDestacados?: boolean;
  }): Array<Record<string, any>>;
  crearNuevoRegistro(datos: {
    titulo: string;
    categoria: string;
    descripcion?: string;
    valorNumerico?: number;
    destacado?: boolean;
  }): Record<string, any>;
  actualizarRegistroExistente(idRegistro: string, cambiosParciales: Record<string, any>, motivo?: string): any;
  alternarDestacadoPorId(idRegistro: string): any;
  eliminarRegistroPorId(idRegistro: string, motivo?: string): boolean;
  obtenerEstadisticasPorCategoria(): {
    totalRegistros: number;
    totalDestacados: number;
    conteoPorCategoria: Record<string, number>;
    historialCambios: any[];
  };
  reiniciarDatosDeFabrica(): any;
};

export function crearControladorEstrategiaPorVista(opciones?: {
  nombreEstado?: string;
}): {
  estado: Signal<any>;
  obtenerConfiguracionDeVista(ruta: string): any;
  cambiarModoDeVistaEnCaliente(ruta: string, nuevoModo: 'hybrid' | 'ssr' | 'ssg' | 'csr'): any;
  activarODesactivarVista(ruta: string, habilitada: boolean): any;
  listarMapaDeVistas(): any[];
  renderizarVistaConConfiguracion(ruta: string, VistaOClase: any): Promise<any>;
};

export function crearGestorGamificacionLectura(opciones?: {
  nombreEstado?: string;
}): {
  estado: Signal<any>;
  marcarDocumentoComoLeido(idDoc: string, segundosInvertidos?: number): any;
  agregarResaltadoDeTexto(idDoc: string, textoResaltado: string, color?: 'amarillo' | 'verde' | 'azul'): any;
  eliminarResaltadoDeTexto(idResaltado: string): any;
  aplicarResaltadosEnHtml(idDoc: string, htmlRenderizado: string): string;
  obtenerResumenGamificacion(totalCatalogoDocs?: number, gestorConsentimiento?: any): {
    leidosCount: number;
    totalCatalogoDocs: number;
    porcentajeProgreso: number;
    puntosXP: number;
    nivelActual: string;
    totalResaltados: number;
    segundosLecturaAcumulados: number;
    analiticaPrecisionEnviada: boolean;
  };
};

export function obtenerHuellaDispositivoLocal(): string;
export function crearControladorPaginacion(opciones?: {
  nombreEstado?: string;
  tamanoPaginaInicial?: number;
}): any;
export function crearFetcherConCacheYEstados(opciones?: {
  nombreEstado?: string;
  tiempoCacheMs?: number;
}): any;
export function crearGestorPerfilesYDispositivo(opciones?: {
  nombreEstado?: string;
}): any;
export function crearControladorSalaChatYGrupos(opciones?: {
  nombreEstado?: string;
  intervaloSegundosInicial?: number;
}): any;
export function crearSistemaModeracionAnuncios(opciones?: {
  nombreEstado?: string;
  gestorPerfiles?: any;
}): any;

export function obtenerUrlImagenCientifico(
  person: { name?: string; nombre?: string; imageId: string },
  size?: 's' | 'b' | string
): string;
export const CIENTIFICOS_DEMO: ReadonlyArray<{
  readonly name: string;
  readonly imageId: string;
  readonly size: number;
  readonly profesion: string;
  readonly logro: string;
}>;
export function pasarPropsAElemento(elemento: Element | null, nuevasProps: Record<string, any>): Record<string, any>;
export function leerPropsDeElemento<T extends Record<string, any>>(
  elemento: Element | null,
  valoresPorDefecto?: T
): Readonly<T>;
export function renderizarVistaDiferida(config: {
  contenedor: HTMLElement | null;
  disparador?: 'interaccion' | 'temporizador' | 'inmediato';
  demoraMs?: number;
  plantillaPlaceholder: () => string;
  plantillaCargando?: () => string;
  cargarContenidoDiferido: () => Promise<string> | string;
  plantillaError?: (err: Error) => string;
}): {
  estado: Signal<any> | null;
  dispararCargaAhora(): Promise<void>;
  reiniciarAPlaceholder(): void;
  limpiar(): void;
};
export function crearFormularioReactivoConSignals(
  definicionCampos: Record<
    string,
    {
      valorInicial?: any;
      requerido?: boolean;
      minLongitud?: number;
      patronRegex?: string;
      validadorPersonalizado?: (valor: any) => string | null;
    }
  >,
  nombreEstado?: string
): {
  estado: Signal<any>;
  establecerValorCampo(nombreCampo: string, nuevoValor: any): any;
  obtenerValoresInmutables(): Readonly<Record<string, any>>;
  procesarEnvio(): { ok: boolean; erroresPresentes?: boolean; motivo?: string; valores?: any };
  reiniciarFormulario(): any;
};

export function crearControladorFetchingPorModo(opciones: {
  nombreEstado?: string;
  modoDisparo?: 'al-hacer-click' | 'automatico-al-entrar';
  tiempoCacheMs?: number;
  cargadorAsyncFn: () => Promise<any>;
}): any;
export function crearAccionServidorIsomorfica(
  nombreAccion: string,
  controladorServidorORMFn: (payload: Record<string, any>) => Promise<any> | any,
  opciones?: {
    validarPayload?: (payload: Record<string, any>) => string | null;
    signalsAInvalidar?: Array<any>;
  }
): any;
export function ejecutarConsejeroMitaDoc(contexto?: {
  raizDom?: ParentNode | null;
  latenciaUltimoRenderMs?: number;
}): {
  puntajeSalud: number;
  estadoGeneral: string;
  aciertos: string[];
  consejosMejora: string[];
};
export function calcularRecomendacionSemVer(criterios?: {
  versionActual?: string;
  hayCambiosEnCodigo?: boolean;
  rompeCompatibilidadAnterior?: boolean;
  agregaNuevaFuncionalidadOExport?: boolean;
  corrigeBugODocumentacion?: boolean;
}): {
  versionActual: string;
  versionRecomendada: string;
  tipoSubida: string;
  motivo: string;
  comandosPublicacion: string[];
};
export const PALETAS_COLORES_MITA: Record<string, any>;
export function crearGestorTemaYAnimacionNavegacion(opciones?: { nombreEstado?: string }): any;
export function crearGestorBitacoraPorHora(opciones?: { nombreEstado?: string }): any;

/** Activa el modo para IA: Los errores se expulsan en JSON estructurado */
export function enableAIDevMode(): void;


// ============================================================================
// Async Graph (Solid 2.0), linkedSignal (Angular 20), Live SSE & Agent Diagnostics
// ============================================================================
export const CATALOGO_DIAGNOSTICOS_AGENTE: Readonly<
  Record<
    | 'MITA_LECTURA_SIN_RASTREO'
    | 'MITA_ESPERA_PROLONGADA'
    | 'MITA_CASCADA_ASINCRONA'
    | 'MITA_BUCLE_EFECTO'
    | 'MITA_SIN_LIMPIEZA_DOM'
    | 'MITA_RENDER_DUPLICADO',
    {
      codigo: string;
      equivalenteSolid2: string;
      severidad: string;
      mensaje: string;
      solucion: string;
      guiaAgente: string;
    }
  >
>;

export function emitirDiagnosticoAgente(
  codigo: keyof typeof CATALOGO_DIAGNOSTICOS_AGENTE,
  contexto?: { origen?: string; detalle?: string; silencioso?: boolean }
): {
  codigo: string;
  equivalenteSolid2: string;
  severidad: string;
  origen: string;
  detalle: string;
  mensaje: string;
  solucion: string;
  guiaAgente: string;
  timestamp: string;
};

export function obtenerDiagnosticosAgente(): Array<ReturnType<typeof emitirDiagnosticoAgente>>;
export function limpiarDiagnosticosAgente(): void;

export function crearMemoAsincrono<T>(
  fnAsincrona: (ctx: { signal: AbortSignal }) => Promise<T> | T,
  opciones?: {
    valorInicial?: T | null;
    umbralEsperaProlongadaMs?: number;
    nombre?: string;
    silenciosoDiagnostico?: boolean;
  }
): {
  estado: Signal<{
    valor: T | null;
    pendiente: boolean;
    error: string | null;
    esperaProlongada: boolean;
    version: number;
    latenciaMs: number;
  }>;
  valor(): T | null;
  estaPendiente(): boolean;
  esperaProlongada(): boolean;
  error(): string | null;
  reintentar(): void;
  destruir(): void;
};

export function crearEstadoVinculado<TFuente, TValor>(
  leerFuente: () => TFuente,
  calcularValor: (valorFuente: TFuente, valorAnterior: TValor | undefined) => TValor
): {
  estado: Signal<TValor>;
  get(): TValor;
  set(nuevoValor: TValor): boolean;
  suscribir(cb: (val: TValor) => void): () => void;
  destruir(): void;
};

export function crearEstadoOptimistaConRollback<T>(valorInicial: T): {
  estado: Signal<{
    valor: T;
    valorConfirmado: T;
    estaConfirmando: boolean;
    seHizoRollback: boolean;
    ultimoError: string | null;
  }>;
  valor(): T;
  aplicarConServidor(
    valorOptimista: T,
    mutacionServidor: () => Promise<T | void>
  ): Promise<{ ok: boolean; valor: T; rollback: boolean; error?: string }>;
  destruir(): void;
};

export function crearFuncionServidor<TPayload, TResultado>(
  nombre: string,
  handlerServidor: (payload: TPayload) => Promise<TResultado> | TResultado,
  opciones?: { validar?: (payload: TPayload) => string | null; endpoint?: string }
): {
  nombre: string;
  endpoint: string;
  estado: Signal<{
    nombre: string;
    endpoint: string;
    pendiente: boolean;
    datos: TResultado | null;
    error: string | null;
    latenciaMs: number;
    invocaciones: number;
  }>;
  ejecutar(
    payload: TPayload
  ): Promise<{ ok: boolean; datos: TResultado | null; error: string | null; latenciaMs: number }>;
  destruir(): void;
};

export function crearFuncionServidorEnVivo<T>(
  nombre: string,
  generadorAsync: (...args: any[]) => AsyncGenerator<T, void, unknown>
): {
  nombre: string;
  estado: Signal<{
    nombre: string;
    conectado: boolean;
    valor: T | null;
    ticks: number;
    error: string | null;
  }>;
  ultimoValor(): T | null;
  iniciar(...args: any[]): Promise<void>;
  detener(): Promise<void>;
  destruir(): void;
};

export type EstrategiaRenderMita = 'CSR' | 'SSR' | 'SSG' | 'HYBRID' | 'RESUMABLE';

export const ESTRATEGIAS_RENDER_MITA: Readonly<
  Record<
    EstrategiaRenderMita,
    {
      codigo: EstrategiaRenderMita;
      titulo: string;
      servidorExpress: string;
      hidratacion: string;
      idealPara: string;
    }
  >
>;

export function definirEstrategiaRenderRuta(
  ruta: string,
  estrategia: EstrategiaRenderMita,
  opciones?: { cacheSegundos?: number }
): {
  ruta: string;
  estrategia: EstrategiaRenderMita;
  cacheSegundos: number;
  descripcion: string;
  detalles: (typeof ESTRATEGIAS_RENDER_MITA)[EstrategiaRenderMita];
};

export function cambiarEstrategiaRender(
  ruta: string,
  nuevaEstrategia: EstrategiaRenderMita,
  opciones?: { cacheSegundos?: number }
): ReturnType<typeof definirEstrategiaRenderRuta>;

export function obtenerMapaEstrategiasRender(): Array<ReturnType<typeof definirEstrategiaRenderRuta>>;

// --- v2.9.0: Data Router Maduro (mita-dom/router) + Streaming SSR & Suspense (mita-dom/streaming) ---
export interface RutaParseada {
  pathname: string;
  search: string;
  hash: string;
}

export interface RutaCoincidente {
  ruta: Record<string, any>;
  params: Record<string, string>;
  pathname: string;
  pathnameBase: string;
}

export function parsearRuta(entrada?: string): RutaParseada;
export function resolverRuta(destino: string, desde?: string): RutaParseada;
export function crearSearchParams(inicial?: string | Record<string, string> | URLSearchParams): URLSearchParams;
export function generarRuta(patron: string, params?: Record<string, string | number | undefined | null>): string;
export function matchRuta(
  patronOConfig: string | { path: string; end?: boolean },
  pathname: string
): { patron: string; pathname: string; pathnameBase: string; params: Record<string, string> } | null;
export function matchRutas(
  rutas: Array<Record<string, any>>,
  ubicacion: string | { pathname: string }
): RutaCoincidente[] | null;

export function redirigir(url: string, init?: number | ResponseInit): Response;
export function respuestaDatos<T>(
  valor: T,
  init?: number | { status?: number; statusText?: string; headers?: HeadersInit }
): { datos: T; status: number; statusText: string; headers: Headers };
export function crearErrorDeRuta(
  status: number,
  statusText?: string,
  datos?: any
): { status: number; statusText: string; data: any; internal: boolean };
export function esErrorDeRuta(error: any): boolean;

export function crearContextoRouter(inicial?: Record<string, any>): {
  get<T = any>(clave: string): T | undefined;
  set(clave: string, valor: any): any;
  has(clave: string): boolean;
  delete(clave: string): boolean;
  toObject(): Record<string, any>;
};

export function crearCookie(
  nombre: string,
  opciones?: {
    path?: string;
    maxAge?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'Lax' | 'Strict' | 'None';
    secrets?: string[];
  }
): {
  nombre: string;
  esFirmada: boolean;
  serializar(valor: any, overrides?: Record<string, any>): Promise<string>;
  parsear(headerCookie: string | null | undefined): Promise<any>;
};

export function crearAlmacenSesionCookie(opciones?: { cookie?: any }): {
  obtenerSesion(cookieHeader: string | null | undefined): Promise<any>;
  confirmarSesion(sesion: any, overrides?: Record<string, any>): Promise<string>;
  destruirSesion(sesion: any): Promise<string>;
};

export function crearAlmacenSesionMemoria(opciones?: { cookie?: any }): {
  obtenerSesion(cookieHeader: string | null | undefined): Promise<any>;
  confirmarSesion(sesion: any, overrides?: Record<string, any>): Promise<string>;
  destruirSesion(sesion: any): Promise<string>;
};

export function ejecutarCicloDeRuta(rutas: Array<Record<string, any>>, opciones: Record<string, any>): Promise<any>;
export function crearRouterDatos(rutas: Array<Record<string, any>>, opciones?: Record<string, any>): any;
export function crearRouterMemoria(rutas: Array<Record<string, any>>, opciones?: Record<string, any>): any;
export function crearRouterNavegador(rutas: Array<Record<string, any>>, opciones?: Record<string, any>): any;
export function crearRouterHash(rutas: Array<Record<string, any>>, opciones?: Record<string, any>): any;
export function crearManejadorEstatico(rutas: Array<Record<string, any>>): {
  rutas: Array<Record<string, any>>;
  consultar(requestOUrl: Request | string, opts?: Record<string, any>): Promise<any>;
};
export function montarRouterEnContenedor(router: any, contenedorRaiz: HTMLElement): () => void;
export function crearStubRutas(rutas: Array<Record<string, any>>, opciones?: { entradasIniciales?: string[] }): {
  router: any;
  montarEn(contenedor: HTMLElement): Promise<{ router: any; desmontar(): void }>;
};

export function escaparJsonParaHtml(valor: any): string;
export function esperarDatos<T>(config: {
  promesa: Promise<T> | T;
  contenedor: HTMLElement | null;
  fallback?: string | (() => string);
  mostrar: (valor: T) => string;
  enError?: (error: Error) => string;
  umbralMs?: number;
}): { cancelar: () => void; listo: Promise<void> };
export function crearLimiteSuspense(opciones: {
  contenedor: HTMLElement | null;
  fallback?: string | (() => string);
  enError?: (error: Error) => string;
  umbralMs?: number;
}): {
  ejecutar(mapaPromesas: Record<string, Promise<any> | any>, renderFinal: (res: Record<string, any>) => string): {
    cancelar: () => void;
    listo: Promise<void>;
  };
  destruir(): void;
};
export function diferirEnStream<T>(
  promesaOFabrica: Promise<T> | (() => Promise<T>),
  opciones: {
    id: string;
    fallback?: string;
    renderizar: (valor: T) => string;
    enError?: (error: Error) => string;
  }
): { id: string; placeholderHtml: string; resolver(): Promise<string> };
export function esFragmentoStream(valor: any): boolean;
export function renderizarStreamSSR(opciones: {
  head?: string;
  shell: string;
  fragmentosDiferidos?: Array<ReturnType<typeof diferirEnStream>>;
  datosHidratacion?: Record<string, any> | null;
  lang?: string;
  tiempoMaximoMs?: number;
}): ReadableStream<Uint8Array>;
export function leerStreamComoTexto(stream: ReadableStream<Uint8Array>): Promise<string>;
export function crearHeadPorPeticion(tituloInicial?: string): {
  useHead(cfg?: { title?: string; meta?: Array<Record<string, string>>; links?: Array<Record<string, string>> }): void;
  renderHtml(): string;
  obtener(): { title: string; meta: Array<Record<string, string>>; links: Array<Record<string, string>> };
};
export function crearManejadorPeticionSSR(config: {
  rutas: Array<Record<string, any>>;
  streaming?: boolean;
  lang?: string;
  tiempoMaximoMs?: number;
}): (request: Request) => Promise<Response>;
export function crearMiddlewareExpressSSR(
  manejadorSSR: (req: Request) => Promise<Response>
): (req: any, res: any, next?: any) => Promise<void>;

export function validarSiguienteRutaSegura(valor: unknown, rutaLogin?: string): string | undefined;
export function crearGuardiaTresCapas(config: {
  obtenerUsuarioId: (args: { request?: Request; contexto?: any }) => Promise<string | null | undefined> | string | null | undefined;
  rutaLogin?: string;
  prefijoProtegido?: string;
}): {
  rutaLogin: string;
  prefijoProtegido: string;
  construirDestinoLogin(destinoOriginal?: string): string;
  validarSiguienteRutaSegura(valor: unknown): string | undefined;
  middlewarePeticion(args: { request?: Request; contexto?: any }): Promise<Response | undefined>;
  crearRutaProtegidaSinSegmento(rutasHijas: Array<Record<string, any>>, opts?: { id?: string }): Record<string, any>;
  protegerFuncionServidor<T extends (...args: any[]) => any>(fnServidor: T): (...args: any[]) => Promise<any>;
};

export function leerDatosHidratacion(): { datosLoaders?: Record<string, any>; datosAccion?: any; status?: number } | null;
export function hidratarConsultaUnaVez<T>(
  clave: string,
  fetcherFn: () => Promise<T> | T,
  opciones?: { datosHidratacion?: Record<string, any> | null }
): Promise<{ valor: T; origen: 'cache' | 'hidratacion-ssr' | 'red' }>;
export function invalidarConsultaHidratada(clave: string): void;
export function invalidarTodasLasConsultasHidratadas(): void;
export function hidratarSegunEstrategia(config?: {
  modo?: 'CSR' | 'SSR' | 'SSG' | 'HYBRID';
  raiz?: HTMLElement | Document | null;
  islas?: Record<string, (elemento: HTMLElement, datos: any) => void | (() => void)>;
  datosHidratacion?: Record<string, any> | null;
  alHidratar?: (ctx: { modo: string; raiz: any; datos: any }) => void | (() => void);
}): {
  modo: string;
  datosAdoptados: boolean;
  islasHidratadas: string[];
  islasDiferidas: string[];
  destruir(): void;
};

export function crearSnapshotDevtools(fuentes?: { router?: any; hidratacion?: any }): Record<string, any>;
export class MitaDevtoolsPanel extends MitaElement {
  conectar(fuentes?: { router?: any; hidratacion?: any }): void;
  actualizarVista(): void;
}
export function montarDevtoolsMita(opciones?: {
  contenedor?: HTMLElement;
  router?: any;
  hidratacion?: any;
}): { elemento: HTMLElement; conectar(f?: any): void; actualizarVista(): void; destruir(): void } | null;

// --- v2.9.0: Plataforma SSR 6 Niveles (mita-dom/ssr-pro) ---
export function renderizarAStringSSR(opciones: {
  head?: string;
  shell: string;
  fragmentosDiferidos?: any[];
  datosHidratacion?: Record<string, any> | null;
  lang?: string;
  tiempoMaximoMs?: number;
}): Promise<string>;
export function detectarDesajusteHidratacion(
  nodoServidor: HTMLElement | null,
  htmlEsperadoCliente: string
): { coincide: boolean; diferencias: string[]; firmaServidor: string; firmaCliente: string };
export function resolverManifiestoVite(
  manifiesto: Record<string, { file: string; css?: string[]; imports?: string[]; isEntry?: boolean }>,
  entrada: string,
  opciones?: { base?: string; entradasPrefetch?: string[] }
): {
  scripts: string[];
  estilos: string[];
  modulepreloads: string[];
  prefetches: string[];
  headHtml: string;
  scriptsHtml: string;
};
export function generarLinksPrefetch(urls?: string[], opciones?: { tipo?: 'prefetch' | 'modulepreload' }): string;
export function crearRespuestaSSE(
  alConectar: (canal: {
    enviar(datos: any, opts?: { evento?: string; id?: string; retryMs?: number }): void;
    comentario(texto: string): void;
    cerrar(): void;
  }) => void | Promise<void>,
  opciones?: { headers?: HeadersInit; signal?: AbortSignal }
): Response;
export function crearClienteSSE(
  url: string,
  opciones?: { eventos?: string[]; EventSourceImpl?: any; parseJson?: boolean }
): { estado: Signal<any>; fuente?: any; cerrar(): void };
export function crearClienteWebSocket(
  url: string,
  opciones?: { autoReconectar?: boolean; maxReintentos?: number; retrasoBaseMs?: number; WebSocketImpl?: any }
): { estado: Signal<any>; enviar(payload: any): { enviado: boolean; encolado: boolean }; cerrar(): void };
export function definirComponenteServidor<P = Record<string, any>>(
  nombre: string,
  renderAsyncFn: (props: P, contexto?: any) => Promise<string> | string
): { nombre: string; soloServidor: true; renderizarEnServidor(props: P, contexto?: any): Promise<string> };
export function serializarEstadoResumible(estadoPorId: Record<string, any>): string;
export function activarResumabilidadPorDelegacion(config: {
  raiz?: Document | HTMLElement;
  cargadoresAccion: Record<string, () => Promise<(ctx: any) => void | Promise<void>>>;
}): { obtenerEstado(): Record<string, any>; destruir(): void };
export function crearCacheLRU(capacidadMaxima?: number): {
  get(clave: string): any;
  set(clave: string, valor: any): void;
  delete(clave: string): boolean;
  clear(): void;
  size(): number;
};
export function crearCacheISR(opciones?: {
  ttlSegundos?: number;
  staleWhileRevalidateSegundos?: number;
  capacidadMaxima?: number;
  almacen?: { get(k: string): any; set(k: string, v: any): any; delete(k: string): any };
}): {
  obtenerORegenerar<T>(
    clave: string,
    generadorFn: () => Promise<T> | T
  ): Promise<{ valor: T; estadoCache: 'HIT' | 'STALE' | 'MISS'; revalidandoEnFondo: boolean }>;
  invalidar(clave: string): Promise<void>;
  esperarRevalidacion(clave: string): Promise<void>;
};
export function calcularETag(contenido: string | Uint8Array): Promise<string>;
export function aplicarETagAResponse(request: Request, response: Response): Promise<Response>;
export function comprimirRespuestaHTTP(
  request: Request,
  response: Response,
  opciones?: { umbralBytes?: number }
): Promise<Response>;
export function construirRutasDesdeMapaArchivos(
  mapaArchivos: Record<string, Record<string, any>>,
  opciones?: { prefijoBase?: string }
): Array<Record<string, any>>;

// --- v2.9.0: Vue 3 DX (mita-dom/vue-dx) y Vite Alias / Autocompletado ---
export function computado<T>(calcularFn: () => T): {
  get(): T;
  suscribir(cb: (val: T) => void): () => void;
  destruir(): void;
};
export function observar<T>(
  fuente: { get(): T } | (() => T),
  callback: (nuevo: T, anterior: T | undefined) => void,
  opciones?: { inmediato?: boolean; unaVez?: boolean }
): () => void;
export function observarEfecto(fn: () => void): () => void;
export function definirProps(
  elemento: HTMLElement | Record<string, any>,
  esquema: Record<
    string,
    { tipo?: Function; requerido?: boolean; defecto?: any; validador?: (v: any) => boolean }
  >
): { props: Record<string, any>; advertencias: string[]; valido: boolean };
export function definirEmits(
  elemento: EventTarget,
  eventosPermitidos?: string[]
): (nombreEvento: string, detalle?: any) => boolean;
export function proveer<T>(clave: string | symbol, valor: T): () => void;
export function inyectar<T>(clave: string | symbol, valorPorDefecto?: T): T;
export function vincularModelo(
  signal: { get(): any; set(v: any): any; suscribir(cb: (v: any) => void): () => void },
  campo: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null,
  modificadores?: { trim?: boolean; number?: boolean; lazy?: boolean }
): () => void;
export function crearAliasViteMita(
  dirRaiz?: string,
  aliasExtra?: Record<string, string>
): Record<string, string>;
export function generarJsConfigAlias(
  pathsExtra?: Record<string, string[]>
): { compilerOptions: Record<string, any>; include: string[] };

// === v2.11.0: DOM Granular (0 innerHTML), Push-Pull DAG Signals, Hidratación Determinista y SWR ===
export function h(tag: string, props?: Record<string, any>, ...children: any[]): any;
export function fragmento(...children: any[]): any;
export function reemplazarHijos(el: Element | null, ...children: any[]): void;
export function actualizarTexto(el: Element | null, valor: any): void;
export function montarRaiz(host: HTMLElement, tag?: string, props?: Record<string, any>): HTMLElement;
export function establecerHtmlSeguro(el: Element | null, htmlString: string): void;
export function crearAmbitoDom(): { registrar(fn: () => void): void; limpiar(): void };
export function conAmbitoDom<T>(fn: () => T): { resultado: T; limpiar: () => void };
export function crearArbolVNode<T>(fn: () => T): T;
export function materializarVNode(vnode: any): Node;
export function renderizarVNodeAString(node: any): string;
export function esSignalReactivo(val: any): boolean;
export function escaparHtmlSeguro(texto: any): string;
export function registrarLimpiezaDom(unsub: (() => void) | null | undefined): void;

export interface SignalDag<T> {
  get(): T;
  set(nuevoValor: T): boolean;
  update(fn: (anterior: T) => T): boolean;
  suscribir(cb: (valor: T) => void): () => void;
}
export interface ComputedDag<T> {
  get(): T;
  suscribir(cb: (valor: T) => void): () => void;
}
export function crearSenalDag<T>(valorInicial: T, opciones?: { nombre?: string }): SignalDag<T>;
export const signal: typeof crearSenalDag;
export function crearComputadoDag<T>(calcularFn: () => T, opciones?: { nombre?: string }): ComputedDag<T>;
export const computed: typeof crearComputadoDag;
export function crearEfectoDag(efectoFn: () => void | (() => void)): () => void;
export const effect: typeof crearEfectoDag;
export function agruparActualizaciones<T>(fn: () => T): T;
export const batch: typeof agruparActualizaciones;
export function programarMicrotarea(fn: () => void): void;

export function marcarIslaSSR(nombreIsla: string, estrategia?: 'load' | 'idle' | 'visible', props?: Record<string, any>, ...contenido: any[]): any;
export function hidratarConCursor(
  contenedor: Element | null,
  fabricaVNode: () => any,
  opciones?: { alDetectarMismatch?: (detalle: string) => void }
): { ok: boolean; adoptados: number; mismatches: string[]; fallbackCliente: boolean; limpiar: () => void };
export function hidratarIslaDiferida(
  elemento: Element | null,
  cargadorFn: () => void | Promise<void>,
  estrategia?: 'load' | 'idle' | 'visible'
): () => void;

export function crearConsultaSWR<T = any>(opciones: {
  cliente: any;
  ruta: string | (() => string);
  nombre?: string;
  valorInicial?: T | null;
  staleMs?: number;
  reintentos?: number;
}): {
  estado: Signal<{ datos: T | null; cargando: boolean; revalidando: boolean; error: string | null; esStale: boolean; actualizadoEn: number }>;
  cargar(opcionesCarga?: { forzar?: boolean }): Promise<{ ok: boolean; datos: T | null; error?: string; desdeCache?: boolean }>;
  revalidar(): Promise<{ ok: boolean; datos: T | null; error?: string; desdeCache?: boolean }>;
  mutarOptimista(
    valorOptimista: T | ((actual: T | null) => T),
    confirmarFn: () => Promise<T | void>
  ): Promise<{ ok: boolean; revertido: boolean; datos: T | null; error?: string }>;
  invalidar(): void;
  destruir(): void;
};

// === v2.12.0: Core < 5KB, Islas Automáticas, Prefetch Predictivo y Laboratorio Beta ===
export function iniciarIslasAutomaticas(
  registroModulos: Record<string, () => Promise<any>>,
  opciones?: {
    raiz?: Document | Element;
    alHidratar?: (info: { nombre: string; modulo: string; estrategia: string; elemento: Element }) => void;
    alFallar?: (err: Error, info: { nombre: string; modulo: string; elemento: Element }) => void;
  }
): { total: number; islas: Array<{ nombre: string; modulo: string; estrategia: string }>; limpiar(): void };

export function habilitarPrefetchEnlaces(
  navegador: { precargarRuta(destino: string): Promise<any> },
  opciones?: { raiz?: Document | Element; selector?: string; ignorarAtributo?: string; alPrecargar?: (href: string) => void }
): () => void;

export function inspeccionarGrafoDag(
  mapaNodos?: Record<string, any>
): { total: number; senales: number; computados: number; nodos: Array<{ nombre: string; tipo: 'signal' | 'computed' | 'desconocido'; valor: any; esReactivo: boolean }> };

export function ejecutarMiniBenchmarkDom(opciones: {
  contenedor: Element;
  filas?: number;
  mutaciones?: number;
  presupuestoMs?: number;
}): { filas: number; mutaciones: number; crearMs: number; actualizarMs: number; swapMs: number; limpiarMs: number; totalMs: number; presupuestoMs: number; cumplePresupuesto: boolean };

export function auditarBrechasProyectoMita(entrada: {
  exportsPublicos: string[];
  textoTests: string;
  textoDocsAprende: string;
  textoRoadmap: string;
}): {
  resumen: {
    totalExports: number;
    testeados: number;
    sinTest: number;
    coberturaTestsPct: number;
    ejemplificados: number;
    sinEjemplo: number;
    coberturaEjemplosPct: number;
    roadmapCumplidos: number;
    roadmapEnBeta: number;
    roadmapPendientes: number;
    roadmapAvancePct: number;
  };
  faltanTestear: string[];
  faltanEjemplos: string[];
  roadmap: { cumplidos: string[]; enBeta: string[]; pendientes: string[] };
  recomendaciones: string[];
};
