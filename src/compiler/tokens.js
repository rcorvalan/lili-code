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
