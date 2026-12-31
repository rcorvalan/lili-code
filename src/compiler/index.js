/**
 * ============================================================================
 * LILI CODE — Fachada Principal del Compilador y Enlazador de Librerías (index.js)
 * ============================================================================
 * Orquesta el flujo completo de compilación:
 *   Código Fuente (.lili) + Librerías (.lili)
 *     -> Lexer -> Parser -> Enlazador AST de Librerías -> Validación Semántica
 *     -> Generadores independientes (JavaScript, Python, PHP y C)
 *
 * Nunca usa "buscar y reemplazar": cada lenguaje destino se construye
 * recorriendo el mismo AST validado, conservando el `lineMap` exacto del
 * archivo principal del estudiante.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const { LiliError, normalizarClave } = LiliCode.Errors || require('./errors.js');
  const { tokenizar } = LiliCode.Lexer || require('./lexer.js');
  const { parsear, validarSemantica } = LiliCode.Parser || require('./parser.js');
  const { NodeType, AST } = LiliCode.AST || require('./ast.js');
  const { generarJS } = (LiliCode.Generators && LiliCode.Generators.JS) || require('./generators/js.js');

  function obtenerLibreriasEstandar() {
    if (LiliCode.Libraries && Array.isArray(LiliCode.Libraries.STANDARD_LIBRARIES)) {
      return LiliCode.Libraries.STANDARD_LIBRARIES;
    }
    if (typeof require === 'function') {
      try {
        const mod = require('../examples/libraries.js');
        if (mod && Array.isArray(mod.STANDARD_LIBRARIES)) return mod.STANDARD_LIBRARIES;
      } catch (_) {}
    }
    return [];
  }

  /**
   * Normaliza un nombre o ruta de librería para comparaciones tolerantes:
   *  - "./libs/Geometría.lili" -> "geometria"
   *  - "geometria.lili" -> "geometria"
   *  - "geometria" -> "geometria"
   * @param {string} rawName
   * @returns {string}
   */
  function normalizarNombreLibreria(rawName) {
    if (typeof rawName !== 'string') return '';
    const clean = rawName.trim().replace(/\\/g, '/');
    const parts = clean.split('/');
    let base = parts[parts.length - 1] || '';
    base = base.replace(/\.lili$/i, '');
    return normalizarClave(base);
  }

  /**
   * Normaliza la colección `options.libraries` aceptando Array u Objeto `{ nombre: codigo }`.
   * @param {Array|Object|null} libsInput
   * @returns {Array<{name: string, code: string, enabled: boolean, autoInclude: boolean}>}
   */
  function normalizarListaLibrerias(libsInput) {
    if (!libsInput) return [];
    if (Array.isArray(libsInput)) {
      return libsInput
        .filter(item => item && typeof item.name === 'string' && typeof item.code === 'string')
        .map(item => ({
          name: item.name.trim(),
          code: item.code,
          enabled: item.enabled !== false,
          autoInclude: item.autoInclude !== false
        }));
    }
    if (typeof libsInput === 'object') {
      return Object.entries(libsInput)
        .filter(([, val]) => typeof val === 'string' || (val && typeof val.code === 'string'))
        .map(([k, val]) => {
          if (typeof val === 'string') {
            return { name: k.trim(), code: val, enabled: true, autoInclude: false };
          }
          return {
            name: (val.name || k).trim(),
            code: val.code,
            enabled: val.enabled !== false,
            autoInclude: val.autoInclude !== false
          };
        });
    }
    return [];
  }

  /**
   * Busca una librería por ruta o nombre entre las librerías provistas y las estándar.
   * @param {string} importPath
   * @param {Array} userLibs
   * @returns {{ key: string, name: string, code: string }|null}
   */
  function resolverLibreria(importPath, userLibs = []) {
    const targetPathNorm = normalizarClave(String(importPath || '').trim().replace(/\\/g, '/').replace(/^\.\//, ''));
    const targetBaseKey = normalizarNombreLibreria(importPath);
    if (!targetBaseKey) return null;

    // 1. Prioridad a librerías del usuario / proyecto (coincidencia de ruta exacta primero, luego nombre base)
    for (const lib of userLibs) {
      const libPathNorm = normalizarClave(lib.name.replace(/\\/g, '/').replace(/^\.\//, ''));
      if (libPathNorm === targetPathNorm) {
        return { key: `user:${libPathNorm}`, name: lib.name, code: lib.code };
      }
    }
    for (const lib of userLibs) {
      if (normalizarNombreLibreria(lib.name) === targetBaseKey) {
        return { key: `base:${targetBaseKey}`, name: lib.name, code: lib.code };
      }
    }

    // 2. Librerías estándar incluidas en Lili Code
    const stdLibs = obtenerLibreriasEstandar();
    for (const std of stdLibs) {
      if (normalizarNombreLibreria(std.name) === targetBaseKey || normalizarClave(std.id) === targetBaseKey) {
        return { key: `base:${targetBaseKey}`, name: std.name, code: std.code };
      }
    }

    return null;
  }

  /**
   * Marca recursivamente todos los nodos AST provenientes de una librería para:
   *  - Mantener `line = 0` de modo que `CodeEmitter` no altere el `lineMap` del estudiante.
   *  - Conservar `libraryName`, `libraryLine` y `librarySourceLine` para diagnósticos claros.
   */
  function etiquetarNodosLibreria(node, libName, libLines, importedAtLine) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      for (const item of node) etiquetarNodosLibreria(item, libName, libLines, importedAtLine);
      return;
    }

    if (typeof node.line === 'number' && node.line >= 1) {
      node.libraryName = libName;
      node.libraryLine = node.line;
      node.librarySourceLine = libLines[node.line - 1] || '';
      node.importedAtLine = importedAtLine || 1;
      node.line = 0;
    }
    if (typeof node.endLine === 'number') node.endLine = 0;
    if (typeof node.elseLine === 'number') node.elseLine = 0;

    for (const key of Object.keys(node)) {
      if (key === 'libraryName' || key === 'librarySourceLine') continue;
      const val = node[key];
      if (val && typeof val === 'object') {
        etiquetarNodosLibreria(val, libName, libLines, importedAtLine);
      }
    }
  }

  /**
   * Extrae todas las rutas declaradas con `importar "..."` en un código fuente `.lili`.
   * Útil para que el intérprete web (`lili.js`) descargue librerías externas vía `fetch`
   * antes de compilar.
   * @param {string} source
   * @returns {string[]}
   */
  function extraerImports(source) {
    try {
      const tokens = tokenizar(source);
      const ast = parsear(tokens, source, { skipValidation: true });
      return ast.body
        .filter(n => n.type === NodeType.ImportStmt)
        .map(n => n.path);
    } catch (_) {
      // Respaldo tolerante por expresión regular si hay un error de sintaxis más abajo en el archivo
      const encontrados = [];
      const regex = /^\s*importar\s+["'“]([^"'”\r\n]+)["'”]/gm;
      let m;
      while ((m = regex.exec(String(source || ''))) !== null) {
        if (m[1] && m[1].trim()) encontrados.push(m[1].trim());
      }
      return encontrados;
    }
  }

  /**
   * Enlaza en el AST principal las librerías adjuntas y las solicitadas con `importar`.
   */
  function enlazarLibrerias(mainAST, mainSource, options = {}) {
    const userLibs = normalizarListaLibrerias(options.libraries);
    const loadedKeys = new Set();
    const importingStack = [];
    const linkedFunctions = [];
    const linkedInitStmts = [];
    const usedLibraries = [];

    function procesarLibreria(resolved, importedAtLine) {
      if (loadedKeys.has(resolved.key)) return;

      if (importingStack.includes(resolved.key)) {
        throw new LiliError({
          stage: 'semantica',
          line: importedAtLine || 1,
          title: `Importación circular en la librería "${resolved.name}"`,
          message: `La librería "${resolved.name}" se importa a sí misma directa o indirectamente.`,
          suggestion: 'Revisa las líneas "importar" dentro de tus librerías para que no formen un ciclo.'
        }).attachSource(mainSource);
      }

      importingStack.push(resolved.key);
      let libAST;
      try {
        const libTokens = tokenizar(resolved.code);
        libAST = parsear(libTokens, resolved.code, { skipValidation: true });
      } catch (err) {
        importingStack.pop();
        if (err && err.isLiliError) {
          err.attachSource(resolved.code);
          throw new LiliError({
            stage: err.stage,
            line: importedAtLine || 1,
            libraryName: resolved.name,
            libraryLine: err.line,
            sourceLine: err.sourceLine,
            title: `Error en la librería "${resolved.name}" (línea ${err.line}): ${err.title}`,
            message: err.detail,
            suggestion: err.suggestion,
            teacherTip: err.teacherTip
          });
        }
        throw err;
      }

      const libLines = String(resolved.code || '').split(/\r?\n/);

      // Resolver primero cualquier `importar` anidado dentro de la propia librería
      for (const stmt of libAST.body) {
        if (stmt.type === NodeType.ImportStmt) {
          const subResolved = resolverLibreria(stmt.path, userLibs);
          if (!subResolved) {
            importingStack.pop();
            throw crearErrorLibreriaNoEncontrada(stmt.path, importedAtLine || 1, mainSource, resolved.name);
          }
          procesarLibreria(subResolved, importedAtLine || 1);
        }
      }

      loadedKeys.add(resolved.key);
      usedLibraries.push(resolved.name);

      for (const stmt of libAST.body) {
        if (stmt.type === NodeType.ImportStmt) continue;
        etiquetarNodosLibreria(stmt, resolved.name, libLines, importedAtLine || 1);
        if (stmt.type === NodeType.FunctionDecl) {
          linkedFunctions.push(stmt);
        } else {
          linkedInitStmts.push(stmt);
        }
      }

      importingStack.pop();
    }

    function crearErrorLibreriaNoEncontrada(importPath, line, sourceForAttach, fromLibName = null) {
      const stdNames = obtenerLibreriasEstandar().map(s => `"${s.id}"`).join(', ');
      const origenTxt = fromLibName ? ` (requerida por la librería "${fromLibName}")` : '';
      return new LiliError({
        stage: 'semantica',
        line,
        title: `No se encontró la librería "${importPath}"`,
        message: `En la línea ${line} pediste importar "${importPath}"${origenTxt}, pero esa librería no está cargada ni adjunta al proyecto.`,
        suggestion: stdNames
          ? `Adjunta el archivo "${importPath}" desde el botón "📦 Librerías" o usa una de las librerías estándar incluidas: ${stdNames}.`
          : `Adjunta el archivo "${importPath}" desde el botón "📦 Librerías" o verifica que esté en la misma carpeta.`
      }).attachSource(sourceForAttach);
    }

    // 1. Auto-incluir librerías adjuntas activas (panel "Librerías" del traductor o `data-libs` en HTML)
    for (const lib of userLibs) {
      if (lib.enabled && lib.autoInclude) {
        const key = `base:${normalizarNombreLibreria(lib.name) || normalizarClave(lib.name)}`;
        procesarLibreria({ key, name: lib.name, code: lib.code }, 1);
      }
    }

    // 2. Procesar sentencias `importar "..."` explícitas del programa principal
    const mainCleanBody = [];
    for (const stmt of mainAST.body) {
      if (stmt.type === NodeType.ImportStmt) {
        const resolved = resolverLibreria(stmt.path, userLibs);
        if (!resolved) {
          throw crearErrorLibreriaNoEncontrada(stmt.path, stmt.line, mainSource);
        }
        procesarLibreria(resolved, stmt.line);
      } else {
        mainCleanBody.push(stmt);
      }
    }

    // 3. Construir AST combinado: Funciones de librería + Funciones del alumno + Init librería + Código principal
    const mainFuncs = mainCleanBody.filter(n => n.type === NodeType.FunctionDecl);
    const mainStmts = mainCleanBody.filter(n => n.type !== NodeType.FunctionDecl);

    const combinedBody = [
      ...linkedFunctions,
      ...mainFuncs,
      ...linkedInitStmts,
      ...mainStmts
    ];

    return {
      ast: AST.Program(combinedBody, 1),
      usedLibraries
    };
  }

  /**
   * Compila un programa en Lili Code hacia todos los generadores registrados.
   * @param {string} source - Código fuente en español
   * @param {Object} [options]
   * @param {Array|Object} [options.libraries] - Librerías `.lili` disponibles o adjuntas
   * @returns {{
   *   ok: boolean,
   *   tokens?: Array,
   *   ast?: Object,
   *   targets?: Object,
   *   workerCode?: string,
   *   usedLibraries?: string[],
   *   error?: LiliError
   * }}
   */
  function compilar(source, options = {}) {
    try {
      const tokens = tokenizar(source);
      const rawAst = parsear(tokens, source, { skipValidation: true });
      const { ast, usedLibraries } = enlazarLibrerias(rawAst, source, options);

      validarSemantica(ast, source);

      const targets = {};

      // 1. JavaScript (siempre disponible desde Etapa 1)
      targets.js = generarJS(ast, { mode: 'display' });
      const workerBundle = generarJS(ast, { mode: 'worker' });

      // 2. Python (Etapa 2: si el generador está cargado)
      let genPy = LiliCode.Generators && LiliCode.Generators.Python;
      if (!genPy && typeof require === 'function') {
        try { genPy = require('./generators/python.js'); } catch (_) {}
      }
      if (genPy && typeof genPy.generarPython === 'function') {
        targets.python = genPy.generarPython(ast, options);
      }

      // 3. PHP (Etapa 3: si el generador está cargado)
      let genPhp = LiliCode.Generators && LiliCode.Generators.PHP;
      if (!genPhp && typeof require === 'function') {
        try { genPhp = require('./generators/php.js'); } catch (_) {}
      }
      if (genPhp && typeof genPhp.generarPHP === 'function') {
        targets.php = genPhp.generarPHP(ast, options);
      }

      // 4. C (Etapa 4: con inferencia de tipos estricta; puede tener un error exclusivo de C sin romper JS/Python/PHP)
      let genC = LiliCode.Generators && LiliCode.Generators.C;
      if (!genC && typeof require === 'function') {
        try { genC = require('./generators/c.js'); } catch (_) {}
      }
      if (genC && typeof genC.generarC === 'function') {
        try {
          targets.c = genC.generarC(ast, { ...options, source });
        } catch (cErr) {
          if (cErr && cErr.isLiliError) {
            cErr.attachSource(source);
            targets.c = {
              code: '',
              error: cErr,
              lineMap: { liliToTarget: {}, targetToLili: {}, userCodeStartLine: 1 }
            };
          } else {
            throw cErr;
          }
        }
      }

      return {
        ok: true,
        tokens,
        ast,
        targets,
        workerCode: workerBundle.code,
        usedLibraries
      };
    } catch (err) {
      if (err && err.isLiliError) {
        if (!err.libraryName) {
          err.attachSource(source);
        }
        return { ok: false, error: err };
      }
      const wrapped = new LiliError({
        stage: 'sintaxis',
        line: 1,
        title: 'Error inesperado al analizar el programa',
        message: err && err.message ? err.message : String(err),
        suggestion: 'Revisa las últimas líneas modificadas.'
      }).attachSource(source);
      return { ok: false, error: wrapped };
    }
  }

  const exported = {
    compilar,
    extraerImports,
    resolverLibreria,
    normalizarNombreLibreria,
    obtenerLibreriasEstandar
  };
  LiliCode.Compiler = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
