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
