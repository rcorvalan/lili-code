# Control de Cambios y Versiones 🐾

[← Volver al inicio](../README.md)

## A. Historial de Versiones para Programas `.lili` (Estudiantes y Docentes)
Lili Code incluye un sistema de control de versiones educativo integrado directamente en el editor (100 % local, sin servidor):
- **Guardado rápido de versiones (`📌 Guardar versión` o `Ctrl + S`)**: crea hitos numerados (`v1`, `v2`, `v3`...) con notas descriptivas.
- **Capturas automáticas y respaldos de seguridad**: registra automáticamente hitos cuando un programa se ejecuta sin errores y guarda respaldos preventivos antes de restaurar una versión antigua, abrir otro archivo `.lili` o cargar un ejemplo del catálogo.
- **Comparador visual de diferencias (`🕒 Versiones`)**: muestra línea por línea qué instrucciones se agregaron (`+`) o eliminaron (`−`) respecto a la versión anterior o respecto al código actual en el editor.
- **Portabilidad para el aula**: permite descargar cualquier versión histórica como `.lili` o exportar/importar el historial completo en un archivo `.lili-historial.json`.

## B. Control de Versiones del Código Fuente de Lili (Git y GitHub Actions)
El código fuente del proyecto sigue el flujo documentado en **[CONTRIBUTING.md](../CONTRIBUTING.md)**:
- **Ramas estructuradas**: `main` (producción estable etiquetada con `vMAJOR.MINOR.PATCH`), `develop` (integración) y ramas cortas `feature/<nombre>` o `hotfix/<nombre>`.
- **Verificación local antes de cada commit**:
  - Regenerar el intérprete web tras cambios en `src/`: `npm run build` (o `npm run build:check` para verificar sincronización).
  - Ejecutar la batería completa de pruebas (compilador, cruzadas JS/Python/PHP/C, control de cambios, editor/PWA y curso): `npm test`.
- **CI/CD con GitHub Actions**: incluye `.github/workflows/ci.yml` y `.github/workflows/release.yml` para validar los 4 lenguajes en cada push/PR y publicar artefactos al subir etiquetas `v*.*.*`.
