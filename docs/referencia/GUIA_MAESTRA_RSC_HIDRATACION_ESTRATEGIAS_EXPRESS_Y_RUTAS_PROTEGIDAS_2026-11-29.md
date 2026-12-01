# 🎓 Guía Maestra `v2.9.0`: Por Qué No RSC Propietario, Glosario Dual, Hidratación Universal, Navigation API, Rutas Protegidas (3 Capas), Express/Node y DevTools

- **Fecha:** `2026-11-29`
- **Versión:** `mita-dom@2.9.0` (`mita-dom/router`, `mita-dom/streaming`, `mita-dom/devtools-panel`)
- **Audiencia:** Desarrolladores junior/negocio (secciones no técnicas) y arquitectos Full-Stack (Node.js 24, Express 5, Docker Swarm).

---

## 1. 🧠 ¿Por Qué MitaDOM Descartó Implementar un Protocolo RSC Propietario?

### Explicación Simple (No Técnica)
Imagina un restaurante (**el servidor**) que envía platos a tu mesa (**el navegador**):
- **Enfoque RSC (React Server Components):** El chef no te manda comida lista; te manda piezas de Lego en un idioma secreto propio (**protocolo Flight**) y obliga a que en tu mesa haya un traductor gigante de React que sepa armar esas piezas especiales solo compatibles con esa franquicia. Si cambia la versión del traductor o quieres usar otro restaurante, todo se acopla al mismo ecosistema.
- **Enfoque MitaDOM (Light DOM + Streaming HTML + Web Components):** El chef te sirve **HTML real estándar** por turnos (primero la sopa instantánea — *shell* — y luego los platos fuertes apenas salen de la parrilla — *Streaming SSR*). Cualquier navegador del planeta entiende HTML de forma nativa sin traductores secretos, y solo las partes interactivas (como el botón de "Pedir cuenta" o un carrito) despiertan su pequeño Web Component (**Hidratación por Islas**).

### Justificación Técnica Profunda (Arquitectura e Ingeniería)

| Dimensión Técnica | Protocolo RSC Propietario (*Flight*) | MitaDOM `v2.9.0` (Light DOM + Streaming HTML + Islas) |
| :--- | :--- | :--- |
| **Formato en red** | Formato propietario acoplado al Virtual DOM y al bundler (Webpack/Turbopack/Vite RSC plugin) | **HTML5 estándar + `<template>` + `ReadableStream<Uint8Array>`** (100% Web Standards) |
| **Costo JS de secciones estáticas** | `0 KB` en cliente (el árbol RSC se serializa como JSON/Flight) | **`0 KB` en cliente** (en modo `HYBRID`, solo los nodos `[mita-client]` ejecutan JS) |
| **Tiempo al Primer Byte (TTFB)** | Rápido vía streaming Flight | **Rápido vía `renderizarStreamSSR()`** (*out-of-order HTML streaming*, ~240 bytes de swap script) |
| **Complejidad de mantenimiento** | Muy alta: serialización de closures, límites `"use client"` / `"use server"`, doble compilación del grafo de módulos | **Mínima y predecible (Década Estable):** un solo estándar Web Components + `window.__MITA_HYDRATION__` |
| **Interoperabilidad** | Solo funciona dentro del runtime React | Funciona con **Express 5, Node 24, Cloudflare Workers, Nginx, SEO bots y HTML puro sin JS** |

**Conclusión:** Implementar un protocolo binario RSC propietario en una librería Light DOM de `0` dependencias añadiría cientos de kilobytes de compilador/runtime para resolver un problema que **Streaming HTML + Islas `[mita-client]` + `crearFuncionServidor()` + `window.__MITA_HYDRATION__`** ya resuelve de forma más simple, auditable y duradera.

---

## 2. 📖 Glosario Dual (No Técnico + Técnico)

| Concepto | 💡 Explicación No Técnica (Vida Real) | ⚙️ Definición Técnica Exacta |
| :--- | :--- | :--- |
| **RSC (Server Components)** | Recetas que se cocinan solo en la cocina y llegan por un protocolo privado del restaurante. | Componentes que se ejecutan exclusivamente en servidor y transmiten un árbol virtual serializado (Flight) al cliente. |
| **Light DOM** | Muebles reales puestos directamente en la sala, visibles para todos. | El árbol DOM nativo estándar sin encapsulación Shadow DOM; 100% indexable por SEO y estilable con CSS `@scope`. |
| **SSR (Server-Side Rendering)** | Te entregan la casa ya construida antes de que entres. | Generación de HTML completo en Node/Express por cada petición HTTP (`crearManejadorPeticionSSR`). |
| **Streaming SSR (Out-of-Order)** | Te sirven la bebida y entrada al instante mientras el plato fuerte termina de cocinarse y llega apenas está listo. | Envío progresivo vía `ReadableStream<Uint8Array>`: primero el shell + fallbacks, luego `<template>` + `window.__mitaSwap(id)` conforme resuelve cada promesa. |
| **Suspense / `<Await>`** | Un letrero "En preparación" que desaparece automáticamente cuando llega el pedido, o avisa si se acabó un ingrediente. | Frontera declarativa (`esperarDatos`, `crearLimiteSuspense`) que coordina promesas con `fallback`, `umbralMs` anti-parpadeo y Error Boundary `enError`. |
| **Hidratación (Hydration)** | Conectar la electricidad a una casa que ya llegó construida para que los interruptores funcionen. | Proceso en el navegador que adopta el HTML del servidor y `window.__MITA_HYDRATION__` enlazando Signals y listeners sin volver a dibujar ni refetchear. |
| **Hybrid / Islands Architecture** | Solo pones electricidad en la lámpara y la TV; las paredes y muebles quedan sin cables. | El servidor renderiza toda la página en HTML estático y el cliente hidrata únicamente los bloques marcados con `mita-client="only\|interaction\|visible\|idle"`. |
| **Queries Render Once** | Si el mesero ya te trajo la carta en la mano, no vuelves a pedir otra carta al sentarte. | Patrón `hidratarConsultaUnaVez(clave, fn)`: adopta datos serializados por SSR sin disparar un segundo `fetch` en el navegador hasta que se invaliden. |
| **Granular Data Fetching** | Pedir solo el ingrediente que cambió en vez de volver a comprar todo el mercado. | Carga selectiva con `loader` paralelos, `crearFetcher()` (sin recargar URL), caché TTL y disparo bajo demanda (`al-hacer-click` vs `automatico-al-entrar`). |
| **Navigation API (`window.navigation`)** | El GPS moderno integrado de fábrica en el auto, reemplazando mapas en papel viejos. | API nativa W3C que intercepta navegaciones SPA del mismo origen con `event.intercept()` y `AbortSignal` integrado (con fallback a `History API`). |
| **Pathless Route (Ruta Sin Segmento)** | Un guardia invisible en la puerta de un pasillo que cuida 3 oficinas sin cambiar el nombre de la calle. | Ruta padre sin propiedad `path` que agrupa hijos (`/account`, `/account/orders`) para compartir un guard o layout sin alterar la URL. |
| **Open Redirect (`safeNext`)** | Un letrero falso que, al salir del banco, te desvía a una tienda trampa en otra ciudad. | Vulnerabilidad donde `?next=//attacker.example` redirige a otro dominio; mitigada en servidor con `validarSiguienteRutaSegura()`. |
| **Defensa en 3 Capas** | Reja en la calle (Middleware) + guardia en el pasillo (Route Guard) + llave en la caja fuerte (Server Function). | Validar `userId` en el middleware HTTP, en el guard del router y dentro de cada función de servidor usando siempre la sesión del request. |
| **Request-Scoped Context** | Una bandeja exclusiva por cada cliente para que nunca se mezclen pedidos de dos mesas. | `crearContextoRouter()` + `crearHeadPorPeticion()`: estado aislado por petición HTTP, evitando fugas entre usuarios concurrentes en Node/Express. |

---

## 3. 💧 Tutorial Completo: Cómo Usar SSR, Hybrid, SSG, CSR e Hidratación en Todas las Estrategias

### 3.1. Estrategia `CSR` (Single Page App Pura)
Todo se monta en el navegador (ideal para paneles internos privados sin SEO):

```js
import { crearRouterNavegador, montarRouterEnContenedor } from 'mita-dom/router';
import { hidratarSegunEstrategia } from 'mita-dom/streaming';

hidratarSegunEstrategia({
  modo: 'CSR',
  raiz: document.querySelector('#app'),
  alHidratar: async ({ raiz }) => {
    const router = crearRouterNavegador(rutasApp, { usarNavigationApi: true });
    const detener = montarRouterEnContenedor(router, raiz);
    await router.iniciar();
    return () => {
      detener();
      router.destruir();
    };
  }
});
```

### 3.2. Estrategia `SSR` + "Queries Render Once" (0 Doble Fetch)
El servidor renderiza el HTML y serializa `window.__MITA_HYDRATION__`. El cliente adopta esos datos **sin volver a llamar a la API**:

```js
// entry-client.js (Navegador)
import { crearRouterNavegador, montarRouterEnContenedor } from 'mita-dom/router';
import {
  hidratarSegunEstrategia,
  hidratarConsultaUnaVez,
  leerDatosHidratacion
} from 'mita-dom/streaming';

hidratarSegunEstrategia({
  modo: 'SSR',
  raiz: document.querySelector('#app'),
  alHidratar: async ({ raiz }) => {
    // 1. Adopta 'current-user' desde window.__MITA_HYDRATION__ (origen: 'hidratacion-ssr', 0 fetch extra)
    const { valor: usuario } = await hidratarConsultaUnaVez('current-user', () =>
      fetch('/api/me').then((r) => r.json())
    );

    // 2. Arranca el Data Router hidratado (datosHidratacion evita re-ejecutar loaders iniciales)
    const router = crearRouterNavegador(rutasApp, {
      datosHidratacion: leerDatosHidratacion(),
      usarNavigationApi: true,
      restaurarScrollAuto: true
    });
    const detener = montarRouterEnContenedor(router, raiz);
    return () => {
      detener();
      router.destruir();
    };
  }
});
```

### 3.3. Estrategia `HYBRID` (Islands Architecture — El Mejor Equilibrio SEO + Performance)
El servidor envía todo el artículo/catálogo como HTML estático (`0 KB` de JS ejecutado) y el cliente **solo hidrata los bloques interactivos** marcados con `mita-client`:

```html
<!-- HTML entregado por el servidor -->
<main>
  <article>
    <h1>Ofertas Laborales en Santa Cruz</h1>
    <p>Contenido SEO 100% estático (0 JS en cliente).</p>
  </article>

  <!-- Isla 1: se hidrata al instante -->
  <section mita-client="only" data-mita-isla="buscador-empleos"></section>

  <!-- Isla 2: se hidrata recién cuando el usuario pasa el mouse o hace clic -->
  <aside mita-client="interaction" data-mita-isla="chat-soporte">
    <button type="button">💬 Abrir Chat</button>
  </aside>

  <!-- Isla 3: se hidrata cuando entra en pantalla (IntersectionObserver) -->
  <footer mita-client="visible" data-mita-isla="newsletter-form"></footer>
</main>
```

```js
// entry-client.js (Hidratación selectiva de islas)
import { hidratarSegunEstrategia } from 'mita-dom/streaming';

const reporte = hidratarSegunEstrategia({
  modo: 'HYBRID',
  raiz: document,
  islas: {
    'buscador-empleos': (el, datosSSR) => {
      // Conecta solo este formulario con Signals
      el.dataset.listo = 'true';
      return () => { /* limpieza opcional */ };
    },
    'chat-soporte': (el) => {
      el.innerHTML = '<p>✅ Chat conectado tras interacción</p>';
    },
    'newsletter-form': (el) => {
      el.dataset.observado = 'true';
    }
  }
});

console.log(reporte.islasHidratadas, reporte.islasDiferidas);
```

### 3.4. Estrategia `SSG` (Sitio Estático Precompilado)
En tiempo de build ejecutas `leerStreamComoTexto(res.body)` y guardas el `.html` en disco. En el cliente:

```js
hidratarSegunEstrategia({
  modo: 'SSG',
  raiz: document.querySelector('#app'),
  alHidratar: ({ raiz }) => {
    // El HTML estático ya está pintado; solo enlazamos eventos sobre botones existentes
    const btn = raiz?.querySelector('#btn-tema');
    const toggle = () => document.documentElement.classList.toggle('dark');
    btn?.addEventListener('click', toggle);
    return () => btn?.removeEventListener('click', toggle);
  }
});
```

---

## 4. 🧭 Navigation API + Routing + Granular Data Fetching

`crearRouterNavegador` integra **`window.navigation` (Navigation API)** automáticamente (`usarNavigationApi: true`, con fallback transparente a `History API`):

```js
import { crearRouterNavegador, montarRouterEnContenedor } from 'mita-dom/router';
import { crearControladorFetchingPorModo } from 'mita-dom/devtools';

// 1. Router conectado a Navigation API (intercepta <a href="..."> del mismo origen sin recargar)
const router = crearRouterNavegador(
  [
    {
      id: 'root',
      path: '/',
      render: () => '<nav><a href="/empleos/42">Ver Empleo #42</a></nav><mita-outlet></mita-outlet>',
      children: [
        {
          id: 'empleo',
          path: 'empleos/:id',
          loader: async ({ params, signal }) => {
            // AbortSignal automático si el usuario hace clic rápido en otro enlace
            const r = await fetch(`/api/empleos/${params.id}`, { signal });
            return r.json();
          },
          render: ({ datos }) => `<article><h1>${datos.titulo}</h1></article>`
        }
      ]
    }
  ],
  { usarNavigationApi: true, viewTransition: true }
);

// 2. Precarga al pasar el mouse (intent preload)
document.addEventListener('pointerenter', (e) => {
  const link = e.target?.closest?.('a[href^="/"]');
  if (link) router.precargarRuta(link.getAttribute('href'));
}, true);

// 3. Fetcher granular sin cambiar la URL (ej. botón "Guardar en favoritos")
const favFetcher = router.crearFetcher();
await favFetcher.enviar('/api/favoritos', { metodo: 'POST', datos: { id: '42' } });

// 4. Data Fetching granular por modo (Click bajo demanda vs Automático con caché TTL)
const fetchReportes = crearControladorFetchingPorModo({
  nombreEstado: 'panel:reportes',
  modoDisparo: 'al-hacer-click', // 0 llamadas de red hasta que el usuario pulse el botón
  tiempoCacheMs: 60_000,
  cargadorAsyncFn: () => fetch('/api/reportes').then((r) => r.json())
});
```

---

## 5. 🛡️ Rutas Protegidas: Defensa en 3 Capas (Patrón SolidStart en MitaDOM)

Un visitante **sin sesión** puede intentar acceder a un área protegida (`/account`, `/account/orders`, `/account/addresses`) por **3 caminos distintos**:
1. **Cargando la URL directamente** (recarga o marcador) → lo detiene la **Capa 1 (Middleware HTTP)** con `302` antes de pintar nada.
2. **Haciendo clic en un enlace SPA dentro de la app** → lo detiene la **Capa 2 (Pathless Route Guard)** antes de pintar el componente protegido.
3. **Llamando directamente al endpoint/función de servidor** (con `curl` o `fetch`) → lo detiene la **Capa 3 (Server Function Guard)** verificando `contexto.get('userId')` (nunca un parámetro enviado por el cliente).

**Regla de Oro:** Necesitas **las 3 capas**. Un guard de ruta solo deja expuesto `getOrders` a `curl`; un middleware solo no ve navegaciones cliente SPA; un check solo en la función deja la pantalla cliente pintada sin datos.

```js
import {
  crearCookie,
  crearAlmacenSesionCookie,
  crearGuardiaTresCapas,
  validarSiguienteRutaSegura,
  redirigir
} from 'mita-dom/router';
import { invalidarTodasLasConsultasHidratadas } from 'mita-dom/streaming';

// 1. Cookie firmada HMAC-SHA256 + Session Storage
const cookieSesion = crearCookie('__mita_session', {
  httpOnly: true,
  sameSite: 'Lax',
  secrets: [process.env.SESSION_SECRET || 'secreto-dev-2026']
});
const sesiones = crearAlmacenSesionCookie({ cookie: cookieSesion });

// 2. Construir las 3 capas con la MISMA fuente de verdad (cookie firmada -> userId)
export const guardiaCuenta = crearGuardiaTresCapas({
  rutaLogin: '/sign-in',
  prefijoProtegido: '/account',
  obtenerUsuarioId: async ({ request }) => {
    const sesion = await sesiones.obtenerSesion(request?.headers?.get('cookie'));
    return sesion.get('userId') || null;
  }
});

// 3. Capa 3: Proteger cada función de servidor (incluso contra curl directo)
export const getOrders = guardiaCuenta.protegerFuncionServidor(async ({ userId }) => {
  // `userId` viene de la sesión verificada en servidor, jamás del body del cliente
  return await db.orders.findByCustomer(userId);
});

// 4. Árbol de rutas: `/sign-in` es HERMANA del grupo protegido (¡NUNCA hija!)
export const rutasApp = [
  {
    id: 'root',
    path: '/',
    middlewares: [guardiaCuenta.middlewarePeticion], // <-- Capa 1 (Middleware HTTP)
    loader: ({ contexto }) => ({ userId: contexto.get('userId') || null }),
    render: ({ datos }) => `
      <header>
        ${datos.userId ? `<a href="/account">Mi Cuenta (${datos.userId})</a>` : '<a href="/sign-in">Iniciar Sesión</a>'}
      </header>
      <mita-outlet></mita-outlet>
    `,
    children: [
      { id: 'home', index: true, render: () => '<main><h1>Inicio Público</h1></main>' },
      {
        // Hermana fuera de la guardia -> 0 bucles infinitos
        id: 'sign-in',
        path: 'sign-in',
        action: async ({ request, formData }) => {
          const email = formData instanceof FormData ? formData.get('email') : formData?.email;
          const nextRaw = formData instanceof FormData ? formData.get('next') : formData?.next;
          const sesion = await sesiones.obtenerSesion(request.headers.get('cookie'));
          sesion.set('userId', `usr_${email}`);
          const setCookie = await sesiones.confirmarSesion(sesion);

          // Validación anti-Open-Redirect SIEMPRE en servidor!
          const destinoSeguro = validarSiguienteRutaSegura(nextRaw, '/sign-in') ?? '/account';
          invalidarTodasLasConsultasHidratadas();
          return redirigir(destinoSeguro, { status: 302, headers: { 'Set-Cookie': setCookie } });
        },
        render: ({ ubicacion }) => {
          const next = validarSiguienteRutaSegura(new URLSearchParams(ubicacion.search).get('next')) ?? '';
          return `
            <form method="post" action="/sign-in">
              <input type="hidden" name="next" value="${next}">
              <label>Correo <input name="email" type="email" required></label>
              <button type="submit">Entrar</button>
            </form>
          `;
        }
      },
      // <-- Capa 2: Pathless Route Guard (sin `path`, protege /account, /account/orders, /account/addresses)
      guardiaCuenta.crearRutaProtegidaSinSegmento([
        {
          id: 'account-layout',
          path: 'account',
          render: () => '<section class="account-shell"><nav>Cuenta</nav><mita-outlet></mita-outlet></section>',
          children: [
            { id: 'account-profile', index: true, render: () => '<h2>Perfil</h2>' },
            {
              id: 'account-orders',
              path: 'orders',
              loader: (ev) => getOrders(ev),
              render: ({ datos }) => `<h2>Mis Pedidos (${datos.length})</h2>`
            },
            { id: 'account-addresses', path: 'addresses', render: () => '<h2>Direcciones</h2>' }
          ]
        }
      ])
    ]
  }
];
```

### ⚠️ Problemas Comunes en Rutas Protegidas y Cómo Evitarlos

| Problema | Causa Raíz | Solución Exacta en MitaDOM |
| :--- | :--- | :--- |
| **Bucle de redirección `/sign-in` ↔ `/account`** | Pusiste `/sign-in` dentro de los `children` de `crearRutaProtegidaSinSegmento()` o la cookie no se envía (`Secure` en `http://localhost`). | Coloca `/sign-in` como **ruta hermana** fuera de la guardia y revisa `secure: process.env.NODE_ENV === 'production'`. |
| **Se pinta `/account` un instante y luego salta a `/sign-in`** | Hiciste la redirección tarde (dentro de `alMontar()` o un `crearEfecto()`). | Devuelve `redirigir()` dentro de `middlewarePeticion` (Capa 1) y dentro del `loader` del Pathless Route (Capa 2): la navegación redirige **antes** de pintar. |
| **`curl` obtiene pedidos sin iniciar sesión** | Solo pusiste guard en el router o middleware de `/account`, pero olvidaste proteger la función de datos. | Envuelve **todas** las funciones de lectura/escritura con `guardiaCuenta.protegerFuncionServidor()`. |
| **Tras login el usuario aterriza en otro dominio (`//attacker.example`)** | Pasaste `next` sin validar a `redirigir()`. | Ejecuta **siempre** `validarSiguienteRutaSegura(next, '/sign-in')` en el servidor (rechaza `//`, `/\`, `https://`, `javascript:`). |

---

## 6. 🚂 Ejemplos Completos de Producción: Express 5 y Node.js 24 Nativo

### A. Express 5 + Streaming SSR + Rutas Protegidas (como `food-show-1`)
```js
import express from 'express';
import {
  crearManejadorPeticionSSR,
  crearMiddlewareExpressSSR,
  diferirEnStream
} from 'mita-dom/streaming';
import { rutasApp } from './rutasApp.js';

const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Manejador SSR Request-Scoped (100% seguro bajo concurrencia) + Streaming chunk-by-chunk
const manejadorSSR = crearManejadorPeticionSSR({
  rutas: rutasApp,
  streaming: true,
  tiempoMaximoMs: 8000
});

// Montar directamente en Express 5
app.use(crearMiddlewareExpressSSR(manejadorSSR));

app.listen(3000, () => {
  console.log('🚀 Express 5 + MitaDOM Streaming SSR en http://localhost:3000');
});
```

### B. Node.js 24 Nativo (`node:http`, `0` Frameworks de Servidor)
```js
import http from 'node:http';
import { crearManejadorPeticionSSR } from 'mita-dom/streaming';
import { rutasApp } from './rutasApp.js';

const manejador = crearManejadorPeticionSSR({ rutas: rutasApp, streaming: true });

http.createServer(async (req, res) => {
  const url = `http://${req.headers.host || 'localhost'}${req.url || '/'}`;
  const webReq = new Request(url, {
    method: req.method,
    headers: /** @type {any} */ (req.headers)
  });

  const webRes = await manejador(webReq);
  res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));

  if (!webRes.body) return res.end();
  for await (const chunk of webRes.body) {
    res.write(chunk);
  }
  res.end();
}).listen(3000);
```

---

## 7. 🛠️ DevTools Integrado (`<mita-devtools>`)

Monta el inspector visual en Light DOM conectado a tu router y reporte de hidratación:

```js
import { montarDevtoolsMita } from 'mita-dom/devtools-panel';

// Solo en desarrollo: muestra ruta, params, Pending UI, loaders, signals, hidratación y diagnósticos IA
if (import.meta.env.DEV) {
  montarDevtoolsMita({
    router,
    hidratacion: reporteHidratacion
  });
}
```
