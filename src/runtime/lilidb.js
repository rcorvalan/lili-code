/**
 * ============================================================================
 * LILI CODE — Motor de Base de Datos Educativo "LiliDB" (runtime/lilidb.js)
 * ============================================================================
 * Motor tabular simple (Tabla -> Clave -> Valor) diseñado para estudiantes:
 *  - Funciona 100% local en el navegador sin servidor ni internet.
 *  - Persiste automáticamente en `localStorage` para que los puntajes, agendas
 *    y proyectos conserven sus datos al cerrar y volver a abrir `index.html`.
 *  - Notifica cambios en tiempo real al Inspector Visual de Base de Datos.
 *  - Permite importar/exportar toda la base de datos en formato `.json`.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};
  const STORAGE_KEY = 'lilicode_db_v1';

  class LiliDBEngine {
    constructor() {
      /** @type {Object<string, Object<string, string>>} */
      this.tables = {};
      this.listeners = new Set();
      this._load();
    }

    _load() {
      try {
        if (typeof localStorage !== 'undefined') {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              this.tables = this._sanitize(parsed);
            }
          }
        }
      } catch (_) {
        // Si el navegador bloquea localStorage en modo privado estricto, opera en memoria
        this.tables = {};
      }
    }

    _sanitize(obj) {
      const clean = {};
      if (!obj || typeof obj !== 'object') return clean;
      for (const [tName, rows] of Object.entries(obj)) {
        if (rows && typeof rows === 'object' && !Array.isArray(rows)) {
          clean[String(tName)] = {};
          for (const [k, v] of Object.entries(rows)) {
            clean[String(tName)][String(k)] = String(v);
          }
        }
      }
      return clean;
    }

    _save() {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(this.tables));
        }
      } catch (_) {}
      this._notify();
    }

    _notify() {
      const snap = this.getSnapshot();
      for (const fn of this.listeners) {
        try { fn(snap); } catch (_) {}
      }
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    getSnapshot() {
      return JSON.parse(JSON.stringify(this.tables));
    }

    replaceAll(newTables) {
      this.tables = this._sanitize(newTables);
      this._save();
    }

    crearTabla(tabla) {
      const t = String(tabla).trim();
      if (!t) return;
      if (!this.tables[t]) {
        this.tables[t] = {};
        this._save();
      }
    }

    guardar(tabla, clave, valor) {
      const t = String(tabla);
      const k = String(clave);
      const v = String(valor);
      if (!this.tables[t]) this.tables[t] = {};
      this.tables[t][k] = v;
      this._save();
    }

    obtener(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      if (this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k)) {
        return this.tables[t][k];
      }
      return '';
    }

    existe(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      return Boolean(this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k));
    }

    contar(tabla) {
      const t = String(tabla);
      return this.tables[t] ? Object.keys(this.tables[t]).length : 0;
    }

    borrar(tabla, clave) {
      const t = String(tabla);
      const k = String(clave);
      if (this.tables[t] && Object.prototype.hasOwnProperty.call(this.tables[t], k)) {
        delete this.tables[t][k];
        this._save();
      }
    }

    limpiarTabla(tabla) {
      const t = String(tabla);
      this.tables[t] = {};
      this._save();
    }

    eliminarTabla(tabla) {
      const t = String(tabla);
      if (this.tables[t]) {
        delete this.tables[t];
        this._save();
      }
    }

    limpiarTodo() {
      this.tables = {};
      this._save();
    }

    getTableNames() {
      return Object.keys(this.tables).sort();
    }
  }

  const exported = { LiliDBEngine };
  LiliCode.LiliDB = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
