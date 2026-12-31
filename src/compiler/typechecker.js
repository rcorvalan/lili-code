/**
 * ============================================================================
 * LILI CODE — Motor de Inferencia y Verificación de Tipos para C (typechecker.js)
 * ============================================================================
 * Propósito educativo y técnico:
 * JavaScript, Python y PHP tienen tipado dinámico, pero C exige conocer en
 * tiempo de compilación el tipo exacto de cada variable, parámetro y función
 * (`double`, `const char*`, `bool`, `void`).
 *
 * Este módulo recorre el AST sin modificar el código original y:
 *  1. Infiere tipos para todas las variables globales, locales, parámetros y
 *     valores de retorno de funciones propias.
 *  2. Detecta si una variable cambia de tipo (ej. primero guarda un número y
 *     después un texto) y emite un `LiliError` claro, en español y sin jerga,
 *     explicando por qué C no lo permite y cómo solucionarlo.
 *  3. Anota cada expresión con su tipo estático para que el generador de C
 *     sepa cuándo usar `strcmp`, concatenación dinámica o suma numérica.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { LiliError, normalizarClave } = LiliCode.Errors || require('./errors.js');
  const { LiliType, obtenerBuiltin } = LiliCode.Builtins || require('./builtins.js');
  const { NodeType } = LiliCode.AST || require('./ast.js');

  const NOMBRES_TIPO = {
    [LiliType.NUMERO]: 'número',
    [LiliType.TEXTO]: 'texto',
    [LiliType.LOGICO]: 'valor lógico (verdadero/falso)',
    [LiliType.VACIO]: 'vacío (sin valor)'
  };

  function etiquetaTipo(t) {
    return NOMBRES_TIPO[t] || t;
  }

  /**
   * Ejecuta la inferencia y verificación estática de tipos sobre el AST.
   * @param {Object} programAST
   * @param {string} [source='']
   * @returns {{
   *   globalVars: Map<string, {type: string, firstLine: number}>,
   *   subroutines: Map<string, {decl: Object, paramTypes: string[], returnType: string, localVars: Map}>,
   *   exprTypes: WeakMap<Object, string>
   * }}
   */
  function inferirTiposParaC(programAST, source = '') {
    const exprTypes = new WeakMap();
    const subroutines = new Map(); // normName -> info

    // 1. Registrar firmas iniciales de funciones y procedimientos del usuario
    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        subroutines.set(normalizarClave(node.name), {
          decl: node,
          paramTypes: new Array(node.params.length).fill(null),
          returnType: node.kind === 'procedimiento' ? LiliType.VACIO : null,
          localVars: new Map()
        });
      }
    }

    function errorTipo(line, title, message, suggestion, teacherTip = '') {
      throw new LiliError({
        stage: 'tipos',
        line,
        title,
        message,
        suggestion,
        teacherTip: teacherTip || 'En JavaScript, Python y PHP una variable puede cambiar de tipo, pero en C cada variable tiene un cajón de memoria fijo (número, texto o lógico) durante todo el programa.'
      }).attachSource(source);
    }

    // 2. Deducir restricciones de parámetros desde el interior de cada función/procedimiento (2 pasadas para propagar llamadas entre funciones de librería)
    for (let pass = 0; pass < 2; pass++) {
      for (const info of subroutines.values()) {
        deducirParametrosDesdeCuerpo(info);
      }
    }

    function deducirParametrosDesdeCuerpo(info) {
      const paramIndex = new Map();
      info.decl.params.forEach((p, idx) => paramIndex.set(p, idx));

      function imponerTipoParam(expr, expectedType) {
        if (!expr || !expectedType || expectedType === LiliType.CUALQUIERA) return;
        if (expr.type === NodeType.Identifier && paramIndex.has(expr.name)) {
          const idx = paramIndex.get(expr.name);
          if (!info.paramTypes[idx]) {
            info.paramTypes[idx] = expectedType;
          }
        }
      }

      function escanearExpr(e, expected = null) {
        if (!e) return;
        if (expected) imponerTipoParam(e, expected);

        if (e.type === NodeType.UnaryExpr) {
          escanearExpr(e.argument, e.operator === 'no' ? LiliType.LOGICO : LiliType.NUMERO);
        } else if (e.type === NodeType.BinaryExpr) {
          const op = e.operator;
          if (op === '-' || op === '*' || op === '/' || op === '%' || op === '<' || op === '<=' || op === '>' || op === '>=') {
            escanearExpr(e.left, LiliType.NUMERO);
            escanearExpr(e.right, LiliType.NUMERO);
          } else if (op === 'y' || op === 'o') {
            escanearExpr(e.left, LiliType.LOGICO);
            escanearExpr(e.right, LiliType.LOGICO);
          } else if (op === '==' || op === '!=') {
            if (e.right.type === NodeType.NumberLiteral) escanearExpr(e.left, LiliType.NUMERO);
            else if (e.right.type === NodeType.StringLiteral) escanearExpr(e.left, LiliType.TEXTO);
            else if (e.right.type === NodeType.BooleanLiteral) escanearExpr(e.left, LiliType.LOGICO);
            if (e.left.type === NodeType.NumberLiteral) escanearExpr(e.right, LiliType.NUMERO);
            else if (e.left.type === NodeType.StringLiteral) escanearExpr(e.right, LiliType.TEXTO);
            else if (e.left.type === NodeType.BooleanLiteral) escanearExpr(e.right, LiliType.LOGICO);
            escanearExpr(e.left);
            escanearExpr(e.right);
          } else {
            escanearExpr(e.left);
            escanearExpr(e.right);
          }
        } else if (e.type === NodeType.CallExpr && e.isBuiltin) {
          const b = obtenerBuiltin(e.builtinName);
          if (b) {
            e.args.forEach((arg, i) => escanearExpr(arg, b.paramTypes[Math.min(i, b.paramTypes.length - 1)]));
          }
        } else if (e.type === NodeType.CallExpr) {
          const targetSub = subroutines.get(normalizarClave(e.callee));
          e.args.forEach((arg, i) => {
            const expectedT = targetSub && targetSub.paramTypes[i] ? targetSub.paramTypes[i] : null;
            escanearExpr(arg, expectedT);
          });
        }
      }

      function escanearStmt(s) {
        if (!s) return;
        switch (s.type) {
          case NodeType.VarAssign:
            escanearExpr(s.value);
            break;
          case NodeType.PrintStmt:
            escanearExpr(s.expression);
            break;
          case NodeType.IfStmt:
            s.branches.forEach(b => {
              escanearExpr(b.condition, LiliType.LOGICO);
              b.body.forEach(escanearStmt);
            });
            if (s.elseBody) s.elseBody.forEach(escanearStmt);
            break;
          case NodeType.RepeatStmt:
            escanearExpr(s.count, LiliType.NUMERO);
            s.body.forEach(escanearStmt);
            break;
          case NodeType.WhileStmt:
            escanearExpr(s.condition, LiliType.LOGICO);
            s.body.forEach(escanearStmt);
            break;
          case NodeType.ReturnStmt:
            escanearExpr(s.value);
            break;
          case NodeType.CallStmt:
            if (s.isBuiltin && s.builtinName !== '__preguntar_suelto') {
              const b = obtenerBuiltin(s.builtinName);
              if (b) {
                s.args.forEach((arg, i) => escanearExpr(arg, b.paramTypes[Math.min(i, b.paramTypes.length - 1)]));
              }
            } else {
              const targetSub = subroutines.get(normalizarClave(s.callee));
              s.args.forEach((arg, i) => {
                const expectedT = targetSub && targetSub.paramTypes[i] ? targetSub.paramTypes[i] : null;
                escanearExpr(arg, expectedT);
              });
            }
            break;
        }
      }

      info.decl.body.forEach(escanearStmt);
    }

    // 3. Verificación completa del programa principal y propagación a llamadas de usuario
    const globalVars = new Map(); // varName -> { type, firstLine }
    const analyzedSubs = new Set();

    function asegurarSubrutinaAnalizada(normName, callArgsTypes, callLine) {
      const info = subroutines.get(normName);
      if (!info) return null;

      // Unificar tipos de argumentos pasados en la llamada con los parámetros de la función
      if (callArgsTypes) {
        for (let i = 0; i < info.paramTypes.length; i++) {
          const argT = callArgsTypes[i];
          const curT = info.paramTypes[i];
          if (!curT) {
            info.paramTypes[i] = argT;
          } else if (argT && curT !== argT) {
            const pName = info.decl.params[i];
            errorTipo(
              callLine,
              `Tipo de dato incompatible en el parámetro "${pName}" de "${info.decl.name}"`,
              `En C, el parámetro "${pName}" de "${info.decl.name}" espera un ${etiquetaTipo(curT)}, pero en la línea ${callLine} le enviaste un ${etiquetaTipo(argT)}.`,
              curT === LiliType.TEXTO
                ? `Convierte el dato a texto con a_texto(...) al llamar a "${info.decl.name}".`
                : curT === LiliType.NUMERO
                ? `Envía un número o conviértelo con a_numero(...) al llamar a "${info.decl.name}".`
                : `Asegúrate de pasar siempre un ${etiquetaTipo(curT)} en la posición de "${pName}".`
            );
          }
        }
      }

      // Si algún parámetro aún no tenía tipo conocido, asignarle TEXTO o NUMERO por defecto
      for (let i = 0; i < info.paramTypes.length; i++) {
        if (!info.paramTypes[i]) {
          info.paramTypes[i] = LiliType.TEXTO;
        }
      }

      if (!analyzedSubs.has(normName)) {
        analyzedSubs.add(normName);
        info.localVars = new Map();
        info.decl.params.forEach((p, idx) => {
          info.localVars.set(p, { type: info.paramTypes[idx], firstLine: info.decl.line, isParam: true });
        });

        for (const s of info.decl.body) {
          analizarStmt(s, info.localVars, info);
        }

        if (info.decl.kind === 'funcion' && !info.returnType) {
          info.returnType = LiliType.NUMERO;
        }
      }

      return info;
    }

    function analizarExpr(expr, scopeVars) {
      let t = LiliType.NUMERO;

      switch (expr.type) {
        case NodeType.NumberLiteral:
          t = LiliType.NUMERO;
          break;

        case NodeType.StringLiteral:
          t = LiliType.TEXTO;
          break;

        case NodeType.BooleanLiteral:
          t = LiliType.LOGICO;
          break;

        case NodeType.AskExpr: {
          const pt = analizarExpr(expr.prompt, scopeVars);
          if (pt !== LiliType.TEXTO && pt !== LiliType.NUMERO) {
            // Cualquier texto o número se puede mostrar como prompt
          }
          t = LiliType.TEXTO;
          break;
        }

        case NodeType.Identifier: {
          const local = scopeVars.get(expr.name);
          const global = globalVars.get(expr.name);
          const found = local || global;
          if (!found) {
            errorTipo(
              expr.line,
              `La variable "${expr.name}" se usa antes de tener un valor`,
              `En la línea ${expr.line} intentaste leer "${expr.name}", pero todavía no le habías asignado ningún valor inicial.`,
              `Dale un valor inicial antes de usarla, por ejemplo: ${expr.name} = 0  o  ${expr.name} = ""`
            );
          }
          t = found.type;
          break;
        }

        case NodeType.UnaryExpr: {
          const argT = analizarExpr(expr.argument, scopeVars);
          if (expr.operator === 'no') {
            if (argT !== LiliType.LOGICO) {
              errorTipo(
                expr.line,
                'El operador "no" necesita una condición lógica',
                `Usaste "no" delante de un ${etiquetaTipo(argT)}. En C, "no" solo invierte valores verdadero/falso.`,
                'Escribe una comparación completa, por ejemplo: si no (puntos == 0)'
              );
            }
            t = LiliType.LOGICO;
          } else {
            if (argT !== LiliType.NUMERO) {
              errorTipo(
                expr.line,
                'El signo menos "-" solo se aplica a números',
                `Intentaste poner "-" delante de un ${etiquetaTipo(argT)}.`,
                'Si el número estaba guardado como texto, conviértelo primero con a_numero(...).'
              );
            }
            t = LiliType.NUMERO;
          }
          break;
        }

        case NodeType.BinaryExpr: {
          const lt = analizarExpr(expr.left, scopeVars);
          const rt = analizarExpr(expr.right, scopeVars);
          const op = expr.operator;

          if (op === '+') {
            if (lt === LiliType.TEXTO || rt === LiliType.TEXTO) {
              t = LiliType.TEXTO;
            } else if (lt === LiliType.NUMERO && rt === LiliType.NUMERO) {
              t = LiliType.NUMERO;
            } else {
              errorTipo(
                expr.line,
                'No se pueden sumar valores lógicos con "+"',
                `Intentaste usar "+" entre ${etiquetaTipo(lt)} y ${etiquetaTipo(rt)}.`,
                'Usa "+" para sumar dos números o para unir textos con otros datos (ej. "Activo: " + activo).'
              );
            }
          } else if (op === '-' || op === '*' || op === '/' || op === '%') {
            if (lt !== LiliType.NUMERO || rt !== LiliType.NUMERO) {
              errorTipo(
                expr.line,
                `La operación "${op}" requiere dos números`,
                `En la línea ${expr.line} intentaste calcular "${op}" entre un ${etiquetaTipo(lt)} y un ${etiquetaTipo(rt)}.`,
                'Si uno de los datos vino de "preguntar" o "db_obtener", conviértelo primero a número usando a_numero(...).'
              );
            }
            t = LiliType.NUMERO;
          } else if (op === '<' || op === '<=' || op === '>' || op === '>=') {
            if (lt !== LiliType.NUMERO || rt !== LiliType.NUMERO) {
              errorTipo(
                expr.line,
                `La comparación "${op}" requiere dos números`,
                `Intentaste comparar con "${op}" un ${etiquetaTipo(lt)} y un ${etiquetaTipo(rt)}.`,
                'Asegúrate de que ambos lados sean números (usa a_numero(...) si alguno es texto).'
              );
            }
            t = LiliType.LOGICO;
          } else if (op === '==' || op === '!=') {
            if (lt !== rt) {
              errorTipo(
                expr.line,
                `En C no puedes comparar directamente un ${etiquetaTipo(lt)} con un ${etiquetaTipo(rt)}`,
                `En la línea ${expr.line} comparaste (${etiquetaTipo(lt)}) ${op} (${etiquetaTipo(rt)}).`,
                lt === LiliType.TEXTO || rt === LiliType.TEXTO
                  ? 'Convierte ambos al mismo tipo antes de comparar, por ejemplo con a_numero(...) o a_texto(...).'
                  : 'Compara valores que sean del mismo tipo.'
              );
            }
            t = LiliType.LOGICO;
          } else if (op === 'y' || op === 'o') {
            if (lt !== LiliType.LOGICO || rt !== LiliType.LOGICO) {
              errorTipo(
                expr.line,
                `El operador "${op}" requiere dos condiciones verdadero/falso`,
                `Usaste "${op}" conectando un ${etiquetaTipo(lt)} y un ${etiquetaTipo(rt)}.`,
                `Escribe la comparación completa a cada lado de "${op}", por ejemplo: si x > 0 ${op} x < 10`
              );
            }
            t = LiliType.LOGICO;
          }
          break;
        }

        case NodeType.CallExpr: {
          const argTypes = expr.args.map(a => analizarExpr(a, scopeVars));
          if (expr.isBuiltin) {
            const b = obtenerBuiltin(expr.builtinName);
            validarTiposBuiltin(b, argTypes, expr.line);
            t = b.returnType;
          } else {
            const subInfo = asegurarSubrutinaAnalizada(normalizarClave(expr.callee), argTypes, expr.line);
            t = subInfo ? subInfo.returnType : LiliType.NUMERO;
          }
          break;
        }
      }

      exprTypes.set(expr, t);
      return t;
    }

    function validarTiposBuiltin(builtin, argTypes, line) {
      if (!builtin) return;
      for (let i = 0; i < argTypes.length; i++) {
        const expected = builtin.paramTypes[Math.min(i, builtin.paramTypes.length - 1)];
        const actual = argTypes[i];
        if (expected && expected !== LiliType.CUALQUIERA && expected !== actual) {
          // Permitir en funciones de texto como `longitud` o `mayusculas` solo TEXTO en C (o avisar claramente)
          errorTipo(
            line,
            `Tipo de dato incorrecto en "${builtin.displayName}"`,
            `El dato #${i + 1} de "${builtin.displayName}" debe ser un ${etiquetaTipo(expected)}, pero pasaste un ${etiquetaTipo(actual)}.`,
            expected === LiliType.NUMERO
              ? `Convierte el dato con a_numero(...). Ejemplo: ${builtin.example}`
              : expected === LiliType.TEXTO
              ? `Convierte el dato con a_texto(...). Ejemplo: ${builtin.example}`
              : `Ejemplo de uso correcto: ${builtin.example}`
          );
        }
      }
    }

    function analizarStmt(stmt, scopeVars, currentSubInfo) {
      switch (stmt.type) {
        case NodeType.FunctionDecl:
          // Las subrutinas se analizan bajo demanda al llamarse y luego al final si quedaron sin llamar
          break;

        case NodeType.VarAssign: {
          const valT = analizarExpr(stmt.value, scopeVars);
          const existingLocal = scopeVars.get(stmt.name);
          const existingGlobal = (!existingLocal && scopeVars !== globalVars) ? globalVars.get(stmt.name) : null;
          const existing = existingLocal || existingGlobal;
          if (!existing) {
            scopeVars.set(stmt.name, { type: valT, firstLine: stmt.line });
          } else if (existing.type !== valT) {
            errorTipo(
              stmt.line,
              `En C la variable "${stmt.name}" no puede cambiar de tipo`,
              `En la línea ${existing.firstLine} "${stmt.name}" se creó como ${etiquetaTipo(existing.type)}, pero en la línea ${stmt.line} intentas guardar en ella un ${etiquetaTipo(valT)}.`,
              `Crea una segunda variable con otro nombre para guardar el ${etiquetaTipo(valT)} (por ejemplo: ${stmt.name}_2 = ...), o convierte el valor para que siga siendo ${etiquetaTipo(existing.type)}.`
            );
          }
          break;
        }

        case NodeType.PrintStmt:
          analizarExpr(stmt.expression, scopeVars);
          break;

        case NodeType.IfStmt: {
          for (const b of stmt.branches) {
            const ct = analizarExpr(b.condition, scopeVars);
            if (ct !== LiliType.LOGICO) {
              errorTipo(
                b.line,
                'La condición del "si" debe ser verdadero o falso',
                `En C (modo estricto de Lili Code), la condición de la línea ${b.line} produjo un ${etiquetaTipo(ct)} en vez de una comparación lógica.`,
                'Escribe una comparación explícita, por ejemplo: si puntos > 0  o  si nombre != ""'
              );
            }
            for (const s of b.body) analizarStmt(s, scopeVars, currentSubInfo);
          }
          if (stmt.elseBody) {
            for (const s of stmt.elseBody) analizarStmt(s, scopeVars, currentSubInfo);
          }
          break;
        }

        case NodeType.RepeatStmt: {
          const ct = analizarExpr(stmt.count, scopeVars);
          if (ct !== LiliType.NUMERO) {
            errorTipo(
              stmt.line,
              '"repetir ... veces" necesita un número',
              `En la línea ${stmt.line} indicaste un ${etiquetaTipo(ct)} como cantidad de repeticiones.`,
              'Usa un número o convierte el texto con a_numero(...), por ejemplo: repetir 5 veces'
            );
          }
          for (const s of stmt.body) analizarStmt(s, scopeVars, currentSubInfo);
          break;
        }

        case NodeType.WhileStmt: {
          const ct = analizarExpr(stmt.condition, scopeVars);
          if (ct !== LiliType.LOGICO) {
            errorTipo(
              stmt.line,
              'La condición del "mientras" debe ser verdadero o falso',
              `La condición de la línea ${stmt.line} produjo un ${etiquetaTipo(ct)} en lugar de un valor lógico.`,
              'Usa una comparación como: mientras contador > 0'
            );
          }
          for (const s of stmt.body) analizarStmt(s, scopeVars, currentSubInfo);
          break;
        }

        case NodeType.ReturnStmt: {
          if (stmt.value && currentSubInfo) {
            const rt = analizarExpr(stmt.value, scopeVars);
            if (!currentSubInfo.returnType) {
              currentSubInfo.returnType = rt;
            } else if (currentSubInfo.returnType !== rt) {
              errorTipo(
                stmt.line,
                `La función "${currentSubInfo.decl.name}" devuelve tipos distintos`,
                `Un "devolver" anterior entregaba un ${etiquetaTipo(currentSubInfo.returnType)}, pero en la línea ${stmt.line} intentas devolver un ${etiquetaTipo(rt)}.`,
                'En C una función solo puede tener un único tipo de retorno. Asegúrate de que todos los "devolver" de esa función entreguen el mismo tipo.'
              );
            }
          }
          break;
        }

        case NodeType.CallStmt: {
          if (stmt.builtinName === '__preguntar_suelto') {
            analizarExpr(stmt.args[0], scopeVars);
            break;
          }
          const argTypes = stmt.args.map(a => analizarExpr(a, scopeVars));
          if (stmt.isBuiltin) {
            const b = obtenerBuiltin(stmt.builtinName);
            validarTiposBuiltin(b, argTypes, stmt.line);
          } else {
            asegurarSubrutinaAnalizada(normalizarClave(stmt.callee), argTypes, stmt.line);
          }
          break;
        }
      }
    }

    // Analizar primero el cuerpo principal (así las llamadas a funciones pasan sus tipos reales)
    for (const stmt of programAST.body) {
      if (stmt.type !== NodeType.FunctionDecl) {
        analizarStmt(stmt, globalVars, null);
      }
    }

    // Analizar cualquier función/procedimiento que haya sido declarado pero no llamado aún
    for (const normName of subroutines.keys()) {
      if (!analyzedSubs.has(normName)) {
        asegurarSubrutinaAnalizada(normName, null, subroutines.get(normName).decl.line);
      }
    }

    return {
      globalVars,
      subroutines,
      exprTypes
    };
  }

  const exported = { inferirTiposParaC, etiquetaTipo };
  LiliCode.TypeChecker = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
