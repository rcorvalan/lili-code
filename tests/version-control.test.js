/**
 * ============================================================================
 * LILI CODE — Pruebas de Control de Cambios del Editor (.lili)
 * ============================================================================
 * Verifica:
 *  1. Motor de diferencias LCS línea por línea (`calcularDiffLineas`)
 *  2. Almacén de historial `.lili` (`VersionHistoryStore`: hitos, deduplicación,
 *     respaldo preventivo antes de restaurar, poda inteligente y JSON portable)
 * ============================================================================
 */
'use strict';

const assert = require('assert');

const {
  VersionHistoryStore,
  calcularDiffLineas
} = require('../src/runtime/version-control.js');

class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(k) {
    return this.map.has(k) ? this.map.get(k) : null;
  }
  setItem(k, v) {
    this.map.set(k, String(v));
  }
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

console.log('\n=== PRUEBAS ETAPA 5: CONTROL DE CAMBIOS Y VERSIONES ===\n');

test('calcularDiffLineas detecta líneas agregadas, eliminadas y normaliza CRLF', () => {
  const oldCode = 'nombre = "Lili"\r\navanzar 80\r\ngirar_derecha 90';
  const newCode = 'nombre = "Lili"\ncolor "azul"\navanzar 120\ngirar_derecha 90';

  const diff = calcularDiffLineas(oldCode, newCode);
  assert.strictEqual(diff.stats.hasChanges, true);
  assert.strictEqual(diff.stats.unchanged, 2);
  assert.strictEqual(diff.stats.removed, 1);
  assert.strictEqual(diff.stats.added, 2);

  const sameDiff = calcularDiffLineas('mostrar "hola"\r\n', 'mostrar "hola"\n');
  assert.strictEqual(sameDiff.stats.hasChanges, false);
  assert.strictEqual(sameDiff.stats.added, 0);
  assert.strictEqual(sameDiff.stats.removed, 0);
});

test('VersionHistoryStore gestiona versiones secuenciales, deduplicación y promoción manual', () => {
  const storage = new MemoryStorage();
  const store = new VersionHistoryStore({ storage });

  const v1 = store.asegurarVersionInicial('mi_juego.lili', 'vidas = 3\nmostrar vidas');
  assert.ok(v1);
  assert.strictEqual(v1.label, 'v1');
  assert.strictEqual(store.tieneCambiosSinGuardar('mi_juego.lili', 'vidas = 3\nmostrar vidas'), false);

  // Intento duplicado sin cambios de código no crea versión repetida
  const dup = store.guardarVersion('mi_juego.lili', {
    code: 'vidas = 3\r\nmostrar vidas',
    kind: 'auto'
  });
  assert.strictEqual(dup.created, false);
  assert.strictEqual(store.listarVersiones('mi_juego.lili').length, 1);

  // Nuevo cambio como captura automática al ejecutar
  const v2 = store.guardarVersion('mi_juego.lili', {
    code: 'vidas = 5\nmostrar vidas',
    kind: 'auto'
  });
  assert.strictEqual(v2.created, true);
  assert.strictEqual(v2.version.label, 'v2');
  assert.strictEqual(v2.version.kind, 'auto');

  // Promover la captura automática a manual con descripción propia sin duplicar código
  const promoted = store.guardarVersion('mi_juego.lili', {
    code: 'vidas = 5\nmostrar vidas',
    kind: 'manual',
    message: 'Aumentadas vidas iniciales a 5'
  });
  assert.strictEqual(promoted.created, false);
  assert.strictEqual(promoted.updated, true);
  assert.strictEqual(store.obtenerUltimaVersion('mi_juego.lili').kind, 'manual');
  assert.strictEqual(store.obtenerUltimaVersion('mi_juego.lili').message, 'Aumentadas vidas iniciales a 5');
});

test('prepararRestauracion crea respaldo automático si hay cambios sin guardar en el editor', () => {
  const storage = new MemoryStorage();
  const store = new VersionHistoryStore({ storage });

  store.guardarVersion('dibujo.lili', { code: 'avanzar 50', kind: 'manual', message: 'Paso 1' });
  store.guardarVersion('dibujo.lili', { code: 'avanzar 50\ngirar_derecha 90', kind: 'manual', message: 'Paso 2' });

  const codigoSinGuardar = 'avanzar 200\nladrar "¡Experimento!"';
  assert.strictEqual(store.tieneCambiosSinGuardar('dibujo.lili', codigoSinGuardar), true);

  const prep = store.prepararRestauracion('dibujo.lili', 'v1', codigoSinGuardar);
  assert.ok(prep);
  assert.strictEqual(prep.backupCreated, true);
  assert.strictEqual(prep.backupVersion.label, 'v3');
  assert.strictEqual(prep.backupVersion.kind, 'respaldo');
  assert.strictEqual(prep.target.code, 'avanzar 50');

  // Tras restaurar v1, la versión activa es v1 (no debe marcarse como cambio sin guardar frente a v3)
  assert.strictEqual(store.obtenerVersionActiva('dibujo.lili').label, 'v1');
  assert.strictEqual(store.tieneCambiosSinGuardar('dibujo.lili', 'avanzar 50'), false);
  const autoAfterRestore = store.guardarVersion('dibujo.lili', { code: 'avanzar 50', kind: 'auto' });
  assert.strictEqual(autoAfterRestore.created, false);
});

test('cargarEjemplo aísla cada ejemplo sin contaminar programa.lili ni crear nuevas versiones al recargar o ejecutar', () => {
  const storage = new MemoryStorage();
  const store = new VersionHistoryStore({ storage });

  // 1. El estudiante tiene su programa inicial sin cambios pendientes
  store.asegurarVersionInicial('programa.lili', 'mostrar "Mi programa"');
  assert.strictEqual(store.listarVersiones('programa.lili').length, 1);

  // 2. Carga un ejemplo del catálogo: tiene su propio archivo base v1 y programa.lili sigue intacto con 1 sola versión
  const exCode = 'limpiar_lienzo\navanzar 100';
  const load1 = store.cargarEjemplo('tortuga-estrella.lili', exCode, '4. Dibujo en el Lienzo con Lili');
  assert.strictEqual(load1.created, true);
  assert.strictEqual(load1.version.label, 'v1');
  assert.strictEqual(load1.version.kind, 'inicial');
  assert.strictEqual(store.listarVersiones('programa.lili').length, 1);
  assert.strictEqual(store.listarVersiones('tortuga-estrella.lili').length, 1);
  assert.strictEqual(store.tieneCambiosSinGuardar('tortuga-estrella.lili', exCode), false);

  // 3. Ejecutar el ejemplo sin modificarlo NO crea una versión v2
  const runClean = store.guardarVersion('tortuga-estrella.lili', { code: exCode, kind: 'auto' });
  assert.strictEqual(runClean.created, false);
  assert.strictEqual(store.listarVersiones('tortuga-estrella.lili').length, 1);

  // 4. Si el estudiante modifica el ejemplo y lo ejecuta, ahí sí se guarda v2
  const modifiedEx = 'limpiar_lienzo\ncolor "rojo"\navanzar 150';
  assert.strictEqual(store.tieneCambiosSinGuardar('tortuga-estrella.lili', modifiedEx), true);
  const v2 = store.guardarVersion('tortuga-estrella.lili', { code: modifiedEx, kind: 'auto' });
  assert.strictEqual(v2.created, true);
  assert.strictEqual(v2.version.label, 'v2');

  // 5. Si vuelve a cargar el ejemplo original desde el catálogo, NO crea v3: reactiva v1 limpio
  const reloadClean = store.cargarEjemplo('tortuga-estrella.lili', exCode, '4. Dibujo en el Lienzo con Lili');
  assert.strictEqual(reloadClean.created, false);
  assert.strictEqual(store.listarVersiones('tortuga-estrella.lili').length, 2);
  assert.strictEqual(store.obtenerVersionActiva('tortuga-estrella.lili').label, 'v1');
  assert.strictEqual(store.tieneCambiosSinGuardar('tortuga-estrella.lili', exCode), false);

  // Y ejecutarlo recién recargado tampoco crea v3
  const runReloaded = store.guardarVersion('tortuga-estrella.lili', { code: exCode, kind: 'auto' });
  assert.strictEqual(runReloaded.created, false);
  assert.strictEqual(store.listarVersiones('tortuga-estrella.lili').length, 2);
});

test('Recorte de historial preserva puntos manuales y descarta primero capturas automáticas antiguas', () => {
  const storage = new MemoryStorage();
  const store = new VersionHistoryStore({ storage, maxVersionsPerFile: 5 });

  store.guardarVersion('test.lili', { code: 'x = 1', kind: 'manual', message: 'Hito importante 1' });
  store.guardarVersion('test.lili', { code: 'x = 2', kind: 'auto' });
  store.guardarVersion('test.lili', { code: 'x = 3', kind: 'auto' });
  store.guardarVersion('test.lili', { code: 'x = 4', kind: 'manual', message: 'Hito importante 2' });
  store.guardarVersion('test.lili', { code: 'x = 5', kind: 'auto' });
  store.guardarVersion('test.lili', { code: 'x = 6', kind: 'manual', message: 'Hito importante 3' });

  const list = store.listarVersiones('test.lili');
  assert.strictEqual(list.length, 5);
  const messages = list.map(v => v.message);
  assert.ok(messages.includes('Hito importante 1'));
  assert.ok(messages.includes('Hito importante 2'));
  assert.ok(messages.includes('Hito importante 3'));
});

test('Exportación e importación JSON portable conserva todas las versiones', () => {
  const storeA = new VersionHistoryStore({ storage: new MemoryStorage() });
  storeA.guardarVersion('tarea.lili', { code: 'mostrar 1', kind: 'inicial' });
  storeA.guardarVersion('tarea.lili', { code: 'mostrar 1\nmostrar 2', kind: 'manual', message: 'Terminado' });

  const json = storeA.exportarHistorialJSON('tarea.lili');
  const storeB = new VersionHistoryStore({ storage: new MemoryStorage() });
  const res = storeB.importarHistorialJSON(json);

  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.count, 2);
  assert.strictEqual(storeB.obtenerUltimaVersion('tarea.lili').message, 'Terminado');
});

console.log(`\nResultado Control de Cambios: ${passed} pasaron, ${failed} fallaron.\n`);
if (failed > 0) process.exit(1);
