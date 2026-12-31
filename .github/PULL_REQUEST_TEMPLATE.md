## Resumen del Cambio

Describe brevemente qué problema resuelve o qué funcionalidad educativa incorpora este Pull Request.

## Tipo de Cambio y Alcance SemVer

- [ ] `PATCH` (`fix`, `refactor`, `perf`, `docs`, `test`, `ci`) — Corrección o mejora interna retrocompatible
- [ ] `MINOR` (`feat`) — Nueva funcionalidad educativa, librería o herramienta retrocompatible
- [ ] `MAJOR` (`feat!` / `BREAKING CHANGE`) — Cambio arquitectónico o sintáctico incompatible

## Lista de Verificación de Calidad

- [ ] Los commits siguen el estándar **Conventional Commits** (`feat:`, `fix:`, `docs:`, etc.)
- [ ] Si se modificó `src/`, se ejecutó `npm run build` y `npm run build:check` aprueba sin diferencias en `lili.js`
- [ ] `npm test` aprueba las 3 suites (`compiler`, `cross-lang` JS/Python/PHP/C y `version-control`)
- [ ] Si este PR promueve una entrega hacia `main`, se actualizó la versión con `npm run git:promote` (sincronizando `package.json`, `src/version.js`, `index.html`, `CHANGELOG.md` y `lili.js`)
