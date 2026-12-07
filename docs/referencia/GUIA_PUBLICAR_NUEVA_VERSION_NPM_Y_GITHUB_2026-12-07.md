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

## 3. Commit, Tag y Push a GitHub

```powershell
Set-Location "E:\investigations\webs\mita-dom"
git status
git add .
git commit -m "feat(release): v2.10.0 — Prioridad P0 errorHub, filtro extensiones y trazabilidad"
git tag v2.10.0
git push origin main --tags
```

---

## 4. Crear el Release Oficial en GitHub (`gh` CLI)

```powershell
gh release create v2.10.0 -F changelogs/2026-12-07-v2.10.0.md -t "v2.10.0 — Centro Único de Errores (P0), Filtro Extensiones y Guía 15 min"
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

Una vez que `npm view mita-dom version` muestre `2.10.0`:

```powershell
# A) Actualizar portal de documentación (docs-mita-dom.vercel.app)
Set-Location "E:\investigations\webs\example-mita-spa-01-js"
npm install mita-dom@2.10.0
npm run qa
git add .
git commit -m "docs: sincronizar mita-dom v2.10.0 (Guía 15 min, Plan P0-P3 y errorHub)"
git push origin main

# B) Actualizar busca-en-potosi (cuando quieras adoptar v2.10.0 en producción)
Set-Location "E:\repositorios\busca-en-potosi"
npm install mita-dom@2.10.0
npm run qa
```

> 🛡️ **`npm run test:vercel` en `example-mita-spa-01-js`** garantiza que todo símbolo importado en la UI de docs existe realmente en el tarball publicado en NPM antes de subir a Vercel.
