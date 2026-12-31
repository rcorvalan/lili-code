/**
 * ============================================================================
 * LILI CODE — Generador de Código C Estándar ISO C99/C11 (generators/c.js)
 * ============================================================================
 * Genera código C portable (compatible con GCC, Clang y MSVC `cl.exe`):
 *  - Utiliza `inferirTiposParaC` para asignar tipos estáticos reales:
 *      • número -> `double` (con formato `%g` / sin ceros sobrantes)
 *      • texto  -> `const char*` respaldado por un pool dinámico seguro
 *      • lógico -> `bool` (`<stdbool.h>`)
 *      • procedimiento -> `void`
 *  - Gestión automática y segura de memoria (concatenaciones y lecturas de
 *    `preguntar` se registran en `_lili_pool` y se liberan con `free()` al
 *    finalizar `main`, evitando fugas de memoria y desbordamientos de buffer).
 *  - Motor LiliDB en C puro persistido en archivo tabular `lilidb.tsv`.
 *  - Dibujo tipo tortuga funcional que genera `dibujo.svg` usando `<math.h>`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { normalizarClave } = LiliCode.Errors || require('../errors.js');
  const { LiliType, COLORES_ESPANOL } = LiliCode.Builtins || require('../builtins.js');
  const { NodeType } = LiliCode.AST || require('../ast.js');
  const { CodeEmitter, IdentifierMapper, escaparTextoDoble } = LiliCode.Emitter || require('../emitter.js');
  const { inferirTiposParaC } = LiliCode.TypeChecker || require('../typechecker.js');
  const { analizarUsoAST } = (LiliCode.Generators && LiliCode.Generators.JS) || require('./js.js');

  function tipoAC(liliType) {
    switch (liliType) {
      case LiliType.NUMERO: return 'double';
      case LiliType.TEXTO: return 'const char*';
      case LiliType.LOGICO: return 'bool';
      case LiliType.VACIO:
      default: return 'void';
    }
  }

  function valorInicialC(liliType) {
    switch (liliType) {
      case LiliType.NUMERO: return '0.0';
      case LiliType.TEXTO: return '""';
      case LiliType.LOGICO: return 'false';
      default: return '0';
    }
  }

  /**
   * Genera código C estándar desde el AST validado y tipado.
   * @param {Object} programAST
   * @param {Object} [options]
   * @returns {{ code: string, lineMap: Object, usage: Object }}
   */
  function generarC(programAST, options = {}) {
    const source = options.source || '';
    const typeInfo = inferirTiposParaC(programAST, source);
    const { globalVars, subroutines, exprTypes } = typeInfo;

    const emitter = new CodeEmitter('    ');
    const globalMapper = new IdentifierMapper();
    const funcsMapper = new IdentifierMapper();
    const uso = analizarUsoAST(programAST);

    for (const node of programAST.body) {
      if (node.type === NodeType.FunctionDecl) {
        funcsMapper.map(node.name);
      }
    }

    // ------------------------------------------------------------------------
    // CABECERA E INCLUDES EN C ESTÁNDAR
    // ------------------------------------------------------------------------
    emitter.emit('#define _CRT_SECURE_NO_WARNINGS');
    emitter.emit('#define NOMINMAX');
    emitter.emit('/* ========================================================== */');
    emitter.emit('/* Código C estándar generado por Lili Code                   */');
    emitter.emit('/* Compilar con GCC:  gcc programa.c -o programa -lm          */');
    emitter.emit('/* Compilar con MSVC: cl /utf-8 programa.c                    */');
    emitter.emit('/* ========================================================== */');
    emitter.emit('#include <stdio.h>');
    emitter.emit('#include <stdlib.h>');
    emitter.emit('#include <string.h>');
    emitter.emit('#include <stdbool.h>');
    emitter.emit('#include <math.h>');
    emitter.emit('#include <ctype.h>');
    if (uso.azar) emitter.emit('#include <time.h>');
    emitter.emit('#ifdef _WIN32');
    emitter.emit('#include <windows.h>');
    if (uso.preguntar) emitter.emit('#include <io.h>');
    emitter.emit('#else');
    if (uso.preguntar) emitter.emit('#include <unistd.h>');
    emitter.emit('#endif');
    emitter.emit('');

    // ------------------------------------------------------------------------
    // MINI-RUNTIME SEGURO DE MEMORIA Y CADENAS EN C
    // ------------------------------------------------------------------------
    emitter.emit('/* --- Gestión segura de memoria para cadenas dinámicas --- */');
    emitter.emit('static char** _lili_pool = NULL;');
    emitter.emit('static size_t _lili_pool_count = 0;');
    emitter.emit('static size_t _lili_pool_cap = 0;');
    emitter.emit('');
    emitter.emit('static char* _lili_registrar_str(char* ptr) {');
    emitter.indent();
    emitter.emit('if (!ptr) return "";');
    emitter.emit('if (_lili_pool_count >= _lili_pool_cap) {');
    emitter.indent();
    emitter.emit('_lili_pool_cap = (_lili_pool_cap == 0) ? 32 : _lili_pool_cap * 2;');
    emitter.emit('_lili_pool = (char**)realloc(_lili_pool, _lili_pool_cap * sizeof(char*));');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('_lili_pool[_lili_pool_count++] = ptr;');
    emitter.emit('return ptr;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static void _lili_liberar_memoria(void) {');
    emitter.indent();
    emitter.emit('for (size_t i = 0; i < _lili_pool_count; i++) free(_lili_pool[i]);');
    emitter.emit('free(_lili_pool);');
    emitter.emit('_lili_pool = NULL; _lili_pool_count = 0; _lili_pool_cap = 0;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static const char* _lili_num_a_texto(double v) {');
    emitter.indent();
    emitter.emit('char buf[64];');
    emitter.emit('if (!isfinite(v)) { strcpy(buf, "0"); }');
    emitter.emit('else if (floor(v) == v && fabs(v) < 1e15) { snprintf(buf, sizeof(buf), "%.0f", v); }');
    emitter.emit('else {');
    emitter.indent();
    emitter.emit('snprintf(buf, sizeof(buf), "%.6f", v);');
    emitter.emit('size_t len = strlen(buf);');
    emitter.emit('while (len > 0 && buf[len - 1] == \'0\') buf[--len] = \'\\0\';');
    emitter.emit('if (len > 0 && buf[len - 1] == \'.\') buf[--len] = \'\\0\';');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('char* out = (char*)malloc(strlen(buf) + 1);');
    emitter.emit('if (out) strcpy(out, buf);');
    emitter.emit('return _lili_registrar_str(out);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static const char* _lili_bool_a_texto(bool b) { return b ? "verdadero" : "falso"; }');
    emitter.emit('');

    emitter.emit('static const char* _lili_concat(const char* a, const char* b) {');
    emitter.indent();
    emitter.emit('if (!a) a = ""; if (!b) b = "";');
    emitter.emit('size_t la = strlen(a), lb = strlen(b);');
    emitter.emit('char* res = (char*)malloc(la + lb + 1);');
    emitter.emit('if (!res) return "";');
    emitter.emit('memcpy(res, a, la); memcpy(res + la, b, lb + 1);');
    emitter.emit('return _lili_registrar_str(res);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static bool _lili_es_texto_numerico(const char* s) {');
    emitter.indent();
    emitter.emit('if (!s) return false;');
    emitter.emit('while (*s && isspace((unsigned char)*s)) s++;');
    emitter.emit('if (!*s) return false;');
    emitter.emit('char buf[128]; size_t j = 0;');
    emitter.emit('for (size_t i = 0; s[i] && j < sizeof(buf) - 1; i++) buf[j++] = (s[i] == \',\') ? \'.\' : s[i];');
    emitter.emit('buf[j] = \'\\0\';');
    emitter.emit('while (j > 0 && isspace((unsigned char)buf[j - 1])) buf[--j] = \'\\0\';');
    emitter.emit('char* endp = NULL; double val = strtod(buf, &endp);');
    emitter.emit('return endp != buf && *endp == \'\\0\' && isfinite(val);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static const char* _lili_concat_pista(const char* txt, double num, bool textoPrimero, int linea) {');
    emitter.indent();
    emitter.emit('const char* numTxt = _lili_num_a_texto(num);');
    emitter.emit('const char* res = textoPrimero ? _lili_concat(txt, numTxt) : _lili_concat(numTxt, txt);');
    emitter.emit('if (_lili_es_texto_numerico(txt)) {');
    emitter.indent();
    emitter.emit('fprintf(stderr, "Pista (l\\xC3\\xADnea %d): \\"+\\" uni\\xC3\\xB3 texto con n\\xC3\\xBAmero y dio \\"%s\\". Si quer\\xC3\\xAD""as sumarlos, usa a_numero(...).\\n", linea, res);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return res;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static double _lili_div(double a, double b, int linea) {');
    emitter.indent();
    emitter.emit('if (b == 0.0) {');
    emitter.indent();
    emitter.emit('fprintf(stderr, "Error en l\\xC3\\xADnea %d: No se puede dividir por cero.\\n", linea);');
    emitter.emit('_lili_liberar_memoria();');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return a / b;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static double _lili_mod(double a, double b, int linea) {');
    emitter.indent();
    emitter.emit('if (b == 0.0) {');
    emitter.indent();
    emitter.emit('fprintf(stderr, "Error en l\\xC3\\xADnea %d: No se puede calcular el residuo (%%) dividiendo por cero.\\n", linea);');
    emitter.emit('_lili_liberar_memoria();');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return fmod(a, b);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    emitter.emit('static double _lili_a_numero(const char* s, int linea) {');
    emitter.indent();
    emitter.emit('if (!s) s = "";');
    emitter.emit('const char* orig = s;');
    emitter.emit('char buf[128]; size_t j = 0;');
    emitter.emit('while (*s && isspace((unsigned char)*s)) s++;');
    emitter.emit('for (size_t i = 0; s[i] && j < sizeof(buf) - 1; i++) buf[j++] = (s[i] == \',\') ? \'.\' : s[i];');
    emitter.emit('buf[j] = \'\\0\';');
    emitter.emit('while (j > 0 && isspace((unsigned char)buf[j - 1])) buf[--j] = \'\\0\';');
    emitter.emit('char* endp = NULL; double val = strtod(buf, &endp);');
    emitter.emit('if (buf[0] == \'\\0\' || endp == buf || *endp != \'\\0\' || !isfinite(val)) {');
    emitter.indent();
    emitter.emit('fprintf(stderr, "Error en l\\xC3\\xADnea %d: No se puede convertir \\"%s\\" a n\\xC3\\xBAmero.\\n", linea, orig);');
    emitter.emit('_lili_liberar_memoria();');
    emitter.emit('exit(1);');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('return val;');
    emitter.dedent();
    emitter.emit('}');
    emitter.emit('');

    // Funciones auxiliares condicionales según uso
    if (uso.builtinsUsados.has('minimo') || uso.azar) {
      emitter.emit('static double _lili_min(double a, double b) { return a < b ? a : b; }');
    }
    if (uso.builtinsUsados.has('maximo') || uso.azar) {
      emitter.emit('static double _lili_max(double a, double b) { return a > b ? a : b; }');
    }

    if (uso.azar) {
      emitter.emit('static double _lili_azar(double a, double b) {');
      emitter.indent();
      emitter.emit('int lo = (int)ceil(_lili_min(a, b));');
      emitter.emit('int hi = (int)floor(_lili_max(a, b));');
      emitter.emit('if (hi <= lo) return (double)lo;');
      emitter.emit('return (double)(lo + (rand() % (hi - lo + 1)));');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.preguntar) {
      emitter.emit('static const char* _lili_preguntar(const char* msg) {');
      emitter.indent();
      emitter.emit('char buf[1024];');
      emitter.emit('#ifdef _WIN32');
      emitter.emit('if (_isatty(_fileno(stdin))) { printf("%s ", msg ? msg : ""); fflush(stdout); }');
      emitter.emit('#else');
      emitter.emit('if (isatty(0)) { printf("%s ", msg ? msg : ""); fflush(stdout); }');
      emitter.emit('#endif');
      emitter.emit('if (!fgets(buf, sizeof(buf), stdin)) return "";');
      emitter.emit('size_t len = strlen(buf);');
      emitter.emit('while (len > 0 && (buf[len - 1] == \'\\n\' || buf[len - 1] == \'\\r\')) buf[--len] = \'\\0\';');
      emitter.emit('char* out = (char*)malloc(len + 1);');
      emitter.emit('if (out) strcpy(out, buf);');
      emitter.emit('return _lili_registrar_str(out);');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.builtinsUsados.has('longitud')) {
      emitter.emit('static double _lili_longitud_utf8(const char* s) {');
      emitter.indent();
      emitter.emit('if (!s) return 0.0;');
      emitter.emit('size_t count = 0;');
      emitter.emit('for (size_t i = 0; s[i] != \'\\0\'; i++) { if (((unsigned char)s[i] & 0xC0) != 0x80) count++; }');
      emitter.emit('return (double)count;');
      emitter.dedent();
      emitter.emit('}');
    }

    if (uso.builtinsUsados.has('mayusculas') || uso.builtinsUsados.has('minusculas')) {
      emitter.emit('static const char* _lili_cambiar_caso(const char* s, bool a_mayus) {');
      emitter.indent();
      emitter.emit('if (!s) return "";');
      emitter.emit('size_t len = strlen(s);');
      emitter.emit('char* out = (char*)malloc(len + 1);');
      emitter.emit('if (!out) return "";');
      emitter.emit('for (size_t i = 0; i < len; i++) {');
      emitter.indent();
      emitter.emit('unsigned char c = (unsigned char)s[i];');
      emitter.emit('if (c == 0xC3 && i + 1 < len) {');
      emitter.indent();
      emitter.emit('unsigned char next = (unsigned char)s[i + 1];');
      emitter.emit('out[i] = (char)c;');
      emitter.emit('if (a_mayus && next >= 0xA0 && next <= 0xBE) out[i + 1] = (char)(next - 0x20);');
      emitter.emit('else if (!a_mayus && next >= 0x80 && next <= 0x9E) out[i + 1] = (char)(next + 0x20);');
      emitter.emit('else out[i + 1] = (char)next;');
      emitter.emit('i++;');
      emitter.dedent();
      emitter.emit('} else {');
      emitter.indent();
      emitter.emit('out[i] = (char)(a_mayus ? toupper(c) : tolower(c));');
      emitter.dedent();
      emitter.emit('}');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('out[len] = \'\\0\';');
      emitter.emit('return _lili_registrar_str(out);');
      emitter.dedent();
      emitter.emit('}');
    }

    // ------------------------------------------------------------------------
    // MOTOR DE BASE DE DATOS LILIDB EN C ESTÁNDAR (archivo .tsv)
    // ------------------------------------------------------------------------
    if (uso.db) {
      emitter.emit('');
      emitter.emit('/* --- Motor de Base de Datos LiliDB en C (persiste en lilidb.tsv) --- */');
      emitter.emit('typedef struct { char* tabla; char* clave; char* valor; } _LiliRow;');
      emitter.emit('static _LiliRow* _db_rows = NULL;');
      emitter.emit('static size_t _db_len = 0, _db_cap = 0;');
      emitter.emit('static bool _db_loaded = false;');
      emitter.emit('static const char* _db_filepath(void) { const char* p = getenv("LILIDB_C_PATH"); return (p && *p) ? p : "lilidb.tsv"; }');
      emitter.emit('static char* _lili_strdup_raw(const char* s) {');
      emitter.indent();
      emitter.emit('size_t n = strlen(s ? s : ""); char* p = (char*)malloc(n + 1);');
      emitter.emit('if (p) { for (size_t i = 0; i < n; i++) { char ch = s[i]; p[i] = (ch == \'\\t\' || ch == \'\\r\' || ch == \'\\n\') ? \' \' : ch; } p[n] = \'\\0\'; }');
      emitter.emit('return p;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void _db_guardar_disco(void) {');
      emitter.indent();
      emitter.emit('FILE* f = fopen(_db_filepath(), "w"); if (!f) return;');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) fprintf(f, "%s\\t%s\\t%s\\n", _db_rows[i].tabla, _db_rows[i].clave, _db_rows[i].valor);');
      emitter.emit('fclose(f);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void _db_cargar_disco(void) {');
      emitter.indent();
      emitter.emit('if (_db_loaded) return; _db_loaded = true;');
      emitter.emit('FILE* f = fopen(_db_filepath(), "r"); if (!f) return;');
      emitter.emit('char line[2048];');
      emitter.emit('while (fgets(line, sizeof(line), f)) {');
      emitter.indent();
      emitter.emit('size_t l = strlen(line); while (l > 0 && (line[l-1] == \'\\n\' || line[l-1] == \'\\r\')) line[--l] = \'\\0\';');
      emitter.emit('char* t1 = strchr(line, \'\\t\'); if (!t1) continue; *t1 = \'\\0\';');
      emitter.emit('char* t2 = strchr(t1 + 1, \'\\t\'); if (!t2) continue; *t2 = \'\\0\';');
      emitter.emit('if (_db_len >= _db_cap) { _db_cap = _db_cap ? _db_cap * 2 : 16; _db_rows = (_LiliRow*)realloc(_db_rows, _db_cap * sizeof(_LiliRow)); }');
      emitter.emit('_db_rows[_db_len].tabla = _lili_strdup_raw(line); _db_rows[_db_len].clave = _lili_strdup_raw(t1 + 1); _db_rows[_db_len].valor = _lili_strdup_raw(t2 + 1); _db_len++;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('fclose(f);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void db_guardar(const char* t, const char* k, const char* v) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco();');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) {');
      emitter.indent();
      emitter.emit('if (strcmp(_db_rows[i].tabla, t) == 0 && strcmp(_db_rows[i].clave, k) == 0) { free(_db_rows[i].valor); _db_rows[i].valor = _lili_strdup_raw(v); _db_guardar_disco(); return; }');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('if (_db_len >= _db_cap) { _db_cap = _db_cap ? _db_cap * 2 : 16; _db_rows = (_LiliRow*)realloc(_db_rows, _db_cap * sizeof(_LiliRow)); }');
      emitter.emit('_db_rows[_db_len].tabla = _lili_strdup_raw(t); _db_rows[_db_len].clave = _lili_strdup_raw(k); _db_rows[_db_len].valor = _lili_strdup_raw(v); _db_len++;');
      emitter.emit('_db_guardar_disco();');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static const char* db_obtener(const char* t, const char* k) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco();');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) if (strcmp(_db_rows[i].tabla, t) == 0 && strcmp(_db_rows[i].clave, k) == 0) return _lili_concat(_db_rows[i].valor, "");');
      emitter.emit('return "";');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static bool db_existe(const char* t, const char* k) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco();');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) if (strcmp(_db_rows[i].tabla, t) == 0 && strcmp(_db_rows[i].clave, k) == 0) return true;');
      emitter.emit('return false;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static double db_contar(const char* t) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco(); size_t c = 0;');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) if (strcmp(_db_rows[i].tabla, t) == 0) c++;');
      emitter.emit('return (double)c;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void db_borrar(const char* t, const char* k) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco();');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) {');
      emitter.indent();
      emitter.emit('if (strcmp(_db_rows[i].tabla, t) == 0 && strcmp(_db_rows[i].clave, k) == 0) {');
      emitter.indent();
      emitter.emit('free(_db_rows[i].tabla); free(_db_rows[i].clave); free(_db_rows[i].valor);');
      emitter.emit('for (size_t j = i; j + 1 < _db_len; j++) _db_rows[j] = _db_rows[j + 1];');
      emitter.emit('_db_len--; _db_guardar_disco(); return;');
      emitter.dedent();
      emitter.emit('}');
      emitter.dedent();
      emitter.emit('}');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void db_limpiar(const char* t) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco(); size_t w = 0;');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) {');
      emitter.indent();
      emitter.emit('if (strcmp(_db_rows[i].tabla, t) == 0) { free(_db_rows[i].tabla); free(_db_rows[i].clave); free(_db_rows[i].valor); }');
      emitter.emit('else { _db_rows[w++] = _db_rows[i]; }');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('_db_len = w; _db_guardar_disco();');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static int _cmp_row_ptr(const void* a, const void* b) {');
      emitter.indent();
      emitter.emit('const _LiliRow* ra = *(const _LiliRow* const*)a; const _LiliRow* rb = *(const _LiliRow* const*)b;');
      emitter.emit('return strcmp(ra->clave, rb->clave);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void db_mostrar(const char* t) {');
      emitter.indent();
      emitter.emit('_db_cargar_disco();');
      emitter.emit('_LiliRow** matches = (_LiliRow**)malloc((_db_len + 1) * sizeof(_LiliRow*)); size_t m = 0;');
      emitter.emit('for (size_t i = 0; i < _db_len; i++) if (strcmp(_db_rows[i].tabla, t) == 0) matches[m++] = &_db_rows[i];');
      emitter.emit('if (m > 1) qsort(matches, m, sizeof(_LiliRow*), _cmp_row_ptr);');
      emitter.emit('printf("=== Tabla: %s (%d registros) ===\\n", t, (int)m);');
      emitter.emit('if (m == 0) { printf("(tabla vacía)\\n"); }');
      emitter.emit('else { for (size_t i = 0; i < m; i++) printf("- %s: %s\\n", matches[i]->clave, matches[i]->valor); }');
      emitter.emit('free(matches);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void _db_liberar(void) {');
      emitter.indent();
      emitter.emit('for (size_t i = 0; i < _db_len; i++) { free(_db_rows[i].tabla); free(_db_rows[i].clave); free(_db_rows[i].valor); }');
      emitter.emit('free(_db_rows); _db_rows = NULL; _db_len = 0; _db_cap = 0;');
      emitter.dedent();
      emitter.emit('}');
    }

    // ------------------------------------------------------------------------
    // DIBUJO TIPO TORTUGA EN C ESTÁNDAR (Exportación a dibujo.svg)
    // ------------------------------------------------------------------------
    if (uso.tortuga) {
      emitter.emit('');
      emitter.emit('/* --- Dibujo Tipo Tortuga en C (Exportación a dibujo.svg) --- */');
      emitter.emit('/* NOTA EDUCATIVA: El lenguaje C estándar no incluye ventanas gráficas     */');
      emitter.emit('/* integradas. Este módulo calcula la geometría con <math.h> y genera un   */');
      emitter.emit('/* archivo "dibujo.svg" que puedes abrir en cualquier navegador web.       */');
      emitter.emit('#ifndef M_PI');
      emitter.emit('#define M_PI 3.14159265358979323846');
      emitter.emit('#endif');
      emitter.emit('typedef struct { double x1, y1, x2, y2, grosor; char color[32]; } _TrazoSVG;');
      emitter.emit('typedef struct { double x, y; char texto[96]; } _TextoSVG;');
      emitter.emit('static _TrazoSVG* _trazos = NULL; static size_t _trazos_len = 0, _trazos_cap = 0;');
      emitter.emit('static _TextoSVG* _textos = NULL; static size_t _textos_len = 0, _textos_cap = 0;');
      emitter.emit('static double _tx = 0.0, _ty = 0.0, _tang = 0.0, _tgrosor = 2.5;');
      emitter.emit('static bool _tlapiz = true; static char _tcolor[32] = "#2563eb";');
      emitter.emit('static const char* _resolver_color_c(const char* c) {');
      emitter.indent();
      for (const [k, hex] of Object.entries(COLORES_ESPANOL)) {
        emitter.emit(`if (strcmp(c, "${k}") == 0) return "${hex}";`);
      }
      emitter.emit('return c;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void _agregar_trazo(double x1, double y1, double x2, double y2) {');
      emitter.indent();
      emitter.emit('if (!_tlapiz) return;');
      emitter.emit('if (_trazos_len >= _trazos_cap) { _trazos_cap = _trazos_cap ? _trazos_cap * 2 : 32; _trazos = (_TrazoSVG*)realloc(_trazos, _trazos_cap * sizeof(_TrazoSVG)); }');
      emitter.emit('_trazos[_trazos_len].x1 = x1; _trazos[_trazos_len].y1 = y1; _trazos[_trazos_len].x2 = x2; _trazos[_trazos_len].y2 = y2; _trazos[_trazos_len].grosor = _tgrosor;');
      emitter.emit('strncpy(_trazos[_trazos_len].color, _tcolor, 31); _trazos[_trazos_len].color[31] = \'\\0\'; _trazos_len++;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void avanzar(double p) { double r = _tang * M_PI / 180.0; double nx = _tx + cos(r) * p, ny = _ty + sin(r) * p; _agregar_trazo(_tx, _ty, nx, ny); _tx = nx; _ty = ny; }');
      emitter.emit('static void retroceder(double p) { avanzar(-p); }');
      emitter.emit('static void girar_derecha(double g) { _tang -= g; }');
      emitter.emit('static void girar_izquierda(double g) { _tang += g; }');
      emitter.emit('static void saltar(double p) { double r = _tang * M_PI / 180.0; _tx += cos(r) * p; _ty += sin(r) * p; }');
      emitter.emit('static void ladrar(const char* m) {');
      emitter.indent();
      emitter.emit('const char* src = (m && *m) ? m : "¡Guau!";');
      emitter.emit('if (_textos_len >= _textos_cap) { _textos_cap = _textos_cap ? _textos_cap * 2 : 16; _textos = (_TextoSVG*)realloc(_textos, _textos_cap * sizeof(_TextoSVG)); }');
      emitter.emit('_textos[_textos_len].x = _tx; _textos[_textos_len].y = _ty;');
      emitter.emit('size_t j = 0;');
      emitter.emit('for (size_t i = 0; src[i] != \'\\0\' && j < 95; i++) {');
      emitter.indent();
      emitter.emit('char ch = src[i];');
      emitter.emit('if (ch != \'<\' && ch != \'>\' && ch != \'&\' && ch != \'"\') _textos[_textos_len].texto[j++] = ch;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('_textos[_textos_len].texto[j] = \'\\0\'; _textos_len++;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void color(const char* c) {');
      emitter.indent();
      emitter.emit('const char* hex = _resolver_color_c(c ? c : "negro");');
      emitter.emit('size_t j = 0;');
      emitter.emit('for (size_t i = 0; hex[i] != \'\\0\' && j < 31; i++) {');
      emitter.indent();
      emitter.emit('char ch = hex[i];');
      emitter.emit('if (ch != \'"\' && ch != \'\\\'\' && ch != \'<\' && ch != \'>\' && ch != \'&\') _tcolor[j++] = ch;');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('_tcolor[j] = \'\\0\';');
      emitter.emit('if (j == 0) strcpy(_tcolor, "#1e293b");');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('static void grosor_lapiz(double n) { _tgrosor = n < 0.5 ? 0.5 : n; }');
      emitter.emit('static void levantar_lapiz(void) { _tlapiz = false; }');
      emitter.emit('static void bajar_lapiz(void) { _tlapiz = true; }');
      emitter.emit('static void ir_a(double nx, double ny) { _agregar_trazo(_tx, _ty, nx, ny); _tx = nx; _ty = ny; }');
      emitter.emit('static void limpiar_lienzo(void) { _tx = 0.0; _ty = 0.0; _tang = 0.0; _trazos_len = 0; _textos_len = 0; }');
      emitter.emit('static void _guardar_svg_c(void) {');
      emitter.indent();
      emitter.emit('FILE* f = fopen("dibujo.svg", "w"); if (!f) { free(_trazos); free(_textos); return; }');
      emitter.emit('fprintf(f, "<svg xmlns=\\"http://www.w3.org/2000/svg\\" width=\\"500\\" height=\\"380\\" viewBox=\\"0 0 500 380\\">\\n");');
      emitter.emit('fprintf(f, "  <rect width=\\"100%%\\" height=\\"100%%\\" fill=\\"#ffffff\\"/>\\n");');
      emitter.emit('for (size_t i = 0; i < _trazos_len; i++) {');
      emitter.indent();
      emitter.emit('fprintf(f, "  <line x1=\\"%.2f\\" y1=\\"%.2f\\" x2=\\"%.2f\\" y2=\\"%.2f\\" stroke=\\"%s\\" stroke-width=\\"%.2f\\" stroke-linecap=\\"round\\"/>\\n", 250.0 + _trazos[i].x1, 190.0 - _trazos[i].y1, 250.0 + _trazos[i].x2, 190.0 - _trazos[i].y2, _trazos[i].color, _trazos[i].grosor);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('for (size_t i = 0; i < _textos_len; i++) {');
      emitter.indent();
      emitter.emit('fprintf(f, "  <text x=\\"%.2f\\" y=\\"%.2f\\" font-family=\\"sans-serif\\" font-size=\\"12\\" font-weight=\\"bold\\" fill=\\"#78350f\\">%s</text>\\n", 250.0 + _textos[i].x, 180.0 - _textos[i].y, _textos[i].texto);');
      emitter.dedent();
      emitter.emit('}');
      emitter.emit('fprintf(f, "</svg>\\n"); fclose(f); free(_trazos); free(_textos); _trazos = NULL; _textos = NULL; _trazos_len = 0; _trazos_cap = 0; _textos_len = 0; _textos_cap = 0;');
      emitter.dedent();
      emitter.emit('}');
    }

    emitter.emit('');
    emitter.emit('/* --- Tu programa traducido --- */');
    emitter.markUserCodeStart();

    // Si existen variables globales usadas dentro de funciones, o simplemente declaramos las variables globales
    // a nivel de archivo si son leídas por funciones; aquí declaramos las variables de main al inicio de main
    // y si una función lee una global que no es local, las globales estáticas a nivel superior funcionan en ambos!
    if (globalVars.size > 0) {
      emitter.emit('/* Variables globales del programa */');
      for (const [rawName, vInfo] of globalVars.entries()) {
        const safe = globalMapper.map(rawName);
        emitter.emit(`static ${tipoAC(vInfo.type)} ${safe} = ${valorInicialC(vInfo.type)};`, vInfo.firstLine);
      }
      emitter.emit('');
    }

    // ------------------------------------------------------------------------
    // GENERACIÓN DE EXPRESIONES TIPADAS EN C
    // ------------------------------------------------------------------------
    function convertirATextoC(expr, varMapper) {
      const code = genExpr(expr, varMapper);
      const t = exprTypes.get(expr);
      if (t === LiliType.TEXTO) return code;
      if (t === LiliType.LOGICO) return `_lili_bool_a_texto(${code})`;
      return `_lili_num_a_texto(${code})`;
    }

    function genExpr(expr, varMapper) {
      switch (expr.type) {
        case NodeType.NumberLiteral: {
          const s = String(expr.value);
          return s.includes('.') ? s : `${s}.0`;
        }

        case NodeType.StringLiteral:
          return `"${escaparTextoDoble(expr.value)}"`;

        case NodeType.BooleanLiteral:
          return expr.value ? 'true' : 'false';

        case NodeType.Identifier:
          if (varMapper && varMapper.origToSafe.has(expr.name)) {
            return varMapper.map(expr.name);
          }
          return globalMapper.map(expr.name);

        case NodeType.UnaryExpr:
          if (expr.operator === 'no') return `(!(${genExpr(expr.argument, varMapper)}))`;
          return `(-(${genExpr(expr.argument, varMapper)}))`;

        case NodeType.BinaryExpr: {
          const op = expr.operator;
          const resType = exprTypes.get(expr);
          const leftType = exprTypes.get(expr.left);
          const rightType = exprTypes.get(expr.right);

          if (op === '+') {
            if (resType === LiliType.TEXTO) {
              if (leftType === LiliType.TEXTO && rightType === LiliType.NUMERO) {
                return `_lili_concat_pista(${genExpr(expr.left, varMapper)}, ${genExpr(expr.right, varMapper)}, true, ${expr.line})`;
              }
              if (leftType === LiliType.NUMERO && rightType === LiliType.TEXTO) {
                return `_lili_concat_pista(${genExpr(expr.right, varMapper)}, ${genExpr(expr.left, varMapper)}, false, ${expr.line})`;
              }
              return `_lili_concat(${convertirATextoC(expr.left, varMapper)}, ${convertirATextoC(expr.right, varMapper)})`;
            }
            return `(${genExpr(expr.left, varMapper)} + ${genExpr(expr.right, varMapper)})`;
          }

          const l = genExpr(expr.left, varMapper);
          const r = genExpr(expr.right, varMapper);

          if (op === '/') return `_lili_div(${l}, ${r}, ${expr.line})`;
          if (op === '%') return `_lili_mod(${l}, ${r}, ${expr.line})`;
          if (op === 'y') return `(${l} && ${r})`;
          if (op === 'o') return `(${l} || ${r})`;

          if (op === '==' || op === '!=') {
            if (leftType === LiliType.TEXTO) {
              return op === '==' ? `(strcmp(${l}, ${r}) == 0)` : `(strcmp(${l}, ${r}) != 0)`;
            }
            if (leftType === LiliType.NUMERO) {
              return op === '==' ? `(fabs((${l}) - (${r})) < 1e-9)` : `(fabs((${l}) - (${r})) >= 1e-9)`;
            }
            return `(${l} ${op} ${r})`;
          }

          return `(${l} ${op} ${r})`;
        }

        case NodeType.AskExpr:
          return `_lili_preguntar(${convertirATextoC(expr.prompt, varMapper)})`;

        case NodeType.CallExpr: {
          if (expr.isBuiltin) {
            return genBuiltinExpr(expr.builtinName, expr.args, varMapper, expr.line);
          }
          const args = expr.args.map(a => genExpr(a, varMapper));
          return `${funcsMapper.map(expr.callee)}(${args.join(', ')})`;
        }

        default:
          return '0';
      }
    }

    function genBuiltinExpr(name, rawArgs, varMapper, line) {
      switch (name) {
        case 'a_numero': {
          const arg0 = rawArgs[0];
          const t0 = exprTypes.get(arg0);
          const c0 = genExpr(arg0, varMapper);
          if (t0 === LiliType.NUMERO) return c0;
          if (t0 === LiliType.LOGICO) return `(${c0} ? 1.0 : 0.0)`;
          return `_lili_a_numero(${c0}, ${line})`;
        }
        case 'a_texto':
          return convertirATextoC(rawArgs[0], varMapper);
        case 'azar':
          return rawArgs.length === 1
            ? `_lili_azar(1.0, ${genExpr(rawArgs[0], varMapper)})`
            : `_lili_azar(${genExpr(rawArgs[0], varMapper)}, ${genExpr(rawArgs[1], varMapper)})`;
        case 'redondear':
          return `floor((${genExpr(rawArgs[0], varMapper)}) + 0.5)`;
        case 'raiz':
          return `sqrt(${genExpr(rawArgs[0], varMapper)})`;
        case 'potencia':
          return `pow(${genExpr(rawArgs[0], varMapper)}, ${genExpr(rawArgs[1], varMapper)})`;
        case 'absoluto':
          return `fabs(${genExpr(rawArgs[0], varMapper)})`;
        case 'minimo':
          return `_lili_min(${genExpr(rawArgs[0], varMapper)}, ${genExpr(rawArgs[1], varMapper)})`;
        case 'maximo':
          return `_lili_max(${genExpr(rawArgs[0], varMapper)}, ${genExpr(rawArgs[1], varMapper)})`;
        case 'longitud':
          return `_lili_longitud_utf8(${convertirATextoC(rawArgs[0], varMapper)})`;
        case 'mayusculas':
          return `_lili_cambiar_caso(${convertirATextoC(rawArgs[0], varMapper)}, true)`;
        case 'minusculas':
          return `_lili_cambiar_caso(${convertirATextoC(rawArgs[0], varMapper)}, false)`;
        case 'unir':
          return `_lili_concat(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)})`;
        case 'contiene':
          return `(strstr(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)}) != NULL)`;
        case 'db_obtener':
          return `db_obtener(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)})`;
        case 'db_existe':
          return `db_existe(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)})`;
        case 'db_contar':
          return `db_contar(${convertirATextoC(rawArgs[0], varMapper)})`;
        default: {
          const args = rawArgs.map(a => genExpr(a, varMapper));
          return `${name}(${args.join(', ')})`;
        }
      }
    }

    // ------------------------------------------------------------------------
    // GENERACIÓN DE FUNCIONES, PROCEDIMIENTOS Y MAIN EN C
    // ------------------------------------------------------------------------
    let loopCounter = 0;

    function genStmt(stmt, varMapper) {
      switch (stmt.type) {
        case NodeType.VarAssign: {
          const targetName = (varMapper && varMapper.origToSafe.has(stmt.name))
            ? varMapper.map(stmt.name)
            : globalMapper.map(stmt.name);
          emitter.emit(`${targetName} = ${genExpr(stmt.value, varMapper)};`, stmt.line);
          break;
        }

        case NodeType.PrintStmt: {
          const txtCode = convertirATextoC(stmt.expression, varMapper);
          emitter.emit(`printf("%s\\n", ${txtCode});`, stmt.line);
          break;
        }

        case NodeType.IfStmt: {
          stmt.branches.forEach((branch, idx) => {
            const kw = idx === 0 ? 'if' : '} else if';
            emitter.emit(`${kw} (${genExpr(branch.condition, varMapper)}) {`, branch.line);
            emitter.indent();
            branch.body.forEach(s => genStmt(s, varMapper));
            emitter.dedent();
          });
          if (stmt.elseBody) {
            emitter.emit('} else {', stmt.elseLine || stmt.line);
            emitter.indent();
            stmt.elseBody.forEach(s => genStmt(s, varMapper));
            emitter.dedent();
          }
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.RepeatStmt: {
          const idxVar = `_i${++loopCounter}`;
          const totalVar = `_n${loopCounter}`;
          emitter.emit(`int ${totalVar} = (int)(${genExpr(stmt.count, varMapper)});`, stmt.line);
          emitter.emit(`for (int ${idxVar} = 0; ${idxVar} < ${totalVar}; ${idxVar}++) {`, stmt.line);
          emitter.indent();
          stmt.body.forEach(s => genStmt(s, varMapper));
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.WhileStmt: {
          emitter.emit(`while (${genExpr(stmt.condition, varMapper)}) {`, stmt.line);
          emitter.indent();
          stmt.body.forEach(s => genStmt(s, varMapper));
          emitter.dedent();
          emitter.emit('}', stmt.endLine || stmt.line);
          break;
        }

        case NodeType.ReturnStmt:
          if (stmt.value === null) {
            emitter.emit('return;', stmt.line);
          } else {
            emitter.emit(`return ${genExpr(stmt.value, varMapper)};`, stmt.line);
          }
          break;

        case NodeType.CallStmt: {
          if (stmt.builtinName === '__preguntar_suelto') {
            emitter.emit(`(void)_lili_preguntar(${convertirATextoC(stmt.args[0], varMapper)});`, stmt.line);
            break;
          }
          if (stmt.isBuiltin) {
            genBuiltinStmt(stmt.builtinName, stmt.args, stmt.line, varMapper);
          } else {
            const args = stmt.args.map(a => genExpr(a, varMapper));
            emitter.emit(`${funcsMapper.map(stmt.callee)}(${args.join(', ')});`, stmt.line);
          }
          break;
        }
      }
    }

    function genBuiltinStmt(name, rawArgs, line, varMapper) {
      switch (name) {
        case 'db_guardar':
          emitter.emit(
            `db_guardar(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)}, ${convertirATextoC(rawArgs[2], varMapper)});`,
            line
          );
          break;
        case 'db_borrar':
          emitter.emit(
            `db_borrar(${convertirATextoC(rawArgs[0], varMapper)}, ${convertirATextoC(rawArgs[1], varMapper)});`,
            line
          );
          break;
        case 'db_limpiar':
        case 'db_mostrar':
          emitter.emit(`${name}(${convertirATextoC(rawArgs[0], varMapper)});`, line);
          break;
        case 'avanzar':
        case 'retroceder':
        case 'girar_derecha':
        case 'girar_izquierda':
        case 'saltar':
        case 'grosor_lapiz':
          emitter.emit(`${name}(${genExpr(rawArgs[0], varMapper)});`, line);
          break;
        case 'ladrar':
          emitter.emit(
            `ladrar(${rawArgs.length > 0 ? convertirATextoC(rawArgs[0], varMapper) : '"¡Guau!"'});`,
            line
          );
          break;
        case 'color':
          emitter.emit(`color(${convertirATextoC(rawArgs[0], varMapper)});`, line);
          break;
        case 'ir_a':
          emitter.emit(`ir_a(${genExpr(rawArgs[0], varMapper)}, ${genExpr(rawArgs[1], varMapper)});`, line);
          break;
        case 'levantar_lapiz':
        case 'bajar_lapiz':
        case 'limpiar_lienzo':
          emitter.emit(`${name}();`, line);
          break;
        case 'limpiar_consola':
          emitter.emit('printf("\\033c");', line);
          break;
        case 'esperar':
          emitter.emit(`/* Pausa solicitada: ${genExpr(rawArgs[0], varMapper)} s */`, line);
          break;
        default:
          emitter.emit(`(void)${genBuiltinExpr(name, rawArgs, varMapper)};`, line);
      }
    }

    // Prototipos adelantados de funciones y procedimientos del usuario
    const decls = programAST.body.filter(n => n.type === NodeType.FunctionDecl);
    const mains = programAST.body.filter(n => n.type !== NodeType.FunctionDecl);

    if (decls.length > 0) {
      for (const d of decls) {
        const subInfo = subroutines.get(normalizarClave(d.name));
        const retC = tipoAC(subInfo.returnType);
        const fnC = funcsMapper.map(d.name);
        const localMap = new IdentifierMapper();
        const paramsC = d.params.map((p, i) => `${tipoAC(subInfo.paramTypes[i])} ${localMap.map(p)}`);
        emitter.emit(`${retC} ${fnC}(${paramsC.length > 0 ? paramsC.join(', ') : 'void'});`, d.line);
      }
      emitter.emit('');
    }

    // Definiciones completas de funciones y procedimientos
    for (const d of decls) {
      const subInfo = subroutines.get(normalizarClave(d.name));
      const retC = tipoAC(subInfo.returnType);
      const fnC = funcsMapper.map(d.name);
      const localMap = new IdentifierMapper();
      const paramsC = d.params.map((p, i) => `${tipoAC(subInfo.paramTypes[i])} ${localMap.map(p)}`);

      emitter.emit(`${retC} ${fnC}(${paramsC.length > 0 ? paramsC.join(', ') : 'void'}) {`, d.line);
      emitter.indent();

      // Declarar variables locales propias de la función (que no sean parámetros)
      for (const [vName, vMeta] of subInfo.localVars.entries()) {
        if (!vMeta.isParam) {
          const cVar = localMap.map(vName);
          emitter.emit(`${tipoAC(vMeta.type)} ${cVar} = ${valorInicialC(vMeta.type)};`, vMeta.firstLine);
        }
      }

      d.body.forEach(s => genStmt(s, localMap));

      // Retorno de respaldo por si el flujo llega al cierre de una función con `si`
      if (d.kind === 'funcion') {
        emitter.emit(`return ${valorInicialC(subInfo.returnType)};`, d.endLine || d.line);
      }

      emitter.dedent();
      emitter.emit('}', d.endLine || d.line);
      emitter.emit('');
    }

    // Función principal `int main(void)`
    emitter.emit('int main(void) {');
    emitter.indent();
    emitter.emit('#ifdef _WIN32');
    emitter.emit('SetConsoleOutputCP(65001); SetConsoleCP(65001);');
    emitter.emit('#endif');
    if (uso.azar) {
      emitter.emit('srand((unsigned int)time(NULL));');
    }

    mains.forEach(s => genStmt(s, null));

    if (uso.tortuga) {
      emitter.emit('_guardar_svg_c();');
    }
    if (uso.db) {
      emitter.emit('_db_liberar();');
    }
    emitter.emit('_lili_liberar_memoria();');
    emitter.emit('return 0;');
    emitter.dedent();
    emitter.emit('}');

    return emitter.getResult({ usage: uso });
  }

  const exported = { generarC };
  LiliCode.Generators = LiliCode.Generators || {};
  LiliCode.Generators.C = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
