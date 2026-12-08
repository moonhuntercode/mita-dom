# 🚀 Guía Autónoma de Publicación: `gh release create`, NPM (`latest` vs `beta`), SemVer y Glosario

**Actualizado:** `2026-12-08 (-04:00, Bolivia)`  
**Aplica a:** `mita-dom v2.11.1+` (`E:\investigations\webs\mita-dom`) y consumidores (`example-mita-spa-01-js`, `busca-en-potosi`).

---

## 1. ¿Qué Hace Exactamente `gh release create vX.Y.Z` y Por Qué Importa?

En el ecosistema de librerías profesionales existen **3 capas separadas de publicación** (no son lo mismo y cada una cumple una responsabilidad distinta):

| Capa | Herramienta | Qué Publica | Responsabilidad |
| :--- | :---: | :--- | :--- |
| **1. Historial e Inmutabilidad de Código** | `git tag v2.11.1 && git push origin --tags` | Marca un commit exacto en Git | Permite volver en el tiempo o comparar diffs entre versiones (`v2.11.0...v2.11.1`) |
| **2. Paquete Instalable** | `npm publish --access public` | Sube el `.tgz` (`dist/`, `src/`, `types/`, `docs/`) al registro NPM | Permite ejecutar `npm install mita-dom@2.11.1` en cualquier proyecto del mundo |
| **3. Escaparate Oficial de Cambios** | `gh release create v2.11.1 ...` | Crea una página oficial en GitHub Releases con notas legibles y badge **Latest** | Informa a humanos, bots (Dependabot/Renovate) y CI qué cambió, qué se corrigió y si es estable o beta |

> ⚠️ **Regla de Oro de Inmutabilidad en NPM:**  
> Una vez publicada una versión (por ejemplo `2.11.1`), **NPM NUNCA permite sobrescribirla** con nuevo código. Si `2.11.1` ya está publicada y agregas mejoras nuevas, debes subir el número a **`2.12.0`** (nueva funcionalidad retrocompatible) o **`2.11.2`** (solo corrección de bug).

---

## 2. Anatomía del Comando `gh release create` (Para Hacerlo 100% Solo a Futuro)

```powershell
gh release create v2.12.0 `
  -F changelogs/2026-12-08-v2.12.0.md `
  -t "v2.12.0 — Core < 5KB, Islas Automáticas, Prefetch Predictivo, Bot Auditor y Beta Lab" `
  --latest
```

### ¿Para qué sirve cada flag? (Justificación Técnica)

| Flag | Significado | Justificación / Cuándo Usarlo |
| :--- | :--- | :--- |
| `v2.12.0` | Nombre del tag Git | Debe llevar prefijo `v` y coincidir con `"version"` en `package.json`. Si el tag no existe en GitHub, `gh` lo crea automáticamente sobre el commit actual de `main`. |
| `-F <archivo>` (`--notes-file`) | Lee las notas del release desde un `.md` | Evita copiar/pegar mal en consola y reutiliza el mismo `changelogs/YYYY-MM-DD-vX.Y.Z.md` validado en Git (Single Source of Truth). |
| `-t "<título>"` (`--title`) | Título visible en GitHub Releases | Permite entender en 1 segundo qué aporta la versión sin abrir el diff. |
| `--latest` | Marca el release como la versión estable principal | Muestra la insignia verde **Latest** en GitHub y orienta a los usuarios nuevos. |
| `--prerelease` | Marca el release como **Pre-release** (Beta/RC) | Úsalo cuando publiques versiones experimentales tipo `v2.12.0-beta.1` para probar sin afectar a quienes instalan `latest`. |
| `--draft` | Crea un borrador privado | Útil si quieres revisar cómo se ve el Markdown en GitHub antes de hacerlo público. |
| `--generate-notes` | Autogenera lista de PRs/commits entre tags | Úsalo como complemento si no tienes archivo `-F`, aunque `-F changelogs/...` da documentación mucho más educativa. |

---

## 3. Decisión SemVer + Estrategia Estable vs Beta (`dist-tags`)

| Tipo de Versión | Ejemplo | Comando NPM | Comando GitHub Release | Cuándo Usarla |
| :--- | :---: | :--- | :--- | :--- |
| **PATCH (Estable)** | `2.11.1` | `npm publish --access public` | `gh release create v2.11.1 -F ... --latest` | Bugfixes, empaquetado, tipos `.d.ts` o docs sin nuevas APIs |
| **MINOR (Estable)** | `2.12.0` | `npm publish --access public` | `gh release create v2.12.0 -F ... --latest` | Nuevas funciones 100% retrocompatibles y bien testeadas (`core`, islas, prefetch, bot) |
| **BETA (Pre-release)** | `2.13.0-beta.1` | `npm publish --access public --tag beta` | `gh release create v2.13.0-beta.1 -F ... --prerelease` | Probar APIs experimentales en proyectos reales con `npm i mita-dom@beta` sin mover `latest` |
| **MAJOR (Estable)** | `3.0.0` | `npm publish --access public` | `gh release create v3.0.0 -F ... --latest` | Cambios breaking (ej. unificar motor interno retirando alias legacy) |

---

## 4. Receta Completa Paso a Paso (Checklist Repetible para Toda Futura Versión)

```powershell
# PASO 1: Entrar al repo y validar todo (docs + build + core <5KB + lint + tests + bot + tarball)
Set-Location "E:\investigations\webs\mita-dom"
npm run release:check

# PASO 2: Confirmar identidad en NPM y GitHub CLI
npm whoami
gh auth status

# PASO 3: Commitear y etiquetar la versión nueva (ejemplo v2.12.0)
git status
git add .
git commit -m "feat(release): v2.12.0 — Core <5KB, Islas Automáticas, Prefetch, Bot Auditor y Beta Lab"
git tag v2.12.0
git push origin main --tags

# PASO 4: Publicar en NPM (si pide 2FA: añadir --otp=123456)
npm publish --access public
npm view mita-dom version dist-tags

# PASO 5: Crear el GitHub Release oficial con su changelog
gh release create v2.12.0 `
  -F changelogs/2026-12-08-v2.12.0.md `
  -t "v2.12.0 — Core <5KB, Islas Automáticas, Prefetch Predictivo, Bot Auditor y Beta Lab" `
  --latest

# PASO 6: Actualizar el portal de documentación y proyectos consumidores
Set-Location "E:\investigations\webs\example-mita-spa-01-js"
npm install mita-dom@2.12.0
npm run qa
git add .
git commit -m "docs: sincronizar mita-dom v2.12.0"
git push origin main
```

---

## 5. Errores Comunes y Cómo Resolverlos en 10 Segundos

| Error | Causa Raíz | Solución Exacta |
| :--- | :--- | :--- |
| `npm error 403 You cannot publish over the previously published versions` | La versión de `package.json` ya existe en NPM | Sube `"version"` (ej. `2.11.1` → `2.12.0`), recompila (`npm run release:check`) y vuelve a publicar |
| `npm error code EOTP` | Tu cuenta NPM exige 2FA (doble factor) | Ejecuta `npm publish --access public --otp=CODIGO_6_DIGITOS` o abre el link web que imprime NPM |
| `tag vX.Y.Z already exists` | Ya creaste el tag localmente | Si aún no lo subiste: `git tag -d vX.Y.Z` y recréalo; si ya está publicado, usa la siguiente versión |
| `test:vercel` falla en `example-mita-spa-01-js` | El portal importa un símbolo que todavía no está en el `mita-dom` instalado desde NPM | Publica primero `mita-dom` en NPM y luego corre `npm install mita-dom@<nueva>` en el portal |

---

## 6. 📖 Glosario Esencial de Releases, SemVer, Git y NPM

- **SemVer (Semantic Versioning):** Convención `MAJOR.MINOR.PATCH` (`2.12.0`) que comunica compatibilidad sin leer el código.
- **Git Tag (Etiqueta):** Puntero inmutable a un commit específico (ej. `v2.12.0`). A diferencia de una rama, un tag no se mueve con nuevos commits.
- **GitHub Release:** Publicación oficial asociada a un Git Tag con notas en Markdown, descarga `.zip`/`.tar.gz` y estado `Latest` o `Pre-release`.
- **Tarball (`.tgz`):** Archivo comprimido que genera `npm pack` / `npm publish` usando exclusivamente la lista blanca `"files"` de `package.json`.
- **Dist-Tag (`latest`, `beta`, `next`):** Etiqueta de canal en NPM que decide qué versión recibe alguien al correr `npm install mita-dom` (por defecto `latest`) vs `npm install mita-dom@beta`.
- **Dry-Run (`npm pack --dry-run`):** Simulación segura que lista todos los archivos y tamaños del paquete sin subir nada a internet.
- **Single Source of Truth (SSOT):** Principio donde el mismo archivo `changelogs/YYYY-MM-DD-vX.Y.Z.md` alimenta `CHANGELOG.md`, el portal visual y `gh release create -F`.
- **OTP / 2FA:** Código temporal de 6 dígitos (One-Time Password) que protege tu cuenta de NPM contra publicaciones no autorizadas.
