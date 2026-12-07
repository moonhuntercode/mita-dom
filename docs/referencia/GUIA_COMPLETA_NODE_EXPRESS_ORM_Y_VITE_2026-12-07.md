# 🚂 Guía Completa Fullstack: Node.js + Express 5 + ORM (`Sequelize`/`Prisma`) + Vite con `mita-dom v2.10.0`

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Subpaths oficiales:** `mita-dom/orm` · `mita-dom/express` · `mita-dom/vite` · `mita-dom/http` · `mita-dom/router` · `mita-dom/errors`

---

## 1. Arquitectura Fullstack Recomendada

```
Navegador (Vite + Light DOM)              Servidor (Node.js 24 + Express 5)
────────────────────────────              ─────────────────────────────────
mitaVitePlugin (alias + AdBlock check)    crearRouterCrudExpressMita (REST CRUD)
crearClienteHttpMita (JSON + CircuitBrk)  crearRepositorioOrmMita
crearNavegadorMita (/api/v1/page)           ├─ Sequelize (MySQL/Postgres en Prod)
configurarControlDeErroresMita (errorHub)   ├─ Prisma (MySQL/Postgres en Prod)
                                            └─ Memoria integrada (Tests 0 setup)
                                          crearMiddlewareErroresExpressMita
```

---

## 2. Configuración con Vite (`mita-dom/vite`)

### `vite.config.js`
```js
import { defineConfig } from 'vite';
import { mitaVitePlugin } from 'mita-dom/vite';

export default defineConfig({
  plugins: [
    mitaVitePlugin({
      raiz: process.cwd(),
      aliasExtra: { '@server': `${process.cwd()}/src/server` },
      auditarAdBlock: true,
      modoEstrictoAdBlock: true
    })
  ]
});
```

### Autocompletado en VS Code (`jsconfig.json`)
Ejecuta una sola vez o usa `generarJsConfigAlias()` desde `mita-dom/vite` para sincronizar `@/*`, `@componentes/*`, `@stores/*`, `@shared/*` y `@styles/*`.

---

## 3. Capa ORM Agnóstica (`mita-dom/orm`)

### Por qué usar `crearRepositorioOrmMita`
- **Mismo código en Tests y Producción:** en tests pasas `adaptador: null` (usa Memoria en 0 ms); en producción pasas `crearAdaptadorSequelizeMita(Modelo)` o `crearAdaptadorPrismaMita(prisma.tabla)`.
- **Seguridad anti Mass-Assignment:** solo persiste columnas declaradas en `camposPermitidos`.
- **Unicidad y Validación:** rechaza duplicados en `camposUnicos` con `409 MITA_ORM_CONFLICT` y errores de dominio con `400 MITA_ORM_VALIDATION`.

```js
import {
  crearRepositorioOrmMita,
  crearAdaptadorSequelizeMita,
  crearAdaptadorPrismaMita
} from 'mita-dom/orm';

// Con Sequelize (MySQL/PostgreSQL):
const repoSequelize = crearRepositorioOrmMita({
  nombre: 'usuarios',
  camposPermitidos: ['username', 'apodo', 'ciudad'],
  camposUnicos: ['username'],
  adaptador: crearAdaptadorSequelizeMita(UserModel)
});

// Con Prisma:
const repoPrisma = crearRepositorioOrmMita({
  nombre: 'usuarios',
  camposPermitidos: ['username', 'apodo', 'ciudad'],
  camposUnicos: ['username'],
  adaptador: crearAdaptadorPrismaMita(prisma.user)
});
```

---

## 4. Servidor Node.js + Express 5 (`mita-dom/express`)

```js
import express from 'express';
import {
  crearRouterCrudExpressMita,
  crearMiddlewareErroresExpressMita,
  crearHandlerPaginaHibridaExpressMita
} from 'mita-dom/express';

const app = express();
app.use(express.json());

const api = express.Router();
crearRouterCrudExpressMita({
  router: api,
  repositorio: repoSequelize,
  rutaBase: '/usuarios',
  verificarPermiso: (req, accion) => (accion === 'eliminar' ? req.user?.rol === 'admin' : true)
});
api.get('/page', crearHandlerPaginaHibridaExpressMita({ resolverVista }));

app.use('/api/v1', api);
app.use(crearMiddlewareErroresExpressMita({ esProduccion: process.env.NODE_ENV === 'production' }));
```

---

## 5. Fallas Comunes en Proyectos Reales y Cómo `mita-dom v2.10.0` las Resuelve

| Falla Real Observada | Causa Habitual | Solución en `mita-dom v2.10.0` |
| :--- | :--- | :--- |
| `fetch` recibe `200 OK` HTML y rompe `data.database.engine` | Falta prefijo `/api/v1` y Express devolvió el fallback SSR | `crearClienteHttpMita` lanza `MITA_HTTP_HTML_INESPERADO` al instante |
| Componente monta leyendo la URL vieja al navegar SPA | `outerHTML` se reemplazó antes de `history.pushState` | `crearNavegadorMita` ejecuta `pushState` **antes** de montar `<main>` |
| Tarjetas invisibles en PC con Kaspersky / uBlock | Clases CSS `.ad-card` / `.ads-grid` / `.sponsor-card` | `mitaVitePlugin({ auditarAdBlock: true })` y `npx mita audit` |
| Mass Assignment o campos corruptos en `PATCH` | Pasar `req.body` directo a `Model.update()` | `camposPermitidos` + `validar()` en `crearRepositorioOrmMita` |
| Tests lentos que requieren levantar MySQL Docker local | Repositorio acoplado a Sequelize sin driver memoria | `adaptador: null` usa el driver en memoria idéntico en 0 ms |
| Stacktrace interno filtrado al navegador en producción | Falta middleware central de errores Express | `crearMiddlewareErroresExpressMita({ esProduccion: true })` |
