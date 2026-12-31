/**
 * ============================================================================
 * LILI CODE — Motor de Control de Cambios y Versiones (`version-control.js`)
 * ============================================================================
 * Proporciona un sistema educativo y 100 % local de control de versiones para
 * los programas `.lili` de estudiantes y docentes:
 *  - Historial por archivo con etiquetas secuenciales (`v1`, `v2`, `v3`...)
 *  - Puntos de guardado manuales, hitos automáticos al ejecutar sin errores
 *    y respaldos automáticos antes de restaurar, abrir archivos o cargar ejemplos
 *  - Comparador de diferencias línea por línea (algoritmo LCS)
 *  - Exportación e importación de historiales `.lili-historial.json`
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const DEFAULT_STORAGE_KEY = 'lilicode_version_history_v1';
  const DEFAULT_MAX_VERSIONS = 40;
  const MAX_LCS_CELLS = 250000;

  /**
   * Normaliza saltos de línea CRLF/CR a LF sin alterar espacios ni contenido.
   * @param {string} code
   * @returns {string}
   */
  function normalizarCodigo(code) {
    if (typeof code !== 'string') return '';
    return code.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  }

  /**
   * Divide un código fuente en líneas individuales normalizadas.
   * Un texto vacío (`""`) se representa como `[]` (0 líneas).
   * @param {string} code
   * @returns {string[]}
   */
  function dividirLineas(code) {
    const norm = normalizarCodigo(code);
    if (norm.length === 0) return [];
    return norm.split('\n');
  }

  /**
   * Calcula las diferencias línea por línea entre dos textos usando
   * optimización de prefijo/sufijo común + Subsecuencia Común Más Larga (LCS).
   *
   * @param {string} oldCode - Código base o anterior
   * @param {string} newCode - Código nuevo o comparado
   * @returns {{
   *   rows: Array<{ type: 'same'|'remove'|'add', oldLine: number|null, newLine: number|null, text: string }>,
   *   stats: { added: number, removed: number, unchanged: number, hasChanges: boolean }
   * }}
   */
  function calcularDiffLineas(oldCode, newCode) {
    const oldLines = dividirLineas(oldCode);
    const newLines = dividirLineas(newCode);

    let start = 0;
    while (
      start < oldLines.length &&
      start < newLines.length &&
      oldLines[start] === newLines[start]
    ) {
      start++;
    }

    let oldEnd = oldLines.length - 1;
    let newEnd = newLines.length - 1;
    while (
      oldEnd >= start &&
      newEnd >= start &&
      oldLines[oldEnd] === newLines[newEnd]
    ) {
      oldEnd--;
      newEnd--;
    }

    const rows = [];

    // 1. Prefijo sin cambios
    for (let i = 0; i < start; i++) {
      rows.push({
        type: 'same',
        oldLine: i + 1,
        newLine: i + 1,
        text: oldLines[i]
      });
    }

    // 2. Tramo central modificado
    const midOld = oldLines.slice(start, oldEnd + 1);
    const midNew = newLines.slice(start, newEnd + 1);
    const m = midOld.length;
    const n = midNew.length;

    if (m === 0 && n > 0) {
      for (let j = 0; j < n; j++) {
        rows.push({
          type: 'add',
          oldLine: null,
          newLine: start + j + 1,
          text: midNew[j]
        });
      }
    } else if (n === 0 && m > 0) {
      for (let i = 0; i < m; i++) {
        rows.push({
          type: 'remove',
          oldLine: start + i + 1,
          newLine: null,
          text: midOld[i]
        });
      }
    } else if (m > 0 && n > 0) {
      if (m * n <= MAX_LCS_CELLS) {
        const cols = n + 1;
        const dp = new Int32Array((m + 1) * cols);

        for (let i = m - 1; i >= 0; i--) {
          for (let j = n - 1; j >= 0; j--) {
            if (midOld[i] === midNew[j]) {
              dp[i * cols + j] = dp[(i + 1) * cols + (j + 1)] + 1;
            } else {
              const down = dp[(i + 1) * cols + j];
              const right = dp[i * cols + (j + 1)];
              dp[i * cols + j] = down >= right ? down : right;
            }
          }
        }

        let i = 0;
        let j = 0;
        while (i < m && j < n) {
          if (midOld[i] === midNew[j]) {
            rows.push({
              type: 'same',
              oldLine: start + i + 1,
              newLine: start + j + 1,
              text: midOld[i]
            });
            i++;
            j++;
          } else if (dp[(i + 1) * cols + j] >= dp[i * cols + (j + 1)]) {
            rows.push({
              type: 'remove',
              oldLine: start + i + 1,
              newLine: null,
              text: midOld[i]
            });
            i++;
          } else {
            rows.push({
              type: 'add',
              oldLine: null,
              newLine: start + j + 1,
              text: midNew[j]
            });
            j++;
          }
        }
        while (i < m) {
          rows.push({
            type: 'remove',
            oldLine: start + i + 1,
            newLine: null,
            text: midOld[i]
          });
          i++;
        }
        while (j < n) {
          rows.push({
            type: 'add',
            oldLine: null,
            newLine: start + j + 1,
            text: midNew[j]
          });
          j++;
        }
      } else {
        // Respaldo lineal para archivos extraordinariamente extensos
        for (let i = 0; i < m; i++) {
          rows.push({
            type: 'remove',
            oldLine: start + i + 1,
            newLine: null,
            text: midOld[i]
          });
        }
        for (let j = 0; j < n; j++) {
          rows.push({
            type: 'add',
            oldLine: null,
            newLine: start + j + 1,
            text: midNew[j]
          });
        }
      }
    }

    // 3. Sufijo sin cambios
    const suffixCount = oldLines.length - 1 - oldEnd;
    for (let k = 0; k < suffixCount; k++) {
      const oIdx = oldEnd + 1 + k;
      const nIdx = newEnd + 1 + k;
      rows.push({
        type: 'same',
        oldLine: oIdx + 1,
        newLine: nIdx + 1,
        text: oldLines[oIdx]
      });
    }

    let added = 0;
    let removed = 0;
    let unchanged = 0;
    for (const r of rows) {
      if (r.type === 'add') added++;
      else if (r.type === 'remove') removed++;
      else unchanged++;
    }

    return {
      rows,
      stats: {
        added,
        removed,
        unchanged,
        hasChanges: added > 0 || removed > 0
      }
    };
  }

  /**
   * Formatea una fecha ISO en español legible para estudiantes.
   * @param {string|number|Date} value
   * @param {Date} [nowRef]
   * @returns {string}
   */
  function formatearFechaVersion(value, nowRef = new Date()) {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return '';

    const pad = (n) => String(n).padStart(2, '0');
    const hhmm = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

    const esHoy =
      d.getFullYear() === nowRef.getFullYear() &&
      d.getMonth() === nowRef.getMonth() &&
      d.getDate() === nowRef.getDate();

    if (esHoy) {
      return `Hoy ${hhmm}`;
    }
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /**
   * Etiqueta legible en español para cada tipo de punto de versión.
   * @param {string} kind
   * @returns {{ badge: string, defaultMessage: string }}
   */
  function describirTipoVersion(kind) {
    switch (kind) {
      case 'inicial':
        return { badge: 'Base', defaultMessage: 'Versión inicial del programa' };
      case 'auto':
        return { badge: 'Auto • Ejecución', defaultMessage: 'Guardado automático al ejecutar sin errores' };
      case 'respaldo':
        return { badge: 'Respaldo seguro', defaultMessage: 'Respaldo automático de seguridad' };
      case 'manual':
      default:
        return { badge: 'Manual', defaultMessage: 'Punto de guardado manual' };
    }
  }

  /**
   * Almacén persistente de historial de versiones por archivo `.lili`.
   */
  class VersionHistoryStore {
    /**
     * @param {Object} [options]
     * @param {Storage|Object} [options.storage] - Adaptador compatible con `getItem`/`setItem`
     * @param {string} [options.storageKey]
     * @param {number} [options.maxVersionsPerFile]
     */
    constructor(options = {}) {
      this.storageKey = options.storageKey || DEFAULT_STORAGE_KEY;
      this.maxVersionsPerFile = Math.max(5, Number(options.maxVersionsPerFile) || DEFAULT_MAX_VERSIONS);
      this.storage = options.storage !== undefined
        ? options.storage
        : (typeof localStorage !== 'undefined' ? localStorage : null);
      this._listeners = [];
      this._state = { schemaVersion: 1, projects: {} };
      this._load();
    }

    onChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }

    _notify() {
      for (const fn of this._listeners) {
        try { fn(); } catch (_) {}
      }
    }

    _load() {
      if (!this.storage || typeof this.storage.getItem !== 'function') return;
      try {
        const raw = this.storage.getItem(this.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.projects && typeof parsed.projects === 'object') {
          this._state = {
            schemaVersion: 1,
            projects: parsed.projects
          };
        }
      } catch (_) {}
    }

    _save() {
      if (!this.storage || typeof this.storage.setItem !== 'function') return;
      try {
        this.storage.setItem(this.storageKey, JSON.stringify(this._state));
      } catch (_) {}
    }

    /**
     * Normaliza el nombre de archivo `.lili` usado como clave de proyecto.
     * @param {string} fileName
     * @returns {{ key: string, displayName: string }}
     */
    normalizarProyecto(fileName) {
      const clean = String(fileName || 'programa.lili').trim() || 'programa.lili';
      const withExt = /\.lili$/i.test(clean) ? clean : `${clean}.lili`;
      return {
        key: withExt.toLowerCase(),
        displayName: withExt
      };
    }

    _ensureProject(fileName) {
      const { key, displayName } = this.normalizarProyecto(fileName);
      if (!this._state.projects[key]) {
        this._state.projects[key] = {
          fileName: displayName,
          nextSeq: 1,
          activeVersionId: null,
          versions: []
        };
      } else {
        this._state.projects[key].fileName = displayName;
      }
      return this._state.projects[key];
    }

    /**
     * Devuelve las versiones de un archivo ordenadas de la más reciente a la más antigua.
     * @param {string} fileName
     * @returns {Array}
     */
    listarVersiones(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return [];
      return proj.versions.slice().reverse();
    }

    /**
     * Obtiene la versión más reciente registrada para el archivo, o `null`.
     * @param {string} fileName
     * @returns {Object|null}
     */
    obtenerUltimaVersion(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions) || proj.versions.length === 0) return null;
      return proj.versions[proj.versions.length - 1];
    }

    /**
     * Obtiene la versión activa (base actual en el editor) para el archivo.
     * Si el usuario restauró una versión previa o recargó un ejemplo original,
     * devuelve esa versión activa en lugar de asumir siempre la última cronológica.
     * @param {string} fileName
     * @returns {Object|null}
     */
    obtenerVersionActiva(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions) || proj.versions.length === 0) return null;
      if (proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string') {
        return null;
      }
      if (proj.activeVersionId) {
        const found = proj.versions.find(v => v.id === proj.activeVersionId || v.label === proj.activeVersionId);
        if (found) return found;
      }
      return proj.versions[proj.versions.length - 1];
    }

    /**
     * Busca una versión específica por su `id` o etiqueta (`v1`, `v2`...).
     * @param {string} fileName
     * @param {string} idOrLabel
     * @returns {Object|null}
     */
    obtenerVersion(fileName, idOrLabel) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return null;
      return proj.versions.find(v => v.id === idOrLabel || v.label === idOrLabel) || null;
    }

    /**
     * Obtiene la versión inmediatamente anterior en orden cronológico.
     * @param {string} fileName
     * @param {string} versionId
     * @returns {Object|null}
     */
    obtenerVersionAnterior(fileName, versionId) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return null;
      const idx = proj.versions.findIndex(v => v.id === versionId || v.label === versionId);
      if (idx <= 0) return null;
      return proj.versions[idx - 1];
    }

    /**
     * Indica si el código actual del editor difiere de la versión base activa.
     * @param {string} fileName
     * @param {string} currentCode
     * @returns {boolean}
     */
    tieneCambiosSinGuardar(fileName, currentCode) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      const normCurrent = normalizarCodigo(currentCode);
      if (proj && proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string') {
        return proj.cleanBaseCode !== normCurrent;
      }
      const active = this.obtenerVersionActiva(fileName);
      if (!active) return normCurrent.trim().length > 0;
      return normalizarCodigo(active.code) !== normCurrent;
    }

    /**
     * Crea la versión base `v1` si el archivo aún no posee historial, o sincroniza
     * el puntero activo si el código cargado ya coincide con una versión existente.
     * @param {string} fileName
     * @param {string} code
     * @param {string} [message]
     * @returns {Object|null}
     */
    asegurarVersionInicial(fileName, code, message = 'Versión inicial del programa') {
      const normCode = normalizarCodigo(code);
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (proj && Array.isArray(proj.versions) && proj.versions.length > 0) {
        const matching = proj.versions.find(v => v.code === normCode);
        if (matching) {
          if (proj.activeVersionId !== matching.id || proj.cleanBaseCode !== undefined) {
            proj.activeVersionId = matching.id;
            delete proj.cleanBaseCode;
            this._save();
            this._notify();
          }
          return matching;
        }
        return this.obtenerVersionActiva(fileName) || this.obtenerUltimaVersion(fileName);
      }
      if (normCode.trim().length === 0) return null;
      const res = this.guardarVersion(fileName, {
        code,
        message,
        kind: 'inicial',
        compileOk: true
      });
      return res.version;
    }

    /**
     * Registra la carga limpia de un ejemplo del catálogo sin tratarlo como una
     * nueva versión modificada. Si el ejemplo ya tenía su versión base, reutiliza
     * esa base como versión activa; si nunca se había abierto, establece su base `v1`.
     *
     * @param {string} fileName
     * @param {string} code
     * @param {string} [title]
     * @returns {{ created: boolean, version: Object|null, reason: string }}
     */
    cargarEjemplo(fileName, code, title = '') {
      const proj = this._ensureProject(fileName);
      const normCode = normalizarCodigo(code || '');
      const baseMsg = title ? `Ejemplo base: ${title}` : 'Ejemplo del catálogo';

      if (proj.versions.length === 0) {
        if (normCode.trim().length === 0) {
          return { created: false, version: null, reason: 'empty' };
        }
        const res = this.guardarVersion(fileName, {
          code: normCode,
          message: baseMsg,
          kind: 'inicial',
          compileOk: true
        });
        return { created: res.created, version: res.version, reason: 'initial_base' };
      }

      // Buscar si ya existe la versión base con este mismo código (priorizando kind === 'inicial')
      const exactInitial = proj.versions.find(v => v.kind === 'inicial' && v.code === normCode);
      const exactAny = exactInitial || proj.versions.find(v => v.code === normCode);

      if (exactAny) {
        proj.activeVersionId = exactAny.id;
        delete proj.cleanBaseCode;
        this._save();
        this._notify();
        return { created: false, version: exactAny, reason: 'reused_base' };
      }

      // Si el usuario borró manualmente v1 pero recarga el ejemplo limpio, fijamos base limpia sin crear vN+1
      proj.activeVersionId = null;
      proj.cleanBaseCode = normCode;
      this._save();
      this._notify();
      return { created: false, version: null, reason: 'clean_base' };
    }

    /**
     * Registra una nueva versión del programa `.lili`.
     * Evita duplicados consecutivos si el código no cambió (a menos que `force: true`
     * o que se promueva una captura automática a punto manual con nota propia).
     *
     * @param {string} fileName
     * @param {Object} payload
     * @param {string} payload.code
     * @param {string} [payload.message]
     * @param {'manual'|'auto'|'respaldo'|'inicial'} [payload.kind]
     * @param {boolean} [payload.compileOk]
     * @param {boolean} [payload.force]
     * @returns {{ created: boolean, updated?: boolean, version: Object, reason?: string }}
     */
    guardarVersion(fileName, payload = {}) {
      const proj = this._ensureProject(fileName);
      const normCode = normalizarCodigo(payload.code || '');
      const kind = payload.kind || 'manual';
      const meta = describirTipoVersion(kind);
      const customMessage = typeof payload.message === 'string' ? payload.message.trim() : '';
      const finalMessage = customMessage || meta.defaultMessage;

      const latest = proj.versions.length > 0 ? proj.versions[proj.versions.length - 1] : null;
      const active = this.obtenerVersionActiva(fileName);
      const refVersion = active || latest;

      if (proj.activeVersionId === null && typeof proj.cleanBaseCode === 'string' && proj.cleanBaseCode === normCode && !payload.force) {
        if (kind !== 'manual') {
          return { created: false, updated: false, version: latest, reason: 'unchanged' };
        }
      }

      if (refVersion && refVersion.code === normCode && !payload.force) {
        // Si la captura activa era automática/inicial y el usuario decide etiquetarla manualmente, la promovemos
        if (kind === 'manual' && (customMessage.length > 0 || refVersion.kind !== 'manual')) {
          refVersion.kind = 'manual';
          if (customMessage.length > 0) refVersion.message = customMessage;
          refVersion.createdAt = new Date().toISOString();
          proj.activeVersionId = refVersion.id;
          delete proj.cleanBaseCode;
          this._save();
          this._notify();
          return { created: false, updated: true, version: refVersion, reason: 'promoted' };
        }
        return { created: false, updated: false, version: refVersion, reason: 'unchanged' };
      }

      const diffBaseCode = refVersion
        ? refVersion.code
        : (typeof proj.cleanBaseCode === 'string' ? proj.cleanBaseCode : '');
      const diffStats = calcularDiffLineas(diffBaseCode, normCode).stats;
      const seq = proj.nextSeq++;
      const label = `v${seq}`;
      const nowIso = new Date().toISOString();
      const rand = Math.random().toString(36).slice(2, 7);

      const entry = {
        id: `${label}_${Date.now()}_${rand}`,
        seq,
        label,
        kind,
        message: finalMessage,
        code: normCode,
        createdAt: nowIso,
        lineCount: dividirLineas(normCode).length,
        compileOk: payload.compileOk !== false,
        statsFromPrev: {
          added: diffStats.added,
          removed: diffStats.removed
        }
      };

      proj.versions.push(entry);
      proj.activeVersionId = entry.id;
      delete proj.cleanBaseCode;
      this._recortarHistorial(proj);
      this._save();
      this._notify();

      return { created: true, version: entry };
    }

    /**
     * Mantiene acotada la cantidad de versiones por archivo preservando
     * prioritariamente los puntos de guardado manuales del estudiante.
     */
    _recortarHistorial(proj) {
      while (proj.versions.length > this.maxVersionsPerFile) {
        // Buscar primero la captura automática más antigua (sin tocar la más reciente)
        const autoIdx = proj.versions.findIndex((v, idx) => idx < proj.versions.length - 1 && v.kind === 'auto');
        if (autoIdx >= 0) {
          proj.versions.splice(autoIdx, 1);
        } else {
          proj.versions.shift();
        }
      }
    }

    /**
     * Compara una versión guardada contra el código actual del editor.
     */
    compararConActual(fileName, versionId, currentCode) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      return {
        baseLabel: `${ver.label} (${ver.message})`,
        targetLabel: 'Código actual en el editor',
        diff: calcularDiffLineas(ver.code, currentCode)
      };
    }

    /**
     * Compara una versión guardada contra su versión inmediatamente anterior.
     */
    compararConAnterior(fileName, versionId) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      const prev = this.obtenerVersionAnterior(fileName, ver.id);
      return {
        previousVersion: prev,
        targetVersion: ver,
        baseLabel: prev ? `${prev.label} (${prev.message})` : '(Archivo vacío antes de la primera versión)',
        targetLabel: `${ver.label} (${ver.message})`,
        diff: calcularDiffLineas(prev ? prev.code : '', ver.code)
      };
    }

    /**
     * Prepara la restauración segura de una versión anterior.
     * Si el editor tiene cambios no guardados respecto a la última versión,
     * crea automáticamente un punto de respaldo antes de sobrescribir el editor.
     */
    prepararRestauracion(fileName, versionId, currentCode) {
      const target = this.obtenerVersion(fileName, versionId);
      if (!target) return null;

      const proj = this._ensureProject(fileName);
      let backupVersion = null;
      const normCurrent = normalizarCodigo(currentCode || '');

      if (
        normCurrent.trim().length > 0 &&
        normCurrent !== target.code &&
        this.tieneCambiosSinGuardar(fileName, normCurrent)
      ) {
        const res = this.guardarVersion(fileName, {
          code: normCurrent,
          kind: 'respaldo',
          message: `Respaldo automático antes de restaurar ${target.label}`
        });
        if (res.created) backupVersion = res.version;
      }

      proj.activeVersionId = target.id;
      delete proj.cleanBaseCode;
      this._save();
      this._notify();

      return {
        target,
        backupCreated: Boolean(backupVersion),
        backupVersion
      };
    }

    /**
     * Actualiza la nota o descripción de una versión existente y la marca como manual.
     */
    actualizarNotaVersion(fileName, versionId, newMessage) {
      const ver = this.obtenerVersion(fileName, versionId);
      if (!ver) return null;
      const clean = typeof newMessage === 'string' ? newMessage.trim() : '';
      if (!clean) return ver;
      ver.message = clean;
      if (ver.kind === 'auto') ver.kind = 'manual';
      this._save();
      this._notify();
      return ver;
    }

    /**
     * Elimina una versión individual del historial de un archivo.
     */
    eliminarVersion(fileName, versionId) {
      const { key } = this.normalizarProyecto(fileName);
      const proj = this._state.projects[key];
      if (!proj || !Array.isArray(proj.versions)) return false;
      const idx = proj.versions.findIndex(v => v.id === versionId || v.label === versionId);
      if (idx < 0) return false;
      const removed = proj.versions[idx];
      proj.versions.splice(idx, 1);
      if (proj.activeVersionId && (proj.activeVersionId === removed.id || proj.activeVersionId === removed.label)) {
        const fallback = proj.versions.length > 0 ? proj.versions[proj.versions.length - 1] : null;
        proj.activeVersionId = fallback ? fallback.id : null;
      }
      this._save();
      this._notify();
      return true;
    }

    /**
     * Borra todo el historial de versiones de un archivo específico.
     */
    limpiarHistorialProyecto(fileName) {
      const { key } = this.normalizarProyecto(fileName);
      if (!this._state.projects[key]) return;
      delete this._state.projects[key];
      this._save();
      this._notify();
    }

    /**
     * Exporta el historial completo de un archivo `.lili` en formato JSON portable.
     */
    exportarHistorialJSON(fileName) {
      const proj = this._ensureProject(fileName);
      return JSON.stringify({
        format: 'lili-code-history',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        fileName: proj.fileName,
        nextSeq: proj.nextSeq,
        versions: proj.versions
      }, null, 2);
    }

    /**
     * Importa un archivo `.lili-historial.json` exportado previamente.
     */
    importarHistorialJSON(jsonString, fileNameOverride = null) {
      const parsed = typeof jsonString === 'string' ? JSON.parse(jsonString) : jsonString;
      if (
        !parsed ||
        parsed.format !== 'lili-code-history' ||
        !Array.isArray(parsed.versions)
      ) {
        throw new Error('El archivo no corresponde a un historial válido de Lili Code.');
      }

      const targetName = fileNameOverride || parsed.fileName || 'programa.lili';
      const { key, displayName } = this.normalizarProyecto(targetName);

      const cleanVersions = parsed.versions
        .filter(v => v && typeof v.code === 'string')
        .map((v, idx) => {
          const seq = Number(v.seq) > 0 ? Number(v.seq) : (idx + 1);
          const normCode = normalizarCodigo(v.code);
          return {
            id: String(v.id || `v${seq}_${Date.now()}_${idx}`),
            seq,
            label: String(v.label || `v${seq}`),
            kind: ['manual', 'auto', 'respaldo', 'inicial'].includes(v.kind) ? v.kind : 'manual',
            message: String(v.message || 'Versión importada'),
            code: normCode,
            createdAt: v.createdAt || new Date().toISOString(),
            lineCount: dividirLineas(normCode).length,
            compileOk: v.compileOk !== false,
            statsFromPrev: v.statsFromPrev && typeof v.statsFromPrev === 'object'
              ? { added: Number(v.statsFromPrev.added) || 0, removed: Number(v.statsFromPrev.removed) || 0 }
              : { added: 0, removed: 0 }
          };
        });

      const maxSeq = cleanVersions.reduce((acc, v) => Math.max(acc, v.seq), 0);
      const lastImported = cleanVersions.length > 0 ? cleanVersions[cleanVersions.length - 1] : null;
      this._state.projects[key] = {
        fileName: displayName,
        nextSeq: Math.max(Number(parsed.nextSeq) || 1, maxSeq + 1),
        activeVersionId: lastImported ? lastImported.id : null,
        versions: cleanVersions
      };

      this._recortarHistorial(this._state.projects[key]);
      this._save();
      this._notify();

      return {
        ok: true,
        fileName: displayName,
        count: this._state.projects[key].versions.length
      };
    }
  }

  const exported = {
    VersionHistoryStore,
    calcularDiffLineas,
    normalizarCodigo,
    dividirLineas,
    formatearFechaVersion,
    describirTipoVersion
  };

  LiliCode.VersionControl = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
