/**
 * ============================================================================
 * LILI CODE — Registro Oficial de Versión y Notas de Lanzamiento (`version.js`)
 * ============================================================================
 * Mantiene sincronizada la versión SemVer del proyecto entre la interfaz web,
 * el intérprete embebible (`lili.js`), `package.json` y `CHANGELOG.md`.
 * Gestionado automáticamente por `scripts/version-manager.js`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  /* @VERSION_META_START */
  const VERSION_META = {
    "version": "1.6.0",
    "buildNumber": 8,
    "channel": "stable",
    "releaseDate": "2026-12-31",
    "releases": [
      {
        "version": "1.6.0",
        "buildNumber": 8,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Academia Lili Code: Curso Completo de Programación en Lenguaje Lili (10 Módulos)",
        "highlights": [
          "Nueva librería estándar academia.lili (libs/academia.lili) con visualizaciones didácticas en Lienzo, evaluadores interactivos con pistas y persistencia de progreso en LiliDB.",
          "Curso completo 100 % en lenguaje Lili en curso/: aplicación tutora academia_lili.lili, 10 cuadernos prácticos editables (Módulos 1 al 10), Proyecto Final de Graduación, lanzador HTML autónomo y guía curricular.",
          "Integración directa en el IDE (botón Curso en index.html y catálogo), caché PWA offline en sw.js, empaquetado portable y suite automatizada tests/course.test.js validando compilación limpia en JS, Python, PHP y C."
        ]
      },
      {
        "version": "1.5.0",
        "buildNumber": 7,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "PWA Instalable, Enlaces Playground por URL y Editor con Resaltado/Autocompletado",
        "highlights": [
          "PWA instalable offline-first con manifest.webmanifest, iconos oficiales SVG/PNG (192x192, 512x512 y maskable) y Service Worker sw.js sincronizado automáticamente con SemVer.",
          "Enlaces compartibles tipo Playground (#lili=z.<deflate-base64url> universal sin servidor y enlaces cortos ?p=<codigo> en SQLite) tanto para el Editor como para el Modo Juego en ejecutar.html.",
          "Asistente pedagógico en el editor (src/ui/editor-assist.js): resaltado de sintaxis en vivo 1:1, coincidencia de paréntesis, sangría inteligente y autocompletado contextual en español sin interrumpir la tecla Enter."
        ]
      },
      {
        "version": "1.4.0",
        "buildNumber": 6,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Métricas Online, Tablón Comunitario e Interfaz Simplificada",
        "highlights": [
          "API ligera cero-configuración en PHP + SQLite automático (api/index.php) con privacidad escolar por diseño (hashes anónimos sin almacenar IPs reales) y respaldo JSON.",
          "Tablón público amigable para comentarios y reporte de problemas con contador discreto, votos de apoyo, respuestas oficiales y estados de resolución.",
          "Panel protegido con clave de administrador (HMAC-SHA256) para métricas detalladas de sesiones online, ejecuciones, desglose de descargas, exportación CSV y moderación del tablón.",
          "Interfaz simplificada para no abrumar al estudiante: barra principal minimalista, atajos plegables y menú Herramientas para funciones avanzadas."
        ]
      },
      {
        "version": "1.3.1",
        "buildNumber": 5,
        "date": "2026-12-31",
        "scope": "patch",
        "title": "Gobernanza Git, Hooks de Calidad y Pipelines CI/CD",
        "highlights": [
          "Flujo estructurado de ramas main/develop/feature/hotfix mediante scripts/git-workflow.js, .gitattributes (con driver diff semántico para .lili) y .editorconfig.",
          "Hooks automáticos sin dependencias en .githooks/ (pre-commit, commit-msg con Conventional Commits y pre-push multi-lenguaje) y pipelines CI/CD para GitHub Actions y GitLab CI."
        ]
      },
      {
        "version": "1.3.0",
        "buildNumber": 4,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Juegos Clásicos y Código Histórico Real (NASA y Computación Pionera)",
        "highlights": [
          "Incorporada la colección de transcripciones reales en el catálogo y en ejemplos-historicos/: Nimatron (1940), OXO/EDSAC (1952), Órbita NASA Mercury por Método de Euler (Katherine Johnson, 1962) y Computadora Apolo 11 AGC Luminary con Alarma 1202 (Margaret Hamilton, 1969)."
        ]
      },
      {
        "version": "1.2.0",
        "buildNumber": 3,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Control de Cambios y Versiones",
        "highlights": [
          "Control de versiones integrado en el editor para archivos .lili con guardado rápido (Ctrl+S), capturas automáticas al ejecutar sin errores y respaldos preventivos.",
          "Comparador visual de diferencias (diff línea por línea) para inspeccionar líneas agregadas (+) y eliminadas (-) entre versiones o frente al editor actual.",
          "Restauración segura en un clic y exportación/importación portable de historiales (.lili-historial.json) para seguimiento en el aula.",
          "Esquema formal de versionado SemVer del proyecto con CHANGELOG.md, visor de novedades en la interfaz y gestor automatizado de releases (scripts/version-manager.js)."
        ]
      },
      {
        "version": "1.1.0",
        "buildNumber": 2,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Librerías .lili e Intérprete Web Embebible (lili.js)",
        "highlights": [
          "Sistema de librerías modulares en español mediante la instrucción importar y catálogo estándar incluido (geometria, matematicas y juegos).",
          "Intérprete autónomo lili.js para ejecutar programas .lili directamente desde plantillas HTML mínimas de 3 líneas.",
          "Gestor visual de librerías adjuntas y exportador HTML para modo estudiante."
        ]
      },
      {
        "version": "1.0.0",
        "buildNumber": 1,
        "date": "2026-12-30",
        "scope": "major",
        "title": "Lanzamiento Inicial de Lili Code",
        "highlights": [
          "Compilador educativo en español con traducción en vivo y mapeo bidireccional línea a línea hacia JavaScript, Python, PHP y C.",
          "Lienzo gráfico interactivo con Lili, ejecución aislada en Web Worker, base de datos local LiliDB y mensajes de ayuda pedagógicos."
        ]
      }
    ]
  };
  /* @VERSION_META_END */

  const exported = {
    VERSION: VERSION_META.version,
    BUILD_NUMBER: VERSION_META.buildNumber,
    CHANNEL: VERSION_META.channel,
    RELEASE_DATE: VERSION_META.releaseDate,
    RELEASES: VERSION_META.releases,
    VERSION_META
  };

  LiliCode.Version = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
