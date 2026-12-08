# 🚀 Guía Paso a Paso: Cómo Publicar una Nueva Versión de `mita-dom` (NPM + GitHub Release + Docs UI)

**Fecha:** `2026-12-07 (-04:00, Bolivia)`  
**Aplica a:** `mita-dom v2.10.0+` (`E:\investigations\webs\mita-dom`) y sus proyectos consumidores (`example-mita-spa-01-js`, `busca-en-potosi`).

---

## 1. Elegir el Número de Versión (SemVer)

| Tipo de Cambio | Ejemplo | Cuándo Usarlo |
| :--- | :---: | :--- |
| **PATCH** (`2.10.1`) | Corrección de bug sin cambiar API | Fixes puntuales, documentación o tipos `.d.ts` |
| **MINOR** (`2.10.0`) | Nueva funcionalidad 100% retrocompatible | Ej. `errorHub.js` (P0), helpers DX (P1), `mita-dom/http` |
| **MAJOR** (`3.0.0`) | Cambios incompatibles o limpieza de API legacy | Retirar alias obsoletos en `v3.0.0` |

---

## 2. Checklist Pre-Publicación (Obligatorio Antes de Publicar)

Verifica estos 6 puntos en `E:\investigations\webs\mita-dom`:

1. **`package.json` actualizado** con la versión nueva (ej. `"version": "2.10.0"`) y nuevos subpaths en `"exports"` si los creaste (ej. `"./errors"`).
2. **Changelog creado** en `changelogs/YYYY-MM-DD-vX.Y.Z.md` con secciones Antes vs Después, causa raíz, pruebas y glosario.
3. **Tipos actualizados** en `types/index.d.ts` y exports registrados en `src/index.js` + `scripts/auto-docs.js`.
4. **Puerta QA + Dry-Run de NPM en verde:**

```powershell
Set-Location "E:\investigations\webs\mita-dom"
npm run release:check
npm run test:vitest
```

> 💡 `npm run release:check` ejecuta en cadena: `docs:auto` → `vite build` → `eslint` → `stylelint` → `node --test` → `npm pack --dry-run` (revisa la lista de archivos del tarball para confirmar que NO entran archivos privados ni basura).

---

## 3. Git Flow Local + Merge a `main`, Tag y Push a GitHub (`v2.11.0`)

```powershell
Set-Location "E:\investigations\webs\mita-dom"

# 1. Revisar commits en la rama feature (antes de fusionar o hacer push)
git branch -a
git status
git log -n 5 --oneline

# 2. Cuando decidas liberar v2.11.0 a producción: fusionar en main con --no-ff (Git Flow)
git checkout main
git merge --no-ff feat/v2.11.0-granular-dom-dag-signals-hydrate-routing -m "feat(release): v2.11.0 — DOM Granular 0 innerHTML, Signals Push-Pull DAG, Hidratación Determinista, Routing Prefetch y SWR"

# 3. Verificación final en main + etiqueta SemVer + push
npm run release:check
git tag v2.11.0
git push origin main --tags
```

---

## 4. Crear el Release Oficial en GitHub (`gh` CLI)

```powershell
gh release create v2.11.0 -F changelogs/2026-12-07-v2.11.0.md -t "v2.11.0 — DOM Granular (0 innerHTML), Push-Pull DAG Signals, Hidratación Determinista, Routing Prefetch y SWR"
```

✅ Esto crea la etiqueta verde **Latest** en `https://github.com/moonhuntercode/mita-dom/releases`.

---

## 5. Publicar el Paquete en NPM (Con Manejo de 2FA / OTP)

```powershell
# 1. Verifica que estás autenticado con tu cuenta NPM
npm whoami
# Si no estás autenticado: npm login

# 2. Publica el paquete público
npm publish --access public

# 3. Verifica propagación en el registro oficial (puede tardar 10-30s)
npm view mita-dom version
```

> ⚠️ **Si NPM pide 2FA / OTP (`npm error code EOTP`):**
> 1. NPM imprimirá un enlace `https://www.npmjs.com/auth/cli/...` (o pedirá el código de 6 dígitos de tu app Authenticator).
> 2. Abre el enlace o ejecuta `npm publish --access public --otp=123456`.
> 3. Nunca compartas tokens NPM en el código ni en `.env` commiteados.

---

## 6. Sincronizar el Portal Visual de Docs (`example-mita-spa-01-js`) y Proyectos Consumidores

Una vez que `npm view mita-dom version` muestre `2.11.0`:

```powershell
# A) Actualizar portal de documentación (docs-mita-dom.vercel.app)
Set-Location "E:\investigations\webs\example-mita-spa-01-js"
npm install mita-dom@2.11.0
npm run qa
git add .
git commit -m "docs: sincronizar mita-dom v2.11.0 (DOM Granular, DAG Signals, Hidratación, Routing Prefetch y SWR)"
git push origin main

# B) Actualizar busca-en-potosi (para reemplazar el puente local domGranular.js por mita-dom/dom)
Set-Location "E:\repositorios\busca-en-potosi"
npm install mita-dom@2.11.0
.\run_safe.ps1 -CheckOnly
```

> 🛡️ **`npm run test:vercel` en `example-mita-spa-01-js`** garantiza que todo símbolo importado en la UI de docs existe realmente en el tarball publicado en NPM antes de subir a Vercel.
