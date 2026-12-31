# Historial de Cambios (Changelog) — Lili Code 🐾

Todos los cambios relevantes de **Lili Code** se documentan en este archivo.

El proyecto aplica **Versionado Semántico ([SemVer 2.0.0](https://semver.org/lang/es/))** estricto (`MAJOR.MINOR.PATCH` y canales de pre-lanzamiento `alpha`, `beta`, `rc` con incremento secuencial de compilación `+BUILD`):
- **MAJOR (`X.0.0`)**: Cambios arquitectónicos incompatibles o modificaciones de ruptura en la sintaxis del lenguaje o API pública.
- **MINOR (`X.Y.0`)**: Nuevas herramientas educativas, módulos o capacidades retrocompatibles.
- **PATCH (`X.Y.Z`)**: Correcciones de errores, mejoras diagnósticas, ajustes visuales y optimizaciones sin ruptura.
- **PRE-RELEASE (`X.Y.Z-canal.N`)**: Iteraciones de prueba previas a promover una versión estable.

---

## [2.0.0] - 2026-12-31
> **Alcance:** `MAJOR` • **Compilación:** `+9` • **Canal:** `stable`

### Lili Code Simplificado: Entorno Seguro, Errores que Enseñan y Pantalla Limpia
- **Seguridad y funcionamiento 100 % local (cambio mayor):** se eliminaron la API PHP/SQLite (`api/`), el cliente de comunidad, el tablón público, la telemetría/métricas, el panel de administración y los enlaces cortos `?p=`. Compartir funciona únicamente con enlaces autocontenidos `#lili=`.
- **Errores que enseñan en JS, Python, PHP y C:** división y módulo por cero, operaciones matemáticas con texto no numérico y `a_numero()` con texto inválido ahora muestran un error amigable con la línea en lugar de devolver `0`; unir texto numérico con número (`"12" + 1`) mantiene `"121"` y emite una pista educativa con la línea.
- **Pantalla inicial simple:** vista inicial con Editor, Lienzo y Consola, barra minimalista (`Ejecutar`, `Ejemplos`, `Abrir`, `Guardar`, `Más ▾`), con Traducciones y Base de Datos ocultas hasta que el estudiante las pida.
- **Curso más suave (Módulos 1 a 4):** simplificados tanto en `curso/` como en `academia_lili.lili` (un concepto, un ejemplo corto y un reto, sin menciones a C ni puntajes visibles).
- **Limpieza de repositorio:** eliminados `.gitlab-ci.yml`, `.githooks/`, `scripts/version-manager.js`, `scripts/git-workflow.js`, `scripts/git-hooks-runner.js` y `releases/`; las pruebas cruzadas omiten PHP limpiamente si no está instalado.

---

## [1.6.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+8` • **Canal:** `stable`

### Academia Lili Code: Curso Completo de Programación en Lenguaje Lili (10 Módulos)
- Nueva librería estándar academia.lili (libs/academia.lili) con visualizaciones didácticas en Lienzo, evaluadores interactivos con pistas y persistencia de progreso en LiliDB.
- Curso completo 100 % en lenguaje Lili en curso/: aplicación tutora academia_lili.lili, 10 cuadernos prácticos editables (Módulos 1 al 10), Proyecto Final de Graduación, lanzador HTML autónomo y guía curricular.
- Integración directa en el IDE (botón Curso en index.html y catálogo), caché PWA offline en sw.js, empaquetado portable y suite automatizada tests/course.test.js validando compilación limpia en JS, Python, PHP y C.

---

## [1.5.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+7` • **Canal:** `stable`

### PWA Instalable, Enlaces Playground por URL y Editor con Resaltado/Autocompletado
- PWA instalable offline-first con manifest.webmanifest, iconos oficiales SVG/PNG (192x192, 512x512 y maskable) y Service Worker sw.js sincronizado automáticamente con SemVer.
- Enlaces compartibles tipo Playground (#lili=z.<deflate-base64url> universal sin servidor y enlaces cortos ?p=<codigo> en SQLite) tanto para el Editor como para el Modo Juego en ejecutar.html.
- Asistente pedagógico en el editor (src/ui/editor-assist.js): resaltado de sintaxis en vivo 1:1, coincidencia de paréntesis, sangría inteligente y autocompletado contextual en español sin interrumpir la tecla Enter.

---

## [1.4.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+6` • **Canal:** `stable`

### Métricas Online, Tablón Comunitario e Interfaz Simplificada
- API ligera cero-configuración en PHP + SQLite automático (api/index.php) con privacidad escolar por diseño (hashes anónimos sin almacenar IPs reales) y respaldo JSON.
- Tablón público amigable para comentarios y reporte de problemas con contador discreto, votos de apoyo, respuestas oficiales y estados de resolución.
- Panel protegido con clave de administrador (HMAC-SHA256) para métricas detalladas de sesiones online, ejecuciones, desglose de descargas, exportación CSV y moderación del tablón.
- Interfaz simplificada para no abrumar al estudiante: barra principal minimalista, atajos plegables y menú Herramientas para funciones avanzadas.

---

## [1.3.1] - 2026-12-31
> **Alcance:** `PATCH` • **Compilación:** `+5` • **Canal:** `stable`

### Gobernanza Git, Hooks de Calidad y Pipelines CI/CD
- Flujo estructurado de ramas main/develop/feature/hotfix mediante scripts/git-workflow.js, .gitattributes (con driver diff semántico para .lili) y .editorconfig.
- Hooks automáticos sin dependencias en .githooks/ (pre-commit, commit-msg con Conventional Commits y pre-push multi-lenguaje) y pipelines CI/CD para GitHub Actions y GitLab CI.

---

## [1.3.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+4` • **Canal:** `stable`

### Juegos Clásicos y Recreaciones Históricas (NASA y Computación Pionera)
- Incorporada la colección de recreaciones didácticas en el catálogo y en ejemplos-historicos/: Nimatron (1940), OXO/EDSAC (1952), Órbita NASA Mercury por Método de Euler (Katherine Johnson, 1962) y Computadora Apolo 11 AGC Luminary con Alarma 1202 (Margaret Hamilton, 1969).

---

## [1.2.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+3` • **Canal:** `stable`

### Agregado
- **Control de Cambios y Versiones para programas `.lili` en el editor (`src/runtime/version-control.js`)**:
  - Historial persistente por archivo con etiquetas secuenciales (`v1`, `v2`, `v3`...), puntos de guardado manuales (`📌 Guardar versión` y atajo `Ctrl + S`), capturas automáticas al completar ejecuciones sin errores y respaldos preventivos automáticos antes de restaurar versiones, cargar ejemplos o abrir otros archivos.
  - **Comparador visual de diferencias (Diff LCS línea por línea)** en el modal `🕒 Versiones` para inspeccionar líneas agregadas (`+`) y eliminadas (`−`) tanto frente a la versión anterior como frente al código actual en el editor.
  - Restauración segura en un clic, edición de notas descriptivas, descarga individual de cualquier versión histórica (`programa_vN.lili`) y exportación/importación portable de historiales completos (`.lili-historial.json`) para seguimiento docente.
- **Sistema de Versionado y Releases del Proyecto**:
  - Módulo centralizado de metadatos de versión y notas de lanzamiento (`src/version.js`) integrado en la interfaz web (insignia interactiva `v1.2.0` junto al título) y en el paquete `lili.js`.
  - Gestor automatizado `scripts/version-manager.js` para validar consistencia SemVer, incrementar versiones (`major`, `minor`, `patch`, `prerelease`), sincronizar manifiestos (`package.json`, `src/version.js`, `CHANGELOG.md`, `index.html`, `lili.js`), empaquetar artefactos nombrados por versión en `releases/` y crear etiquetas anotadas en Git.
  - Suite de pruebas automatizadas `tests/version-control.test.js` para el motor de diferencias, historial de versiones y reglas SemVer.

---

## [1.1.0] - 2026-12-31
> **Alcance:** `MINOR` • **Compilación:** `+2` • **Canal:** `stable`

### Agregado
- Sistema modular de librerías `.lili` con la instrucción `importar` y librerías estándar incluidas (`geometria`, `matematicas`, `juegos`).
- Empaquetador e intérprete web autónomo `lili.js` para ejecutar archivos `.lili` directamente desde plantillas HTML mínimas de 3 líneas o etiquetas `<script type="text/lili">`.
- Gestor visual de librerías adjuntas, reproductor limpio `ejecutar.html` y exportador de modo estudiante / App HTML.

---

## [1.0.0] - 2026-12-30
> **Alcance:** `MAJOR` • **Compilación:** `+1` • **Canal:** `stable`

### Agregado
- Compilador educativo completo en español (`Lexer`, `Parser`, `AST`, validación semántica e inferencia de tipos estáticos para C).
- Generadores de código con mapeo bidireccional línea a línea (`lineMap`) hacia **JavaScript**, **Python**, **PHP** y **C**.
- Entorno interactivo 100 % local (`index.html`) con lienzo gráfico de Lili, ejecución segura en Web Worker, consola interactiva (`mostrar`/`preguntar`), base de datos local `LiliDB` y catálogo de ejemplos de aula.
