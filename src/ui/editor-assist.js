/**
 * ============================================================================
 * LILI CODE — Asistente Pedagógico del Editor (Resaltado + Autocompletado)
 * ============================================================================
 * Proporciona una experiencia moderna y amigable sin librerías pesadas externas
 * y sin abrumar a estudiantes que recién comienzan:
 *  1. Resaltado de sintaxis en vivo sincronizado pixel a pixel con `<textarea>`
 *     (tolerante a código incompleto mientras el estudiante escribe).
 *  2. Autocompletado contextual en español (insensible a tildes):
 *      - Palabras clave, acciones de Lili en el lienzo, funciones y LiliDB.
 *      - Símbolos propios definidos por el estudiante (variables, funciones y
 *        procedimientos del archivo actual y librerías).
 *      - Sugerencias contextuales al escribir `importar "` o `color "`.
 *      - Ergonomía segura para principiantes: `Enter` NUNCA secuestra el salto
 *        de línea a menos que el usuario haya navegado la lista con las flechas
 *        (`Tab` o clic completan de inmediato; `Esc` cierra la sugerencia).
 *  3. Sangría inteligente automática (+2 espacios al abrir bloques `si`,
 *     `repetir`, `mientras`, `procedimiento`, `función`) y resaltado de `(...)`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('../compiler/errors.js');
  const { BUILTINS_RAW, COLORES_ESPANOL } = LiliCode.Builtins || require('../compiler/builtins.js');
  const { STANDARD_LIBRARIES } = LiliCode.Libraries || require('../examples/libraries.js');

  const STRUCTURE_KEYWORDS = new Set([
    'si', 'entonces', 'sino', 'sinosi', 'fin',
    'repetir', 'veces', 'mientras', 'hacer',
    'procedimiento', 'funcion', 'devolver', 'importar'
  ]);

  const IO_KEYWORDS = new Set(['mostrar', 'preguntar']);
  const BOOL_LOGIC_KEYWORDS = new Set(['verdadero', 'falso', 'y', 'o', 'no']);

  // Clasificar preestablecidos por categoría visual
  const TURTLE_SET = new Set();
  const DB_SET = new Set();
  const FN_SET = new Set();

  for (const b of BUILTINS_RAW) {
    const key = normalizarClave(b.name);
    if (b.kind === 'tortuga') {
      TURTLE_SET.add(key);
    } else if (key.startsWith('db_')) {
      DB_SET.add(key);
    } else {
      FN_SET.add(key);
    }
  }

  // Catálogo base de sugerencias de palabras clave del lenguaje
  const KEYWORD_COMPLETIONS = [
    {
      label: 'mostrar',
      insertText: 'mostrar ',
      category: 'Consola',
      hint: 'mostrar "Hola"',
      description: 'Muestra un texto o resultado en la consola.'
    },
    {
      label: 'preguntar',
      insertText: 'preguntar ',
      category: 'Consola',
      hint: 'preguntar "¿Tu nombre?"',
      description: 'Pide un dato al usuario y espera su respuesta.'
    },
    {
      label: 'si',
      insertText: 'si ',
      category: 'Decisión',
      hint: 'si condicion ... fin',
      description: 'Ejecuta un bloque si la condición se cumple.'
    },
    {
      label: 'sino',
      insertText: 'sino',
      category: 'Decisión',
      hint: 'sino',
      description: 'Camino alternativo cuando el "si" no se cumple.'
    },
    {
      label: 'repetir',
      insertText: 'repetir ',
      category: 'Bucle',
      hint: 'repetir 4 veces ... fin',
      description: 'Repite instrucciones una cantidad fija de veces.'
    },
    {
      label: 'veces',
      insertText: 'veces',
      category: 'Bucle',
      hint: 'repetir N veces',
      description: 'Acompaña a la instrucción repetir.'
    },
    {
      label: 'mientras',
      insertText: 'mientras ',
      category: 'Bucle',
      hint: 'mientras condicion ... fin',
      description: 'Repite instrucciones mientras la condición sea verdadera.'
    },
    {
      label: 'procedimiento',
      insertText: 'procedimiento ',
      category: 'Bloque propio',
      hint: 'procedimiento accion() ... fin',
      description: 'Crea una nueva acción reutilizable.'
    },
    {
      label: 'función',
      insertText: 'función ',
      category: 'Bloque propio',
      hint: 'función calcular(x) ... fin',
      description: 'Crea una función que calcula y devuelve un valor.'
    },
    {
      label: 'devolver',
      insertText: 'devolver ',
      category: 'Bloque propio',
      hint: 'devolver resultado',
      description: 'Entrega el resultado final de una función.'
    },
    {
      label: 'importar',
      insertText: 'importar "',
      category: 'Librería',
      hint: 'importar "geometria"',
      description: 'Carga funciones de una librería .lili.'
    },
    {
      label: 'fin',
      insertText: 'fin',
      category: 'Estructura',
      hint: 'fin',
      description: 'Cierra un bloque abierto (si, repetir, mientras, función).'
    },
    {
      label: 'verdadero',
      insertText: 'verdadero',
      category: 'Lógica',
      hint: 'verdadero',
      description: 'Valor lógico verdadero.'
    },
    {
      label: 'falso',
      insertText: 'falso',
      category: 'Lógica',
      hint: 'falso',
      description: 'Valor lógico falso.'
    }
  ];

  // Catálogo de sugerencias generado desde BUILTINS_RAW
  const BUILTIN_COMPLETIONS = BUILTINS_RAW.map(b => {
    const label = b.displayName || b.name;
    let insertText = label;
    if (b.kind === 'tortuga' && b.allowBareArgs && b.maxArgs > 0) {
      insertText = label + ' ';
    } else if (b.maxArgs > 0) {
      insertText = label + '(';
    }
    const shortCat = b.kind === 'tortuga'
      ? '🐾 Lili'
      : (b.name.startsWith('db_') ? 'Base de Datos' : 'Función');
    return {
      label,
      insertText,
      category: shortCat,
      hint: b.example || label,
      description: b.description || ''
    };
  });

  function escaparHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function esLetraIdent(ch) {
    if (!ch) return false;
    return /[a-zA-Z_áéíóúÁÉÍÓÚñÑüÜ]/.test(ch);
  }

  function esCaracterIdent(ch) {
    if (!ch) return false;
    return /[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]/.test(ch);
  }

  function esDigito(ch) {
    return ch >= '0' && ch <= '9';
  }

  /**
   * Encuentra el par de paréntesis coincidente adyacente al cursor (si existe)
   * ignorando paréntesis dentro de cadenas o comentarios `//`.
   * @param {string} source
   * @param {number} cursorIndex
   * @returns {Set<number>} Índices de los paréntesis coincidentes
   */
  function encontrarParentesisCoincidentes(source, cursorIndex) {
    const matched = new Set();
    if (typeof cursorIndex !== 'number' || cursorIndex < 0 || !source) return matched;

    let targetPos = -1;
    if (source[cursorIndex] === '(' || source[cursorIndex] === ')') {
      targetPos = cursorIndex;
    } else if (cursorIndex > 0 && (source[cursorIndex - 1] === '(' || source[cursorIndex - 1] === ')')) {
      targetPos = cursorIndex - 1;
    }
    if (targetPos < 0) return matched;

    // Construir mapa rápido de posiciones que son código real (no comentario ni string)
    const len = source.length;
    const mask = new Uint8Array(len); // 0 = código, 1 = texto/comentario
    let i = 0;
    while (i < len) {
      const ch = source[i];
      if (ch === '/' && source[i + 1] === '/') {
        while (i < len && source[i] !== '\n') {
          mask[i++] = 1;
        }
      } else if (ch === '"') {
        mask[i++] = 1;
        while (i < len && source[i] !== '"' && source[i] !== '\n') {
          if (source[i] === '\\' && i + 1 < len) mask[i++] = 1;
          mask[i++] = 1;
        }
        if (i < len && source[i] === '"') mask[i++] = 1;
      } else {
        i++;
      }
    }

    if (mask[targetPos] !== 0) return matched;

    const targetChar = source[targetPos];
    if (targetChar === '(') {
      let depth = 1;
      for (let p = targetPos + 1; p < len; p++) {
        if (mask[p] !== 0) continue;
        if (source[p] === '(') depth++;
        else if (source[p] === ')') {
          depth--;
          if (depth === 0) {
            matched.add(targetPos);
            matched.add(p);
            break;
          }
        }
      }
    } else if (targetChar === ')') {
      let depth = 1;
      for (let p = targetPos - 1; p >= 0; p--) {
        if (mask[p] !== 0) continue;
        if (source[p] === ')') depth++;
        else if (source[p] === '(') {
          depth--;
          if (depth === 0) {
            matched.add(targetPos);
            matched.add(p);
            break;
          }
        }
      }
    }
    return matched;
  }

  /**
   * Genera HTML seguro con resaltado de sintaxis preservando exactamente cada
   * salto de línea y espacio del código fuente para alineación 1:1 con `<textarea>`.
   *
   * @param {string} rawSource
   * @param {Object} [opts]
   * @param {number} [opts.cursorIndex]
   * @returns {string} HTML resaltado
   */
  function highlightLiliCode(rawSource, opts = {}) {
    const source = String(rawSource || '');
    const len = source.length;
    const matchedParens = typeof opts.cursorIndex === 'number'
      ? encontrarParentesisCoincidentes(source, opts.cursorIndex)
      : new Set();

    const out = [];
    let i = 0;

    while (i < len) {
      const ch = source[i];

      // 1. Comentarios de línea `// ...`
      if (ch === '/' && source[i + 1] === '/') {
        const start = i;
        while (i < len && source[i] !== '\n') i++;
        out.push(`<span class="tok-comment">${escaparHtml(source.slice(start, i))}</span>`);
        continue;
      }

      // 2. Cadenas de texto `"..."` (limitadas a la línea si aún no se cierran)
      if (ch === '"') {
        const start = i;
        i++; // saltar comilla inicial
        while (i < len && source[i] !== '"' && source[i] !== '\n') {
          if (source[i] === '\\' && i + 1 < len && source[i + 1] !== '\n') {
            i += 2;
          } else {
            i++;
          }
        }
        if (i < len && source[i] === '"') i++;
        out.push(`<span class="tok-string">${escaparHtml(source.slice(start, i))}</span>`);
        continue;
      }

      // 3. Números (enteros o decimales)
      if (esDigito(ch)) {
        const start = i;
        while (i < len && esDigito(source[i])) i++;
        if (source[i] === '.' && esDigito(source[i + 1])) {
          i++;
          while (i < len && esDigito(source[i])) i++;
        }
        out.push(`<span class="tok-number">${source.slice(start, i)}</span>`);
        continue;
      }

      // 4. Identificadores, palabras reservadas y funciones preestablecidas
      if (esLetraIdent(ch)) {
        const start = i;
        while (i < len && esCaracterIdent(source[i])) i++;
        const word = source.slice(start, i);
        const norm = normalizarClave(word);

        let cls = '';
        if (STRUCTURE_KEYWORDS.has(norm)) {
          cls = 'tok-kw';
        } else if (IO_KEYWORDS.has(norm)) {
          cls = 'tok-io';
        } else if (BOOL_LOGIC_KEYWORDS.has(norm)) {
          cls = 'tok-bool';
        } else if (TURTLE_SET.has(norm)) {
          cls = 'tok-turtle';
        } else if (DB_SET.has(norm)) {
          cls = 'tok-db';
        } else if (FN_SET.has(norm)) {
          cls = 'tok-fn';
        }

        if (cls) {
          out.push(`<span class="${cls}">${escaparHtml(word)}</span>`);
        } else {
          out.push(escaparHtml(word));
        }
        continue;
      }

      // 5. Paréntesis (con resaltado de par coincidente)
      if (ch === '(' || ch === ')') {
        if (matchedParens.has(i)) {
          out.push(`<span class="tok-paren-match">${ch}</span>`);
        } else {
          out.push(`<span class="tok-punct">${ch}</span>`);
        }
        i++;
        continue;
      }

      // 6. Operadores dobles y simples
      const two = source.slice(i, i + 2);
      if (two === '==' || two === '!=' || two === '<=' || two === '>=') {
        out.push(`<span class="tok-op">${escaparHtml(two)}</span>`);
        i += 2;
        continue;
      }
      if (ch === '=' || ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '%' || ch === '<' || ch === '>') {
        out.push(`<span class="tok-op">${escaparHtml(ch)}</span>`);
        i++;
        continue;
      }

      // 7. Espacios, saltos de línea y cualquier otro carácter literal
      out.push(escaparHtml(ch));
      i++;
    }

    // Regla estándar para sincronizar `<pre>` con `<textarea>` cuando termina en `\n`
    if (source.endsWith('\n') || source.length === 0) {
      out.push(' ');
    }

    return out.join('');
  }

  /**
   * Extrae identificadores definidos por el usuario en el código (procedimientos,
   * funciones, parámetros y variables asignadas) para ofrecerlos en el autocompletado.
   */
  function extraerSimbolosUsuario(source, extraSources = []) {
    const map = new Map();
    const textos = [String(source || ''), ...extraSources.map(s => String(s || ''))];

    const procRegex = /^\s*procedimiento\s+([a-zA-Z_áéíóúÁÉÍÓÚñÑüÜ][a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]*)\s*\(([^)]*)\)/gm;
    const funcRegex = /^\s*funci[oó]n\s+([a-zA-Z_áéíóúÁÉÍÓÚñÑüÜ][a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]*)\s*\(([^)]*)\)/gm;
    const varRegex = /^\s*([a-zA-Z_áéíóúÁÉÍÓÚñÑüÜ][a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]*)\s*=(?!=)/gm;

    for (const txt of textos) {
      let m;
      while ((m = procRegex.exec(txt)) !== null) {
        const name = m[1];
        const params = m[2].trim();
        const norm = normalizarClave(name);
        if (!map.has(norm)) {
          map.set(norm, {
            label: name,
            insertText: params ? `${name}(` : `${name}()`,
            category: 'Tu procedimiento',
            hint: `${name}(${params})`,
            description: 'Procedimiento definido en tu proyecto.'
          });
        }
      }
      while ((m = funcRegex.exec(txt)) !== null) {
        const name = m[1];
        const params = m[2].trim();
        const norm = normalizarClave(name);
        if (!map.has(norm)) {
          map.set(norm, {
            label: name,
            insertText: params ? `${name}(` : `${name}()`,
            category: 'Tu función',
            hint: `${name}(${params})`,
            description: 'Función definida en tu proyecto.'
          });
        }
      }
      while ((m = varRegex.exec(txt)) !== null) {
        const name = m[1];
        const norm = normalizarClave(name);
        if (
          !map.has(norm) &&
          !STRUCTURE_KEYWORDS.has(norm) &&
          !IO_KEYWORDS.has(norm) &&
          !BOOL_LOGIC_KEYWORDS.has(norm) &&
          !TURTLE_SET.has(norm) &&
          !DB_SET.has(norm) &&
          !FN_SET.has(norm)
        ) {
          map.set(norm, {
            label: name,
            insertText: name,
            category: 'Tu variable',
            hint: name,
            description: 'Variable guardada en tu programa.'
          });
        }
      }
    }

    return Array.from(map.values());
  }

  /**
   * Calcula las sugerencias de autocompletado según el código y la posición del cursor.
   *
   * @param {string} rawSource
   * @param {number} cursorIndex
   * @param {Object} [opts]
   * @param {Array<{name:string, code?:string}>} [opts.customLibraries]
   * @param {number} [opts.minPrefixLength=2]
   * @param {number} [opts.maxItems=6]
   */
  function computeCompletions(rawSource, cursorIndex, opts = {}) {
    const source = String(rawSource || '');
    const pos = Math.max(0, Math.min(source.length, Number(cursorIndex) || 0));
    const lineStart = source.lastIndexOf('\n', pos - 1) + 1;
    const lineBeforeCursor = source.slice(lineStart, pos);

    // No sugerir nada dentro de comentarios `//`
    if (/\/\//.test(lineBeforeCursor)) {
      return { items: [], replaceStart: pos, replaceEnd: pos, prefix: '' };
    }

    // 1. Sugerencia contextual dentro de `importar "..."`
    const importMatch = /^\s*importar\s+"([^"]*)$/.exec(lineBeforeCursor);
    if (importMatch) {
      const typed = importMatch[1];
      const normTyped = normalizarClave(typed);
      const replaceStart = pos - typed.length;
      const hasClosingQuote = source[pos] === '"';

      const libs = [
        ...(Array.isArray(STANDARD_LIBRARIES) ? STANDARD_LIBRARIES.map(s => ({
          id: s.id,
          title: s.title || 'Librería estándar'
        })) : []),
        ...((opts.customLibraries || []).map(c => ({
          id: String(c.name || '').replace(/\.lili$/i, ''),
          title: 'Tu librería adjunta'
        })))
      ];

      const items = libs
        .filter(l => l.id && normalizarClave(l.id).startsWith(normTyped))
        .slice(0, 6)
        .map(l => ({
          label: `"${l.id}"`,
          insertText: hasClosingQuote ? l.id : `${l.id}"`,
          category: 'Librería',
          hint: `importar "${l.id}"`,
          description: l.title
        }));

      return { items, replaceStart, replaceEnd: pos, prefix: typed, kind: 'import' };
    }

    // 2. Sugerencia contextual de colores en español dentro de `color "..."` o `color("..."`
    const colorMatch = /\bcolor\s*\(?\s*"([^"]*)$/.exec(lineBeforeCursor);
    if (colorMatch) {
      const typed = colorMatch[1];
      const normTyped = normalizarClave(typed);
      const replaceStart = pos - typed.length;
      const hasClosingQuote = source[pos] === '"';

      const items = Object.entries(COLORES_ESPANOL)
        .filter(([name]) => normalizarClave(name).startsWith(normTyped))
        .slice(0, 6)
        .map(([name, hex]) => ({
          label: `"${name}"`,
          insertText: hasClosingQuote ? name : `${name}"`,
          category: 'Color',
          hint: hex,
          colorSwatch: hex,
          description: `Pinta el trazo de Lili de color ${name}.`
        }));

      return { items, replaceStart, replaceEnd: pos, prefix: typed, kind: 'color' };
    }

    // No sugerir palabras clave dentro de cadenas de texto normales
    const quoteCount = (lineBeforeCursor.match(/"/g) || []).length;
    if (quoteCount % 2 === 1) {
      return { items: [], replaceStart: pos, replaceEnd: pos, prefix: '' };
    }

    // 3. Extraer prefijo de identificador junto al cursor
    let wordStart = pos;
    while (wordStart > lineStart && esCaracterIdent(source[wordStart - 1])) {
      wordStart--;
    }
    let wordEnd = pos;
    while (wordEnd < source.length && esCaracterIdent(source[wordEnd])) {
      wordEnd++;
    }

    const prefix = source.slice(wordStart, pos);
    const fullWord = source.slice(wordStart, wordEnd);
    const minLen = opts.minPrefixLength !== undefined ? opts.minPrefixLength : 2;

    if (prefix.length < minLen || esDigito(prefix[0])) {
      return { items: [], replaceStart: wordStart, replaceEnd: wordEnd, prefix };
    }

    const normPrefix = normalizarClave(prefix);
    const normFull = normalizarClave(fullWord);

    const extraCodes = (opts.customLibraries || []).map(l => l.code || '');
    const userSymbols = extraerSimbolosUsuario(source, extraCodes);
    const allCandidates = [...KEYWORD_COMPLETIONS, ...BUILTIN_COMPLETIONS, ...userSymbols];

    const prefixMatches = [];
    const containsMatches = [];
    const seen = new Set();

    for (const item of allCandidates) {
      const normLabel = normalizarClave(item.label);
      if (seen.has(normLabel)) continue;
      // Si el estudiante ya escribió la palabra completa exacta (ej. `fin` o `si`), no estorbar
      if (normLabel === normFull && fullWord.length === prefix.length) continue;

      if (normLabel.startsWith(normPrefix)) {
        seen.add(normLabel);
        prefixMatches.push(item);
      } else if (normPrefix.length >= 3 && normLabel.includes(normPrefix)) {
        seen.add(normLabel);
        containsMatches.push(item);
      }
    }

    const maxItems = opts.maxItems || 6;
    const combined = [...prefixMatches, ...containsMatches].slice(0, maxItems);

    // Si después de `wordEnd` ya hay un `(`, evitar insertar un segundo `(`
    const nextChar = source[wordEnd] || '';
    const adjusted = combined.map(it => {
      if (nextChar === '(' && it.insertText.endsWith('(')) {
        return { ...it, insertText: it.insertText.slice(0, -1) };
      }
      if (nextChar === ' ' && it.insertText.endsWith(' ')) {
        return { ...it, insertText: it.insertText.slice(0, -1) };
      }
      return it;
    });

    return {
      items: adjusted,
      replaceStart: wordStart,
      replaceEnd: wordEnd,
      prefix,
      kind: 'ident'
    };
  }

  /**
   * Calcula la sangría inteligente al presionar `Enter`.
   */
  function computeSmartEnter(rawSource, selStart, selEnd) {
    const source = String(rawSource || '');
    const start = Math.max(0, Math.min(source.length, Number(selStart) || 0));
    const end = Math.max(start, Math.min(source.length, Number(selEnd) || start));

    const lineStart = source.lastIndexOf('\n', start - 1) + 1;
    const currentLineBefore = source.slice(lineStart, start);
    const indentMatch = /^([ \t]*)/.exec(currentLineBefore);
    const baseIndent = indentMatch ? indentMatch[1].replace(/\t/g, '  ') : '';

    // Limpiar comentarios al final de la línea para evaluar si abre un bloque
    const cleanLine = currentLineBefore.replace(/\/\/.*$/, '').trim();
    const firstWordMatch = /^([a-zA-Z_áéíóúÁÉÍÓÚñÑüÜ]+)/.exec(cleanLine);
    const firstNorm = firstWordMatch ? normalizarClave(firstWordMatch[1]) : '';

    const opensBlock = (
      firstNorm === 'si' ||
      firstNorm === 'sino' ||
      firstNorm === 'sinosi' ||
      firstNorm === 'repetir' ||
      firstNorm === 'mientras' ||
      firstNorm === 'procedimiento' ||
      firstNorm === 'funcion'
    ) && !/\bfin\s*$/i.test(cleanLine);

    const nextIndent = opensBlock ? (baseIndent + '  ') : baseIndent;
    const insertStr = '\n' + nextIndent;
    const newValue = source.slice(0, start) + insertStr + source.slice(end);
    const newCursor = start + insertStr.length;

    return {
      value: newValue,
      cursor: newCursor
    };
  }

  /**
   * Gestor de historial Deshacer / Rehacer (Undo / Redo) del editor de código.
   * Agrupa pulsaciones continuas por palabras y mantiene pasos atómicos para
   * bloques rápidos, autocompletado, sangría, pegado y restauración, preservando
   * siempre la posición exacta del cursor y la selección antes y después de editar.
   */
  class EditorHistoryManager {
    constructor(opts = {}) {
      this.maxEntries = Math.max(10, Number(opts.maxEntries) || 200);
      this.coalesceWindowMs = Number(opts.coalesceWindowMs) >= 0 ? Number(opts.coalesceWindowMs) : 900;
      this._listeners = [];
      this.entries = [];
      this.index = -1;

      if (typeof opts.initialValue === 'string') {
        this.reset(opts.initialValue, opts.selectionStart || 0, opts.selectionEnd);
      }
    }

    onChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }

    _notify() {
      const snapshot = {
        canUndo: this.canUndo(),
        canRedo: this.canRedo(),
        index: this.index,
        count: this.entries.length
      };
      for (const fn of this._listeners) {
        try { fn(snapshot); } catch (_) {}
      }
    }

    _clamp(val, min, max) {
      const num = Number(val);
      if (Number.isNaN(num)) return min;
      return Math.max(min, Math.min(max, num));
    }

    reset(value = '', selectionStart = 0, selectionEnd = selectionStart) {
      const str = String(value == null ? '' : value);
      const s = this._clamp(selectionStart, 0, str.length);
      const e = this._clamp(selectionEnd === undefined ? s : selectionEnd, s, str.length);
      this.entries = [{
        value: str,
        selectionStart: s,
        selectionEnd: e,
        lastCaretStart: s,
        lastCaretEnd: e,
        timestamp: Date.now(),
        coalesceKind: null
      }];
      this.index = 0;
      this._notify();
    }

    canUndo() {
      return this.index > 0;
    }

    canRedo() {
      return this.index >= 0 && this.index < this.entries.length - 1;
    }

    getCurrent() {
      return this.index >= 0 ? this.entries[this.index] : null;
    }

    updateSelection(selectionStart, selectionEnd = selectionStart) {
      const cur = this.getCurrent();
      if (!cur) return;
      const s = this._clamp(selectionStart, 0, cur.value.length);
      const e = this._clamp(selectionEnd === undefined ? s : selectionEnd, s, cur.value.length);
      if (s !== cur.selectionStart || e !== cur.selectionEnd) {
        cur.coalesceKind = null;
      }
      cur.lastCaretStart = s;
      cur.lastCaretEnd = e;
    }

    _classifyCoalesce(prevValue, nextValue, prevStart, prevEnd, nextStart, nextEnd, inputType) {
      if (prevStart !== prevEnd || nextStart !== nextEnd) return null;
      if (inputType && /Paste|Cut|Drop|History|Replacement/i.test(String(inputType))) {
        return null;
      }

      const delta = nextValue.length - prevValue.length;

      if (delta === 1 && nextStart === prevStart + 1) {
        if (
          nextValue.slice(0, prevStart) !== prevValue.slice(0, prevStart) ||
          nextValue.slice(nextStart) !== prevValue.slice(prevStart)
        ) {
          return null;
        }
        const ch = nextValue[prevStart];
        if (ch === '\n' || ch === '\r') return null;
        if (ch === ' ' || ch === '\t') return 'insert-space';
        if (esCaracterIdent(ch) || esDigito(ch)) return 'insert-word';
        return null;
      }

      if (delta === -1) {
        // Backspace de un carácter
        if (
          nextStart === prevStart - 1 &&
          nextValue.slice(0, nextStart) === prevValue.slice(0, nextStart) &&
          nextValue.slice(nextStart) === prevValue.slice(prevStart)
        ) {
          if (prevValue[nextStart] === '\n' || prevValue[nextStart] === '\r') return null;
          return 'delete-back';
        }
        // Supr (Delete hacia adelante) de un carácter
        if (
          nextStart === prevStart &&
          nextValue.slice(0, nextStart) === prevValue.slice(0, nextStart) &&
          nextValue.slice(nextStart) === prevValue.slice(prevStart + 1)
        ) {
          if (prevValue[prevStart] === '\n' || prevValue[prevStart] === '\r') return null;
          return 'delete-fwd';
        }
      }

      return null;
    }

    record(newValue, selectionStart, selectionEnd = selectionStart, opts = {}) {
      const val = String(newValue == null ? '' : newValue);
      if (this.index < 0) {
        this.reset(val, selectionStart, selectionEnd);
        return false;
      }

      const cur = this.entries[this.index];
      const s = this._clamp(selectionStart, 0, val.length);
      const e = this._clamp(selectionEnd === undefined ? s : selectionEnd, s, val.length);

      if (cur.value === val) {
        cur.lastCaretStart = s;
        cur.lastCaretEnd = e;
        return false;
      }

      // Al realizar una nueva edición se descarta la rama futura de Rehacer
      if (this.index < this.entries.length - 1) {
        this.entries.length = this.index + 1;
      }

      const now = typeof opts.now === 'number' ? opts.now : Date.now();
      const atomic = Boolean(opts.atomic);
      const kind = atomic
        ? null
        : this._classifyCoalesce(cur.value, val, cur.lastCaretStart, cur.lastCaretEnd, s, e, opts.inputType);

      const canMerge =
        this.index > 0 &&
        !atomic &&
        kind !== null &&
        cur.coalesceKind !== null &&
        (now - cur.timestamp) <= this.coalesceWindowMs &&
        cur.lastCaretStart === cur.selectionStart &&
        cur.lastCaretEnd === cur.selectionEnd &&
        (cur.coalesceKind === kind || (cur.coalesceKind === 'insert-word' && kind === 'insert-space'));

      if (canMerge) {
        cur.value = val;
        cur.selectionStart = s;
        cur.selectionEnd = e;
        cur.lastCaretStart = s;
        cur.lastCaretEnd = e;
        cur.timestamp = now;
        cur.coalesceKind = kind;
        this._notify();
        return true;
      }

      this.entries.push({
        value: val,
        selectionStart: s,
        selectionEnd: e,
        lastCaretStart: s,
        lastCaretEnd: e,
        timestamp: now,
        coalesceKind: kind
      });

      if (this.entries.length > this.maxEntries) {
        this.entries.shift();
      }
      this.index = this.entries.length - 1;
      this._notify();
      return true;
    }

    undo() {
      if (!this.canUndo()) return null;
      this.entries[this.index].coalesceKind = null;
      this.index--;
      const target = this.entries[this.index];
      target.coalesceKind = null;
      const selStart = typeof target.lastCaretStart === 'number' ? target.lastCaretStart : target.selectionStart;
      const selEnd = typeof target.lastCaretEnd === 'number' ? target.lastCaretEnd : target.selectionEnd;
      this._notify();
      return {
        value: target.value,
        selectionStart: selStart,
        selectionEnd: selEnd
      };
    }

    redo() {
      if (!this.canRedo()) return null;
      this.index++;
      const target = this.entries[this.index];
      target.coalesceKind = null;
      target.lastCaretStart = target.selectionStart;
      target.lastCaretEnd = target.selectionEnd;
      this._notify();
      return {
        value: target.value,
        selectionStart: target.selectionStart,
        selectionEnd: target.selectionEnd
      };
    }
  }

  /**
   * Controlador DOM que conecta el resaltado en vivo, Deshacer/Rehacer y el
   * popup de autocompletado a `<textarea id="codeEditor">`.
   */
  class EditorAssistController {
    constructor(opts = {}) {
      this.textarea = opts.textarea;
      this.syntaxLayer = opts.syntaxLayer;
      this.popupEl = opts.popupEl;
      this.getCustomLibraries = opts.getCustomLibraries || (() => []);
      this.onCodeChanged = opts.onCodeChanged || (() => {});
      this.history = new EditorHistoryManager({
        initialValue: this.textarea ? this.textarea.value : '',
        selectionStart: this.textarea ? (this.textarea.selectionStart || 0) : 0,
        selectionEnd: this.textarea ? (this.textarea.selectionEnd || 0) : 0
      });
      if (typeof opts.onHistoryChange === 'function') {
        this.history.onChange(opts.onHistoryChange);
      }

      this.state = {
        open: false,
        items: [],
        selectedIndex: 0,
        userNavigated: false,
        replaceStart: 0,
        replaceEnd: 0
      };

      if (this.textarea && this.syntaxLayer) {
        this._bindEvents();
        this.textarea.classList.add('has-syntax-overlay');
        this.refreshSyntax();
      }
    }

    _bindEvents() {
      this.textarea.addEventListener('scroll', () => this.syncScroll());

      this.textarea.addEventListener('beforeinput', (ev) => {
        if (ev.inputType === 'historyUndo') {
          ev.preventDefault();
          this.undo();
          return;
        }
        if (ev.inputType === 'historyRedo') {
          ev.preventDefault();
          this.redo();
          return;
        }
        const cur = this.history.getCurrent();
        if (cur && cur.value === this.textarea.value) {
          this.history.updateSelection(this.textarea.selectionStart, this.textarea.selectionEnd);
        }
      });

      this.textarea.addEventListener('input', (ev) => {
        this.history.record(
          this.textarea.value,
          this.textarea.selectionStart,
          this.textarea.selectionEnd,
          { inputType: ev && ev.inputType ? ev.inputType : '' }
        );
        this.refreshSyntax();
        this.updateAutocomplete();
      });

      const syncCaret = () => {
        const cur = this.history.getCurrent();
        if (cur && cur.value === this.textarea.value) {
          this.history.updateSelection(this.textarea.selectionStart, this.textarea.selectionEnd);
        }
      };

      this.textarea.addEventListener('mouseup', syncCaret);
      this.textarea.addEventListener('select', syncCaret);
      this.textarea.addEventListener('keyup', syncCaret);

      this.textarea.addEventListener('click', () => {
        syncCaret();
        this.refreshSyntax();
        this.closePopup();
      });

      this.textarea.addEventListener('blur', () => {
        // Pequeño retardo para permitir clic con el ratón sobre una sugerencia
        setTimeout(() => this.closePopup(), 140);
      });

      if (this.popupEl) {
        this.popupEl.addEventListener('mousedown', (ev) => {
          const row = ev.target.closest('[data-ac-idx]');
          if (!row) return;
          ev.preventDefault();
          const idx = Number(row.getAttribute('data-ac-idx'));
          this.acceptCompletion(idx);
        });
      }
    }

    resetHistory(value, selectionStart = 0, selectionEnd = selectionStart) {
      const targetVal = value !== undefined ? value : (this.textarea ? this.textarea.value : '');
      this.history.reset(targetVal, selectionStart, selectionEnd);
    }

    canUndo() {
      return this.history.canUndo();
    }

    canRedo() {
      return this.history.canRedo();
    }

    applyEdit(newValue, selectionStart, selectionEnd = selectionStart, opts = { atomic: true }) {
      if (!this.textarea) return;
      const cur = this.history.getCurrent();
      if (cur && cur.value === this.textarea.value) {
        this.history.updateSelection(this.textarea.selectionStart, this.textarea.selectionEnd);
      }
      this.textarea.value = newValue;
      this.textarea.setSelectionRange(selectionStart, selectionEnd);
      this.history.record(newValue, selectionStart, selectionEnd, opts);
      this.refreshSyntax();
      this.onCodeChanged();
    }

    _ensureCursorVisible() {
      if (!this.textarea) return;
      const pos = this.textarea.selectionStart || 0;
      const lineIdx = this.textarea.value.slice(0, pos).split('\n').length - 1;
      const lineHeight = 22;
      const lineTop = lineIdx * lineHeight;
      const viewHeight = this.textarea.clientHeight || 240;
      if (lineTop < this.textarea.scrollTop) {
        this.textarea.scrollTop = Math.max(0, lineTop - lineHeight);
      } else if (lineTop + lineHeight * 2 > this.textarea.scrollTop + viewHeight) {
        this.textarea.scrollTop = Math.max(0, lineTop - viewHeight + lineHeight * 3);
      }
    }

    undo() {
      if (!this.textarea) return false;
      const prev = this.history.undo();
      if (!prev) return false;
      this.closePopup();
      this.textarea.value = prev.value;
      this.textarea.focus();
      this.textarea.setSelectionRange(prev.selectionStart, prev.selectionEnd);
      this._ensureCursorVisible();
      this.refreshSyntax();
      this.onCodeChanged();
      return true;
    }

    redo() {
      if (!this.textarea) return false;
      const next = this.history.redo();
      if (!next) return false;
      this.closePopup();
      this.textarea.value = next.value;
      this.textarea.focus();
      this.textarea.setSelectionRange(next.selectionStart, next.selectionEnd);
      this._ensureCursorVisible();
      this.refreshSyntax();
      this.onCodeChanged();
      return true;
    }

    syncScroll() {
      if (!this.syntaxLayer || !this.textarea) return;
      this.syntaxLayer.scrollTop = this.textarea.scrollTop;
      this.syntaxLayer.scrollLeft = this.textarea.scrollLeft;
    }

    refreshSyntax() {
      if (!this.syntaxLayer || !this.textarea) return;
      const cursor = this.textarea.selectionStart === this.textarea.selectionEnd
        ? this.textarea.selectionStart
        : -1;
      this.syntaxLayer.innerHTML = highlightLiliCode(this.textarea.value, { cursorIndex: cursor });
      this.syncScroll();
    }

    updateAutocomplete() {
      if (!this.popupEl || !this.textarea) return;
      if (this.textarea.selectionStart !== this.textarea.selectionEnd) {
        this.closePopup();
        return;
      }

      const res = computeCompletions(this.textarea.value, this.textarea.selectionStart, {
        customLibraries: this.getCustomLibraries()
      });

      if (!res.items || res.items.length === 0) {
        this.closePopup();
        return;
      }

      this.state.open = true;
      this.state.items = res.items;
      this.state.selectedIndex = 0;
      this.state.userNavigated = false;
      this.state.replaceStart = res.replaceStart;
      this.state.replaceEnd = res.replaceEnd;

      this._renderPopup();
      this._positionPopup();
    }

    _renderPopup() {
      if (!this.popupEl) return;
      let html = '';
      this.state.items.forEach((it, idx) => {
        const isSel = idx === this.state.selectedIndex;
        const swatch = it.colorSwatch
          ? `<span class="ac-color-dot" style="background:${escaparHtml(it.colorSwatch)}"></span>`
          : '';
        html += `
          <button type="button" class="ac-item ${isSel ? 'active' : ''}" data-ac-idx="${idx}">
            <div class="ac-item-main">
              ${swatch}
              <span class="ac-item-label">${escaparHtml(it.label)}</span>
              <span class="ac-item-cat">${escaparHtml(it.category)}</span>
            </div>
            <span class="ac-item-hint">${escaparHtml(it.hint || '')}</span>
          </button>`;
      });
      html += `<div class="ac-footer">Presiona <kbd>Tab</kbd> o haz clic para completar • <kbd>Esc</kbd> para cerrar</div>`;
      this.popupEl.innerHTML = html;
      this.popupEl.classList.remove('hidden');
    }

    _positionPopup() {
      if (!this.popupEl || !this.textarea) return;
      const pos = this.textarea.selectionStart || 0;
      const before = this.textarea.value.slice(0, pos);
      const lines = before.split('\n');
      const lineIdx = lines.length - 1;
      const colIdx = lines[lines.length - 1].length;

      const lineHeight = 22;
      const charWidth = 8.4;
      const padTop = 12;
      const padLeft = 12;

      let top = padTop + ((lineIdx + 1) * lineHeight) - this.textarea.scrollTop + 4;
      let left = padLeft + (colIdx * charWidth) - this.textarea.scrollLeft;

      const wrapHeight = this.textarea.clientHeight || 280;
      const wrapWidth = this.textarea.clientWidth || 360;

      // Si está muy abajo en el editor, mostrar encima de la línea actual
      if (top + 190 > wrapHeight && lineIdx > 4) {
        top = Math.max(6, padTop + (lineIdx * lineHeight) - this.textarea.scrollTop - 186);
      }
      left = Math.max(8, Math.min(left, Math.max(12, wrapWidth - 275)));

      this.popupEl.style.top = `${Math.round(top)}px`;
      this.popupEl.style.left = `${Math.round(left)}px`;
    }

    closePopup() {
      this.state.open = false;
      this.state.items = [];
      this.state.userNavigated = false;
      if (this.popupEl) {
        this.popupEl.classList.add('hidden');
      }
    }

    acceptCompletion(index = this.state.selectedIndex) {
      if (!this.state.open || !this.state.items[index]) return false;
      const item = this.state.items[index];
      const val = this.textarea.value;
      const before = val.slice(0, this.state.replaceStart);
      const after = val.slice(this.state.replaceEnd);
      const nextVal = before + item.insertText + after;
      const newPos = before.length + item.insertText.length;
      this.closePopup();
      this.textarea.focus();
      this.applyEdit(nextVal, newPos, newPos, { atomic: true });
      return true;
    }

    /**
     * Procesa eventos de teclado del editor. Devuelve `true` si el evento fue
     * consumido por el asistente (deshacer/rehacer, autocompletado, sangría o cierre de pares).
     */
    handleKeyDown(ev) {
      if (!this.textarea) return false;

      // 0. Atajos universales Deshacer (Ctrl/Cmd+Z) y Rehacer (Ctrl/Cmd+Y o Ctrl/Cmd+Shift+Z)
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
        const keyLower = String(ev.key || '').toLowerCase();
        if (keyLower === 'z' && !ev.shiftKey) {
          ev.preventDefault();
          this.undo();
          return true;
        }
        if ((keyLower === 'z' && ev.shiftKey) || (keyLower === 'y' && !ev.shiftKey)) {
          ev.preventDefault();
          this.redo();
          return true;
        }
      }

      // 1. Navegación cuando el menú de autocompletado está abierto
      if (this.state.open && this.state.items.length > 0) {
        if (ev.key === 'ArrowDown') {
          ev.preventDefault();
          this.state.selectedIndex = (this.state.selectedIndex + 1) % this.state.items.length;
          this.state.userNavigated = true;
          this._renderPopup();
          return true;
        }
        if (ev.key === 'ArrowUp') {
          ev.preventDefault();
          this.state.selectedIndex = (this.state.selectedIndex - 1 + this.state.items.length) % this.state.items.length;
          this.state.userNavigated = true;
          this._renderPopup();
          return true;
        }
        if (ev.key === 'Escape') {
          ev.preventDefault();
          this.closePopup();
          return true;
        }
        if (ev.key === 'Tab' && !ev.shiftKey) {
          ev.preventDefault();
          return this.acceptCompletion();
        }
        if (ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey && this.state.userNavigated) {
          ev.preventDefault();
          return this.acceptCompletion();
        }
      }

      // 2. Atajo manual `Ctrl + Espacio` para abrir sugerencias
      if (ev.ctrlKey && ev.code === 'Space') {
        ev.preventDefault();
        const res = computeCompletions(this.textarea.value, this.textarea.selectionStart, {
          customLibraries: this.getCustomLibraries(),
          minPrefixLength: 1
        });
        if (res.items.length > 0) {
          this.state.open = true;
          this.state.items = res.items;
          this.state.selectedIndex = 0;
          this.state.userNavigated = true;
          this.state.replaceStart = res.replaceStart;
          this.state.replaceEnd = res.replaceEnd;
          this._renderPopup();
          this._positionPopup();
        }
        return true;
      }

      // 3. Salto de línea con sangría inteligente
      if (ev.key === 'Enter' && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) {
        ev.preventDefault();
        this.closePopup();
        const next = computeSmartEnter(
          this.textarea.value,
          this.textarea.selectionStart,
          this.textarea.selectionEnd
        );
        this.applyEdit(next.value, next.cursor, next.cursor, { atomic: true });
        return true;
      }

      // 4. Cierre suave de paréntesis y comillas
      if (!ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        const s = this.textarea.selectionStart;
        const e = this.textarea.selectionEnd;
        const val = this.textarea.value;

        if (s === e && (ev.key === ')' || ev.key === '"') && val[s] === ev.key) {
          ev.preventDefault();
          this.textarea.setSelectionRange(s + 1, s + 1);
          this.history.updateSelection(s + 1, s + 1);
          this.refreshSyntax();
          return true;
        }

        if (s === e && ev.key === '(' && (!val[s] || /[\s)]/.test(val[s]))) {
          ev.preventDefault();
          this.applyEdit(val.slice(0, s) + '()' + val.slice(e), s + 1, s + 1, { atomic: true });
          return true;
        }
      }

      // Actualizar resaltado de paréntesis tras mover el cursor con flechas
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
        setTimeout(() => this.refreshSyntax(), 0);
      }

      return false;
    }
  }

  const exported = {
    highlightLiliCode,
    computeCompletions,
    computeSmartEnter,
    extraerSimbolosUsuario,
    encontrarParentesisCoincidentes,
    EditorHistoryManager,
    EditorAssistController
  };

  LiliCode.EditorAssist = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
