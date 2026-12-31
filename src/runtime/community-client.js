/**
 * ============================================================================
 * LILI CODE — Cliente de Métricas Online, Descargas y Tablón Comunitario
 * ============================================================================
 * Conecta la interfaz web con `api/index.php` cuando Lili Code está desplegado
 * en un hosting con PHP + SQLite, y degrada de forma 100 % transparente a
 * almacenamiento local (`localStorage`) cuando se abre sin internet (`file://`).
 *
 * Principios de diseño:
 *  - Cero fricción para el estudiante: las métricas se envían en segundo plano
 *    con cola ligera (`keepalive`) sin bloquear jamás la ejecución del código.
 *  - Privacidad escolar: identificador de sesión efímero (`sessionStorage`),
 *    sin cookies de rastreo ni datos personales obligatorios.
 *  - Token de administración en `sessionStorage` para que al cerrar el
 *    navegador en un computador compartido de aula la sesión quede cerrada.
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  const SESSION_STORAGE_KEY = 'lilicode_anon_session_v1';
  const ADMIN_TOKEN_KEY = 'lilicode_admin_token_v1';
  const LOCAL_FALLBACK_KEY = 'lilicode_community_local_v1';
  const VOTED_POSTS_KEY = 'lilicode_voted_posts_v1';

  function generarIdAleatorio() {
    const arr = [];
    for (let i = 0; i < 24; i++) {
      arr.push(Math.floor(Math.random() * 16).toString(16));
    }
    return arr.join('');
  }

  function esProtocoloHttp() {
    if (typeof window === 'undefined' || !window.location) return false;
    return /^https?:$/i.test(window.location.protocol);
  }

  class CommunityClient {
    /**
     * @param {Object} [opts]
     * @param {string} [opts.apiUrl] - Ruta al endpoint PHP (por defecto `api/index.php`)
     * @param {Function} [opts.fetchImpl] - Implementación de `fetch` (útil en tests)
     * @param {boolean} [opts.forceHttp] - Forzar modo HTTP en pruebas Node
     */
    constructor(opts = {}) {
      this.apiUrl = opts.apiUrl || 'api/index.php';
      this.fetchImpl = opts.fetchImpl || (typeof fetch === 'function' ? fetch.bind(globalThis) : null);
      this.forceHttp = Boolean(opts.forceHttp);

      this.serverOnline = false;
      this.adminConfigured = false;
      this.publicStats = {
        totalRuns: 0,
        totalDownloads: 0,
        totalVisitors: 0,
        totalPosts: 0
      };

      this._listeners = [];
      this._eventQueue = [];
      this._flushTimer = null;
      this._sessionId = this._initSessionId();
      this._adminToken = this._loadAdminToken();
      this._localState = this._loadLocalFallback();
    }

    _initSessionId() {
      try {
        if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
          const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
          if (existing && existing.length >= 12) return existing;
          const created = generarIdAleatorio();
          window.sessionStorage.setItem(SESSION_STORAGE_KEY, created);
          return created;
        }
      } catch (_) {}
      return generarIdAleatorio();
    }

    _loadAdminToken() {
      try {
        if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
          return window.sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
        }
      } catch (_) {}
      return '';
    }

    _saveAdminToken(token) {
      this._adminToken = token || '';
      try {
        if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
          if (this._adminToken) {
            window.sessionStorage.setItem(ADMIN_TOKEN_KEY, this._adminToken);
          } else {
            window.sessionStorage.removeItem(ADMIN_TOKEN_KEY);
          }
        }
      } catch (_) {}
    }

    hasAdminSession() {
      return Boolean(this._adminToken);
    }

    getVotedPostsMap() {
      try {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          const raw = window.localStorage.getItem(VOTED_POSTS_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') return parsed;
          }
        }
      } catch (_) {}
      return {};
    }

    _markPostVotedLocal(postId) {
      try {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          const map = this.getVotedPostsMap();
          map[String(postId)] = true;
          window.localStorage.setItem(VOTED_POSTS_KEY, JSON.stringify(map));
        }
      } catch (_) {}
    }

    _loadLocalFallback() {
      const base = {
        stats: { totalRuns: 0, totalDownloads: 0, totalVisitors: 1, totalPosts: 0 },
        byEvent: {},
        posts: [],
        lastId: 0
      };
      try {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          const raw = window.localStorage.getItem(LOCAL_FALLBACK_KEY);
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
              return {
                stats: { ...base.stats, ...(parsed.stats || {}) },
                byEvent: parsed.byEvent && typeof parsed.byEvent === 'object' ? parsed.byEvent : {},
                posts: Array.isArray(parsed.posts) ? parsed.posts : [],
                lastId: Number(parsed.lastId) || 0
              };
            }
          }
        }
      } catch (_) {}
      return base;
    }

    _saveLocalFallback() {
      try {
        if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
          window.localStorage.setItem(LOCAL_FALLBACK_KEY, JSON.stringify(this._localState));
        }
      } catch (_) {}
    }

    onChange(fn) {
      if (typeof fn === 'function') this._listeners.push(fn);
    }

    _emitChange() {
      const snapshot = {
        serverOnline: this.serverOnline,
        adminConfigured: this.adminConfigured,
        isAdmin: this.hasAdminSession(),
        publicStats: { ...this.publicStats }
      };
      for (const fn of this._listeners) {
        try { fn(snapshot); } catch (_) {}
      }
    }

    _canUseRemote() {
      if (!this.fetchImpl) return false;
      if (this.forceHttp) return true;
      return esProtocoloHttp();
    }

    _buildActionUrl(action, params = {}) {
      const sep = this.apiUrl.includes('?') ? '&' : '?';
      let url = `${this.apiUrl}${sep}action=${encodeURIComponent(action)}`;
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== null && v !== '') {
          url += `&${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`;
        }
      }
      return url;
    }

    async _request(action, options = {}) {
      if (!this._canUseRemote()) {
        throw new Error('OFFLINE_MODE');
      }
      const method = options.method || 'GET';
      const url = this._buildActionUrl(action, options.query || {});
      const headers = { Accept: 'application/json' };

      if (this._adminToken) {
        headers['X-Lili-Admin-Token'] = this._adminToken;
      }

      const fetchOpts = {
        method,
        headers,
        keepalive: Boolean(options.keepalive)
      };

      if (method === 'POST') {
        headers['Content-Type'] = 'application/json';
        const payload = { ...(options.body || {}) };
        if (this._adminToken && !payload.adminToken) {
          payload.adminToken = this._adminToken;
        }
        fetchOpts.body = JSON.stringify(payload);
      }

      const res = await this.fetchImpl(url, fetchOpts);
      const text = await res.text();
      let data = null;
      try {
        data = JSON.parse(text);
      } catch (_) {
        // Si un servidor estático devuelve el código fuente PHP sin ejecutar, degradar a modo local
        throw new Error('PHP_NOT_AVAILABLE');
      }

      if (!res.ok || !data || data.ok === false) {
        if (res.status === 401 && options.clearTokenOn401 !== false) {
          this._saveAdminToken('');
        }
        const err = new Error((data && data.error) || `Error HTTP ${res.status}`);
        err.status = res.status;
        err.payload = data;
        throw err;
      }

      this.serverOnline = true;
      if (typeof data.adminConfigured === 'boolean') {
        this.adminConfigured = data.adminConfigured;
      }
      if (data.publicStats) {
        this.publicStats = { ...this.publicStats, ...data.publicStats };
      }
      this._emitChange();
      return data;
    }

    /**
     * Consulta el estado inicial del portal y registra la visita online.
     */
    async init() {
      try {
        const data = await this._request('summary');
        this.track('session_start');
        return data;
      } catch (_) {
        this.serverOnline = false;
        this.publicStats = { ...this._localState.stats };
        this._emitChange();
        return {
          ok: true,
          serverOnline: false,
          publicStats: { ...this.publicStats }
        };
      }
    }

    /**
     * Registra un evento de uso online o descarga sin bloquear la interfaz.
     * @param {string} event - Tipo de evento (`program_run`, `download_lili`, etc.)
     * @param {string} [target] - Detalle opcional (`python`, `programa.lili`, id de ejemplo)
     */
    track(event, target = '') {
      const cleanEvent = String(event || '').trim();
      if (!cleanEvent) return;

      // Actualizar respaldo local inmediatamente
      this._recordLocalEvent(cleanEvent);

      if (!this._canUseRemote()) {
        this.publicStats = { ...this._localState.stats };
        this._emitChange();
        return;
      }

      this._eventQueue.push({
        event: cleanEvent,
        target: String(target || '').slice(0, 80),
        sessionId: this._sessionId
      });

      if (!this._flushTimer) {
        this._flushTimer = setTimeout(() => this.flushEvents(), 280);
      }
    }

    _recordLocalEvent(ev) {
      this._localState.byEvent[ev] = (this._localState.byEvent[ev] || 0) + 1;
      if (ev === 'program_run' || ev === 'player_run') {
        this._localState.stats.totalRuns += 1;
      } else if (ev.startsWith('download_')) {
        this._localState.stats.totalDownloads += 1;
      }
      this._localState.stats.totalPosts = this._localState.posts.filter(p => !p.hidden).length;
      this._saveLocalFallback();
    }

    async flushEvents() {
      if (this._flushTimer) {
        clearTimeout(this._flushTimer);
        this._flushTimer = null;
      }
      if (this._eventQueue.length === 0) return;

      const batch = this._eventQueue.splice(0, 20);
      try {
        await this._request('track', {
          method: 'POST',
          body: { events: batch },
          keepalive: true,
          clearTokenOn401: false
        });
      } catch (_) {
        this.serverOnline = false;
        this.publicStats = { ...this._localState.stats };
        this._emitChange();
      }
    }

    /**
     * Obtiene las publicaciones del tablón de comentarios y errores.
     * @param {'all'|'comentario'|'error'} [filter='all']
     */
    async listPosts(filter = 'all') {
      try {
        const query = { filter };
        if (this._adminToken) {
          query.adminToken = this._adminToken;
        }
        const data = await this._request('board_list', { query, clearTokenOn401: false });
        return {
          online: true,
          posts: Array.isArray(data.posts) ? data.posts : [],
          publicStats: this.publicStats,
          adminConfigured: this.adminConfigured,
          isAdmin: Boolean(data.isAdmin)
        };
      } catch (_) {
        this.serverOnline = false;
        const filtered = this._localState.posts
          .filter(p => !p.hidden && (filter === 'all' || p.kind === filter))
          .slice()
          .reverse();
        this.publicStats = { ...this._localState.stats };
        this._emitChange();
        return {
          online: false,
          posts: filtered,
          publicStats: this.publicStats,
          adminConfigured: false,
          isAdmin: false
        };
      }
    }

    /**
     * Publica un nuevo comentario o reporte de error.
     */
    async createPost(payload = {}) {
      const kind = payload.kind === 'error' ? 'error' : 'comentario';
      const role = ['estudiante', 'docente', 'visitante'].includes(payload.role)
        ? payload.role
        : 'estudiante';
      const author = String(payload.author || '').trim() || (
        role === 'docente' ? 'Docente' : (role === 'visitante' ? 'Visitante' : 'Estudiante')
      );
      const message = String(payload.message || '').trim();
      if (message.length < 4) {
        throw new Error('Escribe un mensaje de al menos 4 caracteres.');
      }

      if (this._canUseRemote()) {
        try {
          const data = await this._request('board_create', {
            method: 'POST',
            body: {
              kind,
              author,
              role,
              message,
              codeContext: String(payload.codeContext || ''),
              version: String(payload.version || ''),
              website: String(payload.website || '')
            },
            clearTokenOn401: false
          });
          return { online: true, post: data.post };
        } catch (err) {
          if (err && err.status && err.status >= 400 && err.status < 500) {
            throw err;
          }
        }
      }

      // Respaldo local sin conexión
      this.serverOnline = false;
      const nextId = (this._localState.lastId || 0) + 1;
      this._localState.lastId = nextId;
      const localPost = {
        id: nextId,
        kind,
        author: author.slice(0, 45),
        role,
        message: message.slice(0, 1500),
        codeContext: String(payload.codeContext || '').slice(0, 1200),
        version: String(payload.version || '').slice(0, 32),
        status: 'abierto',
        adminReply: '',
        adminRepliedAt: '',
        votes: 0,
        hidden: false,
        createdAt: new Date().toISOString()
      };
      this._localState.posts.push(localPost);
      this._localState.stats.totalPosts = this._localState.posts.filter(p => !p.hidden).length;
      this._saveLocalFallback();
      this.publicStats = { ...this._localState.stats };
      this._emitChange();
      return { online: false, post: localPost };
    }

    /**
     * Registra un voto de apoyo ("Útil / Me pasa igual") en una publicación.
     */
    async votePost(postId) {
      const id = Number(postId);
      if (!id) return null;

      if (this._canUseRemote() && this.serverOnline) {
        const data = await this._request('board_vote', {
          method: 'POST',
          body: { postId: id, sessionId: this._sessionId },
          clearTokenOn401: false
        });
        this._markPostVotedLocal(id);
        return data.post;
      }

      const voted = this.getVotedPostsMap();
      const target = this._localState.posts.find(p => p.id === id);
      if (target && !voted[String(id)]) {
        target.votes = (Number(target.votes) || 0) + 1;
        this._markPostVotedLocal(id);
        this._saveLocalFallback();
      }
      return target || null;
    }

    // --- Operaciones protegidas de Administrador ---

    async setupAdmin(password) {
      const data = await this._request('admin_setup', {
        method: 'POST',
        body: { password: String(password || '') }
      });
      if (data.token) {
        this._saveAdminToken(data.token);
      }
      this.adminConfigured = true;
      this._emitChange();
      return data;
    }

    async loginAdmin(password) {
      const data = await this._request('admin_login', {
        method: 'POST',
        body: { password: String(password || '') },
        clearTokenOn401: false
      });
      if (data.token) {
        this._saveAdminToken(data.token);
      }
      this._emitChange();
      return data;
    }

    logoutAdmin() {
      this._saveAdminToken('');
      this._emitChange();
    }

    async changeAdminPassword(currentPassword, newPassword) {
      const data = await this._request('admin_change_password', {
        method: 'POST',
        body: {
          currentPassword: String(currentPassword || ''),
          newPassword: String(newPassword || '')
        },
        clearTokenOn401: false
      });
      if (data.token) {
        this._saveAdminToken(data.token);
      }
      return data;
    }

    async fetchAdminMetrics() {
      if (!this.serverOnline && !this._canUseRemote()) {
        // Vista local informativa cuando se prueba offline
        return {
          online: false,
          metrics: {
            totals: {
              onlineSessions: 1,
              uniqueVisitors: 1,
              programRuns: this._localState.stats.totalRuns,
              playerRuns: 0,
              totalRuns: this._localState.stats.totalRuns,
              totalDownloads: this._localState.stats.totalDownloads,
              openErrors: this._localState.posts.filter(p => p.kind === 'error' && p.status !== 'resuelto').length,
              resolvedErrors: this._localState.posts.filter(p => p.kind === 'error' && p.status === 'resuelto').length,
              totalComments: this._localState.posts.filter(p => p.kind === 'comentario').length,
              sharedLinks: this._localState.byEvent.share_create || 0,
              pwaInstalls: this._localState.byEvent.pwa_install || 0
            },
            downloadsByType: {
              lili: this._localState.byEvent.download_lili || 0,
              target: this._localState.byEvent.download_target || 0,
              html: this._localState.byEvent.download_html || 0,
              runtime: this._localState.byEvent.download_runtime || 0,
              db: this._localState.byEvent.download_db || 0,
              history: this._localState.byEvent.download_history || 0
            },
            topExamples: [],
            topLanguages: [],
            dailySeries: [],
            engine: 'offline-local'
          }
        };
      }
      const data = await this._request('admin_metrics', {
        query: { adminToken: this._adminToken }
      });
      return { online: true, metrics: data.metrics };
    }

    getExportCsvUrl() {
      return this._buildActionUrl('admin_export_csv', { adminToken: this._adminToken });
    }

    getRuntimeDownloadUrl() {
      return this._buildActionUrl('download_runtime');
    }

    async moderatePost(postId, op, extra = {}) {
      return this._request('admin_moderate', {
        method: 'POST',
        body: {
          postId: Number(postId),
          op,
          ...extra
        }
      });
    }

    /**
     * Crea un enlace corto (`?p=<slug>`) en el servidor PHP + SQLite.
     */
    async createShortShare(payload = {}) {
      return this._request('share_create', {
        method: 'POST',
        body: {
          fileName: String(payload.fileName || 'programa.lili'),
          code: String(payload.code || ''),
          libraries: Array.isArray(payload.libraries) ? payload.libraries : [],
          autoRun: Boolean(payload.autoRun)
        },
        clearTokenOn401: false
      });
    }

    /**
     * Recupera un programa compartido mediante código corto (`?p=<slug>`).
     */
    async getShortShare(slug) {
      const data = await this._request('share_get', {
        query: { id: String(slug || '').trim() },
        clearTokenOn401: false
      });
      return data.share || null;
    }
  }

  function formatearFechaCorta(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return String(isoStr);
      return d.toLocaleDateString('es', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return String(isoStr);
    }
  }

  const exported = {
    CommunityClient,
    formatearFechaCorta
  };

  LiliCode.Community = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
