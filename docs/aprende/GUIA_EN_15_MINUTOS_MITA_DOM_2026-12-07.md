# ⏱️ Guía de 15 Minutos con `mita-dom` (`v2.10.0`) — De Cero a App Reactiva con Control de Errores

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Nivel:** Principiante → Intermedio  
**Objetivo:** En 15 minutos exactos instalarás `mita-dom`, crearás tu primer componente Light DOM sin `<div>` innecesarios, conectarás estados reactivos granulares y activarás el Centro Único de Errores (`errorHub`) sin ruido de extensiones del navegador.

---

## 🗺️ Mapa Visual de los 15 Minutos

```
[Min 0-3]  Instalar y verificar entorno   ──▶ npm install mita-dom + npx mita doctor
[Min 3-7]  Crear Estado + Componente      ──▶ crearEstadoLocal + MitaElement + vincularTexto
[Min 7-11] Render Condicional + Eventos   ──▶ mostrarSi + registrarLimpieza (0 fugas)
[Min 11-15] Control de Errores + Pruebas  ──▶ configurarControlDeErroresMita + alError + npm test
```

---

## ⏱️ Minutos 0–3: Instalar y Validar el Entorno

```bash
npm create vite@latest mi-app-mita -- --template vanilla
cd mi-app-mita
npm install mita-dom
npx mita doctor
```

**¿Qué verifica `npx mita doctor`?** Confirma versión de Node, ausencia de Shadow DOM y compatibilidad del proyecto con Vite.

---

## ⏱️ Minutos 3–7: Tu Primer Componente Light DOM + Estado con Nombre

Crea `src/contador-potosi.js`:

```js
import { MitaElement, crearEstadoLocal } from 'mita-dom';

export class ContadorPotosi extends MitaElement {
  // 1. Constructor seguro (aún no toques el DOM)
  alCrear() {
    this.estado = crearEstadoLocal(
      { visitas: 0, activo: true },
      { nombre: 'demo:contador-potosi' } // Identidad visible si ocurre un error
    );
  }

  // 2. Pinta el HTML semántico UNA sola vez (0 <div>)
  render() {
    this.innerHTML = `
      <article class="tarjeta-demo">
        <h2>🏔️ Contador Granular</h2>
        <p>Visitas registradas: <output data-visitas>0</output></p>
        <section data-banner-estado></section>
        <menu>
          <li><button type="button" data-sumar>➕ Sumar</button></li>
          <li><button type="button" data-alternar>🔀 Alternar estado</button></li>
        </menu>
      </article>
    `;
  }

  // 3. Conecta DOM, Signals y eventos con limpieza automática
  alMontar() {
    // Actualiza SOLO el nodo de texto (0 repintado de HTML completo)
    this.vincularTexto(this.estado, '[data-visitas]', (s) => `${s.visitas} visita(s)`);

    // Render condicional real (monta o desmonta nodos del DOM, sin display:none)
    this.mostrarSi({
      estado: this.estado,
      contenedor: this.querySelector('[data-banner-estado]'),
      cuando: (s) => s.activo,
      mostrar: () => '<p>🟢 Servicio activo en Potosí</p>',
      sino: () => '<p>⏸️ Servicio pausado temporalmente</p>'
    });

    const onClick = (e) => {
      if (e.target.closest('[data-sumar]')) {
        const cur = this.estado.get();
        this.estado.patch({ visitas: cur.visitas + 1 });
      } else if (e.target.closest('[data-alternar]')) {
        const cur = this.estado.get();
        this.estado.patch({ activo: !cur.activo });
      }
    };

    this.addEventListener('click', onClick);
    this.registrarLimpieza(() => this.removeEventListener('click', onClick));
  }

  // 4. Error Boundary por componente (v2.10.0)
  alError(_err, fase, diagnostico) {
    this.innerHTML = `<output role="alert">⚠️ Error en ${fase}: ${diagnostico?.sugerencia || 'Revisa consola'}</output>`;
  }
}

if (!customElements.get('contador-potosi')) {
  customElements.define('contador-potosi', ContadorPotosi);
}
```

---

## ⏱️ Minutos 7–11: Conectar en `index.html` + `src/main.js`

```html
<!-- index.html -->
<main>
  <contador-potosi></contador-potosi>
</main>
<script type="module" src="/src/main.js"></script>
```

```js
// src/main.js
import { configurarControlDeErroresMita } from 'mita-dom';
import './contador-potosi.js';

// Captura 100% de errores propios (Signals + MitaElement + Promesas)
// e ignora 100% del ruido de extensiones Chrome/Kaspersky
configurarControlDeErroresMita({
  ignorarRuidoDeExtensiones: true,
  alDetectarError(diagnostico) {
    console.table([{
      codigo: diagnostico.codigo,
      componente: diagnostico.componente,
      estado: diagnostico.nombreEstado,
      mensaje: diagnostico.mensaje,
      sugerencia: diagnostico.sugerencia
    }]);
  }
});
```

---

## ⏱️ Minutos 11–15: Verificación Rápida (Manual + Automática)

### ✅ Checklist Manual (2 minutos)
1. Ejecuta `npm run dev` y abre la app en tu navegador.
2. Pulsa **➕ Sumar** 3 veces y confirma en DevTools (Elements) que solo parpadea el `<output>`, nunca todo el `<article>`.
3. Pulsa **🔀 Alternar estado** y verifica que el `<p>` se reemplaza realmente en el DOM (sin `display: none`).

### 🤖 Checklist Automático (2 minutos)
- Ejecuta `npm test` para validar la lógica de tus estados (`crearEstadoLocal`, `patch`, `derivar`) y `configurarControlDeErroresMita`.

---

## 🔗 Siguientes Lecturas Recomendadas

- **Las 8 Primitivas Oficiales + Glosario Técnico:** [GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md](./GUIA_CANONICA_8_PRIMITIVAS_Y_GLOSARIO_2026-12-07.md)
- **Plan de Prioridades `v2.10 → v3.0` y KPIs:** [PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md](../referencia/PLAN_ACCION_PRIORIDADES_V2_10_A_V3_2026-12-07.md)
- **Guía para Publicar Nueva Versión en NPM y GitHub:** [GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md](../referencia/GUIA_PUBLICAR_NUEVA_VERSION_NPM_Y_GITHUB_2026-12-07.md)
