# 🏛️ Arquitectura Core de MitaDOM (`v2.9.0`)

- **Actualizado:** `2026-11-30`
- **Dependencias en runtime:** `0` (100% Web Standards + ES Modules + Node 24).

MitaDOM reemplaza el Virtual DOM y Shadow DOM por **3 capas simples y predecibles**:

```text
[1. Signals Granulares]   -->  [2. MitaElement Light DOM]   -->  [3. Router + SSR/Streaming]
  crearEstadoLocal               alCrear -> render -> alMontar      dataRouter (3 modos)
  crearEstadoCompartido          vincularTexto / mostrarSi          renderizarStreamSSR
  crearEfecto / sinRastrear      Error Boundary + RAII Drop         hidratarSegunEstrategia
  Vue 3 DX (vue-dx)              CSS3 @scope Mobile-First           Caché ISR + ETag + SSE/WS
```

---

## 1. Mapa de los 13 Subpath Exports (Con Tipos TS/JS en Todos)

| Subpath Export | Archivo Fuente | Responsabilidad |
| :--- | :--- | :--- |
| `mita-dom` | `dist/mita-dom.js` | Entrada unificada completa |
| `mita-dom/signals` | `src/core/signals.js` | `Signal`, `crearEstadoLocal`, `crearEstadoCompartido`, `crearEfecto`, `sinRastrear` |
| `mita-dom/vue-dx` | `src/core/vueDx.js` | `computado`, `observar`, `definirProps`, `definirEmits`, `proveer`/`inyectar`, `vincularModelo` |
| `mita-dom/element` | `src/core/mitaElement.js` | Clase base `MitaElement` con ciclo de vida completo, Error Boundary y auto-limpieza |
| `mita-dom/async` | `src/core/asyncGraph.js` | `crearMemoAsincrono`, `crearEstadoVinculado`, `crearEstadoOptimistaConRollback`, `live()` SSE |
| `mita-dom/router` | `src/core/dataRouter.js` | Data Router multi-modo, nested routes `<mita-outlet>`, loaders/actions/fetchers, 3 capas auth, cookies HMAC |
| `mita-dom/streaming` | `src/core/streamingSsr.js` | `renderizarStreamSSR`, `diferirEnStream`, `esperarDatos`, `crearLimiteSuspense`, hidratación universal |
| `mita-dom/ssr-pro` | `src/core/ssrInfraYRealtime.js` | Vite Manifest, SSE/WebSockets, Resumability, Server Components HTML, Caché LRU/ISR, ETag `304`, Gzip, File Routing |
| `mita-dom/rust` | `src/core/rustGuard.js` | Borrow Checker inmutable (`&T`/`&mut T`) y ámbitos RAII anti-fugas |
| `mita-dom/props` | `src/core/propsYDefer.js` | `pasarPropsAElemento`, `renderizarVistaDiferida` (`@defer`) y `crearFormularioReactivoConSignals` |
| `mita-dom/ssr` | `src/core/ssr.js` | `renderizarVistaUniversal` y `MitaMeta` |
| `mita-dom/ui` | `src/utils/uiModeracionYComunidad.js` | Paginación, Chat Gate, Moderación `"DC"` y Perfiles |
| `mita-dom/devtools-panel` | `src/core/devtoolsPanel.js` | `<mita-devtools>`, `montarDevtoolsMita()` y `crearSnapshotDevtools()` |

---

## 2. Por Qué Light DOM + `@scope` Supera al Shadow DOM en Apps Web Reales
1. **SEO inmediato:** buscadores y lectores de pantalla ven el HTML semántico sin barreras.
2. **Estilos predecibles:** CSS `@scope (mi-componente)` encapsula estilos sin bloquear temas globales (`:root`, modo oscuro/claro) ni formularios nativos.
3. **Rendimiento sin diffing:** `vincularTexto()` actualiza únicamente el `TextNode` que cambió sin reconstruir árboles virtuales en memoria.
