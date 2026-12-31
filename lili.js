/*!
 * Lili Code Runtime Web Embebible v2.0.0 (build +9)
 * Autor: Rodrigo Corvalán <rcorvalan@adecua.cl> | Licencia MIT
 * Intérprete autónomo en JavaScript para ejecutar archivos y etiquetas .lili directo desde HTML.
 *
 * Ejemplo mínimo (3 líneas):
 *   <!DOCTYPE html>
 *   <meta charset="UTF-8">
 *   <script src="https://rcorvalan.github.io/lili-code/lili.js" data-src="programa.lili"></script>
 */


/* --- [src/version.js] --- */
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


/* --- [src/compiler/errors.js] --- */
/**
 * ============================================================================
 * LILI CODE — Motor Pedagógico de Errores (errors.js)
 * ============================================================================
 * Propósito educativo:
 * Los compiladores profesionales suelen emitir mensajes crípticos en inglés
 * como "SyntaxError: Unexpected token EOF". Para estudiantes desde los 11 años,
 * un buen mensaje de error es una oportunidad de aprendizaje.
 *
 * Cada error en Lili Code incluye:
 *  1. Etapa amigable (Escritura, Estructura, Lógica/Significado, Tipos en C, Ejecución)
 *  2. Número de línea exacto y fragmento del código original
 *  3. Título y explicación en español cotidiano, sin jerga técnica
 *  4. Sugerencia concreta para corregirlo (incluyendo detección de errores de tipeo)
 *  5. Nota conceptual opcional para docentes y estudiantes curiosos
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const ETAPAS_AMIGABLES = {
    lexico: 'Escritura del código',
    sintaxis: 'Estructura de las instrucciones',
    semantica: 'Uso de instrucciones y funciones',
    tipos: 'Reglas de tipos (Lenguaje C)',
    ejecucion: 'Durante la ejecución'
  };

  /**
   * Clase estándar de error educativo de Lili Code.
   */
  class LiliError extends Error {
    /**
     * @param {Object} opts
     * @param {'lexico'|'sintaxis'|'semantica'|'tipos'|'ejecucion'} opts.stage
     * @param {number} opts.line - Número de línea (1-based)
     * @param {number} [opts.column] - Columna opcional (1-based)
     * @param {string} opts.title - Resumen breve del problema
     * @param {string} opts.message - Explicación clara sin tecnicismos
     * @param {string} opts.suggestion - Paso concreto para solucionarlo
     * @param {string} [opts.teacherTip] - Explicación conceptual breve para aprender más
     * @param {string} [opts.sourceLine] - Contenido de la línea donde ocurrió el error
     */
    constructor(opts) {
      const locInfo = opts.libraryName
        ? `Librería "${opts.libraryName}", línea ${opts.libraryLine || opts.line || 1}`
        : (opts.line ? `Línea ${opts.line}` : 'Programa');
      super(`[${locInfo}] ${opts.title}: ${opts.message}`);
      this.name = 'LiliError';
      this.isLiliError = true;
      this.stage = opts.stage || 'sintaxis';
      this.stageLabel = ETAPAS_AMIGABLES[this.stage] || 'Revisión del código';
      this.line = opts.line || 1;
      this.column = opts.column || null;
      this.libraryName = opts.libraryName || null;
      this.libraryLine = opts.libraryLine || null;
      this.title = opts.title || 'Revisa esta instrucción';
      this.detail = opts.message || '';
      this.suggestion = opts.suggestion || 'Revisa cómo está escrita esta línea.';
      this.teacherTip = opts.teacherTip || '';
      this.sourceLine = opts.sourceLine || '';
    }

    /**
     * Adjunta el texto original de la línea si aún no estaba disponible.
     * @param {string} fullSource
     */
    attachSource(fullSource) {
      if (!this.sourceLine && typeof fullSource === 'string' && this.line >= 1) {
        const lines = fullSource.split(/\r?\n/);
        if (this.line <= lines.length) {
          this.sourceLine = lines[this.line - 1];
        }
      }
      return this;
    }

    /**
     * Devuelve una representación en texto claro para consola o pruebas.
     */
    formatPlain() {
      const where = this.libraryName
        ? `Error en la librería "${this.libraryName}" (línea ${this.libraryLine || this.line}, ${this.stageLabel})`
        : `Error en la línea ${this.line} (${this.stageLabel})`;
      const parts = [
        `${where}: ${this.title}`,
        `Qué pasó: ${this.detail}`
      ];
      if (this.sourceLine && this.sourceLine.trim().length > 0) {
        parts.push(`Tu código: ${this.sourceLine.trim()}`);
      }
      if (this.suggestion) {
        parts.push(`Cómo corregirlo: ${this.suggestion}`);
      }
      if (this.teacherTip) {
        parts.push(`Para aprender: ${this.teacherTip}`);
      }
      return parts.join('\n');
    }
  }

  /**
   * Normaliza una cadena quitando tildes y pasándola a minúsculas
   * para comparaciones tolerantes ("función" -> "funcion").
   * Mantiene la letra ñ como caracter distintivo del español.
   * @param {string} str
   * @returns {string}
   */
  function normalizarClave(str) {
    if (typeof str !== 'string') return '';
    return str
      .toLowerCase()
      .replace(/[áàäâ]/g, 'a')
      .replace(/[éèëê]/g, 'e')
      .replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o')
      .replace(/[úùüû]/g, 'u');
  }

  /**
   * Calcula la distancia de edición (Levenshtein) entre dos palabras.
   * Se utiliza para detectar errores ortográficos comunes en el aula
   * (ej. "mostar" en vez de "mostrar", "avanar" en vez de "avanzar").
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  function distanciaEdicion(a, b) {
    const s = normalizarClave(a);
    const t = normalizarClave(b);
    const m = s.length;
    const n = t.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = s[i - 1] === t[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,      // eliminación
          dp[i][j - 1] + 1,      // inserción
          dp[i - 1][j - 1] + cost // sustitución
        );
      }
    }
    return dp[m][n];
  }

  /**
   * Busca la palabra conocida más parecida para sugerir una corrección amigable.
   * @param {string} palabra
   * @param {string[]} candidatos
   * @returns {string|null}
   */
  function sugerirPalabraSimilar(palabra, candidatos) {
    if (!palabra || palabra.length < 2 || !Array.isArray(candidatos)) return null;
    const maxDist = palabra.length <= 4 ? 1 : 2;
    let mejor = null;
    let mejorDist = Infinity;

    for (const cand of candidatos) {
      const dist = distanciaEdicion(palabra, cand);
      if (dist <= maxDist && dist < mejorDist) {
        mejorDist = dist;
        mejor = cand;
      }
    }
    return mejor;
  }

  const exported = {
    LiliError,
    ETAPAS_AMIGABLES,
    normalizarClave,
    distanciaEdicion,
    sugerirPalabraSimilar
  };

  LiliCode.Errors = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/tokens.js] --- */
/**
 * ============================================================================
 * LILI CODE — Definición de Tokens y Palabras Clave (tokens.js)
 * ============================================================================
 * Define todas las categorías de símbolos (tokens) que reconoce el analizador
 * léxico, así como las palabras reservadas del lenguaje en español.
 *
 * Nota pedagógica:
 * Lili Code acepta palabras clave con o sin tilde ("funcion" y "función" son
 * equivalentes) gracias a la función `normalizarClave`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('./errors.js');

  const TokenType = Object.freeze({
    NUMERO: 'NUMERO',
    TEXTO: 'TEXTO',
    IDENT: 'IDENT',
    KEYWORD: 'KEYWORD',

    // Operadores aritméticos
    MAS: 'MAS',               // +
    MENOS: 'MENOS',           // -
    POR: 'POR',               // *
    DIV: 'DIV',               // /
    MOD: 'MOD',               // %

    // Asignación y comparación
    ASIGNAR: 'ASIGNAR',       // =
    IGUAL: 'IGUAL',           // ==
    DISTINTO: 'DISTINTO',     // !=
    MENOR: 'MENOR',           // <
    MENOR_IGUAL: 'MENOR_IGUAL', // <=
    MAYOR: 'MAYOR',           // >
    MAYOR_IGUAL: 'MAYOR_IGUAL', // >=

    // Puntuación
    PAREN_IZQ: 'PAREN_IZQ',   // (
    PAREN_DER: 'PAREN_DER',   // )
    COMA: 'COMA',             // ,

    // Control de líneas y fin de archivo
    NUEVA_LINEA: 'NUEVA_LINEA',
    EOF: 'EOF'
  });

  /**
   * Palabras reservadas de la gramática base (normalizadas sin tilde).
   */
  const KEYWORDS = new Set([
    'importar',
    'mostrar',
    'preguntar',
    'si',
    'entonces',
    'sino',
    'sinosi',
    'fin',
    'repetir',
    'veces',
    'mientras',
    'hacer',
    'funcion',
    'procedimiento',
    'devolver',
    'y',
    'o',
    'no',
    'verdadero',
    'falso'
  ]);

  /**
   * Lista legible con tildes para sugerencias didácticas cuando hay errores de tipeo.
   */
  const KEYWORDS_LISTA = [
    'importar',
    'mostrar',
    'preguntar',
    'si',
    'entonces',
    'sino',
    'fin',
    'repetir',
    'veces',
    'mientras',
    'hacer',
    'función',
    'procedimiento',
    'devolver',
    'verdadero',
    'falso'
  ];

  /**
   * Verifica si un identificador corresponde a una palabra reservada.
   * @param {string} word
   * @returns {string|null} Clave normalizada si es palabra reservada, o null
   */
  function obtenerKeyword(word) {
    const norm = normalizarClave(word);
    return KEYWORDS.has(norm) ? norm : null;
  }

  const exported = {
    TokenType,
    KEYWORDS,
    KEYWORDS_LISTA,
    obtenerKeyword
  };

  LiliCode.Tokens = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/builtins.js] --- */
/**
 * ============================================================================
 * LILI CODE — Catálogo de Funciones y Procedimientos Preestablecidos (builtins.js)
 * ============================================================================
 * Centraliza toda la biblioteca estándar de Lili Code:
 *  - Dibujo tipo tortuga (avanzar, girar_derecha, color, ir_a, etc.)
 *  - Funciones matemáticas y de azar (azar, raiz, potencia, redondear, etc.)
 *  - Funciones de texto y conversión (a_numero, a_texto, longitud, mayusculas...)
 *  - Motor de Base de Datos LiliDB (db_guardar, db_obtener, db_mostrar, etc.)
 *  - Control del entorno (limpiar_consola, esperar)
 *
 * Cada entrada define sus tipos de argumentos y retorno para:
 *  1. Dar mensajes de error claros si faltan o sobran datos.
 *  2. Permitir la inferencia estricta de tipos para el generador en C.
 *  3. Servir como documentación viva en la interfaz educativa.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('./errors.js');

  /**
   * Tipos internos del sistema de tipos de Lili Code.
   */
  const LiliType = Object.freeze({
    NUMERO: 'numero',
    TEXTO: 'texto',
    LOGICO: 'logico',
    CUALQUIERA: 'cualquiera',
    VACIO: 'vacio'
  });

  /**
   * Mapa de colores en español hacia códigos hexadecimales estándar,
   * compartido por los 4 generadores (JS, Python, PHP y C) para que el
   * dibujo se vea consistente en cualquier plataforma.
   */
  const COLORES_ESPANOL = Object.freeze({
    rojo: '#e11d48',
    azul: '#2563eb',
    verde: '#16a34a',
    amarillo: '#eab308',
    naranja: '#ea580c',
    morado: '#9333ea',
    violeta: '#7c3aed',
    rosa: '#ec4899',
    negro: '#1e293b',
    blanco: '#ffffff',
    gris: '#64748b',
    celeste: '#06b6d4',
    turquesa: '#14b8a6',
    cafe: '#78350f',
    marron: '#78350f',
    dorado: '#ca8a04'
  });

  /**
   * Definición completa de procedimientos y funciones preestablecidos.
   * `kind`:
   *   - 'tortuga': procedimiento gráfico (acepta llamada con o sin paréntesis)
   *   - 'procedimiento': acción sin valor de retorno (en C es `void`)
   *   - 'funcion': calcula y devuelve un valor tipado
   */
  const BUILTINS_RAW = [
    // --- LIENZO INTERACTIVO DE LILI ( ESTILO TORTUGA ) ---
    {
      name: 'avanzar',
      displayName: 'avanzar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'avanzar 100',
      description: 'Mueve a Lili hacia adelante la cantidad de pasos indicada.'
    },
    {
      name: 'retroceder',
      displayName: 'retroceder',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'retroceder 50',
      description: 'Mueve a Lili hacia atrás la cantidad de pasos indicada.'
    },
    {
      name: 'girar_derecha',
      displayName: 'girar_derecha',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'girar_derecha 90',
      description: 'Gira a Lili hacia la derecha los grados indicados (90 es una esquina recta).'
    },
    {
      name: 'girar_izquierda',
      displayName: 'girar_izquierda',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'girar_izquierda 60',
      description: 'Gira a Lili hacia la izquierda los grados indicados.'
    },
    {
      name: 'saltar',
      displayName: 'saltar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'saltar 80',
      description: 'Lili da un salto hacia adelante sin dibujar línea y deja su huella al aterrizar.'
    },
    {
      name: 'ladrar',
      displayName: 'ladrar',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.VACIO,
      example: 'ladrar "¡Hola!"',
      description: 'Muestra un globo de diálogo sobre Lili en el lienzo con el mensaje indicado (o "¡Guau!").'
    },
    {
      name: 'color',
      displayName: 'color',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'color "rojo"',
      description: 'Cambia el color del trazo de Lili (ej. "rojo", "azul", "verde" o "#ff6600").'
    },
    {
      name: 'grosor_lapiz',
      displayName: 'grosor_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'grosor_lapiz 3',
      description: 'Cambia el grosor del trazo que dibuja Lili.'
    },
    {
      name: 'levantar_lapiz',
      displayName: 'levantar_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'levantar_lapiz',
      description: 'Levanta el lápiz para que Lili camine sin dejar línea.'
    },
    {
      name: 'bajar_lapiz',
      displayName: 'bajar_lápiz',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'bajar_lapiz',
      description: 'Baja el lápiz para que Lili vuelva a dibujar al caminar.'
    },
    {
      name: 'ir_a',
      displayName: 'ir_a',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'ir_a(0, 0)',
      description: 'Lleva a Lili a las coordenadas (x, y), donde (0, 0) es el centro del lienzo.'
    },
    {
      name: 'limpiar_lienzo',
      displayName: 'limpiar_lienzo',
      category: 'Lienzo de Lili',
      kind: 'tortuga',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'limpiar_lienzo',
      description: 'Borra el dibujo actual y devuelve a Lili al centro mirando a la derecha.'
    },

    // --- PROCEDIMIENTOS DE ENTORNO ---
    {
      name: 'limpiar_consola',
      displayName: 'limpiar_consola',
      category: 'Entorno',
      kind: 'procedimiento',
      allowBareArgs: true,
      minArgs: 0,
      maxArgs: 0,
      paramTypes: [],
      returnType: LiliType.VACIO,
      example: 'limpiar_consola()',
      description: 'Borra los mensajes anteriores de la consola.'
    },
    {
      name: 'esperar',
      displayName: 'esperar',
      category: 'Entorno',
      kind: 'procedimiento',
      allowBareArgs: true,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.VACIO,
      example: 'esperar(0.5)',
      description: 'Hace una pausa de la cantidad de segundos indicada.'
    },

    // --- FUNCIONES DE CONVERSIÓN ---
    {
      name: 'a_numero',
      displayName: 'a_numero',
      category: 'Conversión',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.NUMERO,
      example: 'edad = a_numero(preguntar "¿Tu edad?")',
      description: 'Convierte un texto en número para poder hacer cálculos matemáticos.'
    },
    {
      name: 'a_texto',
      displayName: 'a_texto',
      category: 'Conversión',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.CUALQUIERA],
      returnType: LiliType.TEXTO,
      example: 'mensaje = a_texto(120)',
      description: 'Convierte un número o valor lógico en texto.'
    },

    // --- FUNCIONES MATEMÁTICAS Y AZAR ---
    {
      name: 'azar',
      displayName: 'azar',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'dado = azar(1, 6)',
      description: 'Elige un número entero al azar entre el mínimo y el máximo (incluidos).'
    },
    {
      name: 'redondear',
      displayName: 'redondear',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'nota = redondear(6.7)',
      description: 'Redondea un número decimal al entero más cercano.'
    },
    {
      name: 'raiz',
      displayName: 'raíz',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'r = raiz(25)',
      description: 'Calcula la raíz cuadrada de un número.'
    },
    {
      name: 'potencia',
      displayName: 'potencia',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'area = potencia(lado, 2)',
      description: 'Eleva el primer número (base) al segundo número (exponente).'
    },
    {
      name: 'absoluto',
      displayName: 'absoluto',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'distancia = absoluto(-15)',
      description: 'Devuelve el valor positivo (sin signo menos) de un número.'
    },
    {
      name: 'minimo',
      displayName: 'mínimo',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'menor = minimo(10, 25)',
      description: 'Devuelve el menor entre dos números.'
    },
    {
      name: 'maximo',
      displayName: 'máximo',
      category: 'Matemáticas',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.NUMERO, LiliType.NUMERO],
      returnType: LiliType.NUMERO,
      example: 'mayor = maximo(10, 25)',
      description: 'Devuelve el mayor entre dos números.'
    },

    // --- FUNCIONES DE TEXTO ---
    {
      name: 'longitud',
      displayName: 'longitud',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.NUMERO,
      example: 'letras = longitud("Hola")',
      description: 'Cuenta cuántos caracteres (letras, espacios, símbolos) tiene un texto.'
    },
    {
      name: 'mayusculas',
      displayName: 'mayúsculas',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'grito = mayusculas("hola")',
      description: 'Convierte todas las letras de un texto a MAYÚSCULAS.'
    },
    {
      name: 'minusculas',
      displayName: 'minúsculas',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'respuesta = minusculas("SÍ")',
      description: 'Convierte todas las letras de un texto a minúsculas.'
    },
    {
      name: 'unir',
      displayName: 'unir',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.CUALQUIERA, LiliType.CUALQUIERA],
      returnType: LiliType.TEXTO,
      example: 'saludo = unir("Hola ", nombre)',
      description: 'Une dos textos o valores en una sola frase.'
    },
    {
      name: 'contiene',
      displayName: 'contiene',
      category: 'Texto',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.LOGICO,
      example: 'si contiene(correo, "@")',
      description: 'Devuelve verdadero si el segundo texto aparece dentro del primero.'
    },

    // --- MOTOR DE BASE DE DATOS (LiliDB) ---
    {
      name: 'db_guardar',
      displayName: 'db_guardar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 3,
      maxArgs: 3,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO, LiliType.CUALQUIERA],
      returnType: LiliType.VACIO,
      example: 'db_guardar("puntajes", "Ana", 150)',
      description: 'Guarda o actualiza un dato (clave y valor) dentro de una tabla de la base de datos.'
    },
    {
      name: 'db_obtener',
      displayName: 'db_obtener',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.TEXTO,
      example: 'puntos = db_obtener("puntajes", "Ana")',
      description: 'Recupera el valor guardado bajo una clave en la tabla (o "" si no existe).'
    },
    {
      name: 'db_existe',
      displayName: 'db_existe',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.LOGICO,
      example: 'si db_existe("puntajes", "Ana")',
      description: 'Devuelve verdadero si esa clave está registrada en la tabla.'
    },
    {
      name: 'db_contar',
      displayName: 'db_contar',
      category: 'Base de Datos',
      kind: 'funcion',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.NUMERO,
      example: 'total = db_contar("puntajes")',
      description: 'Devuelve cuántos registros tiene guardados la tabla.'
    },
    {
      name: 'db_borrar',
      displayName: 'db_borrar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 2,
      maxArgs: 2,
      paramTypes: [LiliType.TEXTO, LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_borrar("puntajes", "Ana")',
      description: 'Elimina un registro de la tabla según su clave.'
    },
    {
      name: 'db_limpiar',
      displayName: 'db_limpiar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_limpiar("puntajes")',
      description: 'Vacía todos los registros de una tabla.'
    },
    {
      name: 'db_mostrar',
      displayName: 'db_mostrar',
      category: 'Base de Datos',
      kind: 'procedimiento',
      allowBareArgs: false,
      minArgs: 1,
      maxArgs: 1,
      paramTypes: [LiliType.TEXTO],
      returnType: LiliType.VACIO,
      example: 'db_mostrar("puntajes")',
      description: 'Muestra en la consola todos los registros de la tabla ordenados.'
    }
  ];

  const BUILTINS_MAP = new Map();
  for (const item of BUILTINS_RAW) {
    BUILTINS_MAP.set(normalizarClave(item.name), item);
  }

  /**
   * Busca una función o procedimiento preestablecido (tolerante a tildes).
   * @param {string} name
   * @returns {Object|null}
   */
  function obtenerBuiltin(name) {
    return BUILTINS_MAP.get(normalizarClave(name)) || null;
  }

  /**
   * Resuelve un nombre de color en español o código hexadecimal a un color válido.
   * @param {string} raw
   * @returns {string}
   */
  function resolverColor(raw) {
    if (typeof raw !== 'string') return '#1e293b';
    const key = normalizarClave(raw.trim());
    return COLORES_ESPANOL[key] || raw.trim();
  }

  const exported = {
    LiliType,
    COLORES_ESPANOL,
    BUILTINS_RAW,
    BUILTINS_MAP,
    obtenerBuiltin,
    resolverColor
  };

  LiliCode.Builtins = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/lexer.js] --- */
/**
 * ============================================================================
 * LILI CODE — Analizador Léxico / Lexer (lexer.js)
 * ============================================================================
 * Primera fase real del compilador:
 * Recorre el código carácter por carácter y lo agrupa en "tokens" (piezas con
 * significado: números, textos entre comillas, identificadores con tildes y ñ,
 * palabras clave y operadores), registrando la línea y columna exactas.
 *
 * Cuidado pedagógico especial:
 *  - Detecta comillas sin cerrar e indica dónde empezaron.
 *  - Detecta números con coma decimal (ej. 3,14 fuera de argumentos) o puntos dobles.
 *  - Detecta símbolos desconocidos (ej. @, $, ;) y explica por qué no hacen falta.
 *  - Soporta comillas tipográficas (“ ” ‘ ’) que suelen pegarse desde Word/Docs,
 *    aceptándolas o avisando con claridad.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { LiliError } = LiliCode.Errors || require('./errors.js');
  const { TokenType, obtenerKeyword } = LiliCode.Tokens || require('./tokens.js');

  const REGEX_LETRA = /[\p{L}_]/u;
  const REGEX_ALFANUM = /[\p{L}\p{N}_]/u;
  const REGEX_DIGITO = /[0-9]/;

  /**
   * Convierte el texto fuente de Lili Code en un arreglo de tokens.
   * @param {string} source
   * @returns {Array<{type: string, value: any, raw?: string, line: number, column: number}>}
   */
  function tokenizar(source) {
    if (typeof source !== 'string') source = '';
    const tokens = [];
    const len = source.length;
    let pos = 0;
    let line = 1;
    let col = 1;

    function actual() {
      return pos < len ? source[pos] : '\0';
    }

    function siguiente(offset = 1) {
      return pos + offset < len ? source[pos + offset] : '\0';
    }

    function avanzar() {
      const ch = source[pos++];
      if (ch === '\n') {
        line++;
        col = 1;
      } else {
        col++;
      }
      return ch;
    }

    function agregar(type, value, startLine, startCol, raw) {
      tokens.push({
        type,
        value,
        raw: raw !== undefined ? raw : String(value),
        line: startLine,
        column: startCol
      });
    }

    while (pos < len) {
      const ch = actual();
      const startLine = line;
      const startCol = col;

      // Ignorar retorno de carro Windows (\r)
      if (ch === '\r') {
        avanzar();
        continue;
      }

      // Saltos de línea (delimitan instrucciones en Lili Code)
      if (ch === '\n') {
        avanzar();
        // Evitar acumular decenas de tokens NUEVA_LINEA consecutivos
        if (tokens.length > 0 && tokens[tokens.length - 1].type !== TokenType.NUEVA_LINEA) {
          agregar(TokenType.NUEVA_LINEA, '\n', startLine, startCol, '\n');
        }
        continue;
      }

      // Espacios y tabulaciones (la sangría es opcional)
      if (ch === ' ' || ch === '\t' || ch === '\u00A0') {
        avanzar();
        continue;
      }

      // Comentarios de una línea con //
      if (ch === '/' && siguiente() === '/') {
        while (pos < len && actual() !== '\n') {
          avanzar();
        }
        continue;
      }

      // Comentarios de bloque /* ... */ por si un estudiante los prueba
      if (ch === '/' && siguiente() === '*') {
        avanzar();
        avanzar();
        let cerrado = false;
        while (pos < len) {
          if (actual() === '*' && siguiente() === '/') {
            avanzar();
            avanzar();
            cerrado = true;
            break;
          }
          avanzar();
        }
        if (!cerrado) {
          throw new LiliError({
            stage: 'lexico',
            line: startLine,
            column: startCol,
            title: 'Comentario sin cerrar',
            message: `Abriste un comentario largo con "/*" en la línea ${startLine}, pero nunca lo cerraste con "*/".`,
            suggestion: 'Agrega "*/" al final de tu comentario, o usa "//" al principio de la línea para comentarios simples.',
            teacherTip: 'Los comentarios son notas para humanos que la computadora ignora al ejecutar el programa.'
          }).attachSource(source);
        }
        continue;
      }

      // Cadenas de texto ("..." o '...' o comillas tipográficas de documentos escolares “...”)
      if (ch === '"' || ch === "'" || ch === '“' || ch === '”') {
        const cierreEsperado = (ch === '“' || ch === '”') ? '”' : ch;
        const apertura = avanzar();
        let texto = '';
        let cerrado = false;

        while (pos < len) {
          const c = actual();
          if (c === '\n' || c === '\r') {
            break; // En Lili Code los textos de una línea deben cerrarse en la misma línea
          }
          if (c === '\\') {
            avanzar();
            const esc = avanzar();
            if (esc === 'n') texto += '\n';
            else if (esc === 't') texto += '\t';
            else if (esc === '"') texto += '"';
            else if (esc === "'") texto += "'";
            else if (esc === '\\') texto += '\\';
            else texto += esc;
            continue;
          }
          if (c === cierreEsperado || ((apertura === '“' || apertura === '”') && (c === '"' || c === '“' || c === '”'))) {
            avanzar();
            cerrado = true;
            break;
          }
          texto += avanzar();
        }

        if (!cerrado) {
          throw new LiliError({
            stage: 'lexico',
            line: startLine,
            column: startCol,
            title: 'Faltan las comillas de cierre en el texto',
            message: `Empezaste a escribir un texto con comillas (${apertura}) en la línea ${startLine}, pero la línea terminó sin cerrar las comillas.`,
            suggestion: `Agrega ${cierreEsperado} al final de tu texto, por ejemplo: mostrar "Hola mundo"`,
            teacherTip: 'Las comillas le indican a la computadora dónde empieza y dónde termina un texto literal para no confundirlo con nombres de variables.'
          }).attachSource(source);
        }

        agregar(TokenType.TEXTO, texto, startLine, startCol, `"${texto}"`);
        continue;
      }

      // Números (enteros o decimales con punto)
      if (REGEX_DIGITO.test(ch)) {
        let numStr = '';
        while (pos < len && REGEX_DIGITO.test(actual())) {
          numStr += avanzar();
        }
        if (actual() === '.' && REGEX_DIGITO.test(siguiente())) {
          numStr += avanzar(); // '.'
          while (pos < len && REGEX_DIGITO.test(actual())) {
            numStr += avanzar();
          }
        } else if (actual() === '.' && siguiente() === '.') {
          // Dejar para futuro u error claro
        } else if (actual() === '.') {
          throw new LiliError({
            stage: 'lexico',
            line: startLine,
            column: col,
            title: 'Número decimal incompleto',
            message: `Escribiste "${numStr}." con un punto al final, pero falta la parte decimal.`,
            suggestion: `Escribe un dígito después del punto (por ejemplo ${numStr}.5) o quita el punto si querías el número entero ${numStr}.`
          }).attachSource(source);
        }

        // Detectar segundo punto decimal accidental (ej. 3.14.5)
        if (actual() === '.') {
          throw new LiliError({
            stage: 'lexico',
            line: startLine,
            column: col,
            title: 'Número con más de un punto decimal',
            message: `El número "${numStr}." tiene dos puntos decimales y la computadora no sabe cómo leerlo.`,
            suggestion: 'Un número decimal solo puede tener un punto, por ejemplo: 3.14'
          }).attachSource(source);
        }

        // Detectar si pegaron una letra justo al número (ej. 100px o 2x)
        if (pos < len && REGEX_LETRA.test(actual())) {
          let pegado = numStr;
          while (pos < len && REGEX_ALFANUM.test(actual())) {
            pegado += avanzar();
          }
          throw new LiliError({
            stage: 'lexico',
            line: startLine,
            column: startCol,
            title: 'Número y letras pegados sin espacio',
            message: `Escribiste "${pegado}". En programación, los nombres de variables no pueden empezar con un número, y las unidades o multiplicaciones no se escriben pegadas.`,
            suggestion: `Si querías multiplicar, usa *: "${numStr} * ${pegado.slice(numStr.length)}". Si era un nombre de variable, empieza con una letra (ej. "${pegado.slice(numStr.length)}${numStr}").`
          }).attachSource(source);
        }

        agregar(TokenType.NUMERO, Number(numStr), startLine, startCol, numStr);
        continue;
      }

      // Identificadores y palabras clave (con soporte completo Unicode: á, é, í, ó, ú, ü, ñ)
      if (REGEX_LETRA.test(ch)) {
        let ident = '';
        while (pos < len && REGEX_ALFANUM.test(actual())) {
          ident += avanzar();
        }

        const kw = obtenerKeyword(ident);
        if (kw) {
          agregar(TokenType.KEYWORD, kw, startLine, startCol, ident);
        } else {
          agregar(TokenType.IDENT, ident, startLine, startCol, ident);
        }
        continue;
      }

      // Operadores de dos caracteres
      if (ch === '=' && siguiente() === '=') {
        avanzar(); avanzar();
        agregar(TokenType.IGUAL, '==', startLine, startCol);
        continue;
      }
      if (ch === '!' && siguiente() === '=') {
        avanzar(); avanzar();
        agregar(TokenType.DISTINTO, '!=', startLine, startCol);
        continue;
      }
      if (ch === '<' && siguiente() === '>') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'Símbolo de desigualdad diferente',
          message: 'Usaste "<>" para comparar si dos valores son distintos.',
          suggestion: 'En Lili Code (igual que en JavaScript, Python, PHP y C) se escribe "!=" para decir "distinto de".'
        }).attachSource(source);
      }
      if (ch === '<' && siguiente() === '=') {
        avanzar(); avanzar();
        agregar(TokenType.MENOR_IGUAL, '<=', startLine, startCol);
        continue;
      }
      if (ch === '>' && siguiente() === '=') {
        avanzar(); avanzar();
        agregar(TokenType.MAYOR_IGUAL, '>=', startLine, startCol);
        continue;
      }
      if (ch === '&' && siguiente() === '&') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'Usa la palabra "y" en lugar de "&&"',
          message: 'En algunos lenguajes se usa "&&", pero en Lili Code usamos palabras en español.',
          suggestion: 'Reemplaza "&&" por la palabra "y", por ejemplo: si edad >= 11 y puntos > 0'
        }).attachSource(source);
      }
      if (ch === '|' && siguiente() === '|') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'Usa la palabra "o" en lugar de "||"',
          message: 'En algunos lenguajes se usa "||", pero en Lili Code usamos palabras en español.',
          suggestion: 'Reemplaza "||" por la palabra "o", por ejemplo: si respuesta == "si" o respuesta == "sí"'
        }).attachSource(source);
      }

      // Operadores y puntuación de un carácter
      if (ch === '=') { avanzar(); agregar(TokenType.ASIGNAR, '=', startLine, startCol); continue; }
      if (ch === '+') { avanzar(); agregar(TokenType.MAS, '+', startLine, startCol); continue; }
      if (ch === '-') { avanzar(); agregar(TokenType.MENOS, '-', startLine, startCol); continue; }
      if (ch === '*') { avanzar(); agregar(TokenType.POR, '*', startLine, startCol); continue; }
      if (ch === '/') { avanzar(); agregar(TokenType.DIV, '/', startLine, startCol); continue; }
      if (ch === '%') { avanzar(); agregar(TokenType.MOD, '%', startLine, startCol); continue; }
      if (ch === '<') { avanzar(); agregar(TokenType.MENOR, '<', startLine, startCol); continue; }
      if (ch === '>') { avanzar(); agregar(TokenType.MAYOR, '>', startLine, startCol); continue; }
      if (ch === '(') { avanzar(); agregar(TokenType.PAREN_IZQ, '(', startLine, startCol); continue; }
      if (ch === ')') { avanzar(); agregar(TokenType.PAREN_DER, ')', startLine, startCol); continue; }
      if (ch === ',') { avanzar(); agregar(TokenType.COMA, ',', startLine, startCol); continue; }

      // Ayudas didácticas para símbolos frecuentes de otros lenguajes
      if (ch === ';') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'No necesitas punto y coma (;)',
          message: 'En Lili Code cada línea es una instrucción completa y no lleva ";" al final.',
          suggestion: 'Borra el punto y coma ";". Cuando Lili Code traduzca tu programa a JavaScript, PHP o C, agregará los ";" automáticamente por ti.',
          teacherTip: 'Así puedes concentrarte primero en la lógica, y observar en las pestañas de traducción dónde exigen punto y coma otros lenguajes.'
        }).attachSource(source);
      }

      if (ch === '{' || ch === '}') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'En Lili Code no se usan llaves { }',
          message: `Encontraste "${ch}" en la línea ${startLine}. Lili Code cierra sus bloques con la palabra "fin".`,
          suggestion: 'Quita las llaves "{" y "}" y asegúrate de cerrar tu bloque (si, repetir, mientras, funcion o procedimiento) con la palabra "fin".'
        }).attachSource(source);
      }

      if (ch === ':') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'No hacen falta los dos puntos (:)',
          message: 'En Python los bloques llevan ":" al final de la línea, pero en Lili Code no son necesarios.',
          suggestion: 'Borra los dos puntos ":" y recuerda cerrar el bloque al final con la palabra "fin".'
        }).attachSource(source);
      }

      if (ch === '!') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'Usa "no" para negar o "!=" para distinto',
          message: 'El signo "!" solo no es un operador válido en Lili Code.',
          suggestion: 'Si quieres invertir una condición escribe "no" (ej. si no terminado). Si quieres comparar desigualdad escribe "!=".'
        }).attachSource(source);
      }

      if (ch === '#') {
        throw new LiliError({
          stage: 'lexico',
          line: startLine,
          column: startCol,
          title: 'Símbolo "#" fuera de comillas',
          message: 'El símbolo "#" apareció suelto en el código.',
          suggestion: 'Si querías escribir un comentario, usa "//" al inicio. Si querías un color hexadecimal, ponlo entre comillas: color "#ff5500"'
        }).attachSource(source);
      }

      // Carácter desconocido genérico
      throw new LiliError({
        stage: 'lexico',
        line: startLine,
        column: startCol,
        title: `Símbolo no reconocido: "${ch}"`,
        message: `El carácter "${ch}" no forma parte de las instrucciones de Lili Code (a menos que esté dentro de un texto entre comillas).`,
        suggestion: `Borra el símbolo "${ch}" o, si forma parte de un mensaje, enciérralo entre comillas dobles.`
      }).attachSource(source);
    }

    agregar(TokenType.EOF, '', line, col, '');
    return tokens;
  }

  const exported = { tokenizar };
  LiliCode.Lexer = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/ast.js] --- */
/**
 * ============================================================================
 * LILI CODE — Constructores del Árbol Sintáctico Abstracto / AST (ast.js)
 * ============================================================================
 * El AST (Abstract Syntax Tree) representa la estructura lógica pura del
 * programa, independiente del lenguaje destino.
 *
 * A partir de ESTE MISMO ÁRBOL se generan JavaScript, Python, PHP y C,
 * garantizando que no exista ninguna traducción por "buscar y reemplazar".
 * Cada nodo conserva `line` (y `endLine` en bloques) para trazar errores y
 * para resaltar en vivo la correspondencia línea a línea en la interfaz.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const NodeType = Object.freeze({
    Program: 'Program',
    ImportStmt: 'ImportStmt',
    FunctionDecl: 'FunctionDecl',
    VarAssign: 'VarAssign',
    PrintStmt: 'PrintStmt',
    IfStmt: 'IfStmt',
    RepeatStmt: 'RepeatStmt',
    WhileStmt: 'WhileStmt',
    ReturnStmt: 'ReturnStmt',
    CallStmt: 'CallStmt',

    NumberLiteral: 'NumberLiteral',
    StringLiteral: 'StringLiteral',
    BooleanLiteral: 'BooleanLiteral',
    Identifier: 'Identifier',
    UnaryExpr: 'UnaryExpr',
    BinaryExpr: 'BinaryExpr',
    AskExpr: 'AskExpr',
    CallExpr: 'CallExpr'
  });

  const AST = {
    Program: (body, line = 1) => ({ type: NodeType.Program, body, line }),

    ImportStmt: (path, line) => ({
      type: NodeType.ImportStmt,
      path,
      line
    }),

    FunctionDecl: (kind, name, params, body, line, endLine) => ({
      type: NodeType.FunctionDecl,
      kind, // 'funcion' | 'procedimiento'
      name,
      params,
      body,
      line,
      endLine
    }),

    VarAssign: (name, value, line) => ({
      type: NodeType.VarAssign,
      name,
      value,
      line
    }),

    PrintStmt: (expression, line) => ({
      type: NodeType.PrintStmt,
      expression,
      line
    }),

    IfStmt: (branches, elseBody, line, endLine, elseLine = null) => ({
      type: NodeType.IfStmt,
      branches, // Array<{ condition, body, line }>
      elseBody, // Array<Stmt> | null
      elseLine,
      line,
      endLine
    }),

    RepeatStmt: (count, body, line, endLine) => ({
      type: NodeType.RepeatStmt,
      count,
      body,
      line,
      endLine
    }),

    WhileStmt: (condition, body, line, endLine) => ({
      type: NodeType.WhileStmt,
      condition,
      body,
      line,
      endLine
    }),

    ReturnStmt: (value, line) => ({
      type: NodeType.ReturnStmt,
      value, // Expr | null
      line
    }),

    CallStmt: (callee, args, isBuiltin, builtinName, line) => ({
      type: NodeType.CallStmt,
      callee,
      args,
      isBuiltin,
      builtinName,
      line
    }),

    NumberLiteral: (value, line) => ({
      type: NodeType.NumberLiteral,
      value,
      line
    }),

    StringLiteral: (value, line) => ({
      type: NodeType.StringLiteral,
      value,
      line
    }),

    BooleanLiteral: (value, line) => ({
      type: NodeType.BooleanLiteral,
      value,
      line
    }),

    Identifier: (name, line) => ({
      type: NodeType.Identifier,
      name,
      line
    }),

    UnaryExpr: (operator, argument, line) => ({
      type: NodeType.UnaryExpr,
      operator,
      argument,
      line
    }),

    BinaryExpr: (operator, left, right, line) => ({
      type: NodeType.BinaryExpr,
      operator,
      left,
      right,
      line
    }),

    AskExpr: (prompt, line) => ({
      type: NodeType.AskExpr,
      prompt,
      line
    }),

    CallExpr: (callee, args, isBuiltin, builtinName, line) => ({
      type: NodeType.CallExpr,
      callee,
      args,
      isBuiltin,
      builtinName,
      line
    })
  };

  const exported = { NodeType, AST };
  LiliCode.AST = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/parser.js] --- */
/**
 * ============================================================================
 * LILI CODE — Analizador Sintáctico y Validador Semántico (parser.js)
 * ============================================================================
 * Segunda y tercera fase del compilador:
 *  1. Parser de Descenso Recursivo: transforma la lista de tokens en un Árbol
 *     Sintáctico Abstracto (AST) respetando la precedencia matemática y lógica.
 *  2. Validador Semántico Educativo: verifica que las funciones, procedimientos,
 *     cantidades de argumentos y sentencias `devolver` se usen correctamente,
 *     emitiendo explicaciones pedagógicas y sugerencias ante errores de tipeo.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { LiliError, normalizarClave, sugerirPalabraSimilar } = LiliCode.Errors || require('./errors.js');
  const { TokenType, KEYWORDS_LISTA } = LiliCode.Tokens || require('./tokens.js');
  const { BUILTINS_RAW, obtenerBuiltin } = LiliCode.Builtins || require('./builtins.js');
  const { NodeType, AST } = LiliCode.AST || require('./ast.js');

  /**
   * Construye y valida el AST a partir de los tokens y el código fuente original.
   * @param {Array} tokens
   * @param {string} source
   * @param {Object} [options]
   * @param {boolean} [options.skipValidation=false]
   * @returns {Object} Nodo raíz `Program` del AST
   */
  function parsear(tokens, source = '', options = {}) {
    let current = 0;

    function actual() {
      return tokens[current] || tokens[tokens.length - 1];
    }

    function siguiente(offset = 1) {
      return tokens[current + offset] || tokens[tokens.length - 1];
    }

    function esFin() {
      return actual().type === TokenType.EOF;
    }

    function esKeyword(kw, tok = actual()) {
      return tok.type === TokenType.KEYWORD && tok.value === kw;
    }

    function avanzar() {
      if (!esFin()) current++;
      return tokens[current - 1];
    }

    function saltarLineasVacias() {
      while (!esFin() && actual().type === TokenType.NUEVA_LINEA) {
        avanzar();
      }
    }

    function errorSintaxis(tok, title, message, suggestion, teacherTip = '') {
      throw new LiliError({
        stage: 'sintaxis',
        line: tok ? tok.line : 1,
        column: tok ? tok.column : 1,
        title,
        message,
        suggestion,
        teacherTip
      }).attachSource(source);
    }

    /**
     * Exige que después de una instrucción venga un salto de línea o fin de archivo
     * (o palabra de cierre como `fin` / `sino` si aplica).
     */
    function exigirFinInstruccion(contexto) {
      if (esFin()) return;
      const tok = actual();
      if (tok.type === TokenType.NUEVA_LINEA) {
        avanzar();
        return;
      }
      if (tok.type === TokenType.ASIGNAR) {
        errorSintaxis(
          tok,
          '¿Querías comparar con "==" en lugar de "="?',
          'Apareció un signo "=" en medio de una instrucción o expresión.',
          'Usa "=" solo para guardar un valor en una variable (ej. puntos = 10) y "==" para comparar (ej. si puntos == 10).'
        );
      }
      errorSintaxis(
        tok,
        `Texto inesperado después de ${contexto}`,
        `En la línea ${tok.line} escribiste "${tok.raw || tok.value}" justo después de completar una instrucción, en la misma línea.`,
        'En Lili Code va una sola instrucción por línea. Pasa lo que sigue a una línea nueva o revisa si falta un operador (+, -, *, /, y, o).'
      );
    }

    /**
     * Verifica si el token actual cierra un bloque abierto (`fin`, `sino`, `sinosi`).
     */
    function esCierreDeBloque(permitirSino = false) {
      if (esFin()) return true;
      if (esKeyword('fin')) return true;
      if (permitirSino && (esKeyword('sino') || esKeyword('sinosi'))) return true;
      return false;
    }

    // ========================================================================
    // DECLARACIONES Y SENTENCIAS
    // ========================================================================

    function parsePrograma() {
      const body = [];
      saltarLineasVacias();

      while (!esFin()) {
        const tok = actual();

        if (esKeyword('fin')) {
          errorSintaxis(
            tok,
            'Hay un "fin" de más',
            'Escribiste "fin", pero en este punto no hay ningún bloque (si, repetir, mientras, funcion o procedimiento) abierto que cerrar.',
            'Borra este "fin" sobrante o revisa si olvidaste escribir el inicio del bloque más arriba.'
          );
        }
        if (esKeyword('sino') || esKeyword('sinosi')) {
          errorSintaxis(
            tok,
            `"${tok.raw}" fuera de un bloque "si"`,
            `"${tok.raw}" solo puede usarse dentro de una decisión que haya comenzado con "si".`,
            'Asegúrate de tener un bloque "si condición" antes, y de no haberlo cerrado con "fin" demasiado pronto.'
          );
        }

        if (esKeyword('importar')) {
          body.push(parseImportar());
        } else if (esKeyword('funcion') || esKeyword('procedimiento')) {
          body.push(parseDeclaracionSubrutina());
        } else {
          body.push(parseSentencia());
        }
        saltarLineasVacias();
      }

      const program = AST.Program(body, 1);
      if (!options.skipValidation) {
        validarSemantica(program, source);
      }
      return program;
    }

    function parseImportar() {
      const impTok = avanzar(); // 'importar'
      const pathTok = actual();

      if (pathTok.type === TokenType.IDENT) {
        errorSintaxis(
          pathTok,
          'Faltan las comillas en el nombre de la librería',
          `Después de "importar" escribiste ${pathTok.value} sin comillas.`,
          `Encierra el nombre de la librería entre comillas dobles, por ejemplo: importar "${pathTok.value}" o importar "${pathTok.value}.lili"`
        );
      }

      if (pathTok.type !== TokenType.TEXTO) {
        errorSintaxis(
          pathTok,
          'Falta el nombre de la librería a importar',
          'Después de "importar" debes indicar entre comillas qué librería deseas usar.',
          'Ejemplo: importar "geometria"  o  importar "mi_libreria.lili"'
        );
      }

      avanzar();
      const cleanPath = String(pathTok.value || '').trim();
      if (!cleanPath) {
        errorSintaxis(
          pathTok,
          'El nombre de la librería está vacío',
          'Escribiste comillas vacías después de "importar".',
          'Escribe el nombre de la librería dentro de las comillas, por ejemplo: importar "geometria"'
        );
      }

      exigirFinInstruccion('importar');
      return AST.ImportStmt(cleanPath, impTok.line);
    }

    function parseDeclaracionSubrutina() {
      const inicioTok = avanzar(); // 'funcion' o 'procedimiento'
      const kind = inicioTok.value; // 'funcion' | 'procedimiento'
      const etiqueta = kind === 'funcion' ? 'la función' : 'el procedimiento';

      const nombreTok = actual();
      if (nombreTok.type !== TokenType.IDENT) {
        if (nombreTok.type === TokenType.KEYWORD) {
          errorSintaxis(
            nombreTok,
            `No puedes llamar "${nombreTok.raw}" a ${etiqueta}`,
            `"${nombreTok.raw}" es una palabra reservada propia de Lili Code.`,
            `Elige otro nombre descriptivo, por ejemplo: ${kind} mi_${normalizarClave(nombreTok.raw)}()`
          );
        }
        errorSintaxis(
          nombreTok,
          `Falta el nombre de ${etiqueta}`,
          `Después de escribir "${inicioTok.raw}" debes darle un nombre.`,
          `Ejemplo: ${inicioTok.raw} calcular_doble(numero)`
        );
      }
      avanzar();

      if (actual().type !== TokenType.PAREN_IZQ) {
        errorSintaxis(
          actual(),
          `Faltan los paréntesis en ${etiqueta} "${nombreTok.value}"`,
          `Al crear ${etiqueta} debes poner paréntesis "(" y ")" después del nombre, aunque no reciba parámetros.`,
          `Escribe: ${inicioTok.raw} ${nombreTok.value}() o con parámetros: ${inicioTok.raw} ${nombreTok.value}(a, b)`
        );
      }
      avanzar(); // '('

      const params = [];
      const vistos = new Set();
      if (actual().type !== TokenType.PAREN_DER) {
        while (true) {
          const pTok = actual();
          if (pTok.type !== TokenType.IDENT) {
            errorSintaxis(
              pTok,
              'Nombre de parámetro no válido',
              `Dentro de los paréntesis de "${nombreTok.value}" se esperaba el nombre de un parámetro, pero apareció "${pTok.raw || pTok.value}".`,
              `Separa los nombres de parámetros con comas, por ejemplo: ${inicioTok.raw} ${nombreTok.value}(base, altura)`
            );
          }
          if (vistos.has(pTok.value)) {
            errorSintaxis(
              pTok,
              `Parámetro repetido: "${pTok.value}"`,
              `En "${nombreTok.value}" usaste dos veces el mismo nombre de parámetro "${pTok.value}".`,
              'Dale un nombre distinto a cada parámetro para poder diferenciarlos.'
            );
          }
          vistos.add(pTok.value);
          params.push(pTok.value);
          avanzar();

          if (actual().type === TokenType.COMA) {
            avanzar();
            continue;
          }
          break;
        }
      }

      if (actual().type !== TokenType.PAREN_DER) {
        errorSintaxis(
          actual(),
          `Falta cerrar el paréntesis ")" en "${nombreTok.value}"`,
          `Abriste los parámetros de "${nombreTok.value}", pero falta el paréntesis de cierre ")".`,
          `Agrega ")" después de los parámetros: ${inicioTok.raw} ${nombreTok.value}(${params.join(', ')})`
        );
      }
      avanzar(); // ')'
      exigirFinInstruccion(`la cabecera de "${nombreTok.value}"`);

      const body = parseBloque({
        allowSino: false,
        insideSubroutine: true,
        blockName: `${inicioTok.raw} ${nombreTok.value}`,
        openLine: inicioTok.line
      });

      if (!esKeyword('fin')) {
        errorBloqueSinCerrar(inicioTok.raw, inicioTok.line, nombreTok.value);
      }
      const finTok = avanzar(); // 'fin'
      exigirFinInstruccion('fin');

      return AST.FunctionDecl(kind, nombreTok.value, params, body, inicioTok.line, finTok.line);
    }

    function parseBloque(opts) {
      const stmts = [];
      saltarLineasVacias();

      while (!esCierreDeBloque(opts.allowSino)) {
        if (esKeyword('importar')) {
          errorSintaxis(
            actual(),
            'Escribe "importar" al principio del programa',
            `Intentaste usar "importar" dentro del bloque "${opts.blockName}" (abierto en la línea ${opts.openLine}).`,
            'Coloca todas las líneas "importar ..." arriba del todo en tu archivo, fuera de bloques si, repetir, mientras o funciones.'
          );
        }
        if (esKeyword('funcion') || esKeyword('procedimiento')) {
          errorSintaxis(
            actual(),
            `No declares "${actual().raw}" dentro de otro bloque`,
            `Intentaste crear "${actual().raw}" dentro de "${opts.blockName}" (abierto en la línea ${opts.openLine}).`,
            'En Lili Code (igual que en C), todas las funciones y procedimientos se declaran en el nivel principal, fuera de si, repetir, mientras u otras funciones.'
          );
        }
        stmts.push(parseSentencia());
        saltarLineasVacias();
      }
      return stmts;
    }

    function errorBloqueSinCerrar(tipoBloque, lineaApertura, detalle = '') {
      const nombre = detalle ? `${tipoBloque} "${detalle}"` : tipoBloque;
      throw new LiliError({
        stage: 'sintaxis',
        line: lineaApertura,
        title: `Falta cerrar el bloque ${nombre} con "fin"`,
        message: `Abriste un bloque ${nombre} en la línea ${lineaApertura}, pero el programa llegó al final sin encontrar su palabra "fin".`,
        suggestion: `Agrega una línea con la palabra "fin" donde terminen las instrucciones de ese ${tipoBloque}.`,
        teacherTip: 'Piensa en cada bloque (si, repetir, mientras, funcion, procedimiento) como un paréntesis o una caja: todo lo que se abre debe cerrarse con "fin".'
      }).attachSource(source);
    }

    function parseSentencia() {
      const tok = actual();

      if (esKeyword('mostrar')) return parseMostrar();
      if (esKeyword('si')) return parseSi();
      if (esKeyword('repetir')) return parseRepetir();
      if (esKeyword('mientras')) return parseMientras();
      if (esKeyword('devolver')) return parseDevolver();

      if (esKeyword('preguntar')) {
        // Permitir `preguntar "Presiona Enter para continuar"` como sentencia suelta
        const expr = parseAskExpr();
        exigirFinInstruccion('preguntar');
        // Lo representamos como CallStmt especial o Ask suelto? Mejor: en CallStmt interno `__ignorar_pregunta` o permitir ExprStmt.
        // Podemos envolverlo en VarAssign temporal o CallStmt '__ask_discard'. Mejor aún: CallStmt con builtinName '__preguntar_suelto'
        return AST.CallStmt('preguntar', [expr.prompt], true, '__preguntar_suelto', tok.line);
      }

      if (esKeyword('entonces') || esKeyword('veces') || esKeyword('hacer')) {
        errorSintaxis(
          tok,
          `La palabra "${tok.raw}" está suelta`,
          `"${tok.raw}" no es una instrucción por sí sola: acompaña a otra instrucción en la misma línea.`,
          tok.value === 'veces'
            ? 'Escríbela en la misma línea que "repetir", por ejemplo: repetir 4 veces'
            : tok.value === 'entonces'
            ? 'Escríbela en la misma línea que "si", por ejemplo: si puntos > 10 entonces'
            : 'Escríbela en la misma línea que "mientras", por ejemplo: mientras vidas > 0 hacer'
        );
      }

      // Ayuda para quienes vienen de JavaScript / PSeInt / Python
      if (tok.type === TokenType.IDENT) {
        const norm = normalizarClave(tok.value);
        if ((norm === 'var' || norm === 'let' || norm === 'const' || norm === 'variable' || norm === 'definir') &&
            siguiente().type === TokenType.IDENT) {
          errorSintaxis(
            tok,
            `No necesitas escribir "${tok.value}" para crear una variable`,
            `En Lili Code las variables se crean directamente asignándoles un valor.`,
            `Borra "${tok.value}" y escribe directamente: ${siguiente().value} = ...`
          );
        }

        // 1. Asignación de variable: nombre = expresion
        if (siguiente().type === TokenType.ASIGNAR) {
          return parseAsignacion();
        }

        // 2. Detectar si intentó escribir `x == 5` como sentencia suelta sin `si`
        if (siguiente().type === TokenType.IGUAL) {
          errorSintaxis(
            siguiente(),
            'Usaste "==" en lugar de "=" para guardar en una variable',
            `En la línea ${tok.line} escribiste "${tok.value} == ...", que compara pero no guarda nada.`,
            `Si querías guardar un valor en "${tok.value}", usa un solo signo igual: ${tok.value} = ... Si querías tomar una decisión, pon "si" al principio: si ${tok.value} == ...`
          );
        }

        // 3. Llamada con paréntesis: nombre(arg1, arg2)
        if (siguiente().type === TokenType.PAREN_IZQ) {
          const callTok = avanzar();
          const args = parseListaArgumentosParentesis(callTok.value);
          exigirFinInstruccion(`la llamada a "${callTok.value}"`);
          const builtin = obtenerBuiltin(callTok.value);
          return AST.CallStmt(
            callTok.value,
            args,
            Boolean(builtin),
            builtin ? builtin.name : null,
            callTok.line
          );
        }

        // 4. Llamada sin paréntesis para procedimientos/tortuga que lo permiten (ej. `avanzar 100`, `levantar_lapiz`)
        const builtin = obtenerBuiltin(tok.value);
        if (builtin && builtin.allowBareArgs) {
          avanzar();
          const args = [];
          if (builtin.maxArgs === 0) {
            if (!esFin() && actual().type !== TokenType.NUEVA_LINEA) {
              errorSintaxis(
                actual(),
                `"${builtin.displayName}" no lleva valores adicionales`,
                `La instrucción "${builtin.displayName}" funciona sola y no recibe números ni textos.`,
                `Escribe simplemente: ${builtin.example}`
              );
            }
          } else {
            if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
              if (builtin.minArgs > 0) {
                errorSintaxis(
                  tok,
                  `Falta el valor para "${builtin.displayName}"`,
                  `La instrucción "${builtin.displayName}" necesita saber cuánto o qué aplicar.`,
                  `Ejemplo: ${builtin.example}`
                );
              }
            } else {
              args.push(parseExpresion());
            }
          }
          exigirFinInstruccion(`"${builtin.displayName}"`);
          return AST.CallStmt(tok.value, args, true, builtin.name, tok.line);
        }

        // 5. Si es un builtin que requiere paréntesis (ej. `ir_a 10, 20` o `db_guardar "t", "k", "v"`)
        if (builtin && !builtin.allowBareArgs) {
          errorSintaxis(
            tok,
            `Faltan los paréntesis en "${builtin.displayName}"`,
            `La instrucción "${builtin.displayName}" requiere encerrar sus datos entre paréntesis.`,
            `Escríbela así: ${builtin.example}`
          );
        }

        // 6. Posible error de tipeo en palabra clave o comando (ej. `mostar "Hola"`, `avanar 50`, `funsion f()`)
        const candidatos = [
          ...KEYWORDS_LISTA,
          ...BUILTINS_RAW.map(b => b.displayName)
        ];
        const sugerida = sugerirPalabraSimilar(tok.value, candidatos);
        if (sugerida) {
          errorSintaxis(
            tok,
            `Instrucción desconocida: "${tok.value}"`,
            `Lili Code no reconoce "${tok.value}" como instrucción.`,
            `¿Quisiste escribir "${sugerida}"? Revisa las letras de esa palabra.`
          );
        }

        // 7. Identificador suelto en una línea (variable sin `=` o procedimiento propio sin `()`)
        errorSintaxis(
          tok,
          `Instrucción incompleta en "${tok.value}"`,
          `Escribiste "${tok.value}", pero Lili Code no sabe si quieres guardar un valor en una variable o llamar a un procedimiento.`,
          `• Para guardar en una variable: ${tok.value} = 10\n• Para llamar a un procedimiento propio: ${tok.value}()\n• Para mostrar su valor: mostrar ${tok.value}`
        );
      }

      errorSintaxis(
        tok,
        `No se puede empezar una línea con "${tok.raw || tok.value}"`,
        `Una línea de código debe comenzar con una instrucción (como mostrar, si, repetir, avanzar) o con el nombre de una variable.`,
        `Si querías mostrar ese valor en pantalla, escribe adelante "mostrar", por ejemplo: mostrar ${tok.raw || tok.value}`
      );
    }

    function parseAsignacion() {
      const identTok = avanzar(); // IDENT
      const builtin = obtenerBuiltin(identTok.value);
      if (builtin) {
        errorSintaxis(
          identTok,
          `"${identTok.value}" ya es una instrucción de Lili Code`,
          `Intentaste usar "${identTok.value}" como nombre de variable, pero ya existe una instrucción preestablecida con ese nombre (${builtin.description.toLowerCase()}).`,
          `Elige un nombre más específico para tu variable, por ejemplo: mi_${normalizarClave(identTok.value)}`
        );
      }
      avanzar(); // '='
      if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
        errorSintaxis(
          identTok,
          `Falta el valor para guardar en "${identTok.value}"`,
          `Escribiste "${identTok.value} =", pero dejaste vacío lo que va a la derecha del signo igual.`,
          `Escribe un número, un texto o un cálculo a la derecha, por ejemplo: ${identTok.value} = 0`
        );
      }
      const expr = parseExpresion();
      exigirFinInstruccion(`la asignación a "${identTok.value}"`);
      return AST.VarAssign(identTok.value, expr, identTok.line);
    }

    function parseMostrar() {
      const kwTok = avanzar(); // 'mostrar'
      if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
        errorSintaxis(
          kwTok,
          'Falta indicar qué quieres mostrar',
          'Escribiste "mostrar" solo, sin ningún mensaje, número ni variable al lado.',
          'Escribe lo que quieres ver en la consola, por ejemplo: mostrar "¡Hola!"'
        );
      }
      if (actual().type === TokenType.PAREN_IZQ && siguiente().type === TokenType.PAREN_DER) {
        errorSintaxis(
          actual(),
          'Escribiste "mostrar()" vacío',
          'Dentro de los paréntesis de mostrar debe ir el mensaje o valor que quieres ver. Si quieres mostrar una línea en blanco, usa comillas vacías.',
          'Escribe: mostrar "" o mostrar "Hola"'
        );
      }
      const expr = parseExpresion();
      exigirFinInstruccion('mostrar');
      return AST.PrintStmt(expr, kwTok.line);
    }

    function parseCondicion(bloqueTipo, linea) {
      if (esFin() || actual().type === TokenType.NUEVA_LINEA || esKeyword('entonces') || esKeyword('hacer')) {
        errorSintaxis(
          actual(),
          `Falta la condición en "${bloqueTipo}"`,
          `Después de "${bloqueTipo}" en la línea ${linea} debes escribir una pregunta o comparación que sea verdadera o falsa.`,
          `Ejemplo: ${bloqueTipo} puntos >= 10`
        );
      }
      const cond = parseExpresion();
      if (actual().type === TokenType.ASIGNAR) {
        errorSintaxis(
          actual(),
          'Usaste "=" en lugar de "==" dentro de una condición',
          'En una condición de "si" o "mientras", un solo "=" intenta asignar en vez de comparar.',
          'Usa doble signo igual "==" para preguntar si dos cosas son iguales, por ejemplo: si edad == 12',
          'Esta distinción (= para guardar, == para comparar) es igual en JavaScript, Python, PHP y C.'
        );
      }
      return cond;
    }

    function parseSi() {
      const siTok = avanzar(); // 'si'
      const branches = [];

      const firstCond = parseCondicion('si', siTok.line);
      if (esKeyword('entonces')) avanzar(); // 'entonces' es opcional
      exigirFinInstruccion('la condición del "si"');

      const firstBody = parseBloque({
        allowSino: true,
        insideSubroutine: false,
        blockName: 'si',
        openLine: siTok.line
      });
      branches.push({ condition: firstCond, body: firstBody, line: siTok.line });

      let elseBody = null;
      let elseLine = null;

      while (esKeyword('sinosi') || (esKeyword('sino') && esKeyword('si', siguiente()))) {
        const sinoTok = avanzar(); // 'sinosi' o 'sino'
        if (sinoTok.value === 'sino') avanzar(); // consumir 'si'
        const cond = parseCondicion('sino si', sinoTok.line);
        if (esKeyword('entonces')) avanzar();
        exigirFinInstruccion('la condición del "sino si"');

        const bBody = parseBloque({
          allowSino: true,
          insideSubroutine: false,
          blockName: 'sino si',
          openLine: sinoTok.line
        });
        branches.push({ condition: cond, body: bBody, line: sinoTok.line });
      }

      if (esKeyword('sino')) {
        const sinoTok = avanzar();
        elseLine = sinoTok.line;
        if (!esFin() && actual().type !== TokenType.NUEVA_LINEA) {
          errorSintaxis(
            actual(),
            '"sino" no lleva condición',
            `Después de "sino" en la línea ${sinoTok.line} escribiste "${actual().raw || actual().value}". "sino" se ejecuta automáticamente cuando ninguna condición anterior se cumplió.`,
            'Si querías comprobar otra condición, escribe "sino si ...". Si es el caso final por defecto, deja "sino" solo en su línea.'
          );
        }
        exigirFinInstruccion('sino');
        elseBody = parseBloque({
          allowSino: false,
          insideSubroutine: false,
          blockName: 'sino',
          openLine: sinoTok.line
        });

        if (esKeyword('sino') || esKeyword('sinosi')) {
          errorSintaxis(
            actual(),
            'No puede haber otro "sino" después de "sino"',
            'Un bloque "si" solo puede tener un único bloque "sino" al final de todas las opciones.',
            'Coloca todos los "sino si" antes del último "sino", y cierra al final con "fin".'
          );
        }
      }

      if (!esKeyword('fin')) {
        errorBloqueSinCerrar('si', siTok.line);
      }
      const finTok = avanzar();
      exigirFinInstruccion('fin');

      return AST.IfStmt(branches, elseBody, siTok.line, finTok.line, elseLine);
    }

    function parseRepetir() {
      const repTok = avanzar(); // 'repetir'
      if (esFin() || actual().type === TokenType.NUEVA_LINEA || esKeyword('veces')) {
        errorSintaxis(
          repTok,
          'Falta indicar cuántas veces repetir',
          'Después de "repetir" debes escribir un número o expresión antes de la palabra "veces".',
          'Ejemplo: repetir 4 veces'
        );
      }
      const countExpr = parseExpresion();
      if (!esKeyword('veces')) {
        errorSintaxis(
          actual(),
          'Falta la palabra "veces" en "repetir"',
          `En la línea ${repTok.line} escribiste "repetir ...", pero falta la palabra "veces" al final de esa línea.`,
          'Completa la línea así: repetir 5 veces'
        );
      }
      avanzar(); // 'veces'
      exigirFinInstruccion('repetir ... veces');

      const body = parseBloque({
        allowSino: false,
        insideSubroutine: false,
        blockName: 'repetir',
        openLine: repTok.line
      });

      if (!esKeyword('fin')) {
        errorBloqueSinCerrar('repetir', repTok.line);
      }
      const finTok = avanzar();
      exigirFinInstruccion('fin');

      return AST.RepeatStmt(countExpr, body, repTok.line, finTok.line);
    }

    function parseMientras() {
      const mTok = avanzar(); // 'mientras'
      const cond = parseCondicion('mientras', mTok.line);
      if (esKeyword('hacer')) avanzar(); // 'hacer' opcional
      exigirFinInstruccion('la condición del "mientras"');

      const body = parseBloque({
        allowSino: false,
        insideSubroutine: false,
        blockName: 'mientras',
        openLine: mTok.line
      });

      if (!esKeyword('fin')) {
        errorBloqueSinCerrar('mientras', mTok.line);
      }
      const finTok = avanzar();
      exigirFinInstruccion('fin');

      return AST.Mientras ? AST.Mientras(cond, body, mTok.line, finTok.line) : AST.WhileStmt(cond, body, mTok.line, finTok.line);
    }

    function parseDevolver() {
      const devTok = avanzar(); // 'devolver'
      if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
        exigirFinInstruccion('devolver');
        return AST.ReturnStmt(null, devTok.line);
      }
      const val = parseExpresion();
      exigirFinInstruccion('devolver');
      return AST.ReturnStmt(val, devTok.line);
    }

    // ========================================================================
    // EXPRESIONES (Precedencia de operadores de menor a mayor)
    // ========================================================================

    function parseExpresion() {
      return parseO();
    }

    function parseO() {
      let expr = parseY();
      while (esKeyword('o')) {
        const opTok = avanzar();
        const right = parseY();
        expr = AST.BinaryExpr('o', expr, right, opTok.line);
      }
      return expr;
    }

    function parseY() {
      let expr = parseIgualdad();
      while (esKeyword('y')) {
        const opTok = avanzar();
        const right = parseIgualdad();
        expr = AST.BinaryExpr('y', expr, right, opTok.line);
      }
      return expr;
    }

    function parseIgualdad() {
      let expr = parseComparacion();
      while (actual().type === TokenType.IGUAL || actual().type === TokenType.DISTINTO) {
        const opTok = avanzar();
        const right = parseComparacion();
        expr = AST.BinaryExpr(opTok.value, expr, right, opTok.line);
      }
      return expr;
    }

    function parseComparacion() {
      let expr = parseSuma();
      while (
        actual().type === TokenType.MENOR ||
        actual().type === TokenType.MENOR_IGUAL ||
        actual().type === TokenType.MAYOR ||
        actual().type === TokenType.MAYOR_IGUAL
      ) {
        const opTok = avanzar();
        const right = parseSuma();
        expr = AST.BinaryExpr(opTok.value, expr, right, opTok.line);
      }
      return expr;
    }

    function parseSuma() {
      let expr = parseProducto();
      while (actual().type === TokenType.MAS || actual().type === TokenType.MENOS) {
        const opTok = avanzar();
        const right = parseProducto();
        expr = AST.BinaryExpr(opTok.value, expr, right, opTok.line);
      }
      return expr;
    }

    function parseProducto() {
      let expr = parseUnaria();
      while (
        actual().type === TokenType.POR ||
        actual().type === TokenType.DIV ||
        actual().type === TokenType.MOD
      ) {
        const opTok = avanzar();
        const right = parseUnaria();
        expr = AST.BinaryExpr(opTok.value, expr, right, opTok.line);
      }
      return expr;
    }

    function parseUnaria() {
      if (esKeyword('no')) {
        const opTok = avanzar();
        const arg = parseUnaria();
        return AST.UnaryExpr('no', arg, opTok.line);
      }
      if (actual().type === TokenType.MENOS) {
        const opTok = avanzar();
        const arg = parseUnaria();
        return AST.UnaryExpr('-', arg, opTok.line);
      }
      if (actual().type === TokenType.MAS) {
        avanzar(); // + unario opcional
        return parseUnaria();
      }
      return parsePrimario();
    }

    function parseAskExpr() {
      const pTok = avanzar(); // 'preguntar'
      if (actual().type === TokenType.PAREN_IZQ) {
        avanzar(); // '('
        if (actual().type === TokenType.PAREN_DER) {
          errorSintaxis(
            actual(),
            'Escribiste "preguntar()" sin mensaje',
            'Debes indicar qué pregunta verá la persona en pantalla.',
            'Ejemplo: nombre = preguntar("¿Cómo te llamas?")'
          );
        }
        const promptExpr = parseExpresion();
        if (actual().type !== TokenType.PAREN_DER) {
          errorSintaxis(
            actual(),
            'Falta cerrar el paréntesis ")" en "preguntar"',
            'Abriste "(" después de "preguntar", pero falta el ")" de cierre.',
            'Ejemplo: nombre = preguntar("¿Cómo te llamas?")'
          );
        }
        avanzar(); // ')'
        return AST.AskExpr(promptExpr, pTok.line);
      }

      if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
        errorSintaxis(
          pTok,
          'Falta el texto de la pregunta',
          'Después de "preguntar" debes escribir entre comillas la pregunta para el usuario.',
          'Ejemplo: nombre = preguntar "¿Cómo te llamas?"'
        );
      }
      // Sin paréntesis permite concatenar ("¿Jugador " + n + "?") pero se detiene antes de ==, !=, y, o
      const promptExpr = parseSuma();
      return AST.AskExpr(promptExpr, pTok.line);
    }

    function parseListaArgumentosParentesis(calleeName) {
      const openTok = avanzar(); // '('
      const args = [];
      if (actual().type !== TokenType.PAREN_DER) {
        while (true) {
          if (esFin() || actual().type === TokenType.NUEVA_LINEA) {
            errorSintaxis(
              openTok,
              `Falta cerrar el paréntesis ")" al llamar a "${calleeName}"`,
              `Abriste "(" en la línea ${openTok.line} para llamar a "${calleeName}", pero la línea terminó sin ")".`,
              `Cierra los paréntesis al final de los datos, por ejemplo: ${calleeName}(...)`
            );
          }
          args.push(parseExpresion());
          if (actual().type === TokenType.COMA) {
            avanzar();
            continue;
          }
          break;
        }
      }
      if (actual().type !== TokenType.PAREN_DER) {
        errorSintaxis(
          actual(),
          `Falta una coma "," o cerrar paréntesis ")" en "${calleeName}"`,
          `Revisando los datos enviados a "${calleeName}", apareció "${actual().raw || actual().value}" donde se esperaba "," o ")".`,
          `Separa cada dato con una coma y cierra con ")", por ejemplo: ${calleeName}(dato1, dato2)`
        );
      }
      avanzar(); // ')'
      return args;
    }

    function parsePrimario() {
      const tok = actual();

      if (tok.type === TokenType.NUMERO) {
        avanzar();
        return AST.NumberLiteral(tok.value, tok.line);
      }

      if (tok.type === TokenType.TEXTO) {
        avanzar();
        return AST.StringLiteral(tok.value, tok.line);
      }

      if (esKeyword('verdadero')) {
        avanzar();
        return AST.BooleanLiteral(true, tok.line);
      }

      if (esKeyword('falso')) {
        avanzar();
        return AST.BooleanLiteral(false, tok.line);
      }

      if (esKeyword('preguntar')) {
        return parseAskExpr();
      }

      if (tok.type === TokenType.IDENT) {
        avanzar();
        if (actual().type === TokenType.PAREN_IZQ) {
          const args = parseListaArgumentosParentesis(tok.value);
          const builtin = obtenerBuiltin(tok.value);
          return AST.CallExpr(
            tok.value,
            args,
            Boolean(builtin),
            builtin ? builtin.name : null,
            tok.line
          );
        }
        return AST.Identifier(tok.value, tok.line);
      }

      if (tok.type === TokenType.PAREN_IZQ) {
        const openTok = avanzar();
        if (actual().type === TokenType.PAREN_DER) {
          errorSintaxis(
            openTok,
            'Paréntesis vacíos "()" en una expresión',
            'Escribiste "()" sin ningún cálculo ni valor adentro.',
            'Escribe una expresión dentro de los paréntesis, por ejemplo: (2 + 3) * 4'
          );
        }
        const expr = parseExpresion();
        if (actual().type !== TokenType.PAREN_DER) {
          errorSintaxis(
            openTok,
            'Falta cerrar un paréntesis ")"',
            `Abriste un paréntesis "(" en la línea ${openTok.line}, pero falta su cierre ")".`,
            'Revisa que cada "(" tenga su correspondiente ")".'
          );
        }
        avanzar(); // ')'
        return expr;
      }

      if (tok.type === TokenType.NUEVA_LINEA || tok.type === TokenType.EOF) {
        errorSintaxis(
          tok,
          'Expresión o cálculo incompleto',
          `La línea terminó de golpe cuando todavía faltaba un valor (por ejemplo, después de un signo +, -, *, /, == o paréntesis).`,
          'Completa el valor que falta al final de la línea.'
        );
      }

      if (tok.type === TokenType.COMA) {
        errorSintaxis(
          tok,
          'Coma "," inesperada',
          'Apareció una coma fuera de una llamada a función. ¿Quizás escribiste un número decimal con coma en vez de punto?',
          'Para números decimales usa el punto "." (por ejemplo: 3.5). Usa comas "," solo para separar parámetros entre paréntesis: azar(1, 10).'
        );
      }

      errorSintaxis(
        tok,
        `Valor no esperado: "${tok.raw || tok.value}"`,
        `En este lugar se esperaba un número, un texto entre comillas, una variable o una función, pero apareció "${tok.raw || tok.value}".`,
        'Revisa si sobra algún símbolo o si falta poner comillas alrededor de un texto.'
      );
    }

    return parsePrograma();
  }

  // ==========================================================================
  // VALIDACIÓN SEMÁNTICA PEDAGÓGICA (Común a los 4 lenguajes)
  // ==========================================================================

  /**
   * Verifica coherencia de funciones, procedimientos, argumentos y `devolver`.
   * @param {Object} programAST
   * @param {string} source
   */
  function validarSemantica(programAST, source = '') {
    // 1. Registrar funciones y procedimientos creados por el estudiante
    const userSubs = new Map(); // normName -> FunctionDecl

    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        const norm = normalizarClave(node.name);
        const builtin = obtenerBuiltin(node.name);
        if (builtin) {
          throw new LiliError({
            stage: 'semantica',
            line: node.line,
            title: `"${node.name}" ya existe en Lili Code`,
            message: `Intentaste crear ${node.kind === 'funcion' ? 'una función' : 'un procedimiento'} con el nombre "${node.name}", pero ese nombre ya pertenece a una instrucción preestablecida de Lili Code.`,
            suggestion: `Cambia el nombre por uno propio, por ejemplo: mi_${norm}(${node.params.join(', ')})`
          }).attachSource(source);
        }
        if (userSubs.has(norm)) {
          const prev = userSubs.get(norm);
          const origenPrev = prev.libraryName
            ? `en la librería "${prev.libraryName}" (línea ${prev.libraryLine || 1})`
            : `en la línea ${prev.line}`;
          throw new LiliError({
            stage: 'semantica',
            line: node.libraryName ? (node.importedAtLine || 1) : node.line,
            libraryName: node.libraryName || null,
            libraryLine: node.libraryLine || null,
            sourceLine: node.librarySourceLine || '',
            title: `Nombre duplicado: "${node.name}"`,
            message: `Ya existe "${prev.name}" definida ${origenPrev}. No puede haber dos funciones o procedimientos con el mismo nombre.`,
            suggestion: prev.libraryName && !node.libraryName
              ? `Cambia el nombre de tu ${node.kind === 'funcion' ? 'función' : 'procedimiento'} (por ejemplo: mi_${norm}) para no chocar con la librería "${prev.libraryName}".`
              : 'Cambia el nombre de una de las dos para distinguirlas.'
          }).attachSource(source);
        }
        userSubs.set(norm, node);
      }
    }

    const todosLosNombresConocidos = [
      ...KEYWORDS_LISTA,
      ...BUILTINS_RAW.map(b => b.displayName),
      ...Array.from(userSubs.values()).map(u => u.name)
    ];

    function verificarCantidadArgumentos(nombreMostrar, minArgs, maxArgs, dados, ejemplo, line) {
      if (dados < minArgs || dados > maxArgs) {
        let esperadoTxt;
        if (minArgs === maxArgs) {
          esperadoTxt = minArgs === 0
            ? 'ningún dato entre paréntesis'
            : minArgs === 1
            ? 'exactamente 1 dato'
            : `exactamente ${minArgs} datos`;
        } else {
          esperadoTxt = `entre ${minArgs} y ${maxArgs} datos`;
        }
        throw new LiliError({
          stage: 'semantica',
          line,
          title: `Cantidad de datos incorrecta en "${nombreMostrar}"`,
          message: `"${nombreMostrar}" necesita ${esperadoTxt}, pero le pasaste ${dados}.`,
          suggestion: ejemplo
            ? `Revisa los datos enviados. Ejemplo correcto: ${ejemplo}`
            : `Ajusta los datos separados por comas dentro de los paréntesis de "${nombreMostrar}".`
        }).attachSource(source);
      }
    }

    function revisarExpresion(expr, contextoSub) {
      if (!expr) return;
      switch (expr.type) {
        case NodeType.NumberLiteral:
        case NodeType.StringLiteral:
        case NodeType.BooleanLiteral:
          return;

        case NodeType.Identifier: {
          // Si el estudiante usó el nombre de una función o procedimiento sin paréntesis en una expresión
          const sub = userSubs.get(normalizarClave(expr.name));
          if (sub) {
            throw new LiliError({
              stage: 'semantica',
              line: expr.line,
              title: `Faltan los paréntesis al llamar a "${sub.name}"`,
              message: `"${sub.name}" es ${sub.kind === 'funcion' ? 'una función' : 'un procedimiento'}, no una variable.`,
              suggestion: sub.kind === 'funcion'
                ? `Para ejecutar la función y obtener su resultado agrega paréntesis: ${sub.name}(${sub.params.join(', ')})`
                : `"${sub.name}" es un procedimiento (no devuelve resultado); llámalo en su propia línea: ${sub.name}(${sub.params.join(', ')})`
            }).attachSource(source);
          }
          const b = obtenerBuiltin(expr.name);
          if (b && b.kind === 'funcion') {
            throw new LiliError({
              stage: 'semantica',
              line: expr.line,
              title: `Faltan los paréntesis en la función "${b.displayName}"`,
              message: `Para usar la función "${b.displayName}" debes pasarle sus datos entre paréntesis.`,
              suggestion: `Ejemplo: ${b.example}`
            }).attachSource(source);
          }
          return;
        }

        case NodeType.UnaryExpr:
          revisarExpresion(expr.argument, contextoSub);
          return;

        case NodeType.BinaryExpr:
          revisarExpresion(expr.left, contextoSub);
          revisarExpresion(expr.right, contextoSub);
          return;

        case NodeType.AskExpr:
          revisarExpresion(expr.prompt, contextoSub);
          return;

        case NodeType.CallExpr: {
          for (const arg of expr.args) revisarExpresion(arg, contextoSub);

          const builtin = obtenerBuiltin(expr.callee);
          if (builtin) {
            if (builtin.kind !== 'funcion') {
              throw new LiliError({
                stage: 'semantica',
                line: expr.line,
                title: `"${builtin.displayName}" es un procedimiento y no devuelve un valor`,
                message: `Intentaste usar "${builtin.displayName}" dentro de un cálculo, condición o asignación, pero "${builtin.displayName}" solo ejecuta una acción y no entrega ningún resultado.`,
                suggestion: `Escribe "${builtin.example}" en su propia línea sola.`,
                teacherTip: 'Diferencia clave: una FUNCIÓN calcula y devuelve un dato (como raiz(9) -> 3); un PROCEDIMIENTO realiza una acción (como avanzar 100 o db_guardar).'
              }).attachSource(source);
            }
            verificarCantidadArgumentos(
              builtin.displayName,
              builtin.minArgs,
              builtin.maxArgs,
              expr.args.length,
              builtin.example,
              expr.line
            );
            // Normalizar nombre canónico en el nodo
            expr.isBuiltin = true;
            expr.builtinName = builtin.name;
            return;
          }

          const sub = userSubs.get(normalizarClave(expr.callee));
          if (sub) {
            if (sub.kind === 'procedimiento') {
              throw new LiliError({
                stage: 'semantica',
                line: expr.line,
                title: `El procedimiento "${sub.name}" no devuelve un valor`,
                message: `Declaraste "${sub.name}" como "procedimiento" en la línea ${sub.line}, por lo que no se puede guardar en una variable ni usar dentro de otra instrucción.`,
                suggestion: `• Si solo quieres que ejecute sus pasos, llámalo solo en su línea: ${sub.name}(...)\n• Si quieres que calcule y entregue un resultado, cámbialo en la línea ${sub.line} a "funcion ${sub.name}(...)" y usa "devolver".`,
                teacherTip: 'En lenguajes como C, un procedimiento equivale a una función de tipo "void" (vacío).'
              }).attachSource(source);
            }
            verificarCantidadArgumentos(
              sub.name,
              sub.params.length,
              sub.params.length,
              expr.args.length,
              `${sub.name}(${sub.params.join(', ')})`,
              expr.line
            );
            expr.callee = sub.name; // unificar capitalización/tildes con su declaración
            return;
          }

          const sugerida = sugerirPalabraSimilar(expr.callee, todosLosNombresConocidos);
          throw new LiliError({
            stage: 'semantica',
            line: expr.line,
            title: `La función "${expr.callee}" no existe`,
            message: `Intentaste llamar a "${expr.callee}(...)", pero no es una función preestablecida ni la has creado en tu programa.`,
            suggestion: sugerida
              ? `¿Quisiste escribir "${sugerida}"? Si es una función nueva, créala con: funcion ${expr.callee}(...) ... fin`
              : `Revisa cómo está escrito el nombre o declara tu propia función con: funcion ${expr.callee}(...) ... fin`
          }).attachSource(source);
        }
      }
    }

    function revisarSentencia(stmt, contextoSub) {
      switch (stmt.type) {
        case NodeType.FunctionDecl: {
          let tieneDevolverValor = false;
          for (const s of stmt.body) {
            revisarSentencia(s, stmt);
          }
          // Verificar si una `funcion` nunca usa `devolver` con valor
          if (stmt.kind === 'funcion') {
            tieneDevolverValor = contieneReturnConValor(stmt.body);
            if (!tieneDevolverValor) {
              throw new LiliError({
                stage: 'semantica',
                line: stmt.line,
                title: `A la función "${stmt.name}" le falta "devolver" un resultado`,
                message: `Declaraste "${stmt.name}" como "funcion", pero en su interior no hay ninguna instrucción "devolver" con un resultado.`,
                suggestion: `• Si debe entregar un resultado, agrega por ejemplo: devolver resultado\n• Si solo realiza acciones (como dibujar o mostrar en pantalla) sin devolver datos, declárala como: procedimiento ${stmt.name}(${stmt.params.join(', ')})`
              }).attachSource(source);
            }
          }
          return;
        }

        case NodeType.VarAssign:
          revisarExpresion(stmt.value, contextoSub);
          return;

        case NodeType.PrintStmt:
          revisarExpresion(stmt.expression, contextoSub);
          return;

        case NodeType.IfStmt:
          for (const b of stmt.branches) {
            revisarExpresion(b.condition, contextoSub);
            for (const s of b.body) revisarSentencia(s, contextoSub);
          }
          if (stmt.elseBody) {
            for (const s of stmt.elseBody) revisarSentencia(s, contextoSub);
          }
          return;

        case NodeType.RepeatStmt:
          revisarExpresion(stmt.count, contextoSub);
          for (const s of stmt.body) revisarSentencia(s, contextoSub);
          return;

        case NodeType.WhileStmt:
          revisarExpresion(stmt.condition, contextoSub);
          for (const s of stmt.body) revisarSentencia(s, contextoSub);
          return;

        case NodeType.ReturnStmt:
          if (!contextoSub) {
            throw new LiliError({
              stage: 'semantica',
              line: stmt.line,
              title: '"devolver" solo puede usarse dentro de una función o procedimiento',
              message: 'Escribiste "devolver" en el programa principal, fuera de cualquier bloque "funcion" o "procedimiento".',
              suggestion: 'Si querías mostrar un dato en la pantalla usa "mostrar". Usa "devolver" únicamente dentro de una "funcion ... fin".'
            }).attachSource(source);
          }
          if (contextoSub.kind === 'procedimiento' && stmt.value !== null) {
            throw new LiliError({
              stage: 'semantica',
              line: stmt.line,
              title: `Un procedimiento no puede devolver un valor`,
              message: `Dentro del procedimiento "${contextoSub.name}" (declarado en la línea ${contextoSub.line}) escribiste "devolver" seguido de un valor.`,
              suggestion: `• Si necesitas devolver ese valor, cambia la línea ${contextoSub.line} a: funcion ${contextoSub.name}(${contextoSub.params.join(', ')})\n• Si solo querías salir antes del procedimiento sin devolver nada, escribe "devolver" solo.`
            }).attachSource(source);
          }
          if (contextoSub.kind === 'funcion' && stmt.value === null) {
            throw new LiliError({
              stage: 'semantica',
              line: stmt.line,
              title: `Falta el valor después de "devolver" en la función "${contextoSub.name}"`,
              message: `Toda función debe entregar un resultado cuando ejecuta "devolver".`,
              suggestion: 'Indica qué valor o variable quieres devolver, por ejemplo: devolver total'
            }).attachSource(source);
          }
          if (stmt.value) revisarExpresion(stmt.value, contextoSub);
          return;

        case NodeType.CallStmt: {
          if (stmt.builtinName === '__preguntar_suelto') {
            for (const arg of stmt.args) revisarExpresion(arg, contextoSub);
            return;
          }
          for (const arg of stmt.args) revisarExpresion(arg, contextoSub);

          const builtin = obtenerBuiltin(stmt.callee);
          if (builtin) {
            verificarCantidadArgumentos(
              builtin.displayName,
              builtin.minArgs,
              builtin.maxArgs,
              stmt.args.length,
              builtin.example,
              stmt.line
            );
            stmt.isBuiltin = true;
            stmt.builtinName = builtin.name;
            return;
          }

          const sub = userSubs.get(normalizarClave(stmt.callee));
          if (sub) {
            verificarCantidadArgumentos(
              sub.name,
              sub.params.length,
              sub.params.length,
              stmt.args.length,
              `${sub.name}(${sub.params.join(', ')})`,
              stmt.line
            );
            stmt.callee = sub.name;
            return;
          }

          const sugerida = sugerirPalabraSimilar(stmt.callee, todosLosNombresConocidos);
          throw new LiliError({
            stage: 'semantica',
            line: stmt.line,
            title: `Procedimiento o función desconocido: "${stmt.callee}"`,
            message: `Intentaste ejecutar "${stmt.callee}", pero no existe en Lili Code ni fue creado en tu programa.`,
            suggestion: sugerida
              ? `¿Quisiste escribir "${sugerida}"?`
              : `Revisa la ortografía o crea primero el procedimiento: procedimiento ${stmt.callee}(...) ... fin`
          }).attachSource(source);
        }
      }
    }

    function contieneReturnConValor(stmts) {
      for (const s of stmts) {
        if (s.type === NodeType.ReturnStmt && s.value !== null) return true;
        if (s.type === NodeType.IfStmt) {
          for (const b of s.branches) {
            if (contieneReturnConValor(b.body)) return true;
          }
          if (s.elseBody && contieneReturnConValor(s.elseBody)) return true;
        }
        if ((s.type === NodeType.RepeatStmt || s.type === NodeType.WhileStmt) && contieneReturnConValor(s.body)) {
          return true;
        }
      }
      return false;
    }

    for (const stmt of programAST.body) {
      revisarSentencia(stmt, null);
    }
  }

  const exported = { parsear, validarSemantica };
  LiliCode.Parser = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/emitter.js] --- */
/**
 * ============================================================================
 * LILI CODE — Emisor de Código y Mapa de Correspondencia de Líneas (emitter.js)
 * ============================================================================
 * Utilidad compartida por TODOS los generadores (JavaScript, Python, PHP y C).
 *
 * Funciones principales:
 *  1. Gestionar sangría limpia y consistente en el lenguaje destino.
 *  2. Construir un `lineMap` bidireccional exacto entre cada línea del código
 *     en español (Lili Code) y las líneas generadas en el lenguaje real, para
 *     que la interfaz resalte interactivamente qué hace cada línea traducida.
 *  3. Adaptar identificadores con tildes y `ñ` (ej. `año`, `tamaño`) a
 *     identificadores ASCII legibles y seguros (`anio`, `tamano`) sin colisiones
 *     con palabras reservadas de JS, Python, PHP o C.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('./errors.js');

  /**
   * Palabras reservadas de los lenguajes destino que debemos evitar pisar
   * cuando un estudiante nombra una variable (ej. `double`, `class`, `echo`, `def`).
   */
  const RESERVED_TARGETS = new Set([
    // JS
    'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'default',
    'delete', 'do', 'else', 'export', 'extends', 'false', 'finally', 'for',
    'function', 'if', 'import', 'in', 'instanceof', 'let', 'new', 'null', 'return',
    'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var', 'void',
    'while', 'with', 'yield', 'async', 'await',
    // Python
    'and', 'as', 'assert', 'def', 'del', 'elif', 'except', 'from', 'global', 'is',
    'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'None', 'True', 'False',
    'print', 'input', 'str', 'int', 'float', 'list', 'dict', 'len', 'min', 'max', 'turtle',
    // PHP
    'echo', 'array', 'callable', 'clone', 'declare', 'die', 'empty', 'enddeclare',
    'endfor', 'endforeach', 'endif', 'endswitch', 'endwhile', 'eval', 'exit',
    'final', 'fn', 'foreach', 'goto', 'implements', 'include', 'isset', 'match',
    'namespace', 'parent', 'private', 'protected', 'public', 'readonly', 'require',
    'static', 'trait', 'unset', 'use',
    // C
    'auto', 'char', 'double', 'enum', 'extern', 'float', 'goto', 'inline', 'int',
    'long', 'register', 'restrict', 'short', 'signed', 'sizeof', 'struct',
    'typedef', 'union', 'unsigned', 'volatile', 'bool', 'main', 'printf', 'scanf',
    'malloc', 'free', 'strlen', 'strcmp', 'strcpy', 'strcat', 'sqrt', 'pow', 'fabs', 'round'
  ]);

  /**
   * Tabla determinista para convertir nombres de variables/funciones de Lili Code
   * (con tildes y ñ) a identificadores ASCII limpios y sin colisiones.
   */
  class IdentifierMapper {
    constructor(prefix = '') {
      this.prefix = prefix; // En PHP las variables usan '$', pero las funciones no
      this.origToSafe = new Map(); // normKey o exactKey -> safeName
      this.usedSafe = new Set();
    }

    /**
     * Convierte un identificador de Lili Code en uno seguro en el lenguaje destino.
     * Nota: en Lili Code `tamaño` y `tamaño` son la misma variable, mientras que
     * si alguien escribiera `ano` y `año` en el mismo programa evita que choquen.
     * @param {string} rawName
     * @returns {string}
     */
    map(rawName) {
      if (this.origToSafe.has(rawName)) {
        return this.origToSafe.get(rawName);
      }

      let base = rawName
        .replace(/ñ/g, 'ni')
        .replace(/Ñ/g, 'Ni')
        .replace(/[áàäâ]/g, 'a')
        .replace(/[ÁÀÄÂ]/g, 'A')
        .replace(/[éèëê]/g, 'e')
        .replace(/[ÉÈËÊ]/g, 'E')
        .replace(/[íìïî]/g, 'i')
        .replace(/[ÍÌÏÎ]/g, 'I')
        .replace(/[óòöô]/g, 'o')
        .replace(/[ÓÒÖÔ]/g, 'O')
        .replace(/[úùüû]/g, 'u')
        .replace(/[ÚÙÜÛ]/g, 'U')
        .replace(/[^a-zA-Z0-9_]/g, '_');

      if (!base || /^[0-9]/.test(base)) {
        base = 'v_' + base;
      }

      if (RESERVED_TARGETS.has(base) || RESERVED_TARGETS.has(normalizarClave(base)) || base.startsWith('__lili') || base.startsWith('lili_')) {
        base = 'u_' + base;
      }

      let candidate = base;
      let counter = 2;
      while (this.usedSafe.has(candidate)) {
        candidate = `${base}_${counter++}`;
      }

      this.usedSafe.add(candidate);
      this.origToSafe.set(rawName, candidate);
      return candidate;
    }
  }

  /**
   * Constructor de líneas de código con sangría y rastreo de correspondencia.
   */
  class CodeEmitter {
    constructor(indentUnit = '  ') {
      this.indentUnit = indentUnit;
      this.indentLevel = 0;
      this.lines = [];
      /** @type {Object<number, number[]>} línea Lili (1-based) -> líneas destino (1-based) */
      this.liliToTarget = {};
      /** @type {Object<number, number>} línea destino (1-based) -> línea Lili (1-based) */
      this.targetToLili = {};
      /** Línea destino donde comienza el código traducido del estudiante (tras helpers) */
      this.userCodeStartLine = 1;
    }

    indent() {
      this.indentLevel++;
    }

    dedent() {
      if (this.indentLevel > 0) this.indentLevel--;
    }

    /**
     * Agrega una línea al código generado y registra opcionalmente su línea origen.
     * @param {string} text
     * @param {number|null} [liliLine=null]
     * @returns {number} Número de línea destino (1-based)
     */
    emit(text = '', liliLine = null) {
      const prefix = text.length > 0 ? this.indentUnit.repeat(this.indentLevel) : '';
      this.lines.push(prefix + text);
      const targetLine = this.lines.length;

      if (typeof liliLine === 'number' && liliLine >= 1) {
        if (!this.liliToTarget[liliLine]) {
          this.liliToTarget[liliLine] = [];
        }
        this.liliToTarget[liliLine].push(targetLine);
        this.targetToLili[targetLine] = liliLine;
      }
      return targetLine;
    }

    /**
     * Marca el inicio del código propio del estudiante (para auto-scroll didáctico en la UI).
     */
    markUserCodeStart() {
      this.userCodeStartLine = this.lines.length + 1;
    }

    getResult(extra = {}) {
      return {
        code: this.lines.join('\n'),
        lineMap: {
          liliToTarget: this.liliToTarget,
          targetToLili: this.targetToLili,
          userCodeStartLine: this.userCodeStartLine
        },
        ...extra
      };
    }
  }

  /**
   * Escapa una cadena para literales entre comillas dobles estilo C / JS / Python.
   * @param {string} str
   * @returns {string}
   */
  function escaparTextoDoble(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t');
  }

  const exported = {
    IdentifierMapper,
    CodeEmitter,
    escaparTextoDoble
  };

  LiliCode.Emitter = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/generators/js.js] --- */
/**
 * ============================================================================
 * LILI CODE — Generador de Código JavaScript (generators/js.js)
 * ============================================================================
 * Genera código JavaScript moderno a partir del AST de Lili Code en dos modos:
 *
 *  1. Modo `display` / `standalone` (pestaña "JavaScript" y exportación `.js`):
 *     Código limpio, legible y autocontenido que un estudiante o docente puede
 *     leer, entender línea por línea y ejecutar también en Node.js.
 *
 *  2. Modo `worker` (ejecución aislada dentro del navegador):
 *     Versión instrumentada con `async/await` y `__rt.step(linea)` para:
 *       - Detener bucles infinitos con un mensaje educativo indicando la línea.
 *       - Pausar sin bloquear la pantalla en `preguntar` y `esperar`.
 *       - Animar la tortuga en el `<canvas>` y sincronizar `LiliDB` en vivo.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { NodeType } = LiliCode.AST || require('../ast.js');
  const { CodeEmitter, IdentifierMapper, escaparTextoDoble } = LiliCode.Emitter || require('../emitter.js');

  /**
   * Analiza qué características usa el AST para incluir en el código mostrado
   * únicamente las funciones de ayuda necesarias (manteniendo el código limpio
   * y didáctico para los estudiantes).
   */
  function analizarUsoAST(program) {
    const uso = {
      tortuga: false,
      db: false,
      preguntar: false,
      azar: false,
      esperar: false,
      builtinsUsados: new Set()
    };

    const TORTUGA_SET = new Set([
      'avanzar', 'retroceder', 'girar_derecha', 'girar_izquierda',
      'saltar', 'ladrar',
      'color', 'grosor_lapiz', 'levantar_lapiz', 'bajar_lapiz',
      'ir_a', 'limpiar_lienzo'
    ]);
    const DB_SET = new Set([
      'db_guardar', 'db_obtener', 'db_existe', 'db_contar',
      'db_borrar', 'db_limpiar', 'db_mostrar'
    ]);

    function visitarExpr(e) {
      if (!e) return;
      if (e.type === NodeType.AskExpr) {
        uso.preguntar = true;
        visitarExpr(e.prompt);
      } else if (e.type === NodeType.UnaryExpr) {
        visitarExpr(e.argument);
      } else if (e.type === NodeType.BinaryExpr) {
        visitarExpr(e.left);
        visitarExpr(e.right);
      } else if (e.type === NodeType.CallExpr) {
        if (e.isBuiltin && e.builtinName) {
          uso.builtinsUsados.add(e.builtinName);
          if (e.builtinName === 'azar') uso.azar = true;
          if (DB_SET.has(e.builtinName)) uso.db = true;
        }
        e.args.forEach(visitarExpr);
      }
    }

    function visitarStmt(s) {
      if (!s) return;
      switch (s.type) {
        case NodeType.FunctionDecl:
          s.body.forEach(visitarStmt);
          break;
        case NodeType.VarAssign:
          visitarExpr(s.value);
          break;
        case NodeType.PrintStmt:
          visitarExpr(s.expression);
          break;
        case NodeType.IfStmt:
          s.branches.forEach(b => {
            visitarExpr(b.condition);
            b.body.forEach(visitarStmt);
          });
          if (s.elseBody) s.elseBody.forEach(visitarStmt);
          break;
        case NodeType.RepeatStmt:
          visitarExpr(s.count);
          s.body.forEach(visitarStmt);
          break;
        case NodeType.WhileStmt:
          visitarExpr(s.condition);
          s.body.forEach(visitarStmt);
          break;
        case NodeType.ReturnStmt:
          visitarExpr(s.value);
          break;
        case NodeType.CallStmt:
          if (s.builtinName === '__preguntar_suelto') uso.preguntar = true;
          if (s.isBuiltin && s.builtinName) {
            uso.builtinsUsados.add(s.builtinName);
            if (TORTUGA_SET.has(s.builtinName)) uso.tortuga = true;
            if (DB_SET.has(s.builtinName)) uso.db = true;
            if (s.builtinName === 'esperar') uso.esperar = true;
          }
          s.args.forEach(visitarExpr);
          break;
      }
    }

    program.body.forEach(visitarStmt);
    return uso;
  }

  /**
   * Genera código JavaScript desde el AST.
   * @param {Object} programAST
   * @param {Object} [options]
   * @param {'display'|'worker'} [options.mode='display']
   * @returns {{ code: string, lineMap: Object, usage: Object }}
   */
  function generarJS(programAST, options = {}) {
    const mode = options.mode || 'display';
    const isWorker = mode === 'worker';
    const emitter = new CodeEmitter('  ');
    const varsMapper = new IdentifierMapper();
    const funcsMapper = new IdentifierMapper();
    const uso = analizarUsoAST(programAST);

    // Pre-registrar nombres de funciones/procedimientos del usuario
    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        funcsMapper.map(node.name);
      }
    }

    let loopCounter = 0;

    // ------------------------------------------------------------------------
    // CABECERA DEL RUNTIME (Modo Display / Node.js portable)
    // ------------------------------------------------------------------------
    if (!isWorker) {
      emitter.emit('// ==========================================================');
      emitter.emit('// Código JavaScript generado por Lili Code');
      emitter.emit('// Ejecutable con Node.js: node programa.js');
      emitter.emit('// ==========================================================');
      emitter.emit('');
      emitter.emit('const __lili = (() => {');
      emitter.indent();
      emitter.emit('function texto(v) {');
      emitter.indent();
      emitter.emit('if (typeof v === "boolean") return v ? "verdadero" : "falso";');
      emitter.emit('if (typeof v === "number") return Number.isFinite(v) ? (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)))) : "0";');
      emitter.emit('return v === null || v === undefined ? "" : String(v);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function esTextoNumerico(v) { return typeof v === "string" && /^[+-]?\\d+(?:[.,]\\d+)?$/.test(v.trim()); }');
      emitter.emit('function avisarPista(linea, res) {');
      emitter.indent();
      emitter.emit('const msg = `Pista (línea ${linea || 1}): "+" unió texto con número y dio "${res}". Si querías sumarlos, usa a_numero(...).`;');
      emitter.emit('if (typeof process !== "undefined" && process.stderr) process.stderr.write(msg + "\\n");');
      emitter.emit('else if (typeof console !== "undefined" && console.warn) console.warn(msg);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function sumar(a, b, linea) {');
      emitter.indent();
      emitter.emit('if (typeof a === "string" || typeof b === "string") {');
      emitter.indent();
      emitter.emit('const res = texto(a) + texto(b);');
      emitter.emit('if ((esTextoNumerico(a) && typeof b === "number") || (esTextoNumerico(b) && typeof a === "number")) avisarPista(linea, res);');
      emitter.emit('return res;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('return Number(a) + Number(b);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function num(v, op, linea) {');
      emitter.indent();
      emitter.emit('if (typeof v === "number" && Number.isFinite(v)) return v;');
      emitter.emit('if (typeof v === "string") {');
      emitter.indent();
      emitter.emit('const s = v.trim().replace(",", ".");');
      emitter.emit('if (s !== "" && Number.isFinite(Number(s))) return Number(s);');
      emitter.emit('throw new Error(`Error en línea ${linea || 1}: No se puede usar "${op}" con el texto "${v}" porque no es un número. Usa a_numero(...) si esperabas un número.`);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('throw new Error(`Error en línea ${linea || 1}: La operación "${op}" necesita números.`);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function operar(op, a, b, linea) {');
      emitter.indent();
      emitter.emit('const na = num(a, op, linea);');
      emitter.emit('if (op === "neg") return -na;');
      emitter.emit('const nb = num(b, op, linea);');
      emitter.emit('if (op === "-") return na - nb;');
      emitter.emit('if (op === "*") return na * nb;');
      emitter.emit('if (op === "/") { if (nb === 0) throw new Error(`Error en línea ${linea || 1}: No se puede dividir por cero.`); return na / nb; }');
      emitter.emit('if (op === "%") { if (nb === 0) throw new Error(`Error en línea ${linea || 1}: No se puede calcular el residuo (%) dividiendo por cero.`); return na % nb; }');
      emitter.emit('return 0;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function mostrar(v) { console.log(texto(v)); }');
      emitter.emit('function a_numero(v, linea) {');
      emitter.indent();
      emitter.emit('if (typeof v === "number" && Number.isFinite(v)) return v;');
      emitter.emit('if (typeof v === "boolean") return v ? 1 : 0;');
      emitter.emit('const s = String(v === null || v === undefined ? "" : v).trim().replace(",", ".");');
      emitter.emit('const n = Number(s);');
      emitter.emit('if (s !== "" && Number.isFinite(n)) return n;');
      emitter.emit('throw new Error(`Error en línea ${linea || 1}: No se puede convertir "${v}" a número.`);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function azar(a, b) {');
      emitter.indent();
      emitter.emit('const min = b === undefined ? 1 : Math.ceil(Number(a));');
      emitter.emit('const max = b === undefined ? Math.floor(Number(a)) : Math.floor(Number(b));');
      emitter.emit('return Math.floor(Math.random() * (max - min + 1)) + min;');
      emitter.dedent();
      emitter.emit('}');

      if (uso.preguntar) {
        emitter.emit('let __lineasStdin = null, __idxStdin = 0;');
        emitter.emit('function preguntar(msg) {');
        emitter.indent();
        emitter.emit('const fs = require("fs");');
        emitter.emit('if (__lineasStdin === null) {');
        emitter.indent();
        emitter.emit('try { __lineasStdin = fs.readFileSync(0, "utf8").split(/\\r?\\n/); } catch (_) { __lineasStdin = []; }');
        emitter.dedent();
        emitter.emit('}');
        emitter.emit('if (process.stdout.isTTY) process.stdout.write(texto(msg) + " ");');
        emitter.emit('return __idxStdin < __lineasStdin.length ? __lineasStdin[__idxStdin++] : "";');
        emitter.dedent();
        emitter.emit('}');
      }

      if (uso.db) {
        emitter.emit('// Motor de Base de Datos local LiliDB (persiste en lilidb.json si se ejecuta con Node)');
        emitter.emit('const __fs = typeof require === "function" ? require("fs") : null;');
        emitter.emit('const __dbPath = (typeof process !== "undefined" && process.env && process.env.LILIDB_PATH) || "lilidb.json";');
        emitter.emit('let __tablas = {};');
        emitter.emit('if (__fs && __fs.existsSync(__dbPath)) { try { __tablas = JSON.parse(__fs.readFileSync(__dbPath, "utf8")); } catch (_) {} }');
        emitter.emit('function __syncDb() { if (__fs) { try { __fs.writeFileSync(__dbPath, JSON.stringify(__tablas, null, 2), "utf8"); } catch (_) {} } }');
        emitter.emit('function db_guardar(t, k, v) { t = texto(t); k = texto(k); if (!__tablas[t]) __tablas[t] = {}; __tablas[t][k] = texto(v); __syncDb(); }');
        emitter.emit('function db_obtener(t, k) { t = texto(t); k = texto(k); return (__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k)) ? __tablas[t][k] : ""; }');
        emitter.emit('function db_existe(t, k) { t = texto(t); k = texto(k); return Boolean(__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k)); }');
        emitter.emit('function db_contar(t) { t = texto(t); return __tablas[t] ? Object.keys(__tablas[t]).length : 0; }');
        emitter.emit('function db_borrar(t, k) { t = texto(t); k = texto(k); if (__tablas[t]) { delete __tablas[t][k]; __syncDb(); } }');
        emitter.emit('function db_limpiar(t) { t = texto(t); __tablas[t] = {}; __syncDb(); }');
        emitter.emit('function db_mostrar(t) {');
        emitter.indent();
        emitter.emit('t = texto(t);');
        emitter.emit('const claves = __tablas[t] ? Object.keys(__tablas[t]).sort() : [];');
        emitter.emit('console.log(`=== Tabla: ${t} (${claves.length} registros) ===`);');
        emitter.emit('if (claves.length === 0) { console.log("(tabla vacía)"); return; }');
        emitter.emit('for (const k of claves) console.log(`- ${k}: ${__tablas[t][k]}`);');
        emitter.dedent();
        emitter.emit('}');
      }

      if (uso.tortuga) {
        emitter.emit('// Tortuga gráfica: en Lili Code dibuja en el lienzo HTML5; en consola registra los trazos');
        emitter.emit('const tortuga = { x: 0, y: 0, angulo: 0, lapiz: true, color: "#1e293b", grosor: 2 };');
      }

      emitter.emit('return { texto, sumar, operar, mostrar, a_numero, azar' +
        (uso.preguntar ? ', preguntar' : '') +
        (uso.db ? ', db_guardar, db_obtener, db_existe, db_contar, db_borrar, db_limpiar, db_mostrar' : '') +
        (uso.tortuga ? ', tortuga' : '') +
        ' };');
      emitter.dedent();
      emitter.emit('})();');
      emitter.emit('');
      emitter.emit('// --- Tu programa traducido ---');
    }

    emitter.markUserCodeStart();

    // ------------------------------------------------------------------------
    // TRADUCCIÓN DE EXPRESIONES
    // ------------------------------------------------------------------------
    function genExpr(expr) {
      switch (expr.type) {
        case NodeType.NumberLiteral:
          return String(expr.value);

        case NodeType.StringLiteral:
          return `"${escaparTextoDoble(expr.value)}"`;

        case NodeType.BooleanLiteral:
          return expr.value ? 'true' : 'false';

        case NodeType.Identifier:
          return varsMapper.map(expr.name);

        case NodeType.UnaryExpr:
          if (expr.operator === 'no') {
            return `(!(${genExpr(expr.argument)}))`;
          }
          return isWorker
            ? `__rt.operar("neg", ${genExpr(expr.argument)}, 0, ${expr.line})`
            : `__lili.operar("neg", ${genExpr(expr.argument)}, 0, ${expr.line})`;

        case NodeType.BinaryExpr: {
          const l = genExpr(expr.left);
          const r = genExpr(expr.right);
          const op = expr.operator;
          const rt = isWorker ? '__rt' : '__lili';
          if (op === '+') {
            return `${rt}.sumar(${l}, ${r}, ${expr.line})`;
          }
          if (op === '-' || op === '*' || op === '/' || op === '%') {
            return `${rt}.operar("${op}", ${l}, ${r}, ${expr.line})`;
          }
          if (op === 'y') return `(${l} && ${r})`;
          if (op === 'o') return `(${l} || ${r})`;
          if (op === '==') return `(${l} === ${r})`;
          if (op === '!=') return `(${l} !== ${r})`;
          return `(${l} ${op} ${r})`;
        }

        case NodeType.AskExpr: {
          const p = genExpr(expr.prompt);
          return isWorker ? `(await __rt.preguntar(${p}, ${expr.line}))` : `__lili.preguntar(${p})`;
        }

        case NodeType.CallExpr: {
          const args = expr.args.map(genExpr);
          if (expr.isBuiltin) {
            return genBuiltinExpr(expr.builtinName, args, expr.line);
          }
          const fn = funcsMapper.map(expr.callee);
          return isWorker ? `(await ${fn}(${args.join(', ')}))` : `${fn}(${args.join(', ')})`;
        }

        default:
          return 'null';
      }
    }

    function genBuiltinExpr(name, args, line) {
      const rt = isWorker ? '__rt' : '__lili';
      switch (name) {
        case 'a_numero':
          return `${rt}.a_numero(${args[0]}, ${line})`;
        case 'a_texto':
          return `${rt}.texto(${args[0]})`;
        case 'azar':
          return args.length === 1
            ? `${rt}.azar(1, ${args[0]})`
            : `${rt}.azar(${args[0]}, ${args[1]})`;
        case 'redondear':
          return `Math.round(${args[0]})`;
        case 'raiz':
          return `Math.sqrt(${args[0]})`;
        case 'potencia':
          return `Math.pow(${args[0]}, ${args[1]})`;
        case 'absoluto':
          return `Math.abs(${args[0]})`;
        case 'minimo':
          return `Math.min(${args[0]}, ${args[1]})`;
        case 'maximo':
          return `Math.max(${args[0]}, ${args[1]})`;
        case 'longitud':
          return `${rt}.texto(${args[0]}).length`;
        case 'mayusculas':
          return `${rt}.texto(${args[0]}).toUpperCase()`;
        case 'minusculas':
          return `${rt}.texto(${args[0]}).toLowerCase()`;
        case 'unir':
          return `(${rt}.texto(${args[0]}) + ${rt}.texto(${args[1]}))`;
        case 'contiene':
          return `${rt}.texto(${args[0]}).includes(${rt}.texto(${args[1]}))`;
        case 'db_obtener':
          return `${rt}.db_obtener(${args[0]}, ${args[1]})`;
        case 'db_existe':
          return `${rt}.db_existe(${args[0]}, ${args[1]})`;
        case 'db_contar':
          return `${rt}.db_contar(${args[0]})`;
        default:
          return `${name}(${args.join(', ')})`;
      }
    }

    // ------------------------------------------------------------------------
    // TRADUCCIÓN DE SENTENCIAS Y BLOQUES
    // ------------------------------------------------------------------------
    function recolectarVariablesHoisted(stmts, preDeclared) {
      const seenOuter = new Set(preDeclared);
      const hoisted = [];
      const hoistedSet = new Set();

      function escanearInterno(subStmts) {
        for (const s of subStmts) {
          if (!s) continue;
          if (s.type === NodeType.VarAssign) {
            const vName = varsMapper.map(s.name);
            if (!seenOuter.has(vName) && !hoistedSet.has(vName)) {
              hoistedSet.add(vName);
              hoisted.push(vName);
            }
          } else if (s.type === NodeType.IfStmt) {
            s.branches.forEach(b => escanearInterno(b.body));
            if (s.elseBody) escanearInterno(s.elseBody);
          } else if (s.type === NodeType.RepeatStmt || s.type === NodeType.WhileStmt) {
            escanearInterno(s.body);
          }
        }
      }

      for (const s of stmts) {
        if (!s) continue;
        if (s.type === NodeType.VarAssign) {
          seenOuter.add(varsMapper.map(s.name));
        } else if (s.type === NodeType.IfStmt) {
          s.branches.forEach(b => escanearInterno(b.body));
          if (s.elseBody) escanearInterno(s.elseBody);
        } else if (s.type === NodeType.RepeatStmt || s.type === NodeType.WhileStmt) {
          escanearInterno(s.body);
        }
      }

      return hoisted;
    }

    function recolectarTodasAsignadas(stmts, outSet) {
      for (const s of stmts) {
        if (!s) continue;
        if (s.type === NodeType.VarAssign) {
          outSet.add(varsMapper.map(s.name));
        } else if (s.type === NodeType.IfStmt) {
          s.branches.forEach(b => recolectarTodasAsignadas(b.body, outSet));
          if (s.elseBody) recolectarTodasAsignadas(s.elseBody, outSet);
        } else if (s.type === NodeType.RepeatStmt || s.type === NodeType.WhileStmt) {
          recolectarTodasAsignadas(s.body, outSet);
        }
      }
    }

    const decls = programAST.body.filter(n => n.type === NodeType.FunctionDecl);
    const mains = programAST.body.filter(n => n.type !== NodeType.FunctionDecl);

    const globalVarNames = new Set();
    recolectarTodasAsignadas(mains, globalVarNames);

    function genBloque(stmts, declaredSet) {
      for (const s of stmts) {
        genStmt(s, declaredSet);
      }
    }

    function genStmt(stmt, declaredSet) {
      const rt = isWorker ? '__rt' : '__lili';

      switch (stmt.type) {
        case NodeType.FunctionDecl: {
          const fnName = funcsMapper.map(stmt.name);
          const localDeclared = new Set(globalVarNames);
          const params = stmt.params.map(p => {
            const mapped = varsMapper.map(p);
            localDeclared.add(mapped);
            return mapped;
          });
          const hoistedLocals = recolectarVariablesHoisted(stmt.body, localDeclared);
          const asyncKw = isWorker ? 'async ' : '';
          emitter.emit(`${asyncKw}function ${fnName}(${params.join(', ')}) {`, stmt.line);
          emitter.indent();
          if (isWorker) {
            emitter.emit(`__rt.step(${stmt.line});`);
          }
          if (hoistedLocals.length > 0) {
            emitter.emit(`let ${hoistedLocals.join(', ')};`);
            hoistedLocals.forEach(v => localDeclared.add(v));
          }
          genBloque(stmt.body, localDeclared);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          emitter.emit('');
          break;
        }

        case NodeType.VarAssign: {
          const vName = varsMapper.map(stmt.name);
          const valCode = genExpr(stmt.value);
          if (isWorker) emitter.emit(`__rt.step(${stmt.line});`);
          if (!declaredSet.has(vName)) {
            declaredSet.add(vName);
            emitter.emit(`let ${vName} = ${valCode};`, stmt.line);
          } else {
            emitter.emit(`${vName} = ${valCode};`, stmt.line);
          }
          break;
        }

        case NodeType.PrintStmt: {
          const valCode = genExpr(stmt.expression);
          if (isWorker) emitter.emit(`__rt.step(${stmt.line});`);
          emitter.emit(`${rt}.mostrar(${valCode});`, stmt.line);
          break;
        }

        case NodeType.IfStmt: {
          stmt.branches.forEach((branch, idx) => {
            const condCode = genExpr(branch.condition);
            const prefix = idx === 0 ? 'if' : '} else if';
            emitter.emit(`${prefix} (${condCode}) {`, branch.line);
            emitter.indent();
            if (isWorker) emitter.emit(`__rt.step(${branch.line});`);
            genBloque(branch.body, declaredSet);
            emitter.dedent();
          });
          if (stmt.elseBody) {
            emitter.emit('} else {', stmt.elseLine || stmt.line);
            emitter.indent();
            genBloque(stmt.elseBody, declaredSet);
            emitter.dedent();
          }
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.RepeatStmt: {
          const idxVar = `__i${++loopCounter}`;
          const totalVar = `__n${loopCounter}`;
          const countCode = genExpr(stmt.count);
          emitter.emit(`const ${totalVar} = Math.max(0, Math.floor(Number(${countCode})));`, stmt.line);
          emitter.emit(`for (let ${idxVar} = 0; ${idxVar} < ${totalVar}; ${idxVar}++) {`, stmt.line);
          emitter.indent();
          if (isWorker) emitter.emit(`__rt.step(${stmt.line});`);
          genBloque(stmt.body, declaredSet);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.WhileStmt: {
          const condCode = genExpr(stmt.condition);
          emitter.emit(`while (${condCode}) {`, stmt.line);
          emitter.indent();
          if (isWorker) emitter.emit(`__rt.step(${stmt.line});`);
          genBloque(stmt.body, declaredSet);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.ReturnStmt: {
          if (stmt.value === null) {
            emitter.emit('return;', stmt.line);
          } else {
            emitter.emit(`return ${genExpr(stmt.value)};`, stmt.line);
          }
          break;
        }

        case NodeType.CallStmt: {
          if (isWorker) emitter.emit(`__rt.step(${stmt.line});`);
          if (stmt.builtinName === '__preguntar_suelto') {
            const p = genExpr(stmt.args[0]);
            if (isWorker) {
              emitter.emit(`await __rt.preguntar(${p}, ${stmt.line});`, stmt.line);
            } else {
              emitter.emit(`__lili.preguntar(${p});`, stmt.line);
            }
            break;
          }

          const args = stmt.args.map(genExpr);
          if (stmt.isBuiltin) {
            genBuiltinStmt(stmt.builtinName, args, stmt.line);
          } else {
            const fnName = funcsMapper.map(stmt.callee);
            if (isWorker) {
              emitter.emit(`await ${fnName}(${args.join(', ')});`, stmt.line);
            } else {
              emitter.emit(`${fnName}(${args.join(', ')});`, stmt.line);
            }
          }
          break;
        }
      }
    }

    function genBuiltinStmt(name, args, line) {
      if (isWorker) {
        if (name === 'esperar') {
          emitter.emit(`await __rt.esperar(${args[0]}, ${line});`, line);
          return;
        }
        emitter.emit(`__rt.cmd("${name}", [${args.join(', ')}], ${line});`, line);
        return;
      }

      // Modo legible / standalone
      switch (name) {
        case 'avanzar':
          emitter.emit(`/* Tortuga */ avanzar(${args[0]});`, line);
          break;
        case 'retroceder':
          emitter.emit(`/* Tortuga */ retroceder(${args[0]});`, line);
          break;
        case 'girar_derecha':
          emitter.emit(`/* Tortuga */ girar_derecha(${args[0]});`, line);
          break;
        case 'girar_izquierda':
          emitter.emit(`/* Lili */ girar_izquierda(${args[0]});`, line);
          break;
        case 'saltar':
          emitter.emit(`/* Lili */ saltar(${args[0]});`, line);
          break;
        case 'ladrar':
          emitter.emit(`/* Lili */ ladrar(${args.length > 0 ? args[0] : '"¡Guau!"'});`, line);
          break;
        case 'color':
          emitter.emit(`/* Tortuga */ color(${args[0]});`, line);
          break;
        case 'grosor_lapiz':
          emitter.emit(`/* Tortuga */ grosor_lapiz(${args[0]});`, line);
          break;
        case 'levantar_lapiz':
          emitter.emit('/* Tortuga */ levantar_lapiz();', line);
          break;
        case 'bajar_lapiz':
          emitter.emit('/* Tortuga */ bajar_lapiz();', line);
          break;
        case 'ir_a':
          emitter.emit(`/* Tortuga */ ir_a(${args[0]}, ${args[1]});`, line);
          break;
        case 'limpiar_lienzo':
          emitter.emit('/* Tortuga */ limpiar_lienzo();', line);
          break;
        case 'limpiar_consola':
          emitter.emit('console.clear();', line);
          break;
        case 'esperar':
          emitter.emit(`/* Pausa de ${args[0]} s */`, line);
          break;
        case 'db_guardar':
        case 'db_borrar':
        case 'db_limpiar':
        case 'db_mostrar':
          emitter.emit(`__lili.${name}(${args.join(', ')});`, line);
          break;
        default: {
          // Si llamaron a una función builtin como sentencia suelta (ej. azar(1, 6))
          const exprCode = genBuiltinExpr(name, args, line);
          emitter.emit(`${exprCode};`, line);
        }
      }
    }

    // Si en modo standalone se usan comandos de tortuga, declaramos stubs ligeros arriba para que en Node no lance ReferenceError
    if (!isWorker && uso.tortuga) {
      emitter.emit('function avanzar(p) { const r = (__lili.tortuga.angulo * Math.PI) / 180; __lili.tortuga.x += Math.cos(r) * p; __lili.tortuga.y += Math.sin(r) * p; }');
      emitter.emit('function retroceder(p) { avanzar(-p); }');
      emitter.emit('function girar_derecha(g) { __lili.tortuga.angulo -= Number(g); }');
      emitter.emit('function girar_izquierda(g) { __lili.tortuga.angulo += Number(g); }');
      emitter.emit('function saltar(p) { const r = (__lili.tortuga.angulo * Math.PI) / 180; __lili.tortuga.x += Math.cos(r) * p; __lili.tortuga.y += Math.sin(r) * p; }');
      emitter.emit('function ladrar(m = "¡Guau!") { void m; }');
      emitter.emit('function color(c) { __lili.tortuga.color = String(c); }');
      emitter.emit('function grosor_lapiz(n) { __lili.tortuga.grosor = Number(n); }');
      emitter.emit('function levantar_lapiz() { __lili.tortuga.lapiz = false; }');
      emitter.emit('function bajar_lapiz() { __lili.tortuga.lapiz = true; }');
      emitter.emit('function ir_a(x, y) { __lili.tortuga.x = Number(x); __lili.tortuga.y = Number(y); }');
      emitter.emit('function limpiar_lienzo() { __lili.tortuga.x = 0; __lili.tortuga.y = 0; __lili.tortuga.angulo = 0; }');
      emitter.emit('');
      emitter.markUserCodeStart();
    }

    const globalDeclared = new Set();
    // Si una variable global se usa dentro de una función antes de asignarse arriba o nace dentro de un bloque `si`/bucle, pre-declararla
    const hoistedGlobals = recolectarVariablesHoisted(mains, new Set());
    genBloque(decls, globalDeclared);
    if (hoistedGlobals.length > 0) {
      emitter.emit(`let ${hoistedGlobals.join(', ')};`);
      hoistedGlobals.forEach(v => globalDeclared.add(v));
    }
    genBloque(mains, globalDeclared);

    return emitter.getResult({ usage: uso });
  }

  const exported = { generarJS, analizarUsoAST };
  LiliCode.Generators = LiliCode.Generators || {};
  LiliCode.Generators.JS = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/examples/libraries.js] --- */
/**
 * ============================================================================
 * LILI CODE — Catálogo de Librerías Estándar en `.lili` (examples/libraries.js)
 * ============================================================================
 * Librerías educativas listas para usar con `importar "geometria"`,
 * `importar "matematicas"` o `importar "juegos"`, o adjuntándolas desde el
 * Gestor de Librerías del traductor.
 *
 * Están disponibles tanto en archivos físicos (`libs/*.lili`) para carga HTTP
 * como pre-registradas en memoria para funcionar 100% sin servidor (`file://`).
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const STANDARD_LIBRARIES = [
    {
      id: 'geometria',
      name: 'geometria.lili',
      title: 'Geometría y Figuras',
      description: 'Procedimientos para dibujar con Lili: poligono, cuadrado, triangulo, rectangulo, estrella y circulo.',
      exportsSummary: 'poligono(lados, largo), cuadrado(lado), triangulo(lado), rectangulo(ancho, alto), estrella(largo), circulo(radio)',
      code: [
        '// Librería Estándar: geometria.lili',
        'procedimiento poligono(lados, largo)',
        '  angulo = 360 / lados',
        '  repetir lados veces',
        '    avanzar largo',
        '    girar_derecha angulo',
        '  fin',
        'fin',
        '',
        'procedimiento cuadrado(lado)',
        '  repetir 4 veces',
        '    avanzar lado',
        '    girar_derecha 90',
        '  fin',
        'fin',
        '',
        'procedimiento triangulo(lado)',
        '  repetir 3 veces',
        '    avanzar lado',
        '    girar_derecha 120',
        '  fin',
        'fin',
        '',
        'procedimiento rectangulo(ancho, alto)',
        '  repetir 2 veces',
        '    avanzar ancho',
        '    girar_derecha 90',
        '    avanzar alto',
        '    girar_derecha 90',
        '  fin',
        'fin',
        '',
        'procedimiento estrella(largo)',
        '  repetir 5 veces',
        '    avanzar largo',
        '    girar_derecha 144',
        '  fin',
        'fin',
        '',
        'procedimiento circulo(radio)',
        '  paso = (2 * 3.141593 * radio) / 36',
        '  repetir 36 veces',
        '    avanzar paso',
        '    girar_derecha 10',
        '  fin',
        'fin'
      ].join('\n')
    },
    {
      id: 'matematicas',
      name: 'matematicas.lili',
      title: 'Matemáticas Escolares',
      description: 'Funciones útiles de cálculo: promedio, es_par, es_impar, limitar, hipotenusa y porcentaje.',
      exportsSummary: 'promedio(a, b), es_par(n), es_impar(n), limitar(val, min, max), hipotenusa(a, b), porcentaje(parte, total)',
      code: [
        '// Librería Estándar: matematicas.lili',
        'función promedio(a, b)',
        '  devolver (a * 1 + b * 1) / 2',
        'fin',
        '',
        'función es_par(numero)',
        '  devolver (numero % 2) == 0',
        'fin',
        '',
        'función es_impar(numero)',
        '  devolver (numero % 2) != 0',
        'fin',
        '',
        'función limitar(valor, min_val, max_val)',
        '  devolver minimo(maximo(valor, min_val), max_val)',
        'fin',
        '',
        'función hipotenusa(cateto_a, cateto_b)',
        '  devolver raiz(potencia(cateto_a, 2) + potencia(cateto_b, 2))',
        'fin',
        '',
        'función porcentaje(parte, total)',
        '  devolver (parte * 100) / total',
        'fin'
      ].join('\n')
    },
    {
      id: 'juegos',
      name: 'juegos.lili',
      title: 'Juegos y Récords',
      description: 'Dados, lanzamiento de moneda y sistema automático de récords máximos en LiliDB.',
      exportsSummary: 'lanzar_dado(caras), lanzar_moneda(), guardar_record(juego, jugador, puntos), obtener_record(juego, jugador)',
      code: [
        '// Librería Estándar: juegos.lili',
        'función lanzar_dado(caras)',
        '  devolver azar(1, caras)',
        'fin',
        '',
        'función lanzar_moneda()',
        '  si azar(1, 2) == 1',
        '    devolver "cara"',
        '  sino',
        '    devolver "sello"',
        '  fin',
        'fin',
        '',
        'procedimiento guardar_record(tabla_juego, jugador, puntos)',
        '  anterior = 0',
        '  si db_existe(tabla_juego, jugador)',
        '    anterior = a_numero(db_obtener(tabla_juego, jugador))',
        '  fin',
        '  si (puntos * 1) > anterior',
        '    db_guardar(tabla_juego, jugador, a_texto(puntos * 1))',
        '  fin',
        'fin',
        '',
        'función obtener_record(tabla_juego, jugador)',
        '  si db_existe(tabla_juego, jugador)',
        '    devolver a_numero(db_obtener(tabla_juego, jugador))',
        '  fin',
        '  devolver 0',
        'fin'
      ].join('\n')
    },
    {
      id: 'academia',
      name: 'academia.lili',
      title: 'Academia Lili (Curso y Evaluaciones)',
      description: 'Motor didáctico del Curso Completo en Lili: banners, pizarra visual en el lienzo, retos evaluados con pistas, progreso en LiliDB y diploma.',
      exportsSummary: 'mostrar_banner_modulo, mostrar_puente_lenguajes, pausar_clase, dibujar_barra_progreso_curso, dibujar_caja_variable, dibujar_bifurcacion_decision, dibujar_insignia_logro, dibujar_diploma_academia, evaluar_reto_texto, evaluar_reto_numero, registrar_logro_modulo, contar_modulos_aprobados, sumar_puntos_curso',
      code: [
        '// ============================================================================',
        '// Librería Estándar: academia.lili',
        '// Motor pedagógico, visualizaciones en Lienzo y progreso en LiliDB',
        '// para el Curso Completo de Programación en Lenguaje Lili.',
        '// ============================================================================',
        '',
        'procedimiento mostrar_banner_modulo(numero_mod, titulo)',
        '  num = numero_mod * 1',
        '  texto_titulo = mayusculas(titulo + "")',
        '  mostrar "========================================================"',
        '  mostrar "  ACADEMIA LILI CODE — MÓDULO " + a_texto(num) + ": " + texto_titulo',
        '  mostrar "========================================================"',
        'fin',
        '',
        'procedimiento mostrar_puente_lenguajes(nota_dinamicos, nota_c)',
        '  mostrar ""',
        '  mostrar "[Puente JS / Python / PHP]: " + (nota_dinamicos + "")',
        '  mostrar "[Puente C (tipado estático)]: " + (nota_c + "")',
        '  mostrar ""',
        'fin',
        '',
        'procedimiento pausar_clase(mensaje)',
        '  aviso = mensaje + ""',
        '  si longitud(aviso) == 0',
        '    aviso = "Presiona Enter para continuar..."',
        '  fin',
        '  pausa_tmp = preguntar(aviso)',
        'fin',
        '',
        'procedimiento dibujar_barra_progreso_curso(aprobados, total_modulos)',
        '  tot = maximo(1, total_modulos * 1)',
        '  hechos = minimo(tot, maximo(0, aprobados * 1))',
        '  ancho_bloque = 32',
        '  inicio_x = -160',
        '  pos_y = -130',
        '',
        '  indice = 0',
        '  mientras indice < tot',
        '    bx = inicio_x + (indice * ancho_bloque)',
        '    levantar_lapiz',
        '    ir_a(bx, pos_y)',
        '    bajar_lapiz',
        '    grosor_lapiz 10',
        '    si indice < hechos',
        '      color "verde"',
        '    sino',
        '      color "gris"',
        '    fin',
        '    ir_a(bx + 24, pos_y)',
        '    indice = indice + 1',
        '  fin',
        '',
        '  porc = redondear((hechos * 100) / tot)',
        '  levantar_lapiz',
        '  ir_a(0, pos_y + 28)',
        '  ladrar "Avance: " + a_texto(hechos) + "/" + a_texto(tot) + " (" + a_texto(porc) + "%)"',
        'fin',
        '',
        'procedimiento dibujar_caja_variable(pos_x, pos_y, ancho, color_borde, texto_ladrido)',
        '  cx = pos_x * 1',
        '  cy = pos_y * 1',
        '  w = ancho * 1',
        '  h = 46',
        '',
        '  levantar_lapiz',
        '  ir_a(cx, cy)',
        '  bajar_lapiz',
        '  grosor_lapiz 3',
        '  color(color_borde + "")',
        '  ir_a(cx + w, cy)',
        '  ir_a(cx + w, cy + h)',
        '  ir_a(cx, cy + h)',
        '  ir_a(cx, cy)',
        '',
        '  levantar_lapiz',
        '  ir_a(cx + (w / 2), cy + (h / 2))',
        '  ladrar(texto_ladrido + "")',
        'fin',
        '',
        'procedimiento dibujar_bifurcacion_decision(tomo_camino_verdadero)',
        '  limpiar_lienzo',
        '  grosor_lapiz 3',
        '',
        '  // Rombo superior de condición',
        '  color "morado"',
        '  levantar_lapiz',
        '  ir_a(0, 125)',
        '  bajar_lapiz',
        '  ir_a(45, 95)',
        '  ir_a(0, 65)',
        '  ir_a(-45, 95)',
        '  ir_a(0, 125)',
        '',
        '  // Rama izquierda (SI - verdadero)',
        '  si tomo_camino_verdadero',
        '    color "verde"',
        '    grosor_lapiz 5',
        '  sino',
        '    color "gris"',
        '    grosor_lapiz 2',
        '  fin',
        '  levantar_lapiz',
        '  ir_a(-45, 95)',
        '  bajar_lapiz',
        '  ir_a(-110, 95)',
        '  ir_a(-110, 20)',
        '',
        '  // Rama derecha (SINO - falso)',
        '  si no tomo_camino_verdadero',
        '    color "naranja"',
        '    grosor_lapiz 5',
        '  sino',
        '    color "gris"',
        '    grosor_lapiz 2',
        '  fin',
        '  levantar_lapiz',
        '  ir_a(45, 95)',
        '  bajar_lapiz',
        '  ir_a(110, 95)',
        '  ir_a(110, 20)',
        '',
        '  // Posicionar a Lili sobre la rama ejecutada',
        '  levantar_lapiz',
        '  si tomo_camino_verdadero',
        '    ir_a(-110, 0)',
        '    ladrar "Camino SI (verdadero)"',
        '  sino',
        '    ir_a(110, 0)',
        '    ladrar "Camino SINO (falso)"',
        '  fin',
        'fin',
        '',
        'procedimiento dibujar_insignia_logro(lados, tamano, color_trazo, lema)',
        '  n_lados = maximo(3, lados * 1)',
        '  largo = maximo(20, tamano * 1)',
        '  angulo = 360 / n_lados',
        '',
        '  limpiar_lienzo',
        '  grosor_lapiz 3',
        '  color(color_trazo + "")',
        '  levantar_lapiz',
        '  ir_a(0, 0)',
        '  bajar_lapiz',
        '',
        '  repetir 12 veces',
        '    repetir n_lados veces',
        '      avanzar largo',
        '      girar_derecha angulo',
        '    fin',
        '    girar_derecha 30',
        '  fin',
        '',
        '  levantar_lapiz',
        '  ir_a(0, -110)',
        '  ladrar(lema + "")',
        'fin',
        '',
        'procedimiento dibujar_diploma_academia(estudiante, puntos_totales)',
        '  limpiar_lienzo',
        '  pts = puntos_totales * 1',
        '',
        '  // Marco exterior dorado',
        '  grosor_lapiz 5',
        '  color "dorado"',
        '  levantar_lapiz',
        '  ir_a(-175, -115)',
        '  bajar_lapiz',
        '  ir_a(175, -115)',
        '  ir_a(175, 115)',
        '  ir_a(-175, 115)',
        '  ir_a(-175, -115)',
        '',
        '  // Marco interior azul',
        '  grosor_lapiz 2',
        '  color "azul"',
        '  levantar_lapiz',
        '  ir_a(-162, -102)',
        '  bajar_lapiz',
        '  ir_a(162, -102)',
        '  ir_a(162, 102)',
        '  ir_a(-162, 102)',
        '  ir_a(-162, -102)',
        '',
        '  // Sello central de graduación',
        '  grosor_lapiz 3',
        '  color "morado"',
        '  levantar_lapiz',
        '  ir_a(-28, 12)',
        '  bajar_lapiz',
        '  repetir 5 veces',
        '    avanzar 56',
        '    girar_derecha 144',
        '  fin',
        '',
        '  // Estrellas en las 4 esquinas',
        '  color "dorado"',
        '  grosor_lapiz 2',
        '  levantar_lapiz',
        '  ir_a(-140, 75)',
        '  bajar_lapiz',
        '  repetir 5 veces',
        '    avanzar 22',
        '    girar_derecha 144',
        '  fin',
        '',
        '  levantar_lapiz',
        '  ir_a(118, 75)',
        '  bajar_lapiz',
        '  repetir 5 veces',
        '    avanzar 22',
        '    girar_derecha 144',
        '  fin',
        '',
        '  levantar_lapiz',
        '  ir_a(0, -68)',
        '  ladrar "¡Diploma para " + (estudiante + "") + "! (" + a_texto(pts) + " pts)"',
        'fin',
        '',
        'función evaluar_reto_texto(pregunta, esperada, pista)',
        '  esperada_norm = minusculas(esperada + "")',
        '  resp1 = minusculas(preguntar(pregunta + ""))',
        '  si resp1 == esperada_norm',
        '    mostrar "¡Excelente! Respuesta correcta (+10 pts)."',
        '    devolver 10',
        '  fin',
        '  mostrar "Pista de Lili: " + (pista + "")',
        '  resp2 = minusculas(preguntar("Segundo intento -> " + (pregunta + "")))',
        '  si resp2 == esperada_norm',
        '    mostrar "¡Bien hecho en el segundo intento! (+5 pts)."',
        '    devolver 5',
        '  fin',
        '  mostrar "La respuesta esperada era: " + (esperada + "")',
        '  devolver 0',
        'fin',
        '',
        'función evaluar_reto_numero(pregunta, esperado, pista)',
        '  meta = esperado * 1',
        '  resp1 = a_numero(preguntar(pregunta + ""))',
        '  si resp1 == meta',
        '    mostrar "¡Exacto! Cálculo correcto (+10 pts)."',
        '    devolver 10',
        '  fin',
        '  mostrar "Pista de Lili: " + (pista + "")',
        '  resp2 = a_numero(preguntar("Segundo intento -> " + (pregunta + "")))',
        '  si resp2 == meta',
        '    mostrar "¡Logrado en el segundo intento! (+5 pts)."',
        '    devolver 5',
        '  fin',
        '  mostrar "El resultado correcto era: " + a_texto(meta)',
        '  devolver 0',
        'fin',
        '',
        'procedimiento guardar_estudiante_academia(nombre)',
        '  db_guardar("curso_lili_perfil", "estudiante", nombre + "")',
        'fin',
        '',
        'función obtener_estudiante_academia()',
        '  si db_existe("curso_lili_perfil", "estudiante")',
        '    devolver db_obtener("curso_lili_perfil", "estudiante")',
        '  fin',
        '  devolver ""',
        'fin',
        '',
        'procedimiento registrar_logro_modulo(numero_mod, puntos)',
        '  clave = "modulo_" + a_texto(numero_mod * 1)',
        '  nuevos_pts = puntos * 1',
        '  previo = 0',
        '  si db_existe("curso_lili_progreso", clave)',
        '    previo = a_numero(db_obtener("curso_lili_progreso", clave))',
        '  fin',
        '  si nuevos_pts >= previo',
        '    db_guardar("curso_lili_progreso", clave, a_texto(nuevos_pts))',
        '  fin',
        'fin',
        '',
        'función modulo_esta_aprobado(numero_mod)',
        '  clave = "modulo_" + a_texto(numero_mod * 1)',
        '  devolver db_existe("curso_lili_progreso", clave)',
        'fin',
        '',
        'función obtener_puntos_modulo(numero_mod)',
        '  clave = "modulo_" + a_texto(numero_mod * 1)',
        '  si db_existe("curso_lili_progreso", clave)',
        '    devolver a_numero(db_obtener("curso_lili_progreso", clave))',
        '  fin',
        '  devolver 0',
        'fin',
        '',
        'función contar_modulos_aprobados(total_modulos)',
        '  tot = total_modulos * 1',
        '  i = 1',
        '  cuenta = 0',
        '  mientras i <= tot',
        '    si modulo_esta_aprobado(i)',
        '      cuenta = cuenta + 1',
        '    fin',
        '    i = i + 1',
        '  fin',
        '  devolver cuenta',
        'fin',
        '',
        'función sumar_puntos_curso(total_modulos)',
        '  tot = total_modulos * 1',
        '  i = 1',
        '  suma = 0',
        '  mientras i <= tot',
        '    suma = suma + obtener_puntos_modulo(i)',
        '    i = i + 1',
        '  fin',
        '  devolver suma',
        'fin'
      ].join('\n')
    },
    {
      id: 'arte',
      name: 'arte.lili',
      title: 'Arte y Dibujo Creativo',
      description: 'Patrones artísticos, espirales, rosetas, arcoíris, cuadrículas, marcos, casas y flores para el Lienzo de Lili.',
      exportsSummary: 'espiral(pasos, incremento, angulo), roseta(petalos, lados, largo), arcoiris_lineas(largo), cuadricula(x, y, cols, filas, tamano), marco_decorativo(ancho, alto, color), casa_simple(tamano), flor(petalos, tamano)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: arte.lili',
        '// Uso: importar "arte"',
        '// ============================================================================',
        '',
        'procedimiento espiral(pasos, incremento, angulo)',
        '  n = maximo(1, pasos * 1)',
        '  inc = incremento * 1',
        '  ang = angulo * 1',
        '  largo = inc',
        '  repetir n veces',
        '    avanzar largo',
        '    girar_derecha ang',
        '    largo = largo + inc',
        '  fin',
        'fin',
        '',
        'procedimiento roseta(petalos, lados, largo)',
        '  cant = maximo(1, petalos * 1)',
        '  n_lados = maximo(3, lados * 1)',
        '  dist = largo * 1',
        '  giro_poligono = 360 / n_lados',
        '  giro_petalo = 360 / cant',
        '  repetir cant veces',
        '    repetir n_lados veces',
        '      avanzar dist',
        '      girar_derecha giro_poligono',
        '    fin',
        '    girar_derecha giro_petalo',
        '  fin',
        'fin',
        '',
        'procedimiento arcoiris_lineas(largo)',
        '  dist = largo * 1',
        '  inicio_x = 0 - (dist / 2)',
        '  grosor_lapiz 6',
        '',
        '  color "rojo"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, 30)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, 30)',
        '',
        '  color "naranja"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, 18)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, 18)',
        '',
        '  color "amarillo"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, 6)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, 6)',
        '',
        '  color "verde"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, -6)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, -6)',
        '',
        '  color "azul"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, -18)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, -18)',
        '',
        '  color "morado"',
        '  levantar_lapiz',
        '  ir_a(inicio_x, -30)',
        '  bajar_lapiz',
        '  ir_a(inicio_x + dist, -30)',
        'fin',
        '',
        'procedimiento cuadricula(pos_x, pos_y, columnas, filas, tamano)',
        '  ox = pos_x * 1',
        '  oy = pos_y * 1',
        '  cols = maximo(1, columnas * 1)',
        '  fils = maximo(1, filas * 1)',
        '  celda = maximo(4, tamano * 1)',
        '  ancho_total = cols * celda',
        '  alto_total = fils * celda',
        '',
        '  i = 0',
        '  mientras i <= cols',
        '    x_actual = ox + (i * celda)',
        '    levantar_lapiz',
        '    ir_a(x_actual, oy)',
        '    bajar_lapiz',
        '    ir_a(x_actual, oy + alto_total)',
        '    i = i + 1',
        '  fin',
        '',
        '  j = 0',
        '  mientras j <= fils',
        '    y_actual = oy + (j * celda)',
        '    levantar_lapiz',
        '    ir_a(ox, y_actual)',
        '    bajar_lapiz',
        '    ir_a(ox + ancho_total, y_actual)',
        '    j = j + 1',
        '  fin',
        'fin',
        '',
        'procedimiento marco_decorativo(ancho, alto, color_borde)',
        '  mitad_x = (ancho * 1) / 2',
        '  mitad_y = (alto * 1) / 2',
        '  color(color_borde + "")',
        '  levantar_lapiz',
        '  ir_a(0 - mitad_x, 0 - mitad_y)',
        '  bajar_lapiz',
        '  ir_a(mitad_x, 0 - mitad_y)',
        '  ir_a(mitad_x, mitad_y)',
        '  ir_a(0 - mitad_x, mitad_y)',
        '  ir_a(0 - mitad_x, 0 - mitad_y)',
        'fin',
        '',
        'procedimiento casa_simple(tamano)',
        '  lado = maximo(20, tamano * 1)',
        '  repetir 4 veces',
        '    avanzar lado',
        '    girar_derecha 90',
        '  fin',
        '  girar_izquierda 60',
        '  avanzar lado',
        '  girar_derecha 120',
        '  avanzar lado',
        '  girar_izquierda 60',
        'fin',
        '',
        'procedimiento flor(petalos, tamano)',
        '  cant = maximo(3, petalos * 1)',
        '  lado = maximo(10, tamano * 1)',
        '  giro = 360 / cant',
        '  repetir cant veces',
        '    repetir 2 veces',
        '      avanzar lado',
        '      girar_derecha 60',
        '      avanzar lado',
        '      girar_derecha 120',
        '    fin',
        '    girar_derecha giro',
        '  fin',
        'fin'
      ].join('\n')
    },
    {
      id: 'texto',
      name: 'texto.lili',
      title: 'Texto y Consola',
      description: 'Utilidades para formatear títulos, separadores, repetición de cadenas y validaciones básicas de texto.',
      exportsSummary: 'repetir_texto(cadena, cantidad), linea_separadora(caracter, largo), titulo_caja(titulo), es_vacio(cadena), es_correo_simple(correo), tiene_longitud_minima(cadena, min), etiqueta_valor(etiqueta, valor)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: texto.lili',
        '// Uso: importar "texto"',
        '// ============================================================================',
        '',
        'función repetir_texto(cadena, cantidad)',
        '  base = cadena + ""',
        '  n = maximo(0, cantidad * 1)',
        '  resultado = ""',
        '  repetir n veces',
        '    resultado = resultado + base',
        '  fin',
        '  devolver resultado',
        'fin',
        '',
        'procedimiento linea_separadora(caracter, largo)',
        '  mostrar repetir_texto(caracter + "", largo * 1)',
        'fin',
        '',
        'procedimiento titulo_caja(titulo)',
        '  texto_limpio = mayusculas(titulo + "")',
        '  ancho = longitud(texto_limpio) + 6',
        '  borde = repetir_texto("=", ancho)',
        '  mostrar borde',
        '  mostrar "== " + texto_limpio + " =="',
        '  mostrar borde',
        'fin',
        '',
        'función es_vacio(cadena)',
        '  devolver longitud(cadena + "") == 0',
        'fin',
        '',
        'función es_correo_simple(correo)',
        '  c = correo + ""',
        '  devolver contiene(c, "@") y contiene(c, ".") y longitud(c) >= 5',
        'fin',
        '',
        'función tiene_longitud_minima(cadena, minimo_chars)',
        '  devolver longitud(cadena + "") >= (minimo_chars * 1)',
        'fin',
        '',
        'función etiqueta_valor(etiqueta, valor)',
        '  devolver (etiqueta + "") + ": " + (valor + "")',
        'fin'
      ].join('\n')
    },
    {
      id: 'unidades',
      name: 'unidades.lili',
      title: 'Conversión de Unidades y Tiempo',
      description: 'Conversores de temperatura (°C, °F, K), distancia (km, millas, metros, pies), masa (kg, libras) y tiempo.',
      exportsSummary: 'celsius_a_fahrenheit(c), fahrenheit_a_celsius(f), celsius_a_kelvin(c), km_a_millas(km), millas_a_km(millas), metros_a_pies(m), kg_a_libras(kg), horas_a_segundos(h), minutos_a_segundos(min)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: unidades.lili',
        '// Uso: importar "unidades"',
        '// ============================================================================',
        '',
        'función celsius_a_fahrenheit(celsius)',
        '  devolver ((celsius * 1) * 9 / 5) + 32',
        'fin',
        '',
        'función fahrenheit_a_celsius(fahrenheit)',
        '  devolver ((fahrenheit * 1) - 32) * 5 / 9',
        'fin',
        '',
        'función celsius_a_kelvin(celsius)',
        '  devolver (celsius * 1) + 273.15',
        'fin',
        '',
        'función km_a_millas(kilometros)',
        '  devolver (kilometros * 1) * 0.621371',
        'fin',
        '',
        'función millas_a_km(millas)',
        '  devolver (millas * 1) * 1.609344',
        'fin',
        '',
        'función metros_a_pies(metros)',
        '  devolver (metros * 1) * 3.28084',
        'fin',
        '',
        'función kg_a_libras(kilogramos)',
        '  devolver (kilogramos * 1) * 2.20462',
        'fin',
        '',
        'función horas_a_segundos(horas)',
        '  devolver (horas * 1) * 3600',
        'fin',
        '',
        'función minutos_a_segundos(minutos)',
        '  devolver (minutos * 1) * 60',
        'fin'
      ].join('\n')
    },
    {
      id: 'fisica',
      name: 'fisica.lili',
      title: 'Física y Ciencias',
      description: 'Fórmulas escolares de cinemática, dinámica, energía, gravedad planetaria y distancia entre puntos.',
      exportsSummary: 'velocidad_media(d, t), distancia_mru(v, t), aceleracion(vi, vf, t), energia_cinetica(m, v), energia_potencial(m, h), peso_en_planeta(m, g), fuerza_newton(m, a), distancia_entre_puntos(x1, y1, x2, y2)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: fisica.lili',
        '// Uso: importar "fisica"',
        '// ============================================================================',
        '',
        'función velocidad_media(distancia, tiempo)',
        '  t = tiempo * 1',
        '  si t == 0',
        '    devolver 0',
        '  fin',
        '  devolver (distancia * 1) / t',
        'fin',
        '',
        'función distancia_mru(velocidad, tiempo)',
        '  devolver (velocidad * 1) * (tiempo * 1)',
        'fin',
        '',
        'función aceleracion(vel_inicial, vel_final, tiempo)',
        '  t = tiempo * 1',
        '  si t == 0',
        '    devolver 0',
        '  fin',
        '  devolver ((vel_final * 1) - (vel_inicial * 1)) / t',
        'fin',
        '',
        'función energia_cinetica(masa, velocidad)',
        '  devolver 0.5 * (masa * 1) * potencia(velocidad * 1, 2)',
        'fin',
        '',
        'función energia_potencial(masa, altura)',
        '  devolver (masa * 1) * 9.81 * (altura * 1)',
        'fin',
        '',
        'función peso_en_planeta(masa, gravedad)',
        '  devolver (masa * 1) * (gravedad * 1)',
        'fin',
        '',
        'función fuerza_newton(masa, aceleracion_val)',
        '  devolver (masa * 1) * (aceleracion_val * 1)',
        'fin',
        '',
        'función distancia_entre_puntos(x1, y1, x2, y2)',
        '  dx = (x2 * 1) - (x1 * 1)',
        '  dy = (y2 * 1) - (y1 * 1)',
        '  devolver raiz(potencia(dx, 2) + potencia(dy, 2))',
        'fin'
      ].join('\n')
    },
    {
      id: 'numeros',
      name: 'numeros.lili',
      title: 'Teoría de Números y Álgebra',
      description: 'Algoritmos numéricos clásicos: factorial, primalidad, MCD, MCM, Fibonacci, suma de Gauss, divisibilidad y signo.',
      exportsSummary: 'factorial(n), es_primo(n), mcd(a, b), mcm(a, b), fibonacci(n), suma_hasta(n), es_divisible(n, d), signo(n)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: numeros.lili',
        '// Uso: importar "numeros"',
        '// ============================================================================',
        '',
        'función factorial(n)',
        '  limite = redondear(n * 1)',
        '  si limite <= 1',
        '    devolver 1',
        '  fin',
        '  resultado = 1',
        '  i = 2',
        '  mientras i <= limite',
        '    resultado = resultado * i',
        '    i = i + 1',
        '  fin',
        '  devolver resultado',
        'fin',
        '',
        'función es_primo(n)',
        '  num = redondear(n * 1)',
        '  si num < 2',
        '    devolver falso',
        '  fin',
        '  si num == 2',
        '    devolver verdadero',
        '  fin',
        '  si (num % 2) == 0',
        '    devolver falso',
        '  fin',
        '  divisor = 3',
        '  mientras (divisor * divisor) <= num',
        '    si (num % divisor) == 0',
        '      devolver falso',
        '    fin',
        '    divisor = divisor + 2',
        '  fin',
        '  devolver verdadero',
        'fin',
        '',
        'función mcd(a, b)',
        '  num_a = absoluto(redondear(a * 1))',
        '  num_b = absoluto(redondear(b * 1))',
        '  mientras num_b != 0',
        '    resto = num_a % num_b',
        '    num_a = num_b',
        '    num_b = resto',
        '  fin',
        '  devolver num_a',
        'fin',
        '',
        'función mcm(a, b)',
        '  num_a = absoluto(redondear(a * 1))',
        '  num_b = absoluto(redondear(b * 1))',
        '  si num_a == 0 o num_b == 0',
        '    devolver 0',
        '  fin',
        '  devolver (num_a / mcd(num_a, num_b)) * num_b',
        'fin',
        '',
        'función fibonacci(n)',
        '  limite = redondear(n * 1)',
        '  si limite <= 0',
        '    devolver 0',
        '  fin',
        '  si limite == 1',
        '    devolver 1',
        '  fin',
        '  anterior = 0',
        '  actual = 1',
        '  i = 2',
        '  mientras i <= limite',
        '    siguiente = anterior + actual',
        '    anterior = actual',
        '    actual = siguiente',
        '    i = i + 1',
        '  fin',
        '  devolver actual',
        'fin',
        '',
        'función suma_hasta(n)',
        '  limite = maximo(0, redondear(n * 1))',
        '  devolver (limite * (limite + 1)) / 2',
        'fin',
        '',
        'función es_divisible(numero, divisor)',
        '  d = divisor * 1',
        '  si d == 0',
        '    devolver falso',
        '  fin',
        '  devolver ((numero * 1) % d) == 0',
        'fin',
        '',
        'función signo(numero)',
        '  v = numero * 1',
        '  si v > 0',
        '    devolver 1',
        '  fin',
        '  si v < 0',
        '    devolver -1',
        '  fin',
        '  devolver 0',
        'fin'
      ].join('\n')
    },
    {
      id: 'datos',
      name: 'datos.lili',
      title: 'Datos, Contadores y Gráficos (LiliDB)',
      description: 'Lectura/escritura numérica en LiliDB, contadores persistentes, valores por defecto y barras gráficas en el lienzo.',
      exportsSummary: 'guardar_numero(tabla, clave, valor), obtener_numero(tabla, clave, defecto), incrementar_contador(tabla, clave, paso), reiniciar_contador(tabla, clave), guardar_si_no_existe(tabla, clave, valor), dibujar_barra_dato(x, y, valor, escala, color)',
      code: [
        '// ============================================================================',
        '// Librería Estándar de Lili Code: datos.lili',
        '// Uso: importar "datos"',
        '// ============================================================================',
        '',
        'procedimiento guardar_numero(tabla, clave, valor)',
        '  db_guardar(tabla + "", clave + "", a_texto(valor * 1))',
        'fin',
        '',
        'función obtener_numero(tabla, clave, defecto)',
        '  t = tabla + ""',
        '  c = clave + ""',
        '  si db_existe(t, c)',
        '    devolver a_numero(db_obtener(t, c))',
        '  fin',
        '  devolver defecto * 1',
        'fin',
        '',
        'función incrementar_contador(tabla, clave, paso)',
        '  t = tabla + ""',
        '  c = clave + ""',
        '  actual = obtener_numero(t, c, 0)',
        '  nuevo = actual + (paso * 1)',
        '  db_guardar(t, c, a_texto(nuevo))',
        '  devolver nuevo',
        'fin',
        '',
        'procedimiento reiniciar_contador(tabla, clave)',
        '  db_guardar(tabla + "", clave + "", "0")',
        'fin',
        '',
        'procedimiento guardar_si_no_existe(tabla, clave, valor)',
        '  t = tabla + ""',
        '  c = clave + ""',
        '  si no db_existe(t, c)',
        '    db_guardar(t, c, valor + "")',
        '  fin',
        'fin',
        '',
        'procedimiento dibujar_barra_dato(pos_x, pos_y, valor, escala, color_barra)',
        '  bx = pos_x * 1',
        '  by = pos_y * 1',
        '  altura = maximo(0, (valor * 1) * (escala * 1))',
        '  ancho_barra = 26',
        '',
        '  color(color_barra + "")',
        '  grosor_lapiz 3',
        '  levantar_lapiz',
        '  ir_a(bx, by)',
        '  bajar_lapiz',
        '  ir_a(bx + ancho_barra, by)',
        '  ir_a(bx + ancho_barra, by + altura)',
        '  ir_a(bx, by + altura)',
        '  ir_a(bx, by)',
        'fin'
      ].join('\n')
    }
  ];

  const exported = { STANDARD_LIBRARIES };
  LiliCode.Libraries = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/compiler/index.js] --- */
/**
 * ============================================================================
 * LILI CODE — Fachada Principal del Compilador y Enlazador de Librerías (index.js)
 * ============================================================================
 * Orquesta el flujo completo de compilación:
 *   Código Fuente (.lili) + Librerías (.lili)
 *     -> Lexer -> Parser -> Enlazador AST de Librerías -> Validación Semántica
 *     -> Generadores independientes (JavaScript, Python, PHP y C)
 *
 * Nunca usa "buscar y reemplazar": cada lenguaje destino se construye
 * recorriendo el mismo AST validado, conservando el `lineMap` exacto del
 * archivo principal del estudiante.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { LiliError, normalizarClave } = LiliCode.Errors || require('./errors.js');
  const { tokenizar } = LiliCode.Lexer || require('./lexer.js');
  const { parsear, validarSemantica } = LiliCode.Parser || require('./parser.js');
  const { NodeType, AST } = LiliCode.AST || require('./ast.js');
  const { generarJS } = (LiliCode.Generators && LiliCode.Generators.JS) || require('./generators/js.js');

  function obtenerLibreriasEstandar() {
    if (LiliCode.Libraries && Array.isArray(LiliCode.Libraries.STANDARD_LIBRARIES)) {
      return LiliCode.Libraries.STANDARD_LIBRARIES;
    }
    if (typeof require === 'function') {
      try {
        const mod = require('../examples/libraries.js');
        if (mod && Array.isArray(mod.STANDARD_LIBRARIES)) return mod.STANDARD_LIBRARIES;
      } catch (_) {}
    }
    return [];
  }

  /**
   * Normaliza un nombre o ruta de librería para comparaciones tolerantes:
   *  - "./libs/Geometría.lili" -> "geometria"
   *  - "geometria.lili" -> "geometria"
   *  - "geometria" -> "geometria"
   * @param {string} rawName
   * @returns {string}
   */
  function normalizarNombreLibreria(rawName) {
    if (typeof rawName !== 'string') return '';
    const clean = rawName.trim().replace(/\\/g, '/');
    const parts = clean.split('/');
    let base = parts[parts.length - 1] || '';
    base = base.replace(/\.lili$/i, '');
    return normalizarClave(base);
  }

  /**
   * Normaliza la colección `options.libraries` aceptando Array u Objeto `{ nombre: codigo }`.
   * @param {Array|Object|null} libsInput
   * @returns {Array<{name: string, code: string, enabled: boolean, autoInclude: boolean}>}
   */
  function normalizarListaLibrerias(libsInput) {
    if (!libsInput) return [];
    if (Array.isArray(libsInput)) {
      return libsInput
        .filter(item => item && typeof item.name === 'string' && typeof item.code === 'string')
        .map(item => ({
          name: item.name.trim(),
          code: item.code,
          enabled: item.enabled !== false,
          autoInclude: item.autoInclude !== false
        }));
    }
    if (typeof libsInput === 'object') {
      return Object.entries(libsInput)
        .filter(([, val]) => typeof val === 'string' || (val && typeof val.code === 'string'))
        .map(([k, val]) => {
          if (typeof val === 'string') {
            return { name: k.trim(), code: val, enabled: true, autoInclude: false };
          }
          return {
            name: (val.name || k).trim(),
            code: val.code,
            enabled: val.enabled !== false,
            autoInclude: val.autoInclude !== false
          };
        });
    }
    return [];
  }

  /**
   * Busca una librería por ruta o nombre entre las librerías provistas y las estándar.
   * @param {string} importPath
   * @param {Array} userLibs
   * @returns {{ key: string, name: string, code: string }|null}
   */
  function resolverLibreria(importPath, userLibs = []) {
    const targetPathNorm = normalizarClave(String(importPath || '').trim().replace(/\\/g, '/').replace(/^\.\//, ''));
    const targetBaseKey = normalizarNombreLibreria(importPath);
    if (!targetBaseKey) return null;

    // 1. Prioridad a librerías del usuario / proyecto (coincidencia de ruta exacta primero, luego nombre base)
    for (const lib of userLibs) {
      const libPathNorm = normalizarClave(lib.name.replace(/\\/g, '/').replace(/^\.\//, ''));
      if (libPathNorm === targetPathNorm) {
        return { key: `user:${libPathNorm}`, name: lib.name, code: lib.code };
      }
    }
    for (const lib of userLibs) {
      if (normalizarNombreLibreria(lib.name) === targetBaseKey) {
        return { key: `base:${targetBaseKey}`, name: lib.name, code: lib.code };
      }
    }

    // 2. Librerías estándar incluidas en Lili Code
    const stdLibs = obtenerLibreriasEstandar();
    for (const std of stdLibs) {
      if (normalizarNombreLibreria(std.name) === targetBaseKey || normalizarClave(std.id) === targetBaseKey) {
        return { key: `base:${targetBaseKey}`, name: std.name, code: std.code };
      }
    }

    return null;
  }

  /**
   * Marca recursivamente todos los nodos AST provenientes de una librería para:
   *  - Mantener `line = 0` de modo que `CodeEmitter` no altere el `lineMap` del estudiante.
   *  - Conservar `libraryName`, `libraryLine` y `librarySourceLine` para diagnósticos claros.
   */
  function etiquetarNodosLibreria(node, libName, libLines, importedAtLine) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) etiquetarNodosLibreria(item, libName, libLines, importedAtLine);
      return;
    }

    if (typeof node.line === 'number' && node.line >= 1) {
      node.libraryName = libName;
      node.libraryLine = node.line;
      node.librarySourceLine = libLines[node.line - 1] || '';
      node.importedAtLine = importedAtLine || 1;
      node.line = 0;
    }
    if (typeof node.endLine === 'number') node.endLine = 0;
    if (typeof node.elseLine === 'number') node.elseLine = 0;

    for (const key of Object.keys(node)) {
      if (key === 'libraryName' || key === 'librarySourceLine') continue;
      const val = node[key];
      if (val && typeof val === 'object') {
        etiquetarNodosLibreria(val, libName, libLines, importedAtLine);
      }
    }
  }

  /**
   * Extrae todas las rutas declaradas con `importar "..."` en un código fuente `.lili`.
   * Útil para que el intérprete web (`lili.js`) descargue librerías externas vía `fetch`
   * antes de compilar.
   * @param {string} source
   * @returns {string[]}
   */
  function extraerImports(source) {
    try {
      const tokens = tokenizar(source);
      const ast = parsear(tokens, source, { skipValidation: true });
      return ast.body
        .filter(n => n.type === NodeType.ImportStmt)
        .map(n => n.path);
    } catch (_) {
      // Respaldo tolerante por expresión regular si hay un error de sintaxis más abajo en el archivo
      const encontrados = [];
      const regex = /^\s*importar\s+["'“]([^"'”\r\n]+)["'”]/gm;
      let m;
      while ((m = regex.exec(String(source || ''))) !== null) {
        if (m[1] && m[1].trim()) encontrados.push(m[1].trim());
      }
      return encontrados;
    }
  }

  /**
   * Enlaza en el AST principal las librerías adjuntas y las solicitadas con `importar`.
   */
  function enlazarLibrerias(mainAST, mainSource, options = {}) {
    const userLibs = normalizarListaLibrerias(options.libraries);
    const loadedKeys = new Set();
    const importingStack = [];
    const linkedFunctions = [];
    const linkedInitStmts = [];
    const usedLibraries = [];

    function procesarLibreria(resolved, importedAtLine) {
      if (loadedKeys.has(resolved.key)) return;

      if (importingStack.includes(resolved.key)) {
        throw new LiliError({
          stage: 'semantica',
          line: importedAtLine || 1,
          title: `Importación circular en la librería "${resolved.name}"`,
          message: `La librería "${resolved.name}" se importa a sí misma directa o indirectamente.`,
          suggestion: 'Revisa las líneas "importar" dentro de tus librerías para que no formen un ciclo.'
        }).attachSource(mainSource);
      }

      importingStack.push(resolved.key);
      let libAST;
      try {
        const libTokens = tokenizar(resolved.code);
        libAST = parsear(libTokens, resolved.code, { skipValidation: true });
      } catch (err) {
        importingStack.pop();
        if (err && err.isLiliError) {
          err.attachSource(resolved.code);
          throw new LiliError({
            stage: err.stage,
            line: importedAtLine || 1,
            libraryName: resolved.name,
            libraryLine: err.line,
            sourceLine: err.sourceLine,
            title: `Error en la librería "${resolved.name}" (línea ${err.line}): ${err.title}`,
            message: err.detail,
            suggestion: err.suggestion,
            teacherTip: err.teacherTip
          });
        }
        throw err;
      }

      const libLines = String(resolved.code || '').split(/\r?\n/);

      // Resolver primero cualquier `importar` anidado dentro de la propia librería
      for (const stmt of libAST.body) {
        if (stmt.type === NodeType.ImportStmt) {
          const subResolved = resolverLibreria(stmt.path, userLibs);
          if (!subResolved) {
            importingStack.pop();
            throw crearErrorLibreriaNoEncontrada(stmt.path, importedAtLine || 1, mainSource, resolved.name);
          }
          procesarLibreria(subResolved, importedAtLine || 1);
        }
      }

      loadedKeys.add(resolved.key);
      usedLibraries.push(resolved.name);

      for (const stmt of libAST.body) {
        if (stmt.type === NodeType.ImportStmt) continue;
        etiquetarNodosLibreria(stmt, resolved.name, libLines, importedAtLine || 1);
        if (stmt.type === NodeType.FunctionDecl) {
          linkedFunctions.push(stmt);
        } else {
          linkedInitStmts.push(stmt);
        }
      }

      importingStack.pop();
    }

    function crearErrorLibreriaNoEncontrada(importPath, line, sourceForAttach, fromLibName = null) {
      const stdNames = obtenerLibreriasEstandar().map(s => `"${s.id}"`).join(', ');
      const origenTxt = fromLibName ? ` (requerida por la librería "${fromLibName}")` : '';
      return new LiliError({
        stage: 'semantica',
        line,
        title: `No se encontró la librería "${importPath}"`,
        message: `En la línea ${line} pediste importar "${importPath}"${origenTxt}, pero esa librería no está cargada ni adjunta al proyecto.`,
        suggestion: stdNames
          ? `Adjunta el archivo "${importPath}" desde el botón "📦 Librerías" o usa una de las librerías estándar incluidas: ${stdNames}.`
          : `Adjunta el archivo "${importPath}" desde el botón "📦 Librerías" o verifica que esté en la misma carpeta.`
      }).attachSource(sourceForAttach);
    }

    // 1. Auto-incluir librerías adjuntas activas (panel "Librerías" del traductor o `data-libs` en HTML)
    for (const lib of userLibs) {
      if (lib.enabled && lib.autoInclude) {
        const key = `base:${normalizarNombreLibreria(lib.name) || normalizarClave(lib.name)}`;
        procesarLibreria({ key, name: lib.name, code: lib.code }, 1);
      }
    }

    // 2. Procesar sentencias `importar "..."` explícitas del programa principal
    const mainCleanBody = [];
    for (const stmt of mainAST.body) {
      if (stmt.type === NodeType.ImportStmt) {
        const resolved = resolverLibreria(stmt.path, userLibs);
        if (!resolved) {
          throw crearErrorLibreriaNoEncontrada(stmt.path, stmt.line, mainSource);
        }
        procesarLibreria(resolved, stmt.line);
      } else {
        mainCleanBody.push(stmt);
      }
    }

    // 3. Construir AST combinado: Funciones de librería + Funciones del alumno + Init librería + Código principal
    const mainFuncs = mainCleanBody.filter(n => n.type === NodeType.FunctionDecl);
    const mainStmts = mainCleanBody.filter(n => n.type !== NodeType.FunctionDecl);

    const combinedBody = [
      ...linkedFunctions,
      ...mainFuncs,
      ...linkedInitStmts,
      ...mainStmts
    ];

    return {
      ast: AST.Program(combinedBody, 1),
      usedLibraries
    };
  }

  /**
   * Compila un programa en Lili Code hacia todos los generadores registrados.
   * @param {string} source - Código fuente en español
   * @param {Object} [options]
   * @param {Array|Object} [options.libraries] - Librerías `.lili` disponibles o adjuntas
   * @returns {{
   *   ok: boolean,
   *   tokens?: Array,
   *   ast?: Object,
   *   targets?: Object,
   *   workerCode?: string,
   *   usedLibraries?: string[],
   *   error?: LiliError
   * }}
   */
  function compilar(source, options = {}) {
    try {
      const tokens = tokenizar(source);
      const rawAst = parsear(tokens, source, { skipValidation: true });
      const { ast, usedLibraries } = enlazarLibrerias(rawAst, source, options);

      validarSemantica(ast, source);

      const targets = {};

      // 1. JavaScript (siempre disponible desde Etapa 1)
      targets.js = generarJS(ast, { mode: 'display' });
      const workerBundle = generarJS(ast, { mode: 'worker' });

      // 2. Python (Etapa 2: si el generador está cargado)
      let genPy = LiliCode.Generators && LiliCode.Generators.Python;
      if (!genPy && typeof require === 'function') {
        try { genPy = require('./generators/python.js'); } catch (_) {}
      }
      if (genPy && typeof genPy.generarPython === 'function') {
        targets.python = genPy.generarPython(ast, options);
      }

      // 3. PHP (Etapa 3: si el generador está cargado)
      let genPhp = LiliCode.Generators && LiliCode.Generators.PHP;
      if (!genPhp && typeof require === 'function') {
        try { genPhp = require('./generators/php.js'); } catch (_) {}
      }
      if (genPhp && typeof genPhp.generarPHP === 'function') {
        targets.php = genPhp.generarPHP(ast, options);
      }

      // 4. C (Etapa 4: con inferencia de tipos estricta; puede tener un error exclusivo de C sin romper JS/Python/PHP)
      let genC = LiliCode.Generators && LiliCode.Generators.C;
      if (!genC && typeof require === 'function') {
        try { genC = require('./generators/c.js'); } catch (_) {}
      }
      if (genC && typeof genC.generarC === 'function') {
        try {
          targets.c = genC.generarC(ast, { ...options, source });
        } catch (cErr) {
          if (cErr && cErr.isLiliError) {
            cErr.attachSource(source);
            targets.c = {
              code: '',
              error: cErr,
              lineMap: { liliToTarget: {}, targetToLili: {}, userCodeStartLine: 1 }
            };
          } else {
            throw cErr;
          }
        }
      }

      return {
        ok: true,
        tokens,
        ast,
        targets,
        workerCode: workerBundle.code,
        usedLibraries
      };
    } catch (err) {
      if (err && err.isLiliError) {
        if (!err.libraryName) {
          err.attachSource(source);
        }
        return { ok: false, error: err };
      }
      const wrapped = new LiliError({
        stage: 'sintaxis',
        line: 1,
        title: 'Error inesperado al analizar el programa',
        message: err && err.message ? err.message : String(err),
        suggestion: 'Revisa las últimas líneas modificadas.'
      }).attachSource(source);
      return { ok: false, error: wrapped };
    }
  }

  const exported = {
    compilar,
    extraerImports,
    resolverLibreria,
    normalizarNombreLibreria,
    obtenerLibreriasEstandar
  };
  LiliCode.Compiler = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/lilidb.js] --- */
/**
 * ============================================================================
 * LILI CODE — Motor de Base de Datos Educativo "LiliDB" (runtime/lilidb.js)
 * ============================================================================
 * Motor tabular simple (Tabla -> Clave -> Valor) diseñado para estudiantes:
 *  - Funciona 100% local en el navegador sin servidor ni internet.
 *  - Persiste automáticamente en `localStorage` para que los puntajes, agendas
 *    y proyectos conserven sus datos al cerrar y volver a abrir `index.html`.
 *  - Notifica cambios en tiempo real al Inspector Visual de Base de Datos.
 *  - Permite importar/exportar toda la base de datos en formato `.json`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const STORAGE_KEY = 'lilicode_db_v1';

  class LiliDBEngine {
    constructor() {
      /** @type {Object<string, Object<string, string>>} */
      this.tables = {};
      this.listeners = new Set();
      this._load();
    }

    _load() {
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              this.tables = this._sanitize(parsed);
            }
          }
        }
      } catch (_) {
        // Si el navegador bloquea localStorage en modo privado estricto, opera en memoria
        this.tables = {};
      }
    }

    _sanitize(obj) {
      const clean = {};
      if (!obj || typeof obj !== 'object') return clean;
      for (const [tName, rows] of Object.entries(obj)) {
        if (rows && typeof rows === 'object' && !Array.isArray(rows)) {
          clean[String(tName)] = {};
          for (const [k, v] of Object.entries(rows)) {
            clean[String(tName)][String(k)] = String(v);
          }
        }
      }
      return clean;
    }

    _save() {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tables));
        }
      } catch (_) {}
      this._notify();
    }

    _notify() {
      const snap = this.getSnapshot();
      for (const fn of this.listeners) {
        try { fn(snap); } catch (_) {}
      }
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    getSnapshot() {
      return JSON.parse(JSON.stringify(this.tables));
    }

    replaceAll(newTables) {
      this.tables = this._sanitize(newTables);
      this._save();
    }

    crearTabla(tabla) {
      const t = String(tabla).trim();
      if (!t) return;
      if (!this.tables[t]) {
        this.tables[t] = {};
        this._save();
      }
    }

    guardar(tabla, clave, valor) {
      const t = String(tabla);
      const k = String(clave);
      const v = String(valor);
      if (!this.tables[t]) this.tables[t] = {};
      this.tables[t][k] = v;
      this._save();
    }

    obtener(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      if (this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k)) {
        return this.tables[t][k];
      }
      return '';
    }

    existe(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      return Boolean(this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k));
    }

    contar(tabla) {
      const t = String(tabla);
      return this.tables[t] ? Object.keys(this.tables[t]).length : 0;
    }

    borrar(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      if (this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k)) {
        delete this.tables[t][k];
        this._save();
      }
    }

    limpiarTabla(tabla) {
      const t = String(tabla);
      this.tables[t] = {};
      this._save();
    }

    eliminarTabla(tabla) {
      const t = String(tabla);
      if (this.tables[t]) {
        delete this.tables[t];
        this._save();
      }
    }

    limpiarTodo() {
      this.tables = {};
      this._save();
    }

    getTableNames() {
      return Object.keys(this.tables).sort();
    }
  }

  const exported = { LiliDBEngine };
  LiliCode.LiliDB = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/turtle-canvas.js] --- */
/**
 * ============================================================================
 * LILI CODE — Renderizador Gráfico de Tortuga en HTML5 Canvas (turtle-canvas.js)
 * ============================================================================
 * Sistema de coordenadas cartesiano educativo:
 *  - (0, 0) es el centro exacto del lienzo.
 *  - +X apunta a la derecha; +Y apunta hacia arriba (igual que en clase de
 *    matemáticas y que el módulo `turtle` estándar de Python).
 *  - Ángulo inicial: 0° (mirando hacia la derecha).
 *  - `girar_derecha(grados)` rota en sentido horario; `girar_izquierda` antihorario.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { resolverColor } = LiliCode.Builtins || { resolverColor: c => c };

  class TurtleCanvas {
    /**
     * @param {HTMLCanvasElement} canvas
     */
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.showGrid = true;
      this.showTurtle = true;
      this.logicalWidth = 500;
      this.logicalHeight = 380;
      this.segments = []; // Array<{x1, y1, x2, y2, color, width}>
      this.paws = [];     // Array<{x, y, angleDeg, color}>
      this.bubbles = [];  // Array<{x, y, text}>
      this.reset();
    }

    reset() {
      this.x = 0;
      this.y = 0;
      this.angleDeg = 0; // 0° = derecha (+X), crece en sentido antihorario matemático
      this.penDown = true;
      this.penColor = '#2563eb';
      this.penWidth = 2.5;
      this.segments = [];
      this.paws = [];
      this.bubbles = [];
      this.render();
    }

    setGrid(enabled) {
      this.showGrid = Boolean(enabled);
      this.render();
    }

    resizeToContainer() {
      if (!this.canvas || !this.canvas.parentElement) return;
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      const dpr = (typeof window !== 'undefined' && window.devicePixelRatio) || 1;

      this.logicalWidth = w;
      this.logicalHeight = h;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    _toScreen(x, y) {
      return {
        sx: this.logicalWidth / 2 + x,
        sy: this.logicalHeight / 2 - y
      };
    }

    applyCommand(cmd, args) {
      switch (cmd) {
        case 'avanzar':
          this._move(Number(args[0]) || 0);
          break;
        case 'retroceder':
          this._move(-(Number(args[0]) || 0));
          break;
        case 'girar_derecha':
          this.angleDeg -= Number(args[0]) || 0;
          break;
        case 'girar_izquierda':
          this.angleDeg += Number(args[0]) || 0;
          break;
        case 'saltar': {
          const steps = Number(args[0]) || 0;
          const rad = (this.angleDeg * Math.PI) / 180;
          this.x += Math.cos(rad) * steps;
          this.y += Math.sin(rad) * steps;
          this.paws.push({ x: this.x, y: this.y, angleDeg: this.angleDeg, color: this.penColor });
          if (this.paws.length > 40) this.paws.shift();
          break;
        }
        case 'ladrar': {
          const raw = (args && args.length > 0 && String(args[0]).trim().length > 0)
            ? String(args[0])
            : '¡Guau!';
          this.bubbles.push({ x: this.x, y: this.y, text: raw.slice(0, 60) });
          if (this.bubbles.length > 10) this.bubbles.shift();
          break;
        }
        case 'color':
          this.penColor = resolverColor(String(args[0] || 'negro'));
          break;
        case 'grosor_lapiz':
          this.penWidth = Math.max(0.5, Math.min(40, Number(args[0]) || 2));
          break;
        case 'levantar_lapiz':
          this.penDown = false;
          break;
        case 'bajar_lapiz':
          this.penDown = true;
          break;
        case 'ir_a': {
          const nx = Number(args[0]) || 0;
          const ny = Number(args[1]) || 0;
          if (this.penDown) {
            this.segments.push({
              x1: this.x,
              y1: this.y,
              x2: nx,
              y2: ny,
              color: this.penColor,
              width: this.penWidth
            });
          }
          this.x = nx;
          this.y = ny;
          break;
        }
        case 'limpiar_lienzo':
          this.x = 0;
          this.y = 0;
          this.angleDeg = 0;
          this.segments = [];
          this.paws = [];
          this.bubbles = [];
          break;
      }
    }

    _move(steps) {
      const rad = (this.angleDeg * Math.PI) / 180;
      const nx = this.x + Math.cos(rad) * steps;
      const ny = this.y + Math.sin(rad) * steps;
      if (this.penDown) {
        this.segments.push({
          x1: this.x,
          y1: this.y,
          x2: nx,
          y2: ny,
          color: this.penColor,
          width: this.penWidth
        });
      }
      this.x = nx;
      this.y = ny;
    }

    render() {
      const ctx = this.ctx;
      const w = this.logicalWidth;
      const h = this.logicalHeight;

      ctx.clearRect(0, 0, w, h);

      // Fondo blanco limpio
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      // Cuadrícula cartesiana didáctica opcional
      if (this.showGrid) {
        const cx = w / 2;
        const cy = h / 2;
        const step = 50;

        ctx.strokeStyle = '#f1f5f9';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = cx % step; x < w; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = cy % step; y < h; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();

        // Ejes X e Y suaves
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, h);
        ctx.stroke();
      }

      // Dibujar todos los trazos acumulados
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const seg of this.segments) {
        const p1 = this._toScreen(seg.x1, seg.y1);
        const p2 = this._toScreen(seg.x2, seg.y2);
        ctx.strokeStyle = seg.color;
        ctx.lineWidth = seg.width;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      // Huellas sutiles dejadas al usar `saltar`
      for (const paw of this.paws) {
        const pt = this._toScreen(paw.x, paw.y);
        const rad = (-paw.angleDeg * Math.PI) / 180;
        ctx.save();
        ctx.translate(pt.sx, pt.sy);
        ctx.rotate(rad);
        ctx.fillStyle = 'rgba(180, 83, 9, 0.25)';
        ctx.beginPath();
        ctx.arc(-2, 0, 2.6, 0, Math.PI * 2);
        ctx.arc(2.2, -2.5, 1.3, 0, Math.PI * 2);
        ctx.arc(3.0, 0, 1.3, 0, Math.PI * 2);
        ctx.arc(2.2, 2.5, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Dibujar a Lili en su posición y orientación actual (0° apunta a +X)
      if (this.showTurtle) {
        const pos = this._toScreen(this.x, this.y);
        const screenRad = (-this.angleDeg * Math.PI) / 180;

        ctx.save();
        ctx.translate(pos.sx, pos.sy);
        ctx.rotate(screenRad);

        // Anillo indicador del lápiz / collar (sólido si dibuja, punteado si lápiz arriba)
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        if (this.penDown) {
          ctx.strokeStyle = this.penColor;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        } else {
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // Orejas caídas de Lili (a izquierda y derecha respecto al avance +X)
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.ellipse(-2.5, -7.8, 4.4, 2.7, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-2.5, 7.8, 4.4, 2.7, 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Cabeza dorada y hocico apuntando hacia adelante (+X)
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(-0.5, 0, 7.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.ellipse(5.2, 0, 4.6, 3.6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ojos mirando al frente
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(2.2, -3.0, 1.3, 0, Math.PI * 2);
        ctx.arc(2.2, 3.0, 1.3, 0, Math.PI * 2);
        ctx.fill();

        // Nariz en la punta exacta (+10, 0) para marcar dirección matemática precisa
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(9.4, 0, 1.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Globos de diálogo emitidos con `ladrar`
      if (this.bubbles.length > 0) {
        ctx.save();
        ctx.font = '600 12px system-ui, -apple-system, "Segoe UI", sans-serif';
        for (const b of this.bubbles) {
          const pos = this._toScreen(b.x, b.y);
          const label = `🐾 ${b.text}`;
          const padX = 8;
          const boxH = 22;
          const textW = ctx.measureText(label).width;
          const boxW = textW + padX * 2;
          const bx = Math.max(4, Math.min(w - boxW - 4, pos.sx - boxW / 2));
          const by = Math.max(4, pos.sy - 18 - boxH);

          ctx.fillStyle = '#fffbeb';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(bx, by, boxW, boxH, 8);
          } else {
            ctx.rect(bx, by, boxW, boxH);
          }
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#78350f';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, bx + padX, by + boxH / 2 + 0.5);
        }
        ctx.restore();
      }
    }
  }

  const exported = { TurtleCanvas };
  LiliCode.TurtleCanvas = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/worker-runner.js] --- */
/**
 * ============================================================================
 * LILI CODE — Ejecutor Aislado en Web Worker (runtime/worker-runner.js)
 * ============================================================================
 * Ejecuta el código JavaScript generado por Lili Code dentro de un Web Worker
 * aislado creado desde un `Blob` en memoria:
 *  - Funciona 100% sin servidor al abrir `index.html` directamente (`file://`).
 *  - Protege al navegador contra bucles infinitos mediante un contador de pasos
 *    (`MAX_STEPS`) y mediante cancelación inmediata con `worker.terminate()`.
 *  - Permite preguntas interactivas (`preguntar`) sin bloquear la pantalla.
 *  - Sincroniza comandos de Tortuga y cambios de Base de Datos (`LiliDB`).
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const DEFAULT_MAX_STEPS = 150000;

  class WorkerRunner {
    constructor() {
      this.worker = null;
      this.blobUrl = null;
      this.running = false;
    }

    /**
     * Detiene inmediatamente la ejecución activa en el Web Worker.
     */
    stop() {
      if (this.worker) {
        this.worker.terminate();
        this.worker = null;
      }
      if (this.blobUrl) {
        URL.revokeObjectURL(this.blobUrl);
        this.blobUrl = null;
      }
      this.running = false;
    }

    /**
     * Envía al Worker la respuesta escrita por el estudiante en `preguntar`.
     * @param {string} answer
     */
    sendAnswer(answer) {
      if (this.worker && this.running) {
        this.worker.postMessage({ type: 'answer', value: String(answer) });
      }
    }

    /**
     * Ejecuta el código instrumentado dentro de un Web Worker nuevo.
     * @param {Object} opts
     * @param {string} opts.workerCode - Código JS generado en modo `worker`
     * @param {Object} opts.dbSnapshot - Estado inicial de las tablas de LiliDB
     * @param {number} [opts.maxSteps] - Límite de pasos contra bucles infinitos
     * @param {Function} opts.onPrint - `(text) => void`
     * @param {Function} opts.onClearConsole - `() => void`
     * @param {Function} opts.onTurtleBatch - `(commands) => void`
     * @param {Function} opts.onDbMutation - `(mutation) => void`
     * @param {Function} opts.onAsk - `(promptText, line) => void`
     * @param {Function} opts.onError - `(errObj) => void`
     * @param {Function} opts.onDone - `(stats) => void`
     */
    run(opts) {
      this.stop();
      this.running = true;

      const maxSteps = opts.maxSteps || DEFAULT_MAX_STEPS;
      const initialDbJson = JSON.stringify(opts.dbSnapshot || {})
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');

      const workerSource = `
"use strict";

let __steps = 0;
const __MAX_STEPS = ${Number(maxSteps)};
let __pendingAskResolve = null;
let __turtleBuffer = [];
let __lastFlush = Date.now();
const __tablas = ${initialDbJson};

function __flushTurtle() {
  if (__turtleBuffer.length > 0) {
    self.postMessage({ type: "turtle_batch", commands: __turtleBuffer });
    __turtleBuffer = [];
    __lastFlush = Date.now();
  }
}

self.onmessage = function(ev) {
  const msg = ev.data;
  if (msg && msg.type === "answer" && __pendingAskResolve) {
    const resolve = __pendingAskResolve;
    __pendingAskResolve = null;
    resolve(msg.value);
  }
};

const __rt = {
  step(line) {
    __steps++;
    if (__steps > __MAX_STEPS) {
      __flushTurtle();
      const err = new Error("BUCLE_INFINITO");
      err.__isInfiniteLoop = true;
      err.__line = line || 1;
      throw err;
    }
    if (__turtleBuffer.length >= 250 || (Date.now() - __lastFlush > 24 && __turtleBuffer.length > 0)) {
      __flushTurtle();
    }
  },

  texto(v) {
    if (typeof v === "boolean") return v ? "verdadero" : "falso";
    if (typeof v === "number") {
      if (!Number.isFinite(v)) return "0";
      return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
    }
    return v === null || v === undefined ? "" : String(v);
  },

  esTextoNumerico(v) {
    return typeof v === "string" && /^[+-]?\\d+(?:[.,]\\d+)?$/.test(v.trim());
  },

  sumar(a, b, linea) {
    if (typeof a === "string" || typeof b === "string") {
      const res = __rt.texto(a) + __rt.texto(b);
      if ((__rt.esTextoNumerico(a) && typeof b === "number") || (__rt.esTextoNumerico(b) && typeof a === "number")) {
        self.postMessage({
          type: "hint",
          line: linea || 1,
          text: 'Pista (línea ' + (linea || 1) + '): "+" unió texto con número y dio "' + res + '". Si querías sumarlos, usa a_numero(...).'
        });
      }
      return res;
    }
    return Number(a) + Number(b);
  },

  num(v, op, linea) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const s = v.trim().replace(",", ".");
      if (s !== "" && Number.isFinite(Number(s))) return Number(s);
      const err = new Error('No se puede usar "' + op + '" con el texto "' + v + '" porque no es un número.');
      err.__isLiliRuntime = true;
      err.__line = linea || 1;
      err.__title = 'Operación matemática con texto no numérico';
      err.__detail = 'En la línea ' + (linea || 1) + ' intentaste usar "' + op + '" con el texto "' + v + '", pero solo se puede calcular con números.';
      err.__suggestion = 'Revisa el valor o conviértelo con a_numero(...) si vino de "preguntar" o "db_obtener".';
      throw err;
    }
    const err = new Error('La operación "' + op + '" necesita números.');
    err.__isLiliRuntime = true;
    err.__line = linea || 1;
    err.__title = 'La operación "' + op + '" necesita números';
    err.__detail = 'En la línea ' + (linea || 1) + ' intentaste calcular "' + op + '" con un valor que no es un número.';
    err.__suggestion = 'Asegúrate de usar números en ambos lados de "' + op + '".';
    throw err;
  },

  operar(op, a, b, linea) {
    const na = __rt.num(a, op, linea);
    if (op === "neg") return -na;
    const nb = __rt.num(b, op, linea);
    if (op === "-") return na - nb;
    if (op === "*") return na * nb;
    if (op === "/") {
      if (nb === 0) {
        const err = new Error("No se puede dividir por cero.");
        err.__isLiliRuntime = true;
        err.__line = linea || 1;
        err.__title = "No se puede dividir por cero";
        err.__detail = "En la línea " + (linea || 1) + " intentaste dividir entre 0, lo cual no tiene resultado en matemáticas.";
        err.__suggestion = "Antes de dividir, revisa con un 'si divisor != 0' que el divisor no sea 0.";
        throw err;
      }
      return na / nb;
    }
    if (op === "%") {
      if (nb === 0) {
        const err = new Error("No se puede calcular el residuo (%) dividiendo por cero.");
        err.__isLiliRuntime = true;
        err.__line = linea || 1;
        err.__title = "No se puede calcular el residuo (%) dividiendo por cero";
        err.__detail = "En la línea " + (linea || 1) + " intentaste calcular el residuo (%) dividiendo entre 0.";
        err.__suggestion = "Asegúrate de que el número después de '%' no sea 0.";
        throw err;
      }
      return na % nb;
    }
    return 0;
  },

  a_numero(v, linea) {
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "boolean") return v ? 1 : 0;
    const s = String(v === null || v === undefined ? "" : v).trim().replace(",", ".");
    const n = Number(s);
    if (s !== "" && Number.isFinite(n)) return n;
    const err = new Error('No se puede convertir "' + v + '" a número.');
    err.__isLiliRuntime = true;
    err.__line = linea || 1;
    err.__title = 'No se puede convertir "' + v + '" a número';
    err.__detail = 'En la línea ' + (linea || 1) + ' intentaste usar a_numero(...) con el texto "' + v + '", pero no es un número válido.';
    err.__suggestion = 'Escribe un número válido (por ejemplo 12 o 3.5) antes de convertirlo con a_numero(...).';
    throw err;
  },

  azar(a, b) {
    let min = Math.ceil(Number(a));
    let max = Math.floor(Number(b));
    if (min > max) { const tmp = min; min = max; max = tmp; }
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  mostrar(v) {
    __flushTurtle();
    self.postMessage({ type: "print", text: __rt.texto(v) });
  },

  preguntar(promptVal, line) {
    __flushTurtle();
    return new Promise((resolve) => {
      __pendingAskResolve = resolve;
      self.postMessage({ type: "ask", prompt: __rt.texto(promptVal), line: line || 1 });
    });
  },

  esperar(seg) {
    __flushTurtle();
    const ms = Math.max(0, Math.min(30000, (Number(seg) || 0) * 1000));
    return new Promise((resolve) => setTimeout(resolve, ms));
  },

  db_obtener(t, k) {
    t = __rt.texto(t); k = __rt.texto(k);
    return (__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k)) ? __tablas[t][k] : "";
  },

  db_existe(t, k) {
    t = __rt.texto(t); k = __rt.texto(k);
    return Boolean(__tablas[t] && Object.prototype.hasOwnProperty.call(__tablas[t], k));
  },

  db_contar(t) {
    t = __rt.texto(t);
    return __tablas[t] ? Object.keys(__tablas[t]).length : 0;
  },

  cmd(name, args, line) {
    // Comandos del Lienzo de Lili
    if (
      name === "avanzar" || name === "retroceder" ||
      name === "girar_derecha" || name === "girar_izquierda" ||
      name === "saltar" || name === "ladrar" ||
      name === "color" || name === "grosor_lapiz" ||
      name === "levantar_lapiz" || name === "bajar_lapiz" ||
      name === "ir_a" || name === "limpiar_lienzo"
    ) {
      const normArgs = name === "ladrar"
        ? [args.length > 0 ? __rt.texto(args[0]) : "¡Guau!"]
        : args;
      __turtleBuffer.push({ cmd: name, args: normArgs });
      return;
    }

    if (name === "limpiar_consola") {
      self.postMessage({ type: "clear_console" });
      return;
    }

    // Procedimientos de Base de Datos LiliDB
    if (name === "db_guardar") {
      const t = __rt.texto(args[0]);
      const k = __rt.texto(args[1]);
      const v = __rt.texto(args[2]);
      if (!__tablas[t]) __tablas[t] = {};
      __tablas[t][k] = v;
      self.postMessage({ type: "db_mutation", op: "guardar", tabla: t, clave: k, valor: v });
      return;
    }
    if (name === "db_borrar") {
      const t = __rt.texto(args[0]);
      const k = __rt.texto(args[1]);
      if (__tablas[t]) delete __tablas[t][k];
      self.postMessage({ type: "db_mutation", op: "borrar", tabla: t, clave: k });
      return;
    }
    if (name === "db_limpiar") {
      const t = __rt.texto(args[0]);
      __tablas[t] = {};
      self.postMessage({ type: "db_mutation", op: "limpiar", tabla: t });
      return;
    }
    if (name === "db_mostrar") {
      const t = __rt.texto(args[0]);
      const claves = __tablas[t] ? Object.keys(__tablas[t]).sort() : [];
      __rt.mostrar("=== Tabla: " + t + " (" + claves.length + " registros) ===");
      if (claves.length === 0) {
        __rt.mostrar("(tabla vacía)");
      } else {
        for (const k of claves) {
          __rt.mostrar("- " + k + ": " + __tablas[t][k]);
        }
      }
      return;
    }
  }
};

(async () => {
  const __t0 = Date.now();
  let __currentLine = 1;
  const __origStep = __rt.step;
  __rt.step = function(line) {
    if (line) __currentLine = line;
    __origStep(line);
  };

  try {
${opts.workerCode}
    __flushTurtle();
    self.postMessage({ type: "done", steps: __steps, ms: Date.now() - __t0 });
  } catch (err) {
    __flushTurtle();
    if (err && err.__isLiliRuntime) {
      self.postMessage({
        type: "error",
        error: {
          stage: "ejecucion",
          line: err.__line || __currentLine,
          title: err.__title || "Error de ejecución",
          detail: err.__detail || err.message,
          suggestion: err.__suggestion || ("Revisa la línea " + (err.__line || __currentLine) + ".")
        }
      });
    } else if (err && err.__isInfiniteLoop) {
      self.postMessage({
        type: "error",
        error: {
          stage: "ejecucion",
          line: err.__line || __currentLine,
          title: "Se detectó un bucle que no termina nunca",
          detail: "Tu programa ejecutó más de " + __MAX_STEPS.toLocaleString("es-ES") + " pasos seguidos sin detenerse (cerca de la línea " + (err.__line || __currentLine) + "). Lili Code lo detuvo automáticamente para que la pantalla no se congele.",
          suggestion: "Si usaste 'mientras', asegúrate de modificar dentro del bucle la variable de la condición para que en algún momento deje de cumplirse."
        }
      });
    } else {
      let rawMsg = err && err.message ? err.message : String(err);
      let title = "Problema mientras corría el programa";
      let detail = rawMsg;
      let suggestion = "Revisa los valores de las variables usadas en la línea " + __currentLine + ".";

      if (/is not defined/i.test(rawMsg)) {
        const match = rawMsg.match(/^([a-zA-Z0-9_]+)\\s+is not defined/);
        const vName = match ? match[1] : "una variable";
        title = "Usaste la variable \\"" + vName + "\\" antes de darle un valor";
        detail = "En la línea " + __currentLine + " intentaste leer \\"" + vName + "\\", pero todavía no habías guardado nada en ella.";
        suggestion = "Antes de usar \\"" + vName + "\\", créala con un valor inicial, por ejemplo: " + vName + " = 0";
      } else if (/Maximum call stack size exceeded/i.test(rawMsg)) {
        title = "Una función se llamó a sí misma demasiadas veces";
        detail = "Tu función o procedimiento entró en una cadena infinita de llamadas sin condición de salida.";
        suggestion = "Agrega un 'si' que detenga las llamadas cuando llegues al caso base.";
      }

      self.postMessage({
        type: "error",
        error: {
          stage: "ejecucion",
          line: __currentLine,
          title,
          detail,
          suggestion
        }
      });
    }
  }
})();
`;

      const blob = new Blob([workerSource], { type: 'application/javascript' });
      this.blobUrl = URL.createObjectURL(blob);
      this.worker = new Worker(this.blobUrl);

      this.worker.onmessage = (ev) => {
        const msg = ev.data;
        if (!msg) return;
        switch (msg.type) {
          case 'print':
            if (opts.onPrint) opts.onPrint(msg.text);
            break;
          case 'hint':
            if (opts.onHint) opts.onHint(msg.text, msg.line);
            else if (opts.onPrint) opts.onPrint('💡 ' + msg.text);
            break;
          case 'clear_console':
            if (opts.onClearConsole) opts.onClearConsole();
            break;
          case 'turtle_batch':
            if (opts.onTurtleBatch) opts.onTurtleBatch(msg.commands);
            break;
          case 'db_mutation':
            if (opts.onDbMutation) opts.onDbMutation(msg);
            break;
          case 'ask':
            if (opts.onAsk) opts.onAsk(msg.prompt, msg.line);
            break;
          case 'error':
            this.stop();
            if (opts.onError) opts.onError(msg.error);
            break;
          case 'done':
            this.stop();
            if (opts.onDone) opts.onDone({ steps: msg.steps, ms: msg.ms });
            break;
        }
      };

      this.worker.onerror = (ev) => {
        this.stop();
        if (opts.onError) {
          opts.onError({
            stage: 'ejecucion',
            line: 1,
            title: 'Error de ejecución en el entorno aislado',
            detail: ev.message || 'Ocurrió un problema inesperado al ejecutar.',
            suggestion: 'Revisa la sintaxis de tus instrucciones e intenta nuevamente.'
          });
        }
      };
    }
  }

  const exported = { WorkerRunner, DEFAULT_MAX_STEPS };
  LiliCode.WorkerRunner = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/version-control.js] --- */
/**
 * ============================================================================
 * LILI CODE — Motor de Control de Cambios y Versiones (`version-control.js`)
 * ============================================================================
 * Proporciona un sistema educativo y 100 % local de control de versiones para
 * los programas `.lili` de estudiantes y docentes:
 *  - Historial por archivo con etiquetas secuenciales (`v1`, `v2`, `v3`...)
 *  - Puntos de guardado manuales, hitos automáticos al ejecutar sin errores
 *    y respaldos automáticos antes de restaurar, abrir archivos o cargar ejemplos
 *  - Comparador de diferencias línea por línea (algoritmo LCS)
 *  - Exportación e importación de historiales `.lili-historial.json`
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const DEFAULT_STORAGE_KEY = 'lilicode_version_history_v1';
  const DEFAULT_MAX_VERSIONS = 40;
  const MAX_LCS_CELLS = 250000;

  /**
   * Normaliza saltos de línea CRLF/CR a LF sin alterar espacios ni contenido.
   * @param {string} code
   * @returns {string}
   */
  function normalizarCodigo(code) {
    if (typeof code !== 'string') return '';
    return code.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  }

  /**
   * Divide un código fuente en líneas individuales normalizadas.
   * Un texto vacío (`""`) se representa como `[]` (0 líneas).
   * @param {string} code
   * @returns {string[]}
   */
  function dividirLineas(code) {
    const norm = normalizarCodigo(code);
    if (norm.length === 0) return [];
    return norm.split('\n');
  }

  /**
   * Calcula las diferencias línea por línea entre dos textos usando
   * optimización de prefijo/sufijo común + Subsecuencia Común Más Larga (LCS).
   *
   * @param {string} oldCode - Código base o anterior
   * @param {string} newCode - Código nuevo o comparado
   * @returns {{
   *   rows: Array<{ type: 'same'|'remove'|'add', oldLine: number|null, newLine: number|null, text: string }>,
   *   stats: { added: number, removed: number, unchanged: number, hasChanges: boolean }
   * }}
   */
  function calcularDiffLineas(oldCode, newCode) {
    const oldLines = dividirLineas(oldCode);
    const newLines = dividirLineas(newCode);

    let start = 0;
    while (
      start < oldLines.length &&
      start < newLines.length &&
      oldLines[start] === newLines[start]
    ) {
      start++;
    }

    let oldEnd = oldLines.length - 1;
    let newEnd = newLines.length - 1;
    while (
      oldEnd >= start &&
      newEnd >= start &&
      oldLines[oldEnd] === newLines[newEnd]
    ) {
      oldEnd--;
      newEnd--;
    }

    const rows = [];

    // 1. Prefijo sin cambios
    for (let i = 0; i < start; i++) {
      rows.push({
        type: 'same',
        oldLine: i + 1,
        newLine: i + 1,
        text: oldLines[i]
      });
    }

    // 2. Tramo central modificado
    const midOld = oldLines.slice(start, oldEnd + 1);
    const midNew = newLines.slice(start, newEnd + 1);
    const m = midOld.length;
    const n = midNew.length;

    if (m === 0 && n > 0) {
      for (let j = 0; j < n; j++) {
        rows.push({
          type: 'add',
          oldLine: null,
          newLine: start + j + 1,
          text: midNew[j]
        });
      }
    } else if (n === 0 && m > 0) {
      for (let i = 0; i < m; i++) {
        rows.push({
          type: 'remove',
          oldLine: start + i + 1,
          newLine: null,
          text: midOld[i]
        });
      }
    } else if (m > 0 && n > 0) {
      if (m * n <= MAX_LCS_CELLS) {
        const cols = n + 1;
        const dp = new Int32Array((m + 1) * cols);

        for (let i = m - 1; i >= 0; i--) {
          for (let j = n - 1; j >= 0; j--) {
            if (midOld[i] === midNew[j]) {
              dp[i * cols + j] = dp[(i + 1) * cols + (j + 1)] + 1;
            } else {
              const down = dp[(i + 1) * cols + j];
              const right = dp[i * cols + (j + 1)];
              dp[i * cols + j] = down >= right ? down : right;
            }
          }
        }

        let i = 0;
        let j = 0;
        while (i < m && j < n) {
          if (midOld[i] === midNew[j]) {
            rows.push({
              type: 'same',
              oldLine: start + i + 1,
              newLine: start + j + 1,
              text: midOld[i]
            });
            i++;
            j++;
          } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
            rows.push({
              type: 'remove',
              oldLine: start + i + 1,
              newLine: null,
              text: midOld[i]
            });
            i++;
          } else {
            rows.push({
              type: 'add',
              oldLine: null,
              newLine: start + j + 1,
              text: midNew[j]
            });
            j++;
          }
        }
        while (i < m) {
          rows.push({
            type: 'remove',
            oldLine: start + i + 1,
            newLine: null,
            text: midOld[i]
          });
          i++;
        }
        while (j < n) {
          rows.push({
            type: 'add',
            oldLine: null,
            newLine: start + j + 1,
            text: midNew[j]
          });
          j++;
        }
      } else {
        // Respaldo lineal para archivos extraordinariamente extensos
        for (let i = 0; i < m; i++) {
          rows.push({
            type: 'remove',
            oldLine: start + i + 1,
            newLine: null,
            text: midOld[i]
          });
        }
        for (let j = 0; j < n; j++) {
          rows.push({
            type: 'add',
            oldLine: null,
            newLine: start + j + 1,
            text: midNew[j]
          });
        }
      }
    }

    // 3. Sufijo sin cambios
    const suffixCount = oldLines.length - 1 - oldEnd;
    for (let k = 0; k < suffixCount; k++) {
      const oIdx = oldEnd + 1 + k;
      const nIdx = newEnd + 1 + k;
      rows.push({
        type: 'same',
        oldLine: oIdx + 1,
        newLine: nIdx + 1,
        text: oldLines[oIdx]
      });
    }

    let added = 0;
    let removed = 0;
    let unchanged = 0;
    for (const r of rows) {
      if (r.type === 'add') added++;
      else if (r.type === 'remove') removed++;
      else unchanged++;
    }

    return {
      rows,
      stats: {
        added,
        removed,
        unchanged,
        hasChanges: added > 0 || removed > 0
      }
    };
  }

  /**
   * Formatea una fecha ISO en español legible para estudiantes.
   * @param {string|number|Date} value
   * @param {Date} [nowRef]
   * @returns {string}
   */
  function formatearFechaVersion(value, nowRef = new Date()) {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return '';

    const pad = (n) => String(n).padStart(2, '0');
    const hhmm = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

    const esHoy =
      d.getFullYear() === nowRef.getFullYear() &&
      d.getMonth() === nowRef.getMonth() &&
      d.getDate() === nowRef.getDate();

    if (esHoy) {
      return `Hoy ${hhmm}`;
    }
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /**
   * Etiqueta legible en español para cada tipo de punto de versión.
   * @param {string} kind
   * @returns {{ badge: string, defaultMessage: string }}
   */
  function describirTipoVersion(kind) {
    switch (kind) {
      case 'inicial':
        return { badge: 'Base', defaultMessage: 'Versión inicial del programa' };
      case 'auto':
        return { badge: 'Auto • Ejecución', defaultMessage: 'Guardado automático al ejecutar sin errores' };
      case 'respaldo':
        return { badge: 'Respaldo seguro', defaultMessage: 'Respaldo automático de seguridad' };
      case 'manual':
      default:
        return { badge: 'Manual', defaultMessage: 'Punto de guardado manual' };
    }
  }

  /**
   * Almacén persistente de historial de versiones por archivo `.lili`.
   */
  class VersionHistoryStore {
    /**
     * @param {Object} [options]
     * @param {Storage|Object} [options.storage] - Adaptador compatible con `getItem`/`setItem`
     * @param {string} [options.storageKey]
     * @param {number} [options.maxVersionsPerFile]
     */
    constructor(options = {}) {
      this.storageKey = options.storageKey || DEFAULT_STORAGE_KEY;
      this.maxVersionsPerFile = Math.max(5, Number(options.maxVersionsPerFile) || DEFAULT_MAX_VERSIONS);
      this.storage = options.storage !== undefined
        ? options.storage
        : (typeof localStorage !== 'undefined' ? localStorage : null);
      this._listeners = [];
      this._state = { schemaVersion: 1, projects: {} };
      this._load();
    }

    onChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }

    _notify() {
      for (const fn of this._listeners) {
        try { fn(); } catch (_) {}
      }
    }

    _load() {
      if (!this.storage || typeof this.storage.getItem !== 'function') return;
      try {
        const raw = this.storage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.projects && typeof parsed.projects === 'object') {
          this._state = {
            schemaVersion: 1,
            projects: parsed.projects
          };
        }
      } catch (_) {}
    }

    _save() {
      if (!this.storage || typeof this.storage.setItem !== 'function') return;
      try {
        this.storage.setItem(this.storageKey, JSON.stringify(this._state));
      } catch (_) {}
    }

    /**
     * Normaliza el nombre de archivo `.lili` usado como clave de proyecto.
     * @param {string} fileName
     * @returns {{ key: string, displayName: string }}
     */
    normalizarProyecto(fileName) {
      const clean = String(fileName || 'programa.lili').trim() || 'programa.lili';
      const withExt = /\.lili$/i.test(clean) ? clean : `${clean}.lili`;
      return {
        key: withExt.toLowerCase(),
        displayName: withExt
      };
    }

    _ensureProject(fileName) {
      const { key, displayName } = this.normalizarProyecto(fileName);
      if (!this._state.projects[key]) {
        this._state.projects[key] = {
          fileName: displayName,
          nextSeq: 1,
          activeVersionId: null,
          versions: []
        };
      } else {
        this._state.projects[key].fileName = displayName;
      }
      return this._state.projects[key];
    }

    /**
     * Devuelve las versiones de un archivo ordenadas de la más reciente a la más antigua.
     * @param {string} fileName
     * @returns {Array}
     */
    listarVersiones(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return [];
      return proj.versions.slice().reverse();
    }

    /**
     * Obtiene la versión más reciente registrada para el archivo, o `null`.
     * @param {string} fileName
     * @returns {Object|null}
     */
    obtenerUltimaVersion(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions) || proj.versions.length === 0) return null;
      return proj.versions[proj.versions.length - 1];
    }

    /**
     * Obtiene la versión activa (base actual en el editor) para el archivo.
     * Si el usuario restauró una versión previa o recargó un ejemplo original,
     * devuelve esa versión activa en lugar de asumir siempre la última cronológica.
     * @param {string} fileName
     * @returns {Object|null}
     */
    obtenerVersionActiva(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions) || proj.versions.length === 0) return null;
      if (proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string') {
        return null;
      }
      if (proj.activeVersionId) {
        const found = proj.versions.find(v => v.id === proj.activeVersionId || v.label === proj.activeVersionId);
        if (found) return found;
      }
      return proj.versions[proj.versions.length - 1];
    }

    /**
     * Busca una versión específica por su `id` o etiqueta (`v1`, `v2`...).
     * @param {string} fileName
     * @param {string} idOrLabel
     * @returns {Object|null}
     */
    obtenerVersion(fileName, idOrLabel) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return null;
      return proj.versions.find(v => v.id === idOrLabel || v.label === idOrLabel) || null;
    }

    /**
     * Obtiene la versión inmediatamente anterior en orden cronológico.
     * @param {string} fileName
     * @param {string} versionId
     * @returns {Object|null}
     */
    obtenerVersionAnterior(fileName, versionId) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return null;
      const idx = proj.versions.findIndex(v => v.id === versionId || v.label === versionId);
      if (idx <= 0) return null;
      return proj.versions[idx - 1];
    }

    /**
     * Indica si el código actual del editor difiere de la versión base activa.
     * @param {string} fileName
     * @param {string} currentCode
     * @returns {boolean}
     */
    tieneCambiosSinGuardar(fileName, currentCode) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      const normCurrent = normalizarCodigo(currentCode);
      if (proj && proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string') {
        return proj.cleanBaseCode !== normCurrent;
      }
      const active = this.obtenerVersionActiva(fileName);
      if (!active) return normCurrent.trim().length > 0;
      return normalizarCodigo(active.code) !== normCurrent;
    }

    /**
     * Crea la versión base `v1` si el archivo aún no posee historial, o sincroniza
     * el puntero activo si el código cargado ya coincide con una versión existente.
     * @param {string} fileName
     * @param {string} code
     * @param {string} [message]
     * @returns {Object|null}
     */
    asegurarVersionInicial(fileName, code, message = 'Versión inicial del programa') {
      const normCode = normalizarCodigo(code);
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (proj && Array.isArray(proj.versions) && proj.versions.length > 0) {
        const matching = proj.versions.find(v => v.code === normCode);
        if (matching) {
          if (proj.activeVersionId !== matching.id || proj.cleanBaseCode !== undefined) {
            proj.activeVersionId = matching.id;
            delete proj.cleanBaseCode;
            this._save();
            this._notify();
          }
          return matching;
        }
        return this.obtenerVersionActiva(fileName) || this.obtenerUltimaVersion(fileName);
      }
      if (normCode.trim().length === 0) return null;
      const res = this.guardarVersion(fileName, {
        code,
        message,
        kind: 'inicial',
        compileOk: true
      });
      return res.version;
    }

    /**
     * Registra la carga limpia de un ejemplo del catálogo sin tratarlo como una
     * nueva versión modificada. Si el ejemplo ya tenía su versión base, reutiliza
     * esa base como versión activa; si nunca se había abierto, establece su base `v1`.
     *
     * @param {string} fileName
     * @param {string} code
     * @param {string} [title]
     * @returns {{ created: boolean, version: Object|null, reason: string }}
     */
    cargarEjemplo(fileName, code, title = '') {
      const proj = this._ensureProject(fileName);
      const normCode = normalizarCodigo(code || '');
      const baseMsg = title ? `Ejemplo base: ${title}` : 'Ejemplo del catálogo';

      if (proj.versions.length === 0) {
        if (normCode.trim().length === 0) {
          return { created: false, version: null, reason: 'empty' };
        }
        const res = this.guardarVersion(fileName, {
          code: normCode,
          message: baseMsg,
          kind: 'inicial',
          compileOk: true
        });
        return { created: res.created, version: res.version, reason: 'initial_base' };
      }

      // Buscar si ya existe la versión base con este mismo código (priorizando kind === 'inicial')
      const exactInitial = proj.versions.find(v => v.kind === 'inicial' && v.code === normCode);
      const exactAny = exactInitial || proj.versions.find(v => v.code === normCode);

      if (exactAny) {
        proj.activeVersionId = exactAny.id;
        delete proj.cleanBaseCode;
        this._save();
        this._notify();
        return { created: false, version: exactAny, reason: 'reused_base' };
      }

      // Si el usuario borró manualmente v1 pero recarga el ejemplo limpio, fijamos base limpia sin crear vN+1
      proj.activeVersionId = null;
      proj.cleanBaseCode = normCode;
      this._save();
      this._notify();
      return { created: false, version: null, reason: 'clean_base' };
    }

    /**
     * Registra una nueva versión del programa `.lili`.
     * Evita duplicados consecutivos si el código no cambió (a menos que `force: true`
     * o que se promueva una captura automática a punto manual con nota propia).
     *
     * @param {string} fileName
     * @param {Object} payload
     * @param {string} payload.code
     * @param {string} [payload.message]
     * @param {'manual'|'auto'|'respaldo'|'inicial'} [payload.kind]
     * @param {boolean} [payload.compileOk]
     * @param {boolean} [payload.force]
     * @returns {{ created: boolean, updated?: boolean, version: Object, reason?: string }}
     */
    guardarVersion(fileName, payload = {}) {
      const proj = this._ensureProject(fileName);
      const normCode = normalizarCodigo(payload.code || '');
      const kind = payload.kind || 'manual';
      const meta = describirTipoVersion(kind);
      const customMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
      const finalMessage = customMessage || meta.defaultMessage;

      const latest = proj.versions.length > 0 ? proj.versions[proj.versions.length - 1] : null;
      const active = this.obtenerVersionActiva(fileName);
      const refVersion = active || latest;

      if (proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string' && proj.cleanBaseCode === normCode && !payload.force) {
        if (kind !== 'manual') {
          return { created: false, updated: false, version: latest, reason: 'unchanged' };
        }
      }

      if (refVersion && refVersion.code === normCode && !payload.force) {
        // Si la captura activa era automática/inicial y el usuario decide etiquetarla manualmente, la promovemos
        if (kind === 'manual' && (customMessage.length > 0 || refVersion.kind !== 'manual')) {
          refVersion.kind = 'manual';
          if (customMessage.length > 0) refVersion.message = customMessage;
          refVersion.createdAt = new Date().toISOString();
          proj.activeVersionId = refVersion.id;
          delete proj.cleanBaseCode;
          this._save();
          this._notify();
          return { created: false, updated: true, version: refVersion, reason: 'promoted' };
        }
        return { created: false, updated: false, version: refVersion, reason: 'unchanged' };
      }

      const diffBaseCode = refVersion
        ? refVersion.code
        : (typeof proj.cleanBaseCode === 'string' ? proj.cleanBaseCode : '');
      const diffStats = calcularDiffLineas(diffBaseCode, normCode).stats;
      const seq = proj.nextSeq++;
      const label = `v${seq}`;
      const nowIso = new Date().toISOString();
      const rand = Math.random().toString(36).slice(2, 7);

      const entry = {
        id: `${label}_${Date.now()}_${rand}`,
        seq,
        label,
        kind,
        message: finalMessage,
        code: normCode,
        createdAt: nowIso,
        lineCount: dividirLineas(normCode).length,
        compileOk: payload.compileOk !== false,
        statsFromPrev: {
          added: diffStats.added,
          removed: diffStats.removed
        }
      };

      proj.versions.push(entry);
      proj.activeVersionId = entry.id;
      delete proj.cleanBaseCode;
      this._recortarHistorial(proj);
      this._save();
      this._notify();

      return { created: true, version: entry };
    }

    /**
     * Mantiene acotada la cantidad de versiones por archivo preservando
     * prioritariamente los puntos de guardado manuales del estudiante.
     */
    _recortarHistorial(proj) {
      while (proj.versions.length > this.maxVersionsPerFile) {
        // Buscar primero la captura automática más antigua (sin tocar la más reciente)
        const autoIdx = proj.versions.findIndex((v, idx) => idx < proj.versions.length - 1 && v.kind === 'auto');
        if (autoIdx >= 0) {
          proj.versions.splice(autoIdx, 1);
        } else {
          proj.versions.shift();
        }
      }
    }

    /**
     * Compara una versión guardada contra el código actual del editor.
     */
    compararConActual(fileName, versionId, currentCode) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      return {
        baseLabel: `${ver.label} (${ver.message})`,
        targetLabel: 'Código actual en el editor',
        diff: calcularDiffLineas(ver.code, currentCode)
      };
    }

    /**
     * Compara una versión guardada contra su versión inmediatamente anterior.
     */
    compararConAnterior(fileName, versionId) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      const prev = this.obtenerVersionAnterior(fileName, ver.id);
      return {
        previousVersion: prev,
        targetVersion: ver,
        baseLabel: prev ? `${prev.label} (${prev.message})` : '(Archivo vacío antes de la primera versión)',
        targetLabel: `${ver.label} (${ver.message})`,
        diff: calcularDiffLineas(prev ? prev.code : '', ver.code)
      };
    }

    /**
     * Prepara la restauración segura de una versión anterior.
     * Si el editor tiene cambios no guardados respecto a la última versión,
     * crea automáticamente un punto de respaldo antes de sobrescribir el editor.
     */
    prepararRestauracion(fileName, versionId, currentCode) {
      const target = this.obtenerVersion(fileName, versionId);
      if (!target) return null;

      const proj = this._ensureProject(fileName);
      let backupVersion = null;
      const normCurrent = normalizarCodigo(currentCode || '');

      if (
        normCurrent.trim().length > 0 &&
        normCurrent !== target.code &&
        this.tieneCambiosSinGuardar(fileName, normCurrent)
      ) {
        const res = this.guardarVersion(fileName, {
          code: normCurrent,
          kind: 'respaldo',
          message: `Respaldo automático antes de restaurar ${target.label}`
        });
        if (res.created) backupVersion = res.version;
      }

      proj.activeVersionId = target.id;
      delete proj.cleanBaseCode;
      this._save();
      this._notify();

      return {
        target,
        backupCreated: Boolean(backupVersion),
        backupVersion
      };
    }

    /**
     * Actualiza la nota o descripción de una versión existente y la marca como manual.
     */
    actualizarNotaVersion(fileName, versionId, newMessage) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      const clean = typeof newMessage === 'string' ? newMessage.trim() : '';
      if (!clean) return ver;
      ver.message = clean;
      if (ver.kind === 'auto') ver.kind = 'manual';
      this._save();
      this._notify();
      return ver;
    }

    /**
     * Elimina una versión individual del historial de un archivo.
     */
    eliminarVersion(fileName, versionId) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return false;
      const idx = proj.versions.findIndex(v => v.id === versionId || v.label === versionId);
      if (idx < 0) return false;
      const removed = proj.versions[idx];
      proj.versions.splice(idx, 1);
      if (proj.activeVersionId && (proj.activeVersionId === removed.id || proj.activeVersionId === removed.label)) {
        const fallback = proj.versions.length > 0 ? proj.versions[proj.versions.length - 1] : null;
        proj.activeVersionId = fallback ? fallback.id : null;
      }
      this._save();
      this._notify();
      return true;
    }

    /**
     * Borra todo el historial de versiones de un archivo específico.
     */
    limpiarHistorialProyecto(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      if (!this._state.projects[key]) return;
      delete this._state.projects[key];
      this._save();
      this._notify();
    }

    /**
     * Exporta el historial completo de un archivo `.lili` en formato JSON portable.
     */
    exportarHistorialJSON(fileName) {
      const proj = this._ensureProject(fileName);
      return JSON.stringify({
        format: 'lili-code-history',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        fileName: proj.fileName,
        nextSeq: proj.nextSeq,
        versions: proj.versions
      }, null, 2);
    }

    /**
     * Importa un archivo `.lili-historial.json` exportado previamente.
     */
    importarHistorialJSON(jsonString, fileNameOverride = null) {
      const parsed = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
      if (
        !parsed ||
        parsed.format !== 'lili-code-history' ||
        !Array.isArray(parsed.versions)
      ) {
        throw new Error('El archivo no corresponde a un historial válido de Lili Code.');
      }

      const targetName = fileNameOverride || parsed.fileName || 'programa.lili';
      const { key, displayName } = this.normalizarProyecto(targetName);

      const cleanVersions = parsed.versions
        .filter(v => v && typeof v.code === 'string')
        .map((v, idx) => {
          const seq = Number(v.seq) > 0 ? Number(v.seq) : (idx + 1);
          const normCode = normalizarCodigo(v.code);
          return {
            id: String(v.id || `v${seq}_${Date.now()}_${idx}`),
            seq,
            label: String(v.label || `v${seq}`),
            kind: ['manual', 'auto', 'respaldo', 'inicial'].includes(v.kind) ? v.kind : 'manual',
            message: String(v.message || 'Versión importada'),
            code: normCode,
            createdAt: v.createdAt || new Date().toISOString(),
            lineCount: dividirLineas(normCode).length,
            compileOk: v.compileOk !== false,
            statsFromPrev: v.statsFromPrev && typeof v.statsFromPrev === 'object'
              ? { added: Number(v.statsFromPrev.added) || 0, removed: Number(v.statsFromPrev.removed) || 0 }
              : { added: 0, removed: 0 }
          };
        });

      const maxSeq = cleanVersions.reduce((acc, v) => Math.max(acc, v.seq), 0);
      const lastImported = cleanVersions.length > 0 ? cleanVersions[cleanVersions.length - 1] : null;
      this._state.projects[key] = {
        fileName: displayName,
        nextSeq: Math.max(Number(parsed.nextSeq) || 1, maxSeq + 1),
        activeVersionId: lastImported ? lastImported.id : null,
        versions: cleanVersions
      };

      this._recortarHistorial(this._state.projects[key]);
      this._save();
      this._notify();

      return {
        ok: true,
        fileName: displayName,
        count: this._state.projects[key].versions.length
      };
    }
  }

  const exported = {
    VersionHistoryStore,
    calcularDiffLineas,
    normalizarCodigo,
    dividirLineas,
    formatearFechaVersion,
    describirTipoVersion
  };

  LiliCode.VersionControl = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/playground-share.js] --- */
/**
 * ============================================================================
 * LILI CODE — Enlaces Compartibles Tipo Playground (`playground-share.js`)
 * ============================================================================
 * Permite compartir cualquier programa `.lili` (y sus librerías adjuntas)
 * mediante un enlace URL listo para enviar por aula virtual, correo o chat:
 *
 *  1. Enlace universal autocontenido (`#lili=z.<deflate-base64url>` o `u.<b64>`):
 *     - No requiere base de datos ni servidor (funciona abriendo index.html con
 *       doble clic, en cualquier hosting estático o red escolar local).
 *     - Comprime automáticamente el código con Deflate-Raw (RFC 1951) usando
 *       la API nativa `CompressionStream` del navegador (o `zlib` en Node.js),
 *       reduciendo programas largos hasta un 75 %.
 *  2. Dos modos de apertura:
 *     - Modo Editor Playground (`index.html#lili=...`)
 *     - Modo Solo Ejecución / Juego (`ejecutar.html#lili=...`)
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  function bytesToBase64Url(bytes) {
    let binary = '';
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) {
      binary += String.fromCharCode(arr[i]);
    }
    const b64 = typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(arr).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(b64url) {
    const clean = String(b64url || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (clean.length % 4)) % 4;
    const padded = clean + '='.repeat(padLen);
    if (typeof atob === 'function') {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
      }
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }

  function stringToUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(String(str));
    }
    return new Uint8Array(Buffer.from(String(str), 'utf8'));
  }

  function utf8BytesToString(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8').decode(bytes);
    }
    return Buffer.from(bytes).toString('utf8');
  }

  async function compressBytesDeflateRaw(inputBytes) {
    // Node.js (pruebas o CLI)
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      try {
        const zlib = require('zlib');
        return new Uint8Array(zlib.deflateRawSync(Buffer.from(inputBytes)));
      } catch (_) {}
    }
    // Navegador moderno con CompressionStream estándar
    if (typeof CompressionStream === 'function') {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(inputBytes);
      writer.close();
      const chunks = [];
      const reader = cs.readable.getReader();
      let total = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      return merged;
    }
    return null;
  }

  async function decompressBytesDeflateRaw(compressedBytes) {
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      try {
        const zlib = require('zlib');
        return new Uint8Array(zlib.inflateRawSync(Buffer.from(compressedBytes)));
      } catch (_) {}
    }
    if (typeof DecompressionStream === 'function') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compressedBytes);
      writer.close();
      const chunks = [];
      const reader = ds.readable.getReader();
      let total = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      return merged;
    }
    throw new Error('Este navegador no soporta descompresión de enlaces comprimidos.');
  }

  function normalizarPayloadCompartido(payload = {}) {
    const fileName = String(payload.fileName || payload.f || 'programa.lili').trim() || 'programa.lili';
    const cleanFile = /\.lili$/i.test(fileName) ? fileName : `${fileName}.lili`;
    const code = String(payload.code !== undefined ? payload.code : (payload.c || ''));
    const autoRun = Boolean(payload.autoRun || payload.r);
    const rawLibs = Array.isArray(payload.libraries) ? payload.libraries : (Array.isArray(payload.l) ? payload.l : []);
    const libraries = rawLibs
      .filter(lib => lib && typeof lib.code === 'string' && lib.code.trim().length > 0)
      .slice(0, 6)
      .map(lib => ({
        name: /\.lili$/i.test(String(lib.name || 'libreria.lili'))
          ? String(lib.name)
          : `${String(lib.name || 'libreria')}.lili`,
        code: String(lib.code)
      }));

    return { fileName: cleanFile, code, autoRun, libraries };
  }

  function serializarCompacto(payload) {
    const norm = normalizarPayloadCompartido(payload);
    const compact = {
      v: 1,
      f: norm.fileName,
      c: norm.code
    };
    if (norm.autoRun) compact.r = 1;
    if (norm.libraries.length > 0) {
      compact.l = norm.libraries.map(x => ({ name: x.name, code: x.code }));
    }
    return JSON.stringify(compact);
  }

  /**
   * Codifica un programa de forma síncrona (`u.<base64url>`).
   */
  function encodePlaygroundPayloadSync(payload) {
    const json = serializarCompacto(payload);
    const utf8 = stringToUtf8Bytes(json);
    return 'u.' + bytesToBase64Url(utf8);
  }

  /**
   * Codifica un programa eligiendo automáticamente la representación más corta
   * entre Deflate-Raw (`z.<base64url>`) y UTF-8 directo (`u.<base64url>`).
   */
  async function encodePlaygroundPayload(payload) {
    const json = serializarCompacto(payload);
    const utf8 = stringToUtf8Bytes(json);
    const uncompressedToken = 'u.' + bytesToBase64Url(utf8);

    try {
      const compressed = await compressBytesDeflateRaw(utf8);
      if (compressed && compressed.length > 0) {
        const compressedToken = 'z.' + bytesToBase64Url(compressed);
        if (compressedToken.length < uncompressedToken.length) {
          return compressedToken;
        }
      }
    } catch (_) {}

    return uncompressedToken;
  }

  /**
   * Decodifica un token `z.<b64>` o `u.<b64>` de vuelta al objeto de proyecto.
   */
  async function decodePlaygroundPayload(token) {
    const raw = String(token || '').trim();
    if (!raw) throw new Error('Enlace compartido vacío.');

    let jsonStr = '';
    if (raw.startsWith('z.')) {
      const bytes = base64UrlToBytes(raw.slice(2));
      const inflated = await decompressBytesDeflateRaw(bytes);
      jsonStr = utf8BytesToString(inflated);
    } else if (raw.startsWith('u.')) {
      const bytes = base64UrlToBytes(raw.slice(2));
      jsonStr = utf8BytesToString(bytes);
    } else {
      // Compatibilidad con base64url directo sin prefijo
      const bytes = base64UrlToBytes(raw);
      jsonStr = utf8BytesToString(bytes);
    }

    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Formato de programa compartido inválido.');
    }
    return normalizarPayloadCompartido(parsed);
  }

  /**
   * Construye la URL completa compartible para el Editor (`index.html`) o para
   * el Reproductor Limpio (`ejecutar.html`).
   *
   * @param {Object} opts
   * @param {string} [opts.baseUrl] - URL actual (`window.location.href`)
   * @param {'editor'|'player'} [opts.mode='editor']
   * @param {string} [opts.token] - Token `#lili=...`
   */
  function buildPlaygroundUrl(opts = {}) {
    const mode = opts.mode === 'player' ? 'player' : 'editor';
    const targetFile = mode === 'player' ? 'ejecutar.html' : 'index.html';
    const rawBase = opts.baseUrl || (typeof window !== 'undefined' ? window.location.href : 'https://rcorvalan.github.io/lili-code/index.html');

    try {
      const u = new URL(rawBase);
      u.hash = '';
      u.search = '';
      const parts = u.pathname.split('/');
      const last = parts[parts.length - 1];
      if (!last || /\.html?$/i.test(last)) {
        parts[parts.length - 1] = targetFile;
      } else {
        parts.push(targetFile);
      }
      u.pathname = parts.join('/');

      if (opts.token) {
        return `${u.toString()}#lili=${opts.token}`;
      }
      return u.toString();
    } catch (_) {
      return `${targetFile}#lili=${opts.token || ''}`;
    }
  }

  /**
   * Extrae parámetros de enlace compartido (`#lili=token`) de una URL.
   * @param {Location|{search?:string, hash?:string}} loc
   */
  function extractShareFromLocation(loc) {
    if (!loc) return null;
    const hash = String(loc.hash || '');

    if (hash && hash.length > 1) {
      const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
      if (cleanHash.startsWith('lili=')) {
        const rawVal = cleanHash.slice(5);
        try {
          return { type: 'inline', token: decodeURIComponent(rawVal) };
        } catch (_) {
          return { type: 'inline', token: rawVal };
        }
      }
    }

    return null;
  }

  const exported = {
    encodePlaygroundPayload,
    encodePlaygroundPayloadSync,
    decodePlaygroundPayload,
    buildPlaygroundUrl,
    extractShareFromLocation,
    normalizarPayloadCompartido
  };

  LiliCode.PlaygroundShare = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);


/* --- [src/runtime/html-embed.js] --- */
/**
 * ============================================================================
 * LILI CODE — Motor Embebible para Ejecución Directa desde HTML (html-embed.js)
 * ============================================================================
 * Permite ejecutar archivos y bloques `.lili` directamente en cualquier página
 * HTML cargando únicamente `<script src=".../lili.js"></script>`.
 *
 * Modos soportados:
 *  1. Plantilla mínima de 3 líneas para estudiantes (archivo `.lili` separado):
 *       <!DOCTYPE html>
 *       <meta charset="UTF-8">
 *       <script src="https://rcorvalan.github.io/lili-code/lili.js" data-src="programa.lili"></script>
 *
 *  2. Etiquetas `<script type="text/lili">` en cualquier HTML:
 *       <script type="text/lili" src="mi_libreria.lili" data-library></script>
 *       <script type="text/lili" data-canvas="#lienzo" data-console="#consola">
 *         mostrar "¡Hola!"
 *         avanzar 80
 *       </script>
 *
 *  3. Modo Reproductor (`data-player="true"` o `ejecutar.html?src=...`):
 *     Pantalla limpia de ejecución con soporte de arrastrar y soltar `.lili` y
 *     botón "↻ Recargar" con `showOpenFilePicker` para trabajar en `file://`
 *     con Bloc de notas o VS Code sin instalar servidores.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  // Capturar el <script> que cargó lili.js de inmediato (antes de DOMContentLoaded)
  const loaderScriptEl = (typeof document !== 'undefined' && document.currentScript) ? document.currentScript : null;

  const EMBED_CSS = `
    :root {
      --lili-bg: #f1f5f9;
      --lili-panel: #ffffff;
      --lili-primary: #4f46e5;
      --lili-primary-hover: #4338ca;
      --lili-run: #16a34a;
      --lili-stop: #dc2626;
      --lili-border: #cbd5e1;
      --lili-text: #0f172a;
      --lili-muted: #475569;
      --lili-mono: "Cascadia Code", "Consolas", "Fira Code", monospace;
    }
    body.lili-auto-body {
      margin: 0;
      padding: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--lili-bg);
      color: var(--lili-text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .lili-player-shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
      box-sizing: border-box;
      padding: 12px;
      gap: 12px;
    }
    .lili-player-header {
      background: var(--lili-panel);
      border: 1px solid var(--lili-border);
      border-radius: 12px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .lili-player-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .lili-player-avatar {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #fef3c7;
      border: 1.5px solid #f59e0b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }
    .lili-player-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
    }
    .lili-player-meta {
      font-size: 0.78rem;
      color: var(--lili-muted);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .lili-pill {
      display: inline-block;
      background: #eef2ff;
      color: #3730a3;
      border: 1px solid #c7d2fe;
      border-radius: 999px;
      padding: 1px 8px;
      font-size: 0.73rem;
      font-weight: 700;
    }
    .lili-player-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .lili-btn {
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid var(--lili-border);
      background: #ffffff;
      color: var(--lili-text);
      font-family: inherit;
      font-size: 0.83rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s, opacity 0.15s;
    }
    .lili-btn:hover:not(:disabled) { background: #f8fafc; }
    .lili-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .lili-btn-run { background: var(--lili-run); border-color: var(--lili-run); color: #fff; }
    .lili-btn-run:hover:not(:disabled) { background: #15803d; }
    .lili-btn-stop { background: var(--lili-stop); border-color: var(--lili-stop); color: #fff; }
    .lili-btn-stop:hover:not(:disabled) { background: #b91c1c; }
    .lili-btn-primary { background: var(--lili-primary); border-color: var(--lili-primary); color: #fff; }
    .lili-btn-primary:hover:not(:disabled) { background: var(--lili-primary-hover); }
    .lili-player-stage {
      flex: 1;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 12px;
      min-height: 430px;
    }
    @media (max-width: 840px) {
      .lili-player-stage { grid-template-columns: 1fr; }
    }
    .lili-card {
      background: var(--lili-panel);
      border: 1px solid var(--lili-border);
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .lili-card-head {
      padding: 8px 12px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      font-size: 0.83rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .lili-canvas-box {
      flex: 1;
      position: relative;
      min-height: 320px;
      background: #ffffff;
    }
    .lili-canvas-box canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .lili-coords {
      position: absolute;
      right: 8px;
      bottom: 6px;
      background: rgba(248, 250, 252, 0.92);
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 2px 7px;
      font-family: var(--lili-mono);
      font-size: 0.72rem;
      color: var(--lili-muted);
    }
    .lili-console-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #0f172a;
      color: #f8fafc;
      min-height: 260px;
    }
    .lili-console-out {
      flex: 1;
      padding: 12px;
      font-family: var(--lili-mono);
      font-size: 0.86rem;
      line-height: 1.5;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .lili-cline-sys { color: #94a3b8; font-style: italic; }
    .lili-cline-ask { color: #38bdf8; }
    .lili-cline-err { color: #fca5a5; }
    .lili-ask-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #1e293b;
      border-top: 2px solid #38bdf8;
    }
    .lili-ask-bar[hidden] { display: none !important; }
    .lili-ask-label { font-size: 0.8rem; font-weight: 700; color: #7dd3fc; }
    .lili-ask-input {
      flex: 1;
      padding: 6px 9px;
      border-radius: 6px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #fff;
      font-family: var(--lili-mono);
      font-size: 0.85rem;
    }
    .lili-banner {
      background: #fffbeb;
      border: 1.5px dashed #f59e0b;
      border-radius: 12px;
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .lili-banner[hidden] { display: none !important; }
    .lili-error-banner {
      background: #fef2f2;
      border: 1.5px solid #fca5a5;
      border-radius: 12px;
      padding: 12px 16px;
      color: #7f1d1d;
      font-size: 0.86rem;
      line-height: 1.45;
    }
    .lili-error-banner[hidden] { display: none !important; }
    .lili-drop-active {
      outline: 3px dashed #4f46e5;
      outline-offset: -6px;
    }
  `;

  function inyectarEstilos() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('lili-embed-styles')) return;
    const st = document.createElement('style');
    st.id = 'lili-embed-styles';
    st.textContent = EMBED_CSS;
    document.head.appendChild(st);
  }

  function resolverUrlRelativa(relPath, baseUrl) {
    try {
      return new URL(relPath, baseUrl || window.location.href).href;
    } catch (_) {
      return relPath;
    }
  }

  async function descargarTexto(url) {
    const resp = await fetch(url, { cache: 'no-cache' });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} al cargar ${url}`);
    }
    return await resp.text();
  }

  /**
   * Descarga recursivamente cualquier librería solicitada mediante `importar "..."`
   * que no esté ya en memoria ni en las librerías estándar de Lili Code.
   */
  async function cargarDependenciasRemotas(sourceCode, baseUrl, libMap, visitedUrls = new Set()) {
    const { extraerImports, resolverLibreria } = LiliCode.Compiler;
    const imports = extraerImports(sourceCode);

    for (const imp of imports) {
      const currentLibs = Array.from(libMap.values());
      if (resolverLibreria(imp, currentLibs)) {
        continue; // Ya resuelta en memoria o es librería estándar (geometria, matematicas, juegos)
      }

      const fileName = /\.lili$/i.test(imp) ? imp : `${imp}.lili`;
      const candidateUrls = [
        resolverUrlRelativa(fileName, baseUrl),
        resolverUrlRelativa(`libs/${fileName}`, baseUrl)
      ];

      let loadedText = null;
      let finalUrl = null;
      for (const u of candidateUrls) {
        if (visitedUrls.has(u)) {
          loadedText = '';
          finalUrl = u;
          break;
        }
        try {
          loadedText = await descargarTexto(u);
          finalUrl = u;
          break;
        } catch (_) {}
      }

      if (loadedText !== null && finalUrl) {
        visitedUrls.add(finalUrl);
        libMap.set(fileName, { name: fileName, code: loadedText, enabled: true, autoInclude: false });
        await cargarDependenciasRemotas(loadedText, finalUrl, libMap, visitedUrls);
      }
    }
  }

  /**
   * Construye la interfaz automática limpia cuando el HTML no provee su propio lienzo/consola.
   */
  function crearInterfazAutomatica(opts = {}) {
    inyectarEstilos();
    document.body.classList.add('lili-auto-body');

    const shell = document.createElement('div');
    shell.className = 'lili-player-shell';
    shell.innerHTML = `
      <header class="lili-player-header">
        <div class="lili-player-brand">
          <div class="lili-player-avatar" aria-hidden="true">🐾</div>
          <div>
            <h1 id="liliEmbedTitle" class="lili-player-title"></h1>
            <div class="lili-player-meta">
              <span id="liliEmbedFileBadge" class="lili-pill">programa.lili</span>
              <span id="liliEmbedLibsInfo"></span>
            </div>
          </div>
        </div>
        <div class="lili-player-actions">
          <button id="liliBtnRun" type="button" class="lili-btn lili-btn-run">▶ Ejecutar</button>
          <button id="liliBtnStop" type="button" class="lili-btn lili-btn-stop" disabled>■ Detener</button>
          <button id="liliBtnReload" type="button" class="lili-btn lili-btn-primary" hidden title="Recargar cambios guardados en tu archivo .lili">↻ Recargar archivo</button>
          <button id="liliBtnPickMain" type="button" class="lili-btn" title="Abrir otro archivo .lili desde tu dispositivo">📂 Abrir .lili</button>
          <button id="liliBtnPickLib" type="button" class="lili-btn" title="Adjuntar una o más librerías .lili">📦 + Librería</button>
          <input id="liliInputMain" type="file" accept=".lili,.txt" hidden />
          <input id="liliInputLibs" type="file" accept=".lili,.txt" multiple hidden />
        </div>
      </header>

      <div id="liliLocalNotice" class="lili-banner" hidden>
        <div>
          <strong id="liliNoticeTitle">📂 Abre tu archivo .lili para ejecutarlo</strong>
          <div id="liliNoticeDesc" style="font-size:0.82rem;color:#78350f;margin-top:3px;">
            También puedes arrastrar y soltar tu archivo <code>.lili</code> (y tus librerías) en cualquier parte de esta pantalla.
          </div>
        </div>
        <button id="liliBtnBannerPick" type="button" class="lili-btn lili-btn-primary">📂 Seleccionar archivo .lili</button>
      </div>

      <div id="liliErrorBanner" class="lili-error-banner" hidden role="alert"></div>

      <div class="lili-player-stage">
        <section class="lili-card">
          <div class="lili-card-head">
            <span>🐾 Lienzo de Lili</span>
            <div style="display:flex;gap:6px;">
              <button id="liliBtnGrid" type="button" class="lili-btn" style="padding:3px 8px;font-size:0.76rem;">Cuadrícula: Sí</button>
            </div>
          </div>
          <div class="lili-canvas-box">
            <canvas id="liliAutoCanvas"></canvas>
            <div id="liliAutoCoords" class="lili-coords">x: 0, y: 0 | 0°</div>
          </div>
        </section>

        <section class="lili-card">
          <div class="lili-card-head">
            <span>Consola Interactiva</span>
            <button id="liliBtnClearOut" type="button" class="lili-btn" style="padding:3px 8px;font-size:0.76rem;">Limpiar</button>
          </div>
          <div class="lili-console-box">
            <div id="liliAutoConsole" class="lili-console-out" aria-live="polite"></div>
            <div id="liliAutoAskBar" class="lili-ask-bar" hidden>
              <span id="liliAutoAskLabel" class="lili-ask-label">Pregunta:</span>
              <input id="liliAutoAskInput" type="text" class="lili-ask-input" placeholder="Escribe y presiona Enter..." />
              <button id="liliAutoAskSend" type="button" class="lili-btn lili-btn-primary" style="padding:5px 10px;">Enviar</button>
            </div>
          </div>
        </section>
      </div>
    `;

    document.body.appendChild(shell);

    const titleEl = shell.querySelector('#liliEmbedTitle');
    titleEl.textContent = opts.title || document.title || 'Lili Code — Ejecución Directa';

    return {
      shell,
      titleEl,
      fileBadge: shell.querySelector('#liliEmbedFileBadge'),
      libsInfo: shell.querySelector('#liliEmbedLibsInfo'),
      btnRun: shell.querySelector('#liliBtnRun'),
      btnStop: shell.querySelector('#liliBtnStop'),
      btnReload: shell.querySelector('#liliBtnReload'),
      btnPickMain: shell.querySelector('#liliBtnPickMain'),
      btnPickLib: shell.querySelector('#liliBtnPickLib'),
      btnBannerPick: shell.querySelector('#liliBtnBannerPick'),
      inputMain: shell.querySelector('#liliInputMain'),
      inputLibs: shell.querySelector('#liliInputLibs'),
      localNotice: shell.querySelector('#liliLocalNotice'),
      noticeTitle: shell.querySelector('#liliNoticeTitle'),
      noticeDesc: shell.querySelector('#liliNoticeDesc'),
      errorBanner: shell.querySelector('#liliErrorBanner'),
      canvas: shell.querySelector('#liliAutoCanvas'),
      coords: shell.querySelector('#liliAutoCoords'),
      btnGrid: shell.querySelector('#liliBtnGrid'),
      consoleOut: shell.querySelector('#liliAutoConsole'),
      btnClearOut: shell.querySelector('#liliBtnClearOut'),
      askBar: shell.querySelector('#liliAutoAskBar'),
      askLabel: shell.querySelector('#liliAutoAskLabel'),
      askInput: shell.querySelector('#liliAutoAskInput'),
      askSend: shell.querySelector('#liliAutoAskSend')
    };
  }

  /**
   * Ejecuta un código `.lili` conectándolo a un `<canvas>` y contenedor de consola existentes
   * o a la interfaz automática del reproductor.
   */
  function crearControladorEjecucion(config = {}) {
    const { compilar } = LiliCode.Compiler;
    const { LiliDBEngine } = LiliCode.LiliDB;
    const { TurtleCanvas } = LiliCode.TurtleCanvas;
    const { WorkerRunner } = LiliCode.WorkerRunner;

    const customCanvas = config.canvasSelector ? document.querySelector(config.canvasSelector) : null;
    const customConsole = config.consoleSelector ? document.querySelector(config.consoleSelector) : null;

    const useAutoUI = !customCanvas && !customConsole;
    const ui = useAutoUI ? crearInterfazAutomatica({ title: config.title }) : null;

    const db = new LiliDBEngine();
    const canvasEl = customCanvas || (ui ? ui.canvas : null);
    const turtle = canvasEl ? new TurtleCanvas(canvasEl) : null;
    const runner = new WorkerRunner();

    /** @type {Map<string, {name: string, code: string, enabled: boolean, autoInclude: boolean}>} */
    const librariesMap = new Map();
    let mainSource = config.initialCode || '';
    let mainFileName = config.fileName || 'programa.lili';
    let mainFileHandle = null; // FileSystemFileHandle para recarga en 1 clic en file://

    if (Array.isArray(config.libraries)) {
      for (const lib of config.libraries) {
        if (lib && lib.name && typeof lib.code === 'string') {
          librariesMap.set(lib.name, {
            name: lib.name,
            code: lib.code,
            enabled: true,
            autoInclude: lib.autoInclude !== false
          });
        }
      }
    }

    function printLine(text, kind = '') {
      if (ui) {
        const div = document.createElement('div');
        if (kind === 'sys') div.className = 'lili-cline-sys';
        else if (kind === 'ask') div.className = 'lili-cline-ask';
        else if (kind === 'err') div.className = 'lili-cline-err';
        div.textContent = text;
        ui.consoleOut.appendChild(div);
        ui.consoleOut.scrollTop = ui.consoleOut.scrollHeight;
      } else if (customConsole) {
        const line = document.createElement('div');
        line.textContent = text;
        if (kind === 'err') line.style.color = '#dc2626';
        customConsole.appendChild(line);
        customConsole.scrollTop = customConsole.scrollHeight;
      } else {
        console.log('[Lili Code]', text);
      }
    }

    function clearConsole() {
      if (ui) ui.consoleOut.innerHTML = '';
      else if (customConsole) customConsole.innerHTML = '';
    }

    function actualizarCabeceraUI(usedLibs = []) {
      if (!ui) return;
      ui.fileBadge.textContent = mainFileName;
      const adjuntas = Array.from(librariesMap.keys());
      const todas = Array.from(new Set([...adjuntas, ...usedLibs]));
      ui.libsInfo.textContent = todas.length > 0
        ? `📦 Librerías activas: ${todas.join(', ')}`
        : '';
    }

    function mostrarErrorUI(err) {
      const msg = err.formatPlain ? err.formatPlain() : `${err.title || 'Error'}: ${err.detail || err.message || ''}`;
      if (ui) {
        ui.errorBanner.hidden = false;
        ui.errorBanner.innerHTML = '';
        const strong = document.createElement('strong');
        const loc = err.libraryName
          ? `Librería "${err.libraryName}" (línea ${err.libraryLine || err.line})`
          : `Línea ${err.line || 1}`;
        strong.textContent = `🐾 Lili encontró un detalle en ${loc}: ${err.title || ''}`;
        const detail = document.createElement('div');
        detail.textContent = err.detail || err.message || '';
        const sug = document.createElement('div');
        sug.style.marginTop = '4px';
        sug.style.color = '#14532d';
        sug.style.fontWeight = '600';
        sug.textContent = err.suggestion ? `Cómo resolverlo: ${err.suggestion}` : '';
        ui.errorBanner.appendChild(strong);
        ui.errorBanner.appendChild(detail);
        if (err.suggestion) ui.errorBanner.appendChild(sug);
      } else {
        printLine(msg, 'err');
      }
    }

    function ocultarErrorUI() {
      if (ui) ui.errorBanner.hidden = true;
    }

    function setRunningState(running) {
      if (!ui) return;
      ui.btnRun.disabled = running;
      ui.btnStop.disabled = !running;
      if (!running) ui.askBar.hidden = true;
    }

    function ejecutarActual() {
      runner.stop();
      ocultarErrorUI();
      clearConsole();
      if (turtle) {
        turtle.resizeToContainer();
        turtle.reset();
      }

      if (!mainSource || !mainSource.trim()) {
        if (ui) ui.localNotice.hidden = false;
        printLine('Esperando un archivo .lili para ejecutar...', 'sys');
        return;
      }

      if (ui) ui.localNotice.hidden = true;

      const libsArray = Array.from(librariesMap.values());
      const compiled = compilar(mainSource, { libraries: libsArray });
      actualizarCabeceraUI(compiled.usedLibraries || []);

      if (!compiled.ok) {
        mostrarErrorUI(compiled.error);
        printLine(`No se pudo iniciar por un detalle en el código (línea ${compiled.error.line}).`, 'err');
        return;
      }

      setRunningState(true);
      printLine(`🐾 Ejecutando ${mainFileName}...`, 'sys');

      runner.run({
        workerCode: compiled.workerCode,
        dbSnapshot: db.getSnapshot(),
        onPrint(txt) {
          printLine(txt);
        },
        onClearConsole() {
          clearConsole();
        },
        onTurtleBatch(cmds) {
          if (!turtle) return;
          for (const c of cmds) turtle.applyCommand(c.cmd, c.args);
          turtle.render();
          if (ui) {
            ui.coords.textContent = `x: ${Math.round(turtle.x)}, y: ${Math.round(turtle.y)} | ${Math.round(((turtle.angleDeg % 360) + 360) % 360)}°`;
          }
        },
        onDbMutation(mut) {
          if (mut.op === 'guardar') db.guardar(mut.tabla, mut.clave, mut.valor);
          else if (mut.op === 'borrar') db.borrar(mut.tabla, mut.clave);
          else if (mut.op === 'limpiar') db.limpiarTabla(mut.tabla);
        },
        onAsk(promptText) {
          if (ui) {
            ui.askLabel.textContent = promptText || 'Respuesta:';
            ui.askInput.value = '';
            ui.askBar.hidden = false;
            ui.askInput.focus();
          } else {
            const ans = (typeof window !== 'undefined' && typeof window.prompt === 'function')
              ? (window.prompt(promptText || 'Respuesta:') || '')
              : '';
            if (customConsole) printLine(`${promptText} ${ans}`, 'ask');
            runner.sendAnswer(ans);
          }
        },
        onError(errObj) {
          setRunningState(false);
          mostrarErrorUI(errObj);
          printLine(`🐾 Ejecución detenida en línea ${errObj.line}: ${errObj.title}`, 'err');
        },
        onDone(stats) {
          setRunningState(false);
          printLine(`✓ Programa finalizado (${stats.ms} ms).`, 'sys');
        }
      });
    }

    // Eventos interactivos si usamos la Auto-UI
    if (ui) {
      ui.btnRun.addEventListener('click', ejecutarActual);
      ui.btnStop.addEventListener('click', () => {
        runner.stop();
        setRunningState(false);
        printLine('■ Ejecución detenida.', 'sys');
      });
      ui.btnClearOut.addEventListener('click', clearConsole);
      ui.btnGrid.addEventListener('click', () => {
        if (!turtle) return;
        turtle.setGrid(!turtle.showGrid);
        ui.btnGrid.textContent = turtle.showGrid ? 'Cuadrícula: Sí' : 'Cuadrícula: No';
      });

      const enviarAsk = () => {
        const val = ui.askInput.value;
        const p = ui.askLabel.textContent;
        ui.askBar.hidden = true;
        printLine(`${p} ${val}`, 'ask');
        runner.sendAnswer(val);
      };
      ui.askSend.addEventListener('click', enviarAsk);
      ui.askInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          enviarAsk();
        }
      });

      const elegirArchivoPrincipal = async () => {
        if (typeof window.showOpenFilePicker === 'function') {
          try {
            const [handle] = await window.showOpenFilePicker({
              types: [{ description: 'Programa Lili Code (.lili)', accept: { 'text/plain': ['.lili', '.txt'] } }],
              multiple: false
            });
            if (handle) {
              mainFileHandle = handle;
              const file = await handle.getFile();
              mainFileName = file.name;
              mainSource = await file.text();
              ui.btnReload.hidden = false;
              ejecutarActual();
            }
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        ui.inputMain.click();
      };

      ui.btnPickMain.addEventListener('click', elegirArchivoPrincipal);
      ui.btnBannerPick.addEventListener('click', elegirArchivoPrincipal);

      ui.btnReload.addEventListener('click', async () => {
        if (!mainFileHandle) return;
        try {
          const file = await mainFileHandle.getFile();
          mainFileName = file.name;
          mainSource = await file.text();
          ejecutarActual();
        } catch (_) {
          elegirArchivoPrincipal();
        }
      });

      ui.inputMain.addEventListener('change', async () => {
        const file = ui.inputMain.files && ui.inputMain.files[0];
        if (!file) return;
        mainFileHandle = null;
        ui.btnReload.hidden = true;
        mainFileName = file.name;
        mainSource = await file.text();
        ui.inputMain.value = '';
        ejecutarActual();
      });

      ui.btnPickLib.addEventListener('click', () => ui.inputLibs.click());
      ui.inputLibs.addEventListener('change', async () => {
        const files = Array.from(ui.inputLibs.files || []);
        for (const f of files) {
          const text = await f.text();
          librariesMap.set(f.name, { name: f.name, code: text, enabled: true, autoInclude: true });
        }
        ui.inputLibs.value = '';
        actualizarCabeceraUI();
        if (mainSource.trim()) ejecutarActual();
      });

      // Soporte de Arrastrar y Soltar (.lili principal y librerías .lili)
      window.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        ui.shell.classList.add('lili-drop-active');
      });
      window.addEventListener('dragleave', (ev) => {
        if (ev.target === document.documentElement || ev.target === document.body) {
          ui.shell.classList.remove('lili-drop-active');
        }
      });
      window.addEventListener('drop', async (ev) => {
        ev.preventDefault();
        ui.shell.classList.remove('lili-drop-active');
        const files = Array.from((ev.dataTransfer && ev.dataTransfer.files) || [])
          .filter(f => /\.(lili|txt)$/i.test(f.name));
        if (files.length === 0) return;

        if (files.length === 1) {
          mainFileName = files[0].name;
          mainSource = await files[0].text();
        } else {
          // Si sueltan varios archivos, buscar el que coincida con data-src o "programa.lili", y el resto como librerías
          let primary = files.find(f => f.name.toLowerCase() === mainFileName.toLowerCase()) ||
            files.find(f => /programa|main|inicio/i.test(f.name)) ||
            files[0];
          for (const f of files) {
            const txt = await f.text();
            if (f === primary) {
              mainFileName = f.name;
              mainSource = txt;
            } else {
              librariesMap.set(f.name, { name: f.name, code: txt, enabled: true, autoInclude: true });
            }
          }
        }
        ejecutarActual();
      });

      window.addEventListener('resize', () => {
        if (turtle) turtle.resizeToContainer();
      });
      setTimeout(() => {
        if (turtle) turtle.resizeToContainer();
      }, 20);
    }

    return {
      ui,
      librariesMap,
      setMainProgram(name, code) {
        mainFileName = name || 'programa.lili';
        mainSource = code || '';
        actualizarCabeceraUI();
      },
      addLibrary(name, code, autoInclude = true) {
        librariesMap.set(name, { name, code, enabled: true, autoInclude });
        actualizarCabeceraUI();
      },
      showLocalFilePrompt(expectedFileName) {
        if (!ui) return;
        ui.fileBadge.textContent = expectedFileName || 'programa.lili';
        ui.noticeTitle.textContent = `📂 Selecciona "${expectedFileName}" para comenzar`;
        ui.noticeDesc.innerHTML =
          `Abriste esta página directamente desde tu computador (<code>file://</code>). ` +
          `Elige <strong>${expectedFileName}</strong> una vez (o arrástralo aquí) y luego usa el botón <strong>↻ Recargar archivo</strong> cada vez que guardes cambios en tu editor.`;
        ui.localNotice.hidden = false;
      },
      run: ejecutarActual
    };
  }

  /**
   * Auto-arranque al cargar una página HTML externa que incluya `lili.js`.
   */
  async function autoIniciarDesdeHTML() {
    if (typeof document === 'undefined') return;
    // No activar el modo standalone si estamos dentro del IDE Traductor completo
    if (document.getElementById('workspace') && document.getElementById('codeEditor')) {
      return;
    }

    const params = new URLSearchParams(window.location.search || '');
    const attrSrc = loaderScriptEl && (loaderScriptEl.getAttribute('data-src') || loaderScriptEl.getAttribute('data-programa'));
    const attrLibs = loaderScriptEl && (loaderScriptEl.getAttribute('data-libs') || loaderScriptEl.getAttribute('data-librerias'));
    const attrTitle = loaderScriptEl && loaderScriptEl.getAttribute('data-title');
    const attrCanvas = loaderScriptEl && loaderScriptEl.getAttribute('data-canvas');
    const attrConsole = loaderScriptEl && loaderScriptEl.getAttribute('data-console');
    const isPlayerPage = Boolean(loaderScriptEl && loaderScriptEl.hasAttribute('data-player'));

    const targetSrc = params.get('src') || params.get('programa') || attrSrc || '';
    const rawLibsList = [
      ...(attrLibs ? attrLibs.split(',') : []),
      ...(params.get('libs') ? params.get('libs').split(',') : [])
    ].map(s => s.trim()).filter(Boolean);

    const liliScripts = Array.from(document.querySelectorAll('script[type="text/lili"], script[type="application/lili"]'));
    const shareHelper = LiliCode.PlaygroundShare || null;
    const sharedInfo = shareHelper ? shareHelper.extractShareFromLocation(window.location) : null;

    // Si no hay data-src, ni ?src=, ni enlace compartido, ni etiquetas <script type="text/lili">, ni modo reproductor, salir en silencio
    if (!targetSrc && !sharedInfo && liliScripts.length === 0 && !isPlayerPage) {
      return;
    }

    // Determinar selectores opcionales de canvas/consola desde el último <script type="text/lili"> principal
    const mainScriptTag = [...liliScripts].reverse().find(s => !s.hasAttribute('data-library') && !s.hasAttribute('data-libreria'));
    const canvasSelector = (mainScriptTag && mainScriptTag.getAttribute('data-canvas')) || attrCanvas || null;
    const consoleSelector = (mainScriptTag && mainScriptTag.getAttribute('data-console')) || attrConsole || null;

    const controller = crearControladorEjecucion({
      title: attrTitle || document.title || 'Lili Code',
      canvasSelector,
      consoleSelector,
      fileName: targetSrc ? targetSrc.split('/').pop() : 'programa.lili'
    });

    // 0. Si la URL contiene un programa compartido Playground (`#lili=...`)
    if (sharedInfo && shareHelper && sharedInfo.type === 'inline') {
      try {
        const sharedPayload = await shareHelper.decodePlaygroundPayload(sharedInfo.token);

        if (sharedPayload && sharedPayload.code) {
          if (Array.isArray(sharedPayload.libraries)) {
            for (const lib of sharedPayload.libraries) {
              if (lib && lib.name && lib.code) {
                controller.addLibrary(lib.name, lib.code, true);
              }
            }
          }
          await cargarDependenciasRemotas(sharedPayload.code, window.location.href, controller.librariesMap);
          controller.setMainProgram(sharedPayload.fileName || 'compartido.lili', sharedPayload.code);
          controller.run();
          return;
        }
      } catch (_) {}
    }

    // 1. Cargar librerías declaradas en `data-libs` / `?libs=`
    for (const libUrl of rawLibsList) {
      const stdResolved = LiliCode.Compiler.resolverLibreria(libUrl, []);
      if (stdResolved) {
        controller.addLibrary(stdResolved.name, stdResolved.code, true);
        continue;
      }
      try {
        const fullUrl = resolverUrlRelativa(libUrl, window.location.href);
        const code = await descargarTexto(fullUrl);
        controller.addLibrary(libUrl.split('/').pop(), code, true);
      } catch (_) {}
    }

    // 2. Procesar etiquetas <script type="text/lili"> (librerías y código principal)
    for (const tag of liliScripts) {
      const isLib = tag.hasAttribute('data-library') || tag.hasAttribute('data-libreria') || (tag !== mainScriptTag);
      const tagSrc = tag.getAttribute('src');
      const tagName = tag.getAttribute('data-name') || (tagSrc ? tagSrc.split('/').pop() : 'libreria.lili');

      if (tagSrc) {
        try {
          const fullUrl = resolverUrlRelativa(tagSrc, window.location.href);
          const code = await descargarTexto(fullUrl);
          if (isLib) {
            controller.addLibrary(tagName, code, true);
          } else {
            await cargarDependenciasRemotas(code, fullUrl, controller.librariesMap);
            controller.setMainProgram(tagName, code);
          }
        } catch (_) {
          if (!isLib) {
            controller.showLocalFilePrompt(tagName);
            return;
          }
        }
      } else {
        const inlineCode = tag.textContent || '';
        if (isLib) {
          controller.addLibrary(tagName, inlineCode, true);
        } else {
          try {
            await cargarDependenciasRemotas(inlineCode, window.location.href, controller.librariesMap);
          } catch (_) {}
          controller.setMainProgram(tag.getAttribute('data-name') || 'programa.lili', inlineCode);
        }
      }
    }

    // 3. Si se indicó `data-src="programa.lili"` o `?src=programa.lili`
    if (targetSrc) {
      const cleanFileName = targetSrc.split('/').pop() || 'programa.lili';
      try {
        const fullUrl = resolverUrlRelativa(targetSrc, window.location.href);
        const code = await descargarTexto(fullUrl);
        await cargarDependenciasRemotas(code, fullUrl, controller.librariesMap);
        controller.setMainProgram(cleanFileName, code);
        controller.run();
        return;
      } catch (_) {
        controller.showLocalFilePrompt(cleanFileName);
        return;
      }
    }

    // 4. Si había un `<script type="text/lili">` principal en línea, ejecutarlo; si es reproductor vacío, mostrar aviso de carga
    if (mainScriptTag) {
      controller.run();
    } else if (isPlayerPage) {
      controller.showLocalFilePrompt('programa.lili');
    }
  }

  const exported = {
    crearControladorEjecucion,
    autoIniciarDesdeHTML,
    cargarDependenciasRemotas
  };
  LiliCode.Embed = exported;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoIniciarDesdeHTML);
    } else {
      autoIniciarDesdeHTML();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
