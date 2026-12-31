/**
 * ============================================================================
 * LILI CODE — Registro Oficial de Versión y Notas de Lanzamiento (`version.js`)
 * ============================================================================
 * Mantiene sincronizada la versión SemVer del proyecto entre la interfaz web,
 * el intérprete embebible (`lili.js`), `package.json` y `CHANGELOG.md`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  /* @VERSION_META_START */
  const VERSION_META = {
    "version": "2.0.0",
    "buildNumber": 9,
    "channel": "stable",
    "releaseDate": "2026-12-31",
    "releases": [
      {
        "version": "2.0.0",
        "buildNumber": 9,
        "date": "2026-12-31",
        "scope": "major",
        "title": "Lili Code Simplificado: Entorno Seguro, Errores que Enseñan y Pantalla Limpia",
        "highlights": [
          "Entorno 100 % local y seguro para estudiantes: enlaces compartibles directos con #lili= sin servidor.",
          "Errores que enseñan en JavaScript, Python, PHP y C: división/módulo por cero, matemáticas con texto no numérico y a_numero() muestran un error amigable con el número de línea; unir texto numérico con número (como \"12\" + 1) muestra una pista educativa.",
          "Pantalla inicial limpia con Editor, Lienzo y Consola, barra simple (Ejecutar, Ejemplos, Abrir, Guardar y Más) y paneles de Traducciones y Base de Datos bajo demanda.",
          "Módulos 1 a 4 del curso más suaves y accesibles: un concepto, un ejemplo corto y un reto."
        ]
      },
      {
        "version": "1.6.0",
        "buildNumber": 8,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Academia Lili Code: Curso Completo de Programación en Lenguaje Lili (10 Módulos)",
        "highlights": [
          "Librería estándar academia.lili (libs/academia.lili) con visualizaciones didácticas en Lienzo, retos interactivos con pistas y persistencia de progreso en LiliDB.",
          "Curso completo 100 % en lenguaje Lili en curso/: aplicación tutora academia_lili.lili, 10 cuadernos prácticos editables (Módulos 1 al 10), Proyecto Final de Graduación, lanzador HTML autónomo y guía curricular."
        ]
      },
      {
        "version": "1.5.0",
        "buildNumber": 7,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "PWA Instalable, Enlaces Playground por URL y Editor Asistido",
        "highlights": [
          "PWA instalable offline-first con manifest.webmanifest, iconos SVG/PNG y Service Worker sw.js.",
          "Enlaces compartibles tipo Playground (#lili=z.<deflate-base64url> sin servidor) para el Editor y el Modo Juego en ejecutar.html.",
          "Asistente pedagógico en el editor: resaltado de sintaxis en vivo 1:1, coincidencia de paréntesis, sangría inteligente y autocompletado contextual en español."
        ]
      },
      {
        "version": "1.3.0",
        "buildNumber": 4,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Juegos Clásicos y Recreaciones Históricas (NASA y Computación Pionera)",
        "highlights": [
          "Colección de recreaciones didácticas en el catálogo y en ejemplos-historicos/: Nimatron (1940), OXO/EDSAC (1952), Órbita NASA Mercury por Método de Euler (Katherine Johnson, 1962) y Computadora Apolo 11 AGC Luminary con Alarma 1202 (Margaret Hamilton, 1969)."
        ]
      },
      {
        "version": "1.2.0",
        "buildNumber": 3,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Control de Cambios y Versiones en el Editor",
        "highlights": [
          "Control de versiones integrado en el editor para archivos .lili con guardado rápido (Ctrl+S), capturas automáticas al ejecutar sin errores y respaldos preventivos.",
          "Comparador visual de diferencias (diff línea por línea) y exportación/importación portable de historiales (.lili-historial.json)."
        ]
      },
      {
        "version": "1.1.0",
        "buildNumber": 2,
        "date": "2026-12-31",
        "scope": "minor",
        "title": "Librerías .lili e Intérprete Web Embebible (lili.js)",
        "highlights": [
          "Sistema de librerías modulares en español mediante importar y catálogo estándar incluido (geometria, matematicas y juegos).",
          "Intérprete autónomo lili.js para ejecutar programas .lili directamente desde plantillas HTML mínimas de 3 líneas."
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
