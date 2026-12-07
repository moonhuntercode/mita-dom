// @ts-check

/**
 * 🛡️ Auditor Anti-AdBlocker y Geometría de Visibilidad — Prioridad P2.2.
 *
 * Previene el incidente real donde Kaspersky Anti-Banner (`abn/main.css`) o uBlock Origin
 * ocultan tarjetas con `display: none !important` al detectar clases CSS como `.ad-card`,
 * `.ads-grid`, `.sponsor-card` o `.banner-ad`.
 */

/** @type {Record<string, string>} */
export const ALTERNATIVAS_ANTI_ADBLOCK = {
  'ad-card': 'listing-card',
  'ad-card-header': 'listing-card-header',
  'ad-card-body': 'listing-card-body',
  'ad-card-actions': 'listing-card-actions',
  'ads-grid': 'listings-grid',
  'ads-status-banner': 'catalog-status-banner',
  'sponsor-card': 'aliado-card',
  'sponsors-grid': 'aliados-grid',
  'sponsors-section': 'aliados-section',
  'banner-ad': 'promo-card',
  'ad-banner': 'promo-card'
};

export const REGEX_CLASES_BLOQUEABLES_ADBLOCK =
  /\b(ad-card(?:-header|-body|-actions)?|ads-grid|ads-status-banner|sponsor-card|sponsors-grid|sponsors-section|banner-ad|ad-banner)\b/g;

/**
 * Escanea código fuente (HTML, JS o CSS) buscando clases CSS propensas a bloqueo por AdBlockers.
 * @param {string} codigo
 * @param {string} [archivo='desconocido']
 * @returns {Array<{ archivo: string, linea: number, clase: string, alternativa: string, mensaje: string }>}
 */
export function auditarCodigoAntiAdBlocker(codigo, archivo = 'desconocido') {
  /** @type {Array<{ archivo: string, linea: number, clase: string, alternativa: string, mensaje: string }>} */
  const hallazgos = [];
  const lineas = String(codigo || '').split(/\r?\n/);

  lineas.forEach((contenidoLinea, idx) => {
    REGEX_CLASES_BLOQUEABLES_ADBLOCK.lastIndex = 0;
    let match;
    while ((match = REGEX_CLASES_BLOQUEABLES_ADBLOCK.exec(contenidoLinea)) !== null) {
      const clase = match[1];
      const alternativa = ALTERNATIVAS_ANTI_ADBLOCK[clase] || 'listing-item';
      hallazgos.push({
        archivo,
        linea: idx + 1,
        clase,
        alternativa,
        mensaje: `La clase ".${clase}" suele ser bloqueada por Kaspersky Anti-Banner/uBlock. Renómbrala a ".${alternativa}".`
      });
    }
  });

  return hallazgos;
}

/**
 * Audita un árbol DOM en ejecución (Navegador o JSDOM) para detectar clases bloqueables
 * y elementos cuyo estilo computado haya quedado colapsado a `display: none`.
 * @param {ParentNode | null} [raiz]
 * @returns {{ limpio: boolean, totalHallazgos: number, clasesBloqueables: Array<{ tag: string, clase: string, alternativa: string }>, elementosColapsados: Array<{ tag: string, id: string, clases: string, razon: string }> }}
 */
export function auditarAntiAdBlocker(raiz = typeof document !== 'undefined' ? document : null) {
  /** @type {Array<{ tag: string, clase: string, alternativa: string }>} */
  const clasesBloqueables = [];
  /** @type {Array<{ tag: string, id: string, clases: string, razon: string }>} */
  const elementosColapsados = [];

  if (!raiz || typeof raiz.querySelectorAll !== 'function') {
    return { limpio: true, totalHallazgos: 0, clasesBloqueables, elementosColapsados };
  }

  const nodos = Array.from(raiz.querySelectorAll('[class]'));
  const getStyle = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
    ? window.getComputedStyle.bind(window)
    : null;

  for (const nodo of nodos) {
    const listaClases = Array.from(nodo.classList || []);
    let tieneClaseRiesgosa = false;

    for (const cls of listaClases) {
      if (Object.prototype.hasOwnProperty.call(ALTERNATIVAS_ANTI_ADBLOCK, cls)) {
        tieneClaseRiesgosa = true;
        clasesBloqueables.push({
          tag: nodo.tagName.toLowerCase(),
          clase: cls,
          alternativa: ALTERNATIVAS_ANTI_ADBLOCK[cls]
        });
      }
    }

    if (getStyle && !nodo.hasAttribute('hidden')) {
      const estilo = getStyle(nodo);
      if (estilo && estilo.display === 'none' && (tieneClaseRiesgosa || nodo.hasAttribute('data-mita-visible'))) {
        elementosColapsados.push({
          tag: nodo.tagName.toLowerCase(),
          id: nodo.id || '',
          clases: listaClases.join(' '),
          razon: 'Elemento visible marcado con display: none (posible inyección externa de AdBlocker).'
        });
      }
    }
  }

  const totalHallazgos = clasesBloqueables.length + elementosColapsados.length;
  return {
    limpio: totalHallazgos === 0,
    totalHallazgos,
    clasesBloqueables,
    elementosColapsados
  };
}
