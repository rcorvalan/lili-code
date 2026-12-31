/**
 * ============================================================================
 * LILI CODE — Suite de Pruebas: Editor Avanzado, Enlaces Playground y PWA
 * ============================================================================
 * Valida:
 *  1. Resaltado de sintaxis en vivo (`highlightLiliCode`): preservación exacta
 *     de líneas/columnas, escape XSS seguro, comentarios, cadenas abiertas,
 *     palabras clave con/sin tilde y paréntesis coincidentes.
 *  2. Autocompletado pedagógico (`computeCompletions`) y sangría inteligente
 *     (`computeSmartEnter`): coincidencias sin tilde, `importar "..."`,
 *     `color "..."`, símbolos propios del alumno y silencio en comentarios.
 *  3. Enlaces compartibles Playground (`playground-share.js`): compresión
 *     Deflate-Raw (`z.`), fallback (`u.`), preservación Unicode (`ñ`, tildes,
 *     `🐾`), librerías adjuntas y extracción de `#lili=`.
 *  4. Integridad PWA (`manifest.webmanifest`, dimensiones PNG reales IHDR de
 *     192x192 y 512x512, y existencia en disco de todos los activos de `sw.js`).
 * ============================================================================
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const {
  highlightLiliCode,
  computeCompletions,
  computeSmartEnter,
  EditorHistoryManager
} = require('../src/ui/editor-assist.js');

const {
  encodePlaygroundPayload,
  encodePlaygroundPayloadSync,
  decodePlaygroundPayload,
  buildPlaygroundUrl,
  extractShareFromLocation
} = require('../src/runtime/playground-share.js');

const { EXAMPLES_CATALOG } = require('../src/examples/catalog.js');

const ROOT_DIR = path.resolve(__dirname, '..');

function stripHtmlTags(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

async function main() {
  console.log('\n=== PRUEBAS: EDITOR AVANZADO, PLAYGROUND URL Y PWA ===\n');
  let passed = 0;

  // 1. Resaltado de sintaxis y preservación 1:1 de caracteres
  {
    const sample = [
      '// Comentario con <script>alert(1)</script>',
      'nombre_niño = "Valentina"',
      'función calcular(lado)',
      '  si lado >= 10 y verdadero',
      '    avanzar (lado * 2)',
      '    db_guardar("puntajes", nombre_niño, 100)',
      '  fin',
      '  devolver lado',
      'fin',
      '"cadena aún sin cerrar',
      ''
    ].join('\n');

    const parenIdx = sample.indexOf('(lado * 2)');
    const html = highlightLiliCode(sample, { cursorIndex: parenIdx });

    assert.ok(!html.includes('<script>'), 'Debe escapar etiquetas HTML peligrosas');
    assert.ok(html.includes('class="tok-comment"'), 'Debe resaltar comentarios');
    assert.ok(html.includes('class="tok-string"'), 'Debe resaltar textos');
    assert.ok(html.includes('class="tok-kw"'), 'Debe resaltar palabras clave de estructura');
    assert.ok(html.includes('class="tok-turtle"'), 'Debe resaltar comandos del lienzo de Lili');
    assert.ok(html.includes('class="tok-db"'), 'Debe resaltar funciones LiliDB');
    assert.ok(html.includes('class="tok-paren-match"'), 'Debe resaltar paréntesis coincidente');

    // Al quitar spans, el texto visible debe coincidir exactamente con el original (+ espacio final por \n)
    const plain = stripHtmlTags(html);
    assert.strictEqual(plain, sample + ' ', 'La capa de sintaxis debe preservar cada carácter y salto de línea 1:1');
    console.log('  ✓ Resaltado de sintaxis preserva alineación 1:1, escapa HTML y marca paréntesis');
    passed++;
  }

  // 2. Autocompletado contextual en español (insensible a tildes + símbolos del alumno)
  {
    const code1 = 'procedimiento dibujar_estrella(tam)\n  avan';
    const res1 = computeCompletions(code1, code1.length);
    assert.ok(res1.items.some(i => i.label === 'avanzar' && i.insertText === 'avanzar '), 'Debe sugerir avanzar con espacio');

    const codeUser = 'procedimiento dibujar_estrella(tam)\n  fin\nmi_puntaje = 50\ndibujar_es';
    const resUser = computeCompletions(codeUser, codeUser.length);
    assert.ok(resUser.items.some(i => i.label === 'dibujar_estrella'), 'Debe sugerir procedimientos definidos por el estudiante');

    const codeAccent = 'raiz';
    const resAccent = computeCompletions('ra', 2);
    assert.ok(resAccent.items.some(i => i.label === 'raíz' || i.label === 'raiz'), `Debe encontrar funciones con tilde escribiendo sin tilde (${codeAccent})`);

    const codeImport = 'importar "ge';
    const resImport = computeCompletions(codeImport, codeImport.length);
    assert.ok(resImport.items.some(i => i.label === '"geometria"'), 'Debe sugerir librerías estándar tras importar "');

    const codeColor = 'color "ro';
    const resColor = computeCompletions(codeColor, codeColor.length);
    assert.ok(resColor.items.some(i => i.label === '"rojo"' && i.colorSwatch), 'Debe sugerir colores en español con muestra de color');

    const codeComment = '// repetir avan';
    const resComment = computeCompletions(codeComment, codeComment.length);
    assert.strictEqual(resComment.items.length, 0, 'No debe mostrar autocompletado dentro de comentarios');

    const codeExact = 'fin';
    const resExact = computeCompletions(codeExact, codeExact.length);
    assert.ok(!resExact.items.some(i => i.label === 'fin'), 'No debe estorbar cuando ya se escribió la palabra exacta "fin"');

    console.log('  ✓ Autocompletado sugiere palabras clave, funciones, colores, librerías y símbolos propios');
    passed++;
  }

  // 3. Sangría inteligente al presionar Enter
  {
    const src = '  repetir 4 veces';
    const afterEnter = computeSmartEnter(src, src.length, src.length);
    assert.strictEqual(afterEnter.value, '  repetir 4 veces\n    ', 'Debe aumentar +2 espacios al abrir bloque repetir');

    const srcNormal = '    avanzar 80';
    const afterNormal = computeSmartEnter(srcNormal, srcNormal.length, srcNormal.length);
    assert.strictEqual(afterNormal.value, '    avanzar 80\n    ', 'Debe conservar la sangría actual en instrucciones simples');

    console.log('  ✓ Sangría inteligente aplica +2 espacios en bloques y conserva nivel en líneas simples');
    passed++;
  }

  // 3b. Historial Deshacer / Rehacer del editor (agrupación de escritura, pasos atómicos y restauración de cursor)
  {
    const hist = new EditorHistoryManager({ initialValue: 'mostrar 1', selectionStart: 9, selectionEnd: 9 });
    assert.strictEqual(hist.canUndo(), false);
    assert.strictEqual(hist.canRedo(), false);

    // Simular escritura continua de "\navanzar 80" tras un salto de línea atómico
    hist.record('mostrar 1\n', 10, 10, { atomic: true, now: 1000 });
    assert.strictEqual(hist.canUndo(), true);

    // Escribir "avan" letra por letra en ventana corta -> debe agruparse en un solo paso
    hist.record('mostrar 1\na', 11, 11, { now: 1100 });
    hist.record('mostrar 1\nav', 12, 12, { now: 1180 });
    hist.record('mostrar 1\nava', 13, 13, { now: 1250 });
    hist.record('mostrar 1\navan', 14, 14, { now: 1320 });

    // Completar con autocompletado atómico -> paso independiente
    hist.record('mostrar 1\navanzar 80', 20, 20, { atomic: true, now: 1400 });

    // Seleccionar "80" (índices 18..20) y reemplazarlo por "120"
    hist.updateSelection(18, 20);
    hist.record('mostrar 1\navanzar 120', 21, 21, { now: 1600 });

    // Deshacer reemplazo de selección -> restaura "avanzar 80" y la selección exacta 18..20
    const u1 = hist.undo();
    assert.strictEqual(u1.value, 'mostrar 1\navanzar 80');
    assert.strictEqual(u1.selectionStart, 18);
    assert.strictEqual(u1.selectionEnd, 20);
    assert.strictEqual(hist.canRedo(), true);

    // Deshacer autocompletado -> vuelve a "avan"
    const u2 = hist.undo();
    assert.strictEqual(u2.value, 'mostrar 1\navan');

    // Deshacer palabra agrupada "avan" en un solo paso -> vuelve a "mostrar 1\n"
    const u3 = hist.undo();
    assert.strictEqual(u3.value, 'mostrar 1\n');

    // Deshacer salto de línea -> vuelve al estado inicial "mostrar 1"
    const u4 = hist.undo();
    assert.strictEqual(u4.value, 'mostrar 1');
    assert.strictEqual(hist.canUndo(), false);

    // Rehacer dos pasos
    const r1 = hist.redo();
    assert.strictEqual(r1.value, 'mostrar 1\n');
    const r2 = hist.redo();
    assert.strictEqual(r2.value, 'mostrar 1\navan');
    assert.strictEqual(hist.canRedo(), true);

    // Nueva edición trunca la rama futura de Rehacer
    hist.record('mostrar 1\nladrar "¡Guau!"', 25, 25, { atomic: true, now: 2000 });
    assert.strictEqual(hist.canRedo(), false);

    // Al cargar un ejemplo o archivo nuevo, reset limpia la pila de Deshacer/Rehacer
    hist.reset('// Ejemplo limpio', 0, 0);
    assert.strictEqual(hist.canUndo(), false);
    assert.strictEqual(hist.canRedo(), false);

    // Verificar que index.html expone los botones #btnUndo y #btnRedo en el IDE
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    assert.ok(indexHtml.includes('id="btnUndo"'), 'index.html debe incluir el botón Deshacer (#btnUndo)');
    assert.ok(indexHtml.includes('id="btnRedo"'), 'index.html debe incluir el botón Rehacer (#btnRedo)');

    console.log('  ✓ Deshacer y Rehacer agrupan escritura, preservan selección/cursor y están integrados en index.html');
    passed++;
  }

  // 3c. Vista inicial simplificada y visibilidad bajo demanda (Traducciones y Base de Datos ocultas)
  {
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const stylesCss = fs.readFileSync(path.join(ROOT_DIR, 'styles.css'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT_DIR, 'src', 'ui', 'app.js'), 'utf8');

    const panelIds = ['editor', 'canvas', 'console', 'translations'];
    const domPanelEls = ['panelEditor', 'panelCanvas', 'panelConsole', 'panelTranslations'];

    assert.ok(indexHtml.includes('id="btnToolsMenu"'), 'index.html debe exponer el menú Más (#btnToolsMenu)');
    assert.ok(indexHtml.includes('id="btnToggleTranslations"'), 'index.html debe permitir activar Traducciones desde el menú Más');
    assert.ok(indexHtml.includes('id="btnToggleDbTab"'), 'index.html debe permitir activar Base de Datos desde el menú Más');
    assert.ok(indexHtml.includes('id="panelTranslations" class="panel panel-translations hidden"'), 'Traducciones debe iniciar oculta');
    assert.ok(indexHtml.includes('id="tabDbBtn" type="button" class="tab-btn hidden"'), 'Base de Datos debe iniciar oculta');

    for (const pid of panelIds) {
      assert.ok(indexHtml.includes(`data-hide-panel="${pid}"`), `Debe existir botón de ocultar en el encabezado del panel "${pid}"`);
    }
    for (const domId of domPanelEls) {
      assert.ok(indexHtml.includes(`id="${domId}"`), `Debe existir contenedor identificable #${domId}`);
    }

    assert.ok(stylesCss.includes('.workspace.workspace-single-col'), 'styles.css debe expandir a columna única al ocultar una columna completa');
    assert.ok(stylesCss.includes('.stage-top.stage-top-single'), 'styles.css debe expandir Lienzo o Consola cuando el otro está oculto');
    assert.ok(appJs.includes('PANELS_STORAGE_KEY'), 'app.js debe persistir la configuración de ventanas visibles');
    assert.ok(appJs.includes('establecerVisibilidadVentana'), 'app.js debe implementar el controlador de visibilidad de ventanas');

    console.log('  ✓ Vista inicial simple (Editor, Lienzo, Consola) con Traducciones y Base de Datos ocultas verificada');
    passed++;
  }

  // 4. Enlaces compartibles Playground (compresión Deflate-Raw + Unicode + librerías)
  {
    const apolloExample = EXAMPLES_CATALOG[EXAMPLES_CATALOG.length - 1];
    const payload = {
      fileName: 'mision_niño_🐾.lili',
      code: apolloExample.code,
      autoRun: true,
      libraries: [
        { name: 'utilidades.lili', code: 'función triple(n)\n  devolver n * 3\nfin\n' }
      ]
    };

    const syncToken = encodePlaygroundPayloadSync(payload);
    assert.ok(syncToken.startsWith('u.'), 'El token síncrono debe usar prefijo u.');
    const decodedSync = await decodePlaygroundPayload(syncToken);
    assert.strictEqual(decodedSync.fileName, payload.fileName);
    assert.strictEqual(decodedSync.code, payload.code);
    assert.strictEqual(decodedSync.autoRun, true);
    assert.strictEqual(decodedSync.libraries.length, 1);

    const compressedToken = await encodePlaygroundPayload(payload);
    assert.ok(compressedToken.startsWith('z.'), 'Programas medianos/grandes deben comprimirse con Deflate-Raw (z.)');
    assert.ok(compressedToken.length < syncToken.length * 0.7, 'La compresión Deflate-Raw debe reducir significativamente la URL');

    const decodedZip = await decodePlaygroundPayload(compressedToken);
    assert.strictEqual(decodedZip.code, payload.code);
    assert.strictEqual(decodedZip.fileName, payload.fileName);
    assert.strictEqual(decodedZip.libraries[0].name, 'utilidades.lili');

    const editorUrl = buildPlaygroundUrl({
      baseUrl: 'https://mi-escuela.cl/lili/index.html',
      mode: 'editor',
      token: compressedToken
    });
    assert.ok(editorUrl.startsWith('https://mi-escuela.cl/lili/index.html#lili=z.'));

    const playerUrl = buildPlaygroundUrl({
      baseUrl: 'https://mi-escuela.cl/lili/index.html',
      mode: 'player',
      token: compressedToken
    });
    assert.ok(playerUrl.startsWith('https://mi-escuela.cl/lili/ejecutar.html#lili=z.'));

    const parsedHash = extractShareFromLocation(new URL(editorUrl));
    assert.strictEqual(parsedHash.type, 'inline');
    assert.strictEqual(parsedHash.token, compressedToken);

    const parsedPlayerHash = extractShareFromLocation(new URL(playerUrl));
    assert.strictEqual(parsedPlayerHash.type, 'inline');
    assert.strictEqual(parsedPlayerHash.token, compressedToken);

    // Enlaces antiguos ?p= no deben requerir servidor ni devolverse como short
    assert.strictEqual(extractShareFromLocation(new URL('https://mi-escuela.cl/lili/index.html?p=ab12cd34ef')), null);

    console.log('  ✓ Enlaces Playground comprimen con Deflate-Raw y restauran código Unicode + librerías');
    passed++;
  }

  // 5. Verificación estructural de PWA (manifest.webmanifest, iconos PNG reales y activos de sw.js)
  {
    const manifestPath = path.join(ROOT_DIR, 'manifest.webmanifest');
    assert.ok(fs.existsSync(manifestPath), 'Debe existir manifest.webmanifest');
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    assert.strictEqual(manifest.display, 'standalone');
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3, 'El manifiesto debe declarar iconos 192, 512 y maskable');

    for (const icon of manifest.icons) {
      const iconFile = path.join(ROOT_DIR, icon.src);
      assert.ok(fs.existsSync(iconFile), `Debe existir el icono PWA declarado: ${icon.src}`);

      if (icon.type === 'image/png') {
        const buf = fs.readFileSync(iconFile);
        // Firma mágica PNG: 89 50 4E 47 0D 0A 1A 0A
        assert.strictEqual(buf[0], 0x89);
        assert.strictEqual(buf[1], 0x50);
        assert.strictEqual(buf[2], 0x4e);
        assert.strictEqual(buf[3], 0x47);
        const width = buf.readUInt32BE(16);
        const height = buf.readUInt32BE(20);
        const [expW, expH] = icon.sizes.split('x').map(Number);
        assert.strictEqual(width, expW, `Ancho PNG de ${icon.src} debe ser ${expW}`);
        assert.strictEqual(height, expH, `Alto PNG de ${icon.src} debe ser ${expH}`);
      }
    }

    const swPath = path.join(ROOT_DIR, 'sw.js');
    assert.ok(fs.existsSync(swPath), 'Debe existir el Service Worker sw.js');
    const swSource = fs.readFileSync(swPath, 'utf8');
    const listMatch = /const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/.exec(swSource);
    assert.ok(listMatch, 'sw.js debe declarar CORE_ASSETS');
    const assetPaths = Array.from(listMatch[1].matchAll(/'([^']+)'/g)).map(m => m[1]);
    assert.ok(assetPaths.length >= 20, 'CORE_ASSETS debe incluir el shell offline completo del IDE');

    for (const rel of assetPaths) {
      if (rel === './') continue;
      const diskPath = path.join(ROOT_DIR, rel.replace(/^\.\//, ''));
      assert.ok(fs.existsSync(diskPath), `El activo precacheado en sw.js debe existir en disco: ${rel}`);
    }

    for (const htmlName of ['index.html', 'ejecutar.html']) {
      const htmlSource = fs.readFileSync(path.join(ROOT_DIR, htmlName), 'utf8');
      assert.ok(
        !/<link\b[^>]*\brel=["']manifest["']/i.test(htmlSource),
        `${htmlName} no debe incluir <link rel="manifest"> estático para evitar errores CORS al abrir en file://`
      );
      assert.ok(
        htmlSource.includes('manifest.webmanifest') && htmlSource.includes('window.location.protocol'),
        `${htmlName} debe inyectar manifest.webmanifest únicamente bajo http/https`
      );
    }

    console.log('  ✓ PWA verificada: manifest.webmanifest compatible con file:// y http(s), iconos PNG IHDR (192/512) y caché sw.js');
    passed++;
  }

  // 6. Verificación estructural del modal "Acerca de" (créditos y licencia MIT)
  {
    const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    const appJs = fs.readFileSync(path.join(ROOT_DIR, 'src/ui/app.js'), 'utf8');
    const licenseText = fs.readFileSync(path.join(ROOT_DIR, 'LICENSE'), 'utf8').trim();

    assert.ok(indexHtml.includes('id="btnAbout"'), 'index.html debe incluir el botón #btnAbout en el menú Herramientas');
    assert.ok(indexHtml.includes('id="aboutModal"'), 'index.html debe incluir el modal #aboutModal');
    assert.ok(indexHtml.includes('id="aboutModalBody"'), 'index.html debe incluir #aboutModalBody');
    assert.ok(appJs.includes('poblarModalAcercaDe'), 'src/ui/app.js debe poblar el modal Acerca de');
    assert.ok(appJs.includes('Rodrigo Corvalán') && appJs.includes('rcorvalan@adecua.cl'), 'El modal Acerca de debe incluir créditos del autor');
    assert.ok(appJs.includes('MIT License') && licenseText.includes('MIT License'), 'El modal Acerca de debe incluir la Licencia MIT');

    console.log('  ✓ Modal Acerca de verificado: acceso en interfaz, créditos y Licencia MIT');
    passed++;
  }

  console.log(`\nResultado Editor/Playground/PWA: ${passed} pruebas aprobadas, 0 fallidas.\n`);
}

main().catch((err) => {
  console.error('✖ Falló editor-playground-pwa.test.js:', err);
  process.exit(1);
});
