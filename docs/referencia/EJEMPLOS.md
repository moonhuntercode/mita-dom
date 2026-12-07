# 💡 Galería de Ejemplos Prácticos Reales (`MitaDOM v2.9.0`)

- **Actualizado:** `2026-11-30`
- **Pruébalos en vivo:** `/laboratorio` (18 lecciones interactivas).

Cada ejemplo sigue la filosofía de MitaDOM: **código explícito, legible y mantenible** (aunque sea un poco más verboso, cualquier persona del equipo lo entiende en 10 segundos).

---

## 1. Formulario Reactivo con `vincularModelo()` (`v-model` Estilo Vue 3)

```js
import { MitaElement } from 'mita-dom/element';
import { crearEstadoLocal } from 'mita-dom/signals';
import { computado, observar, vincularModelo } from 'mita-dom/vue-dx';

export class FormularioContacto extends MitaElement {
  alCrear() {
    this.nombreUsuario = crearEstadoLocal('');
    this.aceptaTerminos = crearEstadoLocal(false);
    this.puedeEnviar = computado(
      () => this.nombreUsuario.get().trim().length >= 3 && this.aceptaTerminos.get() === true
    );
  }

  render() {
    this.innerHTML = `
      <form class="form-contacto">
        <label>
          Nombre completo
          <input type="text" class="campo-nombre" placeholder="Ej: Ana Mamani" />
        </label>
        <label>
          <input type="checkbox" class="campo-terminos" />
          Acepto los términos de uso
        </label>
        <output class="estado-validacion"></output>
        <button type="submit" class="btn-enviar">Enviar</button>
      </form>
    `;
  }

  alMontar() {
    const limpiarNombre = vincularModelo(this.nombreUsuario, this.querySelector('.campo-nombre'), { trim: true });
    const limpiarCheck = vincularModelo(this.aceptaTerminos, this.querySelector('.campo-terminos'));
    const limpiarEstado = observar(
      this.puedeEnviar,
      (valido) => {
        const boton = this.querySelector('.btn-enviar');
        const salida = this.querySelector('.estado-validacion');
        if (boton) boton.disabled = !valido;
        if (salida) salida.textContent = valido ? '✅ Listo para enviar' : '⚠️ Escribe 3+ letras y acepta términos';
      },
      { inmediato: true }
    );

    this.registrarLimpieza(limpiarNombre);
    this.registrarLimpieza(limpiarCheck);
    this.registrarLimpieza(limpiarEstado);
  }

  alDesmontar() {
    this.puedeEnviar.destruir();
    this.nombreUsuario.destroy();
    this.aceptaTerminos.destroy();
  }
}
```

---

## 2. Tarjeta Re-usable con `definirProps()` y `definirEmits()`

```js
import { MitaElement } from 'mita-dom/element';
import { definirProps, definirEmits } from 'mita-dom/vue-dx';

export class TarjetaCurso extends MitaElement {
  render() {
    this.innerHTML = `
      <article class="tarjeta-curso">
        <h3 class="curso-titulo"></h3>
        <p class="curso-precio"></p>
        <button type="button" class="btn-inscribir">Inscribirme</button>
      </article>
    `;
  }

  alMontar() {
    const { props } = definirProps(this, {
      titulo: { tipo: String, requerido: true, defecto: 'Curso MitaDOM' },
      precioBs: { tipo: Number, defecto: 0 }
    });
    const emitir = definirEmits(this, ['inscripcion-solicitada']);

    this.querySelector('.curso-titulo').textContent = props.titulo;
    this.querySelector('.curso-precio').textContent = `Bs. ${props.precioBs}`;

    const boton = this.querySelector('.btn-inscribir');
    const alClick = () => emitir('inscripcion-solicitada', { titulo: props.titulo, precioBs: props.precioBs });
    boton?.addEventListener('click', alClick);
    this.registrarLimpieza(() => boton?.removeEventListener('click', alClick));
  }
}
```

---

## 3. Suspense `<Await>` con Error Boundary en Light DOM (`esperarDatos`)

```js
import { esperarDatos } from 'mita-dom/streaming';

const control = esperarDatos({
  promesa: fetch('/api/productos').then((r) => r.json()),
  contenedor: document.querySelector('#lista-productos'),
  umbralMs: 120,
  fallback: '<p aria-busy="true">⏳ Cargando catálogo...</p>',
  mostrar: (items) => `<ul>${items.map((p) => `<li>${p.nombre}</li>`).join('')}</ul>`,
  enError: (err) => `<p role="alert">❌ Error: ${err.message}</p>`
});
// Al desmontar el componente: control.cancelar();
```
