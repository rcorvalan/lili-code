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
