/**
 * ============================================================================
 * LILI CODE — Motor Embebible para Ejecución Directa desde HTML (html-embed.js)
 * ============================================================================
 * Permite ejecutar archivos y bloques `.lili` directamente en cualquier página
 * HTML cargando únicamente `<script src=".../lili.js"></script>`.
 *
 * Modos soportados:
 *  1. Plantilla mínima de 3 líneas para estudiantes (archivo `.lili` separado):
 *       <!DOCTYPE html>
 *       <meta charset="UTF-8">
 *       <script src="https://tu-hosting.com/lili.js" data-src="programa.lili"></script>
 *
 *  2. Etiquetas `<script type="text/lili">` en cualquier HTML:
 *       <script type="text/lili" src="mi_libreria.lili" data-library></script>
 *       <script type="text/lili" data-canvas="#lienzo" data-console="#consola">
 *         mostrar "¡Hola!"
 *         avanzar 80
 *       </script>
 *
 *  3. Modo Reproductor (`data-player="true"` o `ejecutar.html?src=...`):
 *     Pantalla limpia de ejecución con soporte de arrastrar y soltar `.lili` y
 *     botón "↻ Recargar" con `showOpenFilePicker` para trabajar en `file://`
 *     con Bloc de notas o VS Code sin instalar servidores.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  // Capturar el <script> que cargó lili.js de inmediato (antes de DOMContentLoaded)
  const loaderScriptEl = (typeof document !== 'undefined' && document.currentScript) ? document.currentScript : null;

  const EMBED_CSS = `
    :root {
      --lili-bg: #f1f5f9;
      --lili-panel: #ffffff;
      --lili-primary: #4f46e5;
      --lili-primary-hover: #4338ca;
      --lili-run: #16a34a;
      --lili-stop: #dc2626;
      --lili-border: #cbd5e1;
      --lili-text: #0f172a;
      --lili-muted: #475569;
      --lili-mono: "Cascadia Code", "Consolas", "Fira Code", monospace;
    }
    body.lili-auto-body {
      margin: 0;
      padding: 0;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      background: var(--lili-bg);
      color: var(--lili-text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .lili-player-shell {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
      box-sizing: border-box;
      padding: 12px;
      gap: 12px;
    }
    .lili-player-header {
      background: var(--lili-panel);
      border: 1px solid var(--lili-border);
      border-radius: 12px;
      padding: 10px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .lili-player-brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .lili-player-avatar {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #fef3c7;
      border: 1.5px solid #f59e0b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
    }
    .lili-player-title {
      margin: 0;
      font-size: 1rem;
      font-weight: 800;
    }
    .lili-player-meta {
      font-size: 0.78rem;
      color: var(--lili-muted);
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .lili-pill {
      display: inline-block;
      background: #eef2ff;
      color: #3730a3;
      border: 1px solid #c7d2fe;
      border-radius: 999px;
      padding: 1px 8px;
      font-size: 0.73rem;
      font-weight: 700;
    }
    .lili-player-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .lili-btn {
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid var(--lili-border);
      background: #ffffff;
      color: var(--lili-text);
      font-family: inherit;
      font-size: 0.83rem;
      font-weight: 700;
      cursor: pointer;
      transition: background 0.15s, opacity 0.15s;
    }
    .lili-btn:hover:not(:disabled) { background: #f8fafc; }
    .lili-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .lili-btn-run { background: var(--lili-run); border-color: var(--lili-run); color: #fff; }
    .lili-btn-run:hover:not(:disabled) { background: #15803d; }
    .lili-btn-stop { background: var(--lili-stop); border-color: var(--lili-stop); color: #fff; }
    .lili-btn-stop:hover:not(:disabled) { background: #b91c1c; }
    .lili-btn-primary { background: var(--lili-primary); border-color: var(--lili-primary); color: #fff; }
    .lili-btn-primary:hover:not(:disabled) { background: var(--lili-primary-hover); }
    .lili-player-stage {
      flex: 1;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 12px;
      min-height: 430px;
    }
    @media (max-width: 840px) {
      .lili-player-stage { grid-template-columns: 1fr; }
    }
    .lili-card {
      background: var(--lili-panel);
      border: 1px solid var(--lili-border);
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04);
    }
    .lili-card-head {
      padding: 8px 12px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      font-size: 0.83rem;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .lili-canvas-box {
      flex: 1;
      position: relative;
      min-height: 320px;
      background: #ffffff;
    }
    .lili-canvas-box canvas {
      display: block;
      width: 100%;
      height: 100%;
    }
    .lili-coords {
      position: absolute;
      right: 8px;
      bottom: 6px;
      background: rgba(248, 250, 252, 0.92);
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 2px 7px;
      font-family: var(--lili-mono);
      font-size: 0.72rem;
      color: var(--lili-muted);
    }
    .lili-console-box {
      flex: 1;
      display: flex;
      flex-direction: column;
      background: #0f172a;
      color: #f8fafc;
      min-height: 260px;
    }
    .lili-console-out {
      flex: 1;
      padding: 12px;
      font-family: var(--lili-mono);
      font-size: 0.86rem;
      line-height: 1.5;
      overflow-y: auto;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .lili-cline-sys { color: #94a3b8; font-style: italic; }
    .lili-cline-ask { color: #38bdf8; }
    .lili-cline-err { color: #fca5a5; }
    .lili-ask-bar {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      background: #1e293b;
      border-top: 2px solid #38bdf8;
    }
    .lili-ask-bar[hidden] { display: none !important; }
    .lili-ask-label { font-size: 0.8rem; font-weight: 700; color: #7dd3fc; }
    .lili-ask-input {
      flex: 1;
      padding: 6px 9px;
      border-radius: 6px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #fff;
      font-family: var(--lili-mono);
      font-size: 0.85rem;
    }
    .lili-banner {
      background: #fffbeb;
      border: 1.5px dashed #f59e0b;
      border-radius: 12px;
      padding: 16px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .lili-banner[hidden] { display: none !important; }
    .lili-error-banner {
      background: #fef2f2;
      border: 1.5px solid #fca5a5;
      border-radius: 12px;
      padding: 12px 16px;
      color: #7f1d1d;
      font-size: 0.86rem;
      line-height: 1.45;
    }
    .lili-error-banner[hidden] { display: none !important; }
    .lili-drop-active {
      outline: 3px dashed #4f46e5;
      outline-offset: -6px;
    }
  `;

  function inyectarEstilos() {
    if (typeof document === 'undefined') return;
    if (document.getElementById('lili-embed-styles')) return;
    const st = document.createElement('style');
    st.id = 'lili-embed-styles';
    st.textContent = EMBED_CSS;
    document.head.appendChild(st);
  }

  function resolverUrlRelativa(relPath, baseUrl) {
    try {
      return new URL(relPath, baseUrl || window.location.href).href;
    } catch (_) {
      return relPath;
    }
  }

  async function descargarTexto(url) {
    const resp = await fetch(url, { cache: 'no-cache' });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status} al cargar ${url}`);
    }
    return await resp.text();
  }

  /**
   * Descarga recursivamente cualquier librería solicitada mediante `importar "..."`
   * que no esté ya en memoria ni en las librerías estándar de Lili Code.
   */
  async function cargarDependenciasRemotas(sourceCode, baseUrl, libMap, visitedUrls = new Set()) {
    const { extraerImports, resolverLibreria } = LiliCode.Compiler;
    const imports = extraerImports(sourceCode);

    for (const imp of imports) {
      const currentLibs = Array.from(libMap.values());
      if (resolverLibreria(imp, currentLibs)) {
        continue; // Ya resuelta en memoria o es librería estándar (geometria, matematicas, juegos)
      }

      const fileName = /\.lili$/i.test(imp) ? imp : `${imp}.lili`;
      const candidateUrls = [
        resolverUrlRelativa(fileName, baseUrl),
        resolverUrlRelativa(`libs/${fileName}`, baseUrl)
      ];

      let loadedText = null;
      let finalUrl = null;
      for (const u of candidateUrls) {
        if (visitedUrls.has(u)) {
          loadedText = '';
          finalUrl = u;
          break;
        }
        try {
          loadedText = await descargarTexto(u);
          finalUrl = u;
          break;
        } catch (_) {}
      }

      if (loadedText !== null && finalUrl) {
        visitedUrls.add(finalUrl);
        libMap.set(fileName, { name: fileName, code: loadedText, enabled: true, autoInclude: false });
        await cargarDependenciasRemotas(loadedText, finalUrl, libMap, visitedUrls);
      }
    }
  }

  /**
   * Construye la interfaz automática limpia cuando el HTML no provee su propio lienzo/consola.
   */
  function crearInterfazAutomatica(opts = {}) {
    inyectarEstilos();
    document.body.classList.add('lili-auto-body');

    const shell = document.createElement('div');
    shell.className = 'lili-player-shell';
    shell.innerHTML = `
      <header class="lili-player-header">
        <div class="lili-player-brand">
          <div class="lili-player-avatar" aria-hidden="true">🐾</div>
          <div>
            <h1 id="liliEmbedTitle" class="lili-player-title"></h1>
            <div class="lili-player-meta">
              <span id="liliEmbedFileBadge" class="lili-pill">programa.lili</span>
              <span id="liliEmbedLibsInfo"></span>
            </div>
          </div>
        </div>
        <div class="lili-player-actions">
          <button id="liliBtnRun" type="button" class="lili-btn lili-btn-run">▶ Ejecutar</button>
          <button id="liliBtnStop" type="button" class="lili-btn lili-btn-stop" disabled>■ Detener</button>
          <button id="liliBtnReload" type="button" class="lili-btn lili-btn-primary" hidden title="Recargar cambios guardados en tu archivo .lili">↻ Recargar archivo</button>
          <button id="liliBtnPickMain" type="button" class="lili-btn" title="Abrir otro archivo .lili desde tu dispositivo">📂 Abrir .lili</button>
          <button id="liliBtnPickLib" type="button" class="lili-btn" title="Adjuntar una o más librerías .lili">📦 + Librería</button>
          <input id="liliInputMain" type="file" accept=".lili,.txt" hidden />
          <input id="liliInputLibs" type="file" accept=".lili,.txt" multiple hidden />
        </div>
      </header>

      <div id="liliLocalNotice" class="lili-banner" hidden>
        <div>
          <strong id="liliNoticeTitle">📂 Abre tu archivo .lili para ejecutarlo</strong>
          <div id="liliNoticeDesc" style="font-size:0.82rem;color:#78350f;margin-top:3px;">
            También puedes arrastrar y soltar tu archivo <code>.lili</code> (y tus librerías) en cualquier parte de esta pantalla.
          </div>
        </div>
        <button id="liliBtnBannerPick" type="button" class="lili-btn lili-btn-primary">📂 Seleccionar archivo .lili</button>
      </div>

      <div id="liliErrorBanner" class="lili-error-banner" hidden role="alert"></div>

      <div class="lili-player-stage">
        <section class="lili-card">
          <div class="lili-card-head">
            <span>🐾 Lienzo de Lili</span>
            <div style="display:flex;gap:6px;">
              <button id="liliBtnGrid" type="button" class="lili-btn" style="padding:3px 8px;font-size:0.76rem;">Cuadrícula: Sí</button>
            </div>
          </div>
          <div class="lili-canvas-box">
            <canvas id="liliAutoCanvas"></canvas>
            <div id="liliAutoCoords" class="lili-coords">x: 0, y: 0 | 0°</div>
          </div>
        </section>

        <section class="lili-card">
          <div class="lili-card-head">
            <span>Consola Interactiva</span>
            <button id="liliBtnClearOut" type="button" class="lili-btn" style="padding:3px 8px;font-size:0.76rem;">Limpiar</button>
          </div>
          <div class="lili-console-box">
            <div id="liliAutoConsole" class="lili-console-out" aria-live="polite"></div>
            <div id="liliAutoAskBar" class="lili-ask-bar" hidden>
              <span id="liliAutoAskLabel" class="lili-ask-label">Pregunta:</span>
              <input id="liliAutoAskInput" type="text" class="lili-ask-input" placeholder="Escribe y presiona Enter..." />
              <button id="liliAutoAskSend" type="button" class="lili-btn lili-btn-primary" style="padding:5px 10px;">Enviar</button>
            </div>
          </div>
        </section>
      </div>
    `;

    document.body.appendChild(shell);

    const titleEl = shell.querySelector('#liliEmbedTitle');
    titleEl.textContent = opts.title || document.title || 'Lili Code — Ejecución Directa';

    return {
      shell,
      titleEl,
      fileBadge: shell.querySelector('#liliEmbedFileBadge'),
      libsInfo: shell.querySelector('#liliEmbedLibsInfo'),
      btnRun: shell.querySelector('#liliBtnRun'),
      btnStop: shell.querySelector('#liliBtnStop'),
      btnReload: shell.querySelector('#liliBtnReload'),
      btnPickMain: shell.querySelector('#liliBtnPickMain'),
      btnPickLib: shell.querySelector('#liliBtnPickLib'),
      btnBannerPick: shell.querySelector('#liliBtnBannerPick'),
      inputMain: shell.querySelector('#liliInputMain'),
      inputLibs: shell.querySelector('#liliInputLibs'),
      localNotice: shell.querySelector('#liliLocalNotice'),
      noticeTitle: shell.querySelector('#liliNoticeTitle'),
      noticeDesc: shell.querySelector('#liliNoticeDesc'),
      errorBanner: shell.querySelector('#liliErrorBanner'),
      canvas: shell.querySelector('#liliAutoCanvas'),
      coords: shell.querySelector('#liliAutoCoords'),
      btnGrid: shell.querySelector('#liliBtnGrid'),
      consoleOut: shell.querySelector('#liliAutoConsole'),
      btnClearOut: shell.querySelector('#liliBtnClearOut'),
      askBar: shell.querySelector('#liliAutoAskBar'),
      askLabel: shell.querySelector('#liliAutoAskLabel'),
      askInput: shell.querySelector('#liliAutoAskInput'),
      askSend: shell.querySelector('#liliAutoAskSend')
    };
  }

  /**
   * Ejecuta un código `.lili` conectándolo a un `<canvas>` y contenedor de consola existentes
   * o a la interfaz automática del reproductor.
   */
  function crearControladorEjecucion(config = {}) {
    const { compilar } = LiliCode.Compiler;
    const { LiliDBEngine } = LiliCode.LiliDB;
    const { TurtleCanvas } = LiliCode.TurtleCanvas;
    const { WorkerRunner } = LiliCode.WorkerRunner;

    const customCanvas = config.canvasSelector ? document.querySelector(config.canvasSelector) : null;
    const customConsole = config.consoleSelector ? document.querySelector(config.consoleSelector) : null;

    const useAutoUI = !customCanvas && !customConsole;
    const ui = useAutoUI ? crearInterfazAutomatica({ title: config.title }) : null;

    const db = new LiliDBEngine();
    const canvasEl = customCanvas || (ui ? ui.canvas : null);
    const turtle = canvasEl ? new TurtleCanvas(canvasEl) : null;
    const runner = new WorkerRunner();

    /** @type {Map<string, {name: string, code: string, enabled: boolean, autoInclude: boolean}>} */
    const librariesMap = new Map();
    let mainSource = config.initialCode || '';
    let mainFileName = config.fileName || 'programa.lili';
    let mainFileHandle = null; // FileSystemFileHandle para recarga en 1 clic en file://

    if (Array.isArray(config.libraries)) {
      for (const lib of config.libraries) {
        if (lib && lib.name && typeof lib.code === 'string') {
          librariesMap.set(lib.name, {
            name: lib.name,
            code: lib.code,
            enabled: true,
            autoInclude: lib.autoInclude !== false
          });
        }
      }
    }

    function printLine(text, kind = '') {
      if (ui) {
        const div = document.createElement('div');
        if (kind === 'sys') div.className = 'lili-cline-sys';
        else if (kind === 'ask') div.className = 'lili-cline-ask';
        else if (kind === 'err') div.className = 'lili-cline-err';
        div.textContent = text;
        ui.consoleOut.appendChild(div);
        ui.consoleOut.scrollTop = ui.consoleOut.scrollHeight;
      } else if (customConsole) {
        const line = document.createElement('div');
        line.textContent = text;
        if (kind === 'err') line.style.color = '#dc2626';
        customConsole.appendChild(line);
        customConsole.scrollTop = customConsole.scrollHeight;
      } else {
        console.log('[Lili Code]', text);
      }
    }

    function clearConsole() {
      if (ui) ui.consoleOut.innerHTML = '';
      else if (customConsole) customConsole.innerHTML = '';
    }

    function actualizarCabeceraUI(usedLibs = []) {
      if (!ui) return;
      ui.fileBadge.textContent = mainFileName;
      const adjuntas = Array.from(librariesMap.keys());
      const todas = Array.from(new Set([...adjuntas, ...usedLibs]));
      ui.libsInfo.textContent = todas.length > 0
        ? `📦 Librerías activas: ${todas.join(', ')}`
        : '';
    }

    function mostrarErrorUI(err) {
      const msg = err.formatPlain ? err.formatPlain() : `${err.title || 'Error'}: ${err.detail || err.message || ''}`;
      if (ui) {
        ui.errorBanner.hidden = false;
        ui.errorBanner.innerHTML = '';
        const strong = document.createElement('strong');
        const loc = err.libraryName
          ? `Librería "${err.libraryName}" (línea ${err.libraryLine || err.line})`
          : `Línea ${err.line || 1}`;
        strong.textContent = `🐾 Lili encontró un detalle en ${loc}: ${err.title || ''}`;
        const detail = document.createElement('div');
        detail.textContent = err.detail || err.message || '';
        const sug = document.createElement('div');
        sug.style.marginTop = '4px';
        sug.style.color = '#14532d';
        sug.style.fontWeight = '600';
        sug.textContent = err.suggestion ? `Cómo resolverlo: ${err.suggestion}` : '';
        ui.errorBanner.appendChild(strong);
        ui.errorBanner.appendChild(detail);
        if (err.suggestion) ui.errorBanner.appendChild(sug);
      } else {
        printLine(msg, 'err');
      }
    }

    function ocultarErrorUI() {
      if (ui) ui.errorBanner.hidden = true;
    }

    function setRunningState(running) {
      if (!ui) return;
      ui.btnRun.disabled = running;
      ui.btnStop.disabled = !running;
      if (!running) ui.askBar.hidden = true;
    }

    function ejecutarActual() {
      runner.stop();
      ocultarErrorUI();
      clearConsole();
      if (turtle) {
        turtle.resizeToContainer();
        turtle.reset();
      }

      if (!mainSource || !mainSource.trim()) {
        if (ui) ui.localNotice.hidden = false;
        printLine('Esperando un archivo .lili para ejecutar...', 'sys');
        return;
      }

      if (ui) ui.localNotice.hidden = true;

      const libsArray = Array.from(librariesMap.values());
      const compiled = compilar(mainSource, { libraries: libsArray });
      actualizarCabeceraUI(compiled.usedLibraries || []);

      if (!compiled.ok) {
        mostrarErrorUI(compiled.error);
        printLine(`No se pudo iniciar por un detalle en el código (línea ${compiled.error.line}).`, 'err');
        return;
      }

      setRunningState(true);
      printLine(`🐾 Ejecutando ${mainFileName}...`, 'sys');
      notificarUsoReproductorOnline(mainFileName);

      runner.run({
        workerCode: compiled.workerCode,
        dbSnapshot: db.getSnapshot(),
        onPrint(txt) {
          printLine(txt);
        },
        onClearConsole() {
          clearConsole();
        },
        onTurtleBatch(cmds) {
          if (!turtle) return;
          for (const c of cmds) turtle.applyCommand(c.cmd, c.args);
          turtle.render();
          if (ui) {
            ui.coords.textContent = `x: ${Math.round(turtle.x)}, y: ${Math.round(turtle.y)} | ${Math.round(((turtle.angleDeg % 360) + 360) % 360)}°`;
          }
        },
        onDbMutation(mut) {
          if (mut.op === 'guardar') db.guardar(mut.tabla, mut.clave, mut.valor);
          else if (mut.op === 'borrar') db.borrar(mut.tabla, mut.clave);
          else if (mut.op === 'limpiar') db.limpiarTabla(mut.tabla);
        },
        onAsk(promptText) {
          if (ui) {
            ui.askLabel.textContent = promptText || 'Respuesta:';
            ui.askInput.value = '';
            ui.askBar.hidden = false;
            ui.askInput.focus();
          } else {
            const ans = (typeof window !== 'undefined' && typeof window.prompt === 'function')
              ? (window.prompt(promptText || 'Respuesta:') || '')
              : '';
            if (customConsole) printLine(`${promptText} ${ans}`, 'ask');
            runner.sendAnswer(ans);
          }
        },
        onError(errObj) {
          setRunningState(false);
          mostrarErrorUI(errObj);
          printLine(`🐾 Ejecución detenida en línea ${errObj.line}: ${errObj.title}`, 'err');
        },
        onDone(stats) {
          setRunningState(false);
          printLine(`✓ Programa finalizado (${stats.ms} ms).`, 'sys');
        }
      });
    }

    // Eventos interactivos si usamos la Auto-UI
    if (ui) {
      ui.btnRun.addEventListener('click', ejecutarActual);
      ui.btnStop.addEventListener('click', () => {
        runner.stop();
        setRunningState(false);
        printLine('■ Ejecución detenida.', 'sys');
      });
      ui.btnClearOut.addEventListener('click', clearConsole);
      ui.btnGrid.addEventListener('click', () => {
        if (!turtle) return;
        turtle.setGrid(!turtle.showGrid);
        ui.btnGrid.textContent = turtle.showGrid ? 'Cuadrícula: Sí' : 'Cuadrícula: No';
      });

      const enviarAsk = () => {
        const val = ui.askInput.value;
        const p = ui.askLabel.textContent;
        ui.askBar.hidden = true;
        printLine(`${p} ${val}`, 'ask');
        runner.sendAnswer(val);
      };
      ui.askSend.addEventListener('click', enviarAsk);
      ui.askInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          enviarAsk();
        }
      });

      const elegirArchivoPrincipal = async () => {
        if (typeof window.showOpenFilePicker === 'function') {
          try {
            const [handle] = await window.showOpenFilePicker({
              types: [{ description: 'Programa Lili Code (.lili)', accept: { 'text/plain': ['.lili', '.txt'] } }],
              multiple: false
            });
            if (handle) {
              mainFileHandle = handle;
              const file = await handle.getFile();
              mainFileName = file.name;
              mainSource = await file.text();
              ui.btnReload.hidden = false;
              ejecutarActual();
            }
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        ui.inputMain.click();
      };

      ui.btnPickMain.addEventListener('click', elegirArchivoPrincipal);
      ui.btnBannerPick.addEventListener('click', elegirArchivoPrincipal);

      ui.btnReload.addEventListener('click', async () => {
        if (!mainFileHandle) return;
        try {
          const file = await mainFileHandle.getFile();
          mainFileName = file.name;
          mainSource = await file.text();
          ejecutarActual();
        } catch (_) {
          elegirArchivoPrincipal();
        }
      });

      ui.inputMain.addEventListener('change', async () => {
        const file = ui.inputMain.files && ui.inputMain.files[0];
        if (!file) return;
        mainFileHandle = null;
        ui.btnReload.hidden = true;
        mainFileName = file.name;
        mainSource = await file.text();
        ui.inputMain.value = '';
        ejecutarActual();
      });

      ui.btnPickLib.addEventListener('click', () => ui.inputLibs.click());
      ui.inputLibs.addEventListener('change', async () => {
        const files = Array.from(ui.inputLibs.files || []);
        for (const f of files) {
          const text = await f.text();
          librariesMap.set(f.name, { name: f.name, code: text, enabled: true, autoInclude: true });
        }
        ui.inputLibs.value = '';
        actualizarCabeceraUI();
        if (mainSource.trim()) ejecutarActual();
      });

      // Soporte de Arrastrar y Soltar (.lili principal y librerías .lili)
      window.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        ui.shell.classList.add('lili-drop-active');
      });
      window.addEventListener('dragleave', (ev) => {
        if (ev.target === document.documentElement || ev.target === document.body) {
          ui.shell.classList.remove('lili-drop-active');
        }
      });
      window.addEventListener('drop', async (ev) => {
        ev.preventDefault();
        ui.shell.classList.remove('lili-drop-active');
        const files = Array.from((ev.dataTransfer && ev.dataTransfer.files) || [])
          .filter(f => /\.(lili|txt)$/i.test(f.name));
        if (files.length === 0) return;

        if (files.length === 1) {
          mainFileName = files[0].name;
          mainSource = await files[0].text();
        } else {
          // Si sueltan varios archivos, buscar el que coincida con data-src o "programa.lili", y el resto como librerías
          let primary = files.find(f => f.name.toLowerCase() === mainFileName.toLowerCase()) ||
            files.find(f => /programa|main|inicio/i.test(f.name)) ||
            files[0];
          for (const f of files) {
            const txt = await f.text();
            if (f === primary) {
              mainFileName = f.name;
              mainSource = txt;
            } else {
              librariesMap.set(f.name, { name: f.name, code: txt, enabled: true, autoInclude: true });
            }
          }
        }
        ejecutarActual();
      });

      window.addEventListener('resize', () => {
        if (turtle) turtle.resizeToContainer();
      });
      setTimeout(() => {
        if (turtle) turtle.resizeToContainer();
      }, 20);
    }

    return {
      ui,
      librariesMap,
      setMainProgram(name, code) {
        mainFileName = name || 'programa.lili';
        mainSource = code || '';
        actualizarCabeceraUI();
      },
      addLibrary(name, code, autoInclude = true) {
        librariesMap.set(name, { name, code, enabled: true, autoInclude });
        actualizarCabeceraUI();
      },
      showLocalFilePrompt(expectedFileName) {
        if (!ui) return;
        ui.fileBadge.textContent = expectedFileName || 'programa.lili';
        ui.noticeTitle.textContent = `📂 Selecciona "${expectedFileName}" para comenzar`;
        ui.noticeDesc.innerHTML =
          `Abriste esta página directamente desde tu computador (<code>file://</code>). ` +
          `Elige <strong>${expectedFileName}</strong> una vez (o arrástralo aquí) y luego usa el botón <strong>↻ Recargar archivo</strong> cada vez que guardes cambios en tu editor.`;
        ui.localNotice.hidden = false;
      },
      run: ejecutarActual
    };
  }

  /**
   * Notifica de forma silenciosa y asíncrona una ejecución en el reproductor web
   * si el servidor dispone de `api/index.php` (sin errores cuando se usa offline).
   */
  function notificarUsoReproductorOnline(fileName) {
    try {
      if (typeof window === 'undefined' || typeof fetch !== 'function') return;
      const baseHref = (loaderScriptEl && loaderScriptEl.src) ? loaderScriptEl.src : window.location.href;
      if (!/^https?:/i.test(baseHref)) return;
      const apiUrl = new URL('api/index.php?action=track', baseHref).href;
      fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'player_run', target: String(fileName || 'programa.lili').slice(0, 80) }),
        keepalive: true
      }).catch(() => {});
    } catch (_) {}
  }

  /**
   * Auto-arranque al cargar una página HTML externa que incluya `lili.js`.
   */
  async function autoIniciarDesdeHTML() {
    if (typeof document === 'undefined') return;
    // No activar el modo standalone si estamos dentro del IDE Traductor completo
    if (document.getElementById('workspace') && document.getElementById('codeEditor')) {
      return;
    }

    const params = new URLSearchParams(window.location.search || '');
    const attrSrc = loaderScriptEl && (loaderScriptEl.getAttribute('data-src') || loaderScriptEl.getAttribute('data-programa'));
    const attrLibs = loaderScriptEl && (loaderScriptEl.getAttribute('data-libs') || loaderScriptEl.getAttribute('data-librerias'));
    const attrTitle = loaderScriptEl && loaderScriptEl.getAttribute('data-title');
    const attrCanvas = loaderScriptEl && loaderScriptEl.getAttribute('data-canvas');
    const attrConsole = loaderScriptEl && loaderScriptEl.getAttribute('data-console');
    const isPlayerPage = Boolean(loaderScriptEl && loaderScriptEl.hasAttribute('data-player'));

    const targetSrc = params.get('src') || params.get('programa') || attrSrc || '';
    const rawLibsList = [
      ...(attrLibs ? attrLibs.split(',') : []),
      ...(params.get('libs') ? params.get('libs').split(',') : [])
    ].map(s => s.trim()).filter(Boolean);

    const liliScripts = Array.from(document.querySelectorAll('script[type="text/lili"], script[type="application/lili"]'));
    const shareHelper = LiliCode.PlaygroundShare || null;
    const sharedInfo = shareHelper ? shareHelper.extractShareFromLocation(window.location) : null;

    // Si no hay data-src, ni ?src=, ni enlace compartido, ni etiquetas <script type="text/lili">, ni modo reproductor, salir en silencio
    if (!targetSrc && !sharedInfo && liliScripts.length === 0 && !isPlayerPage) {
      return;
    }

    // Determinar selectores opcionales de canvas/consola desde el último <script type="text/lili"> principal
    const mainScriptTag = [...liliScripts].reverse().find(s => !s.hasAttribute('data-library') && !s.hasAttribute('data-libreria'));
    const canvasSelector = (mainScriptTag && mainScriptTag.getAttribute('data-canvas')) || attrCanvas || null;
    const consoleSelector = (mainScriptTag && mainScriptTag.getAttribute('data-console')) || attrConsole || null;

    const controller = crearControladorEjecucion({
      title: attrTitle || document.title || 'Lili Code',
      canvasSelector,
      consoleSelector,
      fileName: targetSrc ? targetSrc.split('/').pop() : 'programa.lili'
    });

    // 0. Si la URL contiene un programa compartido Playground (`#lili=...` o `?p=<slug>`)
    if (sharedInfo && shareHelper) {
      try {
        let sharedPayload = null;
        if (sharedInfo.type === 'inline') {
          sharedPayload = await shareHelper.decodePlaygroundPayload(sharedInfo.token);
        } else if (sharedInfo.type === 'short' && typeof fetch === 'function') {
          const baseHref = (loaderScriptEl && loaderScriptEl.src) ? loaderScriptEl.src : window.location.href;
          const apiUrl = new URL(`api/index.php?action=share_get&id=${encodeURIComponent(sharedInfo.slug)}`, baseHref).href;
          const res = await fetch(apiUrl);
          const data = await res.json();
          if (data && data.ok && data.share) {
            sharedPayload = data.share;
          }
        }

        if (sharedPayload && sharedPayload.code) {
          if (Array.isArray(sharedPayload.libraries)) {
            for (const lib of sharedPayload.libraries) {
              if (lib && lib.name && lib.code) {
                controller.addLibrary(lib.name, lib.code, true);
              }
            }
          }
          await cargarDependenciasRemotas(sharedPayload.code, window.location.href, controller.librariesMap);
          controller.setMainProgram(sharedPayload.fileName || 'compartido.lili', sharedPayload.code);
          controller.run();
          return;
        }
      } catch (_) {}
    }

    // 1. Cargar librerías declaradas en `data-libs` / `?libs=`
    for (const libUrl of rawLibsList) {
      const stdResolved = LiliCode.Compiler.resolverLibreria(libUrl, []);
      if (stdResolved) {
        controller.addLibrary(stdResolved.name, stdResolved.code, true);
        continue;
      }
      try {
        const fullUrl = resolverUrlRelativa(libUrl, window.location.href);
        const code = await descargarTexto(fullUrl);
        controller.addLibrary(libUrl.split('/').pop(), code, true);
      } catch (_) {}
    }

    // 2. Procesar etiquetas <script type="text/lili"> (librerías y código principal)
    for (const tag of liliScripts) {
      const isLib = tag.hasAttribute('data-library') || tag.hasAttribute('data-libreria') || (tag !== mainScriptTag);
      const tagSrc = tag.getAttribute('src');
      const tagName = tag.getAttribute('data-name') || (tagSrc ? tagSrc.split('/').pop() : 'libreria.lili');

      if (tagSrc) {
        try {
          const fullUrl = resolverUrlRelativa(tagSrc, window.location.href);
          const code = await descargarTexto(fullUrl);
          if (isLib) {
            controller.addLibrary(tagName, code, true);
          } else {
            await cargarDependenciasRemotas(code, fullUrl, controller.librariesMap);
            controller.setMainProgram(tagName, code);
          }
        } catch (_) {
          if (!isLib) {
            controller.showLocalFilePrompt(tagName);
            return;
          }
        }
      } else {
        const inlineCode = tag.textContent || '';
        if (isLib) {
          controller.addLibrary(tagName, inlineCode, true);
        } else {
          try {
            await cargarDependenciasRemotas(inlineCode, window.location.href, controller.librariesMap);
          } catch (_) {}
          controller.setMainProgram(tag.getAttribute('data-name') || 'programa.lili', inlineCode);
        }
      }
    }

    // 3. Si se indicó `data-src="programa.lili"` o `?src=programa.lili`
    if (targetSrc) {
      const cleanFileName = targetSrc.split('/').pop() || 'programa.lili';
      try {
        const fullUrl = resolverUrlRelativa(targetSrc, window.location.href);
        const code = await descargarTexto(fullUrl);
        await cargarDependenciasRemotas(code, fullUrl, controller.librariesMap);
        controller.setMainProgram(cleanFileName, code);
        controller.run();
        return;
      } catch (_) {
        controller.showLocalFilePrompt(cleanFileName);
        return;
      }
    }

    // 4. Si había un `<script type="text/lili">` principal en línea, ejecutarlo; si es reproductor vacío, mostrar aviso de carga
    if (mainScriptTag) {
      controller.run();
    } else if (isPlayerPage) {
      controller.showLocalFilePrompt('programa.lili');
    }
  }

  const exported = {
    crearControladorEjecucion,
    autoIniciarDesdeHTML,
    cargarDependenciasRemotas
  };
  LiliCode.Embed = exported;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoIniciarDesdeHTML);
    } else {
      autoIniciarDesdeHTML();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
