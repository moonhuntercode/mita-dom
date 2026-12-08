# 🤖 Informe Automático del Bot Auditor de Brechas (`mita-dom v2.12.0`)

> **Generado automáticamente por `npm run qa:bot` (`scripts/mita-gap-bot.js`)** · Fecha: `2026-12-08`
> Este informe permite detectar de un vistazo qué falta **testear**, qué keywords faltan **ejemplificar en tutoriales/laboratorios** y qué ítems de la **planificación** siguen en beta o pendientes.

---

## 📊 Resumen Ejecutivo de Cobertura Real

| Indicador Auditado | Resultado | Estado |
| :--- | :---: | :---: |
| **Exports públicos en `src/index.js`** | `205` símbolos | 📦 |
| **Cobertura de Tests (`test/*.test.js`)** | `170/205` (`82.9%`) | 🟡 Mejorar |
| **Cobertura de Ejemplos en `docs/aprende/`** | `110/205` (`53.7%`) | 🟡 En expansión |
| **Ítems de Roadmap Cumplidos (`✅`)** | `40` | ✅ |
| **Ítems en Laboratorio Beta (`🧪`)** | `2` | 🧪 |
| **Ítems Pendientes Abiertos (`🔜 / [ ]`)** | `1` | 📋 |
| **Avance Ponderado de Planificación** | `95.3%` | 🚀 |

---

## 🎯 Recomendaciones Prioritarias del Bot

1. Priorizar pruebas unitarias para 35 símbolo(s): ALTERNATIVAS_ANTI_ADBLOCK, CATALOGO_DIAGNOSTICOS_AGENTE, ESTRATEGIAS_RENDER_MITA, MITA_ERROR_EVENT, MitaAnim, MitaRouter.
2. Añadir casos de uso copiables en docs/aprende/ para 95 keyword(s): ALTERNATIVAS_ANTI_ADBLOCK, CATALOGO_DIAGNOSTICOS_AGENTE, CIENTIFICOS_DEMO, ESTRATEGIAS_RENDER_MITA, Easings, MitaDevtoolsPanel.
3. Quedan 1 ítem(s) abiertos en la planificación; evaluar prototipo en mita-dom/beta antes de congelar en v3.0.

---

## 🧪 1. Símbolos / Keywords Sin Cobertura Directa en `test/*.test.js` (35)

- `ALTERNATIVAS_ANTI_ADBLOCK`
- `CATALOGO_DIAGNOSTICOS_AGENTE`
- `ESTRATEGIAS_RENDER_MITA`
- `MITA_ERROR_EVENT`
- `MitaAnim`
- `MitaRouter`
- `PALETAS_COLORES_MITA`
- `REGEX_CLASES_BLOQUEABLES_ADBLOCK`
- `congelarProfundamenteInmutable`
- `crearAmbitoDom`
- `crearComputadoDag`
- `crearContextoRouter`
- `crearEfectoDag`
- `crearHeadPorPeticion`
- `crearManejadorEstatico`
- `crearMiddlewareExpressSSR`
- `crearRouterDatos`
- `crearRouterHash`
- `crearSenalDag`
- `ejecutarCicloDeRuta`
- `enableAIDevMode`
- `esFragmentoStream`
- `esSignalReactivo`
- `escaparHtmlSeguro`
- `extraerDatosFormulario`
- `invalidarConsultaHidratada`
- `leerDatosHidratacion`
- `limpiarHistorialErroresMita`
- `materializarVNode`
- `mitaHmrPlugin`
- `mitaResult`
- `montarRouterEnContenedor`
- `obtenerHuellaDispositivoLocal`
- `registrarLimpiezaDom`
- `suscribirErroresMita`

---

## 📚 2. Keywords Pendientes de Ejemplo Dedicado en `docs/aprende/` (95, mostrando primeros 40)

- `ALTERNATIVAS_ANTI_ADBLOCK`
- `CATALOGO_DIAGNOSTICOS_AGENTE`
- `CIENTIFICOS_DEMO`
- `ESTRATEGIAS_RENDER_MITA`
- `Easings`
- `MitaDevtoolsPanel`
- `MitaRouter`
- `MitaTween`
- `PALETAS_COLORES_MITA`
- `REGEX_CLASES_BLOQUEABLES_ADBLOCK`
- `auditarCodigoAntiAdBlocker`
- `calcularETag`
- `cambiarEstrategiaRender`
- `checkMitaDomVersion`
- `comprimirRespuestaHTTP`
- `congelarProfundamenteInmutable`
- `crearAccionServidorIsomorfica`
- `crearAlmacenSesionCookie`
- `crearAlmacenSesionMemoria`
- `crearContextoRouter`
- `crearControlSpam`
- `crearControladorAuth`
- `crearControladorCrudCategorias`
- `crearControladorPaginacion`
- `crearControladorSalaChatYGrupos`
- `crearErrorDeRuta`
- `crearEstadoVinculado`
- `crearFetcherConCacheYEstados`
- `crearFormularioReactivoConSignals`
- `crearFormularioReusable`
- `crearFuncionServidor`
- `crearFuncionServidorEnVivo`
- `crearGestorBitacoraPorHora`
- `crearGestorConsentimiento`
- `crearGestorGamificacionLectura`
- `crearGestorPerfilesYDispositivo`
- `crearGestorTemaYAnimacionNavegacion`
- `crearHeadPorPeticion`
- `crearManejadorEstatico`
- `crearMiddlewareExpressSSR`

---

## 🗺️ 3. Ítems Pendientes Detectados en Planificación (1)

- | **2. Reactividad Push-Pull DAG** | Unificar `Signal` clásico (`src/core/signals.js`) sobre el motor DAG en `v3.0.0` | **🔜 Pendiente (`v3.0.0`)** | Hoy coexisten `signals.js` (retrocompatible 100%) y `signalsDag.js` (`mita-dom/dag`); en `v3.0.0` unificar motor interno conservando guards/persistKey | Roadmap `v3.0.0` |

---

## 🛠️ Cómo Ejecutar Este Bot en Cualquier Momento

```powershell
npm run qa:bot
# o desde CLI instalado:
npx mita audit:gaps
```
