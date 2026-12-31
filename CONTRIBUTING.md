# Guía de Contribución — Lili Code 🐾

Este documento describe cómo trabajar con el código fuente de **Lili Code** (`src/`, `lili.js`, `index.html`, `libs/`, `curso/` y `tests/`), asegurando entregas estables y compatibilidad en los cuatro lenguajes destino (**JavaScript, Python, PHP y C**).

---

## 1. Requisitos y Comandos Principales

Lili Code no requiere dependencias externas en `node_modules` y sigue abriendo con doble clic en `index.html` sin servidor.

Para compilar el intérprete distribuible `lili.js` y ejecutar todas las pruebas desde la terminal:

```bash
npm run build        # Regenera lili.js a partir de src/
npm run build:check  # Verifica que lili.js esté sincronizado con src/
npm test             # Compila lili.js y ejecuta todas las suites de pruebas
```

También puedes correr cada suite por separado:
- `npm run test:unit` — Compilador, errores amigables, librerías y `lili.js`
- `npm run test:cross` — Pruebas cruzadas reales (JavaScript, Python, PHP y C; si falta `php`, se marca como omitida)
- `npm run test:version` — Historial de versiones del editor (`.lili`)
- `npm run test:pwa` — Resaltado, autocompletado, vista simple, enlaces `#lili=` y PWA
- `npm run test:course` — Curso completo en `curso/` y sincronización con el catálogo

---

## 2. Modelo de Ramas

| Rama | Propósito |
| :--- | :--- |
| **`main`** | Código estable listo para aula y hosting. Cada entrega lleva una etiqueta `vMAJOR.MINOR.PATCH`. |
| **`develop`** | Rama principal de desarrollo e integración antes de publicar una versión. |
| **`feature/<nombre>`** | Desarrollo aislado de mejoras, ejemplos o correcciones desde `develop`. |
| **`hotfix/<nombre>`** | Correcciones urgentes sobre `main` que luego se fusionan también en `develop`. |

---

## 3. Convención de Commits (Conventional Commits)

Se recomienda usar mensajes claros en formato **Conventional Commits**:

```text
<tipo>(<alcance opcional>): <descripción clara en minúsculas>
```

Tipos habituales: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`.

---

## 4. Versionado SemVer y Publicación (GitHub Actions)

Al preparar una nueva versión:
1. Actualiza la versión y el `buildNumber` en `package.json`, `src/version.js`, `index.html` y `CHANGELOG.md`.
2. Ejecuta `npm run build` y `npm test` para verificar los 4 lenguajes y la sincronización de `lili.js`.
3. Crea la etiqueta `vMAJOR.MINOR.PATCH` y súbela a GitHub; `.github/workflows/ci.yml` valida cada push/PR y `.github/workflows/release.yml` empaqueta el ZIP y `lili-runtime-vX.Y.Z.js` en GitHub Releases.

---

## 5. Autor y Contacto

- **Autor y mantenedor:** Rodrigo Corvalán ([rcorvalan@adecua.cl](mailto:rcorvalan@adecua.cl))
