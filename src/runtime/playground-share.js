/**
 * ============================================================================
 * LILI CODE — Enlaces Compartibles Tipo Playground (`playground-share.js`)
 * ============================================================================
 * Permite compartir cualquier programa `.lili` (y sus librerías adjuntas)
 * mediante un enlace URL listo para enviar por aula virtual, correo o chat:
 *
 *  1. Enlace universal autocontenido (`#lili=z.<deflate-base64url>` o `u.<b64>`):
 *     - No requiere base de datos ni servidor (funciona en cualquier hosting,
 *       GitHub Pages o red escolar local).
 *     - Comprime automáticamente el código con Deflate-Raw (RFC 1951) usando
 *       la API nativa `CompressionStream` del navegador (o `zlib` en Node.js),
 *       reduciendo programas largos hasta un 75 %.
 *  2. Enlace corto opcional en hosting PHP (`?p=<codigo>` vía `api/index.php`):
 *     - Guarda la instantánea en SQLite y genera una URL corta ideal para
 *       proyectar en el pizarrón de clases o compartir como código breve.
 *  3. Dos modos de apertura:
 *     - Modo Editor Playground (`index.html#lili=...` o `index.html?p=...`)
 *     - Modo Solo Ejecución / Juego (`ejecutar.html#lili=...` o `ejecutar.html?p=...`)
 * ============================================================================
 */
(function (root) {
  'use strict';

  const LiliCode = root.LiliCode = root.LiliCode || {};

  function bytesToBase64Url(bytes) {
    let binary = '';
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    for (let i = 0; i < arr.length; i++) {
      binary += String.fromCharCode(arr[i]);
    }
    const b64 = typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(arr).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(b64url) {
    const clean = String(b64url || '').trim().replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (clean.length % 4)) % 4;
    const padded = clean + '='.repeat(padLen);
    if (typeof atob === 'function') {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        out[i] = bin.charCodeAt(i);
      }
      return out;
    }
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }

  function stringToUtf8Bytes(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(String(str));
    }
    return new Uint8Array(Buffer.from(String(str), 'utf8'));
  }

  function utf8BytesToString(bytes) {
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder('utf-8').decode(bytes);
    }
    return Buffer.from(bytes).toString('utf8');
  }

  async function compressBytesDeflateRaw(inputBytes) {
    // Node.js (pruebas o CLI)
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      try {
        const zlib = require('zlib');
        return new Uint8Array(zlib.deflateRawSync(Buffer.from(inputBytes)));
      } catch (_) {}
    }
    // Navegador moderno con CompressionStream estándar
    if (typeof CompressionStream === 'function') {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(inputBytes);
      writer.close();
      const chunks = [];
      const reader = cs.readable.getReader();
      let total = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      return merged;
    }
    return null;
  }

  async function decompressBytesDeflateRaw(compressedBytes) {
    if (typeof process !== 'undefined' && process.versions && process.versions.node) {
      try {
        const zlib = require('zlib');
        return new Uint8Array(zlib.inflateRawSync(Buffer.from(compressedBytes)));
      } catch (_) {}
    }
    if (typeof DecompressionStream === 'function') {
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(compressedBytes);
      writer.close();
      const chunks = [];
      const reader = ds.readable.getReader();
      let total = 0;
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        chunks.push(value);
        total += value.length;
      }
      const merged = new Uint8Array(total);
      let offset = 0;
      for (const c of chunks) {
        merged.set(c, offset);
        offset += c.length;
      }
      return merged;
    }
    throw new Error('Este navegador no soporta descompresión de enlaces comprimidos.');
  }

  function normalizarPayloadCompartido(payload = {}) {
    const fileName = String(payload.fileName || payload.f || 'programa.lili').trim() || 'programa.lili';
    const cleanFile = /\.lili$/i.test(fileName) ? fileName : `${fileName}.lili`;
    const code = String(payload.code !== undefined ? payload.code : (payload.c || ''));
    const autoRun = Boolean(payload.autoRun || payload.r);
    const rawLibs = Array.isArray(payload.libraries) ? payload.libraries : (Array.isArray(payload.l) ? payload.l : []);
    const libraries = rawLibs
      .filter(lib => lib && typeof lib.code === 'string' && lib.code.trim().length > 0)
      .slice(0, 6)
      .map(lib => ({
        name: /\.lili$/i.test(String(lib.name || 'libreria.lili'))
          ? String(lib.name)
          : `${String(lib.name || 'libreria')}.lili`,
        code: String(lib.code)
      }));

    return { fileName: cleanFile, code, autoRun, libraries };
  }

  function serializarCompacto(payload) {
    const norm = normalizarPayloadCompartido(payload);
    const compact = {
      v: 1,
      f: norm.fileName,
      c: norm.code
    };
    if (norm.autoRun) compact.r = 1;
    if (norm.libraries.length > 0) {
      compact.l = norm.libraries.map(x => ({ name: x.name, code: x.code }));
    }
    return JSON.stringify(compact);
  }

  /**
   * Codifica un programa de forma síncrona (`u.<base64url>`).
   */
  function encodePlaygroundPayloadSync(payload) {
    const json = serializarCompacto(payload);
    const utf8 = stringToUtf8Bytes(json);
    return 'u.' + bytesToBase64Url(utf8);
  }

  /**
   * Codifica un programa eligiendo automáticamente la representación más corta
   * entre Deflate-Raw (`z.<base64url>`) y UTF-8 directo (`u.<base64url>`).
   */
  async function encodePlaygroundPayload(payload) {
    const json = serializarCompacto(payload);
    const utf8 = stringToUtf8Bytes(json);
    const uncompressedToken = 'u.' + bytesToBase64Url(utf8);

    try {
      const compressed = await compressBytesDeflateRaw(utf8);
      if (compressed && compressed.length > 0) {
        const compressedToken = 'z.' + bytesToBase64Url(compressed);
        if (compressedToken.length < uncompressedToken.length) {
          return compressedToken;
        }
      }
    } catch (_) {}

    return uncompressedToken;
  }

  /**
   * Decodifica un token `z.<b64>` o `u.<b64>` de vuelta al objeto de proyecto.
   */
  async function decodePlaygroundPayload(token) {
    const raw = String(token || '').trim();
    if (!raw) throw new Error('Enlace compartido vacío.');

    let jsonStr = '';
    if (raw.startsWith('z.')) {
      const bytes = base64UrlToBytes(raw.slice(2));
      const inflated = await decompressBytesDeflateRaw(bytes);
      jsonStr = utf8BytesToString(inflated);
    } else if (raw.startsWith('u.')) {
      const bytes = base64UrlToBytes(raw.slice(2));
      jsonStr = utf8BytesToString(bytes);
    } else {
      // Compatibilidad con base64url directo sin prefijo
      const bytes = base64UrlToBytes(raw);
      jsonStr = utf8BytesToString(bytes);
    }

    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Formato de programa compartido inválido.');
    }
    return normalizarPayloadCompartido(parsed);
  }

  /**
   * Construye la URL completa compartible para el Editor (`index.html`) o para
   * el Reproductor Limpio (`ejecutar.html`).
   *
   * @param {Object} opts
   * @param {string} [opts.baseUrl] - URL actual (`window.location.href`)
   * @param {'editor'|'player'} [opts.mode='editor']
   * @param {string} [opts.token] - Token `#lili=...`
   * @param {string} [opts.shortSlug] - Código corto `?p=...` del servidor PHP
   */
  function buildPlaygroundUrl(opts = {}) {
    const mode = opts.mode === 'player' ? 'player' : 'editor';
    const targetFile = mode === 'player' ? 'ejecutar.html' : 'index.html';
    const rawBase = opts.baseUrl || (typeof window !== 'undefined' ? window.location.href : 'https://tu-hosting.com/index.html');

    try {
      const u = new URL(rawBase);
      u.hash = '';
      u.search = '';
      const parts = u.pathname.split('/');
      const last = parts[parts.length - 1];
      if (!last || /\.html?$/i.test(last)) {
        parts[parts.length - 1] = targetFile;
      } else {
        parts.push(targetFile);
      }
      u.pathname = parts.join('/');

      if (opts.shortSlug) {
        u.searchParams.set('p', String(opts.shortSlug));
        if (opts.autoRun && mode === 'editor') {
          u.searchParams.set('run', '1');
        }
        return u.toString();
      }

      if (opts.token) {
        return `${u.toString()}#lili=${opts.token}`;
      }
      return u.toString();
    } catch (_) {
      if (opts.shortSlug) {
        return `${targetFile}?p=${encodeURIComponent(opts.shortSlug)}`;
      }
      return `${targetFile}#lili=${opts.token || ''}`;
    }
  }

  /**
   * Extrae parámetros de enlace compartido (`?p=slug` o `#lili=token`) de una URL.
   * @param {Location|{search?:string, hash?:string}} loc
   */
  function extractShareFromLocation(loc) {
    if (!loc) return null;
    const search = String(loc.search || '');
    const hash = String(loc.hash || '');

    if (search) {
      const sp = new URLSearchParams(search);
      const shortSlug = sp.get('p');
      if (shortSlug && /^[a-zA-Z0-9_-]{4,24}$/.test(shortSlug.trim())) {
        return {
          type: 'short',
          slug: shortSlug.trim(),
          forceAutoRun: sp.get('run') === '1'
        };
      }
      const queryToken = sp.get('lili');
      if (queryToken) {
        return { type: 'inline', token: queryToken.trim() };
      }
    }

    if (hash && hash.length > 1) {
      const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;
      if (cleanHash.startsWith('lili=')) {
        const rawVal = cleanHash.slice(5);
        try {
          return { type: 'inline', token: decodeURIComponent(rawVal) };
        } catch (_) {
          return { type: 'inline', token: rawVal };
        }
      }
    }

    return null;
  }

  const exported = {
    encodePlaygroundPayload,
    encodePlaygroundPayloadSync,
    decodePlaygroundPayload,
    buildPlaygroundUrl,
    extractShareFromLocation,
    normalizarPayloadCompartido
  };

  LiliCode.PlaygroundShare = exported;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
