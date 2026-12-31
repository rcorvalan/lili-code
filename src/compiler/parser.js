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
