/**
 * ============================================================================
 * LILI CODE — Suite de Pruebas: Métricas Online, Descargas y Tablón (PHP/SQLite + JS)
 * ============================================================================
 * Verifica:
 *  1. Degradación transparente del cliente `CommunityClient` en modo offline.
 *  2. Integración real contra `api/index.php` con SQLite (`php -S` aislado en
 *     directorio temporal):
 *      - Auto-creación de `storage/.htaccess`, `secret.key` y base SQLite.
 *      - Métricas de uso online (`session_start` deduplicado, `program_run`,
 *        `player_run`, `example_open`, `target_view`) y descargas (`download_*`
 *        + endpoint directo `?action=download_runtime`).
 *      - Tablón público (`board_create`, filtro `comentario`/`error`, honeypot
 *        anti-bots y votos deduplicados).
 *      - Seguridad y moderación de administrador (`admin_setup`, bloqueo de
 *        re-configuración, `admin_login`, panel `admin_metrics`, exportación CSV,
 *        respuesta oficial, cambio de estado a `resuelto`, ocultación, borrado
 *        y cambio de clave).
 * ============================================================================
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const { spawn, execFileSync } = require('child_process');

const { CommunityClient } = require('../src/runtime/community-client.js');

const ROOT_DIR = path.resolve(__dirname, '..');

function tienePhpDisponible() {
  try {
    execFileSync('php', ['-v'], { stdio: 'ignore' });
    return true;
  } catch (_) {
    return false;
  }
}

function obtenerPuertoLibre() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = addr && typeof addr === 'object' ? addr.port : 0;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function esperarServidorListo(url, timeoutMs = 6000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch (_) {}
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error(`El servidor PHP de prueba no respondió a tiempo en ${url}`);
}

async function ejecutarPruebasOffline() {
  console.log('1. Verificando modo offline local de CommunityClient...');
  const client = new CommunityClient({ fetchImpl: null });
  const summary = await client.init();
  assert.strictEqual(summary.serverOnline, false, 'Debe detectar modo sin servidor');

  client.track('program_run', 'programa.lili');
  client.track('download_lili', 'programa.lili');
  client.track('download_target', 'python');
  assert.strictEqual(client.publicStats.totalRuns, 1);
  assert.strictEqual(client.publicStats.totalDownloads, 2);

  const created = await client.createPost({
    kind: 'comentario',
    author: 'Sofía',
    role: 'estudiante',
    message: '¡Me encantó dibujar una estrella con Lili!'
  });
  assert.strictEqual(created.online, false);
  assert.strictEqual(created.post.author, 'Sofía');

  const list = await client.listPosts('all');
  assert.strictEqual(list.posts.length, 1);

  const voted1 = await client.votePost(created.post.id);
  assert.strictEqual(voted1.votes, 1);

  const adminOffline = await client.fetchAdminMetrics();
  assert.strictEqual(adminOffline.online, false);
  assert.strictEqual(adminOffline.metrics.totals.totalDownloads, 2);
}

async function ejecutarPruebasIntegracionPhp() {
  if (!tienePhpDisponible()) {
    console.log('⚠ PHP no detectado en PATH; se omite prueba HTTP en vivo de api/index.php.');
    return;
  }

  console.log('2. Verificando API PHP + SQLite en vivo (métricas, tablón y moderación)...');
  const tempStorage = fs.mkdtempSync(path.join(os.tmpdir(), 'lili-portal-test-'));
  const port = await obtenerPuertoLibre();
  const baseUrl = `http://127.0.0.1:${port}`;
  const apiUrl = `${baseUrl}/api/index.php`;

  const phpProc = spawn('php', ['-S', `127.0.0.1:${port}`, '-t', ROOT_DIR], {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      LILI_STORAGE_DIR: tempStorage
    },
    stdio: 'ignore'
  });

  try {
    await esperarServidorListo(`${apiUrl}?action=summary`);

    // Verificar auto-creación de protecciones en storage/
    assert.ok(fs.existsSync(path.join(tempStorage, '.htaccess')), 'Debe auto-crear .htaccess protector');
    assert.ok(fs.existsSync(path.join(tempStorage, 'index.html')), 'Debe auto-crear index.html protector');
    assert.ok(fs.existsSync(path.join(tempStorage, 'secret.key')), 'Debe auto-generar secret.key');

    const studentClient = new CommunityClient({
      apiUrl,
      fetchImpl: fetch,
      forceHttp: true
    });

    const initData = await studentClient.init();
    assert.strictEqual(initData.serverOnline, true);
    assert.strictEqual(initData.adminConfigured, false);

    // Enviar eventos de uso online y descargas (incluyendo duplicado de session_start)
    studentClient.track('session_start');
    studentClient.track('program_run', 'programa.lili');
    studentClient.track('program_run', 'orbita.lili');
    studentClient.track('example_open', 'nasa_apolo11_agc_1969');
    studentClient.track('target_view', 'c');
    studentClient.track('download_lili', 'programa.lili');
    studentClient.track('download_target', 'python');
    studentClient.track('download_html', 'index.html');
    await studentClient.flushEvents();

    // Descarga directa contabilizada de lili.js
    const runtimeRes = await fetch(studentClient.getRuntimeDownloadUrl());
    assert.strictEqual(runtimeRes.status, 200);
    const runtimeText = await runtimeRes.text();
    assert.ok(runtimeText.includes('LiliCode'), 'El endpoint download_runtime debe servir lili.js');

    // Enlace corto Playground (?p=<slug>) creado y recuperado desde SQLite
    const shortCreated = await studentClient.createShortShare({
      fileName: 'cohete.lili',
      code: 'mostrar "¡Despegue!"\navanzar 120',
      autoRun: true,
      libraries: [{ name: 'extra.lili', code: 'función doble(x)\n  devolver x * 2\nfin' }]
    });
    assert.ok(shortCreated.slug && shortCreated.slug.length >= 8, 'Debe devolver un código corto slug');
    const shortLoaded = await studentClient.getShortShare(shortCreated.slug);
    assert.strictEqual(shortLoaded.fileName, 'cohete.lili');
    assert.ok(shortLoaded.code.includes('¡Despegue!'));
    assert.strictEqual(shortLoaded.autoRun, true);
    assert.strictEqual(shortLoaded.libraries.length, 1);

    // Evento de instalación PWA
    studentClient.track('pwa_install', 'standalone');
    await studentClient.flushEvents();

    // Publicar comentario y reporte de error en el tablón
    const postComment = await studentClient.createPost({
      kind: 'comentario',
      author: 'Mateo',
      role: 'estudiante',
      message: 'Logré simular el alunizaje del Apolo 11 sin alarma 1202.'
    });
    assert.strictEqual(postComment.online, true);
    assert.strictEqual(postComment.post.kind, 'comentario');

    const postBug = await studentClient.createPost({
      kind: 'error',
      author: 'Prof. Carla',
      role: 'docente',
      message: 'En un proyector antiguo de 1024px quería revisar el margen.',
      codeContext: '1 | avanzar 100',
      version: '1.4.0'
    });
    assert.strictEqual(postBug.online, true);
    assert.strictEqual(postBug.post.kind, 'error');
    assert.strictEqual(postBug.post.status, 'abierto');

    // Honeypot anti-bots no debe guardar publicaciones falsas
    await fetch(`${apiUrl}?action=board_create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'comentario',
        author: 'SpamBot',
        message: 'Compra enlaces aquí',
        website: 'https://spam.invalid'
      })
    });

    const boardAll = await studentClient.listPosts('all');
    assert.strictEqual(boardAll.posts.length, 2, 'El honeypot debe descartar bots sin ensuciar el tablón');

    const boardBugs = await studentClient.listPosts('error');
    assert.strictEqual(boardBugs.posts.length, 1);
    assert.strictEqual(boardBugs.posts[0].id, postBug.post.id);

    // Voto deduplicado por sesión
    const v1 = await studentClient.votePost(postBug.post.id);
    const v2 = await studentClient.votePost(postBug.post.id);
    assert.strictEqual(v1.votes, 1);
    assert.strictEqual(v2.votes, 1, 'No debe duplicar votos de la misma sesión');

    // Bloqueo sin clave de administrador
    const unauthMetrics = await fetch(`${apiUrl}?action=admin_metrics`);
    assert.strictEqual(unauthMetrics.status, 401);

    // Configuración inicial de clave de administrador
    const adminClient = new CommunityClient({
      apiUrl,
      fetchImpl: fetch,
      forceHttp: true
    });
    const setupRes = await adminClient.setupAdmin('claveAulaSegura2026');
    assert.ok(setupRes.token, 'Debe entregar token firmado HMAC tras configurar clave');

    // Impedir sobreescribir clave inicial mediante admin_setup
    const secondSetup = await fetch(`${apiUrl}?action=admin_setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: 'otraClave999' })
    });
    assert.strictEqual(secondSetup.status, 403);

    // Verificar métricas detalladas en el panel de administrador
    const adminMetricsRes = await adminClient.fetchAdminMetrics();
    assert.strictEqual(adminMetricsRes.online, true);
    const m = adminMetricsRes.metrics;
    assert.strictEqual(m.totals.onlineSessions, 1, 'session_start duplicado debe contarse una sola vez');
    assert.strictEqual(m.totals.programRuns, 2);
    assert.strictEqual(m.totals.totalDownloads, 4, 'Debe sumar download_lili + target + html + runtime');
    assert.strictEqual(m.downloadsByType.lili, 1);
    assert.strictEqual(m.downloadsByType.target, 1);
    assert.strictEqual(m.downloadsByType.html, 1);
    assert.strictEqual(m.downloadsByType.runtime, 1);
    assert.strictEqual(m.totals.openErrors, 1);
    assert.strictEqual(m.totals.totalComments, 1);
    assert.strictEqual(m.dailySeries.length, 14);

    // Exportación CSV compatible con Excel
    const csvRes = await fetch(adminClient.getExportCsvUrl());
    assert.strictEqual(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.ok(csvText.includes('Sesiones_Online,Ejecuciones,Descargas'), 'El CSV debe incluir cabeceras diarias');

    // Moderación: responder oficialmente y marcar como resuelto
    await adminClient.moderatePost(postBug.post.id, 'reply', {
      reply: '¡Gracias Prof. Carla! Ya ajustamos el diseño responsivo.',
      status: 'resuelto'
    });

    const updatedBugs = await studentClient.listPosts('error');
    assert.strictEqual(updatedBugs.posts[0].status, 'resuelto');
    assert.ok(updatedBugs.posts[0].adminReply.includes('ajustamos el diseño'));

    // Moderación: ocultar publicación al público y luego eliminarla
    await adminClient.moderatePost(postComment.post.id, 'toggle_hide');
    const publicAfterHide = await studentClient.listPosts('all');
    assert.strictEqual(publicAfterHide.posts.length, 1, 'El mensaje oculto no debe verse en la vista pública');

    const adminAfterHide = await adminClient.listPosts('all');
    assert.strictEqual(adminAfterHide.posts.length, 2, 'El administrador sí debe ver mensajes ocultos');

    await adminClient.moderatePost(postComment.post.id, 'delete');
    const adminAfterDelete = await adminClient.listPosts('all');
    assert.strictEqual(adminAfterDelete.posts.length, 1);

    // Cambio de clave y re-login
    await adminClient.changeAdminPassword('claveAulaSegura2026', 'nuevaClaveLili2027');
    adminClient.logoutAdmin();

    let wrongFailed = false;
    try {
      await adminClient.loginAdmin('claveAulaSegura2026');
    } catch (_) {
      wrongFailed = true;
    }
    assert.ok(wrongFailed, 'La clave antigua ya no debe ser aceptada');

    const relogin = await adminClient.loginAdmin('nuevaClaveLili2027');
    assert.ok(relogin.token, 'Debe iniciar sesión con la nueva clave actualizada');
  } finally {
    try {
      phpProc.kill();
    } catch (_) {}
    await new Promise(r => setTimeout(r, 150));
    try {
      fs.rmSync(tempStorage, { recursive: true, force: true });
    } catch (_) {}
  }
}

(async () => {
  try {
    await ejecutarPruebasOffline();
    await ejecutarPruebasIntegracionPhp();
    console.log('✓ Todas las pruebas de métricas, descargas y tablón comunitario pasaron con éxito.');
  } catch (err) {
    console.error('✖ Falló la suite community-portal.test.js:', err);
    process.exit(1);
  }
})();
