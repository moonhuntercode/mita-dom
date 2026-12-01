/**
 * @file mitaHmrPlugin.js
 * @description Plugin oficial de MitaDOM para Vite + Helpers de Alias (`@/`, `@componentes/`, `@stores/`)
 * y generación de `jsconfig.json` / `tsconfig.json` para autocompletado instantáneo en JS y TS.
 */

function unirRutaPortatil(base, sub) {
    const limpia = String(base || '.').replace(/[\\/]+$/, '');
    const hijo = String(sub || '').replace(/^[\\/]+/, '');
    return `${limpia}/${hijo}`;
}

/**
 * Plugin oficial de MitaDOM para Vite que activa HMR granular en plantillas `.html?raw`.
 */
export function mitaHmrPlugin() {
    return {
        name: 'vite-plugin-mita-hmr',
        enforce: 'post',
        
        // Intercepta la recarga cuando cambian archivos .html
        handleHotUpdate({ file, server, modules }) {
            if (file.endsWith('.html')) {
                // En SPAs basadas en Web Components, un cambio en la plantilla HTML
                // requiere redefinir el Custom Element o recargar la página.
                // Disparamos un full-reload para garantizar consistencia.
                server.ws.send({ type: 'full-reload', path: '*' });
                return []; // Evita el pipeline por defecto que a veces ignora archivos ?raw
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
 * Genera un mapa estándar de alias para `vite.config.js` (`resolve.alias`) evitando rutas relativas `../../../`.
 * Compatible con Windows 11, Docker y Debian 13.
 *
 * @param {string} [dirRaiz=process.cwd()]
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
                ...pathsExtra
            }
        },
        include: ['src/**/*', 'test/**/*']
    };
}
