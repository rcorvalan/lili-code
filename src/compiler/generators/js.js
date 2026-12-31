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
