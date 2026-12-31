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
