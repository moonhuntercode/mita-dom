// @ts-check
import { auditarCodigoAntiAdBlocker } from '../core/adBlockGuard.js';

/**
 * @file vite.js (`mita-dom/vite`)
 * @description Plugin integral de MitaDOM para Vite + HMR de `.html?raw`, Alias estándar
 * (`@/`, `@componentes/`, `@stores/`, `@shared/`, `@styles/`), auditoría Anti-AdBlocker en
 * desarrollo/build y generación de `jsconfig.json`/`tsconfig.json`.
 */

function unirRutaPortatil(base, sub) {
  const limpia = String(base || '.').replace(/[\\/]+$/, '');
  const hijo = String(sub || '').replace(/^[\\/]+/, '');
  return `${limpia}/${hijo}`;
}

/**
 * Genera un mapa estándar de alias para `vite.config.js` (`resolve.alias`) evitando rutas relativas `../../../`.
 * Compatible con Windows 11, Docker y Debian 13.
 *
 * @param {string} [dirRaiz='.']
 * @param {Record<string, string>} [aliasExtra={}]
 * @returns {Record<string, string>}
 */
export function crearAliasViteMita(dirRaiz = '.', aliasExtra = {}) {
  const src = unirRutaPortatil(dirRaiz, 'src');
  return {
    '@': src,
    '@componentes': unirRutaPortatil(src, 'componentes'),
    '@stores': unirRutaPortatil(src, 'store'),
    '@paginas': unirRutaPortatil(src, 'paginas'),
    '@utils': unirRutaPortatil(src, 'utils'),
    '@assets': unirRutaPortatil(src, 'assets'),
    '@shared': unirRutaPortatil(src, 'shared'),
    '@styles': unirRutaPortatil(src, 'styles'),
    ...aliasExtra
  };
}

/**
 * Genera el objeto `compilerOptions.paths` para `jsconfig.json` o `tsconfig.json`,
 * sincronizado con `crearAliasViteMita()` para autocompletado real en VS Code (JS y TS).
 *
 * @param {Record<string, string[]>} [pathsExtra={}]
 */
export function generarJsConfigAlias(pathsExtra = {}) {
  return {
    compilerOptions: {
      target: 'ES2024',
      module: 'ESNext',
      moduleResolution: 'bundler',
      checkJs: true,
      baseUrl: '.',
      paths: {
        '@/*': ['src/*'],
        '@componentes/*': ['src/componentes/*'],
        '@stores/*': ['src/store/*'],
        '@paginas/*': ['src/paginas/*'],
        '@utils/*': ['src/utils/*'],
        '@assets/*': ['src/assets/*'],
        '@shared/*': ['src/shared/*'],
        '@styles/*': ['src/styles/*'],
        ...pathsExtra
      }
    },
    include: ['src/**/*', 'test/**/*']
  };
}

/**
 * Plugin oficial de MitaDOM para Vite que activa HMR granular en plantillas `.html?raw`.
 */
export function mitaHmrPlugin() {
  return {
    name: 'vite-plugin-mita-hmr',
    enforce: 'post',

    handleHotUpdate({ file, server, modules }) {
      if (file.endsWith('.html')) {
        server.ws.send({ type: 'full-reload', path: '*' });
        return [];
      }
      return modules;
    },

    configResolved(config) {
      if (config.command === 'serve') {
        console.log('\x1b[32m%s\x1b[0m', '⚡ MitaDOM Granular HMR Plugin Activado');
      }
    }
  };
}

/**
 * Plugin integral `mitaVitePlugin` (`mita-dom/vite`):
 * 1) Inyecta alias automáticos (`crearAliasViteMita`) en `resolve.alias`.
 * 2) Activa recarga HMR segura para plantillas `.html?raw`.
 * 3) Audita clases bloqueables por Kaspersky/AdBlockers (ver `ALTERNATIVAS_ANTI_ADBLOCK`)
 *    al transformar archivos en `src/`, avisando o deteniendo el build en `modoEstrictoAdBlock: true`.
 *
 * @param {Object} [opciones={}]
 * @param {string} [opciones.raiz='.'] Directorio raíz del proyecto
 * @param {Record<string, string>} [opciones.aliasExtra={}] Alias adicionales
 * @param {boolean} [opciones.inyectarAlias=true] Inyectar `resolve.alias` automáticamente
 * @param {boolean} [opciones.hmrHtml=true] Recargar al editar `.html`
 * @param {boolean} [opciones.auditarAdBlock=true] Detectar clases bloqueables por AdBlockers
 * @param {boolean} [opciones.modoEstrictoAdBlock=false] Si `true`, falla el build si hay clases bloqueables
 */
export function mitaVitePlugin(opciones = {}) {
  const {
    raiz = '.',
    aliasExtra = {},
    inyectarAlias = true,
    hmrHtml = true,
    auditarAdBlock = true,
    modoEstrictoAdBlock = false
  } = opciones;

  return {
    name: 'vite-plugin-mita-dom',
    config() {
      if (!inyectarAlias) return {};
      return {
        resolve: {
          alias: crearAliasViteMita(raiz, aliasExtra)
        }
      };
    },
    handleHotUpdate({ file, server, modules }) {
      if (hmrHtml && file.endsWith('.html')) {
        server.ws.send({ type: 'full-reload', path: '*' });
        return [];
      }
      return modules;
    },
    transform(code, id) {
      if (!auditarAdBlock) return null;
      const rutaNorm = String(id || '').replace(/\\/g, '/');
      if (rutaNorm.includes('node_modules') || rutaNorm.endsWith('adBlockGuard.js')) return null;
      if (!/\.(js|html|css)(?:\?.*)?$/i.test(rutaNorm)) return null;

      const hallazgos = auditarCodigoAntiAdBlocker(code, rutaNorm);
      if (hallazgos.length > 0) {
        const resumen = hallazgos.map((h) => `${h.archivo}:${h.linea} .${h.clase} -> .${h.alternativa}`).join(' | ');
        if (modoEstrictoAdBlock) {
          throw new Error(`[mitaVitePlugin] Clases bloqueables por AdBlocker detectadas: ${resumen}`);
        }
        console.warn(`⚠️ [mitaVitePlugin] Clases bloqueables por Kaspersky/uBlock: ${resumen}`);
      }
      return null;
    }
  };
}
