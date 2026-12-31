/**
 * ============================================================================
 * LILI CODE — Constructores del Árbol Sintáctico Abstracto / AST (ast.js)
 * ============================================================================
 * El AST (Abstract Syntax Tree) representa la estructura lógica pura del
 * programa, independiente del lenguaje destino.
 *
 * A partir de ESTE MISMO ÁRBOL se generan JavaScript, Python, PHP y C,
 * garantizando que no exista ninguna traducción por "buscar y reemplazar".
 * Cada nodo conserva `line` (y `endLine` en bloques) para trazar errores y
 * para resaltar en vivo la correspondencia línea a línea en la interfaz.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const NodeType = Object.freeze({
    Program: 'Program',
    ImportStmt: 'ImportStmt',
    FunctionDecl: 'FunctionDecl',
    VarAssign: 'VarAssign',
    PrintStmt: 'PrintStmt',
    IfStmt: 'IfStmt',
    RepeatStmt: 'RepeatStmt',
    WhileStmt: 'WhileStmt',
    ReturnStmt: 'ReturnStmt',
    CallStmt: 'CallStmt',

    NumberLiteral: 'NumberLiteral',
    StringLiteral: 'StringLiteral',
    BooleanLiteral: 'BooleanLiteral',
    Identifier: 'Identifier',
    UnaryExpr: 'UnaryExpr',
    BinaryExpr: 'BinaryExpr',
    AskExpr: 'AskExpr',
    CallExpr: 'CallExpr'
  });

  const AST = {
    Program: (body, line = 1) => ({ type: NodeType.Program, body, line }),

    ImportStmt: (path, line) => ({
      type: NodeType.ImportStmt,
      path,
      line
    }),

    FunctionDecl: (kind, name, params, body, line, endLine) => ({
      type: NodeType.FunctionDecl,
      kind, // 'funcion' | 'procedimiento'
      name,
      params,
      body,
      line,
      endLine
    }),

    VarAssign: (name, value, line) => ({
      type: NodeType.VarAssign,
      name,
      value,
      line
    }),

    PrintStmt: (expression, line) => ({
      type: NodeType.PrintStmt,
      expression,
      line
    }),

    IfStmt: (branches, elseBody, line, endLine, elseLine = null) => ({
      type: NodeType.IfStmt,
      branches, // Array<{ condition, body, line }>
      elseBody, // Array<Stmt> | null
      elseLine,
      line,
      endLine
    }),

    RepeatStmt: (count, body, line, endLine) => ({
      type: NodeType.RepeatStmt,
      count,
      body,
      line,
      endLine
    }),

    WhileStmt: (condition, body, line, endLine) => ({
      type: NodeType.WhileStmt,
      condition,
      body,
      line,
      endLine
    }),

    ReturnStmt: (value, line) => ({
      type: NodeType.ReturnStmt,
      value, // Expr | null
      line
    }),

    CallStmt: (callee, args, isBuiltin, builtinName, line) => ({
      type: NodeType.CallStmt,
      callee,
      args,
      isBuiltin,
      builtinName,
      line
    }),

    NumberLiteral: (value, line) => ({
      type: NodeType.NumberLiteral,
      value,
      line
    }),

    StringLiteral: (value, line) => ({
      type: NodeType.StringLiteral,
      value,
      line
    }),

    BooleanLiteral: (value, line) => ({
      type: NodeType.BooleanLiteral,
      value,
      line
    }),

    Identifier: (name, line) => ({
      type: NodeType.Identifier,
      name,
      line
    }),

    UnaryExpr: (operator, argument, line) => ({
      type: NodeType.UnaryExpr,
      operator,
      argument,
      line
    }),

    BinaryExpr: (operator, left, right, line) => ({
      type: NodeType.BinaryExpr,
      operator,
      left,
      right,
      line
    }),

    AskExpr: (prompt, line) => ({
      type: NodeType.AskExpr,
      prompt,
      line
    }),

    CallExpr: (callee, args, isBuiltin, builtinName, line) => ({
      type: NodeType.CallExpr,
      callee,
      args,
      isBuiltin,
      builtinName,
      line
    })
  };

  const exported = { NodeType, AST };
  LiliCode.AST = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
