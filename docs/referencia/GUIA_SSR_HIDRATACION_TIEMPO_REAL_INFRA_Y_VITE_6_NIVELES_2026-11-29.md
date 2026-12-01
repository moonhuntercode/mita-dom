# 🌊 Guía Modular SSR + Hidratación Profesional en 6 Niveles: Express 5, Node.js 24 y Vite 8 (`mita-dom/ssr-pro`)

- **Fecha:** `2026-11-29`
- **Subpath Exports:** `mita-dom/router`, `mita-dom/streaming`, `mita-dom/ssr-pro`
- **Arquitectura:** `0` dependencias externas, 100% Web Standards (`Request`, `Response`, `ReadableStream`, `CompressionStream`, `crypto.subtle`, `EventSource`, `WebSocket`) + Express 5 + Vite 8 (`manifest.json`).

---

## 🗺️ Mapa de los 6 Niveles Implementados en `mita-dom@2.9.0`

| Nivel | Capacidades Reales Verificadas | APIs en MitaDOM |
| :---: | :--- | :--- |
| **Nivel 1** | `renderToString`, `renderToReadableStream`, Routing SSR, Estado serializado (`__MITA_HYDRATION__`), Detección de Hydration Mismatch | `renderizarAStringSSR`, `renderizarStreamSSR`, `crearManejadorEstatico`, `detectarDesajusteHidratacion`, `leerDatosHidratacion` |
| **Nivel 2** | Streaming SSR Out-of-Order, Suspense SSR, **Vite Asset Manifest (`manifest.json`)**, `modulepreload` & `prefetch` | `diferirEnStream`, `esperarDatos`, `crearLimiteSuspense`, `resolverManifiestoVite`, `generarLinksPrefetch` |
| **Nivel 3** | **SSE** (`text/event-stream` servidor + cliente reactivo) y **WebSockets** bidireccionales reconectables con cola offline | `crearRespuestaSSE`, `crearClienteSSE`, `crearClienteWebSocket` |
| **Nivel 4** | **Islands Architecture**, **Partial Hydration**, **Resumability** por delegación (0 JS al arrancar) y **Server Components HTML** | `hidratarSegunEstrategia`, `definirComponenteServidor`, `serializarEstadoResumible`, `activarResumabilidadPorDelegacion` |
| **Nivel 5** | **Caché LRU / Redis**, **ISR (`ttl` + `staleWhileRevalidate`)**, **Edge Rendering**, **ETags (`304`)** y **Compresión `gzip`** | `crearCacheLRU`, `crearCacheISR`, `calcularETag`, `aplicarETagAResponse`, `comprimirRespuestaHTTP` |
| **Nivel 6** | **File-Based Routing** (`pages/index.js`, `[id].js`, `[...slug].js`, `_layout.js`, `api/*`), Loaders, Actions y Error Boundaries | `construirRutasDesdeMapaArchivos`, `crearManejadorPeticionSSR`, `crearMiddlewareExpressSSR` |

---

## 🏗️ Cómo Hacer SSR + Hidratación Correctamente (Sin Bugs ni Mismatch)

### Regla de Oro de la Hidratación en MitaDOM
1. **Nunca uses estado no-determinista directo en `render()` de servidor** (`Date.now()`, `Math.random()`, `window.innerWidth`): pásalo desde `loader()` para que servidor y cliente vean exactamente lo mismo.
2. **Adopta el estado serializado en cliente (`Queries Render Once`)**: lee `window.__MITA_HYDRATION__` con `hidratarConsultaUnaVez()` para evitar un segundo `fetch` redundante al hidratar.
3. **Verifica desajustes en desarrollo**: usa `detectarDesajusteHidratacion(raiz, htmlEsperado)` para detectar discrepancias de marcado entre servidor y navegador.
4. **Usa Hidratación Parcial (`HYBRID`) siempre que puedas**: deja el 80% de tu página (Hero, artículos, footer) como HTML puro de `0 KB` JS y coloca `mita-client="only | interaction | visible | idle"` únicamente en los widgets interactivos.

---

## ⚙️ Integración Real Completa: Express 5 + Node.js 24 + Vite 8 (`manifest.json`)

### 1. `vite.config.js` (Generar `.vite/manifest.json` en Producción)
```js
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    manifest: true, // Genera dist/client/.vite/manifest.json para resolverManifiestoVite()
    outDir: 'dist/client',
    rollupOptions: {
      input: 'src/entry-client.js'
    }
  }
});
```

### 2. `server.js` (Express 5 + Vite Dev/Prod + File-Based Routing + ISR + ETag + Gzip + SSE)
```js
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  crearManejadorPeticionSSR,
  crearMiddlewareExpressSSR,
  diferirEnStream
} from 'mita-dom/streaming';
import {
  resolverManifiestoVite,
  crearCacheISR,
  aplicarETagAResponse,
  comprimirRespuestaHTTP,
  crearRespuestaSSE,
  construirRutasDesdeMapaArchivos,
  definirComponenteServidor
} from 'mita-dom/ssr-pro';

const esProd = process.env.NODE_ENV === 'production';
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 1. Nivel 2: Cargar manifest.json de Vite en producción (inyecta CSS, modulepreload y entry JS)
const manifiesto = esProd
  ? JSON.parse(fs.readFileSync(path.resolve('dist/client/.vite/manifest.json'), 'utf8'))
  : null;

const assets = manifiesto
  ? resolverManifiestoVite(manifiesto, 'src/entry-client.js', {
      base: '/',
      entradasPrefetch: ['src/pages/about.js']
    })
  : {
      headHtml: '<script type="module" src="/@vite/client"></script>',
      scriptsHtml: '<script type="module" src="/src/entry-client.js"></script>'
    };

// 2. Nivel 4: Componente Solo-Servidor Asíncrono (0 KB de JS enviado al navegador)
const TablaProductosSSR = definirComponenteServidor('tabla-productos', async ({ categoria }) => {
  const filas = [{ id: 1, nombre: `Café Boliviano (${categoria})` }];
  return `<ul>${filas.map((p) => `<li>${p.nombre}</li>`).join('')}</ul>`;
});

// 3. Nivel 6: File-Based Routing (pages/index.js, pages/products/[id].js, pages/api/users.js)
const rutas = construirRutasDesdeMapaArchivos({
  'pages/_layout.js': {
    render: () => `
      <header><nav><a href="/">Inicio</a> <a href="/products/42">Producto #42</a></nav></header>
      <main id="app"><mita-outlet></mita-outlet></main>
      ${assets.scriptsHtml}
    `
  },
  'pages/index.js': {
    meta: () => ({ title: 'Tienda MitaDOM — Bolivia' }),
    render: ({ diferir }) => `
      <h1>Catálogo SSR + Streaming</h1>
      ${diferir(
        diferirEnStream(TablaProductosSSR.renderizarEnServidor({ categoria: 'Altura' }), {
          id: 'catalogo',
          fallback: '<p aria-busy="true">Cargando productos...</p>',
          renderizar: (html) => html
        })
      )}
      <aside mita-client="interaction" data-mita-isla="carrito-mini">
        <button type="button">🛒 Abrir Carrito</button>
      </aside>
    `
  },
  'pages/products/[id].js': {
    loader: ({ params }) => ({ id: params.id, nombre: `Producto #${params.id}` }),
    render: ({ datos }) => `<article><h1>${datos.nombre}</h1></article>`
  },
  'pages/api/users.js': {
    // Resource Route automática -> responde application/json
    loader: () => ({ usuarios: ['Ana', 'Victor'] })
  }
});

// 4. Nivel 5: Caché ISR (60s fresco + 300s stale-while-revalidate; enchufa Redis vía `almacen`)
const cacheISR = crearCacheISR({ ttlSegundos: 60, staleWhileRevalidateSegundos: 300 });
const manejadorBase = crearManejadorPeticionSSR({ rutas, streaming: true });

// 5. Nivel 3: Endpoint SSE en tiempo real (notificaciones, dashboards, progreso)
app.get('/api/eventos', (req, res) => {
  const sseRes = crearRespuestaSSE(async (canal) => {
    canal.enviar({ tipo: 'conectado', hora: Date.now() }, { evento: 'estado', id: '1' });
    const intervalo = setInterval(() => {
      canal.enviar({ ventasHoy: 148 }, { evento: 'kpi' });
    }, 3000);
    req.on('close', () => {
      clearInterval(intervalo);
      canal.cerrar();
    });
  });

  res.status(sseRes.status);
  sseRes.headers.forEach((v, k) => res.setHeader(k, v));
  const reader = sseRes.body.getReader();
  (async () => {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    res.end();
  })();
});

// 6. Middleware SSR con ISR + ETag (304) + Compresión gzip
app.use(
  crearMiddlewareExpressSSR(async (request) => {
    const url = new URL(request.url);
    // Para rutas estáticas o GET cacheables, usar ISR + ETag + Gzip
    if (request.method === 'GET' && url.pathname.startsWith('/products/')) {
      const { valor: html, estadoCache } = await cacheISR.obtenerORegenerar(url.pathname, async () => {
        const resSSR = await manejadorBase(request);
        return resSSR.text();
      });
      const resBase = new Response(html, {
        status: 200,
        headers: { 'content-type': 'text/html; charset=utf-8', 'X-Mita-Cache': estadoCache }
      });
      const resEtag = await aplicarETagAResponse(request, resBase);
      return comprimirRespuestaHTTP(request, resEtag);
    }
    // Para Streaming SSR directo (TTFB instantáneo)
    return manejadorBase(request);
  })
);

if (esProd) app.use('/assets', express.static(path.resolve('dist/client/assets')));
app.listen(3000);
```

---

## 📡 Nivel 3: SSE vs WebSockets en el Cliente

| Caso de Uso | Tecnología Recomendada | API en MitaDOM |
| :--- | :--- | :--- |
| Notificaciones, dashboards KPI, logs en vivo, progreso de tareas | **SSE** (Servidor → Cliente sobre HTTP normal con reconexión nativa) | `crearRespuestaSSE()` + `crearClienteSSE('/api/eventos')` |
| Chats en vivo, colaboración multiusuario, cursores compartidos, juegos | **WebSockets** (Bidireccional de baja latencia) | `crearClienteWebSocket('wss://mi-app.bo/ws')` |

```js
import { crearClienteSSE, crearClienteWebSocket } from 'mita-dom/ssr-pro';
import { crearEfecto } from 'mita-dom/signals';

// SSE: unidireccional servidor -> cliente
const sse = crearClienteSSE('/api/eventos', { eventos: ['kpi', 'estado'] });
crearEfecto(() => {
  console.log('KPI en vivo:', sse.estado.get().datos);
});

// WebSocket: bidireccional con cola offline y backoff exponencial automático
const ws = crearClienteWebSocket('wss://mi-app.bo/chat', { maxReintentos: 5 });
ws.enviar({ sala: 'general', texto: 'Hola desde Bolivia!' });
```

---

## ⚡ Nivel 4: Resumability Ligera (0 KB Hidratación Inicial, Tipo Qwik)

```js
// En el servidor: serializas el estado y declaras la acción en el atributo HTML
import { serializarEstadoResumible } from 'mita-dom/ssr-pro';

const htmlServidor = `
  <button type="button" data-mita-on-click="sumar" data-mita-state-id="contador">
    Sumar (0)
  </button>
  ${serializarEstadoResumible({ contador: 0 })}
`;

// En el cliente: 0 JS de componentes ejecutado al cargar; se carga perezosamente recién al hacer clic
import { activarResumabilidadPorDelegacion } from 'mita-dom/ssr-pro';

activarResumabilidadPorDelegacion({
  cargadoresAccion: {
    sumar: async () => ({ elemento, estado, guardarEstado }) => {
      const siguiente = Number(estado || 0) + 1;
      guardarEstado(siguiente);
      elemento.textContent = `Sumar (${siguiente})`;
    }
  }
});
```

---

## 🗄️ Nivel 5: Conectar Redis al Motor ISR (`crearCacheISR`)

```js
import { createClient } from 'redis';
import { crearCacheISR } from 'mita-dom/ssr-pro';

const redis = createClient({ url: process.env.REDIS_URL });
await redis.connect();

export const cacheISRRedis = crearCacheISR({
  ttlSegundos: 60,
  staleWhileRevalidateSegundos: 600,
  almacen: {
    async get(k) {
      const raw = await redis.get(`mita:isr:${k}`);
      return raw ? JSON.parse(raw) : undefined;
    },
    async set(k, v) {
      await redis.set(`mita:isr:${k}`, JSON.stringify(v), { EX: 660 });
    },
    async delete(k) {
      await redis.del(`mita:isr:${k}`);
    }
  }
});
```
