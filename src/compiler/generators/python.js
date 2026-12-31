/**
 * ============================================================================
 * LILI CODE — Generador de Código Python 3 (generators/python.js)
 * ============================================================================
 * Recorre el AST de Lili Code y emite código Python 3 limpio (PEP 8):
 *  - Dibujo tipo tortuga funcional usando `import turtle` estándar.
 *  - Base de Datos LiliDB usando `import sqlite3` estándar (¡permite a los
 *    estudiantes y docentes observar consultas SQL reales!).
 *  - Registra `lineMap` para el resaltado bidireccional línea a línea.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { NodeType } = LiliCode.AST || require('../ast.js');
  const { COLORES_ESPANOL } = LiliCode.Builtins || require('../builtins.js');
  const { CodeEmitter, IdentifierMapper, escaparTextoDoble } = LiliCode.Emitter || require('../emitter.js');
  const { analizarUsoAST } = (LiliCode.Generators && LiliCode.Generators.JS) || require('./js.js');

  /**
   * Genera código Python 3 desde el AST validado.
   * @param {Object} programAST
   * @returns {{ code: string, lineMap: Object, usage: Object }}
   */
  function generarPython(programAST) {
    const emitter = new CodeEmitter('    '); // 4 espacios estándar en Python
    const varsMapper = new IdentifierMapper();
    const funcsMapper = new IdentifierMapper();
    const uso = analizarUsoAST(programAST);

    // Pre-registrar funciones/procedimientos definidos por el usuario
    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        funcsMapper.map(node.name);
      }
    }

    // ------------------------------------------------------------------------
    // CABECERA E IMPORTS EN PYTHON
    // ------------------------------------------------------------------------
    emitter.emit('# -*- coding: utf-8 -*-');
    emitter.emit('# ==========================================================');
    emitter.emit('# Código Python 3 generado por Lili Code');
    emitter.emit('# Ejecutable con: python programa.py');
    emitter.emit('# ==========================================================');

    const imports = ['math', 'sys'];
    if (uso.azar) imports.push('random');
    if (uso.esperar) imports.push('time');
    if (uso.db || uso.tortuga) imports.push('os');
    if (uso.db) imports.push('sqlite3');
    emitter.emit(`import ${imports.join(', ')}`);
    emitter.emit('');
    emitter.emit('# Asegurar salida UTF-8 para tildes y ñ en cualquier consola');
    emitter.emit('if hasattr(sys.stdout, "reconfigure"):');
    emitter.indent();
    emitter.emit('sys.stdout.reconfigure(encoding="utf-8")');
    emitter.dedent();
    emitter.emit('if hasattr(sys.stderr, "reconfigure"):');
    emitter.indent();
    emitter.emit('sys.stderr.reconfigure(encoding="utf-8")');
    emitter.dedent();
    emitter.emit('');

    // Funciones auxiliares base
    emitter.emit('def _lili_texto(v):');
    emitter.indent();
    emitter.emit('if isinstance(v, bool):');
    emitter.indent();
    emitter.emit('return "verdadero" if v else "falso"');
    emitter.dedent();
    emitter.emit('if isinstance(v, float):');
    emitter.indent();
    emitter.emit('if not math.isfinite(v):');
    emitter.indent();
    emitter.emit('return "0"');
    emitter.dedent();
    emitter.emit('return str(int(v)) if v.is_integer() else f"{v:.6f}".rstrip("0").rstrip(".")');
    emitter.dedent();
    emitter.emit('if v is None:');
    emitter.indent();
    emitter.emit('return ""');
    emitter.dedent();
    emitter.emit('return str(v)');
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_es_texto_numerico(v):');
    emitter.indent();
    emitter.emit('if not isinstance(v, str):');
    emitter.indent();
    emitter.emit('return False');
    emitter.dedent();
    emitter.emit('s = v.strip().replace(",", ".")');
    emitter.emit('if not s:');
    emitter.indent();
    emitter.emit('return False');
    emitter.dedent();
    emitter.emit('try:');
    emitter.indent();
    emitter.emit('return math.isfinite(float(s))');
    emitter.dedent();
    emitter.emit('except Exception:');
    emitter.indent();
    emitter.emit('return False');
    emitter.dedent();
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_sumar(a, b, linea=1):');
    emitter.indent();
    emitter.emit('if isinstance(a, str) or isinstance(b, str):');
    emitter.indent();
    emitter.emit('res = _lili_texto(a) + _lili_texto(b)');
    emitter.emit('if (_lili_es_texto_numerico(a) and isinstance(b, (int, float)) and not isinstance(b, bool)) or (_lili_es_texto_numerico(b) and isinstance(a, (int, float)) and not isinstance(a, bool)):');
    emitter.indent();
    emitter.emit('sys.stderr.write(f\'Pista (línea {linea}): "+" unió texto con número y dio "{res}". Si querías sumarlos, usa a_numero(...).\\n\')');
    emitter.dedent();
    emitter.emit('return res');
    emitter.dedent();
    emitter.emit('return a + b');
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_num(v, op, linea=1):');
    emitter.indent();
    emitter.emit('if isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v):');
    emitter.indent();
    emitter.emit('return v');
    emitter.dedent();
    emitter.emit('if isinstance(v, str):');
    emitter.indent();
    emitter.emit('s = v.strip().replace(",", ".")');
    emitter.emit('try:');
    emitter.indent();
    emitter.emit('n = float(s)');
    emitter.emit('if s and math.isfinite(n):');
    emitter.indent();
    emitter.emit('return int(n) if n.is_integer() else n');
    emitter.dedent();
    emitter.dedent();
    emitter.emit('except Exception:');
    emitter.indent();
    emitter.emit('pass');
    emitter.dedent();
    emitter.emit('sys.stderr.write(f\'Error en línea {linea}: No se puede usar "{op}" con el texto "{v}" porque no es un número. Usa a_numero(...) si esperabas un número.\\n\')');
    emitter.emit('sys.exit(1)');
    emitter.dedent();
    emitter.emit('sys.stderr.write(f\'Error en línea {linea}: La operación "{op}" necesita números.\\n\')');
    emitter.emit('sys.exit(1)');
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_operar(op, a, b=0, linea=1):');
    emitter.indent();
    emitter.emit('na = _lili_num(a, op, linea)');
    emitter.emit('if op == "neg":');
    emitter.indent();
    emitter.emit('return -na');
    emitter.dedent();
    emitter.emit('nb = _lili_num(b, op, linea)');
    emitter.emit('if op == "-": return na - nb');
    emitter.emit('if op == "*": return na * nb');
    emitter.emit('if op == "/":');
    emitter.indent();
    emitter.emit('if nb == 0:');
    emitter.indent();
    emitter.emit('sys.stderr.write(f"Error en línea {linea}: No se puede dividir por cero.\\n")');
    emitter.emit('sys.exit(1)');
    emitter.dedent();
    emitter.emit('return na / nb');
    emitter.dedent();
    emitter.emit('if op == "%":');
    emitter.indent();
    emitter.emit('if nb == 0:');
    emitter.indent();
    emitter.emit('sys.stderr.write(f"Error en línea {linea}: No se puede calcular el residuo (%) dividiendo por cero.\\n")');
    emitter.emit('sys.exit(1)');
    emitter.dedent();
    emitter.emit('return na % nb');
    emitter.dedent();
    emitter.emit('return 0');
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_mostrar(v):');
    emitter.indent();
    emitter.emit('print(_lili_texto(v))');
    emitter.dedent();
    emitter.emit('');

    emitter.emit('def _lili_a_numero(v, linea=1):');
    emitter.indent();
    emitter.emit('if isinstance(v, bool):');
    emitter.indent();
    emitter.emit('return 1 if v else 0');
    emitter.dedent();
    emitter.emit('if isinstance(v, (int, float)) and math.isfinite(v):');
    emitter.indent();
    emitter.emit('return v');
    emitter.dedent();
    emitter.emit('s = str("" if v is None else v).strip().replace(",", ".")');
    emitter.emit('try:');
    emitter.indent();
    emitter.emit('n = float(s)');
    emitter.emit('if s and math.isfinite(n):');
    emitter.indent();
    emitter.emit('return int(n) if n.is_integer() else n');
    emitter.dedent();
    emitter.dedent();
    emitter.emit('except Exception:');
    emitter.indent();
    emitter.emit('pass');
    emitter.dedent();
    emitter.emit('sys.stderr.write(f\'Error en línea {linea}: No se puede convertir "{v}" a número.\\n\')');
    emitter.emit('sys.exit(1)');
    emitter.dedent();
    emitter.emit('');

    if (uso.builtinsUsados.has('redondear')) {
      emitter.emit('def _lili_redondear(n):');
      emitter.indent();
      emitter.emit('return int(math.floor(float(n) + 0.5))');
      emitter.dedent();
      emitter.emit('');
    }

    if (uso.azar) {
      emitter.emit('def _lili_azar(a, b=None):');
      emitter.indent();
      emitter.emit('lo = 1 if b is None else int(math.ceil(float(a)))');
      emitter.emit('hi = int(math.floor(float(a))) if b is None else int(math.floor(float(b)))');
      emitter.emit('if lo > hi:');
      emitter.indent();
      emitter.emit('lo, hi = hi, lo');
      emitter.dedent();
      emitter.emit('return random.randint(lo, hi)');
      emitter.dedent();
      emitter.emit('');
    }

    if (uso.preguntar) {
      emitter.emit('def _lili_preguntar(msg):');
      emitter.indent();
      emitter.emit('if sys.stdin.isatty():');
      emitter.indent();
      emitter.emit('return input(_lili_texto(msg) + " ")');
      emitter.dedent();
      emitter.emit('linea = sys.stdin.readline()');
      emitter.emit('return linea.rstrip("\\r\\n") if linea else ""');
      emitter.dedent();
      emitter.emit('');
    }

    // Motor de Base de Datos LiliDB con SQLite3 real
    if (uso.db) {
      emitter.emit('# --- Motor de Base de Datos LiliDB (usando SQLite3 de Python) ---');
      emitter.emit('_DB_PATH = os.environ.get("LILIDB_PYTHON_PATH", "lilidb.sqlite")');
      emitter.emit('_db_conn = sqlite3.connect(_DB_PATH)');
      emitter.emit('_db_conn.execute("CREATE TABLE IF NOT EXISTS lilidb (tabla TEXT, clave TEXT, valor TEXT, PRIMARY KEY (tabla, clave))")');
      emitter.emit('_db_conn.commit()');
      emitter.emit('');
      emitter.emit('def db_guardar(tabla, clave, valor):');
      emitter.indent();
      emitter.emit('_db_conn.execute("INSERT OR REPLACE INTO lilidb (tabla, clave, valor) VALUES (?, ?, ?)", (_lili_texto(tabla), _lili_texto(clave), _lili_texto(valor)))');
      emitter.emit('_db_conn.commit()');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_obtener(tabla, clave):');
      emitter.indent();
      emitter.emit('cur = _db_conn.execute("SELECT valor FROM lilidb WHERE tabla = ? AND clave = ?", (_lili_texto(tabla), _lili_texto(clave)))');
      emitter.emit('fila = cur.fetchone()');
      emitter.emit('return fila[0] if fila else ""');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_existe(tabla, clave):');
      emitter.indent();
      emitter.emit('cur = _db_conn.execute("SELECT 1 FROM lilidb WHERE tabla = ? AND clave = ?", (_lili_texto(tabla), _lili_texto(clave)))');
      emitter.emit('return cur.fetchone() is not None');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_contar(tabla):');
      emitter.indent();
      emitter.emit('cur = _db_conn.execute("SELECT COUNT(*) FROM lilidb WHERE tabla = ?", (_lili_texto(tabla),))');
      emitter.emit('return int(cur.fetchone()[0])');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_borrar(tabla, clave):');
      emitter.indent();
      emitter.emit('_db_conn.execute("DELETE FROM lilidb WHERE tabla = ? AND clave = ?", (_lili_texto(tabla), _lili_texto(clave)))');
      emitter.emit('_db_conn.commit()');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_limpiar(tabla):');
      emitter.indent();
      emitter.emit('_db_conn.execute("DELETE FROM lilidb WHERE tabla = ?", (_lili_texto(tabla),))');
      emitter.emit('_db_conn.commit()');
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def db_mostrar(tabla):');
      emitter.indent();
      emitter.emit('t = _lili_texto(tabla)');
      emitter.emit('cur = _db_conn.execute("SELECT clave, valor FROM lilidb WHERE tabla = ? ORDER BY clave ASC", (t,))');
      emitter.emit('filas = cur.fetchall()');
      emitter.emit('print(f"=== Tabla: {t} ({len(filas)} registros) ===")');
      emitter.emit('if not filas:');
      emitter.indent();
      emitter.emit('print("(tabla vacía)")');
      emitter.emit('return');
      emitter.dedent();
      emitter.emit('for k, v in filas:');
      emitter.indent();
      emitter.emit('print(f"- {k}: {v}")');
      emitter.dedent();
      emitter.dedent();
      emitter.emit('');
    }

    // Módulo gráfico Tortuga usando `turtle` estándar de Python
    if (uso.tortuga) {
      emitter.emit('# --- Dibujo con la biblioteca estándar turtle de Python ---');
      const entries = Object.entries(COLORES_ESPANOL).map(([k, v]) => `"${k}": "${v}"`).join(', ');
      emitter.emit(`_COLORES = {${entries}}`);
      emitter.emit('_tortuga = None');
      emitter.emit('if os.environ.get("LILI_HEADLESS") != "1":');
      emitter.indent();
      emitter.emit('try:');
      emitter.indent();
      emitter.emit('import turtle');
      emitter.emit('_tortuga = turtle.Turtle()');
      emitter.emit('_tortuga.speed(7)');
      emitter.dedent();
      emitter.emit('except Exception:');
      emitter.indent();
      emitter.emit('_tortuga = None');
      emitter.dedent();
      emitter.dedent();
      emitter.emit('');
      emitter.emit('def _color_py(nombre):');
      emitter.indent();
      emitter.emit('c = _lili_texto(nombre).strip().lower()');
      emitter.emit('return _COLORES.get(c, _lili_texto(nombre).strip())');
      emitter.dedent();
      emitter.emit('');
    }

    emitter.emit('# --- Tu programa traducido ---');
    emitter.markUserCodeStart();

    // ------------------------------------------------------------------------
    // RECOLECCIÓN DE VARIABLES GLOBALES (para `global` en funciones Python si se reasignan)
    // ------------------------------------------------------------------------
    const globalVars = new Set();
    for (const n of programAST.body) {
      if (n.type !== NodeType.FunctionDecl) {
        recolectarAsignaciones(n, globalVars);
      }
    }

    function recolectarAsignaciones(stmt, setOut) {
      if (!stmt) return;
      if (stmt.type === NodeType.VarAssign) setOut.add(varsMapper.map(stmt.name));
      else if (stmt.type === NodeType.IfStmt) {
        stmt.branches.forEach(b => b.body.forEach(s => recolectarAsignaciones(s, setOut)));
        if (stmt.elseBody) stmt.elseBody.forEach(s => recolectarAsignaciones(s, setOut));
      } else if (stmt.type === NodeType.RepeatStmt || stmt.type === NodeType.WhileStmt) {
        stmt.body.forEach(s => recolectarAsignaciones(s, setOut));
      }
    }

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
          return expr.value ? 'True' : 'False';

        case NodeType.Identifier:
          return varsMapper.map(expr.name);

        case NodeType.UnaryExpr:
          if (expr.operator === 'no') {
            return `(not (${genExpr(expr.argument)}))`;
          }
          return `_lili_operar("neg", ${genExpr(expr.argument)}, 0, ${expr.line})`;

        case NodeType.BinaryExpr: {
          const l = genExpr(expr.left);
          const r = genExpr(expr.right);
          const op = expr.operator;
          if (op === '+') return `_lili_sumar(${l}, ${r}, ${expr.line})`;
          if (op === '-' || op === '*' || op === '/' || op === '%') {
            return `_lili_operar("${op}", ${l}, ${r}, ${expr.line})`;
          }
          if (op === 'y') return `(${l} and ${r})`;
          if (op === 'o') return `(${l} or ${r})`;
          return `(${l} ${op} ${r})`;
        }

        case NodeType.AskExpr:
          return `_lili_preguntar(${genExpr(expr.prompt)})`;

        case NodeType.CallExpr: {
          const args = expr.args.map(genExpr);
          if (expr.isBuiltin) {
            return genBuiltinExpr(expr.builtinName, args, expr.line);
          }
          return `${funcsMapper.map(expr.callee)}(${args.join(', ')})`;
        }

        default:
          return 'None';
      }
    }

    function genBuiltinExpr(name, args, line) {
      switch (name) {
        case 'a_numero':
          return `_lili_a_numero(${args[0]}, ${line})`;
        case 'a_texto':
          return `_lili_texto(${args[0]})`;
        case 'azar':
          return args.length === 1
            ? `_lili_azar(1, ${args[0]})`
            : `_lili_azar(${args[0]}, ${args[1]})`;
        case 'redondear':
          return `_lili_redondear(${args[0]})`;
        case 'raiz':
          return `math.sqrt(${args[0]})`;
        case 'potencia':
          return `math.pow(${args[0]}, ${args[1]})`;
        case 'absoluto':
          return `abs(${args[0]})`;
        case 'minimo':
          return `min(${args[0]}, ${args[1]})`;
        case 'maximo':
          return `max(${args[0]}, ${args[1]})`;
        case 'longitud':
          return `len(_lili_texto(${args[0]}))`;
        case 'mayusculas':
          return `_lili_texto(${args[0]}).upper()`;
        case 'minusculas':
          return `_lili_texto(${args[0]}).lower()`;
        case 'unir':
          return `(_lili_texto(${args[0]}) + _lili_texto(${args[1]}))`;
        case 'contiene':
          return `(_lili_texto(${args[1]}) in _lili_texto(${args[0]}))`;
        case 'db_obtener':
        case 'db_existe':
        case 'db_contar':
          return `${name}(${args.join(', ')})`;
        default:
          return `${name}(${args.join(', ')})`;
      }
    }

    // ------------------------------------------------------------------------
    // TRADUCCIÓN DE SENTENCIAS Y BLOQUES
    // ------------------------------------------------------------------------
    let loopCounter = 0;

    function genBloque(stmts, fallbackLine) {
      if (!stmts || stmts.length === 0) {
        emitter.emit('pass', fallbackLine);
        return;
      }
      for (const s of stmts) {
        genStmt(s);
      }
    }

    function genStmt(stmt) {
      switch (stmt.type) {
        case NodeType.FunctionDecl: {
          const fnName = funcsMapper.map(stmt.name);
          const params = stmt.params.map(p => varsMapper.map(p));
          const paramSet = new Set(params);
          const assignedInFn = new Set();
          stmt.body.forEach(s => recolectarAsignaciones(s, assignedInFn));
          const globalsToDeclare = Array.from(assignedInFn).filter(v => globalVars.has(v) && !paramSet.has(v));

          emitter.emit(`def ${fnName}(${params.join(', ')}):`, stmt.line);
          emitter.indent();
          if (globalsToDeclare.length > 0) {
            emitter.emit(`global ${globalsToDeclare.join(', ')}`, stmt.line);
          }
          genBloque(stmt.body, stmt.line);
          emitter.dedent();
          emitter.emit('');
          break;
        }

        case NodeType.VarAssign: {
          const vName = varsMapper.map(stmt.name);
          emitter.emit(`${vName} = ${genExpr(stmt.value)}`, stmt.line);
          break;
        }

        case NodeType.PrintStmt:
          emitter.emit(`_lili_mostrar(${genExpr(stmt.expression)})`, stmt.line);
          break;

        case NodeType.IfStmt: {
          stmt.branches.forEach((branch, idx) => {
            const kw = idx === 0 ? 'if' : 'elif';
            emitter.emit(`${kw} ${genExpr(branch.condition)}:`, branch.line);
            emitter.indent();
            genBloque(branch.body, branch.line);
            emitter.dedent();
          });
          if (stmt.elseBody) {
            emitter.emit('else:', stmt.elseLine || stmt.line);
            emitter.indent();
            genBloque(stmt.elseBody, stmt.elseLine || stmt.line);
            emitter.dedent();
          }
          break;
        }

        case NodeType.RepeatStmt: {
          const idxVar = `_i${++loopCounter}`;
          emitter.emit(`for ${idxVar} in range(max(0, int(${genExpr(stmt.count)}))):`, stmt.line);
          emitter.indent();
          genBloque(stmt.body, stmt.line);
          emitter.dedent();
          break;
        }

        case NodeType.WhileStmt: {
          emitter.emit(`while ${genExpr(stmt.condition)}:`, stmt.line);
          emitter.indent();
          genBloque(stmt.body, stmt.line);
          emitter.dedent();
          break;
        }

        case NodeType.ReturnStmt:
          if (stmt.value === null) {
            emitter.emit('return', stmt.line);
          } else {
            emitter.emit(`return ${genExpr(stmt.value)}`, stmt.line);
          }
          break;

        case NodeType.CallStmt: {
          if (stmt.builtinName === '__preguntar_suelto') {
            emitter.emit(`_lili_preguntar(${genExpr(stmt.args[0])})`, stmt.line);
            break;
          }
          const args = stmt.args.map(genExpr);
          if (stmt.isBuiltin) {
            genBuiltinStmt(stmt.builtinName, args, stmt.line);
          } else {
            emitter.emit(`${funcsMapper.map(stmt.callee)}(${args.join(', ')})`, stmt.line);
          }
          break;
        }
      }
    }

    function genBuiltinStmt(name, args, line) {
      switch (name) {
        case 'avanzar':
          emitter.emit(`if _tortuga: _tortuga.forward(${args[0]})`, line);
          break;
        case 'retroceder':
          emitter.emit(`if _tortuga: _tortuga.backward(${args[0]})`, line);
          break;
        case 'girar_derecha':
          emitter.emit(`if _tortuga: _tortuga.right(${args[0]})`, line);
          break;
        case 'girar_izquierda':
          emitter.emit(`if _tortuga: _tortuga.left(${args[0]})`, line);
          break;
        case 'saltar':
          emitter.emit(`if _tortuga: _abajo = _tortuga.isdown(); _tortuga.penup(); _tortuga.forward(${args[0]}); (_tortuga.pendown() if _abajo else None)`, line);
          break;
        case 'ladrar':
          emitter.emit(`if _tortuga: _tortuga.write(_lili_texto(${args.length > 0 ? args[0] : '"¡Guau!"'}), font=("Arial", 10, "bold"))`, line);
          break;
        case 'color':
          emitter.emit(`if _tortuga: _tortuga.pencolor(_color_py(${args[0]}))`, line);
          break;
        case 'grosor_lapiz':
          emitter.emit(`if _tortuga: _tortuga.pensize(${args[0]})`, line);
          break;
        case 'levantar_lapiz':
          emitter.emit('if _tortuga: _tortuga.penup()', line);
          break;
        case 'bajar_lapiz':
          emitter.emit('if _tortuga: _tortuga.pendown()', line);
          break;
        case 'ir_a':
          emitter.emit(`if _tortuga: _tortuga.goto(${args[0]}, ${args[1]})`, line);
          break;
        case 'limpiar_lienzo':
          emitter.emit('if _tortuga: _tortuga.clear(); _tortuga.penup(); _tortuga.home(); _tortuga.pendown()', line);
          break;
        case 'limpiar_consola':
          emitter.emit('print("\\033c", end="")', line);
          break;
        case 'esperar':
          emitter.emit(`time.sleep(max(0, float(${args[0]})))`, line);
          break;
        case 'db_guardar':
        case 'db_borrar':
        case 'db_limpiar':
        case 'db_mostrar':
          emitter.emit(`${name}(${args.join(', ')})`, line);
          break;
        default:
          emitter.emit(`${genBuiltinExpr(name, args)}`, line);
      }
    }

    const decls = programAST.body.filter(n => n.type === NodeType.FunctionDecl);
    const mains = programAST.body.filter(n => n.type !== NodeType.FunctionDecl);

    decls.forEach(genStmt);
    mains.forEach(genStmt);

    if (uso.tortuga) {
      emitter.emit('');
      emitter.emit('if _tortuga:');
      emitter.indent();
      emitter.emit('turtle.done()');
      emitter.dedent();
    }

    return emitter.getResult({ usage: uso });
  }

  const exported = { generarPython };
  LiliCode.Generators = LiliCode.Generators || {};
  LiliCode.Generators.Python = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
