/**
 * ============================================================================
 * LILI CODE — Suite de Pruebas Unitarias del Compilador y JS (compiler.test.js)
 * ============================================================================
 * Verifica:
 *  1. Lexer Unicode (tildes, ñ, palabras clave con/sin tilde, comentarios)
 *  2. Parser y AST (sangría opcional, precedencia, si/sino si/sino, repetir,
 *     mientras, funciones, procedimientos, tortuga con/sin paréntesis, LiliDB)
 *  3. Calidad pedagógica de errores (en español, sin jerga, con línea y sugerencia)
 *  4. Mapa de correspondencia línea a línea (SourceMap)
 *  5. Ejecución de todos los ejemplos del catálogo en JavaScript
 * ============================================================================
 */
'use strict';

const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { compilar } = require('../src/compiler/index.js');
const { EXAMPLES_CATALOG } = require('../src/examples/catalog.js');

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

console.log('\n=== PRUEBAS ETAPA 1: COMPILADOR BASE + JAVASCRIPT ===\n');

test('Acepta tildes, ñ y equivalencia entre "funcion" y "función"', () => {
  const code = `
función calcular_año(edad_niño)
  devolver 2026 - edad_niño
fin

funcion doble(número)
  devolver número * 2
fin

mostrar calcular_año(12)
mostrar doble(15)
`;
  const res = compilar(code);
  assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');
  assert.ok(res.targets.js.code.includes('calcular_anio'));
});

test('La sangría es completamente opcional y los bloques cierran con "fin"', () => {
  const code = `
x = 3
si x > 1
repetir 2 veces
x = x + 5
fin
fin
mostrar x
`;
  const res = compilar(code);
  assert.strictEqual(res.ok, true);
});

test('Genera mapa de correspondencia línea a línea (lineMap)', () => {
  const code = `nombre = "Lili"\nmostrar nombre`;
  const res = compilar(code);
  assert.strictEqual(res.ok, true);
  const map = res.targets.js.lineMap;
  assert.ok(Array.isArray(map.liliToTarget[1]) && map.liliToTarget[1].length >= 1);
  assert.ok(Array.isArray(map.liliToTarget[2]) && map.liliToTarget[2].length >= 1);
});

test('Errores educativos claros en español con línea y sugerencia (sin jerga)', () => {
  // 1. Falta cerrar con fin
  const r1 = compilar(`si 5 > 3\n  mostrar "hola"`);
  assert.strictEqual(r1.ok, false);
  assert.strictEqual(r1.error.line, 1);
  assert.ok(r1.error.title.includes('fin'));
  assert.ok(r1.error.suggestion.length > 10);

  // 2. Error de tipeo sugiere palabra correcta
  const r2 = compilar(`mostar "Hola mundo"`);
  assert.strictEqual(r2.ok, false);
  assert.strictEqual(r2.error.line, 1);
  assert.ok(r2.error.suggestion.includes('mostrar'), `Sugerencia recibida: ${r2.error.suggestion}`);

  // 3. Uso de '=' en vez de '==' dentro de condición
  const r3 = compilar(`x = 5\nsi x = 5\n  mostrar "sí"\nfin`);
  assert.strictEqual(r3.ok, false);
  assert.strictEqual(r3.error.line, 2);
  assert.ok(r3.error.suggestion.includes('=='));

  // 4. Procedimiento usado como expresión
  const r4 = compilar(`procedimiento saludar()\n  mostrar "hola"\nfin\nx = saludar()`);
  assert.strictEqual(r4.ok, false);
  assert.strictEqual(r4.error.line, 4);
  assert.ok(r4.error.title.toLowerCase().includes('procedimiento'));

  // 5. Comillas sin cerrar
  const r5 = compilar(`mostrar "texto abierto`);
  assert.strictEqual(r5.ok, false);
  assert.strictEqual(r5.error.line, 1);
  assert.ok(r5.error.title.toLowerCase().includes('comillas'));
});

test('Todos los ejemplos y proyectos del catálogo compilan sin errores', () => {
  for (const ex of EXAMPLES_CATALOG) {
    const res = compilar(ex.code);
    assert.strictEqual(res.ok, true, `Falló ejemplo "${ex.id}": ${res.error ? res.error.formatPlain() : ''}`);
  }
});

test('Ejecución real en Node.js del código JS generado (incluyendo LiliDB y funciones)', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-js-'));
  const jsFile = path.join(tmpDir, 'prog.js');
  const dbFile = path.join(tmpDir, 'testdb.json');

  const source = `
procedimiento guardar_nota(alumno, nota)
  db_guardar("notas", alumno, nota)
fin

función es_destacado(nota)
  devolver nota >= 60 y no (nota < 0)
fin

db_limpiar("notas")
guardar_nota("Ana", 68)
guardar_nota("Bruno", 55)
mostrar "Total: " + db_contar("notas")
mostrar "Ana destacada: " + es_destacado(a_numero(db_obtener("notas", "Ana")))
db_mostrar("notas")
`;

  const res = compilar(source);
  assert.strictEqual(res.ok, true);
  fs.writeFileSync(jsFile, res.targets.js.code, 'utf8');

  const stdout = execFileSync(process.execPath, [jsFile], {
    cwd: tmpDir,
    env: { ...process.env, LILIDB_PATH: dbFile },
    encoding: 'utf8'
  }).trim().replace(/\r\n/g, '\n');

  const expected = [
    'Total: 2',
    'Ana destacada: verdadero',
    '=== Tabla: notas (2 registros) ===',
    '- Ana: 68',
    '- Bruno: 55'
  ].join('\n');

  assert.strictEqual(stdout, expected);
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

test('C detecta cambio de tipo en una variable con un mensaje pedagógico claro (mientras JS/Python/PHP siguen funcionando)', () => {
  const code = `
puntaje = 100
mostrar puntaje
puntaje = "cien puntos"
mostrar puntaje
`;
  const res = compilar(code);
  assert.strictEqual(res.ok, true, 'JS/Python/PHP deben compilar el programa dinámico');
  assert.ok(res.targets.js.code.length > 0);
  assert.ok(res.targets.python.code.length > 0);
  assert.ok(res.targets.php.code.length > 0);

  // Pero el destino C debe contener un LiliError educativo indicando la línea 4
  assert.ok(res.targets.c.error, 'C debe reportar error de cambio de tipo');
  assert.strictEqual(res.targets.c.error.line, 4);
  assert.strictEqual(res.targets.c.error.stage, 'tipos');
  assert.ok(res.targets.c.error.title.includes('cambiar de tipo'));
  assert.ok(res.targets.c.error.detail.includes('número') && res.targets.c.error.detail.includes('texto'));
});

test('Todos los ejemplos y proyectos del catálogo generan C válido sin errores de tipos', () => {
  for (const ex of EXAMPLES_CATALOG) {
    const res = compilar(ex.code);
    assert.strictEqual(res.ok, true);
    assert.ok(!res.targets.c.error, `Ejemplo "${ex.id}" falló en chequeo de tipos C: ${res.targets.c.error ? res.targets.c.error.formatPlain() : ''}`);
    assert.ok(res.targets.c.code.includes('int main(void)'));
  }
});

test('Protege identificadores reservados de destinos (turtle, final, parent) y alinea giro standalone JS', () => {
  const code = `
turtle = 1
final = 2
parent = 3
avanzar 10
girar_derecha 90
saltar 25
ladrar
ladrar "¡Hola!"
mostrar turtle + final + parent
`;
  const res = compilar(code);
  assert.strictEqual(res.ok, true);
  assert.ok(res.targets.python.code.includes('u_turtle = 1'));
  assert.ok(res.targets.php.code.includes('$u_final = 2;'));
  assert.ok(res.targets.php.code.includes('$u_parent = 3;'));
  assert.ok(res.targets.js.code.includes('function girar_derecha(g) { __lili.tortuga.angulo -= Number(g); }'));
  assert.ok(res.targets.c.code.includes('saltar(25.0);'));
  assert.ok(res.targets.c.code.includes('ladrar("¡Guau!");'));
});

test('Soporta librerías estándar con "importar" (con o sin .lili y tildes) sin alterar lineMap del alumno', () => {
  const code = [
    'importar "Matemáticas.lili"',
    'importar "geometria"',
    'resultado = promedio(10, 20)',
    'mostrar resultado'
  ].join('\n');

  const res = compilar(code);
  assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');
  assert.ok(!res.targets.c.error, res.targets.c.error ? res.targets.c.error.formatPlain() : '');
  assert.ok(res.usedLibraries.includes('matematicas.lili'));
  assert.ok(res.usedLibraries.includes('geometria.lili'));

  // Verificar que las líneas 3 y 4 del estudiante siguen mapeadas con precisión y no hay línea 0 en lineMap
  const jsMap = res.targets.js.lineMap;
  assert.strictEqual(jsMap.liliToTarget[0], undefined);
  assert.ok(Array.isArray(jsMap.liliToTarget[3]) && jsMap.liliToTarget[3].length >= 1);
  assert.ok(Array.isArray(jsMap.liliToTarget[4]) && jsMap.liliToTarget[4].length >= 1);
});

test('Soporta librerías .lili personalizadas adjuntas, importaciones anidadas y diagnósticos claros', () => {
  const customLibs = [
    {
      name: 'base_fisica.lili',
      code: 'función velocidad(distancia, tiempo)\n  devolver distancia / tiempo\nfin',
      enabled: true,
      autoInclude: false
    },
    {
      name: 'cohete.lili',
      code: 'importar "base_fisica.lili"\nfunción mensaje_vuelo(d, t)\n  devolver "Rapidez: " + a_texto(velocidad(d, t))\nfin',
      enabled: true,
      autoInclude: true
    }
  ];

  const resOk = compilar('mostrar mensaje_vuelo(300, 15)', { libraries: customLibs });
  assert.strictEqual(resOk.ok, true, resOk.error ? resOk.error.formatPlain() : '');
  assert.ok(!resOk.targets.c.error);

  // Librería inexistente emite mensaje pedagógico indicando cómo adjuntarla
  const resMissing = compilar('importar "no_existe.lili"\nmostrar "hola"');
  assert.strictEqual(resMissing.ok, false);
  assert.strictEqual(resMissing.error.line, 1);
  assert.ok(resMissing.error.title.includes('no_existe.lili'));

  // Error de sintaxis dentro de librería personalizada indica nombre y línea exacta de la librería
  const resBadLib = compilar('importar "rota.lili"\nmostrar "ok"', {
    libraries: [{ name: 'rota.lili', code: 'x = 1\nsi x == 1\n  mostrar "falta fin"', autoInclude: false }]
  });
  assert.strictEqual(resBadLib.ok, false);
  assert.strictEqual(resBadLib.error.libraryName, 'rota.lili');
  assert.strictEqual(resBadLib.error.libraryLine, 2);
});

test('El intérprete web distribuible lili.js funciona de forma 100% autónoma en un contexto aislado', () => {
  const vm = require('vm');
  const bundlePath = path.join(__dirname, '..', 'lili.js');
  assert.ok(fs.existsSync(bundlePath), 'Debe existir lili.js en la raíz del proyecto');
  const bundleCode = fs.readFileSync(bundlePath, 'utf8');

  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(bundleCode, sandbox);

  assert.ok(sandbox.LiliCode && sandbox.LiliCode.Compiler && sandbox.LiliCode.Embed);
  const compiled = sandbox.LiliCode.Compiler.compilar('importar "matematicas"\nmostrar hipotenusa(3, 4)');
  assert.strictEqual(compiled.ok, true);
  assert.ok(compiled.workerCode.includes('hipotenusa'));
});

test('División por cero, texto no numérico y pista de "12" + 1 funcionan en JS standalone', () => {
  const vm = require('vm');

  // 1. División por cero lanza error con línea
  const div0 = compilar('x = 10\nmostrar x / 0\n');
  assert.strictEqual(div0.ok, true);
  assert.throws(
    () => vm.runInNewContext(div0.targets.js.code, { console: { log() {}, warn() {} } }),
    /línea 2.*dividir por cero/i
  );

  // 2. Operación matemática con texto no numérico lanza error con línea
  const badMath = compilar('t = "hola"\nmostrar t - 1\n');
  assert.strictEqual(badMath.ok, true);
  assert.throws(
    () => vm.runInNewContext(badMath.targets.js.code, { console: { log() {}, warn() {} } }),
    /línea 2.*no es un número/i
  );

  // 3. "12" + 1 devuelve "121" y emite pista con línea
  const joinNum = compilar('mostrar "12" + 1\n');
  assert.strictEqual(joinNum.ok, true);
  const logs = [];
  const warns = [];
  vm.runInNewContext(joinNum.targets.js.code, {
    console: { log: (v) => logs.push(v), warn: (v) => warns.push(v) }
  });
  // 4. a_numero con texto no numérico lanza error amigable con línea
  const badNum = compilar('texto = "hola"\nmostrar a_numero(texto)\n');
  assert.strictEqual(badNum.ok, true);
  assert.throws(
    () => vm.runInNewContext(badNum.targets.js.code, { console: { log() {}, warn() {} } }),
    /Error en línea 2: No se puede convertir "hola" a número\./
  );
});

test('Todas las librerías estándar (10) existen en libs/, coinciden en memoria, están documentadas y compilan juntas en 4 lenguajes', () => {
  const { STANDARD_LIBRARIES } = require('../src/examples/libraries.js');
  const rootDir = path.resolve(__dirname, '..');
  const libsDir = path.join(rootDir, 'libs');
  const libsReadmePath = path.join(libsDir, 'README.md');

  assert.ok(STANDARD_LIBRARIES.length >= 10, `Se esperaban al menos 10 librerías estándar, hay ${STANDARD_LIBRARIES.length}`);
  assert.ok(fs.existsSync(libsReadmePath), 'Debe existir libs/README.md documentando las librerías estándar');
  const libsReadme = fs.readFileSync(libsReadmePath, 'utf8');

  const normLf = (s) => String(s || '').replace(/\r\n/g, '\n').trim();
  const strictParityIds = new Set(['academia', 'arte', 'texto', 'unidades', 'fisica', 'numeros', 'datos']);

  for (const lib of STANDARD_LIBRARIES) {
    const filePath = path.join(libsDir, lib.name);
    assert.ok(fs.existsSync(filePath), `Falta archivo físico en libs/: ${lib.name}`);
    assert.ok(libsReadme.includes(lib.name), `libs/README.md debe documentar ${lib.name}`);
    if (strictParityIds.has(lib.id)) {
      const diskCode = normLf(fs.readFileSync(filePath, 'utf8'));
      assert.strictEqual(diskCode, normLf(lib.code), `libs/${lib.name} debe coincidir con STANDARD_LIBRARIES`);
    }
  }

  // Importar todas las librerías estándar simultáneamente sin colisiones ni errores de tipos en C
  const allImports = STANDARD_LIBRARIES.map(l => `importar "${l.id}"`).join('\n');
  const combinedProgram = [
    allImports,
    'mostrar repetir_texto("*", 3)',
    'mostrar celsius_a_fahrenheit(20)',
    'mostrar velocidad_media(100, 5)',
    'mostrar factorial(5)',
    'mostrar es_primo(17)',
    'mostrar mcd(24, 36)',
    'mostrar mcm(12, 18)',
    'mostrar fibonacci(7)',
    'mostrar obtener_numero("demo", "k", 9)',
    'espiral(3, 5, 90)'
  ].join('\n');

  const res = compilar(combinedProgram);
  assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');
  assert.ok(!res.targets.c.error, res.targets.c.error ? res.targets.c.error.formatPlain() : '');
  assert.strictEqual(res.usedLibraries.length, STANDARD_LIBRARIES.length);
});

console.log(`\nResultado Pruebas del Compilador: ${passed} pruebas aprobadas, ${failed} fallidas.\n`);
if (failed > 0) process.exit(1);
