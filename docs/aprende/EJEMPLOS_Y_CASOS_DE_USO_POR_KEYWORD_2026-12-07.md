# 🧪 Ejemplos Completos y Casos de Uso por Keyword — `mita-dom v2.10.0`

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Ruta dedicada de ejemplos:** Separada de la [🔑 Guía Breve de Keywords](./GUIA_BREVE_KEYWORDS_MITA_DOM_2026-12-07.md) para consultar código real y casos de uso de software sin saturar el diccionario rápido.

---

## Caso de Uso 1: Estados con Validación y Cálculos Sin Bucles
**Keywords:** `crearEstadoLocal`, `validar`, `crearEstadoCalculado`, `crearEstadoCompartido`

```js
import { crearEstadoLocal, crearEstadoCalculado, crearEstadoCompartido } from 'mita-dom';

// Estado global de sesión compartido entre Header, Catálogo y Panel Admin
export const sesionEstado = crearEstadoCompartido(
  'app:sesion',
  { usuario: null, rol: 'visitante' },
  { persistirLocal: true }
);

// Estado local con validación declarativa (rechaza precios negativos automáticamente)
const precioUnitario = crearEstadoLocal(120, {
  nombre: 'pedido:precio',
  validar: (val) => (Number(val) > 0 ? true : 'El precio debe ser mayor a 0 Bs.')
});
const cantidad = crearEstadoLocal(2, { nombre: 'pedido:cantidad' });

// Estado calculado multi-signal de solo lectura
const totalPedido = crearEstadoCalculado({
  nombre: 'pedido:total',
  dependeDe: [precioUnitario, cantidad],
  calcular: (p, c) => `Bs ${(p * c).toFixed(2)}`
});

console.log(totalPedido.get()); // "Bs 240.00"
cantidad.set(3);
console.log(totalPedido.get()); // "Bs 360.00"
```

---

## Caso de Uso 2: Formulario CRUD con Anti Doble-Clic, `mostrarSi` y Error Boundary
**Keywords:** `MitaElement`, `alEnviarFormulario`, `alHacerClic`, `mostrarSi`, `claveDeRender`, `siFalla`

```js
import { MitaElement, crearEstadoLocal } from 'mita-dom';

export class FormAnuncioRapido extends MitaElement {
  alCrear() {
    this.estado = crearEstadoLocal({ guardado: false, paso: 1, aviso: '' }, { nombre: 'form:anuncio' });
  }

  render() {
    this.innerHTML = `
      <section>
        <section id="banner-estado"></section>
        <form id="form-nuevo">
          <input name="titulo" required minlength="4" placeholder="Ej. Alquiler zona central" />
          <button type="submit">💾 Publicar</button>
        </form>
      </section>
    `;
  }

  alMontar() {
    this.mostrarSi({
      estado: this.estado,
      contenedor: '#banner-estado',
      cuando: (s) => s.guardado,
      claveDeRender: (s) => `${s.paso}:${s.aviso}`,
      mostrar: (s) => `<output role="status">✅ ${s.aviso}</output>`,
      sino: () => '<p><small>Completa el título y pulsa Publicar.</small></p>',
      siFalla: (diag) => `<output role="alert">⚠️ Error recuperado: ${diag.codigo}</output>`
    });

    this.alEnviarFormulario('#form-nuevo', {
      validar: (datos) => (datos.titulo.trim().length >= 4 ? true : 'Mínimo 4 caracteres.'),
      alEnviar: async (datos) => {
        // El botón submit se bloquea automáticamente mientras dura el await
        await fetch('/api/v1/anuncios', { method: 'POST', body: JSON.stringify(datos) });
        this.estado.patch({ guardado: true, paso: 2, aviso: `Publicado: ${datos.titulo}` });
      },
      siFalla: (err) => this.estado.patch({ guardado: false, aviso: err.message })
    });
  }
}
```

---

## Caso de Uso 3: Polling en Tiempo Real que No Quema Batería ni Falla en Cascada
**Keywords:** `ejecutarCada`, `crearClienteHttpMita`, `crearConsultaReactiva`

```js
import { crearClienteHttpMita, crearConsultaReactiva } from 'mita-dom/http';

// Alterna entre API Local PC y VPS Nube dinámicamente
let modoVps = false;
const api = crearClienteHttpMita({
  resolverOrigenBase: () => (modoVps ? 'https://buscaenpotosi.info.bo' : ''),
  esperaSinConexionMs: 15000
});

// Cancela búsquedas viejas con AbortController automáticamente
const consultaDelivery = crearConsultaReactiva({
  cliente: api,
  nombre: 'delivery:activos',
  ruta: '/api/v1/delivery'
});

// Dentro de un MitaElement.alMontar():
// this.ejecutarCada(() => consultaDelivery.recargar(), 10000, {
//   pausarCuandoPestanaOculta: true,
//   detenerTrasFallosConsecutivos: 3
// });
```

---

## Caso de Uso 4: Lista Editable Sin Perder el Foco del Usuario
**Keywords:** `renderizarLista`

```js
import { crearEstadoLocal, renderizarLista } from 'mita-dom';

const anunciosEstado = crearEstadoLocal([
  { id: 1, titulo: 'Alquiler céntrico' },
  { id: 2, titulo: 'Servicio técnico PC' }
]);

const detener = renderizarLista({
  estado: anunciosEstado,
  contenedor: '#lista-anuncios',
  claveUnica: (ad) => ad.id,
  crearNodo: (ad) => {
    const li = document.createElement('li');
    li.innerHTML = `<strong data-t>${ad.titulo}</strong> <input aria-label="Nota rápida" />`;
    return li;
  },
  actualizarNodo: (nodo, ad) => {
    nodo.querySelector('[data-t]').textContent = ad.titulo;
  },
  cuandoEstaVacia: () => '<li>📭 Sin anuncios activos.</li>'
});
```

---

## Caso de Uso 5: Backend Real con Node.js + Express 5 + ORM (Sequelize / Prisma / Memoria)
**Keywords:** `crearRepositorioOrmMita`, `crearAdaptadorSequelizeMita`, `crearRouterCrudExpressMita`, `crearMiddlewareErroresExpressMita`, `crearHandlerPaginaHibridaExpressMita`

```js
import express from 'express';
import { crearRepositorioOrmMita, crearAdaptadorSequelizeMita } from 'mita-dom/orm';
import {
  crearRouterCrudExpressMita,
  crearMiddlewareErroresExpressMita,
  crearHandlerPaginaHibridaExpressMita
} from 'mita-dom/express';

const app = express();
app.use(express.json());

// Usa Sequelize en producción y Memoria automáticamente en tests (adaptador: null)
const repoProductos = crearRepositorioOrmMita({
  nombre: 'productos',
  camposPermitidos: ['nombre', 'sku', 'precio'],
  camposUnicos: ['sku'],
  validar: (d, modo) => (modo === 'crear' && (!d.nombre || d.precio <= 0) ? 'Nombre y precio > 0 requeridos.' : true),
  adaptador: process.env.DB_MODE === 'mysql' ? crearAdaptadorSequelizeMita(ProductoModel) : null
});

app.use('/api/v1', crearRouterCrudExpressMita({
  router: express.Router(),
  repositorio: repoProductos,
  rutaBase: '/productos',
  verificarPermiso: (req, accion) => (accion === 'listar' || accion === 'ver' ? true : Boolean(req.user?.esAdmin))
}));

// Endpoint híbrido para crearNavegadorMita()
app.get('/api/v1/page', crearHandlerPaginaHibridaExpressMita({
  resolverVista: async (url) => ({ status: 200, title: `Catálogo ${url}`, mainHtml: '<main>SSR OK</main>' })
}));

// Middleware central de errores (400/404/409/500 en JSON limpio)
app.use(crearMiddlewareErroresExpressMita());
```

---

## Caso de Uso 6: Configuración Profesional de Vite + Escudo Anti-AdBlocker
**Keywords:** `mitaVitePlugin`, `auditarAntiAdBlocker`, `npx mita audit`

```js
// vite.config.js
import { defineConfig } from 'vite';
import { mitaVitePlugin } from 'mita-dom/vite';

export default defineConfig({
  plugins: [
    mitaVitePlugin({
      raiz: process.cwd(),
      auditarAdBlock: true,
      modoEstrictoAdBlock: process.env.CI === 'true' // Falla el build CI si alguien usa .ad-card o .sponsor-card
    })
  ]
});
```

---

## Caso de Uso 7: Centro Único de Errores + Tarjeta Educativa `<mita-guia-error>`
**Keywords:** `configurarControlDeErroresMita`, `registrarGuiaErrorMita`

```js
import { configurarControlDeErroresMita } from 'mita-dom/errors';
import { registrarGuiaErrorMita } from 'mita-dom/guia-error';

registrarGuiaErrorMita(); // Activa <mita-guia-error></mita-guia-error> solo cuando se importa

configurarControlDeErroresMita({
  ignorarRuidoDeExtensiones: true, // 0% falsos positivos de content-script-start.js / Kaspersky
  alDetectarError(diag) {
    fetch('/api/v1/logs', { method: 'POST', body: JSON.stringify(diag) }).catch(() => {});
  }
});
```
