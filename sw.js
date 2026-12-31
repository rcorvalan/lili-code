/**
 * ============================================================================
 * LILI CODE — Service Worker PWA Offline-First (`sw.js`)
 * ============================================================================
 * Permite instalar Lili Code como aplicación nativa en PC, Chromebook, Android
 * e iPad/iOS, asegurando funcionamiento 100 % sin conexión tras la primera
 * visita al hosting.
 *
 * Sincronización automática de caché:
 *  - Importa `src/version.js` para vincular el nombre de caché a la versión
 *    SemVer exacta (`vX.Y.Z` + `build +N`), purgando cachés antiguos al
 *    desplegar nuevas versiones.
 * ============================================================================
 */
'use strict';

try {
  importScripts('./src/version.js');
} catch (_) {}

const VER_INFO = (self.LiliCode && self.LiliCode.Version) || { VERSION: '1.4.0', BUILD_NUMBER: 6 };
const CACHE_NAME = `lilicode-pwa-v${VER_INFO.VERSION}-b${VER_INFO.BUILD_NUMBER}`;

const CORE_ASSETS = [
  './',
  './index.html',
  './ejecutar.html',
  './styles.css',
  './lili.js',
  './manifest.webmanifest',
  './icons/lili-icon.svg',
  './icons/lili-192.png',
  './icons/lili-512.png',
  './icons/lili-maskable-512.png',
  './src/version.js',
  './src/compiler/errors.js',
  './src/compiler/tokens.js',
  './src/compiler/builtins.js',
  './src/compiler/lexer.js',
  './src/compiler/ast.js',
  './src/compiler/parser.js',
  './src/compiler/emitter.js',
  './src/compiler/typechecker.js',
  './src/compiler/generators/js.js',
  './src/compiler/generators/python.js',
  './src/compiler/generators/php.js',
  './src/compiler/generators/c.js',
  './src/examples/libraries.js',
  './src/compiler/index.js',
  './src/runtime/lilidb.js',
  './src/runtime/turtle-canvas.js',
  './src/runtime/worker-runner.js',
  './src/runtime/version-control.js',
  './src/runtime/community-client.js',
  './src/runtime/playground-share.js',
  './src/examples/catalog.js',
  './src/ui/editor-assist.js',
  './src/ui/app.js',
  './libs/geometria.lili',
  './libs/matematicas.lili',
  './libs/juegos.lili',
  './libs/academia.lili',
  './curso/index.html',
  './curso/academia_lili.lili',
  './curso/modulo_01_primeros_pasos_y_secuencia.lili',
  './curso/modulo_02_variables_tipos_y_entrada.lili',
  './curso/modulo_03_matematicas_texto_y_azar.lili',
  './curso/modulo_04_logica_y_decisiones.lili',
  './curso/modulo_05_ciclos_repetir_y_geometria.lili',
  './curso/modulo_06_ciclos_mientras_y_validacion.lili',
  './curso/modulo_07_procedimientos_y_funciones.lili',
  './curso/modulo_08_librerias_modulares.lili',
  './curso/modulo_09_bases_de_datos_lilidb.lili',
  './curso/modulo_10_puente_multilenguaje_y_c.lili',
  './curso/proyecto_final_graduacion.lili'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        CORE_ASSETS.map((asset) => cache.add(new Request(asset, { cache: 'reload' })))
      );
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(async (keys) => {
      await Promise.all(
        keys
          .filter((key) => key.startsWith('lilicode-pwa-') && key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      );
      await self.clients.claim();
    })
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Nunca interceptar ni guardar en caché el backend dinámico PHP (`api/index.php`)
  if (url.pathname.includes('/api/') || url.pathname.endsWith('.php')) {
    return;
  }

  // Navegación HTML (soporta `?p=<slug>` devolviendo index.html o ejecutar.html offline)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname.endsWith('ejecutar.html') ? './ejecutar.html' : './index.html', clone)).catch(() => {});
          }
          return res;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          if (url.pathname.endsWith('ejecutar.html')) {
            return (await cache.match('./ejecutar.html')) || (await cache.match('ejecutar.html'));
          }
          return (await cache.match('./index.html')) || (await cache.match('index.html')) || (await cache.match('./'));
        })
    );
    return;
  }

  // Activos estáticos del IDE: Stale-While-Revalidate (respuesta instantánea + actualización en segundo plano)
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const networkPromise = fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            cache.put(req, networkRes.clone()).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => null);

      if (cached) {
        return cached;
      }
      const fresh = await networkPromise;
      if (fresh) return fresh;
      return new Response('Sin conexión', { status: 503, statusText: 'Offline' });
    })
  );
});
