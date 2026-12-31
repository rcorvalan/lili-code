/**
 * ============================================================================
 * LILI CODE — Controlador Principal de la Interfaz Educativa (ui/app.js)
 * ============================================================================
 * Conecta:
 *  - El editor en español (con numeración de líneas y resaltado de errores)
 *  - El compilador en tiempo real (actualiza las pestañas JS, Python, PHP y C)
 *  - El resaltado bidireccional línea <-> traducción mediante `lineMap`
 *  - El ejecutor aislado en Web Worker + Tortuga en Canvas + Consola + LiliDB
 *  - Guardar/Abrir archivos `.lili`, exportar código traducido y catálogo
 * ============================================================================
 */
(function (root) {
  'use strict';

  const DRAFT_STORAGE_KEY = 'lilicode_draft_code_v1';
  const LIBS_STORAGE_KEY = 'lilicode_attached_libs_v1';
  const CDN_URL_STORAGE_KEY = 'lilicode_cdn_url_v1';

  const LANG_META = {
    js: {
      label: 'JavaScript',
      ext: 'js',
      filename: 'programa.js',
      note: 'Esta versión se ejecuta en vivo con Lili (aislada en un Web Worker) y también funciona con Node.js.'
    },
    python: {
      label: 'Python',
      ext: 'py',
      filename: 'programa.py',
      note: 'Ejecutable con Python 3. Los movimientos de Lili usan la biblioteca estándar "turtle" y los datos usan "sqlite3".'
    },
    php: {
      label: 'PHP',
      ext: 'php',
      filename: 'programa.php',
      note: 'Ejecutable con "php programa.php". Como PHP no abre ventanas gráficas, el recorrido de Lili se guarda en "dibujo.svg".'
    },
    c: {
      label: 'C',
      ext: 'c',
      filename: 'programa.c',
      note: 'C exige tipos fijos (double, char*, bool). Compílalo con "gcc programa.c -o programa -lm". El recorrido de Lili exporta "dibujo.svg".'
    }
  };

  function iniciarAplicacion() {
    const { compilar } = root.LiliCode.Compiler;
    const { BUILTINS_RAW } = root.LiliCode.Builtins;
    const { LiliDBEngine } = root.LiliCode.LiliDB;
    const { TurtleCanvas } = root.LiliCode.TurtleCanvas;
    const { WorkerRunner } = root.LiliCode.WorkerRunner;
    const { EXAMPLES_CATALOG } = root.LiliCode.Examples;
    const { STANDARD_LIBRARIES } = root.LiliCode.Libraries || { STANDARD_LIBRARIES: [] };

    // --- Elementos DOM ---
    const workspaceEl = document.getElementById('workspace');
    const liliBrandMascot = document.getElementById('liliBrandMascot');
    const liliMoodPill = document.getElementById('liliMoodPill');
    const currentFileLabel = document.getElementById('currentFileLabel');
    const editorEl = document.getElementById('codeEditor');
    const gutterEl = document.getElementById('editorGutter');
    const highlightsEl = document.getElementById('editorHighlights');
    const cursorPosBadge = document.getElementById('cursorPosBadge');

    const errorCard = document.getElementById('errorCard');
    const errorTitle = document.getElementById('errorTitle');
    const errorLineBadge = document.getElementById('errorLineBadge');
    const errorDetail = document.getElementById('errorDetail');
    const errorSnippet = document.getElementById('errorSnippet');
    const errorSuggestion = document.getElementById('errorSuggestion');
    const errorTip = document.getElementById('errorTip');

    const btnRun = document.getElementById('btnRun');
    const btnStop = document.getElementById('btnStop');
    const btnExamples = document.getElementById('btnExamples');
    const btnLibs = document.getElementById('btnLibs');
    const libsCountPill = document.getElementById('libsCountPill');
    const btnExportHtml = document.getElementById('btnExportHtml');
    const btnSave = document.getElementById('btnSave');
    const btnOpen = document.getElementById('btnOpen');
    const btnDocs = document.getElementById('btnDocs');
    const fileInput = document.getElementById('fileOpenInput');
    const libFileInput = document.getElementById('libFileOpenInput');

    const canvasEl = document.getElementById('turtleCanvas');
    const coordsLabel = document.getElementById('turtleCoords');
    const btnToggleGrid = document.getElementById('btnToggleGrid');
    const btnClearCanvas = document.getElementById('btnClearCanvas');

    const tabConsoleBtn = document.getElementById('tabConsoleBtn');
    const tabDbBtn = document.getElementById('tabDbBtn');
    const dbCountPill = document.getElementById('dbCountPill');
    const consoleView = document.getElementById('consoleView');
    const consoleOutput = document.getElementById('consoleOutput');
    const btnClearConsole = document.getElementById('btnClearConsole');
    const askBar = document.getElementById('consoleAskBar');
    const askPromptLabel = document.getElementById('askPromptLabel');
    const askInput = document.getElementById('askInput');
    const btnSendAsk = document.getElementById('btnSendAsk');

    const dbView = document.getElementById('dbView');
    const dbTableSelect = document.getElementById('dbTableSelect');
    const btnDbNewTable = document.getElementById('btnDbNewTable');
    const btnDbExport = document.getElementById('btnDbExport');
    const btnDbImport = document.getElementById('btnDbImport');
    const dbImportInput = document.getElementById('dbImportInput');
    const btnDbClearAll = document.getElementById('btnDbClearAll');
    const dbKeyInput = document.getElementById('dbKeyInput');
    const dbValInput = document.getElementById('dbValInput');
    const btnDbAddRow = document.getElementById('btnDbAddRow');
    const dbRowsContainer = document.getElementById('dbRowsContainer');

    const langTabsContainer = document.getElementById('langTabs');
    const targetNoteBanner = document.getElementById('targetNoteBanner');
    const mappingInfoText = document.getElementById('mappingInfoText');
    const translatedCodeEl = document.getElementById('translatedCode');
    const btnCopyTarget = document.getElementById('btnCopyTarget');
    const btnDownloadTarget = document.getElementById('btnDownloadTarget');

    const examplesModal = document.getElementById('examplesModal');
    const examplesModalBody = document.getElementById('examplesModalBody');
    const btnCloseExamples = document.getElementById('btnCloseExamples');

    const docsModal = document.getElementById('docsModal');
    const docsModalBody = document.getElementById('docsModalBody');
    const btnCloseDocs = document.getElementById('btnCloseDocs');

    const libsModal = document.getElementById('libsModal');
    const btnCloseLibs = document.getElementById('btnCloseLibs');
    const btnUploadLib = document.getElementById('btnUploadLib');
    const btnCreateLib = document.getElementById('btnCreateLib');
    const customLibsContainer = document.getElementById('customLibsContainer');
    const stdLibsContainer = document.getElementById('stdLibsContainer');

    const exportHtmlModal = document.getElementById('exportHtmlModal');
    const btnCloseExportHtml = document.getElementById('btnCloseExportHtml');
    const cdnUrlInput = document.getElementById('cdnUrlInput');
    const minimalHtmlPreview = document.getElementById('minimalHtmlPreview');
    const btnDownloadMinimalHtml = document.getElementById('btnDownloadMinimalHtml');
    const btnDownloadPureLili = document.getElementById('btnDownloadPureLili');
    const btnCopyMinimalHtml = document.getElementById('btnCopyMinimalHtml');
    const btnDownloadEmbeddedHtml = document.getElementById('btnDownloadEmbeddedHtml');
    const btnOpenPlayerTab = document.getElementById('btnOpenPlayerTab');

    // --- Instancias de motor ---
    const db = new LiliDBEngine();
    const turtle = new TurtleCanvas(canvasEl);
    const runner = new WorkerRunner();

    // --- Estado de la UI ---
    let activeLang = 'js';
    let activeLiliLine = 1;
    let currentErrorLine = null;
    let lastCompilation = null;
    let compileDebounceTimer = null;
    let currentFileName = 'programa.lili';

    /**
     * Estado de librerías adjuntas:
     *  - `custom`: Array<{ name: string, code: string, enabled: boolean }>
     *  - `stdAttached`: Object<string, boolean> (si el usuario marcó "Adjuntar siempre" una librería estándar)
     */
    let libsState = { custom: [], stdAttached: {} };

    function cargarEstadoLibrerias() {
      try {
        const raw = localStorage.getItem(LIBS_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            libsState.custom = Array.isArray(parsed.custom) ? parsed.custom : [];
            libsState.stdAttached = (parsed.stdAttached && typeof parsed.stdAttached === 'object') ? parsed.stdAttached : {};
          }
        }
      } catch (_) {}
    }

    function guardarEstadoLibrerias() {
      try {
        localStorage.setItem(LIBS_STORAGE_KEY, JSON.stringify(libsState));
      } catch (_) {}
    }

    function obtenerLibreriasParaCompilar() {
      const list = [];
      for (const std of STANDARD_LIBRARIES) {
        if (libsState.stdAttached[std.id]) {
          list.push({ name: std.name, code: std.code, enabled: true, autoInclude: true });
        }
      }
      for (const c of libsState.custom) {
        list.push({
          name: c.name,
          code: c.code,
          enabled: c.enabled !== false,
          autoInclude: c.enabled !== false
        });
      }
      return list;
    }

    function actualizarContadorLibreriasUI() {
      if (!libsCountPill) return;
      const stdActivas = Object.values(libsState.stdAttached).filter(Boolean).length;
      const customActivas = libsState.custom.filter(c => c.enabled !== false).length;
      const importadas = (lastCompilation && lastCompilation.ok && Array.isArray(lastCompilation.usedLibraries))
        ? lastCompilation.usedLibraries.length
        : (stdActivas + customActivas);
      libsCountPill.textContent = String(Math.max(stdActivas + customActivas, importadas));
    }

    // ========================================================================
    // 1. INICIALIZACIÓN DEL EDITOR Y SINCRONIZACIÓN DE LÍNEAS
    // ========================================================================

    function cargarCodigoInicial() {
      try {
        const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (saved && saved.trim().length > 0) {
          editorEl.value = saved;
          return;
        }
      } catch (_) {}
      editorEl.value = EXAMPLES_CATALOG[0].code;
    }

    function guardarBorrador() {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, editorEl.value);
      } catch (_) {}
    }

    function obtenerLineaDelCursor() {
      const pos = editorEl.selectionStart || 0;
      const hastaCursor = editorEl.value.slice(0, pos);
      let linea = 1;
      for (let i = 0; i < hastaCursor.length; i++) {
        if (hastaCursor[i] === '\n') linea++;
      }
      return linea;
    }

    function renderizarGutterYHighlights() {
      const totalLines = Math.max(1, editorEl.value.split('\n').length);
      let gutterHtml = '';
      let highHtml = '';

      for (let i = 1; i <= totalLines; i++) {
        const isMatched = i === activeLiliLine;
        const isErr = i === currentErrorLine;
        const gCls = [
          'gutter-line',
          isMatched ? 'active-line' : '',
          isErr ? 'error-line' : ''
        ].filter(Boolean).join(' ');

        const hCls = [
          'highlight-row',
          isMatched ? 'is-matched' : '',
          isErr ? 'is-error' : ''
        ].filter(Boolean).join(' ');

        gutterHtml += `<div class="${gCls}" data-line="${i}">${i}</div>`;
        highHtml += `<div class="${hCls}"></div>`;
      }

      gutterEl.innerHTML = gutterHtml;
      highlightsEl.innerHTML = highHtml;
      sincronizarScrollEditor();
      cursorPosBadge.textContent = `Línea ${activeLiliLine}`;
    }

    function sincronizarScrollEditor() {
      gutterEl.scrollTop = editorEl.scrollTop;
      highlightsEl.scrollTop = editorEl.scrollTop;
    }

    function irALineaEditor(lineNum) {
      const lines = editorEl.value.split('\n');
      const target = Math.max(1, Math.min(lines.length, Number(lineNum) || 1));
      let charIndex = 0;
      for (let i = 0; i < target - 1; i++) {
        charIndex += lines[i].length + 1;
      }
      activeLiliLine = target;
      editorEl.focus();
      editorEl.setSelectionRange(charIndex, charIndex + lines[target - 1].length);
      const approxTop = Math.max(0, (target - 4) * 22);
      editorEl.scrollTop = approxTop;
      renderizarGutterYHighlights();
      actualizarResaltadoTraduccion(true);
    }

    // ========================================================================
    // 2. COMPILACIÓN EN VIVO Y RESALTADO BIDIRECCIONAL LÍNEA <-> TRADUCCIÓN
    // ========================================================================

    function recompilarEnVivo() {
      guardarBorrador();
      lastCompilation = compilar(editorEl.value, {
        libraries: obtenerLibreriasParaCompilar()
      });
      actualizarContadorLibreriasUI();

      if (!lastCompilation.ok) {
        mostrarError(lastCompilation.error);
      } else {
        // Si estamos viendo la pestaña C y C tiene un error de tipos específico, mostrarlo
        const cTarget = lastCompilation.targets && lastCompilation.targets.c;
        if (activeLang === 'c' && cTarget && cTarget.error) {
          mostrarError(cTarget.error);
        } else {
          ocultarError();
        }
      }

      renderizarPestanasLenguajes();
      renderizarCodigoTraducido();
      renderizarGutterYHighlights();
    }

    function actualizarHumorLili(mood, texto) {
      if (liliBrandMascot) liliBrandMascot.setAttribute('data-mood', mood);
      if (liliMoodPill) {
        liliMoodPill.setAttribute('data-mood', mood);
        liliMoodPill.textContent = texto;
      }
    }

    function mostrarError(err) {
      if (!err) return;
      currentErrorLine = err.line || 1;
      actualizarHumorLili('curious', `🐾 Pista en línea ${currentErrorLine}`);
      errorCard.classList.remove('hidden');
      const rawTitle = err.title || 'Revisa esta línea';
      errorTitle.textContent = rawTitle.startsWith('🐾') ? rawTitle : `🐾 Lili notó un detalle: ${rawTitle}`;
      if (err.libraryName) {
        errorLineBadge.textContent = `Librería ${err.libraryName} (línea ${err.libraryLine || 1})`;
        errorLineBadge.onclick = () => {
          if (libsModal) {
            renderizarModalLibrerias();
            libsModal.classList.remove('hidden');
          }
        };
      } else {
        errorLineBadge.textContent = `Ir a línea ${currentErrorLine}`;
        errorLineBadge.onclick = () => irALineaEditor(currentErrorLine);
      }
      errorDetail.textContent = err.detail || err.message || '';

      if (err.sourceLine && err.sourceLine.trim()) {
        errorSnippet.classList.remove('hidden');
        const lineNumShow = err.libraryName ? `${err.libraryName}:${err.libraryLine || 1}` : String(currentErrorLine);
        errorSnippet.textContent = `${lineNumShow} | ${err.sourceLine.trim()}`;
      } else {
        errorSnippet.classList.add('hidden');
      }

      errorSuggestion.textContent = `Cómo resolverlo: ${err.suggestion || 'Revisa la instrucción.'}`;
      if (err.teacherTip) {
        errorTip.classList.remove('hidden');
        errorTip.textContent = `Para aprender: ${err.teacherTip}`;
      } else {
        errorTip.classList.add('hidden');
      }
      renderizarGutterYHighlights();
    }

    function ocultarError() {
      currentErrorLine = null;
      errorCard.classList.add('hidden');
      if (!runner.running) {
        actualizarHumorLili('happy', '🐾 Lili lista');
      }
    }

    function renderizarPestanasLenguajes() {
      const buttons = langTabsContainer.querySelectorAll('[data-lang]');
      buttons.forEach(btn => {
        const lang = btn.getAttribute('data-lang');
        btn.classList.toggle('active', lang === activeLang);
      });

      const meta = LANG_META[activeLang];
      if (meta) {
        targetNoteBanner.textContent = meta.note;
        targetNoteBanner.classList.remove('hidden');
      }
    }

    function renderizarCodigoTraducido() {
      if (!lastCompilation) return;

      if (!lastCompilation.ok) {
        translatedCodeEl.innerHTML = `<div style="padding: 14px 16px; color: #94a3b8;">Corrige el aviso de la línea ${lastCompilation.error.line} para actualizar la traducción a ${LANG_META[activeLang].label}.</div>`;
        mappingInfoText.textContent = 'Esperando corrección del código en español...';
        return;
      }

      const targetObj = lastCompilation.targets[activeLang];
      if (!targetObj) {
        translatedCodeEl.innerHTML = `<div style="padding: 14px 16px; color: #94a3b8;">El generador de ${LANG_META[activeLang].label} se habilita en su etapa correspondiente.</div>`;
        mappingInfoText.textContent = `Generador ${LANG_META[activeLang].label} no cargado.`;
        return;
      }

      if (targetObj.error) {
        mostrarError(targetObj.error);
        translatedCodeEl.innerHTML = `<div style="padding: 16px; color: #fca5a5; white-space: pre-wrap;">No se pudo generar código en C por una regla de tipos estáticos:\n\n${escaparHtml(targetObj.error.formatPlain())}</div>`;
        mappingInfoText.textContent = `Regla de tipos en C detectada en la línea ${targetObj.error.line}.`;
        return;
      }

      const lines = targetObj.code.split('\n');
      const t2l = (targetObj.lineMap && targetObj.lineMap.targetToLili) || {};
      let html = '';

      for (let i = 0; i < lines.length; i++) {
        const tLine = i + 1;
        const lLine = t2l[tLine] || '';
        html += `<div class="target-line" data-tline="${tLine}" data-lline="${lLine}">` +
          `<span class="target-line-num">${tLine}</span>` +
          `<span class="target-line-text">${escaparHtml(lines[i]) || ' '}</span>` +
          `</div>`;
      }

      translatedCodeEl.innerHTML = html;
      actualizarResaltadoTraduccion(false);
    }

    function actualizarResaltadoTraduccion(autoScroll = true) {
      if (!lastCompilation || !lastCompilation.ok) return;
      const targetObj = lastCompilation.targets[activeLang];
      if (!targetObj || targetObj.error) return;

      const l2t = (targetObj.lineMap && targetObj.lineMap.liliToTarget) || {};
      const matchedTargetLines = new Set(l2t[activeLiliLine] || []);

      const rowEls = translatedCodeEl.querySelectorAll('.target-line');
      let firstMatchedEl = null;

      rowEls.forEach(el => {
        const tLine = Number(el.getAttribute('data-tline'));
        const isMatch = matchedTargetLines.has(tLine);
        el.classList.toggle('matched', isMatch);
        if (isMatch && !firstMatchedEl) firstMatchedEl = el;
      });

      if (matchedTargetLines.size > 0) {
        const arr = Array.from(matchedTargetLines);
        const rango = arr.length === 1 ? `línea ${arr[0]}` : `líneas ${arr[0]}–${arr[arr.length - 1]}`;
        mappingInfoText.textContent = `Correspondencia activa: Línea ${activeLiliLine} en Lili Code ↔ ${rango} en ${LANG_META[activeLang].label}`;
        if (autoScroll && firstMatchedEl) {
          const top = firstMatchedEl.offsetTop - translatedCodeEl.clientHeight / 2 + 24;
          translatedCodeEl.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      } else {
        mappingInfoText.textContent = `Línea ${activeLiliLine} (comentario o línea vacía) — haz clic en una instrucción para ver su traducción.`;
      }
    }

    // Clic sobre una línea traducida -> resalta la línea original en español
    translatedCodeEl.addEventListener('click', (ev) => {
      const row = ev.target.closest('.target-line');
      if (!row) return;
      const lLine = Number(row.getAttribute('data-lline'));
      if (lLine >= 1) {
        activeLiliLine = lLine;
        renderizarGutterYHighlights();
        actualizarResaltadoTraduccion(false);
        const approxTop = Math.max(0, (lLine - 4) * 22);
        editorEl.scrollTo({ top: approxTop, behavior: 'smooth' });
      }
    });

    gutterEl.addEventListener('click', (ev) => {
      const g = ev.target.closest('.gutter-line');
      if (!g) return;
      const ln = Number(g.getAttribute('data-line'));
      if (ln >= 1) irALineaEditor(ln);
    });

    // ========================================================================
    // 3. EJECUCIÓN EN WEB WORKER, TORTUGA, CONSOLA Y LILIDB
    // ========================================================================

    function escribirConsola(texto, clase = '') {
      const div = document.createElement('div');
      div.className = 'console-line' + (clase ? ' ' + clase : '');
      div.textContent = texto;
      consoleOutput.appendChild(div);
      consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    function limpiarConsolaUI() {
      consoleOutput.innerHTML = '';
    }

    function actualizarEstadoEjecucion(corriendo) {
      btnRun.disabled = corriendo;
      btnStop.disabled = !corriendo;
      if (!corriendo) {
        askBar.classList.add('hidden');
      }
    }

    function actualizarCoordenadasUI() {
      coordsLabel.textContent = `x: ${Math.round(turtle.x)}, y: ${Math.round(turtle.y)} | ${Math.round(((turtle.angleDeg % 360) + 360) % 360)}°`;
    }

    function ejecutarPrograma() {
      runner.stop();
      recompilarEnVivo();

      if (!lastCompilation || !lastCompilation.ok) {
        cambiarVistaMovil('editor');
        return;
      }

      // Ocultar advertencias exclusivas de C al ejecutar JS, pero mantener la pestaña limpia
      ocultarError();
      limpiarConsolaUI();
      turtle.reset();
      actualizarCoordenadasUI();
      activarSubTabDerecha('consola');
      cambiarVistaMovil('ejecucion');

      escribirConsola('🐾 Lili está ejecutando tu programa...', 'sys-msg');
      actualizarEstadoEjecucion(true);
      actualizarHumorLili('running', '🐾 Lili en acción...');

      runner.run({
        workerCode: lastCompilation.workerCode,
        dbSnapshot: db.getSnapshot(),
        onPrint(text) {
          escribirConsola(text);
        },
        onClearConsole() {
          limpiarConsolaUI();
        },
        onTurtleBatch(commands) {
          for (const item of commands) {
            turtle.applyCommand(item.cmd, item.args);
          }
          turtle.render();
          actualizarCoordenadasUI();
        },
        onDbMutation(mut) {
          if (mut.op === 'guardar') db.guardar(mut.tabla, mut.clave, mut.valor);
          else if (mut.op === 'borrar') db.borrar(mut.tabla, mut.clave);
          else if (mut.op === 'limpiar') db.limpiarTabla(mut.tabla);
        },
        onAsk(promptText) {
          activarSubTabDerecha('consola');
          askPromptLabel.textContent = promptText || 'Respuesta:';
          askInput.value = '';
          askBar.classList.remove('hidden');
          askInput.focus();
        },
        onError(errObj) {
          actualizarEstadoEjecucion(false);
          escribirConsola(`🐾 Lili se detuvo en la línea ${errObj.line}: ${errObj.title}`, 'err-msg');
          mostrarError(errObj);
        },
        onDone(stats) {
          actualizarEstadoEjecucion(false);
          actualizarHumorLili('happy', '🐾 ¡Muy bien!');
          escribirConsola(`✓ ¡Listo! Lili completó el programa (${stats.ms} ms).`, 'sys-msg');
        }
      });
    }

    function detenerPrograma() {
      if (runner.running) {
        runner.stop();
        actualizarEstadoEjecucion(false);
        actualizarHumorLili('happy', '🐾 Lili lista');
        escribirConsola('■ Ejecución detenida por el usuario.', 'sys-msg');
      }
    }

    function enviarRespuestaPreguntar() {
      const val = askInput.value;
      const pregunta = askPromptLabel.textContent;
      askBar.classList.add('hidden');
      escribirConsola(`${pregunta} ${val}`, 'ask-echo');
      runner.sendAnswer(val);
    }

    // ========================================================================
    // 4. INSPECTOR VISUAL DE BASE DE DATOS (LiliDB)
    // ========================================================================

    function renderizarInspectorDB() {
      const snap = db.getSnapshot();
      const tables = Object.keys(snap).sort();
      let totalRows = 0;
      for (const t of tables) totalRows += Object.keys(snap[t]).length;
      dbCountPill.textContent = String(totalRows);

      const prevSelected = dbTableSelect.value;
      dbTableSelect.innerHTML = '';

      if (tables.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = '(Sin tablas aún)';
        dbTableSelect.appendChild(opt);
        dbRowsContainer.innerHTML = `<div class="db-empty">Aún no hay tablas guardadas.<br>Ejecuta un ejemplo con <code>db_guardar("tabla", "clave", "valor")</code> o crea una tabla con el botón "+ Tabla".</div>`;
        return;
      }

      for (const t of tables) {
        const opt = document.createElement('option');
        opt.value = t;
        opt.textContent = `${t} (${Object.keys(snap[t]).length})`;
        dbTableSelect.appendChild(opt);
      }

      if (tables.includes(prevSelected)) {
        dbTableSelect.value = prevSelected;
      } else {
        dbTableSelect.value = tables[0];
      }

      renderizarFilasTablaActual();
    }

    function renderizarFilasTablaActual() {
      const snap = db.getSnapshot();
      const tName = dbTableSelect.value;
      if (!tName || !snap[tName]) {
        dbRowsContainer.innerHTML = '<div class="db-empty">Selecciona una tabla.</div>';
        return;
      }

      const rows = snap[tName];
      const keys = Object.keys(rows).sort();
      if (keys.length === 0) {
        dbRowsContainer.innerHTML = `<div class="db-empty">La tabla <strong>${escaparHtml(tName)}</strong> está vacía. Agrega un registro arriba o desde tu código.</div>`;
        return;
      }

      let html = `<table class="db-table"><thead><tr><th>Clave</th><th>Valor</th><th style="width:68px">Acción</th></tr></thead><tbody>`;
      for (const k of keys) {
        html += `<tr>` +
          `<td>${escaparHtml(k)}</td>` +
          `<td>${escaparHtml(rows[k])}</td>` +
          `<td><button class="btn btn-sm" data-del-key="${escaparAtributo(k)}">Borrar</button></td>` +
          `</tr>`;
      }
      html += `</tbody></table>`;
      dbRowsContainer.innerHTML = html;
    }

    db.onChange(() => renderizarInspectorDB());

    dbTableSelect.addEventListener('change', renderizarFilasTablaActual);

    btnDbNewTable.addEventListener('click', () => {
      const name = window.prompt('Nombre para la nueva tabla (ej. puntajes, mascotas):');
      if (name && name.trim()) {
        db.crearTabla(name.trim());
        dbTableSelect.value = name.trim();
        renderizarFilasTablaActual();
      }
    });

    btnDbAddRow.addEventListener('click', () => {
      let tName = dbTableSelect.value;
      if (!tName) {
        tName = 'datos';
        db.crearTabla(tName);
      }
      const k = dbKeyInput.value.trim();
      const v = dbValInput.value;
      if (!k) {
        dbKeyInput.focus();
        return;
      }
      db.guardar(tName, k, v);
      dbKeyInput.value = '';
      dbValInput.value = '';
      dbKeyInput.focus();
    });

    dbRowsContainer.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-del-key]');
      if (!btn) return;
      const k = btn.getAttribute('data-del-key');
      const tName = dbTableSelect.value;
      if (tName && k !== null) {
        db.borrar(tName, k);
      }
    });

    btnDbExport.addEventListener('click', () => {
      const json = JSON.stringify(db.getSnapshot(), null, 2);
      descargarArchivoTexto('lilidb_datos.json', json, 'application/json');
    });

    btnDbImport.addEventListener('click', () => dbImportInput.click());
    dbImportInput.addEventListener('change', () => {
      const file = dbImportInput.files && dbImportInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          db.replaceAll(parsed);
        } catch (_) {
          escribirConsola('No se pudo leer el archivo JSON de base de datos.', 'err-msg');
        }
      };
      reader.readAsText(file, 'UTF-8');
      dbImportInput.value = '';
    });

    btnDbClearAll.addEventListener('click', () => {
      if (window.confirm('¿Deseas vaciar todas las tablas de la base de datos local?')) {
        db.limpiarTodo();
      }
    });

    // ========================================================================
    // 5. GUARDAR / ABRIR ARCHIVOS .LILI, EXPORTAR TRADUCCIONES Y MODALES
    // ========================================================================

    function descargarArchivoTexto(filename, content, mime = 'text/plain;charset=utf-8') {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    btnSave.addEventListener('click', () => {
      const saveName = /\.lili$/i.test(currentFileName) ? currentFileName : `${currentFileName}.lili`;
      descargarArchivoTexto(saveName, editorEl.value);
    });

    btnOpen.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        currentFileName = /\.lili$/i.test(file.name) ? file.name : `${file.name.replace(/\.[^.]+$/, '')}.lili`;
        if (currentFileLabel) currentFileLabel.textContent = currentFileName;
        editorEl.value = String(reader.result || '');
        activeLiliLine = 1;
        recompilarEnVivo();
      };
      reader.readAsText(file, 'UTF-8');
      fileInput.value = '';
    });

    btnCopyTarget.addEventListener('click', () => {
      if (!lastCompilation || !lastCompilation.ok) return;
      const t = lastCompilation.targets[activeLang];
      if (!t || !t.code) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t.code).then(() => {
          const orig = btnCopyTarget.textContent;
          btnCopyTarget.textContent = '¡Copiado!';
          setTimeout(() => { btnCopyTarget.textContent = orig; }, 1200);
        });
      }
    });

    btnDownloadTarget.addEventListener('click', () => {
      if (!lastCompilation || !lastCompilation.ok) return;
      const t = lastCompilation.targets[activeLang];
      if (!t || !t.code) return;
      descargarArchivoTexto(LANG_META[activeLang].filename, t.code);
    });

    // Modal de Ejemplos y Proyectos
    function poblarModalEjemplos() {
      const grupos = {};
      for (const ex of EXAMPLES_CATALOG) {
        if (!grupos[ex.group]) grupos[ex.group] = [];
        grupos[ex.group].push(ex);
      }

      let html = '';
      for (const [gName, items] of Object.entries(grupos)) {
        html += `<div><h4 class="examples-group-title">${escaparHtml(gName)}</h4><div class="examples-grid">`;
        for (const item of items) {
          html += `<button type="button" class="example-card" data-example-id="${escaparAtributo(item.id)}">` +
            `<span class="badge">${escaparHtml(item.badge)}</span>` +
            `<span class="example-card-title">${escaparHtml(item.title)}</span>` +
            `<span class="example-card-desc">${escaparHtml(item.description)}</span>` +
            `</button>`;
        }
        html += `</div></div>`;
      }
      examplesModalBody.innerHTML = html;
    }

    examplesModalBody.addEventListener('click', (ev) => {
      const card = ev.target.closest('[data-example-id]');
      if (!card) return;
      const id = card.getAttribute('data-example-id');
      const found = EXAMPLES_CATALOG.find(e => e.id === id);
      if (found) {
        detenerPrograma();
        editorEl.value = found.code;
        activeLiliLine = 1;
        examplesModal.classList.add('hidden');
        recompilarEnVivo();
        cambiarVistaMovil('editor');
      }
    });

    // Modal de Guía Rápida (generada desde el propio catálogo del compilador)
    function poblarModalGuia() {
      let rows = '';
      for (const b of BUILTINS_RAW) {
        const tipo = b.kind === 'funcion' ? 'Función (devuelve valor)' : (b.kind === 'tortuga' ? 'Lienzo (Lili)' : 'Procedimiento');
        rows += `<tr>` +
          `<td><code>${escaparHtml(b.example)}</code></td>` +
          `<td>${escaparHtml(tipo)}</td>` +
          `<td>${escaparHtml(b.description)}</td>` +
          `</tr>`;
      }

      docsModalBody.innerHTML = `
        <div>
          <h4 class="examples-group-title">Estructuras Fundamentales del Lenguaje</h4>
          <table class="docs-table">
            <thead><tr><th>Ejemplo en Lili Code</th><th>Para qué sirve</th></tr></thead>
            <tbody>
              <tr><td><code>importar "geometria"</code></td><td>Carga funciones y procedimientos de una librería estándar o un archivo <code>.lili</code> adjunto.</td></tr>
              <tr><td><code>mostrar "Hola " + nombre</code></td><td>Muestra un texto, número o cálculo en la consola.</td></tr>
              <tr><td><code>nombre = preguntar "¿Tu nombre?"</code></td><td>Hace una pregunta en consola y guarda lo que escriba el usuario.</td></tr>
              <tr><td><code>si puntos >= 10 ... sino ... fin</code></td><td>Toma decisiones. También puedes usar <code>sino si</code>, <code>y</code>, <code>o</code>, <code>no</code>.</td></tr>
              <tr><td><code>repetir 5 veces ... fin</code></td><td>Repite un bloque una cantidad fija de veces.</td></tr>
              <tr><td><code>mientras vidas > 0 ... fin</code></td><td>Repite el bloque mientras la condición siga siendo <code>verdadero</code>.</td></tr>
              <tr><td><code>procedimiento dibujar(lado) ... fin</code></td><td>Crea una instrucción propia que ejecuta acciones (equivale a <code>void</code> en C).</td></tr>
              <tr><td><code>función doble(x) ... devolver x * 2 ... fin</code></td><td>Crea una función propia que calcula y devuelve un resultado.</td></tr>
            </tbody>
          </table>
        </div>
        <div>
          <h4 class="examples-group-title">Funciones, Acciones de Lili y Base de Datos Preestablecidas</h4>
          <table class="docs-table">
            <thead><tr><th>Uso</th><th>Tipo</th><th>Explicación</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
    }

    // ========================================================================
    // 6. EVENTOS GENERALES DE INTERFAZ Y NAVEGACIÓN RESPONSIVA
    // ========================================================================

    function activarSubTabDerecha(tab) {
      const esConsola = tab === 'consola';
      tabConsoleBtn.classList.toggle('active', esConsola);
      tabDbBtn.classList.toggle('active', !esConsola);
      consoleView.classList.toggle('hidden', !esConsola);
      dbView.classList.toggle('hidden', esConsola);
    }

    function cambiarVistaMovil(vista) {
      workspaceEl.setAttribute('data-mobile-view', vista);
      document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-mview') === vista);
      });
      if (vista === 'ejecucion') {
        setTimeout(() => turtle.resizeToContainer(), 30);
      }
    }

    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => cambiarVistaMovil(btn.getAttribute('data-mview')));
    });

    tabConsoleBtn.addEventListener('click', () => activarSubTabDerecha('consola'));
    tabDbBtn.addEventListener('click', () => activarSubTabDerecha('db'));

    langTabsContainer.addEventListener('click', (ev) => {
      const btn = ev.target.closest('[data-lang]');
      if (!btn) return;
      activeLang = btn.getAttribute('data-lang');
      recompilarEnVivo();
    });

    // Barra rápida de inserción de plantillas
    document.getElementById('quickSnippets').addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-snippet]');
      if (!chip) return;
      const snippet = chip.getAttribute('data-snippet').replace(/\\n/g, '\n');
      const start = editorEl.selectionStart || 0;
      const end = editorEl.selectionEnd || 0;
      const before = editorEl.value.slice(0, start);
      const after = editorEl.value.slice(end);
      const prefix = (before.length > 0 && !before.endsWith('\n') && snippet.includes('\n')) ? '\n' : '';
      editorEl.value = before + prefix + snippet + after;
      const newPos = start + prefix.length + snippet.length;
      editorEl.focus();
      editorEl.setSelectionRange(newPos, newPos);
      activeLiliLine = obtenerLineaDelCursor();
      recompilarEnVivo();
    });

    // Eventos del editor
    editorEl.addEventListener('input', () => {
      activeLiliLine = obtenerLineaDelCursor();
      renderizarGutterYHighlights();
      clearTimeout(compileDebounceTimer);
      compileDebounceTimer = setTimeout(recompilarEnVivo, 140);
    });

    editorEl.addEventListener('scroll', sincronizarScrollEditor);

    const actualizarCursorHandler = () => {
      const nueva = obtenerLineaDelCursor();
      if (nueva !== activeLiliLine) {
        activeLiliLine = nueva;
        renderizarGutterYHighlights();
        actualizarResaltadoTraduccion(true);
      }
    };
    editorEl.addEventListener('click', actualizarCursorHandler);
    editorEl.addEventListener('keyup', actualizarCursorHandler);

    editorEl.addEventListener('keydown', (ev) => {
      // Ctrl+Enter o Cmd+Enter ejecuta de inmediato
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
        ev.preventDefault();
        ejecutarPrograma();
        return;
      }
      // Tab inserta 2 espacios amigables
      if (ev.key === 'Tab') {
        ev.preventDefault();
        const s = editorEl.selectionStart;
        const e = editorEl.selectionEnd;
        editorEl.value = editorEl.value.slice(0, s) + '  ' + editorEl.value.slice(e);
        editorEl.selectionStart = editorEl.selectionEnd = s + 2;
        recompilarEnVivo();
      }
    });

    btnRun.addEventListener('click', ejecutarPrograma);
    btnStop.addEventListener('click', detenerPrograma);
    btnClearConsole.addEventListener('click', limpiarConsolaUI);

    btnSendAsk.addEventListener('click', enviarRespuestaPreguntar);
    askInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        enviarRespuestaPreguntar();
      }
    });

    btnToggleGrid.addEventListener('click', () => {
      turtle.setGrid(!turtle.showGrid);
      btnToggleGrid.textContent = turtle.showGrid ? 'Cuadrícula: Sí' : 'Cuadrícula: No';
    });

    btnClearCanvas.addEventListener('click', () => {
      turtle.reset();
      actualizarCoordenadasUI();
    });

    btnExamples.addEventListener('click', () => examplesModal.classList.remove('hidden'));
    btnCloseExamples.addEventListener('click', () => examplesModal.classList.add('hidden'));
    examplesModal.addEventListener('click', (ev) => {
      if (ev.target === examplesModal) examplesModal.classList.add('hidden');
    });

    btnDocs.addEventListener('click', () => docsModal.classList.remove('hidden'));
    btnCloseDocs.addEventListener('click', () => docsModal.classList.add('hidden'));
    docsModal.addEventListener('click', (ev) => {
      if (ev.target === docsModal) docsModal.classList.add('hidden');
    });

    // ========================================================================
    // 7. GESTOR DE LIBRERÍAS (.LILI) Y EXPORTADOR HTML / REPRODUCTOR
    // ========================================================================

    function insertarImportEnEditor(libName) {
      const cleanId = String(libName).replace(/\.lili$/i, '');
      const lineaImport = `importar "${cleanId}"`;
      if (editorEl.value.includes(lineaImport) || editorEl.value.includes(`importar "${libName}"`)) {
        return;
      }
      editorEl.value = `${lineaImport}\n${editorEl.value}`;
      activeLiliLine = 1;
      recompilarEnVivo();
    }

    function renderizarModalLibrerias() {
      if (!customLibsContainer || !stdLibsContainer) return;

      // 1. Librerías propias adjuntas por el usuario
      if (libsState.custom.length === 0) {
        customLibsContainer.innerHTML = `<div class="db-empty" style="border:1px dashed var(--border);border-radius:8px;">Aún no has adjuntado archivos de librería propios.<br>Usa <strong>+ Cargar archivo .lili</strong> para subir tus funciones reutilizables.</div>`;
      } else {
        let cHtml = '';
        libsState.custom.forEach((lib, idx) => {
          const isOn = lib.enabled !== false;
          cHtml += `
            <div class="lib-item-card" data-custom-idx="${idx}">
              <div class="lib-item-top">
                <div>
                  <div class="lib-item-name">📄 ${escaparHtml(lib.name)}</div>
                  <div class="lib-item-desc">${isOn ? '✓ Adjunta y activa en el proyecto' : 'Inactiva'}</div>
                </div>
                <div class="lib-item-actions">
                  <button type="button" class="btn btn-sm ${isOn ? 'btn-primary' : ''}" data-lib-act="toggle-custom" data-idx="${idx}">${isOn ? 'Activa' : 'Activar'}</button>
                  <button type="button" class="btn btn-sm" data-lib-act="insert-custom" data-idx="${idx}">Insertar importar</button>
                  <button type="button" class="btn btn-sm" data-lib-act="edit-custom" data-idx="${idx}">Editar código</button>
                  <button type="button" class="btn btn-sm" data-lib-act="download-custom" data-idx="${idx}">Descargar .lili</button>
                  <button type="button" class="btn btn-sm" data-lib-act="remove-custom" data-idx="${idx}">Quitar</button>
                </div>
              </div>
              <textarea class="lib-code-editor hidden" data-lib-editor="${idx}" spellcheck="false">${escaparHtml(lib.code)}</textarea>
            </div>`;
        });
        customLibsContainer.innerHTML = cHtml;
      }

      // 2. Librerías estándar incluidas
      let sHtml = '';
      for (const std of STANDARD_LIBRARIES) {
        const attached = Boolean(libsState.stdAttached[std.id]);
        sHtml += `
          <div class="lib-item-card">
            <div class="lib-item-top">
              <div style="max-width:460px;">
                <div class="lib-item-name">📦 ${escaparHtml(std.name)} — ${escaparHtml(std.title)}</div>
                <div class="lib-item-desc">${escaparHtml(std.description)}</div>
                <div class="lib-item-desc" style="font-family:var(--font-mono);color:#3730a3;margin-top:4px;">${escaparHtml(std.exportsSummary)}</div>
              </div>
              <div class="lib-item-actions">
                <button type="button" class="btn btn-primary btn-sm" data-std-insert="${escaparAtributo(std.id)}">+ Usar con importar</button>
                <button type="button" class="btn btn-sm" data-std-toggle="${escaparAtributo(std.id)}">${attached ? '✓ Adjunta siempre' : 'Adjuntar siempre'}</button>
                <button type="button" class="btn btn-sm" data-std-download="${escaparAtributo(std.id)}">Descargar .lili</button>
              </div>
            </div>
          </div>`;
      }
      stdLibsContainer.innerHTML = sHtml;
    }

    if (btnLibs && libsModal) {
      btnLibs.addEventListener('click', () => {
        renderizarModalLibrerias();
        libsModal.classList.remove('hidden');
      });
      btnCloseLibs.addEventListener('click', () => libsModal.classList.add('hidden'));
      libsModal.addEventListener('click', (ev) => {
        if (ev.target === libsModal) libsModal.classList.add('hidden');
      });

      btnUploadLib.addEventListener('click', () => libFileInput.click());
      libFileInput.addEventListener('change', async () => {
        const files = Array.from(libFileInput.files || []);
        for (const f of files) {
          const text = await f.text();
          const cleanName = /\.lili$/i.test(f.name) ? f.name : `${f.name.replace(/\.[^.]+$/, '')}.lili`;
          const existingIdx = libsState.custom.findIndex(x => x.name.toLowerCase() === cleanName.toLowerCase());
          if (existingIdx >= 0) {
            libsState.custom[existingIdx].code = text;
            libsState.custom[existingIdx].enabled = true;
          } else {
            libsState.custom.push({ name: cleanName, code: text, enabled: true });
          }
        }
        libFileInput.value = '';
        guardarEstadoLibrerias();
        renderizarModalLibrerias();
        recompilarEnVivo();
      });

      btnCreateLib.addEventListener('click', () => {
        const rawName = window.prompt('Nombre para tu librería (ej. utilidades.lili):', 'mi_libreria.lili');
        if (!rawName || !rawName.trim()) return;
        const cleanName = /\.lili$/i.test(rawName.trim()) ? rawName.trim() : `${rawName.trim()}.lili`;
        const starter = `// Librería personalizada: ${cleanName}\n\nfunción saludar_alumno(nombre)\n  devolver "¡Bienvenido/a " + nombre + "!"\nfin\n`;
        libsState.custom.push({ name: cleanName, code: starter, enabled: true });
        guardarEstadoLibrerias();
        renderizarModalLibrerias();
        recompilarEnVivo();
      });

      customLibsContainer.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-lib-act]');
        if (!btn) return;
        const act = btn.getAttribute('data-lib-act');
        const idx = Number(btn.getAttribute('data-idx'));
        const item = libsState.custom[idx];
        if (!item) return;

        if (act === 'toggle-custom') {
          item.enabled = !(item.enabled !== false);
          guardarEstadoLibrerias();
          renderizarModalLibrerias();
          recompilarEnVivo();
        } else if (act === 'insert-custom') {
          insertarImportEnEditor(item.name);
          libsModal.classList.add('hidden');
        } else if (act === 'edit-custom') {
          const area = customLibsContainer.querySelector(`textarea[data-lib-editor="${idx}"]`);
          if (area) area.classList.toggle('hidden');
        } else if (act === 'download-custom') {
          descargarArchivoTexto(item.name, item.code);
        } else if (act === 'remove-custom') {
          libsState.custom.splice(idx, 1);
          guardarEstadoLibrerias();
          renderizarModalLibrerias();
          recompilarEnVivo();
        }
      });

      customLibsContainer.addEventListener('input', (ev) => {
        const area = ev.target.closest('textarea[data-lib-editor]');
        if (!area) return;
        const idx = Number(area.getAttribute('data-lib-editor'));
        if (libsState.custom[idx]) {
          libsState.custom[idx].code = area.value;
          guardarEstadoLibrerias();
          clearTimeout(compileDebounceTimer);
          compileDebounceTimer = setTimeout(recompilarEnVivo, 180);
        }
      });

      stdLibsContainer.addEventListener('click', (ev) => {
        const ins = ev.target.closest('[data-std-insert]');
        if (ins) {
          insertarImportEnEditor(ins.getAttribute('data-std-insert'));
          libsModal.classList.add('hidden');
          return;
        }
        const tog = ev.target.closest('[data-std-toggle]');
        if (tog) {
          const id = tog.getAttribute('data-std-toggle');
          libsState.stdAttached[id] = !libsState.stdAttached[id];
          guardarEstadoLibrerias();
          renderizarModalLibrerias();
          recompilarEnVivo();
          return;
        }
        const dl = ev.target.closest('[data-std-download]');
        if (dl) {
          const id = dl.getAttribute('data-std-download');
          const found = STANDARD_LIBRARIES.find(s => s.id === id);
          if (found) descargarArchivoTexto(found.name, found.code);
        }
      });
    }

    // --- Modal de Ejecución Directa desde HTML y Plantilla para Estudiantes ---
    function obtenerUrlPorDefectoLiliJs() {
      try {
        const saved = localStorage.getItem(CDN_URL_STORAGE_KEY);
        if (saved && saved.trim()) return saved.trim();
      } catch (_) {}
      if (typeof window !== 'undefined' && /^https?:$/i.test(window.location.protocol)) {
        try {
          return new URL('lili.js', window.location.href).href;
        } catch (_) {}
      }
      return 'https://tu-hosting.com/lili.js';
    }

    function construirPlantillaHtmlMinima() {
      const cdnUrl = (cdnUrlInput && cdnUrlInput.value.trim()) || obtenerUrlPorDefectoLiliJs();
      const targetLiliFile = /\.lili$/i.test(currentFileName) ? currentFileName : `${currentFileName}.lili`;
      const activeCustomNames = libsState.custom.filter(c => c.enabled !== false).map(c => c.name);
      const libsAttr = activeCustomNames.length > 0 ? ` data-libs="${activeCustomNames.join(', ')}"` : '';
      return [
        '<!DOCTYPE html>',
        '<meta charset="UTF-8">',
        `<script src="${cdnUrl}" data-src="${targetLiliFile}"${libsAttr}></script>`
      ].join('\n');
    }

    function construirAppHtmlEmbebida() {
      const cdnUrl = (cdnUrlInput && cdnUrlInput.value.trim()) || obtenerUrlPorDefectoLiliJs();
      const activeCustom = libsState.custom.filter(c => c.enabled !== false);
      const safeScriptBody = (txt) => String(txt || '').replace(/<\/script>/gi, '<\\/script>');

      const parts = [
        '<!DOCTYPE html>',
        '<html lang="es">',
        '<head>',
        '  <meta charset="UTF-8" />',
        '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
        `  <title>Proyecto Lili Code — ${escaparHtml(currentFileName)}</title>`,
        `  <script src="${escaparAtributo(cdnUrl)}"></script>`,
        '</head>',
        '<body>'
      ];

      for (const lib of activeCustom) {
        parts.push(`  <script type="text/lili" data-library data-name="${escaparAtributo(lib.name)}">`);
        parts.push(safeScriptBody(lib.code));
        parts.push('  </script>');
      }

      parts.push(`  <script type="text/lili" data-name="${escaparAtributo(currentFileName)}">`);
      parts.push(safeScriptBody(editorEl.value));
      parts.push('  </script>');
      parts.push('</body>');
      parts.push('</html>');
      return parts.join('\n');
    }

    function actualizarVistaPreviaHtml() {
      if (!minimalHtmlPreview) return;
      minimalHtmlPreview.textContent = construirPlantillaHtmlMinima();
    }

    if (btnExportHtml && exportHtmlModal) {
      btnExportHtml.addEventListener('click', () => {
        if (!cdnUrlInput.value.trim()) {
          cdnUrlInput.value = obtenerUrlPorDefectoLiliJs();
        }
        actualizarVistaPreviaHtml();
        exportHtmlModal.classList.remove('hidden');
      });
      btnCloseExportHtml.addEventListener('click', () => exportHtmlModal.classList.add('hidden'));
      exportHtmlModal.addEventListener('click', (ev) => {
        if (ev.target === exportHtmlModal) exportHtmlModal.classList.add('hidden');
      });

      cdnUrlInput.addEventListener('input', () => {
        try { localStorage.setItem(CDN_URL_STORAGE_KEY, cdnUrlInput.value.trim()); } catch (_) {}
        actualizarVistaPreviaHtml();
      });

      btnDownloadMinimalHtml.addEventListener('click', () => {
        descargarArchivoTexto('index.html', construirPlantillaHtmlMinima(), 'text/html;charset=utf-8');
      });

      btnDownloadPureLili.addEventListener('click', () => {
        const saveName = /\.lili$/i.test(currentFileName) ? currentFileName : `${currentFileName}.lili`;
        descargarArchivoTexto(saveName, editorEl.value);
      });

      btnCopyMinimalHtml.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(construirPlantillaHtmlMinima()).then(() => {
            const orig = btnCopyMinimalHtml.textContent;
            btnCopyMinimalHtml.textContent = '¡Copiado!';
            setTimeout(() => { btnCopyMinimalHtml.textContent = orig; }, 1200);
          });
        }
      });

      btnDownloadEmbeddedHtml.addEventListener('click', () => {
        const appName = currentFileName.replace(/\.lili$/i, '') + '.html';
        descargarArchivoTexto(appName, construirAppHtmlEmbebida(), 'text/html;charset=utf-8');
      });

      btnOpenPlayerTab.addEventListener('click', () => {
        window.open('ejecutar.html', '_blank');
      });
    }

    window.addEventListener('resize', () => turtle.resizeToContainer());

    // Inicialización final
    cargarEstadoLibrerias();
    poblarModalEjemplos();
    poblarModalGuia();
    cargarCodigoInicial();
    renderizarInspectorDB();
    setTimeout(() => turtle.resizeToContainer(), 20);
    recompilarEnVivo();
    escribirConsola('Listo. Presiona "Ejecutar" (o Ctrl+Enter) para correr tu código.', 'sys-msg');
  }

  function escaparHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escaparAtributo(str) {
    return escaparHtml(str).replace(/"/g, '&quot;');
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', iniciarAplicacion);
    } else {
      iniciarAplicacion();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
