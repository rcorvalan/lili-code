# Guía de Control de Versiones y Contribución — Lili Code 🐾

Este documento define el modelo oficial de **control de versiones para el código fuente de Lili Code** (`src/`, `lili.js`, `index.html`, `libs/` y `scripts/`), asegurando entregas estables, trazabilidad SemVer y compatibilidad en los cuatro lenguajes destino (**JavaScript, Python, PHP y C**).

---

## 1. Activación Inicial del Entorno Git

Al clonar el repositorio, activa los hooks locales de calidad y el driver de diferencias semántico para archivos `.lili`:

```bash
npm run git:setup
npm run git:status
```

Esto configura automáticamente:
- **`core.hooksPath = .githooks`** (sin depender de paquetes externos en `node_modules`).
- **`diff.lili.xfuncname`** para que `git diff` identifique el nombre del `procedimiento` o `función` modificado dentro de cualquier archivo `.lili`.
- Creación/verificación de las ramas base **`main`** y **`develop`**.

---

## 2. Modelo de Ramas (Git Flow Simplificado)

```text
  main      ●───────(v1.2.0)───────●(v1.3.0)───────────────●(v1.3.1)   ← Producción estable
             \                      \                     /
  develop     ●──────────────────────●─────────●─────────●             ← Integración continua
                                      \       /
  feature/*                            ●─────●                         ← Nuevas mejoras
```

| Rama | Propósito | Regla de protección |
| :--- | :--- | :--- |
| **`main`** | Código estable listo para aula y hosting. Cada entrega lleva una etiqueta anotada `vMAJOR.MINOR.PATCH`. | El hook `pre-commit` bloquea commits directos en `main` si la versión actual ya fue etiquetada. |
| **`develop`** | Rama principal de desarrollo e integración donde convergen las mejoras antes de publicar un release. | Todo commit debe pasar `build:check`, `version:verify` y tests unitarios. |
| **`feature/<nombre>`** | Desarrollo aislado de nuevas funciones educativas, generadores o librerías (`npm run git:feature -- <nombre>`). | Nace desde `develop` y se fusiona de vuelta hacia `develop`. |
| **`hotfix/<nombre>`** | Correcciones urgentes sobre producción (`npm run git:hotfix -- <nombre>`). | Nace desde `main` y se promueve como nueva versión `PATCH` hacia `main` y `develop`. |

---

## 3. Convención de Mensajes de Commit (Conventional Commits)

El hook `.githooks/commit-msg` valida automáticamente que todo commit siga el estándar **Conventional Commits**:

```text
<tipo>(<alcance opcional>): <descripción clara en minúsculas>
```

### Tipos permitidos
- `feat`: Nueva característica en el lenguaje, compilador, librerías o interfaz (`MINOR`).
- `fix`: Corrección de un error en compilación, ejecución o interfaz (`PATCH`).
- `docs`: Cambios exclusivos en documentación (`README.md`, `CONTRIBUTING.md`, comentarios).
- `refactor`: Mejora interna del código fuente sin cambiar el comportamiento externo.
- `test`: Adición o ajuste de pruebas en `tests/`.
- `build`: Ajustes en el empaquetador `lili.js` o `package.json`.
- `ci`: Cambios en pipelines `.github/workflows/` o `.gitlab-ci.yml`.
- `perf` / `style` / `chore` / `revert`: Rendimiento, formato, mantenimiento o reversión.
- Añade `!` antes de `:` (por ejemplo `feat(parser)!: ...`) únicamente para cambios de ruptura (`MAJOR`).

---

## 4. Hooks Automáticos de Calidad (`.githooks/`)

1. **`pre-commit`**:
   - Impide modificar directamente una versión ya etiquetada sobre la rama `main`.
   - Bloquea marcas de conflicto sin resolver (`<<<<<<<`) y archivos temporales (`lilidb.sqlite`, `.exe`, `dibujo.svg`).
   - Verifica byte a byte que el intérprete distribuible `lili.js` esté sincronizado con `src/` (`npm run build:check`). Si editaste `src/`, ejecuta `npm run build` antes del commit.
   - Comprueba la sincronización SemVer (`npm run version:verify`) y ejecuta las suites rápidas `compiler.test.js` y `version-control.test.js`.
2. **`commit-msg`**:
   - Verifica la sintaxis Conventional Commits.
3. **`pre-push`**:
   - Ejecuta la verificación cruzada completa en los 4 lenguajes (`JS`, `Python`, `PHP` y `C`) antes de enviar commits al servidor remoto.

---

## 5. Ciclo Automatizado de Promoción de Releases SemVer

Nunca edites números de versión a mano ni reutilices una versión ya publicada. Desde la rama `develop` (o `hotfix/*`) con el árbol de trabajo limpio, ejecuta:

```bash
# Release PATCH (ej. 1.3.0 -> 1.3.1, build +4 -> +5)
npm run git:promote -- patch --title "Título del lanzamiento" --note "Detalle del cambio"

# Release MINOR (ej. 1.3.1 -> 1.4.0)
npm run git:promote -- minor --title "Nueva funcionalidad educativa" --note "Descripción"

# Pre-release Beta en develop sin tocar main (ej. 1.4.0-beta.1)
npm run git:promote -- minor --channel beta --title "Beta de prueba"
```

`git:promote` ejecuta automáticamente los 5 pasos reglamentarios:
1. Corre todas las pruebas (`compiler`, `cross-lang` y `version-control`).
2. Incrementa `version` y `buildNumber` en `package.json`, `src/version.js`, `index.html`, `CHANGELOG.md` y regenera `lili.js`.
3. Fusiona hacia `main` (`--no-ff`) y crea la etiqueta anotada `vX.Y.Z` (o etiqueta en `develop` si es pre-release).
4. Genera los artefactos distribuibles con nombre exacto en `releases/vX.Y.Z/` (`lili-code-vX.Y.Z.zip`, `lili-runtime-vX.Y.Z.js`, `release_notes_vX.Y.Z.md`).
5. Sincroniza `develop` con `main`.

---

## 6. Conexión con GitHub o GitLab (CI/CD)

Para vincular el repositorio local con un servidor remoto y activar los pipelines incluidos en `.github/workflows/` o `.gitlab-ci.yml`:

```bash
git remote add origin <URL_DEL_REPOSITORIO_REMOTO>
git push -u origin main develop --tags
```

Cada vez que envíes una etiqueta `v*.*.*` (`git push origin --tags`), el pipeline de **Release** compilará, verificará los 4 lenguajes y publicará automáticamente el paquete ZIP y `lili-runtime-vX.Y.Z.js` en la pestaña **Releases**.

---

## 7. Autor y Contacto

- **Autor y mantenedor:** Rodrigo Corvalán ([rcorvalan@adecua.cl](mailto:rcorvalan@adecua.cl))
