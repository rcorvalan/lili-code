/**
 * ============================================================================
 * LILI CODE — Pruebas Automáticas Cruzadas Multi-Lenguaje (cross-lang.test.js)
 * ============================================================================
 * Ejecuta exactamente LOS MISMOS programas de Lili Code en cada lenguaje
 * destino habilitado (JavaScript, Python, PHP y C) pasando las mismas entradas
 * por stdin y verificando que la salida estándar (stdout) coincida al 100%.
 * ============================================================================
 */
'use strict';

const assert = require('assert');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { compilar } = require('../src/compiler/index.js');

/**
 * Batería de programas representativos que cubren todas las características:
 *  - Variables con tildes y ñ, operaciones aritméticas y precedencia
 *  - Condicionales (si / sino si / sino), operadores y / o / no, verdadero / falso
 *  - Bucles (repetir N veces y mientras)
 *  - Funciones y procedimientos propios + biblioteca estándar (texto y matemática)
 *  - Entrada interactiva con preguntar + conversión a_numero / a_texto
 *  - Motor de Base de Datos LiliDB (guardar, obtener, existe, contar, borrar, mostrar)
 *  - Dibujo tipo tortuga combinado con lógica y salida en consola
 */
const CASOS_CRUZADOS = [
  {
    nombre: '1. Variables con ñ/tildes, aritmética y concatenación',
    stdin: '',
    codigo: `
nombre = "Lucía"
año = 2026
edad_niña = 12
doble = (edad_niña + 3) * 2
division = 15 / 2
activo = verdadero

mostrar "Hola " + nombre
mostrar "Año: " + año + ", Doble: " + doble
mostrar "División exacta: " + division
mostrar "Activo: " + activo + ", Negado: " + (no activo)
`
  },
  {
    nombre: '2. Condicionales (si / sino si / sino) y lógica booleana (y, o, no)',
    stdin: '',
    codigo: `
función clasificar_puntaje(puntos, bono)
  si puntos >= 90 y bono
    devolver "Oro Especial"
  sino si puntos >= 75 o bono
    devolver "Plata"
  sino
    devolver "Bronce"
  fin
fin

mostrar clasificar_puntaje(95, verdadero)
mostrar clasificar_puntaje(60, verdadero)
mostrar clasificar_puntaje(80, falso)
mostrar clasificar_puntaje(40, falso)
`
  },
  {
    nombre: '3. Bucles (repetir N veces y mientras) + matemáticas preestablecidas',
    stdin: '',
    codigo: `
suma = 0
n = 1
repetir 5 veces
  suma = suma + potencia(n, 2)
  n = n + 1
fin
mostrar "Suma cuadrados: " + suma
mostrar "Raíz de 81: " + raiz(81)
mostrar "Redondear 6.7: " + redondear(6.7)
mostrar "Absoluto -42: " + absoluto(-42)
mostrar "Min y Max: " + minimo(18, 9) + " / " + maximo(18, 9)

contador = 4
texto_serie = ""
mientras contador > 0
  texto_serie = unir(texto_serie, a_texto(contador) + "-")
  contador = contador - 1
fin
mostrar "Serie: " + texto_serie
`
  },
  {
    nombre: '4. Preguntar (stdin), funciones de texto y procedimientos propios',
    stdin: 'Martín\n13\nMARTE\n',
    codigo: `
procedimiento encabezado(texto)
  mostrar "[" + mayusculas(texto) + "]"
fin

encabezado("ficha escolar")
alumno = preguntar "Nombre:"
edad = a_numero(preguntar "Edad:")
planeta = minusculas(preguntar "Planeta:")

mostrar "Alumno: " + alumno + " (largo " + longitud(alumno) + ")"
mostrar "Edad el próximo año: " + (edad + 1)
mostrar "Acertó planeta: " + (planeta == "marte")
mostrar "Contiene mar: " + contiene(planeta, "mar")
`
  },
  {
    nombre: '5. Motor de Base de Datos LiliDB completo (CRUD + db_mostrar)',
    stdin: '',
    codigo: `
procedimiento registrar(clave, puntos)
  db_guardar("ranking", clave, puntos)
fin

db_limpiar("ranking")
registrar("Sofi", 120)
registrar("Diego", 95)
registrar("Camila", 150)

mostrar "Conteo inicial: " + db_contar("ranking")
mostrar "Existe Diego: " + db_existe("ranking", "Diego")
mostrar "Puntos Camila: " + db_obtener("ranking", "Camila")

db_borrar("ranking", "Diego")
db_guardar("ranking", "Sofi", 135)

mostrar "Existe Diego tras borrar: " + db_existe("ranking", "Diego")
mostrar "Conteo final: " + db_contar("ranking")
db_mostrar("ranking")
`
  },
  {
    nombre: '6. Proyecto Tortuga + Procedimientos parametrizados',
    stdin: '',
    codigo: `
procedimiento figura(lados, largo, tono)
  color tono
  angulo = 360 / lados
  repetir lados veces
    avanzar largo
    girar_derecha angulo
  fin
fin

limpiar_lienzo
grosor_lapiz 2
levantar_lapiz
ir_a(-50, 20)
bajar_lapiz
figura(4, 60, "rojo")
saltar 40
ladrar
figura(3, 50, "azul")
ladrar "¡Guau desde Lili!"
mostrar "Dibujo completado sin errores"
`
  },
  {
    nombre: '7. Alcance de variables en bloques si/bucles, globales en procedimientos y nombres reservados',
    stdin: '',
    codigo: `
puntos = 10
turtle = 5
final = 3

procedimiento aplicar_bono(extra)
  puntos = puntos + extra + turtle
fin

función duplicar_local(puntos)
  si puntos > 0
    parcial = puntos * 2
  sino
    parcial = 0
  fin
  devolver parcial
fin

si puntos >= 10
  estado = "Clasificado"
sino
  estado = "Pendiente"
fin

aplicar_bono(final)
mostrar "Estado: " + estado
mostrar "Puntos globales: " + puntos
mostrar "Local sin pisar global: " + duplicar_local(4) + " / " + puntos
`
  },
  {
    nombre: '8. Sistema de Librerías .lili (estándar + librería personalizada adjunta)',
    stdin: '',
    libraries: [
      {
        name: 'conversiones.lili',
        code: `
función celsius_a_fahrenheit(c)
  devolver (c * 9 / 5) + 32
fin
`,
        enabled: true,
        autoInclude: true
      }
    ],
    codigo: `
importar "matematicas"

mostrar "Hipotenusa 3-4: " + hipotenusa(3, 4)
mostrar "Promedio 50-70: " + promedio(50, 70)
mostrar "Es par 14: " + es_par(14)
mostrar "25 C en F: " + celsius_a_fahrenheit(25)
`
  },
  {
    nombre: '9. Código Histórico Real: NASA Mercury (1962) — Integración Orbital de Euler',
    stdin: '',
    codigo: fs.readFileSync(path.join(__dirname, '..', 'ejemplos-historicos', 'nasa_orbita_mercury_1962.lili'), 'utf8')
  },
  {
    nombre: '10. Código Histórico Real: NASA Apolo 11 AGC (1969) — Descenso P64 y Alarma 1202',
    stdin: 'Valentina\n0\n0\n4\n5\n5\n5\n3\n2\n2\n2\n2\n',
    codigo: fs.readFileSync(path.join(__dirname, '..', 'ejemplos-historicos', 'nasa_apolo11_agc_1969.lili'), 'utf8')
  },
  {
    nombre: '11. Juego Clásico Real: Nimatron (1940) — 21 Cerillos con IA Módulo 4',
    stdin: '2\n2\n2\n2\n2\n2\n',
    codigo: fs.readFileSync(path.join(__dirname, '..', 'ejemplos-historicos', 'juego_nim_nimatron_1940.lili'), 'utf8')
  },
  {
    nombre: '12. Juego Clásico Real: OXO / EDSAC (1952) — Primer Videojuego Gráfico',
    stdin: '5\n2\n4\n7\n9\n',
    codigo: fs.readFileSync(path.join(__dirname, '..', 'ejemplos-historicos', 'juego_oxo_edsac_1952.lili'), 'utf8')
  },
  {
    nombre: '13. Nuevas Librerías Estándar (texto, unidades, fisica, numeros, datos, arte)',
    stdin: '',
    verificarSvg: true,
    codigo: `
importar "texto"
importar "unidades"
importar "fisica"
importar "numeros"
importar "datos"
importar "arte"

titulo_caja("Prueba Librerias")
mostrar etiqueta_valor("Rep", repetir_texto("Ab", 3))
mostrar "Correo: " + es_correo_simple("lili@escuela.cl")
mostrar "25C->F: " + celsius_a_fahrenheit(25)
mostrar "2h->s: " + horas_a_segundos(2)
mostrar "Vel: " + velocidad_media(150, 10)
mostrar "Ec: " + energia_cinetica(2, 10)
mostrar "5!: " + factorial(5)
mostrar "Primo 17: " + es_primo(17)
mostrar "MCD: " + mcd(24, 36)
mostrar "MCM: " + mcm(12, 18)
mostrar "Fib(7): " + fibonacci(7)
mostrar "Gauss(10): " + suma_hasta(10)
db_limpiar("lib_test")
c1 = incrementar_contador("lib_test", "visitas", 3)
c2 = incrementar_contador("lib_test", "visitas", 2)
mostrar "Contador: " + c1 + " -> " + c2
dibujar_barra_dato(-20, -40, c2, 10, "azul")
flor(6, 20)
`
  }
];

/**
 * Localiza el compilador MSVC `cl.exe` y el script `VsDevCmd.bat`/`vcvars64.bat` si existen en Windows,
 * o `gcc`/`clang` si están en PATH.
 */
function detectarCompiladorC() {
  for (const bin of ['gcc', 'clang']) {
    const res = spawnSync(process.platform === 'win32' ? 'where.exe' : 'which', [bin], { encoding: 'utf8' });
    if (res.status === 0 && res.stdout.trim()) {
      return { kind: bin, path: res.stdout.trim().split(/\r?\n/)[0] };
    }
  }

  if (process.platform === 'win32') {
    const vswhere = path.join(
      process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
      'Microsoft Visual Studio',
      'Installer',
      'vswhere.exe'
    );
    if (fs.existsSync(vswhere)) {
      const res = spawnSync(vswhere, [
        '-latest', '-products', '*',
        '-requires', 'Microsoft.VisualStudio.Component.VC.Tools.x86.x64',
        '-property', 'installationPath'
      ], { encoding: 'utf8' });
      if (res.status === 0 && res.stdout.trim()) {
        const installDir = res.stdout.trim().split(/\r?\n/)[0];
        const vcvars = path.join(installDir, 'VC', 'Auxiliary', 'Build', 'vcvars64.bat');
        if (fs.existsSync(vcvars)) {
          return { kind: 'msvc', vcvars };
        }
      }
    }
  }
  return null;
}

function ejecutarTarget(lang, code, stdinText, workDir, cCompiler) {
  const baseEnv = {
    ...process.env,
    LILI_HEADLESS: '1',
    LILIDB_PATH: path.join(workDir, 'db_js.json'),
    LILIDB_PYTHON_PATH: path.join(workDir, 'db_py.sqlite'),
    LILIDB_PHP_PATH: path.join(workDir, 'db_php.sqlite'),
    LILIDB_C_PATH: path.join(workDir, 'db_c.tsv'),
    PYTHONIOENCODING: 'utf-8'
  };

  if (lang === 'js') {
    const file = path.join(workDir, 'prog.js');
    fs.writeFileSync(file, code, 'utf8');
    const r = spawnSync(process.execPath, [file], {
      cwd: workDir,
      input: stdinText,
      env: baseEnv,
      encoding: 'utf8'
    });
    if (r.status !== 0) throw new Error(`JS falló:\n${r.stderr}`);
    return r.stdout.replace(/\r\n/g, '\n').trim();
  }

  if (lang === 'python') {
    const file = path.join(workDir, 'prog.py');
    fs.writeFileSync(file, code, 'utf8');
    const r = spawnSync('python', [file], {
      cwd: workDir,
      input: stdinText,
      env: baseEnv,
      encoding: 'utf8'
    });
    if (r.status !== 0) throw new Error(`Python falló:\n${r.stderr}`);
    return r.stdout.replace(/\r\n/g, '\n').trim();
  }

  if (lang === 'php') {
    const file = path.join(workDir, 'prog.php');
    fs.writeFileSync(file, code, 'utf8');
    const r = spawnSync('php', [file], {
      cwd: workDir,
      input: stdinText,
      env: baseEnv,
      encoding: 'utf8'
    });
    if (r.status !== 0) throw new Error(`PHP falló:\n${r.stderr}\n${r.stdout}`);
    return r.stdout.replace(/\r\n/g, '\n').trim();
  }

  if (lang === 'c') {
    const cFile = path.join(workDir, 'prog.c');
    const exeFile = path.join(workDir, process.platform === 'win32' ? 'prog.exe' : 'prog_c');
    fs.writeFileSync(cFile, code, 'utf8');

    if (!cCompiler) {
      throw new Error('No se encontró compilador C en el sistema para ejecutar binario C.');
    }

    if (cCompiler.kind === 'msvc') {
      const batFile = path.join(workDir, 'build_c.bat');
      fs.writeFileSync(
        batFile,
        `@echo off\r\ncall "${cCompiler.vcvars}" >nul\r\ncl.exe /nologo /utf-8 /W3 "${cFile}" /Fe:"${exeFile}"\r\n`,
        'utf8'
      );
      const build = spawnSync('cmd.exe', ['/c', batFile], { cwd: workDir, encoding: 'utf8' });
      if (build.status !== 0 || !fs.existsSync(exeFile)) {
        throw new Error(`Compilación C (MSVC) falló:\n${build.stdout}\n${build.stderr}`);
      }
    } else {
      const args = [cFile, '-o', exeFile, '-lm'];
      const build = spawnSync(cCompiler.path, args, { cwd: workDir, encoding: 'utf8' });
      if (build.status !== 0) {
        throw new Error(`Compilación C (${cCompiler.kind}) falló:\n${build.stderr}`);
      }
    }

    const run = spawnSync(exeFile, [], {
      cwd: workDir,
      input: stdinText,
      env: baseEnv,
      encoding: 'utf8'
    });
    if (run.status !== 0) {
      throw new Error(`Ejecución de binario C falló (código ${run.status}):\n${run.stderr}`);
    }
    return run.stdout.replace(/\r\n/g, '\n').trim();
  }

  throw new Error(`Lenguaje no soportado en test runner: ${lang}`);
}

function detectarPhp() {
  try {
    const r = spawnSync('php', ['-v'], { encoding: 'utf8' });
    return !r.error && r.status === 0;
  } catch (_) {
    return false;
  }
}

// Determinar qué generadores están actualmente activos en el compilador
const muestra = compilar('mostrar "ok"');
assert.strictEqual(muestra.ok, true);
const lenguajesCompilados = Object.keys(muestra.targets);
const phpDisponible = lenguajesCompilados.includes('php') ? detectarPhp() : false;
const lenguajesActivos = lenguajesCompilados.filter(l => l !== 'php' || phpDisponible);
const cCompiler = lenguajesActivos.includes('c') ? detectarCompiladorC() : null;

console.log(`\n=== PRUEBAS CRUZADAS MULTI-LENGUAJE (${lenguajesCompilados.map(l => l.toUpperCase()).join(' vs ')}) ===`);
if (lenguajesCompilados.includes('php') && !phpDisponible) {
  console.log('⚠ PHP: omitida (no se encontró el binario "php" en PATH).');
}
if (lenguajesActivos.includes('c')) {
  console.log(`Compilador C detectado: ${cCompiler ? cCompiler.kind.toUpperCase() : 'NINGUNO'}\n`);
} else {
  console.log('');
}

let passed = 0;
let failed = 0;

for (const caso of CASOS_CRUZADOS) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-cross-'));
  try {
    const res = compilar(caso.codigo, { libraries: caso.libraries || [] });
    assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');

    const salidas = {};
    for (const lang of lenguajesActivos) {
      const target = res.targets[lang];
      if (target.error) {
        throw new Error(`Generador ${lang} reportó error: ${target.error.formatPlain()}`);
      }
      salidas[lang] = ejecutarTarget(lang, target.code, caso.stdin, tmpDir, cCompiler);
    }

    const baseOut = salidas.js;
    for (const lang of lenguajesActivos) {
      if (lang === 'js') continue;
      assert.strictEqual(
        salidas[lang],
        baseOut,
        `Diferencia entre JS y ${lang.toUpperCase()} en "${caso.nombre}":\n--- JS ---\n${baseOut}\n--- ${lang.toUpperCase()} ---\n${salidas[lang]}`
      );
    }

    // Si PHP o C corrieron el caso de Tortuga, verificar que hayan generado un archivo dibujo.svg válido
    if (caso.nombre.includes('Tortuga')) {
      if (lenguajesActivos.includes('php')) {
        const svgPhp = path.join(tmpDir, 'dibujo_php.svg');
        const svgDefault = path.join(tmpDir, 'dibujo.svg');
        assert.ok(fs.existsSync(svgPhp) || fs.existsSync(svgDefault), 'PHP debe generar archivo SVG de tortuga');
      }
      if (lenguajesActivos.includes('c')) {
        const svgDefault = path.join(tmpDir, 'dibujo.svg');
        assert.ok(fs.existsSync(svgDefault), 'C debe generar archivo dibujo.svg de tortuga');
      }
    }

    passed++;
    console.log(`  ✓ ${caso.nombre} -> Salida idéntica en [${lenguajesActivos.join(', ')}]`);
  } catch (err) {
    failed++;
    console.error(`  ✖ ${caso.nombre}`);
    console.error(`    ${err.message}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function ejecutarTargetConResultado(lang, code, stdinText, workDir, cCompiler) {
  const baseEnv = {
    ...process.env,
    PYTHONIOENCODING: 'utf-8',
    LILIDB_PATH: path.join(workDir, 'lilidb_js.json'),
    LILIDB_PYTHON_PATH: path.join(workDir, 'lilidb_py.sqlite'),
    LILIDB_PHP_PATH: path.join(workDir, 'lilidb_php.sqlite'),
    LILIDB_C_PATH: path.join(workDir, 'lilidb_c.txt'),
    LILI_SVG_PATH: path.join(workDir, `dibujo_${lang}.svg`)
  };

  if (lang === 'js') {
    const file = path.join(workDir, 'prog.js');
    fs.writeFileSync(file, code, 'utf8');
    const r = spawnSync('node', [file], { cwd: workDir, input: stdinText, env: baseEnv, encoding: 'utf8' });
    return { status: r.status, stdout: (r.stdout || '').replace(/\r\n/g, '\n').trim(), stderr: (r.stderr || '').replace(/\r\n/g, '\n').trim() };
  }

  if (lang === 'python') {
    const file = path.join(workDir, 'prog.py');
    fs.writeFileSync(file, code, 'utf8');
    const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
    const r = spawnSync(pyCmd, [file], { cwd: workDir, input: stdinText, env: baseEnv, encoding: 'utf8' });
    return { status: r.status, stdout: (r.stdout || '').replace(/\r\n/g, '\n').trim(), stderr: (r.stderr || '').replace(/\r\n/g, '\n').trim() };
  }

  if (lang === 'php') {
    const file = path.join(workDir, 'prog.php');
    fs.writeFileSync(file, code, 'utf8');
    const r = spawnSync('php', [file], { cwd: workDir, input: stdinText, env: baseEnv, encoding: 'utf8' });
    return { status: r.status, stdout: (r.stdout || '').replace(/\r\n/g, '\n').trim(), stderr: (r.stderr || '').replace(/\r\n/g, '\n').trim() };
  }

  if (lang === 'c') {
    const cFile = path.join(workDir, 'prog.c');
    const exeFile = path.join(workDir, process.platform === 'win32' ? 'prog.exe' : 'prog_c');
    fs.writeFileSync(cFile, code, 'utf8');
    if (!cCompiler) throw new Error('No se encontró compilador C en el sistema para ejecutar binario C.');

    if (cCompiler.kind === 'msvc') {
      const batFile = path.join(workDir, 'build_c.bat');
      fs.writeFileSync(
        batFile,
        `@echo off\r\ncall "${cCompiler.vcvars}" >nul\r\ncl.exe /nologo /utf-8 /W3 "${cFile}" /Fe:"${exeFile}"\r\n`,
        'utf8'
      );
      const build = spawnSync('cmd.exe', ['/c', batFile], { cwd: workDir, encoding: 'utf8' });
      if (build.status !== 0 || !fs.existsSync(exeFile)) {
        throw new Error(`Compilación C (MSVC) falló:\n${build.stdout}\n${build.stderr}`);
      }
    } else {
      const build = spawnSync(cCompiler.path, [cFile, '-o', exeFile, '-lm'], { cwd: workDir, encoding: 'utf8' });
      if (build.status !== 0) throw new Error(`Compilación C (${cCompiler.kind}) falló:\n${build.stderr}`);
    }

    const run = spawnSync(exeFile, [], { cwd: workDir, input: stdinText, env: baseEnv, encoding: 'utf8' });
    return { status: run.status, stdout: (run.stdout || '').replace(/\r\n/g, '\n').trim(), stderr: (run.stderr || '').replace(/\r\n/g, '\n').trim() };
  }

  throw new Error(`Lenguaje no soportado en test runner: ${lang}`);
}

// ============================================================================
// PRUEBAS DE ERRORES QUE ENSEÑAN (División por cero, texto no numérico, "12"+1)
// ============================================================================
const CASOS_ERRORES_Y_PISTAS = [
  {
    nombre: '13. Error amigable con línea al dividir por cero',
    codigo: 'a = 10\nb = 0\nmostrar a / b\n',
    esperarError: true,
    patron: /línea 3.*dividir por cero/i
  },
  {
    nombre: '14. Error amigable con línea al calcular residuo (%) por cero',
    codigo: 'x = 15\ndivisor = 0\nmostrar x % divisor\n',
    esperarError: true,
    patron: /línea 3.*cero/i
  },
  {
    nombre: '15. Error amigable con línea en operación matemática con texto no numérico',
    codigo: 'dato = "hola"\nmostrar dato * 2\n',
    esperarError: true,
    patron: /línea 2/i
  },
  {
    nombre: '16. Pista educativa al unir texto numérico con número ("12" + 1 -> 121)',
    codigo: 'texto_num = "12"\nmostrar texto_num + 1\n',
    esperarError: false,
    stdoutEsperado: '121',
    patronPista: /Pista \(línea 2\).*121.*a_numero/i
  },
  {
    nombre: '17. Error amigable con línea en a_numero() con texto no numérico',
    codigo: 'dato = "hola"\nmostrar a_numero(dato)\n',
    esperarError: true,
    patron: /Error en línea 2: No se puede convertir "hola" a número\./
  }
];

for (const caso of CASOS_ERRORES_Y_PISTAS) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-err-'));
  try {
    const res = compilar(caso.codigo);
    assert.strictEqual(res.ok, true, res.error ? res.error.formatPlain() : '');

    for (const lang of lenguajesActivos) {
      const target = res.targets[lang];
      if (caso.esperarError) {
        if (target.error) {
          // En C, operaciones matemáticas con texto no numérico se detectan en compilación con línea
          const msg = target.error.formatPlain();
          assert.ok(caso.patron.test(msg), `${lang.toUpperCase()} error no coincide con patrón:\n${msg}`);
          continue;
        }
        const execRes = ejecutarTargetConResultado(lang, target.code, '', tmpDir, cCompiler);
        assert.notStrictEqual(execRes.status, 0, `${lang.toUpperCase()} debía fallar en "${caso.nombre}" y devolvió salida: ${execRes.stdout}`);
        const combined = `${execRes.stderr}\n${execRes.stdout}`;
        assert.ok(caso.patron.test(combined), `${lang.toUpperCase()} no mostró mensaje esperado:\n${combined}`);
      } else {
        assert.ok(!target.error, `${lang.toUpperCase()} reportó error inesperado: ${target.error && target.error.formatPlain()}`);
        const execRes = ejecutarTargetConResultado(lang, target.code, '', tmpDir, cCompiler);
        assert.strictEqual(execRes.status, 0, `${lang.toUpperCase()} falló:\n${execRes.stderr}`);
        assert.strictEqual(execRes.stdout, caso.stdoutEsperado, `${lang.toUpperCase()} stdout inesperado`);
        assert.ok(caso.patronPista.test(execRes.stderr), `${lang.toUpperCase()} no emitió la pista esperada en stderr:\n${execRes.stderr}`);
      }
    }

    passed++;
    console.log(`  ✓ ${caso.nombre} -> Verificado en [${lenguajesActivos.join(', ')}]`);
  } catch (err) {
    failed++;
    console.error(`  ✖ ${caso.nombre}`);
    console.error(`    ${err.message}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const totalCasos = CASOS_CRUZADOS.length + CASOS_ERRORES_Y_PISTAS.length;
console.log(`\nResultado Pruebas Cruzadas: ${passed}/${totalCasos} aprobadas, ${failed} fallidas.\n`);
if (failed > 0) process.exit(1);
