// @ts-check
import { MitaElement } from './mitaElement.js';
import { crearEstadoLocal } from './signals.js';
import { suscribirErroresMita } from './errorHub.js';

/**
 * 🩺 Componente Educativo `<mita-guia-error>` (`mita-dom/guia-error` — Prioridad P3.2).
 *
 * 100% Light DOM, HTML5 semántico (`0 <div>`) y tree-shakeable (0 bytes si no se importa).
 * Escucha `errorHub` y muestra Qué pasó / Dónde / Cómo arreglarlo / Copiar diagnóstico para IA.
 */
function escapar(texto) {
  return String(texto ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export class MitaGuiaErrorElement extends MitaElement {
  alCrear() {
    this.estadoGuia = crearEstadoLocal(
      /** @type {{ ultimo: any, oculto: boolean }} */ ({ ultimo: null, oculto: false }),
      { nombre: 'mita:guia-error' }
    );
  }

  render() {
    this.innerHTML = '<aside class="mita-guia-error-slot" aria-live="polite"></aside>';
  }

  alMontar() {
    this.mostrarSi({
      estado: this.estadoGuia,
      contenedor: '.mita-guia-error-slot',
      cuando: (st) => Boolean(st.ultimo && !st.oculto),
      claveDeRender: (st) => (st.ultimo ? `${st.ultimo.timestamp}:${st.ultimo.mensaje}` : 'vacio'),
      mostrar: (st) => {
        const d = st.ultimo;
        return `
          <article class="mita-guia-error-card" role="alert">
            <header>
              <strong>🩺 Diagnóstico MitaDOM · ${escapar(d.codigo)}</strong>
              <button type="button" data-mita-guia-cerrar aria-label="Cerrar diagnóstico">✕</button>
            </header>
            <dl>
              <dt>Qué pasó</dt><dd>${escapar(d.mensaje)}</dd>
              <dt>Dónde</dt><dd><code>&lt;${escapar(d.componente)}&gt;</code> · fase <code>${escapar(d.fase)}</code>${d.nombreEstado ? ` · estado <code>${escapar(d.nombreEstado)}</code>` : ''}</dd>
              <dt>Cómo arreglarlo</dt><dd>${escapar(d.sugerencia)}</dd>
            </dl>
            <footer>
              <button type="button" data-mita-guia-copiar>📋 Copiar diagnóstico para IA</button>
            </footer>
          </article>`;
      },
      sino: () => ''
    });

    const desuscribirHub = suscribirErroresMita((diagnostico) => {
      this.estadoGuia.set({ ultimo: diagnostico, oculto: false });
    });
    this.registrarLimpieza(desuscribirHub);

    this.alHacerClic('[data-mita-guia-cerrar]', () => {
      this.estadoGuia.patch({ oculto: true });
    });

    this.alHacerClic('[data-mita-guia-copiar]', async () => {
      const d = this.estadoGuia.get().ultimo;
      if (!d || typeof navigator === 'undefined' || !navigator.clipboard) return;
      const resumen = `[MitaDOM ${d.codigo}] <${d.componente}> (${d.fase}) estado=${d.nombreEstado || 'N/A'}\nError: ${d.mensaje}\nSugerencia: ${d.sugerencia}`;
      await navigator.clipboard.writeText(resumen).catch(() => {});
    });
  }
}

/**
 * Registra `<mita-guia-error>` en `customElements` de forma segura e idempotente.
 */
export function registrarGuiaErrorMita() {
  if (typeof customElements !== 'undefined' && !customElements.get('mita-guia-error')) {
    customElements.define('mita-guia-error', MitaGuiaErrorElement);
  }
}
