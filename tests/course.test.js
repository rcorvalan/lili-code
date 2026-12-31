/**
 * ============================================================================
 * LILI CODE — Suite de Pruebas del Curso Completo en Lenguaje Lili
 * ============================================================================
 * Valida:
 *  1. Paridad exacta entre `libs/academia.lili` y `STANDARD_LIBRARIES`.
 *  2. Paridad exacta entre los 12 archivos de `curso/*.lili` y `EXAMPLES_CATALOG`.
 *  3. Compilación limpia en los 4 lenguajes (JS, Python, PHP y C estricto) de
 *     la librería `academia.lili` y de todas las unidades del curso.
 *  4. Ejecución interactiva de punta a punta de `curso/academia_lili.lili`
 *     (registro, módulos con primer/segundo intento + pista, Sala de Trofeos,
 *     Examen Final con graduación y persistencia en LiliDB).
 *  5. Ejecución real del Proyecto Final (`curso/proyecto_final_graduacion.lili`).
 * ============================================================================
 */
'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { compilar } = require('../src/compiler/index.js');
const { STANDARD_LIBRARIES } = require('../src/examples/libraries.js');
const { EXAMPLES_CATALOG } = require('../src/examples/catalog.js');

const ROOT_DIR = path.resolve(__dirname, '..');
const CURSO_DIR = path.join(ROOT_DIR, 'curso');

function normLf(s) {
  return String(s || '').replace(/\r\n/g, '\n').trimEnd();
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed++;
    console.error(`  ✖ ${name}`);
    console.error(`    ${err.message}`);
  }
}

console.log('\n=== PRUEBAS DEL CURSO COMPLETO EN LENGUAJE LILI ===\n');

test('libs/academia.lili existe, coincide con STANDARD_LIBRARIES y compila en 4 lenguajes (incluido C)', () => {
  const diskPath = path.join(ROOT_DIR, 'libs', 'academia.lili');
  assert.ok(fs.existsSync(diskPath), 'Debe existir libs/academia.lili');

  const std = STANDARD_LIBRARIES.find(l => l.id === 'academia');
  assert.ok(std, 'Debe estar registrada la librería estándar "academia"');

  const diskCode = normLf(fs.readFileSync(diskPath, 'utf8'));
  assert.strictEqual(diskCode, normLf(std.code), 'libs/academia.lili debe coincidir exactamente con src/examples/libraries.js');

  const res = compilar(diskCode);
  assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');
  assert.ok(!res.targets.c.error, res.targets.c.error ? res.targets.c.error.formatPlain() : '');
  assert.ok(res.targets.python.code.includes('def registrar_logro_modulo'));
  assert.ok(res.targets.php.code.includes('function registrar_logro_modulo'));
  assert.ok(res.targets.c.code.includes('void registrar_logro_modulo'));
});

test('Todos los archivos curso/*.lili coinciden con el catálogo y compilan en JS, Python, PHP y C estricto', () => {
  const courseItems = EXAMPLES_CATALOG.filter(e => e.id && e.id.startsWith('curso-'));
  assert.strictEqual(courseItems.length, 12, 'El catálogo debe contener 12 unidades del curso (Academia + 10 módulos + Proyecto Final)');

  for (const item of courseItems) {
    assert.ok(item.fileName, `La entrada ${item.id} debe indicar fileName`);
    const diskPath = path.join(CURSO_DIR, item.fileName);
    assert.ok(fs.existsSync(diskPath), `Debe existir en disco: curso/${item.fileName}`);

    const diskCode = normLf(fs.readFileSync(diskPath, 'utf8'));
    assert.strictEqual(diskCode, normLf(item.code), `Desfase entre curso/${item.fileName} y catalog.js`);

    const res = compilar(diskCode);
    assert.strictEqual(res.ok, true, `Error al compilar ${item.fileName}: ${res.error ? res.error.formatPlain() : ''}`);
    assert.ok(res.targets.js.code.length > 0);
    assert.ok(res.targets.python.code.length > 0);
    assert.ok(res.targets.php.code.length > 0);
    assert.ok(!res.targets.c.error, `Error de tipos en C para ${item.fileName}: ${res.targets.c.error ? res.targets.c.error.formatPlain() : ''}`);

    // Módulos 1 a 4 deben mantenerse simples: sin importar academia, sin puntajes ni menciones a C
    if (/^modulo_0[1-4]_/.test(item.fileName)) {
      assert.ok(!/importar\s+"academia"/i.test(diskCode), `${item.fileName} no debe importar academia`);
      assert.ok(!/puntaje|registrar_logro_modulo|evaluar_reto_/i.test(diskCode), `${item.fileName} no debe incluir puntajes`);
      assert.ok(!/\ben C\b|\bpestaña C\b|printf|<math\.h>/i.test(diskCode), `${item.fileName} no debe mencionar C`);
    }
  }
});

test('curso/index.html y curso/README.md existen y referencian lili.js y academia_lili.lili', () => {
  const launcher = fs.readFileSync(path.join(CURSO_DIR, 'index.html'), 'utf8');
  assert.ok(launcher.includes('../lili.js'));
  assert.ok(launcher.includes('academia_lili.lili'));
  assert.ok(fs.existsSync(path.join(CURSO_DIR, 'README.md')));
});

test('Ejecución interactiva completa de curso/academia_lili.lili con pistas, Examen Final y LiliDB', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-curso-acad-'));
  const jsFile = path.join(tmpDir, 'academia.js');
  const dbFile = path.join(tmpDir, 'academia_db.json');

  const source = fs.readFileSync(path.join(CURSO_DIR, 'academia_lili.lili'), 'utf8');
  const compiled = compilar(source);
  assert.strictEqual(compiled.ok, true);
  fs.writeFileSync(jsFile, compiled.targets.js.code, 'utf8');

  // Sesión simulada:
  // - Nombre: Sofía
  // - Opción 1 (Módulo 1): responde "mostrar" -> +10 pts
  // - Opción 3 (Módulo 3): responde mal "2" -> recibe pista -> responde "3" -> +5 pts
  // - Opción 12 (Sala de Trofeos)
  // - Opción 11 (Examen Final): a_numero, 30, fin, funcion, importar -> 50/50 -> Graduación
  // - Opción 0 (Salir)
  const stdinInputs = [
    'Sofía',
    '1',
    'mostrar',
    '3',
    '2',
    '3',
    '12',
    '11',
    'a_numero',
    '30',
    'fin',
    'funcion',
    'importar',
    '0'
  ].join('\n') + '\n';

  const stdout = execFileSync(process.execPath, [jsFile], {
    cwd: tmpDir,
    input: stdinInputs,
    env: { ...process.env, LILIDB_PATH: dbFile },
    encoding: 'utf8'
  });

  assert.ok(stdout.includes('¡Excelente! Respuesta correcta.'), 'Debe felicitar en primer intento sin puntaje visible en módulo 1');
  assert.ok(stdout.includes('Pista de Lili:'), 'Debe mostrar pista tras primer intento fallido');
  assert.ok(stdout.includes('¡Logrado en el segundo intento!'), 'Debe felicitar en segundo intento sin puntaje visible en módulo 3');
  assert.ok(stdout.includes('[✓ listo]'), 'Los módulos 1 a 4 deben marcarse listos sin mostrar puntajes');
  assert.ok(stdout.includes('Resultado del Examen Final: 50 / 50 puntos.'), 'Debe calificar el examen final 50/50');
  assert.ok(stdout.includes('¡HAS APROBADO LA ACADEMIA LILI CODE!'), 'Debe emitir mensaje de graduación');
  assert.ok(stdout.includes('Módulos aprobados: 2 / 10 | Puntos: 15'), 'Debe resumir avance real al salir');

  const persisted = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  assert.strictEqual(persisted.curso_lili_perfil.estudiante, 'Sofía');
  assert.strictEqual(persisted.curso_lili_perfil.examen_final, '50');
  assert.strictEqual(persisted.curso_lili_perfil.estado_graduacion, 'Graduado/a con honores');
  assert.strictEqual(persisted.curso_lili_progreso.modulo_1, '10');
  assert.strictEqual(persisted.curso_lili_progreso.modulo_3, '5');

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('Ejecución real de curso/proyecto_final_graduacion.lili (aterrizaje controlado + récord LiliDB)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-curso-final-'));
  const jsFile = path.join(tmpDir, 'proyecto_final.js');
  const dbFile = path.join(tmpDir, 'final_db.json');

  const source = fs.readFileSync(path.join(CURSO_DIR, 'proyecto_final_graduacion.lili'), 'utf8');
  const compiled = compilar(source);
  assert.strictEqual(compiled.ok, true);
  fs.writeFileSync(jsFile, compiled.targets.js.code, 'utf8');

  // Entradas: nombre piloto + secuencia realista de descenso y frenado final
  const stdinInputs = ['Valentina', '5', '5', '10', '10', '12', '12', '10', '5', '5', '5'].join('\n') + '\n';

  const stdout = execFileSync(process.execPath, [jsFile], {
    cwd: tmpDir,
    input: stdinInputs,
    env: { ...process.env, LILIDB_PATH: dbFile },
    encoding: 'utf8'
  });

  assert.ok(stdout.includes('¡ATERRIZAJE PERFECTO, VALENTINA!'), 'Debe lograr aterrizaje controlado');
  assert.ok(stdout.includes('¡Felicidades por completar el Proyecto Final del Curso de Programación en Lili!'));

  const persisted = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  assert.ok(persisted.mision_graduacion_lili && persisted.mision_graduacion_lili.Valentina, 'Debe guardar récord en LiliDB');
  assert.ok(persisted.curso_lili_perfil && persisted.curso_lili_perfil.proyecto_final, 'Debe registrar proyecto_final en perfil');

  fs.rmSync(tmpDir, { recursive: true, force: true });
});

console.log(`\nResultado Pruebas del Curso en Lili: ${passed} pruebas aprobadas, ${failed} fallidas.\n`);
if (failed > 0) process.exit(1);
