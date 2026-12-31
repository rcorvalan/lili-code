/**
 * ============================================================================
 * LILI CODE — Empaquetador del Intérprete Web Distribuible (`lili.js`)
 * ============================================================================
 * Une en un único archivo autónomo (`lili.js`) el compilador de Lili Code,
 * las librerías estándar en español, LiliDB, el lienzo gráfico de Lili, el
 * ejecutor aislado en Web Worker y el cargador automático desde HTML.
 *
 * Uso en cualquier hosting / CDN:
 *   <script src="https://rcorvalan.github.io/lili-code/lili.js" data-src="programa.lili"></script>
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');
const PKG = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));

const FILES_TO_BUNDLE = [
  'src/version.js',
  'src/compiler/errors.js',
  'src/compiler/tokens.js',
  'src/compiler/builtins.js',
  'src/compiler/lexer.js',
  'src/compiler/ast.js',
  'src/compiler/parser.js',
  'src/compiler/emitter.js',
  'src/compiler/generators/js.js',
  'src/examples/libraries.js',
  'src/compiler/index.js',
  'src/runtime/lilidb.js',
  'src/runtime/turtle-canvas.js',
  'src/runtime/worker-runner.js',
  'src/runtime/version-control.js',
  'src/runtime/playground-share.js',
  'src/runtime/html-embed.js'
];

const banner = `/*!
 * Lili Code Runtime Web Embebible v${PKG.version} (build +${PKG.buildNumber || 1})
 * Autor: Rodrigo Corvalán <rcorvalan@adecua.cl> | Licencia MIT
 * Intérprete autónomo en JavaScript para ejecutar archivos y etiquetas .lili directo desde HTML.
 *
 * Ejemplo mínimo (3 líneas):
 *   <!DOCTYPE html>
 *   <meta charset="UTF-8">
 *   <script src="https://rcorvalan.github.io/lili-code/lili.js" data-src="programa.lili"></script>
 */
`;

const chunks = [banner];

for (const rel of FILES_TO_BUNDLE) {
  const fullPath = path.join(ROOT_DIR, rel);
  const content = fs.readFileSync(fullPath, 'utf8');
  chunks.push(`\n/* --- [${rel}] --- */\n` + content.trim() + '\n');
}

const outputCode = chunks.join('\n');
const outPath = path.join(ROOT_DIR, 'lili.js');

function normalizeLf(str) {
  return String(str || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

if (process.argv.includes('--check')) {
  if (!fs.existsSync(outPath)) {
    console.error('✖ No existe lili.js. Ejecuta "npm run build" para generarlo.');
    process.exit(1);
  }
  const currentDisk = fs.readFileSync(outPath, 'utf8');
  if (normalizeLf(currentDisk) !== normalizeLf(outputCode)) {
    console.error('✖ El paquete lili.js está desactualizado respecto a src/. Ejecuta "npm run build" antes de confirmar el commit.');
    process.exit(1);
  }
  console.log('✓ lili.js está sincronizado byte a byte con el código fuente en src/.');
  process.exit(0);
}

fs.writeFileSync(outPath, outputCode, 'utf8');

console.log(`✓ Intérprete web generado en: lili.js (${(Buffer.byteLength(outputCode, 'utf8') / 1024).toFixed(1)} KB)`);
