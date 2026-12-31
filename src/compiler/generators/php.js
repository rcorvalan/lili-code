/**
 * ============================================================================
 * LILI CODE — Generador de Código PHP (generators/php.js)
 * ============================================================================
 * Recorre el AST de Lili Code y genera código PHP 8+ limpio y portable:
 *  - Variables con prefijo `$` y alcance explícito.
 *  - Base de Datos LiliDB con PDO SQLite (y respaldo automático JSON).
 *  - Dibujo tipo tortuga funcional que genera un archivo vectorial `dibujo.svg`
 *    con una explicación visible de por qué PHP exporta gráficos a SVG.
 *  - Registra `lineMap` para resaltar cada línea en español y su equivalente PHP.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { NodeType } = LiliCode.AST || require('../ast.js');
  const { COLORES_ESPANOL } = LiliCode.Builtins || require('../builtins.js');
  const { CodeEmitter, IdentifierMapper } = LiliCode.Emitter || require('../emitter.js');
  const { analizarUsoAST } = (LiliCode.Generators && LiliCode.Generators.JS) || require('./js.js');

  function escaparTextoPHP(str) {
    return String(str)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\$/g, '\\$')
      .replace(/\r/g, '\\r')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t');
  }

  /**
   * Genera código PHP desde el AST validado.
   * @param {Object} programAST
   * @returns {{ code: string, lineMap: Object, usage: Object }}
   */
  function generarPHP(programAST) {
    const emitter = new CodeEmitter('    ');
    const varsMapper = new IdentifierMapper();
    const funcsMapper = new IdentifierMapper();
    const uso = analizarUsoAST(programAST);

    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        funcsMapper.map(node.name);
      }
    }

    // ------------------------------------------------------------------------
    // CABECERA Y RUNTIME DE PHP
    // ------------------------------------------------------------------------
    emitter.emit('<?php');
    emitter.emit('// ==========================================================');
    emitter.emit('// Código PHP generado por Lili Code');
    emitter.emit('// Ejecutable en terminal con: php programa.php');
    emitter.emit('// ==========================================================');
    emitter.emit('');
    emitter.emit('function _lili_texto($v): string {');
    emitter.indent();
    emitter.emit('if (is_bool($v)) return $v ? "verdadero" : "falso";');
    emitter.emit('if (is_int($v)) return (string)$v;');
    emitter.emit('if (is_float($v)) {');
    emitter.indent();
    emitter.emit('if (!is_finite($v)) return "0";');
    emitter.emit('if (floor($v) == $v) return (string)(int)$v;');
    emitter.emit('return rtrim(rtrim(sprintf("%.6f", $v), "0"), ".");');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('if ($v === null) return "";');
    emitter.emit('return (string)$v;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_es_texto_numerico($v): bool {');
    emitter.indent();
    emitter.emit('if (!is_string($v)) return false;');
    emitter.emit('$s = str_replace(",", ".", trim($v));');
    emitter.emit('return $s !== "" && is_numeric($s);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_sumar($a, $b, int $linea = 1) {');
    emitter.indent();
    emitter.emit('if (is_string($a) || is_string($b)) {');
    emitter.indent();
    emitter.emit('$res = _lili_texto($a) . _lili_texto($b);');
    emitter.emit('if ((_lili_es_texto_numerico($a) && (is_int($b) || is_float($b))) || (_lili_es_texto_numerico($b) && (is_int($a) || is_float($a)))) {');
    emitter.indent();
    emitter.emit('fwrite(STDERR, "Pista (línea {$linea}): \\"+\\" unió texto con número y dio \\"{$res}\\". Si querías sumarlos, usa a_numero(...)." . PHP_EOL);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return $res;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return $a + $b;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_num($v, string $op, int $linea = 1) {');
    emitter.indent();
    emitter.emit('if ((is_int($v) || is_float($v)) && is_finite((float)$v)) return $v;');
    emitter.emit('if (is_string($v)) {');
    emitter.indent();
    emitter.emit('$s = str_replace(",", ".", trim($v));');
    emitter.emit('if ($s !== "" && is_numeric($s)) { $n = (float)$s; return (floor($n) == $n) ? (int)$n : $n; }');
    emitter.emit('fwrite(STDERR, "Error en línea {$linea}: No se puede usar \\"{$op}\\" con el texto \\"{$v}\\" porque no es un número. Usa a_numero(...) si esperabas un número." . PHP_EOL);');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('fwrite(STDERR, "Error en línea {$linea}: La operación \\"{$op}\\" necesita números." . PHP_EOL);');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_operar(string $op, $a, $b = 0, int $linea = 1) {');
    emitter.indent();
    emitter.emit('$na = _lili_num($a, $op, $linea);');
    emitter.emit('if ($op === "neg") return -$na;');
    emitter.emit('$nb = _lili_num($b, $op, $linea);');
    emitter.emit('if ($op === "-") return $na - $nb;');
    emitter.emit('if ($op === "*") return $na * $nb;');
    emitter.emit('if ($op === "/") {');
    emitter.indent();
    emitter.emit('if ((float)$nb == 0.0) { fwrite(STDERR, "Error en línea {$linea}: No se puede dividir por cero." . PHP_EOL); exit(1); }');
    emitter.emit('return $na / $nb;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('if ($op === "%") {');
    emitter.indent();
    emitter.emit('if ((float)$nb == 0.0) { fwrite(STDERR, "Error en línea {$linea}: No se puede calcular el residuo (%) dividiendo por cero." . PHP_EOL); exit(1); }');
    emitter.emit('return fmod((float)$na, (float)$nb);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return 0;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_igual($a, $b): bool {');
    emitter.indent();
    emitter.emit('if ((is_int($a) || is_float($a)) && (is_int($b) || is_float($b))) return (float)$a == (float)$b;');
    emitter.emit('return $a === $b;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('function _lili_mostrar($v): void { echo _lili_texto($v) . PHP_EOL; }');

    emitter.emit('function _lili_a_numero($v, int $linea = 1) {');
    emitter.indent();
    emitter.emit('if (is_bool($v)) return $v ? 1 : 0;');
    emitter.emit('if ((is_int($v) || is_float($v)) && is_finite((float)$v)) return $v;');
    emitter.emit('$s = str_replace(",", ".", trim((string)$v));');
    emitter.emit('if ($s !== "" && is_numeric($s)) {');
    emitter.indent();
    emitter.emit('$n = (float)$s;');
    emitter.emit('return (floor($n) == $n) ? (int)$n : $n;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('fwrite(STDERR, "Error en línea {$linea}: No se puede convertir \\"{$v}\\" a número." . PHP_EOL);');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    if (uso.builtinsUsados.has('longitud')) {
      emitter.emit('function _lili_longitud($s): int {');
      emitter.indent();
      emitter.emit('$t = _lili_texto($s);');
      emitter.emit('return function_exists("mb_strlen") ? mb_strlen($t, "UTF-8") : strlen(preg_replace("/[\\x80-\\xBF]/", "", $t));');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.builtinsUsados.has('mayusculas')) {
      emitter.emit('function _lili_mayusculas($s): string {');
      emitter.indent();
      emitter.emit('$t = _lili_texto($s);');
      emitter.emit('if (function_exists("mb_strtoupper")) return mb_strtoupper($t, "UTF-8");');
      emitter.emit('return strtr(strtoupper($t), ["á"=>"Á","é"=>"É","í"=>"Í","ó"=>"Ó","ú"=>"Ú","ü"=>"Ü","ñ"=>"Ñ"]);');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.builtinsUsados.has('minusculas')) {
      emitter.emit('function _lili_minusculas($s): string {');
      emitter.indent();
      emitter.emit('$t = _lili_texto($s);');
      emitter.emit('if (function_exists("mb_strtolower")) return mb_strtolower($t, "UTF-8");');
      emitter.emit('return strtr(strtolower($t), ["Á"=>"á","É"=>"é","Í"=>"í","Ó"=>"ó","Ú"=>"ú","Ü"=>"ü","Ñ"=>"ñ"]);');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.azar) {
      emitter.emit('function _lili_azar($a, $b = null): int {');
      emitter.indent();
      emitter.emit('$lo = ($b === null) ? 1 : (int)ceil((float)$a);');
      emitter.emit('$hi = ($b === null) ? (int)floor((float)$a) : (int)floor((float)$b);');
      emitter.emit('if ($lo > $hi) { $tmp = $lo; $lo = $hi; $hi = $tmp; }');
      emitter.emit('return random_int($lo, $hi);');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.preguntar) {
      emitter.emit('function _lili_preguntar($msg): string {');
      emitter.indent();
      emitter.emit('if (function_exists("stream_isatty") && @stream_isatty(STDIN)) { echo _lili_texto($msg) . " "; }');
      emitter.emit('$line = fgets(STDIN);');
      emitter.emit('return $line === false ? "" : rtrim($line, "\\r\\n");');
      emitter.dedent();
      emitter.emit('}');
    }

    // Motor LiliDB en PHP (PDO SQLite con fallback JSON por si falta extensión)
    if (uso.db) {
      emitter.emit('');
      emitter.emit('// --- Motor de Base de Datos LiliDB en PHP (PDO SQLite) ---');
      emitter.emit('$_lili_db_path = getenv("LILIDB_PHP_PATH") ?: "lilidb.sqlite";');
      emitter.emit('$_lili_pdo = null;');
      emitter.emit('$_lili_mem_db = [];');
      emitter.emit('if (class_exists("PDO") && in_array("sqlite", PDO::getAvailableDrivers(), true)) {');
      emitter.indent();
      emitter.emit('$_lili_pdo = new PDO("sqlite:" . $_lili_db_path);');
      emitter.emit('$_lili_pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);');
      emitter.emit('$_lili_pdo->exec("CREATE TABLE IF NOT EXISTS lilidb (tabla TEXT, clave TEXT, valor TEXT, PRIMARY KEY (tabla, clave))");');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_guardar($t, $k, $v): void {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t); $k = _lili_texto($k); $v = _lili_texto($v);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("INSERT OR REPLACE INTO lilidb (tabla, clave, valor) VALUES (?, ?, ?)"); $st->execute([$t, $k, $v]); }');
      emitter.emit('else { $_lili_mem_db[$t][$k] = $v; }');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_obtener($t, $k): string {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t); $k = _lili_texto($k);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("SELECT valor FROM lilidb WHERE tabla = ? AND clave = ?"); $st->execute([$t, $k]); $r = $st->fetchColumn(); return $r === false ? "" : (string)$r; }');
      emitter.emit('return $_lili_mem_db[$t][$k] ?? "";');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_existe($t, $k): bool {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t); $k = _lili_texto($k);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("SELECT 1 FROM lilidb WHERE tabla = ? AND clave = ?"); $st->execute([$t, $k]); return $st->fetchColumn() !== false; }');
      emitter.emit('return isset($_lili_mem_db[$t]) && array_key_exists($k, $_lili_mem_db[$t]);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_contar($t): int {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("SELECT COUNT(*) FROM lilidb WHERE tabla = ?"); $st->execute([$t]); return (int)$st->fetchColumn(); }');
      emitter.emit('return isset($_lili_mem_db[$t]) ? count($_lili_mem_db[$t]) : 0;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_borrar($t, $k): void {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t); $k = _lili_texto($k);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("DELETE FROM lilidb WHERE tabla = ? AND clave = ?"); $st->execute([$t, $k]); }');
      emitter.emit('else { unset($_lili_mem_db[$t][$k]); }');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_limpiar($t): void {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t);');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("DELETE FROM lilidb WHERE tabla = ?"); $st->execute([$t]); }');
      emitter.emit('else { $_lili_mem_db[$t] = []; }');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function db_mostrar($t): void {');
      emitter.indent();
      emitter.emit('global $_lili_pdo, $_lili_mem_db; $t = _lili_texto($t); $filas = [];');
      emitter.emit('if ($_lili_pdo) { $st = $_lili_pdo->prepare("SELECT clave, valor FROM lilidb WHERE tabla = ? ORDER BY clave ASC"); $st->execute([$t]); foreach ($st->fetchAll(PDO::FETCH_NUM) as $r) { $filas[$r[0]] = $r[1]; } }');
      emitter.emit('else { $filas = $_lili_mem_db[$t] ?? []; ksort($filas, SORT_STRING); }');
      emitter.emit('echo "=== Tabla: " . $t . " (" . count($filas) . " registros) ===" . PHP_EOL;');
      emitter.emit('if (count($filas) === 0) { echo "(tabla vacía)" . PHP_EOL; return; }');
      emitter.emit('foreach ($filas as $k => $v) { echo "- " . $k . ": " . $v . PHP_EOL; }');
      emitter.dedent();
      emitter.emit('}');
    }

    // Tortuga en PHP -> Exportación a archivo vectorial SVG
    if (uso.tortuga) {
      emitter.emit('');
      emitter.emit('// --- Dibujo Tipo Tortuga en PHP (Exportación a dibujo.svg) ---');
      emitter.emit('// NOTA EDUCATIVA: PHP se ejecuta en consola o en servidores web y no abre');
      emitter.emit('// ventanas gráficas propias. Por eso, tus instrucciones de tortuga generan');
      emitter.emit('// automáticamente el archivo vectorial "dibujo.svg" para abrirlo en el navegador.');
      const entries = Object.entries(COLORES_ESPANOL).map(([k, v]) => `"${k}"=>"${v}"`).join(', ');
      emitter.emit(`$_lili_colores = [${entries}];`);
      emitter.emit('$_tortuga = ["x"=>0.0, "y"=>0.0, "ang"=>0.0, "lapiz"=>true, "color"=>"#2563eb", "grosor"=>2.5, "trazos"=>[], "textos"=>[]];');
      emitter.emit('function _tortuga_mover($pasos): void {');
      emitter.indent();
      emitter.emit('global $_tortuga; $rad = deg2rad($_tortuga["ang"]);');
      emitter.emit('$nx = $_tortuga["x"] + cos($rad) * (float)$pasos; $ny = $_tortuga["y"] + sin($rad) * (float)$pasos;');
      emitter.emit('if ($_tortuga["lapiz"]) $_tortuga["trazos"][] = [$_tortuga["x"], $_tortuga["y"], $nx, $ny, $_tortuga["color"], $_tortuga["grosor"]];');
      emitter.emit('$_tortuga["x"] = $nx; $_tortuga["y"] = $ny;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('function avanzar($p): void { _tortuga_mover($p); }');
      emitter.emit('function retroceder($p): void { _tortuga_mover(-((float)$p)); }');
      emitter.emit('function girar_derecha($g): void { global $_tortuga; $_tortuga["ang"] -= (float)$g; }');
      emitter.emit('function girar_izquierda($g): void { global $_tortuga; $_tortuga["ang"] += (float)$g; }');
      emitter.emit('function saltar($p): void { global $_tortuga; $rad = deg2rad($_tortuga["ang"]); $_tortuga["x"] += cos($rad) * (float)$p; $_tortuga["y"] += sin($rad) * (float)$p; }');
      emitter.emit('function ladrar($m = "¡Guau!"): void { global $_tortuga; $_tortuga["textos"][] = [$_tortuga["x"], $_tortuga["y"], _lili_texto($m)]; }');
      emitter.emit('function color($c): void { global $_tortuga, $_lili_colores; $k = strtolower(trim(_lili_texto($c))); $_tortuga["color"] = $_lili_colores[$k] ?? trim(_lili_texto($c)); }');
      emitter.emit('function grosor_lapiz($n): void { global $_tortuga; $_tortuga["grosor"] = max(0.5, (float)$n); }');
      emitter.emit('function levantar_lapiz(): void { global $_tortuga; $_tortuga["lapiz"] = false; }');
      emitter.emit('function bajar_lapiz(): void { global $_tortuga; $_tortuga["lapiz"] = true; }');
      emitter.emit('function ir_a($x, $y): void { global $_tortuga; $nx = (float)$x; $ny = (float)$y; if ($_tortuga["lapiz"]) $_tortuga["trazos"][] = [$_tortuga["x"], $_tortuga["y"], $nx, $ny, $_tortuga["color"], $_tortuga["grosor"]]; $_tortuga["x"] = $nx; $_tortuga["y"] = $ny; }');
      emitter.emit('function limpiar_lienzo(): void { global $_tortuga; $_tortuga["x"] = 0.0; $_tortuga["y"] = 0.0; $_tortuga["ang"] = 0.0; $_tortuga["trazos"] = []; $_tortuga["textos"] = []; }');
      emitter.emit('function _lili_guardar_svg(): void {');
      emitter.indent();
      emitter.emit('global $_tortuga;');
      emitter.emit('$svg = "<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"500\\" height=\\"380\\" viewBox=\\"0 0 500 380\\">\\n";');
      emitter.emit('$svg .= "  <rect width=\\"100%\\" height=\\"100%\\" fill=\\"#ffffff\\"/>\\n";');
      emitter.emit('foreach ($_tortuga["trazos"] as $t) {');
      emitter.indent();
      emitter.emit('$svg .= sprintf("  <line x1=\\"%.2f\\" y1=\\"%.2f\\" x2=\\"%.2f\\" y2=\\"%.2f\\" stroke=\\"%s\\" stroke-width=\\"%.2f\\" stroke-linecap=\\"round\\"/>\\n", 250 + $t[0], 190 - $t[1], 250 + $t[2], 190 - $t[3], htmlspecialchars($t[4], ENT_QUOTES), $t[5]);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('foreach ($_tortuga["textos"] as $tx) {');
      emitter.indent();
      emitter.emit('$svg .= sprintf("  <text x=\\"%.2f\\" y=\\"%.2f\\" font-family=\\"sans-serif\\" font-size=\\"12\\" font-weight=\\"bold\\" fill=\\"#78350f\\">%s</text>\\n", 250 + $tx[0], 180 - $tx[1], htmlspecialchars($tx[2], ENT_QUOTES));');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('$svg .= "</svg>\\n";');
      emitter.emit('@file_put_contents("dibujo.svg", $svg);');
      emitter.dedent();
      emitter.emit('}');
    }

    emitter.emit('');
    emitter.emit('// --- Tu programa traducido ---');
    emitter.markUserCodeStart();

    // ------------------------------------------------------------------------
    // TRADUCCIÓN DE EXPRESIONES EN PHP
    // ------------------------------------------------------------------------
    function phpVar(name) {
      return '$' + varsMapper.map(name);
    }

    function genExpr(expr) {
      switch (expr.type) {
        case NodeType.NumberLiteral:
          return String(expr.value);

        case NodeType.StringLiteral:
          return `"${escaparTextoPHP(expr.value)}"`;

        case NodeType.BooleanLiteral:
          return expr.value ? 'true' : 'false';

        case NodeType.Identifier:
          return phpVar(expr.name);

        case NodeType.UnaryExpr:
          if (expr.operator === 'no') return `(!(${genExpr(expr.argument)}))`;
          return `_lili_operar("neg", ${genExpr(expr.argument)}, 0, ${expr.line})`;

        case NodeType.BinaryExpr: {
          const l = genExpr(expr.left);
          const r = genExpr(expr.right);
          const op = expr.operator;
          if (op === '+') return `_lili_sumar(${l}, ${r}, ${expr.line})`;
          if (op === '-' || op === '*' || op === '/' || op === '%') {
            return `_lili_operar("${op}", ${l}, ${r}, ${expr.line})`;
          }
          if (op === '==') return `_lili_igual(${l}, ${r})`;
          if (op === '!=') return `(!_lili_igual(${l}, ${r}))`;
          if (op === 'y') return `(${l} && ${r})`;
          if (op === 'o') return `(${l} || ${r})`;
          return `(${l} ${op} ${r})`;
        }

        case NodeType.AskExpr:
          return `_lili_preguntar(${genExpr(expr.prompt)})`;

        case NodeType.CallExpr: {
          const args = expr.args.map(genExpr);
          if (expr.isBuiltin) return genBuiltinExpr(expr.builtinName, args, expr.line);
          return `${funcsMapper.map(expr.callee)}(${args.join(', ')})`;
        }

        default:
          return 'null';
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
          return `((int)floor((float)(${args[0]}) + 0.5))`;
        case 'raiz':
          return `sqrt((float)(${args[0]}))`;
        case 'potencia':
          return `pow(${args[0]}, ${args[1]})`;
        case 'absoluto':
          return `abs(${args[0]})`;
        case 'minimo':
          return `min(${args[0]}, ${args[1]})`;
        case 'maximo':
          return `max(${args[0]}, ${args[1]})`;
        case 'longitud':
          return `_lili_longitud(${args[0]})`;
        case 'mayusculas':
          return `_lili_mayusculas(${args[0]})`;
        case 'minusculas':
          return `_lili_minusculas(${args[0]})`;
        case 'unir':
          return `(_lili_texto(${args[0]}) . _lili_texto(${args[1]}))`;
        case 'contiene':
          return `str_contains(_lili_texto(${args[0]}), _lili_texto(${args[1]}))`;
        case 'db_obtener':
        case 'db_existe':
        case 'db_contar':
          return `${name}(${args.join(', ')})`;
        default:
          return `${name}(${args.join(', ')})`;
      }
    }

    // ------------------------------------------------------------------------
    // TRADUCCIÓN DE SENTENCIAS EN PHP
    // ------------------------------------------------------------------------
    const decls = programAST.body.filter(n => n.type === NodeType.FunctionDecl);
    const mains = programAST.body.filter(n => n.type !== NodeType.FunctionDecl);

    const globalPhpVars = new Set();
    function recolectarAsignacionesPHP(stmt, outSet) {
      if (!stmt) return;
      if (stmt.type === NodeType.VarAssign) outSet.add(phpVar(stmt.name));
      else if (stmt.type === NodeType.IfStmt) {
        stmt.branches.forEach(b => b.body.forEach(s => recolectarAsignacionesPHP(s, outSet)));
        if (stmt.elseBody) stmt.elseBody.forEach(s => recolectarAsignacionesPHP(s, outSet));
      } else if (stmt.type === NodeType.RepeatStmt || stmt.type === NodeType.WhileStmt) {
        stmt.body.forEach(s => recolectarAsignacionesPHP(s, outSet));
      }
    }
    mains.forEach(s => recolectarAsignacionesPHP(s, globalPhpVars));

    function recolectarUsosExprPHP(expr, outSet) {
      if (!expr) return;
      if (expr.type === NodeType.Identifier) outSet.add(phpVar(expr.name));
      else if (expr.type === NodeType.UnaryExpr) recolectarUsosExprPHP(expr.argument, outSet);
      else if (expr.type === NodeType.BinaryExpr) {
        recolectarUsosExprPHP(expr.left, outSet);
        recolectarUsosExprPHP(expr.right, outSet);
      } else if (expr.type === NodeType.AskExpr) recolectarUsosExprPHP(expr.prompt, outSet);
      else if (expr.type === NodeType.CallExpr) expr.args.forEach(a => recolectarUsosExprPHP(a, outSet));
    }

    function recolectarUsosStmtPHP(stmt, outSet) {
      if (!stmt) return;
      switch (stmt.type) {
        case NodeType.VarAssign:
          outSet.add(phpVar(stmt.name));
          recolectarUsosExprPHP(stmt.value, outSet);
          break;
        case NodeType.PrintStmt:
          recolectarUsosExprPHP(stmt.expression, outSet);
          break;
        case NodeType.IfStmt:
          stmt.branches.forEach(b => {
            recolectarUsosExprPHP(b.condition, outSet);
            b.body.forEach(s => recolectarUsosStmtPHP(s, outSet));
          });
          if (stmt.elseBody) stmt.elseBody.forEach(s => recolectarUsosStmtPHP(s, outSet));
          break;
        case NodeType.RepeatStmt:
          recolectarUsosExprPHP(stmt.count, outSet);
          stmt.body.forEach(s => recolectarUsosStmtPHP(s, outSet));
          break;
        case NodeType.WhileStmt:
          recolectarUsosExprPHP(stmt.condition, outSet);
          stmt.body.forEach(s => recolectarUsosStmtPHP(s, outSet));
          break;
        case NodeType.ReturnStmt:
          recolectarUsosExprPHP(stmt.value, outSet);
          break;
        case NodeType.CallStmt:
          stmt.args.forEach(a => recolectarUsosExprPHP(a, outSet));
          break;
      }
    }

    let loopCounter = 0;

    function genBloque(stmts) {
      for (const s of stmts) genStmt(s);
    }

    function genStmt(stmt) {
      switch (stmt.type) {
        case NodeType.FunctionDecl: {
          const fnName = funcsMapper.map(stmt.name);
          const params = stmt.params.map(p => phpVar(p));
          const paramSet = new Set(params);
          const usedInFn = new Set();
          stmt.body.forEach(s => recolectarUsosStmtPHP(s, usedInFn));
          const globalsNeeded = Array.from(usedInFn).filter(v => globalPhpVars.has(v) && !paramSet.has(v));

          emitter.emit(`function ${fnName}(${params.join(', ')}) {`, stmt.line);
          emitter.indent();
          if (globalsNeeded.length > 0) {
            emitter.emit(`global ${globalsNeeded.join(', ')};`, stmt.line);
          }
          genBloque(stmt.body);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          emitter.emit('');
          break;
        }

        case NodeType.VarAssign:
          emitter.emit(`${phpVar(stmt.name)} = ${genExpr(stmt.value)};`, stmt.line);
          break;

        case NodeType.PrintStmt:
          emitter.emit(`_lili_mostrar(${genExpr(stmt.expression)});`, stmt.line);
          break;

        case NodeType.IfStmt: {
          stmt.branches.forEach((branch, idx) => {
            const prefix = idx === 0 ? 'if' : '} elseif';
            emitter.emit(`${prefix} (${genExpr(branch.condition)}) {`, branch.line);
            emitter.indent();
            genBloque(branch.body);
            emitter.dedent();
          });
          if (stmt.elseBody) {
            emitter.emit('} else {', stmt.elseLine || stmt.line);
            emitter.indent();
            genBloque(stmt.elseBody);
            emitter.dedent();
          }
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.RepeatStmt: {
          const idxVar = `$_i${++loopCounter}`;
          const maxVar = `$_n${loopCounter}`;
          emitter.emit(`${maxVar} = max(0, (int)(${genExpr(stmt.count)}));`, stmt.line);
          emitter.emit(`for (${idxVar} = 0; ${idxVar} < ${maxVar}; ${idxVar}++) {`, stmt.line);
          emitter.indent();
          genBloque(stmt.body);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.WhileStmt:
          emitter.emit(`while (${genExpr(stmt.condition)}) {`, stmt.line);
          emitter.indent();
          genBloque(stmt.body);
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;

        case NodeType.ReturnStmt:
          if (stmt.value === null) {
            emitter.emit('return;', stmt.line);
          } else {
            emitter.emit(`return ${genExpr(stmt.value)};`, stmt.line);
          }
          break;

        case NodeType.CallStmt: {
          if (stmt.builtinName === '__preguntar_suelto') {
            emitter.emit(`_lili_preguntar(${genExpr(stmt.args[0])});`, stmt.line);
            break;
          }
          const args = stmt.args.map(genExpr);
          if (stmt.isBuiltin) {
            genBuiltinStmt(stmt.builtinName, args, stmt.line);
          } else {
            emitter.emit(`${funcsMapper.map(stmt.callee)}(${args.join(', ')});`, stmt.line);
          }
          break;
        }
      }
    }

    function genBuiltinStmt(name, args, line) {
      switch (name) {
        case 'avanzar':
        case 'retroceder':
        case 'girar_derecha':
        case 'girar_izquierda':
        case 'saltar':
        case 'ladrar':
        case 'color':
        case 'grosor_lapiz':
        case 'levantar_lapiz':
        case 'bajar_lapiz':
        case 'ir_a':
        case 'limpiar_lienzo':
        case 'db_guardar':
        case 'db_borrar':
        case 'db_limpiar':
        case 'db_mostrar':
          emitter.emit(`${name}(${args.join(', ')});`, line);
          break;
        case 'limpiar_consola':
          emitter.emit('echo "\\033c";', line);
          break;
        case 'esperar':
          emitter.emit(`usleep((int)(max(0, (float)(${args[0]})) * 1000000));`, line);
          break;
        default:
          emitter.emit(`${genBuiltinExpr(name, args)};`, line);
      }
    }

    decls.forEach(genStmt);
    mains.forEach(genStmt);

    if (uso.tortuga) {
      emitter.emit('');
      emitter.emit('_lili_guardar_svg();');
    }

    return emitter.getResult({ usage: uso });
  }

  const exported = { generarPHP };
  LiliCode.Generators = LiliCode.Generators || {};
  LiliCode.Generators.PHP = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
