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
  const DRAFT_FILE_STORAGE_KEY = 'lilicode_draft_file_v1';
  const LIBS_STORAGE_KEY = 'lilicode_attached_libs_v1';
  const CDN_URL_STORAGE_KEY = 'lilicode_cdn_url_v1';
  const PANELS_STORAGE_KEY = 'lilicode_visible_panels_v1';

  const PANELS_META = [
    { id: 'editor', title: 'Editor de código', label: '📝 Editor de código', shortLabel: '📝 Editor', mview: 'editor' },
    { id: 'canvas', title: 'Lienzo de Lili', label: '🐾 Lienzo de Lili', shortLabel: '🐾 Lienzo de Lili', mview: 'ejecucion' },
    { id: 'console', title: 'Consola y Base de Datos', label: '💻 Consola y Base de Datos', shortLabel: '💻 Consola / BD', mview: 'ejecucion' },
    { id: 'translations', title: 'Traducciones', label: '🔄 Traducciones', shortLabel: '🔄 Traducciones', mview: 'traduccion' }
  ];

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
    const {
      VersionHistoryStore,
      normalizarCodigo,
      formatearFechaVersion,
      describirTipoVersion
    } = root.LiliCode.VersionControl;
    const {
      CommunityClient,
      formatearFechaCorta
    } = root.LiliCode.Community || {};
    const {
      encodePlaygroundPayload,
      decodePlaygroundPayload,
      buildPlaygroundUrl,
      extractShareFromLocation
    } = root.LiliCode.PlaygroundShare || {};
    const {
      EditorAssistController
    } = root.LiliCode.EditorAssist || {};
    const projectVersionMeta = root.LiliCode.Version || {
      VERSION: '1.2.0',
      BUILD_NUMBER: 3,
      CHANNEL: 'stable',
      RELEASE_DATE: '2026-12-31',
      RELEASES: []
    };

    // --- Elementos DOM ---
    const workspaceEl = document.getElementById('workspace');
    const colEditorEl = document.getElementById('colEditor');
    const colRightEl = document.getElementById('colRight');
    const stageTopEl = document.getElementById('stageTop');
    const panelEditorEl = document.getElementById('panelEditor');
    const panelCanvasEl = document.getElementById('panelCanvas');
    const panelConsoleEl = document.getElementById('panelConsole');
    const panelTranslationsEl = document.getElementById('panelTranslations');
    const windowsDropdown = document.getElementById('windowsDropdown');
    const btnWindowsMenu = document.getElementById('btnWindowsMenu');
    const windowsDropdownMenu = document.getElementById('windowsDropdownMenu');
    const windowsCountPill = document.getElementById('windowsCountPill');
    const btnShowAllPanels = document.getElementById('btnShowAllPanels');
    const hiddenPanelsBar = document.getElementById('hiddenPanelsBar');
    const hiddenPanelsChips = document.getElementById('hiddenPanelsChips');
    const btnRestoreAllBar = document.getElementById('btnRestoreAllBar');
    const liliBrandMascot = document.getElementById('liliBrandMascot');
    const liliMoodPill = document.getElementById('liliMoodPill');
    const btnProjectVersion = document.getElementById('btnProjectVersion');
    const currentFileLabel = document.getElementById('currentFileLabel');
    const editorVersionStatus = document.getElementById('editorVersionStatus');
    const btnUndo = document.getElementById('btnUndo');
    const btnRedo = document.getElementById('btnRedo');
    const btnQuickSnapshot = document.getElementById('btnQuickSnapshot');
    const editorEl = document.getElementById('codeEditor');
    const syntaxLayerEl = document.getElementById('editorSyntaxLayer');
    const autocompleteEl = document.getElementById('editorAutocomplete');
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
    const btnCourse = document.getElementById('btnCourse');
    const btnExamples = document.getElementById('btnExamples');
    const btnLibs = document.getElementById('btnLibs');
    const libsCountPill = document.getElementById('libsCountPill');
    const btnExportHtml = document.getElementById('btnExportHtml');
    const btnHistory = document.getElementById('btnHistory');
    const versionsCountPill = document.getElementById('versionsCountPill');
    const btnSave = document.getElementById('btnSave');
    const btnOpen = document.getElementById('btnOpen');
    const btnDocs = document.getElementById('btnDocs');
    const fileInput = document.getElementById('fileOpenInput');
    const libFileInput = document.getElementById('libFileOpenInput');
    const historyImportInput = document.getElementById('historyImportInput');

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

    const historyModal = document.getElementById('historyModal');
    const btnCloseHistory = document.getElementById('btnCloseHistory');
    const snapshotNoteInput = document.getElementById('snapshotNoteInput');
    const btnSaveSnapshotModal = document.getElementById('btnSaveSnapshotModal');
    const vcFileNameLabel = document.getElementById('vcFileNameLabel');
    const btnExportHistory = document.getElementById('btnExportHistory');
    const btnImportHistory = document.getElementById('btnImportHistory');
    const vcTimelineList = document.getElementById('vcTimelineList');
    const vcDetailHeader = document.getElementById('vcDetailHeader');
    const btnDiffPrev = document.getElementById('btnDiffPrev');
    const btnDiffCurrent = document.getElementById('btnDiffCurrent');
    const vcDiffSummary = document.getElementById('vcDiffSummary');
    const vcDiffCompareLabels = document.getElementById('vcDiffCompareLabels');
    const vcDiffViewer = document.getElementById('vcDiffViewer');

    const projectVersionModal = document.getElementById('projectVersionModal');
    const btnCloseProjectVersion = document.getElementById('btnCloseProjectVersion');
    const projectVersionModalBody = document.getElementById('projectVersionModalBody');

    const btnAbout = document.getElementById('btnAbout');
    const aboutModal = document.getElementById('aboutModal');
    const btnCloseAbout = document.getElementById('btnCloseAbout');
    const aboutModalBody = document.getElementById('aboutModalBody');

    // --- Elementos de Interfaz Simplificada, Tablón y Métricas ---
    const toolsDropdown = document.getElementById('toolsDropdown');
    const btnToolsMenu = document.getElementById('btnToolsMenu');
    const toolsDropdownMenu = document.getElementById('toolsDropdownMenu');
    const btnDownloadRuntime = document.getElementById('btnDownloadRuntime');
    const btnAdminMetrics = document.getElementById('btnAdminMetrics');
    const btnToggleSnippets = document.getElementById('btnToggleSnippets');
    const btnReportFromError = document.getElementById('btnReportFromError');

    const btnBoard = document.getElementById('btnBoard');
    const boardCountPill = document.getElementById('boardCountPill');
    const boardModal = document.getElementById('boardModal');
    const btnCloseBoard = document.getElementById('btnCloseBoard');
    const boardPublicStatsPill = document.getElementById('boardPublicStatsPill');
    const boardOfflineBanner = document.getElementById('boardOfflineBanner');
    const boardPostForm = document.getElementById('boardPostForm');
    const boardAuthorInput = document.getElementById('boardAuthorInput');
    const boardRoleSelect = document.getElementById('boardRoleSelect');
    const boardHoneypotInput = document.getElementById('boardHoneypotInput');
    const boardMessageInput = document.getElementById('boardMessageInput');
    const boardAttachCtxWrap = document.getElementById('boardAttachCtxWrap');
    const boardAttachCtxCheck = document.getElementById('boardAttachCtxCheck');
    const boardFormStatus = document.getElementById('boardFormStatus');
    const btnSubmitBoardPost = document.getElementById('btnSubmitBoardPost');
    const boardFilterTabs = document.getElementById('boardFilterTabs');
    const btnOpenAdminFromBoard = document.getElementById('btnOpenAdminFromBoard');
    const boardPostsList = document.getElementById('boardPostsList');

    const adminMetricsModal = document.getElementById('adminMetricsModal');
    const btnCloseAdminMetrics = document.getElementById('btnCloseAdminMetrics');
    const adminMetricsModalBody = document.getElementById('adminMetricsModalBody');

    // --- Elementos de Enlaces Compartibles (Playground) y PWA ---
    const btnShare = document.getElementById('btnShare');
    const shareModal = document.getElementById('shareModal');
    const btnCloseShare = document.getElementById('btnCloseShare');
    const shareAutoRunCheck = document.getElementById('shareAutoRunCheck');
    const shareUrlOutput = document.getElementById('shareUrlOutput');
    const btnCopyShareUrl = document.getElementById('btnCopyShareUrl');
    const btnMakeShortUrl = document.getElementById('btnMakeShortUrl');
    const btnOpenSharePreview = document.getElementById('btnOpenSharePreview');
    const shareStatusMsg = document.getElementById('shareStatusMsg');

    const btnInstallPwa = document.getElementById('btnInstallPwa');
    const pwaStatusPill = document.getElementById('pwaStatusPill');

    // --- Instancias de motor ---
    const db = new LiliDBEngine();
    const turtle = new TurtleCanvas(canvasEl);
    const runner = new WorkerRunner();
    const versionStore = new VersionHistoryStore();
    const community = CommunityClient ? new CommunityClient() : null;
    let editorAssist = null;
    let activeShareMode = 'editor';
    let currentShortSlug = '';
    let deferredInstallPrompt = null;

    // --- Estado de la UI ---
    let activeLang = 'js';
    let activeLiliLine = 1;
    let currentErrorLine = null;
    let lastCompilation = null;
    let compileDebounceTimer = null;
    let currentFileName = 'programa.lili';
    let selectedVersionId = null;
    let activeDiffMode = 'prev'; // 'prev' | 'current'
    let activeBoardKind = 'comentario';
    let activeBoardFilter = 'all';
    let replyingPostId = null;
    let panelsVisibility = {
      editor: true,
      canvas: true,
      console: true,
      translations: true
    };

    function contarVentanasVisibles() {
      let total = 0;
      for (const m of PANELS_META) {
        if (panelsVisibility[m.id]) total++;
      }
      return total;
    }

    function cargarEstadoVentanas() {
      try {
        const raw = localStorage.getItem(PANELS_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const next = {
            editor: parsed.editor !== false,
            canvas: parsed.canvas !== false,
            console: parsed.console !== false,
            translations: parsed.translations !== false
          };
          if (next.editor || next.canvas || next.console || next.translations) {
            panelsVisibility = next;
          }
        }
      } catch (_) {}
    }

    function guardarEstadoVentanas() {
      try {
        localStorage.setItem(PANELS_STORAGE_KEY, JSON.stringify(panelsVisibility));
      } catch (_) {}
    }

    function aplicarVisibilidadVentanasUI() {
      const visibleCount = contarVentanasVisibles();
      const rightVisibleCount =
        (panelsVisibility.canvas ? 1 : 0) +
        (panelsVisibility.console ? 1 : 0) +
        (panelsVisibility.translations ? 1 : 0);
      const stageTopVisibleCount =
        (panelsVisibility.canvas ? 1 : 0) +
        (panelsVisibility.console ? 1 : 0);

      if (panelEditorEl) panelEditorEl.classList.toggle('hidden', !panelsVisibility.editor);
      if (colEditorEl) colEditorEl.classList.toggle('hidden', !panelsVisibility.editor);

      if (panelCanvasEl) panelCanvasEl.classList.toggle('hidden', !panelsVisibility.canvas);
      if (panelConsoleEl) panelConsoleEl.classList.toggle('hidden', !panelsVisibility.console);
      if (panelTranslationsEl) panelTranslationsEl.classList.toggle('hidden', !panelsVisibility.translations);

      if (stageTopEl) {
        stageTopEl.classList.toggle('hidden', stageTopVisibleCount === 0);
        stageTopEl.classList.toggle('stage-top-single', stageTopVisibleCount === 1);
      }
      if (colRightEl) {
        colRightEl.classList.toggle('hidden', rightVisibleCount === 0);
      }
      if (workspaceEl) {
        workspaceEl.classList.toggle('workspace-single-col', !panelsVisibility.editor || rightVisibleCount === 0);
      }

      // Actualizar botones directos "−" en los encabezados de cada ventana
      document.querySelectorAll('[data-hide-panel]').forEach(btn => {
        const pid = btn.getAttribute('data-hide-panel');
        const meta = PANELS_META.find(m => m.id === pid);
        const isOnlyOne = Boolean(panelsVisibility[pid] && visibleCount <= 1);
        btn.disabled = isOnlyOne;
        btn.title = isOnlyOne
          ? 'Debe permanecer al menos una ventana visible'
          : `Ocultar ventana ${meta ? meta.title : ''}`.trim();
      });

      // Actualizar menú desplegable "Ventanas" en la barra superior
      if (windowsCountPill) {
        windowsCountPill.textContent = `${visibleCount}/${PANELS_META.length}`;
        windowsCountPill.classList.toggle('hidden', visibleCount === PANELS_META.length);
      }

      if (windowsDropdownMenu) {
        windowsDropdownMenu.querySelectorAll('[data-toggle-panel]').forEach(item => {
          const pid = item.getAttribute('data-toggle-panel');
          const isVis = Boolean(panelsVisibility[pid]);
          const isOnlyOne = isVis && visibleCount <= 1;
          item.setAttribute('aria-checked', isVis ? 'true' : 'false');
          item.disabled = isOnlyOne;
          const badge = item.querySelector('[data-panel-state]');
          if (badge) {
            badge.textContent = isVis ? 'Visible' : 'Oculta';
          }
        });
      }

      if (btnShowAllPanels) {
        btnShowAllPanels.disabled = visibleCount === PANELS_META.length;
      }

      // Actualizar barra rápida de restauración cuando hay ventanas ocultas
      if (hiddenPanelsBar && hiddenPanelsChips) {
        const hiddenList = PANELS_META.filter(m => !panelsVisibility[m.id]);
        if (hiddenList.length === 0) {
          hiddenPanelsBar.classList.add('hidden');
          hiddenPanelsChips.innerHTML = '';
        } else {
          hiddenPanelsChips.innerHTML = hiddenList.map(m =>
            `<button type="button" class="hidden-panel-chip" data-restore-panel="${escaparAtributo(m.id)}" title="Mostrar ventana ${escaparAtributo(m.title)}">` +
            `+ ${escaparHtml(m.shortLabel)}` +
            `</button>`
          ).join('');
          hiddenPanelsBar.classList.remove('hidden');
        }
      }

      // Sincronizar pestañas de vista móvil para no dejar una vista vacía
      const mobileAvailability = {
        editor: Boolean(panelsVisibility.editor),
        ejecucion: Boolean(panelsVisibility.canvas || panelsVisibility.console),
        traduccion: Boolean(panelsVisibility.translations)
      };
      document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
        const mv = btn.getAttribute('data-mview');
        if (mv && Object.prototype.hasOwnProperty.call(mobileAvailability, mv)) {
          btn.classList.toggle('hidden', !mobileAvailability[mv]);
        }
      });
      if (workspaceEl) {
        const curMobile = workspaceEl.getAttribute('data-mobile-view') || 'editor';
        if (!mobileAvailability[curMobile]) {
          const fallbackView = ['editor', 'ejecucion', 'traduccion'].find(v => mobileAvailability[v]) || 'editor';
          cambiarVistaMovil(fallbackView);
        }
      }

      if (panelsVisibility.canvas) {
        setTimeout(() => turtle.resizeToContainer(), 25);
      }
    }

    function establecerVisibilidadVentana(panelId, visible) {
      if (!Object.prototype.hasOwnProperty.call(panelsVisibility, panelId)) return false;
      const nextVis = Boolean(visible);
      if (!nextVis && panelsVisibility[panelId] && contarVentanasVisibles() <= 1) {
        return false;
      }
      panelsVisibility[panelId] = nextVis;
      guardarEstadoVentanas();
      aplicarVisibilidadVentanasUI();
      if (nextVis) {
        const meta = PANELS_META.find(m => m.id === panelId);
        if (meta && meta.mview) {
          cambiarVistaMovil(meta.mview);
        }
      }
      return true;
    }

    function alternarVisibilidadVentana(panelId) {
      if (!Object.prototype.hasOwnProperty.call(panelsVisibility, panelId)) return false;
      return establecerVisibilidadVentana(panelId, !panelsVisibility[panelId]);
    }

    function mostrarTodasLasVentanas() {
      panelsVisibility = {
        editor: true,
        canvas: true,
        console: true,
        translations: true
      };
      guardarEstadoVentanas();
      aplicarVisibilidadVentanasUI();
    }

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
          const savedFile = localStorage.getItem(DRAFT_FILE_STORAGE_KEY);
          if (savedFile && savedFile.trim().length > 0) {
            currentFileName = /\.lili$/i.test(savedFile.trim())
              ? savedFile.trim()
              : `${savedFile.trim()}.lili`;
            if (currentFileLabel) currentFileLabel.textContent = currentFileName;
          }
          editorEl.value = saved;
          return;
        }
      } catch (_) {}
      editorEl.value = EXAMPLES_CATALOG[0].code;
    }

    function guardarBorrador() {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, editorEl.value);
        localStorage.setItem(DRAFT_FILE_STORAGE_KEY, currentFileName);
      } catch (_) {}
    }

    function actualizarBotonesUndoRedo(snapshot) {
      const canU = snapshot ? Boolean(snapshot.canUndo) : Boolean(editorAssist && editorAssist.canUndo());
      const canR = snapshot ? Boolean(snapshot.canRedo) : Boolean(editorAssist && editorAssist.canRedo());
      if (btnUndo) btnUndo.disabled = !canU;
      if (btnRedo) btnRedo.disabled = !canR;
    }

    function reiniciarHistorialEdicion(codigo = editorEl.value) {
      if (editorAssist) {
        editorAssist.resetHistory(codigo, 0, 0);
      }
      actualizarBotonesUndoRedo();
    }

    function aplicarEdicionProgramatica(nuevoCodigo, selStart, selEnd = selStart) {
      if (editorAssist) {
        editorAssist.applyEdit(nuevoCodigo, selStart, selEnd, { atomic: true });
      } else {
        editorEl.value = nuevoCodigo;
        editorEl.setSelectionRange(selStart, selEnd);
      }
      activeLiliLine = obtenerLineaDelCursor();
      recompilarEnVivo();
      actualizarBotonesUndoRedo();
    }

    function ejecutarDeshacer() {
      if (!editorAssist || !editorAssist.undo()) return false;
      activeLiliLine = obtenerLineaDelCursor();
      recompilarEnVivo();
      actualizarBotonesUndoRedo();
      return true;
    }

    function ejecutarRehacer() {
      if (!editorAssist || !editorAssist.redo()) return false;
      activeLiliLine = obtenerLineaDelCursor();
      recompilarEnVivo();
      actualizarBotonesUndoRedo();
      return true;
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
      if (!panelsVisibility.editor) {
        establecerVisibilidadVentana('editor', true);
      }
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
      if (editorAssist) editorAssist.refreshSyntax();
      actualizarIndicadoresVersionUI();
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
      btnStop.classList.toggle('hidden', !corriendo);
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
      if (community) community.track('program_run', currentFileName);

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
          if (!panelsVisibility.console) {
            establecerVisibilidadVentana('console', true);
          }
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
          if (versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value)) {
            versionStore.guardarVersion(currentFileName, {
              code: editorEl.value,
              kind: 'auto',
              compileOk: true,
              message: 'Ejecución completada sin errores'
            });
          }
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

    function clasificarDescargaMetrica(filename) {
      const lower = String(filename || '').toLowerCase();
      if (lower.endsWith('.lili-historial.json')) {
        return { event: 'download_history', target: filename };
      }
      if (lower === 'lilidb_datos.json' || lower.endsWith('.json')) {
        return { event: 'download_db', target: filename };
      }
      if (lower.endsWith('.html') || lower.endsWith('.htm')) {
        return { event: 'download_html', target: filename };
      }
      if (lower.endsWith('.lili')) {
        return { event: 'download_lili', target: filename };
      }
      if (/\.(js|py|php|c)$/i.test(lower)) {
        return { event: 'download_target', target: activeLang || lower.split('.').pop() };
      }
      return { event: 'download_lili', target: filename };
    }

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

      if (community) {
        const meta = clasificarDescargaMetrica(filename);
        community.track(meta.event, meta.target);
      }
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
        if (versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value)) {
          versionStore.guardarVersion(currentFileName, {
            code: editorEl.value,
            kind: 'respaldo',
            compileOk: Boolean(lastCompilation && lastCompilation.ok),
            message: `Respaldo antes de abrir ${file.name}`
          });
        }
        currentFileName = /\.lili$/i.test(file.name) ? file.name : `${file.name.replace(/\.[^.]+$/, '')}.lili`;
        if (currentFileLabel) currentFileLabel.textContent = currentFileName;
        editorEl.value = String(reader.result || '');
        activeLiliLine = 1;
        versionStore.asegurarVersionInicial(currentFileName, editorEl.value, `Archivo cargado (${currentFileName})`);
        selectedVersionId = null;
        reiniciarHistorialEdicion(editorEl.value);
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
        const groupAttr = gName.toLowerCase().includes('curso') ? ' data-examples-group="curso"' : '';
        html += `<div${groupAttr}><h4 class="examples-group-title">${escaparHtml(gName)}</h4><div class="examples-grid">`;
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
        if (versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value)) {
          versionStore.guardarVersion(currentFileName, {
            code: editorEl.value,
            kind: 'respaldo',
            compileOk: Boolean(lastCompilation && lastCompilation.ok),
            message: `Respaldo antes de abrir ejemplo "${found.title}"`
          });
        }
        const targetExampleFile = found.fileName || `${found.id}.lili`;
        currentFileName = /\.lili$/i.test(targetExampleFile) ? targetExampleFile : `${targetExampleFile}.lili`;
        if (currentFileLabel) currentFileLabel.textContent = currentFileName;
        editorEl.value = found.code;
        activeLiliLine = 1;
        selectedVersionId = null;
        versionStore.cargarEjemplo(currentFileName, found.code, found.title);
        reiniciarHistorialEdicion(editorEl.value);
        examplesModal.classList.add('hidden');
        if (community) community.track('example_open', found.id);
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
      const nextLang = btn.getAttribute('data-lang');
      if (nextLang !== activeLang && community) {
        community.track('target_view', nextLang);
      }
      activeLang = nextLang;
      recompilarEnVivo();
    });

    if (btnToggleSnippets) {
      btnToggleSnippets.addEventListener('click', () => {
        const expanded = btnToggleSnippets.getAttribute('aria-expanded') === 'true';
        const next = !expanded;
        btnToggleSnippets.setAttribute('aria-expanded', next ? 'true' : 'false');
        btnToggleSnippets.textContent = next ? '− Menos bloques' : '+ Más bloques';
        document.querySelectorAll('.snippet-advanced').forEach(el => {
          el.classList.toggle('hidden', !next);
        });
      });
    }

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
      const nextVal = before + prefix + snippet + after;
      const newPos = start + prefix.length + snippet.length;
      editorEl.focus();
      aplicarEdicionProgramatica(nextVal, newPos, newPos);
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
      // Ctrl+S o Cmd+S guarda un punto de versión inmediato en el historial
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === 's' || ev.key === 'S')) {
        ev.preventDefault();
        guardarPuntoVersionRapido();
        return;
      }
      // Delegar autocompletado, sangría inteligente y cierre de paréntesis al asistente
      if (editorAssist && editorAssist.handleKeyDown(ev)) {
        return;
      }
      // Tab inserta 2 espacios amigables cuando no hay autocompletado abierto
      if (ev.key === 'Tab') {
        ev.preventDefault();
        const s = editorEl.selectionStart;
        const e = editorEl.selectionEnd;
        const nextVal = editorEl.value.slice(0, s) + '  ' + editorEl.value.slice(e);
        aplicarEdicionProgramatica(nextVal, s + 2, s + 2);
      }
    });

    if (btnUndo) {
      btnUndo.addEventListener('click', () => ejecutarDeshacer());
    }
    if (btnRedo) {
      btnRedo.addEventListener('click', () => ejecutarRehacer());
    }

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

    if (btnCourse) {
      btnCourse.addEventListener('click', () => {
        examplesModal.classList.remove('hidden');
        const cursoSection = examplesModalBody.querySelector('[data-examples-group="curso"]');
        if (cursoSection && typeof cursoSection.scrollIntoView === 'function') {
          setTimeout(() => cursoSection.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
        }
      });
    }
    btnExamples.addEventListener('click', () => examplesModal.classList.remove('hidden'));
    btnCloseExamples.addEventListener('click', () => examplesModal.classList.add('hidden'));
    examplesModal.addEventListener('click', (ev) => {
      if (ev.target === examplesModal) examplesModal.classList.add('hidden');
    });

    btnDocs.addEventListener('click', () => {
      if (community) community.track('docs_open');
      docsModal.classList.remove('hidden');
    });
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
      const nextVal = `${lineaImport}\n${editorEl.value}`;
      aplicarEdicionProgramatica(nextVal, 0, lineaImport.length);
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

    // ========================================================================
    // 8. CONTROL DE CAMBIOS Y VERSIONES (.LILI) + VISOR DE VERSIÓN DEL PROYECTO
    // ========================================================================

    function actualizarIndicadoresVersionUI() {
      const versiones = versionStore.listarVersiones(currentFileName);
      if (versionsCountPill) {
        versionsCountPill.textContent = String(versiones.length);
      }

      if (editorVersionStatus) {
        const activeVer = versionStore.obtenerVersionActiva
          ? versionStore.obtenerVersionActiva(currentFileName)
          : versionStore.obtenerUltimaVersion(currentFileName);
        const dirty = versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value);
        editorVersionStatus.setAttribute('data-dirty', dirty ? 'true' : 'false');
        if (!activeVer) {
          if (!dirty && versiones.length > 0) {
            editorVersionStatus.textContent = 'Base • Guardado';
          } else {
            editorVersionStatus.textContent = dirty ? '● Sin versión aún' : 'v0';
          }
        } else if (dirty) {
          editorVersionStatus.textContent = `${activeVer.label}* • Sin guardar`;
        } else {
          editorVersionStatus.textContent = `${activeVer.label} • Guardado`;
        }
      }

      if (historyModal && !historyModal.classList.contains('hidden')) {
        renderizarModalHistorial();
      }
    }

    versionStore.onChange(() => actualizarIndicadoresVersionUI());

    function notificarVersionGuardada(label) {
      actualizarHumorLili('happy', `🐾 Guardado en ${label}`);
      if (btnQuickSnapshot) {
        const orig = btnQuickSnapshot.textContent;
        btnQuickSnapshot.textContent = `✓ Guardado (${label})`;
        setTimeout(() => { btnQuickSnapshot.textContent = orig; }, 1400);
      }
    }

    function guardarPuntoVersionRapido(customNote = '') {
      const res = versionStore.guardarVersion(currentFileName, {
        code: editorEl.value,
        kind: 'manual',
        compileOk: Boolean(lastCompilation && lastCompilation.ok),
        message: customNote
      });
      if (res.version) {
        selectedVersionId = res.version.id;
      }
      if (res.created || res.updated) {
        notificarVersionGuardada(res.version.label);
        escribirConsola(`📌 Punto de versión ${res.version.label} guardado: ${res.version.message}`, 'sys-msg');
      } else if (historyModal) {
        abrirModalHistorial();
      }
      actualizarIndicadoresVersionUI();
      return res;
    }

    function abrirModalHistorial() {
      if (!historyModal) return;
      versionStore.asegurarVersionInicial(currentFileName, editorEl.value, 'Versión inicial del programa');
      const lista = versionStore.listarVersiones(currentFileName);
      if (!selectedVersionId || !lista.some(v => v.id === selectedVersionId)) {
        selectedVersionId = lista.length > 0 ? lista[0].id : null;
      }
      renderizarModalHistorial();
      historyModal.classList.remove('hidden');
    }

    function renderizarModalHistorial() {
      if (!vcTimelineList || !vcDetailHeader || !vcDiffViewer) return;
      if (vcFileNameLabel) vcFileNameLabel.textContent = currentFileName;

      const versiones = versionStore.listarVersiones(currentFileName);
      const normEditor = normalizarCodigo(editorEl.value);

      if (versiones.length === 0) {
        vcTimelineList.innerHTML = `<div class="db-empty">Aún no hay puntos de versión para <strong>${escaparHtml(currentFileName)}</strong>.<br>Escribe una descripción arriba y presiona <strong>Guardar nueva versión</strong>.</div>`;
        vcDetailHeader.innerHTML = '';
        vcDiffSummary.innerHTML = '';
        vcDiffCompareLabels.innerHTML = '';
        vcDiffViewer.innerHTML = `<div class="db-empty" style="color:#94a3b8;">Guarda tu primera versión para activar el comparador de diferencias.</div>`;
        return;
      }

      if (!selectedVersionId || !versiones.some(v => v.id === selectedVersionId)) {
        selectedVersionId = versiones[0].id;
      }

      let listHtml = '';
      for (const v of versiones) {
        const isSelected = v.id === selectedVersionId;
        const isCurrentMatch = v.code === normEditor;
        const tipoMeta = describirTipoVersion(v.kind);
        const addCount = (v.statsFromPrev && v.statsFromPrev.added) || 0;
        const remCount = (v.statsFromPrev && v.statsFromPrev.removed) || 0;

        listHtml += `
          <button type="button" class="vc-item ${isSelected ? 'active' : ''}" data-ver-id="${escaparAtributo(v.id)}">
            <div class="vc-item-top">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <span class="vc-ver-tag">${escaparHtml(v.label)}</span>
                <span class="vc-kind-badge" data-kind="${escaparAtributo(v.kind)}">${escaparHtml(tipoMeta.badge)}</span>
                ${isCurrentMatch ? '<span class="vc-current-pill">En editor</span>' : ''}
              </div>
              <span class="vc-item-time">${escaparHtml(formatearFechaVersion(v.createdAt))}</span>
            </div>
            <div class="vc-item-msg">${escaparHtml(v.message)}</div>
            <div class="vc-item-stats">
              <span class="vc-stat-lines">${v.lineCount} ${v.lineCount === 1 ? 'línea' : 'líneas'}</span>
              <span class="vc-stat-add">+${addCount}</span>
              <span class="vc-stat-rem">-${remCount}</span>
            </div>
          </button>`;
      }
      vcTimelineList.innerHTML = listHtml;

      const sel = versionStore.obtenerVersion(currentFileName, selectedVersionId);
      if (!sel) return;

      const esIgualAlEditor = sel.code === normEditor;
      const tipoSel = describirTipoVersion(sel.kind);

      vcDetailHeader.innerHTML = `
        <div class="vc-detail-title-group">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong class="vc-detail-ver">${escaparHtml(sel.label)}</strong>
            <span class="vc-kind-badge" data-kind="${escaparAtributo(sel.kind)}">${escaparHtml(tipoSel.badge)}</span>
            <span class="vc-item-time">${escaparHtml(formatearFechaVersion(sel.createdAt))}</span>
          </div>
          <div class="vc-detail-msg">${escaparHtml(sel.message)}</div>
        </div>
        <div class="vc-detail-actions">
          <button type="button" class="btn btn-sm" data-vc-act="rename" title="Editar la descripción de esta versión">✏️ Editar nota</button>
          <button type="button" class="btn btn-primary btn-sm" data-vc-act="restore" ${esIgualAlEditor ? 'disabled title="Esta versión ya está activa en el editor"' : ''}>
            ${esIgualAlEditor ? '✓ Activa en el editor' : `⏪ Restaurar ${escaparHtml(sel.label)}`}
          </button>
          <button type="button" class="btn btn-sm" data-vc-act="download">⬇ Descargar .lili</button>
          ${versiones.length > 1 ? '<button type="button" class="btn btn-sm" data-vc-act="delete" title="Eliminar esta versión del historial">🗑</button>' : ''}
        </div>
      `;

      btnDiffPrev.classList.toggle('active', activeDiffMode === 'prev');
      btnDiffCurrent.classList.toggle('active', activeDiffMode === 'current');

      const comparison = activeDiffMode === 'current'
        ? versionStore.compararConActual(currentFileName, sel.id, editorEl.value)
        : versionStore.compararConAnterior(currentFileName, sel.id);

      if (!comparison) return;

      const { diff, baseLabel, targetLabel } = comparison;
      vcDiffSummary.innerHTML =
        `<span class="vc-stat-add">+${diff.stats.added} ${diff.stats.added === 1 ? 'agregada' : 'agregadas'}</span>` +
        `<span class="vc-stat-rem">-${diff.stats.removed} ${diff.stats.removed === 1 ? 'eliminada' : 'eliminadas'}</span>` +
        `<span class="vc-stat-lines">${diff.stats.unchanged} sin cambios</span>`;

      vcDiffCompareLabels.innerHTML =
        `<span>Base: <strong>${escaparHtml(baseLabel)}</strong></span>` +
        `<span>→</span>` +
        `<span>Comparado: <strong>${escaparHtml(targetLabel)}</strong></span>`;

      if (!diff.stats.hasChanges && activeDiffMode === 'current') {
        vcDiffViewer.innerHTML = `<div class="vc-diff-identical">✓ El código actual en tu editor es idéntico a <strong>${escaparHtml(sel.label)}</strong> (${sel.lineCount} líneas).</div>`;
        return;
      }

      let diffHtml = '';
      for (const row of diff.rows) {
        const cls = row.type === 'add' ? 'diff-add' : (row.type === 'remove' ? 'diff-remove' : 'diff-same');
        const sign = row.type === 'add' ? '+' : (row.type === 'remove' ? '−' : ' ');
        const oldNum = row.oldLine !== null ? String(row.oldLine) : '';
        const newNum = row.newLine !== null ? String(row.newLine) : '';
        diffHtml += `<div class="vc-diff-row ${cls}">` +
          `<span class="vc-diff-num">${oldNum}</span>` +
          `<span class="vc-diff-num">${newNum}</span>` +
          `<span class="vc-diff-sign">${sign}</span>` +
          `<span class="vc-diff-code">${escaparHtml(row.text) || ' '}</span>` +
          `</div>`;
      }
      vcDiffViewer.innerHTML = diffHtml || '<div class="vc-diff-identical">(Archivo vacío)</div>';
    }

    if (btnQuickSnapshot) {
      btnQuickSnapshot.addEventListener('click', () => guardarPuntoVersionRapido());
    }
    if (editorVersionStatus) {
      editorVersionStatus.addEventListener('click', abrirModalHistorial);
    }
    if (btnHistory && historyModal) {
      btnHistory.addEventListener('click', abrirModalHistorial);
      btnCloseHistory.addEventListener('click', () => historyModal.classList.add('hidden'));
      historyModal.addEventListener('click', (ev) => {
        if (ev.target === historyModal) historyModal.classList.add('hidden');
      });

      const crearDesdeModal = () => {
        const note = snapshotNoteInput ? snapshotNoteInput.value.trim() : '';
        const res = versionStore.guardarVersion(currentFileName, {
          code: editorEl.value,
          kind: 'manual',
          compileOk: Boolean(lastCompilation && lastCompilation.ok),
          message: note || 'Punto de guardado manual',
          force: note.length > 0 && !versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value) ? false : false
        });
        if (snapshotNoteInput) snapshotNoteInput.value = '';
        if (res.version) {
          selectedVersionId = res.version.id;
          notificarVersionGuardada(res.version.label);
        }
        renderizarModalHistorial();
      };

      btnSaveSnapshotModal.addEventListener('click', crearDesdeModal);
      snapshotNoteInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          crearDesdeModal();
        }
      });

      vcTimelineList.addEventListener('click', (ev) => {
        const item = ev.target.closest('[data-ver-id]');
        if (!item) return;
        selectedVersionId = item.getAttribute('data-ver-id');
        renderizarModalHistorial();
      });

      btnDiffPrev.addEventListener('click', () => {
        activeDiffMode = 'prev';
        renderizarModalHistorial();
      });
      btnDiffCurrent.addEventListener('click', () => {
        activeDiffMode = 'current';
        renderizarModalHistorial();
      });

      vcDetailHeader.addEventListener('click', (ev) => {
        const btn = ev.target.closest('[data-vc-act]');
        if (!btn || !selectedVersionId) return;
        const act = btn.getAttribute('data-vc-act');
        const sel = versionStore.obtenerVersion(currentFileName, selectedVersionId);
        if (!sel) return;

        if (act === 'restore') {
          detenerPrograma();
          const prep = versionStore.prepararRestauracion(currentFileName, sel.id, editorEl.value);
          if (!prep) return;
          aplicarEdicionProgramatica(prep.target.code, 0, 0);
          const msgBackup = prep.backupCreated && prep.backupVersion
            ? ` (tu código anterior se guardó automáticamente en ${prep.backupVersion.label})`
            : '';
          escribirConsola(`⏪ Restaurada la versión ${prep.target.label}: "${prep.target.message}"${msgBackup}.`, 'sys-msg');
          actualizarHumorLili('happy', `🐾 Restaurada ${prep.target.label}`);
          historyModal.classList.add('hidden');
          cambiarVistaMovil('editor');
        } else if (act === 'rename') {
          const nuevaNota = window.prompt(`Descripción para ${sel.label}:`, sel.message);
          if (nuevaNota && nuevaNota.trim()) {
            versionStore.actualizarNotaVersion(currentFileName, sel.id, nuevaNota.trim());
            renderizarModalHistorial();
          }
        } else if (act === 'download') {
          const base = currentFileName.replace(/\.lili$/i, '');
          descargarArchivoTexto(`${base}_${sel.label}.lili`, sel.code);
        } else if (act === 'delete') {
          versionStore.eliminarVersion(currentFileName, sel.id);
          const restantes = versionStore.listarVersiones(currentFileName);
          selectedVersionId = restantes.length > 0 ? restantes[0].id : null;
          renderizarModalHistorial();
        }
      });

      btnExportHistory.addEventListener('click', () => {
        const base = currentFileName.replace(/\.lili$/i, '');
        const json = versionStore.exportarHistorialJSON(currentFileName);
        descargarArchivoTexto(`${base}.lili-historial.json`, json, 'application/json');
      });

      btnImportHistory.addEventListener('click', () => historyImportInput.click());
      historyImportInput.addEventListener('change', () => {
        const file = historyImportInput.files && historyImportInput.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const imported = versionStore.importarHistorialJSON(String(reader.result || ''), currentFileName);
            const lista = versionStore.listarVersiones(currentFileName);
            selectedVersionId = lista.length > 0 ? lista[0].id : null;
            renderizarModalHistorial();
            escribirConsola(`✓ Historial importado (${imported.count} versiones para ${imported.fileName}).`, 'sys-msg');
          } catch (err) {
            escribirConsola(`No se pudo importar el historial: ${err.message}`, 'err-msg');
          }
        };
        reader.readAsText(file, 'UTF-8');
        historyImportInput.value = '';
      });
    }

    // Atajos globales fuera del textarea (Ctrl+S guarda versión; Ctrl+Z / Ctrl+Y deshace o rehace en el editor si no hay otro campo activo)
    window.addEventListener('keydown', (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey) {
        const keyLower = String(ev.key || '').toLowerCase();
        if (keyLower === 's') {
          ev.preventDefault();
          if (document.activeElement !== editorEl) {
            guardarPuntoVersionRapido();
          }
          return;
        }
        const activeTag = document.activeElement && document.activeElement.tagName
          ? document.activeElement.tagName.toLowerCase()
          : '';
        const isOtherEditable =
          document.activeElement !== editorEl &&
          (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || (document.activeElement && document.activeElement.isContentEditable));
        const anyModalOpen = Boolean(document.querySelector('.modal-backdrop:not(.hidden)'));

        if (document.activeElement !== editorEl && !isOtherEditable && !anyModalOpen) {
          if (keyLower === 'z' && !ev.shiftKey) {
            ev.preventDefault();
            ejecutarDeshacer();
          } else if ((keyLower === 'z' && ev.shiftKey) || (keyLower === 'y' && !ev.shiftKey)) {
            ev.preventDefault();
            ejecutarRehacer();
          }
        }
      }
    });

    // --- Visor de Versión SemVer y Notas de Lanzamiento de Lili Code ---
    function poblarModalVersionProyecto() {
      if (btnProjectVersion) {
        btnProjectVersion.textContent = `v${projectVersionMeta.VERSION}`;
      }
      if (!projectVersionModalBody) return;

      const releases = Array.isArray(projectVersionMeta.RELEASES) ? projectVersionMeta.RELEASES : [];
      let relHtml = '';
      for (const rel of releases) {
        const scopeBadge = rel.scope === 'major'
          ? 'MAJOR • Cambio Mayor'
          : (rel.scope === 'minor' ? 'MINOR • Nueva Funcionalidad' : (rel.scope === 'prerelease' ? 'PRE-RELEASE' : 'PATCH • Corrección'));
        const items = Array.isArray(rel.highlights)
          ? rel.highlights.map(h => `<li>${escaparHtml(h)}</li>`).join('')
          : '';
        relHtml += `
          <div class="release-card">
            <div class="release-card-head">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="vc-ver-tag">v${escaparHtml(rel.version)}</span>
                <span class="badge">${escaparHtml(scopeBadge)}</span>
                ${rel.buildNumber ? `<span class="release-build-tag">build +${escaparHtml(String(rel.buildNumber))}</span>` : ''}
              </div>
              <span class="vc-item-time">${escaparHtml(rel.date || '')}</span>
            </div>
            <div class="release-card-title">${escaparHtml(rel.title || '')}</div>
            <ul class="release-highlights">${items}</ul>
          </div>`;
      }

      projectVersionModalBody.innerHTML = `
        <div class="lib-help-banner">
          <strong>Versión activa:</strong> <code>v${escaparHtml(projectVersionMeta.VERSION)}</code>
          (compilación <code>+${escaparHtml(String(projectVersionMeta.BUILD_NUMBER || 1))}</code> • canal <code>${escaparHtml(projectVersionMeta.CHANNEL || 'stable')}</code>).<br>
          Lili Code sigue <strong>Versionado Semántico (SemVer: MAJOR.MINOR.PATCH)</strong>:
          <code>MAJOR</code> para cambios mayores incompatibles, <code>MINOR</code> para nuevas herramientas educativas retrocompatibles y <code>PATCH</code> para mejoras o correcciones puntuales.
          <div style="margin-top:8px;">
            <button id="btnOpenAboutFromVersion" type="button" class="btn btn-sm">🐾 Ver Acerca de, Créditos y Licencia</button>
          </div>
        </div>
        <div class="releases-timeline">
          ${relHtml}
        </div>
      `;

      const btnOpenAboutFromVersion = document.getElementById('btnOpenAboutFromVersion');
      if (btnOpenAboutFromVersion) {
        btnOpenAboutFromVersion.addEventListener('click', () => {
          projectVersionModal.classList.add('hidden');
          abrirModalAcercaDe();
        });
      }
    }

    if (btnProjectVersion && projectVersionModal) {
      btnProjectVersion.addEventListener('click', () => {
        poblarModalVersionProyecto();
        projectVersionModal.classList.remove('hidden');
      });
      btnCloseProjectVersion.addEventListener('click', () => projectVersionModal.classList.add('hidden'));
      projectVersionModal.addEventListener('click', (ev) => {
        if (ev.target === projectVersionModal) projectVersionModal.classList.add('hidden');
      });
    }

    // --- Modal: Acerca de Lili Code (Créditos y Licencia MIT) ---
    const LILI_MIT_LICENSE_TEXT = [
      'MIT License',
      '',
      'Copyright (c) 2026 Rodrigo Corvalán <rcorvalan@adecua.cl>',
      '',
      'Permission is hereby granted, free of charge, to any person obtaining a copy',
      'of this software and associated documentation files (the "Software"), to deal',
      'in the Software without restriction, including without limitation the rights',
      'to use, copy, modify, merge, publish, distribute, sublicense, and/or sell',
      'copies of the Software, and to permit persons to whom the Software is',
      'furnished to do so, subject to the following conditions:',
      '',
      'The above copyright notice and this permission notice shall be included in all',
      'copies or substantial portions of the Software.',
      '',
      'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR',
      'IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,',
      'FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE',
      'AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER',
      'LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,',
      'OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE',
      'SOFTWARE.'
    ].join('\n');

    function poblarModalAcercaDe() {
      if (!aboutModalBody) return;
      const ver = escaparHtml(projectVersionMeta.VERSION || '1.0.0');
      const build = escaparHtml(String(projectVersionMeta.BUILD_NUMBER || 1));
      const releaseDate = escaparHtml(projectVersionMeta.RELEASE_DATE || '2026');

      aboutModalBody.innerHTML = `
        <div class="about-hero">
          <div class="about-hero-icon" aria-hidden="true">
            <img src="icons/lili-icon.svg" alt="" width="56" height="56" />
          </div>
          <div class="about-hero-info">
            <div class="about-hero-title-row">
              <h4 class="about-hero-title">Lili Code</h4>
              <span class="vc-ver-tag">v${ver}</span>
              <span class="release-build-tag">build +${build}</span>
              <span class="badge">${releaseDate}</span>
            </div>
            <p class="about-hero-acronym"><strong>L.I.L.I.</strong> — <em>Lenguaje Instructivo de Lógica Interactiva</em></p>
            <p class="about-hero-desc">
              Lenguaje de programación educativo en español diseñado para acompañar el salto desde los bloques hacia
              <strong>JavaScript, Python, PHP y C</strong>. Funciona 100 % local y sin internet, sin dependencias externas.
            </p>
            <div class="about-hero-actions">
              <button id="btnOpenVersionFromAbout" type="button" class="btn btn-sm">🏷️ Historial de novedades</button>
            </div>
          </div>
        </div>

        <div class="about-story-card">
          <strong>🐾 ¿Por qué se llama Lili?</strong>
          <p>
            El proyecto debe su nombre e identidad a <strong>Lili</strong>, la perra de su creador. Además de formar el
            acrónimo <strong>L.I.L.I.</strong>, es la compañera protagonista que recorre, salta, dibuja y ladra en el
            lienzo interactivo, y quien entrega pistas amigables en español cada vez que hay algo por corregir.
          </p>
        </div>

        <section class="about-section" aria-label="Créditos">
          <h4 class="examples-group-title" style="margin:0 0 8px 0;">Créditos</h4>
          <div class="about-credits-grid">
            <div class="about-credit-card">
              <div class="about-credit-label">Autoría y diseño</div>
              <div class="about-credit-value"><strong>Rodrigo Corvalán</strong></div>
              <div class="about-credit-meta">
                <a href="mailto:rcorvalan@adecua.cl" class="about-link">rcorvalan@adecua.cl</a>
              </div>
            </div>

            <div class="about-credit-card">
              <div class="about-credit-label">Arquitectura y tecnología</div>
              <div class="about-credit-value">Estándares Web Abiertos</div>
              <div class="about-credit-meta">
                Compilador propio en JavaScript (Lexer, Parser, AST, TypeChecker y 4 generadores), Canvas 2D,
                Web Workers, LiliDB, PWA offline y respaldo opcional PHP/SQLite. Cero dependencias externas en el navegador.
              </div>
            </div>

            <div class="about-credit-card about-credit-card-wide">
              <div class="about-credit-label">Inspiración pedagógica e histórica</div>
              <div class="about-credit-meta">
                Inspirado en el espíritu construccionista de <strong>Logo</strong> (Seymour Papert, Wally Feurzeig y Cynthia Solomon)
                y la accesibilidad de <strong>Scratch</strong> (MIT Media Lab). Los ejemplos históricos rinden homenaje a pioneras y pioneros
                de la computación como <strong>Katherine Johnson</strong> (NASA Mercury, 1962), <strong>Margaret Hamilton</strong>
                (Apolo 11 AGC, 1969), <strong>Alexander S. Douglas</strong> (OXO / EDSAC, 1952) y <strong>Edward Condon</strong> (Nimatron, 1940).
              </div>
            </div>
          </div>
        </section>

        <section class="about-section" aria-label="Licencia">
          <div class="about-license-head">
            <h4 class="examples-group-title" style="margin:0;">Licencia</h4>
            <span class="badge">Software Libre • Licencia MIT</span>
          </div>
          <div class="about-license-box">
            <p class="about-license-summary">
              <strong>Copyright © 2026 Rodrigo Corvalán (<code>rcorvalan@adecua.cl</code>).</strong><br>
              Distribuido bajo la <strong>Licencia MIT</strong>: puedes usar, estudiar, copiar, modificar y compartir
              Lili Code libremente en clases, talleres y proyectos personales o comerciales, conservando este aviso de
              autoría y licencia.
            </p>
            <details class="about-license-details">
              <summary>Ver texto completo de la Licencia MIT (LICENSE)</summary>
              <pre class="about-license-pre">${escaparHtml(LILI_MIT_LICENSE_TEXT)}</pre>
            </details>
          </div>
        </section>
      `;

      const btnOpenVersionFromAbout = document.getElementById('btnOpenVersionFromAbout');
      if (btnOpenVersionFromAbout && projectVersionModal) {
        btnOpenVersionFromAbout.addEventListener('click', () => {
          aboutModal.classList.add('hidden');
          poblarModalVersionProyecto();
          projectVersionModal.classList.remove('hidden');
        });
      }
    }

    function abrirModalAcercaDe() {
      if (!aboutModal) return;
      poblarModalAcercaDe();
      aboutModal.classList.remove('hidden');
    }

    if (aboutModal) {
      if (btnAbout) {
        btnAbout.addEventListener('click', abrirModalAcercaDe);
      }
      if (liliBrandMascot) {
        liliBrandMascot.addEventListener('click', abrirModalAcercaDe);
        liliBrandMascot.addEventListener('keydown', (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            abrirModalAcercaDe();
          }
        });
      }
      if (btnCloseAbout) {
        btnCloseAbout.addEventListener('click', () => aboutModal.classList.add('hidden'));
      }
      aboutModal.addEventListener('click', (ev) => {
        if (ev.target === aboutModal) aboutModal.classList.add('hidden');
      });
    }

    // ========================================================================
    // 9. MENÚ "HERRAMIENTAS", TABLÓN COMUNITARIO Y PANEL DE MÉTRICAS / ADMIN
    // ========================================================================

    function cerrarMenuVentanas() {
      if (!windowsDropdownMenu || !btnWindowsMenu) return;
      windowsDropdownMenu.classList.add('hidden');
      btnWindowsMenu.setAttribute('aria-expanded', 'false');
    }

    function cerrarMenuHerramientas() {
      if (!toolsDropdownMenu || !btnToolsMenu) return;
      toolsDropdownMenu.classList.add('hidden');
      btnToolsMenu.setAttribute('aria-expanded', 'false');
    }

    if (btnWindowsMenu && windowsDropdownMenu) {
      btnWindowsMenu.addEventListener('click', (ev) => {
        ev.stopPropagation();
        cerrarMenuHerramientas();
        const isHidden = windowsDropdownMenu.classList.contains('hidden');
        windowsDropdownMenu.classList.toggle('hidden', !isHidden);
        btnWindowsMenu.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });

      windowsDropdownMenu.addEventListener('click', (ev) => {
        const toggleBtn = ev.target.closest('[data-toggle-panel]');
        if (toggleBtn) {
          ev.stopPropagation();
          alternarVisibilidadVentana(toggleBtn.getAttribute('data-toggle-panel'));
          return;
        }
        if (ev.target.closest('#btnShowAllPanels')) {
          mostrarTodasLasVentanas();
          cerrarMenuVentanas();
        }
      });
    }

    document.querySelectorAll('[data-hide-panel]').forEach(btn => {
      btn.addEventListener('click', () => {
        establecerVisibilidadVentana(btn.getAttribute('data-hide-panel'), false);
      });
    });

    if (hiddenPanelsChips) {
      hiddenPanelsChips.addEventListener('click', (ev) => {
        const chip = ev.target.closest('[data-restore-panel]');
        if (!chip) return;
        establecerVisibilidadVentana(chip.getAttribute('data-restore-panel'), true);
      });
    }

    if (btnRestoreAllBar) {
      btnRestoreAllBar.addEventListener('click', mostrarTodasLasVentanas);
    }

    if (btnToolsMenu && toolsDropdownMenu) {
      btnToolsMenu.addEventListener('click', (ev) => {
        ev.stopPropagation();
        cerrarMenuVentanas();
        const isHidden = toolsDropdownMenu.classList.contains('hidden');
        toolsDropdownMenu.classList.toggle('hidden', !isHidden);
        btnToolsMenu.setAttribute('aria-expanded', isHidden ? 'true' : 'false');
      });

      toolsDropdownMenu.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) {
          cerrarMenuHerramientas();
        }
      });
    }

    document.addEventListener('click', (ev) => {
      if (toolsDropdown && !toolsDropdown.contains(ev.target)) {
        cerrarMenuHerramientas();
      }
      if (windowsDropdown && !windowsDropdown.contains(ev.target)) {
        cerrarMenuVentanas();
      }
    });

    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        cerrarMenuHerramientas();
        cerrarMenuVentanas();
        if (aboutModal && !aboutModal.classList.contains('hidden')) {
          aboutModal.classList.add('hidden');
        }
      }
    });

    // Cerrar automáticamente el submenú <details> en LiliDB al pulsar una opción
    document.querySelectorAll('.subtle-menu-popover').forEach(pop => {
      pop.addEventListener('click', (ev) => {
        if (ev.target.closest('button')) {
          const det = pop.closest('details');
          if (det) det.removeAttribute('open');
        }
      });
    });

    if (btnDownloadRuntime) {
      btnDownloadRuntime.addEventListener('click', async () => {
        if (community && community.serverOnline) {
          const a = document.createElement('a');
          a.href = community.getRuntimeDownloadUrl();
          a.download = 'lili.js';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => community.init(), 600);
          return;
        }
        try {
          const res = await fetch('lili.js');
          if (res.ok) {
            const code = await res.text();
            descargarArchivoTexto('lili.js', code, 'application/javascript;charset=utf-8');
            if (community) community.track('download_runtime', 'lili.js');
            return;
          }
        } catch (_) {}
        window.open('lili.js', '_blank');
        if (community) community.track('download_runtime', 'lili.js');
      });
    }

    function actualizarContadoresPublicosUI(snapshot) {
      if (!snapshot || !snapshot.publicStats) return;
      const st = snapshot.publicStats;
      if (boardPublicStatsPill) {
        boardPublicStatsPill.textContent =
          `✨ ${st.totalRuns || 0} ${st.totalRuns === 1 ? 'ejecución' : 'ejecuciones'} • ` +
          `${st.totalDownloads || 0} ${st.totalDownloads === 1 ? 'descarga' : 'descargas'}`;
      }
      if (boardCountPill) {
        const postsCount = Number(st.totalPosts) || 0;
        boardCountPill.textContent = String(postsCount);
        boardCountPill.classList.toggle('hidden', postsCount === 0);
      }
      if (boardOfflineBanner) {
        boardOfflineBanner.classList.toggle('hidden', Boolean(snapshot.serverOnline));
      }
    }

    if (community) {
      community.onChange(actualizarContadoresPublicosUI);
    }

    function seleccionarTipoFormularioTablon(kind) {
      activeBoardKind = kind === 'error' ? 'error' : 'comentario';
      document.querySelectorAll('[data-post-kind]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-post-kind') === activeBoardKind);
      });
      if (boardAttachCtxWrap) {
        boardAttachCtxWrap.classList.toggle('hidden', activeBoardKind !== 'error');
      }
      if (boardMessageInput) {
        boardMessageInput.placeholder = activeBoardKind === 'error'
          ? 'Cuéntanos qué intentabas hacer y qué ocurrió para que podamos ayudarte...'
          : 'Cuéntanos qué creaste con Lili, qué te gustaría mejorar o deja un saludo...';
      }
    }

    function construirContextoDiagnostico() {
      const partes = [`Lili Code v${projectVersionMeta.VERSION} (+${projectVersionMeta.BUILD_NUMBER || 1})`];
      if (lastCompilation && !lastCompilation.ok && lastCompilation.error) {
        const e = lastCompilation.error;
        partes.push(`Aviso en línea ${e.line || 1}: ${e.title || ''} — ${e.detail || ''}`);
      } else if (lastCompilation && lastCompilation.ok && activeLang === 'c' && lastCompilation.targets.c && lastCompilation.targets.c.error) {
        const ce = lastCompilation.targets.c.error;
        partes.push(`Aviso C en línea ${ce.line || 1}: ${ce.title || ''}`);
      }
      const lineas = editorEl.value.split('\n');
      const foco = Math.max(1, currentErrorLine || activeLiliLine || 1);
      const desde = Math.max(0, foco - 6);
      const hasta = Math.min(lineas.length, foco + 6);
      const extracto = lineas
        .slice(desde, hasta)
        .map((ln, idx) => `${desde + idx + 1} | ${ln}`)
        .join('\n');
      if (extracto.trim()) {
        partes.push(extracto);
      }
      return partes.join('\n').slice(0, 1100);
    }

    function describirRolTablon(role) {
      if (role === 'docente') return 'Docente';
      if (role === 'visitante') return 'Visitante';
      return 'Estudiante';
    }

    function describirEstadoReporte(status) {
      if (status === 'resuelto') return '✓ Resuelto';
      if (status === 'revision') return 'En revisión';
      return 'Abierto';
    }

    async function cargarYRenderizarTablon() {
      if (!community || !boardPostsList) return;
      boardPostsList.innerHTML = `<div class="db-empty">Cargando mensajes del tablón...</div>`;
      const res = await community.listPosts(activeBoardFilter);
      if (boardOfflineBanner) {
        boardOfflineBanner.classList.toggle('hidden', Boolean(res.online));
      }

      const votedMap = community.getVotedPostsMap();
      const isAdmin = Boolean(res.isAdmin || (res.online && community.hasAdminSession()));

      if (!res.posts || res.posts.length === 0) {
        boardPostsList.innerHTML =
          `<div class="db-empty">Aún no hay mensajes en esta sección.<br>¡Sé la primera persona en dejar un comentario o sugerencia!</div>`;
        return;
      }

      let html = '';
      for (const p of res.posts) {
        const isErr = p.kind === 'error';
        const hasVoted = Boolean(votedMap[String(p.id)]);
        const fechaTxt = formatearFechaCorta ? formatearFechaCorta(p.createdAt) : (p.createdAt || '');
        const voteLabel = isErr ? '👍 Me pasa igual' : '👍 Útil';
        const isReplying = replyingPostId === p.id;

        html += `
          <article class="board-post-card ${p.hidden ? 'is-hidden-post' : ''}" data-post-id="${p.id}">
            <div class="board-post-head">
              <div class="board-post-badges">
                <span class="post-kind-pill" data-kind="${escaparAtributo(p.kind)}">${isErr ? '🐞 Problema' : '💬 Comentario'}</span>
                ${isErr ? `<span class="post-status-pill" data-status="${escaparAtributo(p.status || 'abierto')}">${escaparHtml(describirEstadoReporte(p.status))}</span>` : ''}
                ${p.hidden ? '<span class="post-status-pill">Oculto al público</span>' : ''}
                <span class="board-post-author">${escaparHtml(p.author)}</span>
                <span class="board-post-role">• ${escaparHtml(describirRolTablon(p.role))}</span>
              </div>
              <span class="vc-item-time">${escaparHtml(fechaTxt)}${p.version ? ` • v${escaparHtml(p.version)}` : ''}</span>
            </div>

            <div class="board-post-msg">${escaparHtml(p.message)}</div>

            ${p.codeContext ? `
              <details class="board-post-ctx">
                <summary style="cursor:pointer;font-weight:600;">Ver detalle del editor adjunto</summary>
                <pre>${escaparHtml(p.codeContext)}</pre>
              </details>
            ` : ''}

            ${p.adminReply ? `
              <div class="board-admin-reply"><strong>🐾 Respuesta del equipo:</strong> ${escaparHtml(p.adminReply)}</div>
            ` : ''}

            ${isAdmin && isReplying ? `
              <div class="board-form-card" style="padding:9px;">
                <textarea class="board-textarea" rows="2" data-admin-reply-input="${p.id}" placeholder="Escribe una respuesta amigable para esta publicación...">${escaparHtml(p.adminReply || '')}</textarea>
                <div style="display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-sm" data-board-act="cancel-reply" data-id="${p.id}">Cancelar</button>
                  <button type="button" class="btn btn-primary btn-sm" data-board-act="save-reply" data-id="${p.id}">Guardar respuesta</button>
                </div>
              </div>
            ` : ''}

            <div class="board-post-footer">
              <button type="button" class="btn btn-sm ${hasVoted ? 'btn-primary' : ''}" data-board-act="vote" data-id="${p.id}">
                ${voteLabel} (${Number(p.votes) || 0})
              </button>

              ${isAdmin ? `
                <div class="board-mod-actions">
                  <button type="button" class="btn btn-sm" data-board-act="open-reply" data-id="${p.id}">💬 Responder</button>
                  ${isErr ? `
                    <select class="db-select" style="min-width:115px;padding:3px 6px;font-size:0.76rem;" data-board-status-select="${p.id}" aria-label="Estado del reporte">
                      <option value="abierto" ${p.status === 'abierto' ? 'selected' : ''}>Abierto</option>
                      <option value="revision" ${p.status === 'revision' ? 'selected' : ''}>En revisión</option>
                      <option value="resuelto" ${p.status === 'resuelto' ? 'selected' : ''}>✓ Resuelto</option>
                    </select>
                  ` : ''}
                  <button type="button" class="btn btn-sm" data-board-act="toggle-hide" data-id="${p.id}">${p.hidden ? 'Mostrar' : 'Ocultar'}</button>
                  <button type="button" class="btn btn-sm dropdown-item-danger" data-board-act="delete" data-id="${p.id}">Eliminar</button>
                </div>
              ` : ''}
            </div>
          </article>
        `;
      }
      boardPostsList.innerHTML = html;
    }

    function abrirTablonModal(initialKind = 'comentario') {
      if (!boardModal) return;
      seleccionarTipoFormularioTablon(initialKind);
      if (boardFormStatus) {
        boardFormStatus.textContent = '';
        boardFormStatus.classList.remove('is-err');
      }
      boardModal.classList.remove('hidden');
      cargarYRenderizarTablon();
    }

    if (btnBoard && boardModal) {
      btnBoard.addEventListener('click', () => abrirTablonModal('comentario'));
      btnCloseBoard.addEventListener('click', () => boardModal.classList.add('hidden'));
      boardModal.addEventListener('click', (ev) => {
        if (ev.target === boardModal) boardModal.classList.add('hidden');
      });

      document.querySelectorAll('[data-post-kind]').forEach(btn => {
        btn.addEventListener('click', () => {
          seleccionarTipoFormularioTablon(btn.getAttribute('data-post-kind'));
        });
      });

      if (btnReportFromError) {
        btnReportFromError.addEventListener('click', () => {
          abrirTablonModal('error');
          if (boardAttachCtxCheck) boardAttachCtxCheck.checked = true;
          if (boardMessageInput) boardMessageInput.focus();
        });
      }

      if (boardFilterTabs) {
        boardFilterTabs.addEventListener('click', (ev) => {
          const tab = ev.target.closest('[data-board-filter]');
          if (!tab) return;
          activeBoardFilter = tab.getAttribute('data-board-filter') || 'all';
          boardFilterTabs.querySelectorAll('[data-board-filter]').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-board-filter') === activeBoardFilter);
          });
          cargarYRenderizarTablon();
        });
      }

      if (boardPostForm) {
        boardPostForm.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          if (!community) return;
          const msg = (boardMessageInput.value || '').trim();
          if (msg.length < 4) {
            boardFormStatus.textContent = 'Escribe al menos unas palabras antes de enviar.';
            boardFormStatus.classList.add('is-err');
            boardMessageInput.focus();
            return;
          }

          btnSubmitBoardPost.disabled = true;
          boardFormStatus.classList.remove('is-err');
          boardFormStatus.textContent = 'Enviando...';

          try {
            const includeCtx = activeBoardKind === 'error' && boardAttachCtxCheck && boardAttachCtxCheck.checked;
            await community.createPost({
              kind: activeBoardKind,
              author: boardAuthorInput ? boardAuthorInput.value : '',
              role: boardRoleSelect ? boardRoleSelect.value : 'estudiante',
              message: msg,
              codeContext: includeCtx ? construirContextoDiagnostico() : '',
              version: projectVersionMeta.VERSION,
              website: boardHoneypotInput ? boardHoneypotInput.value : ''
            });
            boardMessageInput.value = '';
            boardFormStatus.textContent = '✓ ¡Gracias! Tu mensaje ya se publicó en el tablón.';
            await cargarYRenderizarTablon();
          } catch (err) {
            boardFormStatus.classList.add('is-err');
            boardFormStatus.textContent = err.message || 'No se pudo enviar el mensaje.';
          } finally {
            btnSubmitBoardPost.disabled = false;
          }
        });
      }

      if (boardPostsList) {
        boardPostsList.addEventListener('click', async (ev) => {
          const btn = ev.target.closest('[data-board-act]');
          if (!btn || !community) return;
          const act = btn.getAttribute('data-board-act');
          const postId = Number(btn.getAttribute('data-id'));
          if (!postId) return;

          try {
            if (act === 'vote') {
              await community.votePost(postId);
              await cargarYRenderizarTablon();
            } else if (act === 'open-reply') {
              replyingPostId = replyingPostId === postId ? null : postId;
              await cargarYRenderizarTablon();
            } else if (act === 'cancel-reply') {
              replyingPostId = null;
              await cargarYRenderizarTablon();
            } else if (act === 'save-reply') {
              const area = boardPostsList.querySelector(`[data-admin-reply-input="${postId}"]`);
              const replyText = area ? area.value : '';
              await community.moderatePost(postId, 'reply', { reply: replyText });
              replyingPostId = null;
              await cargarYRenderizarTablon();
            } else if (act === 'toggle-hide') {
              await community.moderatePost(postId, 'toggle_hide');
              await cargarYRenderizarTablon();
            } else if (act === 'delete') {
              if (window.confirm('¿Deseas eliminar definitivamente este mensaje del tablón?')) {
                await community.moderatePost(postId, 'delete');
                await cargarYRenderizarTablon();
              }
            }
          } catch (err) {
            window.alert(err.message || 'No se pudo completar la acción.');
          }
        });

        boardPostsList.addEventListener('change', async (ev) => {
          const sel = ev.target.closest('[data-board-status-select]');
          if (!sel || !community) return;
          const postId = Number(sel.getAttribute('data-board-status-select'));
          try {
            await community.moderatePost(postId, 'status', { status: sel.value });
            await cargarYRenderizarTablon();
          } catch (err) {
            window.alert(err.message || 'No se pudo actualizar el estado.');
          }
        });
      }

      if (btnOpenAdminFromBoard) {
        btnOpenAdminFromBoard.addEventListener('click', () => {
          boardModal.classList.add('hidden');
          abrirPanelAdminMetricas();
        });
      }
    }

    // --- Panel Protegido de Métricas Detalladas y Moderación ---
    function renderizarBarrasMetricas(items, emptyText) {
      const list = Array.isArray(items) ? items.filter(x => Number(x.total) > 0) : [];
      if (list.length === 0) {
        return `<div class="db-empty" style="padding:10px 4px;">${escaparHtml(emptyText)}</div>`;
      }
      const maxVal = Math.max(1, ...list.map(x => Number(x.total) || 0));
      return `<div class="metric-bar-list">` + list.map(item => {
        const pct = Math.max(4, Math.round(((Number(item.total) || 0) / maxVal) * 100));
        return `
          <div class="metric-bar-row">
            <div class="metric-bar-head">
              <span>${escaparHtml(item.label)}</span>
              <span>${Number(item.total) || 0}</span>
            </div>
            <div class="metric-bar-track"><div class="metric-bar-fill" style="width:${pct}%"></div></div>
          </div>`;
      }).join('') + `</div>`;
    }

    async function renderizarContenidoAdminMetricas() {
      if (!adminMetricsModalBody || !community) return;

      await community.init();

      // Si hay servidor PHP activo y no ha iniciado sesión como administrador, pedir o crear clave
      if (community.serverOnline && !community.hasAdminSession()) {
        const needsSetup = !community.adminConfigured;
        adminMetricsModalBody.innerHTML = `
          <form id="adminAuthForm" class="admin-auth-card">
            <div class="badge" style="align-self:flex-start;">${needsSetup ? 'Configuración inicial en tu hosting' : 'Acceso protegido'}</div>
            <h4 style="margin:0;font-size:1.02rem;">${needsSetup ? '🔑 Crea tu clave de administrador' : '🔒 Ingresa tu clave de administrador'}</h4>
            <p style="margin:0;font-size:0.83rem;color:var(--text-muted);line-height:1.45;">
              ${needsSetup
                ? 'Es la primera vez que abres este panel en tu hosting. Define una clave (mínimo 6 caracteres) para ver las métricas detalladas y moderar el tablón.'
                : 'Las métricas completas de descargas, uso online y herramientas de moderación están protegidas.'}
            </p>
            <input
              id="adminPasswordInput"
              type="password"
              class="db-input"
              style="padding:8px 10px;font-family:var(--font-sans);"
              placeholder="${needsSetup ? 'Nueva clave (mínimo 6 caracteres)' : 'Clave de administrador'}"
              autocomplete="${needsSetup ? 'new-password' : 'current-password'}"
              required
            />
            <div id="adminAuthError" class="board-form-status is-err"></div>
            <button type="submit" class="btn btn-primary" style="justify-content:center;">
              ${needsSetup ? 'Guardar clave y abrir panel' : 'Entrar al panel'}
            </button>
          </form>
        `;

        const form = document.getElementById('adminAuthForm');
        const passInput = document.getElementById('adminPasswordInput');
        const errEl = document.getElementById('adminAuthError');
        if (passInput) passInput.focus();

        form.addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const pwd = passInput.value.trim();
          errEl.textContent = '';
          try {
            if (needsSetup) {
              await community.setupAdmin(pwd);
            } else {
              await community.loginAdmin(pwd);
            }
            await renderizarContenidoAdminMetricas();
          } catch (err) {
            errEl.textContent = err.message || 'No se pudo verificar la clave.';
          }
        });
        return;
      }

      adminMetricsModalBody.innerHTML = `<div class="db-empty">Cargando métricas de uso y descargas...</div>`;

      try {
        const res = await community.fetchAdminMetrics();
        const m = res.metrics;
        const tot = m.totals || {};
        const dl = m.downloadsByType || {};

        const downloadItems = [
          { label: 'Programas en español (.lili)', total: dl.lili || 0 },
          { label: 'Código traducido (JS, Python, PHP, C)', total: dl.target || 0 },
          { label: 'Plantillas y Apps Web (.html)', total: dl.html || 0 },
          { label: 'Intérprete web autónomo (lili.js)', total: dl.runtime || 0 },
          { label: 'Datos LiliDB e Historiales (.json)', total: (dl.db || 0) + (dl.history || 0) }
        ];

        const daily = Array.isArray(m.dailySeries) ? m.dailySeries : [];
        const maxDayAct = Math.max(1, ...daily.map(d => (d.sessions || 0) + (d.runs || 0) + (d.downloads || 0)));
        const chartCols = daily.map(d => {
          const sum = (d.sessions || 0) + (d.runs || 0) + (d.downloads || 0);
          const heightPct = Math.max(4, Math.round((sum / maxDayAct) * 100));
          const shortDate = String(d.date || '').slice(5); // MM-DD
          const tip = `${d.date}: ${d.sessions} sesiones, ${d.runs} ejecuciones, ${d.downloads} descargas`;
          return `
            <div class="daily-col" title="${escaparAtributo(tip)}">
              <div class="daily-bar" style="height:${heightPct}%"></div>
              <span class="daily-label">${escaparHtml(shortDate)}</span>
            </div>`;
        }).join('');

        adminMetricsModalBody.innerHTML = `
          ${!res.online ? `
            <div class="board-offline-banner">
              <strong>Vista previa local (sin servidor PHP):</strong> Estás viendo los contadores locales de este navegador. Cuando subas Lili Code a tu hosting con PHP, aquí verás las métricas globales almacenadas automáticamente en SQLite.
            </div>
          ` : ''}

          <div class="admin-toolbar">
            <span style="font-size:0.82rem;font-weight:700;color:var(--text-muted);">
              Motor activo: <code>${escaparHtml(m.engine || 'sqlite')}</code>
            </span>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button id="btnAdminRefresh" type="button" class="btn btn-sm">↻ Actualizar</button>
              ${res.online ? `<a class="btn btn-sm" href="${escaparAtributo(community.getExportCsvUrl())}" download style="text-decoration:none;">⬇ Exportar CSV</a>` : ''}
              <button id="btnAdminGoModerate" type="button" class="btn btn-primary btn-sm">💬 Moderar tablón</button>
              ${res.online ? `<button id="btnAdminTogglePass" type="button" class="btn btn-sm">🔑 Cambiar clave</button>` : ''}
              ${res.online ? `<button id="btnAdminLogout" type="button" class="btn btn-sm">Cerrar sesión</button>` : ''}
            </div>
          </div>

          <form id="adminChangePassBox" class="board-form-card hidden">
            <strong style="font-size:0.85rem;">Cambiar clave de administrador</strong>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input id="adminOldPassInput" type="password" class="db-input" placeholder="Clave actual" required />
              <input id="adminNewPassInput" type="password" class="db-input" placeholder="Nueva clave (mín. 6 caracteres)" required />
              <button type="submit" class="btn btn-primary btn-sm">Actualizar clave</button>
            </div>
            <span id="adminChangePassMsg" class="board-form-status"></span>
          </form>

          <div class="metrics-kpi-grid">
            <div class="metric-kpi-card">
              <span class="metric-kpi-label">Sesiones Online</span>
              <span class="metric-kpi-value">${tot.onlineSessions || 0}</span>
              <span class="metric-kpi-sub">${tot.uniqueVisitors || 0} visitantes únicos anónimos</span>
            </div>
            <div class="metric-kpi-card">
              <span class="metric-kpi-label">Ejecuciones Online</span>
              <span class="metric-kpi-value">${tot.totalRuns || 0}</span>
              <span class="metric-kpi-sub">${tot.programRuns || 0} en IDE • ${tot.playerRuns || 0} en reproductor HTML</span>
            </div>
            <div class="metric-kpi-card">
              <span class="metric-kpi-label">Descargas Totales</span>
              <span class="metric-kpi-value">${tot.totalDownloads || 0}</span>
              <span class="metric-kpi-sub">${tot.pwaInstalls || 0} instalaciones PWA • ${tot.sharedLinks || 0} enlaces cortos</span>
            </div>
            <div class="metric-kpi-card">
              <span class="metric-kpi-label">Tablón y Reportes</span>
              <span class="metric-kpi-value">${(tot.totalComments || 0) + (tot.openErrors || 0) + (tot.resolvedErrors || 0)}</span>
              <span class="metric-kpi-sub">${tot.openErrors || 0} problemas abiertos • ${tot.resolvedErrors || 0} resueltos</span>
            </div>
          </div>

          <div class="metrics-two-col">
            <div class="metrics-section-card">
              <h4 class="metrics-section-title">⬇ Desglose de Descargas</h4>
              ${renderizarBarrasMetricas(downloadItems, 'Aún no se registran descargas.')}
            </div>
            <div class="metrics-section-card">
              <h4 class="metrics-section-title">★ Ejemplos y Lenguajes Más Usados</h4>
              ${renderizarBarrasMetricas(
                [...(m.topExamples || []), ...(m.topLanguages || [])].slice(0, 6),
                'Aún no hay suficientes exploraciones de ejemplos o lenguajes.'
              )}
            </div>
          </div>

          ${daily.length > 0 ? `
            <div class="metrics-section-card">
              <h4 class="metrics-section-title">📅 Actividad de los Últimos 14 Días (pasa el cursor sobre cada barra)</h4>
              <div class="daily-chart">${chartCols}</div>
            </div>
          ` : ''}
        `;

        const btnRef = document.getElementById('btnAdminRefresh');
        if (btnRef) btnRef.addEventListener('click', renderizarContenidoAdminMetricas);

        const btnMod = document.getElementById('btnAdminGoModerate');
        if (btnMod) {
          btnMod.addEventListener('click', () => {
            adminMetricsModal.classList.add('hidden');
            abrirTablonModal('comentario');
          });
        }

        const btnOut = document.getElementById('btnAdminLogout');
        if (btnOut) {
          btnOut.addEventListener('click', () => {
            community.logoutAdmin();
            renderizarContenidoAdminMetricas();
          });
        }

        const btnTogglePass = document.getElementById('btnAdminTogglePass');
        const changeBox = document.getElementById('adminChangePassBox');
        if (btnTogglePass && changeBox) {
          btnTogglePass.addEventListener('click', () => changeBox.classList.toggle('hidden'));
          changeBox.addEventListener('submit', async (ev) => {
            ev.preventDefault();
            const oldP = document.getElementById('adminOldPassInput').value;
            const newP = document.getElementById('adminNewPassInput').value;
            const msgEl = document.getElementById('adminChangePassMsg');
            msgEl.classList.remove('is-err');
            try {
              await community.changeAdminPassword(oldP, newP);
              msgEl.textContent = '✓ Clave actualizada correctamente.';
              changeBox.reset();
            } catch (err) {
              msgEl.classList.add('is-err');
              msgEl.textContent = err.message || 'No se pudo cambiar la clave.';
            }
          });
        }
      } catch (err) {
        community.logoutAdmin();
        await renderizarContenidoAdminMetricas();
      }
    }

    function abrirPanelAdminMetricas() {
      if (!adminMetricsModal) return;
      adminMetricsModal.classList.remove('hidden');
      renderizarContenidoAdminMetricas();
    }

    if (btnAdminMetrics && adminMetricsModal) {
      btnAdminMetrics.addEventListener('click', abrirPanelAdminMetricas);
      btnCloseAdminMetrics.addEventListener('click', () => adminMetricsModal.classList.add('hidden'));
      adminMetricsModal.addEventListener('click', (ev) => {
        if (ev.target === adminMetricsModal) adminMetricsModal.classList.add('hidden');
      });
    }

    // ========================================================================
    // 10. ASISTENTE DEL EDITOR, ENLACES COMPARTIBLES (PLAYGROUND) Y PWA
    // ========================================================================

    if (EditorAssistController && syntaxLayerEl) {
      editorAssist = new EditorAssistController({
        textarea: editorEl,
        syntaxLayer: syntaxLayerEl,
        popupEl: autocompleteEl,
        getCustomLibraries: () => libsState.custom.filter(c => c.enabled !== false),
        onHistoryChange: (snap) => actualizarBotonesUndoRedo(snap),
        onCodeChanged: () => {
          activeLiliLine = obtenerLineaDelCursor();
          renderizarGutterYHighlights();
          clearTimeout(compileDebounceTimer);
          compileDebounceTimer = setTimeout(recompilarEnVivo, 100);
        }
      });
    }

    function obtenerPayloadActualParaCompartir() {
      const activeCustomLibs = libsState.custom
        .filter(c => c.enabled !== false && c.code && c.code.trim())
        .map(c => ({ name: c.name, code: c.code }));
      return {
        fileName: currentFileName,
        code: editorEl.value,
        autoRun: Boolean(shareAutoRunCheck && shareAutoRunCheck.checked),
        libraries: activeCustomLibs
      };
    }

    async function regenerarEnlaceCompartibleUI(useShortSlug = '') {
      if (!encodePlaygroundPayload || !buildPlaygroundUrl || !shareUrlOutput) return;
      const payload = obtenerPayloadActualParaCompartir();
      currentShortSlug = useShortSlug || '';

      if (currentShortSlug) {
        shareUrlOutput.value = buildPlaygroundUrl({
          baseUrl: window.location.href,
          mode: activeShareMode,
          shortSlug: currentShortSlug,
          autoRun: payload.autoRun
        });
        return;
      }

      const token = await encodePlaygroundPayload(payload);
      shareUrlOutput.value = buildPlaygroundUrl({
        baseUrl: window.location.href,
        mode: activeShareMode,
        token
      });
    }

    async function abrirModalCompartir() {
      if (!shareModal) return;
      if (shareStatusMsg) {
        shareStatusMsg.textContent = '';
        shareStatusMsg.classList.remove('is-err');
      }
      if (btnMakeShortUrl) {
        const online = Boolean(community && community.serverOnline);
        btnMakeShortUrl.title = online
          ? 'Guardar una URL corta en tu servidor PHP/SQLite'
          : 'El enlace corto requiere publicar Lili Code en tu hosting con PHP (el enlace estándar ya funciona en todas partes)';
      }
      await regenerarEnlaceCompartibleUI('');
      shareModal.classList.remove('hidden');
      if (shareUrlOutput) {
        shareUrlOutput.focus();
        shareUrlOutput.select();
      }
    }

    if (btnShare && shareModal) {
      btnShare.addEventListener('click', abrirModalCompartir);
      btnCloseShare.addEventListener('click', () => shareModal.classList.add('hidden'));
      shareModal.addEventListener('click', (ev) => {
        if (ev.target === shareModal) shareModal.classList.add('hidden');
      });

      document.querySelectorAll('[data-share-mode]').forEach(btn => {
        btn.addEventListener('click', async () => {
          activeShareMode = btn.getAttribute('data-share-mode') === 'player' ? 'player' : 'editor';
          document.querySelectorAll('[data-share-mode]').forEach(b => {
            b.classList.toggle('active', b.getAttribute('data-share-mode') === activeShareMode);
          });
          await regenerarEnlaceCompartibleUI(currentShortSlug);
        });
      });

      if (shareAutoRunCheck) {
        shareAutoRunCheck.addEventListener('change', () => regenerarEnlaceCompartibleUI(''));
      }

      if (btnCopyShareUrl) {
        btnCopyShareUrl.addEventListener('click', async () => {
          if (!shareUrlOutput || !shareUrlOutput.value) return;
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              await navigator.clipboard.writeText(shareUrlOutput.value);
            } else {
              shareUrlOutput.select();
              document.execCommand('copy');
            }
            if (shareStatusMsg) {
              shareStatusMsg.classList.remove('is-err');
              shareStatusMsg.textContent = '✓ ¡Enlace copiado al portapapeles!';
            }
            if (community && !currentShortSlug) {
              community.track('share_create', activeShareMode);
            }
          } catch (_) {
            shareUrlOutput.select();
          }
        });
      }

      if (btnMakeShortUrl) {
        btnMakeShortUrl.addEventListener('click', async () => {
          if (!community || !community.serverOnline) {
            if (shareStatusMsg) {
              shareStatusMsg.classList.add('is-err');
              shareStatusMsg.textContent = 'Sube Lili Code a tu hosting PHP para activar enlaces cortos (?p=...). El enlace actual ya funciona completo.';
            }
            return;
          }
          btnMakeShortUrl.disabled = true;
          try {
            const payload = obtenerPayloadActualParaCompartir();
            const res = await community.createShortShare(payload);
            if (res && res.slug) {
              await regenerarEnlaceCompartibleUI(res.slug);
              if (shareStatusMsg) {
                shareStatusMsg.classList.remove('is-err');
                shareStatusMsg.textContent = `✓ Enlace corto creado (?p=${res.slug})`;
              }
              if (shareUrlOutput) shareUrlOutput.select();
            }
          } catch (err) {
            if (shareStatusMsg) {
              shareStatusMsg.classList.add('is-err');
              shareStatusMsg.textContent = err.message || 'No se pudo crear el enlace corto.';
            }
          } finally {
            btnMakeShortUrl.disabled = false;
          }
        });
      }

      if (btnOpenSharePreview) {
        btnOpenSharePreview.addEventListener('click', () => {
          if (shareUrlOutput && shareUrlOutput.value) {
            window.open(shareUrlOutput.value, '_blank');
          }
        });
      }
    }

    async function cargarProgramaDesdeUrlCompartida() {
      if (!extractShareFromLocation || typeof window === 'undefined') return false;
      const info = extractShareFromLocation(window.location);
      if (!info) return false;

      try {
        let shared = null;
        if (info.type === 'inline' && decodePlaygroundPayload) {
          shared = await decodePlaygroundPayload(info.token);
          if (community) community.track('share_open', 'hash');
        } else if (info.type === 'short' && community) {
          shared = await community.getShortShare(info.slug);
          if (shared && info.forceAutoRun) {
            shared.autoRun = true;
          }
        }

        if (!shared || typeof shared.code !== 'string') return false;

        // Respaldar código previo únicamente si el estudiante tenía cambios sin guardar en su archivo actual
        if (versionStore.tieneCambiosSinGuardar(currentFileName, editorEl.value)) {
          versionStore.guardarVersion(currentFileName, {
            code: editorEl.value,
            kind: 'respaldo',
            compileOk: Boolean(lastCompilation && lastCompilation.ok),
            message: 'Respaldo automático antes de abrir enlace compartido'
          });
        }

        if (Array.isArray(shared.libraries) && shared.libraries.length > 0) {
          for (const lib of shared.libraries) {
            if (!lib || !lib.name || !lib.code) continue;
            const idx = libsState.custom.findIndex(x => x.name.toLowerCase() === lib.name.toLowerCase());
            if (idx >= 0) {
              libsState.custom[idx].code = lib.code;
              libsState.custom[idx].enabled = true;
            } else {
              libsState.custom.push({ name: lib.name, code: lib.code, enabled: true });
            }
          }
          guardarEstadoLibrerias();
        }

        currentFileName = shared.fileName || 'compartido.lili';
        if (currentFileLabel) currentFileLabel.textContent = currentFileName;
        editorEl.value = shared.code;
        activeLiliLine = 1;
        selectedVersionId = null;
        versionStore.asegurarVersionInicial(currentFileName, editorEl.value, 'Programa recibido por enlace compartido');
        reiniciarHistorialEdicion(editorEl.value);
        recompilarEnVivo();

        escribirConsola(`🔗 Programa compartido cargado: "${currentFileName}".`, 'sys-msg');
        if (shared.autoRun) {
          setTimeout(() => ejecutarPrograma(), 80);
        }
        return true;
      } catch (err) {
        escribirConsola(`No se pudo abrir el enlace compartido: ${err.message}`, 'err-msg');
        return false;
      }
    }

    window.addEventListener('hashchange', () => {
      cargarProgramaDesdeUrlCompartida();
    });

    // --- Registro PWA (Service Worker + Instalación Discreta) ---
    function configurarPwaInstalable() {
      if (typeof window === 'undefined') return;

      const isStandalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
        || window.navigator.standalone === true;

      if (isStandalone && pwaStatusPill) {
        pwaStatusPill.textContent = 'Instalada';
        pwaStatusPill.classList.remove('hidden');
      }

      if ('serviceWorker' in navigator && /^https?:$/i.test(window.location.protocol)) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
      }

      window.addEventListener('beforeinstallprompt', (ev) => {
        ev.preventDefault();
        deferredInstallPrompt = ev;
        if (pwaStatusPill) {
          pwaStatusPill.textContent = 'Disponible';
          pwaStatusPill.classList.remove('hidden');
        }
      });

      window.addEventListener('appinstalled', () => {
        deferredInstallPrompt = null;
        if (pwaStatusPill) {
          pwaStatusPill.textContent = 'Instalada';
          pwaStatusPill.classList.remove('hidden');
        }
        if (community) community.track('pwa_install', 'standalone');
        escribirConsola('📲 ¡Lili Code ya quedó instalada como aplicación en tu dispositivo!', 'sys-msg');
      });

      if (btnInstallPwa) {
        btnInstallPwa.addEventListener('click', async () => {
          if (deferredInstallPrompt) {
            deferredInstallPrompt.prompt();
            try {
              const choice = await deferredInstallPrompt.userChoice;
              if (choice && choice.outcome === 'accepted') {
                deferredInstallPrompt = null;
              }
            } catch (_) {}
            return;
          }

          if ((window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true) {
            window.alert('Lili Code ya está abierta como aplicación instalada en tu dispositivo.');
            return;
          }

          if (!/^https?:$/i.test(window.location.protocol)) {
            window.alert(
              'Para instalar Lili Code como aplicación (PWA), ábrela desde tu hosting web (https://...).\n\n' +
              'En modo archivo local (doble clic) ya funciona 100 % sin internet.'
            );
            return;
          }

          window.alert(
            'Para instalar Lili Code en tu dispositivo:\n' +
            '• En Chrome / Edge (PC o Android): haz clic en el ícono de instalar en la barra de direcciones o en el menú ⋮ → "Instalar aplicación".\n' +
            '• En Safari (iPad / iPhone): toca "Compartir" → "Agregar a pantalla de inicio".'
          );
        });
      }
    }

    // Inicialización final
    cargarEstadoLibrerias();
    cargarEstadoVentanas();
    aplicarVisibilidadVentanasUI();
    poblarModalEjemplos();
    poblarModalGuia();
    poblarModalVersionProyecto();
    cargarCodigoInicial();
    versionStore.asegurarVersionInicial(currentFileName, editorEl.value, 'Versión inicial del programa');
    reiniciarHistorialEdicion(editorEl.value);
    renderizarInspectorDB();
    setTimeout(() => turtle.resizeToContainer(), 20);
    recompilarEnVivo();
    configurarPwaInstalable();
    if (community) {
      community.init().then(() => cargarProgramaDesdeUrlCompartida());
    } else {
      cargarProgramaDesdeUrlCompartida();
    }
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
