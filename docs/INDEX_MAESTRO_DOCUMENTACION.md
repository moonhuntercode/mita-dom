# 🗺️ Índice Maestro Ordenado por Niveles y Responsabilidades — `mita-dom v2.12.0`

**Última reorganización:** `2026-12-08 (-04:00, Bolivia)`  
**Objetivo:** Poner orden total a toda la documentación de `mita-dom` con una ruta clara según tu objetivo (aprender rápido, consultar keywords, ver ejemplos por caso de uso, integrar Node/Express/ORM/Vite o publicar versiones).

---

## 1. ⏱️ Empieza Aquí (Ruta Rápida para Nuevos Proyectos)

| Orden | Guía | Qué Aprendes |
| :-: | :--- | :--- |
| **0** | [🔬 Guía de Investigación, Casos de Uso y Justificación de CADA Keyword (`v2.11 → v2.12`)](./aprende/GUIA_INVESTIGACION_CASOS_DE_USO_Y_KEYWORDS_V2_12.md) | Organizada en **5 Niveles (N1 → N5)**: para qué sirve cada keyword nuevo, qué falla evita, ejemplos y glosario. |
| **1** | [🧱 Guía Completa `v2.11.0`: Cero `innerHTML`, DAG Signals, Hidratación, Routing Prefetch y SWR](./aprende/DOM_GRANULAR_SIGNALS_DAG_HIDRATACION_ROUTING_Y_FETCHING_V2_11.md) | `mita-dom/dom`, `mita-dom/dag`, `mita-dom/hydrate`, `crearConsultaSWR`, `crearNavegadorMita` avanzado + Glosario completo. |
| **2** | [🎓 Tutorial Práctico `v2.11.0`: Mejoras de Hoy Paso a Paso + Cómo se Reparó Cada Fallo QA](./aprende/TUTORIAL_PRACTICO_V2_11_HOY_DOM_DAG_HIDRATACION_SWR.md) | Construye un módulo completo sin `innerHTML` y entiende los 3 fallos QA resueltos hoy. |
| **3** | [⏱️ Guía en 15 Minutos](./aprende/GUIA_EN_15_MINUTOS_MITA_DOM_2026-12-07.md) | De `npm install` a tu primera app Light DOM reactiva con `errorHub`. |
| **4** | [📘 Guía Canónica: 8 Primitivas + Glosario](./aprende/GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md) | Las 8 funciones oficiales recomendadas y diccionario técnico simple. |
| **5** | [🛠️ Tutorial Desde 0: CLI, Web Components y Ciclo de Vida](./aprende/TUTORIAL_DESDE_CERO_CLI_WEB_COMPONENTS_Y_CICLO_DE_VIDA_2026-11-30.md) | Uso de terminal `npx mita` y ciclo completo `alCrear → render → alMontar → alDesmontar`. |

---

## 2. 🔑 Keywords, Ejemplos y Casos de Uso (Dos Rutas Separadas)

| Ruta | Guía | Para Qué Sirve |
| :--- | :--- | :--- |
| **Diccionario Breve** | [🔑 Guía Breve de Cada Keyword de `mita-dom`](./aprende/GUIA_BREVE_KEYWORDS_MITA_DOM_2026-12-07.md) | Resumen en 1 línea de **qué hace cada función/keyword** y cuándo usarla. |
| **Ejemplos Separados** | [🧪 Ejemplos y Casos de Uso por Keyword](./aprende/EJEMPLOS_Y_CASOS_DE_USO_POR_KEYWORD_2026-12-07.md) | Código completo copiable + caso de uso real para cada keyword y mejora `v2.10.0`. |
| **Conceptos Base** | [📡 Signals](./aprende/SIGNALS_PROFUNDO.md) · [🔀 Condicional](./aprende/CONDITIONAL_RENDERING.md) · [🚫 Anti-Patrones](./aprende/ANTI_PATRONES.md) · [🎨 CSS3](./aprende/CSS_MODERNO.md) | Profundización por tema. |

---

## 3. 🚂 Fullstack Real: Vite + Node.js + Express 5 + ORM

| Guía | Contenido Exacto |
| :--- | :--- |
| [🚂 Guía Completa Node.js + Express 5 + ORM + Vite (`v2.10.0`)](./referencia/GUIA_COMPLETA_NODE_EXPRESS_ORM_Y_VITE_2026-12-07.md) | `mita-dom/orm` (Sequelize/Prisma/Memoria), `mita-dom/express` (CRUD REST, errores JSON, `/api/v1/page`), `mita-dom/vite` (`mitaVitePlugin`, aliases, AdBlock check) y tabla de fallas comunes. |
| [🌊 Plataforma SSR 6 Niveles](./referencia/GUIA_SSR_HIDRATACION_TIEMPO_REAL_INFRA_Y_VITE_6_NIVELES_2026-11-29.md) | Streaming SSR, SSE/WebSockets, caché LRU/ISR, ETags y Vite Manifest. |
| [🎓 Guía Maestra Anti-RSC, Hidratación y 3 Capas](./referencia/GUIA_MAESTRA_RSC_HIDRATACION_ESTRATEGIAS_EXPRESS_Y_RUTAS_PROTEGIDAS_2026-11-29.md) | Estrategias CSR/SSR/SSG/Hybrid y rutas protegidas. |

---

## 4. 📖 Referencia API Oficial

- [🧭 Overview Referencia API](./referencia/REF_OVERVIEW_MITADOM.md)
- [⚡ Signals y Hooks](./referencia/REF_SIGNALS_Y_HOOKS.md)
- [🧩 Componentes, Ciclo y Directivas](./referencia/REF_COMPONENTES_CICLO_Y_DIRECTIVAS.md)
- [🌐 Client, Server y Static APIs](./referencia/REF_CLIENT_SERVER_Y_STATIC_APIS.md)
- [🛡️ Rules, Lints y DevTools](./referencia/REF_RULES_LINTS_DEVTOOLS_Y_LEGACY.md)
- [🤖 API Auto-Documentada (`100%` exports reales)](./referencia/AUTO_API_REFERENCIA.md)

---

## 5. 🔍 Auditoría, Plan Priorizado y Publicación

- [📋 Auditoría Exhaustiva de Planificación (`✅ Cumplido` vs `🧪 Beta` vs `❌ Pendiente` + Plan de Laboratorios)](./referencia/AUDITORIA_PLANIFICACION_CUMPLIMIENTO_Y_PENDIENTES_V2_12.md)
- [🤖 Informe Automático del Bot Auditor de Brechas (Tests, Ejemplos y Roadmap)](./referencia/INFORME_BOT_BRECHAS_Y_PENDIENTES_AUTO.md)
- [🧭 Plan Maestro Estratégico y Seguimiento `✅ Hecho vs 🔜 Pendiente` (`v2.11 → v3.0`)](./referencia/PLAN_MAESTRO_ESTRATEGICO_V2_11_A_V3_2026-12-08.md)
- [🔍 Auditoría Integral `mita-dom v2.10.0` (Qué Faltaba, Mejoras y Fallas)](./referencia/AUDITORIA_INTEGRAL_MITA_DOM_V2_10_2026-12-07.md)
- [🗺️ Plan de Acción Priorizado `P0–P5` + Tablero `✅/❌` + KPIs](./referencia/PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md)
- [🚀 Guía Paso a Paso para Publicar Nueva Versión (`v2.11.0`, NPM + GitHub Release)](./referencia/GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md)
- [📜 Changelog Consolidado](./changelogs/CHANGELOG.md)
