/**
 * ============================================================================
 * LILI CODE — Generador de Iconos Oficiales PWA (SVG + PNG sin dependencias)
 * ============================================================================
 * Genera los iconos vectoriales y rasterizados (192x192 y 512x512, estándar y
 * maskable) requeridos por Chrome, Edge, Android, iOS/iPadOS y Chromebook para
 * habilitar la instalación nativa de Lili Code como aplicación (PWA).
 * ============================================================================
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ICONS_DIR = path.resolve(__dirname, '..', 'icons');
fs.mkdirSync(ICONS_DIR, { recursive: true });

// --- 1. Icono SVG escalable de Lili ---
const SVG_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="512" height="512">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef3c7"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="120" height="120" rx="28" fill="url(#bgGrad)" stroke="#f59e0b" stroke-width="5"/>
  <!-- Orejas caídas cálidas -->
  <ellipse cx="29" cy="65" rx="14" ry="27" transform="rotate(14 29 65)" fill="#b45309"/>
  <ellipse cx="99" cy="65" rx="14" ry="27" transform="rotate(-14 99 65)" fill="#b45309"/>
  <!-- Collar -->
  <rect x="41" y="94" width="46" height="13" rx="6.5" fill="#4f46e5"/>
  <circle cx="64" cy="108" r="6.8" fill="#facc15" stroke="#ca8a04" stroke-width="1.5"/>
  <!-- Cabeza -->
  <circle cx="64" cy="61" r="38" fill="#fbbf24" stroke="#92400e" stroke-width="4"/>
  <!-- Hocico claro -->
  <ellipse cx="64" cy="73" rx="22" ry="16" fill="#fef3c7"/>
  <!-- Ojos -->
  <circle cx="49.5" cy="54.5" r="6" fill="#0f172a"/>
  <circle cx="78.5" cy="54.5" r="6" fill="#0f172a"/>
  <circle cx="47.6" cy="52.6" r="2.1" fill="#ffffff"/>
  <circle cx="76.6" cy="52.6" r="2.1" fill="#ffffff"/>
  <!-- Nariz y sonrisa -->
  <ellipse cx="64" cy="67.5" rx="8.2" ry="5.8" fill="#1e293b"/>
  <path d="M54.5 77.5 Q64 85.5 73.5 77.5" fill="none" stroke="#78350f" stroke-width="4.4" stroke-linecap="round"/>
</svg>
`;

fs.writeFileSync(path.join(ICONS_DIR, 'lili-icon.svg'), SVG_ICON, 'utf8');

// --- 2. Codificador PNG RGBA puro en Node.js (CRC32 + zlib) ---
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

function encodePngRgba(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // 8 bits por canal
  ihdr[9] = 6;  // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filtro None
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// --- 3. Rasterizador vectorial suavizado (supersampling 2x2) del rostro de Lili ---
function sdRoundedBox(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdEllipseRot(px, py, cx, cy, rx, ry, deg) {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(-rad);
  const sin = Math.sin(-rad);
  const dx = px - cx;
  const dy = py - cy;
  const lx = (dx * cos - dy * sin) / rx;
  const ly = (dx * sin + dy * cos) / ry;
  return (Math.hypot(lx, ly) - 1) * Math.min(rx, ry);
}

function sampleLiliScene(nx, ny, maskable) {
  // Sistema normalizado 0..128
  const scale = maskable ? 1.16 : 1.0;
  const x = (nx - 64) * scale + 64;
  const y = (ny - 64) * scale + 64;

  // Fondo
  if (!maskable) {
    const dBg = sdRoundedBox(nx, ny, 64, 64, 60, 60, 28);
    if (dBg > 0.6) return [0, 0, 0, 0];
    if (dBg > -4.2) return [245, 158, 11, 255]; // Borde ámbar #f59e0b
  }

  const t = Math.min(1, Math.max(0, (nx + ny) / 256));
  let r = Math.round(254 + (253 - 254) * t);
  let g = Math.round(243 + (230 - 243) * t);
  let b = Math.round(199 + (138 - 199) * t);

  // Orejas caídas (#b45309)
  if (sdEllipseRot(x, y, 29, 65, 14, 27, 14) <= 0 || sdEllipseRot(x, y, 99, 65, 14, 27, -14) <= 0) {
    r = 180; g = 83; b = 9;
  }

  // Collar índigo (#4f46e5) y medalla (#facc15)
  if (sdRoundedBox(x, y, 64, 100.5, 23, 6.5, 6.5) <= 0) {
    r = 79; g = 70; b = 229;
  }
  const dMedal = Math.hypot(x - 64, y - 108) - 6.8;
  if (dMedal <= 0) {
    if (dMedal > -1.5) { r = 202; g = 138; b = 4; }
    else { r = 250; g = 204; b = 21; }
  }

  // Cabeza de Lili (#fbbf24 con borde #92400e)
  const dHead = Math.hypot(x - 64, y - 61) - 38;
  if (dHead <= 0) {
    if (dHead > -3.8) {
      r = 146; g = 64; b = 14;
    } else {
      r = 251; g = 191; b = 36;
    }
  }

  // Hocico claro (#fef3c7)
  if (sdEllipseRot(x, y, 64, 73, 22, 16, 0) <= 0) {
    r = 254; g = 243; b = 199;
  }

  // Ojos (#0f172a) + brillos blancos
  if (Math.hypot(x - 49.5, y - 54.5) <= 6 || Math.hypot(x - 78.5, y - 54.5) <= 6) {
    r = 15; g = 23; b = 42;
  }
  if (Math.hypot(x - 47.6, y - 52.6) <= 2.1 || Math.hypot(x - 76.6, y - 52.6) <= 2.1) {
    r = 255; g = 255; b = 255;
  }

  // Nariz (#1e293b)
  if (sdEllipseRot(x, y, 64, 67.5, 8.2, 5.8, 0) <= 0) {
    r = 30; g = 41; b = 59;
  }

  // Sonrisa curva suave (#78350f)
  if (x >= 54 && x <= 74) {
    const u = (x - 54.5) / 19.0;
    if (u >= 0 && u <= 1) {
      const curveY = 77.5 + 4 * 4.0 * u * (1 - u);
      if (Math.abs(y - curveY) <= 2.1) {
        r = 120; g = 53; b = 15;
      }
    }
  }

  return [r, g, b, 255];
}

function renderLiliPng(size, maskable = false) {
  const buf = Buffer.alloc(size * size * 4);
  const offsets = [0.25, 0.75];

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let accR = 0, accG = 0, accB = 0, accA = 0;
      for (const oy of offsets) {
        for (const ox of offsets) {
          const nx = ((px + ox) / size) * 128;
          const ny = ((py + oy) / size) * 128;
          const [sr, sg, sb, sa] = sampleLiliScene(nx, ny, maskable);
          accR += sr * sa;
          accG += sg * sa;
          accB += sb * sa;
          accA += sa;
        }
      }
      const idx = (py * size + px) * 4;
      if (accA === 0) {
        buf[idx] = 0; buf[idx + 1] = 0; buf[idx + 2] = 0; buf[idx + 3] = 0;
      } else {
        buf[idx] = Math.round(accR / accA);
        buf[idx + 1] = Math.round(accG / accA);
        buf[idx + 2] = Math.round(accB / accA);
        buf[idx + 3] = Math.round(accA / 4);
      }
    }
  }
  return encodePngRgba(size, size, buf);
}

fs.writeFileSync(path.join(ICONS_DIR, 'lili-192.png'), renderLiliPng(192, false));
fs.writeFileSync(path.join(ICONS_DIR, 'lili-512.png'), renderLiliPng(512, false));
fs.writeFileSync(path.join(ICONS_DIR, 'lili-maskable-512.png'), renderLiliPng(512, true));

console.log('✓ Iconos PWA generados en icons/ (lili-icon.svg, lili-192.png, lili-512.png, lili-maskable-512.png)');
