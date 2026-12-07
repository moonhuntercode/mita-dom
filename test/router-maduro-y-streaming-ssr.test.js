import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

import {
  matchRuta,
  matchRutas,
  generarRuta,
  resolverRuta,
  parsearRuta,
  crearSearchParams,
  redirigir,
  respuestaDatos,
  crearErrorDeRuta,
  esErrorDeRuta,
  crearCookie,
  crearAlmacenSesionCookie,
  crearAlmacenSesionMemoria,
  crearRouterMemoria,
  crearRouterNavegador,
  crearStubRutas,
  validarSiguienteRutaSegura,
  crearGuardiaTresCapas,
  escaparJsonParaHtml,
  esperarDatos,
  crearLimiteSuspense,
  diferirEnStream,
  renderizarStreamSSR,
  leerStreamComoTexto,
  crearManejadorPeticionSSR,
  hidratarConsultaUnaVez,
  invalidarTodasLasConsultasHidratadas,
  hidratarSegunEstrategia,
  crearSnapshotDevtools,
  montarDevtoolsMita
} from '../src/index.js';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

test('Matching de rutas anidadas, :params, opcionales, * splat y generarRuta', () => {
  const m1 = matchRuta('/empleos/:ciudad/:id?', '/empleos/santa-cruz/42');
  assert.deepEqual(m1.params, { ciudad: 'santa-cruz', id: '42' });

  const m2 = matchRuta('/empleos/:ciudad/:id?', '/empleos/cochabamba');
  assert.deepEqual(m2.params, { ciudad: 'cochabamba' });

  const mSplat = matchRuta('/docs/*', '/docs/referencia/v2.9/streaming');
  assert.equal(mSplat.params['*'], 'referencia/v2.9/streaming');

  assert.equal(generarRuta('/empleos/:ciudad/:id', { ciudad: 'La Paz', id: 7 }), '/empleos/La%20Paz/7');
  assert.equal(resolverRuta('../perfil?tab=cv#top', '/empleos/42').pathname, '/perfil');
  assert.equal(parsearRuta('/buscar?q=mita#res').search, '?q=mita');
  assert.equal(crearSearchParams('?q=mita&p=2').get('q'), 'mita');

  const arbol = [
    {
      id: 'root',
      path: '/',
      children: [
        { id: 'home', index: true },
        { id: 'detalle', path: 'empleos/:id' }
      ]
    }
  ];
  const matches = matchRutas(arbol, '/empleos/99');
  assert.equal(matches.length, 2);
  assert.equal(matches[0].ruta.id, 'root');
  assert.equal(matches[1].ruta.id, 'detalle');
  assert.equal(matches[1].params.id, '99');
});

test('Data Router: loaders paralelos, race conditions (AbortSignal), middlewares, actions, fetchers y bloqueador', async () => {
  let llamadasLoaderEmpleos = 0;
  let contadorServidor = 10;
  let abortadoLento = false;

  const router = crearRouterMemoria([
    {
      id: 'root',
      path: '/',
      middlewares: [
        ({ contexto }) => {
          contexto.set('app', 'MitaJobs');
        }
      ],
      loader: ({ contexto }) => ({ app: contexto.get('app') }),
      children: [
        {
          id: 'inicio',
          index: true,
          loader: () => {
            llamadasLoaderEmpleos += 1;
            return { total: contadorServidor };
          },
          action: ({ formData }) => {
            contadorServidor += Number(formData?.incremento || 1);
            return respuestaDatos({ guardado: true, nuevoTotal: contadorServidor }, { status: 201 });
          }
        },
        {
          id: 'lento',
          path: 'lento',
          loader: async ({ signal }) => {
            signal?.addEventListener('abort', () => {
              abortadoLento = true;
            });
            await esperar(60);
            return { origen: 'lento' };
          }
        },
        {
          id: 'rapido',
          path: 'rapido',
          loader: async () => {
            await esperar(5);
            return { origen: 'rapido' };
          }
        },
        {
          id: 'privado',
          path: 'privado',
          middlewares: [() => redirigir('/rapido')]
        },
        {
          id: 'api-like',
          path: 'api/like',
          action: ({ formData }) => ({ ok: true, id: formData?.id })
        }
      ]
    }
  ]);

  await router.iniciar();
  assert.equal(router.obtenerDatosLoader('root').app, 'MitaJobs');
  assert.equal(router.obtenerDatosLoader('inicio').total, 10);

  // 1. Action + revalidación automática de loaders
  await router.enviarAccion('/', { metodo: 'POST', datos: { incremento: 5 } });
  assert.equal(router.estado.get().datosAccion.nuevoTotal, 15);
  assert.equal(router.obtenerDatosLoader('inicio').total, 15);
  assert.ok(llamadasLoaderEmpleos >= 2);

  // 2. Fetcher sin cambiar de URL
  const fetcher = router.crearFetcher();
  const resFetcher = await fetcher.enviar('/api/like', { metodo: 'POST', datos: { id: 'emp-1' } });
  assert.equal(resFetcher.datos.ok, true);
  assert.equal(router.estado.get().ubicacion.pathname, '/');
  fetcher.destruir();

  // 3. Bloqueador de navegación (formulario con cambios sin guardar)
  const quitarBloqueo = router.registrarBloqueador(() => true);
  const intentoBloqueado = await router.navegar('/rapido');
  assert.equal(intentoBloqueado.bloqueado, true);
  assert.equal(router.estado.get().ubicacion.pathname, '/');
  quitarBloqueo();

  // 4. Race condition: iniciar /lento y enseguida /rapido debe abortar /lento
  const pLento = router.navegar('/lento');
  await esperar(10);
  await router.navegar('/rapido');
  await pLento;
  assert.equal(abortadoLento, true);
  assert.equal(router.estado.get().ubicacion.pathname, '/rapido');
  assert.equal(router.obtenerDatosLoader('rapido').origen, 'rapido');

  // 5. Middleware redirect 302
  await router.navegar('/privado');
  assert.equal(router.estado.get().ubicacion.pathname, '/rapido');

  router.destruir();
});

test('Cookies firmadas HMAC-SHA256 (rotación + anti-manipulación) y Sesiones Cookie/Memoria', async () => {
  const cookieV1 = crearCookie('__mita_auth', {
    secrets: ['secreto-2025'],
    httpOnly: true,
    sameSite: 'Strict'
  });
  const setCookie = await cookieV1.serializar({ userId: 'u-77', rol: 'admin' });
  assert.ok(setCookie.includes('HttpOnly'));
  assert.ok(setCookie.includes('SameSite=Strict'));

  // Rotación de claves: secreto nuevo primero, secreto antiguo segundo -> sigue verificando!
  const cookieV2 = crearCookie('__mita_auth', {
    secrets: ['secreto-2026', 'secreto-2025']
  });
  const headerCookie = setCookie.split(';')[0];
  const leido = await cookieV2.parsear(headerCookie);
  assert.deepEqual(leido, { userId: 'u-77', rol: 'admin' });

  // Manipulación de cookie -> debe retornar null
  const manipulada = `${headerCookie}X`;
  assert.equal(await cookieV2.parsear(manipulada), null);

  // Sesión en Cookie con flash (se lee una sola vez)
  const storeCookie = crearAlmacenSesionCookie({ cookie: cookieV2 });
  const ses = await storeCookie.obtenerSesion('');
  ses.set('nombre', 'Victor');
  ses.flash('aviso', 'Guardado!');
  const hdr = await storeCookie.confirmarSesion(ses);

  const ses2 = await storeCookie.obtenerSesion(hdr.split(';')[0]);
  assert.equal(ses2.get('nombre'), 'Victor');
  assert.equal(ses2.get('aviso'), 'Guardado!');
  assert.equal(ses2.get('aviso'), undefined);

  // Sesión en Memoria
  const storeMem = crearAlmacenSesionMemoria({ cookie: crearCookie('__sid', { secrets: ['k1'] }) });
  const sm1 = await storeMem.obtenerSesion('');
  sm1.set('carrito', [1, 2, 3]);
  const sidHdr = await storeMem.confirmarSesion(sm1);
  const sm2 = await storeMem.obtenerSesion(sidHdr.split(';')[0]);
  assert.deepEqual(sm2.get('carrito'), [1, 2, 3]);
});

test('crearStubRutas: monta rutas anidadas con <mita-outlet> y Error Boundary por ruta en DOM', async () => {
  const dom = new JSDOM('<!doctype html><html><body><main id="app"></main></body></html>');
  const contenedor = dom.window.document.querySelector('#app');

  const stub = crearStubRutas(
    [
      {
        id: 'layout',
        path: '/',
        render: () => '<header>Navbar</header><mita-outlet></mita-outlet>',
        children: [
          {
            id: 'ok',
            path: 'empleos/:id',
            loader: ({ params }) => ({ titulo: `Oferta #${params.id}` }),
            render: ({ datos }) => `<article><h1>${datos.titulo}</h1></article>`
          },
          {
            id: 'fallo',
            path: 'roto',
            loader: () => {
              throw crearErrorDeRuta(403, 'Acceso Restringido');
            },
            errorBoundary: ({ error }) =>
              `<section role="alert">${esErrorDeRuta(error) ? `${error.status}: ${error.statusText}` : 'Error'}</section>`
          }
        ]
      }
    ],
    { entradasIniciales: ['/empleos/55'] }
  );

  const { router, desmontar } = await stub.montarEn(contenedor);
  assert.ok(contenedor.innerHTML.includes('<header>Navbar</header>'));
  assert.ok(contenedor.innerHTML.includes('<h1>Oferta #55</h1>'));

  await router.navegar('/roto');
  assert.ok(contenedor.innerHTML.includes('403: Acceso Restringido'));
  desmontar();
});

test('Suspense & <Await> en Light DOM: esperarDatos, crearLimiteSuspense, Error Boundary y cancelar()', async () => {
  const dom = new JSDOM('<!doctype html><html><body><section id="s1"></section><section id="s2"></section></body></html>');
  const s1 = dom.window.document.querySelector('#s1');
  const s2 = dom.window.document.querySelector('#s2');

  // 1. esperarDatos muestra fallback y luego datos
  const h1 = esperarDatos({
    promesa: esperar(20).then(() => ({ nombre: 'Katsuko' })),
    contenedor: s1,
    fallback: '<p class="fb">Cargando...</p>',
    mostrar: (u) => `<p class="ok">${u.nombre}</p>`
  });
  assert.ok(s1.innerHTML.includes('Cargando...'));
  assert.equal(s1.getAttribute('aria-busy'), 'true');
  await h1.listo;
  assert.ok(s1.innerHTML.includes('Katsuko'));
  assert.equal(s1.getAttribute('aria-busy'), null);

  // 2. crearLimiteSuspense coordina 2 promesas y maneja errores
  const suspense = crearLimiteSuspense({
    contenedor: s2,
    fallback: '<p>Esperando métricas...</p>',
    enError: (e) => `<p role="alert">Falló: ${e.message}</p>`
  });
  const h2 = suspense.ejecutar(
    {
      a: esperar(10).then(() => 40),
      b: esperar(15).then(() => 2)
    },
    ({ a, b }) => `<output>${a + b}</output>`
  );
  assert.ok(s2.innerHTML.includes('Esperando métricas...'));
  await h2.listo;
  assert.equal(s2.innerHTML, '<output>42</output>');

  // Error Boundary en Suspense
  const hErr = suspense.ejecutar(
    { mala: Promise.reject(new Error('SQL caído')) },
    () => '<p>Nunca</p>'
  );
  await hErr.listo;
  assert.ok(s2.innerHTML.includes('Falló: SQL caído'));
  suspense.destruir();
});

test('Streaming SSR Real (ReadableStream out-of-order): shell llega ANTES que promesas lentas y escapa XSS', async () => {
  const fragLento = diferirEnStream(
    esperar(45).then(() => 'LENTO_LISTO'),
    {
      id: 'lento',
      fallback: '<span>Cargando lento...</span>',
      renderizar: (txt) => `<article id="res-lento">${txt}</article>`
    }
  );
  const fragRapido = diferirEnStream(
    esperar(10).then(() => 'RAPIDO_LISTO'),
    {
      id: 'rapido',
      fallback: '<span>Cargando rapido...</span>',
      renderizar: (txt) => `<article id="res-rapido">${txt}</article>`
    }
  );

  const stream = renderizarStreamSSR({
    head: '<title>Stream Test</title>',
    shell: `<main>${fragLento.placeholderHtml}${fragRapido.placeholderHtml}</main>`,
    fragmentosDiferidos: [fragLento, fragRapido],
    datosHidratacion: { xss: '</script><script>alert(1)</script>' }
  });

  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const chunks = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(decoder.decode(value));
  }

  // Chunk 1 debe ser el shell inmediato con placeholders y __mitaSwap (antes de resolver promesas)
  assert.ok(chunks.length >= 4, `Se esperaban >= 4 chunks de streaming, llegaron ${chunks.length}`);
  assert.ok(chunks[0].includes('<!doctype html>'));
  assert.ok(chunks[0].includes('Cargando lento...'));
  assert.ok(chunks[0].includes('window.__mitaSwap'));
  assert.ok(!chunks[0].includes('RAPIDO_LISTO'));

  // Out-of-order: el chunk rápido (10ms) debe llegar ANTES que el lento (45ms)
  const idxRapido = chunks.findIndex((c) => c.includes('RAPIDO_LISTO'));
  const idxLento = chunks.findIndex((c) => c.includes('LENTO_LISTO'));
  assert.ok(idxRapido > 0 && idxLento > idxRapido, `Orden esperado rapido(${idxRapido}) < lento(${idxLento})`);

  // Escape anti-XSS en hidratación
  const htmlCompleto = chunks.join('');
  assert.ok(!htmlCompleto.includes('</script><script>alert(1)</script>'));
  assert.ok(htmlCompleto.includes('\\u003c/script\\u003e'));
  assert.equal(escaparJsonParaHtml('<a>'), '"\\u003ca\\u003e"');
});

test('crearManejadorPeticionSSR: aislamiento 100% concurrente (Request-Scoped), Resource Route JSON y 404', async () => {
  const manejador = crearManejadorPeticionSSR({
    streaming: true,
    rutas: [
      {
        id: 'perfil',
        path: '/usuarios/:nombre',
        loader: async ({ params }) => {
          // Usuario "ana" tarda más que "luis" para forzar solapamiento concurrente real
          await esperar(params.nombre === 'ana' ? 40 : 5);
          return { nombre: params.nombre };
        },
        meta: ({ datos }) => ({ title: `Perfil de ${datos.nombre}` }),
        render: ({ datos }) => `<main><h1>Hola ${datos.nombre}</h1></main>`
      },
      {
        id: 'api-salud',
        path: '/api/health',
        loader: () => ({ ok: true, version: '2.9.0' })
      }
    ]
  });

  // Ejecutar 2 peticiones concurrentes a la vez
  const [resAna, resLuis, resApi, res404] = await Promise.all([
    manejador(new Request('http://mita.local/usuarios/ana')),
    manejador(new Request('http://mita.local/usuarios/luis')),
    manejador(new Request('http://mita.local/api/health')),
    manejador(new Request('http://mita.local/no-existe'))
  ]);

  const htmlAna = await leerStreamComoTexto(resAna.body);
  const htmlLuis = await leerStreamComoTexto(resLuis.body);

  assert.equal(resAna.status, 200);
  assert.ok(htmlAna.includes('<title>Perfil de ana</title>'));
  assert.ok(htmlAna.includes('<h1>Hola ana</h1>'));
  assert.ok(!htmlAna.includes('luis'));

  assert.equal(resLuis.status, 200);
  assert.ok(htmlLuis.includes('<title>Perfil de luis</title>'));
  assert.ok(htmlLuis.includes('<h1>Hola luis</h1>'));
  assert.ok(!htmlLuis.includes('ana'));

  // Resource Route JSON
  assert.equal(resApi.status, 200);
  assert.ok(resApi.headers.get('content-type').includes('application/json'));
  assert.deepEqual(await resApi.json(), { ok: true, version: '2.9.0' });

  // 404
  assert.equal(res404.status, 404);
});

test('Subpath Exports ./router, ./streaming, ./devtools-panel y ./errors existen en package.json con types y en disco', () => {
  const pkg = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8'));
  assert.match(pkg.version, /^2\.\d+\.\d+$/);
  assert.equal(pkg.exports['./router'].default, './src/core/dataRouter.js');
  assert.equal(pkg.exports['./streaming'].default, './src/core/streamingSsr.js');
  assert.equal(pkg.exports['./devtools-panel'].default, './src/core/devtoolsPanel.js');
  assert.equal(pkg.exports['./errors'].default, './src/core/errorHub.js');
  assert.equal(pkg.exports['./router'].types, './types/index.d.ts');
  assert.ok(fs.existsSync(path.resolve(pkg.exports['./router'].default)));
  assert.ok(fs.existsSync(path.resolve(pkg.exports['./streaming'].default)));
  assert.ok(fs.existsSync(path.resolve(pkg.exports['./devtools-panel'].default)));
  assert.ok(fs.existsSync(path.resolve(pkg.exports['./errors'].default)));
});

test('validarSiguienteRutaSegura (safeNext): bloquea Open Redirects y bucles de login', () => {
  assert.equal(validarSiguienteRutaSegura('/account/orders?page=2'), '/account/orders?page=2');
  assert.equal(validarSiguienteRutaSegura('//attacker.example'), undefined);
  assert.equal(validarSiguienteRutaSegura('/\\attacker.example'), undefined);
  assert.equal(validarSiguienteRutaSegura('https://attacker.example/account'), undefined);
  assert.equal(validarSiguienteRutaSegura('javascript:alert(1)'), undefined);
  assert.equal(validarSiguienteRutaSegura('/sign-in'), undefined);
  assert.equal(validarSiguienteRutaSegura('/sign-in?next=/account'), undefined);
  assert.equal(validarSiguienteRutaSegura(null), undefined);
});

test('crearGuardiaTresCapas: protege Middleware HTTP, Pathless Route SPA y Server Function directa', async () => {
  let sesionActual = null;
  const guardia = crearGuardiaTresCapas({
    rutaLogin: '/sign-in',
    prefijoProtegido: '/account',
    obtenerUsuarioId: ({ request }) => {
      if (request?.headers?.get('x-user-id')) return request.headers.get('x-user-id');
      return sesionActual;
    }
  });

  const getOrders = guardia.protegerFuncionServidor(({ userId }) => [
    { id: 'ord-1', owner: userId }
  ]);

  // Capa 3: llamada directa (tipo curl) sin sesión -> bloqueada con 302
  const resDirectaSinSesion = await getOrders({ request: new Request('http://mita.local/_server/orders') });
  assert.ok(resDirectaSinSesion instanceof Response);
  assert.equal(resDirectaSinSesion.status, 302);
  assert.equal(resDirectaSinSesion.headers.get('Location'), '/sign-in');

  // Capa 3 con sesión verificada -> devuelve datos del dueño
  const resDirectaConSesion = await getOrders({
    request: new Request('http://mita.local/_server/orders', { headers: { 'x-user-id': 'usr_42' } })
  });
  assert.deepEqual(resDirectaConSesion, [{ id: 'ord-1', owner: 'usr_42' }]);

  const rutas = [
    {
      id: 'root',
      path: '/',
      middlewares: [guardia.middlewarePeticion],
      render: () => '<main><mita-outlet></mita-outlet></main>',
      children: [
        { id: 'sign-in', path: 'sign-in', render: () => '<h1>Iniciar Sesión</h1>' },
        guardia.crearRutaProtegidaSinSegmento([
          {
            id: 'account',
            path: 'account',
            render: () => '<section><mita-outlet></mita-outlet></section>',
            children: [
              { id: 'orders', path: 'orders', loader: (ev) => getOrders(ev), render: ({ datos }) => `<p>Pedidos: ${datos.length}</p>` }
            ]
          }
        ])
      ]
    }
  ];

  // Capa 1 (Middleware HTTP en petición completa sin cookie) -> 302 antes de renderizar
  const manejador = crearManejadorPeticionSSR({ rutas, streaming: false });
  const resHttp = await manejador(new Request('http://mita.local/account/orders'));
  assert.equal(resHttp.status, 302);
  assert.equal(resHttp.headers.get('Location'), '/sign-in?next=%2Faccount%2Forders');

  // Capa 2 (Navegación SPA con Pathless Route Guard sin sesión -> aterriza en /sign-in sin bucle)
  const router = crearRouterMemoria(rutas, { entradasIniciales: ['/'] });
  await router.iniciar();
  await router.navegar('/account/orders');
  assert.equal(router.estado.get().ubicacion.pathname, '/sign-in');
  assert.equal(router.estado.get().searchParams.get('next'), '/account/orders');

  // Con sesión activa -> entra directo a /account/orders
  sesionActual = 'usr_99';
  await router.navegar('/account/orders');
  assert.equal(router.estado.get().ubicacion.pathname, '/account/orders');
  assert.deepEqual(router.obtenerDatosLoader('orders'), [{ id: 'ord-1', owner: 'usr_99' }]);
  router.destruir();
});

test('Hidratación Universal: Queries Render Once (0 doble fetch) e Islas HYBRID (only + interaction)', async () => {
  invalidarTodasLasConsultasHidratadas();
  let llamadasRed = 0;

  // 1. Queries Render Once: adopta __MITA_HYDRATION__ sin disparar fetch
  const r1 = await hidratarConsultaUnaVez(
    'current-user',
    () => {
      llamadasRed += 1;
      return { id: 'red-1' };
    },
    { datosHidratacion: { datosLoaders: { 'current-user': { id: 'ssr-1', nombre: 'Ana' } } } }
  );
  assert.equal(r1.origen, 'hidratacion-ssr');
  assert.equal(r1.valor.nombre, 'Ana');
  assert.equal(llamadasRed, 0);

  // Tras invalidar (ej. logout/login), vuelve a pedir por red
  invalidarTodasLasConsultasHidratadas();
  const r2 = await hidratarConsultaUnaVez('current-user', () => {
    llamadasRed += 1;
    return { id: 'red-2' };
  });
  assert.equal(r2.origen, 'red');
  assert.equal(llamadasRed, 1);

  // 2. Hidratación HYBRID por islas (only inmediato vs interaction diferido)
  const dom = new JSDOM(`
    <!doctype html><html><body>
      <main>
        <section mita-client="only" data-mita-isla="buscador"></section>
        <aside mita-client="interaction" data-mita-isla="chat"></aside>
      </main>
    </body></html>
  `);
  const eventos = [];
  const reporte = hidratarSegunEstrategia({
    modo: 'HYBRID',
    raiz: dom.window.document,
    islas: {
      buscador: () => eventos.push('buscador'),
      chat: () => eventos.push('chat')
    }
  });

  assert.deepEqual(eventos, ['buscador']);
  assert.deepEqual(reporte.islasHidratadas, ['buscador']);
  assert.deepEqual(reporte.islasDiferidas, ['chat']);

  // Al interactuar con la isla diferida, se hidrata bajo demanda
  dom.window.document.querySelector('[data-mita-isla="chat"]').dispatchEvent(new dom.window.Event('click'));
  assert.deepEqual(eventos, ['buscador', 'chat']);
  reporte.destruir();
});

test('Navigation API en crearRouterNavegador + MitaDevtoolsPanel (<mita-devtools>) en Light DOM', async () => {
  const dom = new JSDOM('<!doctype html><html><body><main id="root"></main></body></html>', {
    url: 'http://mita.local/'
  });
  const listenersNav = [];
  dom.window.navigation = {
    addEventListener: (tipo, fn) => listenersNav.push({ tipo, fn }),
    removeEventListener: () => {}
  };

  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevCustomElements = globalThis.customElements;
  const prevHTMLElement = globalThis.HTMLElement;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.customElements = dom.window.customElements;
  globalThis.HTMLElement = dom.window.HTMLElement;

  try {
    const router = crearRouterNavegador([
      { id: 'home', path: '/', render: () => '<h1>Home</h1>' },
      { id: 'acerca', path: '/acerca', loader: () => ({ ok: true }), render: () => '<h1>Acerca</h1>' }
    ]);
    await router.iniciar();

    // Verificar que se suscribió a window.navigation
    assert.equal(listenersNav.length, 1);
    assert.equal(listenersNav[0].tipo, 'navigate');

    // Simular evento navigate nativo de Navigation API
    let handlerInterceptado = null;
    listenersNav[0].fn({
      canIntercept: true,
      downloadRequest: null,
      destination: { url: 'http://mita.local/acerca' },
      intercept: ({ handler }) => {
        handlerInterceptado = handler;
      }
    });
    assert.ok(typeof handlerInterceptado === 'function');
    await handlerInterceptado();
    assert.equal(router.estado.get().ubicacion.pathname, '/acerca');

    // Probar snapshot y panel DevTools montado en Light DOM
    const snap = crearSnapshotDevtools({ router, hidratacion: { modo: 'HYBRID' } });
    assert.equal(snap.router.url, '/acerca');
    assert.equal(snap.hidratacion.modo, 'HYBRID');

    const panel = montarDevtoolsMita({
      contenedor: dom.window.document.body,
      router,
      hidratacion: { modo: 'HYBRID' }
    });
    assert.ok(panel.elemento.querySelector('[data-dt-pill]').textContent.includes('/acerca'));
    panel.elemento.querySelector('button[data-dt-action="toggle"]').click();
    assert.equal(panel.elemento.querySelector('[data-dt-body]').hidden, false);

    panel.destruir();
    panel.elemento.remove();
    router.destruir();
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.customElements = prevCustomElements;
    globalThis.HTMLElement = prevHTMLElement;
  }
});
