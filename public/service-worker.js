/* eslint-disable no-restricted-globals */
/**
 * Service Worker — Ekspedisi Budaya Nusantara (PWA Tahap 2)
 *
 * Strategi Caching:
 * 1. App Shell (halaman utama '/' dan '/index.html')   -> Network-First (fallback cache -> /offline.html)
 * 2. CSS & JavaScript same-origin                      -> Stale-While-Revalidate
 * 3. Gambar lokal (karakter, NPC, background, 24 objek,
 *    reward, dan ikon lokal jika ada)                  -> Cache-First (fallback SVG offline bila gagal)
 * 4. Musik instrumental lokal (.mp3/.ogg/.wav/.m4a)    -> Cache-First (saat ini musik dibuat lewat Web Audio API
 *                                                         secara prosedural sehingga tidak butuh file eksternal)
 * 5. Permintaan API (/api/*), non-GET, & lintas origin -> Tidak di-cache (langsung ke jaringan)
 *
 * Catatan:
 * - Progres permainan disimpan di localStorage dan TIDAK pernah disentuh/dihapus oleh service worker.
 * - Font eksternal (Google Fonts) dan suara TTS perangkat bukan bagian dari precache aplikasi.
 */

const CACHE_VERSION = 'v1.2.0';
const CACHE_PREFIX = 'ebn-';
const STATIC_CACHE = `${CACHE_PREFIX}static-${CACHE_VERSION}`;
const IMAGE_CACHE = `${CACHE_PREFIX}images-${CACHE_VERSION}`;
const AUDIO_CACHE = `${CACHE_PREFIX}audio-${CACHE_VERSION}`;

const VALID_CACHES = [STATIC_CACHE, IMAGE_CACHE, AUDIO_CACHE];

const OFFLINE_FALLBACK_URL = '/offline.html';

// Halaman utama, manifest, ikon aplikasi PWA, & fallback offline
const APP_SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  OFFLINE_FALLBACK_URL,
];

// Seluruh aset gambar lokal terverifikasi di /public/assets/
const GAME_IMAGE_ASSETS = [
  // Background 5 lokasi utama
  '/assets/aistudio/IMG_7066_eb7ec990.jpeg', // Gerbang Petualangan
  '/assets/aistudio/IMG_7067_fe148885.jpeg', // Rumah Penjelajah
  '/assets/aistudio/IMG_7068_a6ffe886.jpeg', // Peta Nusantara
  '/assets/aistudio/IMG_7069_cb159c21.jpeg', // Galeri Budaya
  '/assets/aistudio/IMG_7070_61645346.jpeg', // Area Festival Nusantara

  // Karakter utama
  '/assets/game/player_girl.png',
  '/assets/game/player_boy.png',

  // 3 NPC
  '/assets/game/npc_pemandu.png',
  '/assets/game/npc_galeri.png',
  '/assets/game/npc_festival.png',

  // Aset hadiah & UI
  '/assets/game/reward_chest.png',
  '/assets/game/reward_coin.png',
  '/assets/game/reward_star.png',
  '/assets/game/reward_badge.png',
  '/assets/game/reward_book.png',

  // 24 objek budaya (6 wilayah × 4 kategori)
  // Sumatera Barat
  '/assets/game/rumah_sumbar.png',
  '/assets/game/pakaian_sumbar.png',
  '/assets/game/tarian_sumbar.png',
  '/assets/game/musik_sumbar.png',
  // Jawa Tengah
  '/assets/game/rumah_jateng.png',
  '/assets/game/pakaian_jateng.png',
  '/assets/game/tarian_jateng.png',
  '/assets/game/musik_jateng.png',
  // Bali
  '/assets/game/rumah_bali.png',
  '/assets/game/pakaian_bali.png',
  '/assets/game/tarian_bali.png',
  '/assets/game/musik_bali.png',
  // Papua
  '/assets/game/rumah_papua.png',
  '/assets/game/pakaian_papua.png',
  '/assets/game/tarian_papua.png',
  '/assets/game/musik_papua.png',
  // Sulawesi Selatan
  '/assets/game/rumah_sulsel.png',
  '/assets/game/pakaian_sulsel.png',
  '/assets/game/tarian_sulsel.png',
  '/assets/game/musik_sulsel.png',
  // Kalimantan Timur
  '/assets/game/rumah_kaltim.png',
  '/assets/game/pakaian_kaltim.png',
  '/assets/game/tarian_kaltim.png',
  '/assets/game/musik_kaltim.png',
];

// Jika kelak ditambahkan file musik instrumental lokal, daftarkan path-nya di sini.
const LOCAL_AUDIO_ASSETS = [];

// Placeholder SVG ringan bila gambar gagal dimuat saat offline dan belum tersimpan di cache.
const OFFLINE_IMAGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180" viewBox="0 0 240 180">
  <rect width="240" height="180" rx="16" fill="#FEF3C7" stroke="#D99B52" stroke-width="4"/>
  <text x="120" y="84" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#78350F">
    Gambar Offline
  </text>
  <text x="120" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#92400E">
    Belum tersimpan di cache
  </text>
</svg>`.trim();

/**
 * Menyimpan daftar URL satu per satu agar kegagalan satu file tidak menggagalkan seluruh instalasi SW.
 */
async function precacheList(cacheName, urls) {
  const cache = await caches.open(cacheName);
  const results = await Promise.allSettled(
    urls.map(async (url) => {
      const request = new Request(url, { cache: 'reload' });
      const response = await fetch(request);
      if (!response || !response.ok) {
        throw new Error(`HTTP ${response ? response.status : 'ERR'} untuk ${url}`);
      }
      await cache.put(url, response);
    })
  );

  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length > 0) {
    console.warn(`[SW ${CACHE_VERSION}] ${failed.length} aset gagal di-precache di ${cacheName}`);
  }
}

/**
 * Membaca bundle JS & CSS lokal ber-hash langsung dari /index.html saat install
 * sehingga mode offline berfungsi sejak kunjungan pertama (tanpa menunggu reload kedua).
 */
async function precacheIndexBundles() {
  try {
    const cache = await caches.open(STATIC_CACHE);
    const indexRes = await cache.match('/index.html');
    if (!indexRes) return;
    const html = await indexRes.text();
    const matches = [...html.matchAll(/(?:src|href)=["'](\/(?:assets\/[^"']+\.(?:js|css)))["']/gi)];
    const bundleUrls = [...new Set(matches.map((m) => m[1]))];
    if (bundleUrls.length > 0) {
      await precacheList(STATIC_CACHE, bundleUrls);
    }
  } catch (err) {
    console.warn(`[SW ${CACHE_VERSION}] Gagal memindai bundle dari index.html:`, err);
  }
}

function isSameOrigin(url) {
  return url.origin === self.location.origin;
}

function isApiOrDynamic(url) {
  const path = url.pathname.toLowerCase();
  return (
    path.startsWith('/api/') ||
    path.startsWith('/@vite') ||
    path.startsWith('/@fs') ||
    path.includes('hot-update') ||
    url.searchParams.has('token')
  );
}

function isStaticCodeOrStyle(url, request) {
  return (
    request.destination === 'script' ||
    request.destination === 'style' ||
    /\.(?:js|mjs|css)$/i.test(url.pathname)
  );
}

function isImageAsset(url, request) {
  return (
    request.destination === 'image' ||
    /\.(?:png|jpe?g|gif|webp|svg|ico)$/i.test(url.pathname)
  );
}

function isAudioAsset(url, request) {
  return (
    request.destination === 'audio' ||
    /\.(?:mp3|ogg|wav|m4a|webm)$/i.test(url.pathname)
  );
}

/**
 * Strategi: Network-First (khusus navigasi HTML halaman utama)
 */
async function networkFirstNavigation(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok) {
      cache.put('/index.html', networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch {
    return (
      (await cache.match(request)) ||
      (await cache.match('/index.html')) ||
      (await cache.match('/')) ||
      (await cache.match(OFFLINE_FALLBACK_URL)) ||
      new Response('Aplikasi sedang offline.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' },
      })
    );
  }
}

/**
 * Strategi: Stale-While-Revalidate (khusus CSS & JS lokal)
 */
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  if (cached) {
    // Tetap perbarui di latar belakang tanpa menahan render
    networkPromise.catch(() => {});
    return cached;
  }

  const networkResponse = await networkPromise;
  if (networkResponse) return networkResponse;

  return new Response('', { status: 504, statusText: 'Offline' });
}

/**
 * Strategi: Cache-First (gambar game, ikon lokal, & audio instrumental lokal)
 */
async function cacheFirst(request, cacheName, fallbackFn) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;

  try {
    const networkResponse = await fetch(request);
    if (networkResponse && networkResponse.ok && networkResponse.type === 'basic') {
      cache.put(request, networkResponse.clone()).catch(() => {});
    }
    return networkResponse;
  } catch {
    if (fallbackFn) return fallbackFn();
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}

// ------------------------- INSTALL -------------------------
self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      precacheList(STATIC_CACHE, APP_SHELL_ASSETS).then(() => precacheIndexBundles()),
      precacheList(IMAGE_CACHE, GAME_IMAGE_ASSETS),
      LOCAL_AUDIO_ASSETS.length > 0
        ? precacheList(AUDIO_CACHE, LOCAL_AUDIO_ASSETS)
        : caches.open(AUDIO_CACHE),
    ]).then(() => self.skipWaiting())
  );
});

// ------------------------- ACTIVATE -------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && !VALID_CACHES.includes(key))
            .map((oldKey) => caches.delete(oldKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ------------------------- FETCH -------------------------
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Hanya tangani request GET
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Abaikan skema non-http(s) seperti chrome-extension://
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Jangan cache permintaan lintas origin (mis. Google Fonts / CDN eksternal) atau endpoint API/dinamis
  if (!isSameOrigin(url) || isApiOrDynamic(url)) {
    return;
  }

  // Jangan cache file service worker itu sendiri
  if (url.pathname === '/service-worker.js') return;

  // 1. Navigasi halaman utama (HTML)
  if (request.mode === 'navigate') {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  // 2. Gambar game, background, NPC, karakter, & ikon lokal
  if (isImageAsset(url, request)) {
    event.respondWith(
      cacheFirst(request, IMAGE_CACHE, () =>
        new Response(OFFLINE_IMAGE_SVG, {
          status: 200,
          headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
        })
      )
    );
    return;
  }

  // 3. File audio instrumental lokal (jika kelak ditambahkan)
  if (isAudioAsset(url, request)) {
    event.respondWith(cacheFirst(request, AUDIO_CACHE));
    return;
  }

  // 4. File CSS & JS lokal
  if (isStaticCodeOrStyle(url, request)) {
    event.respondWith(staleWhileRevalidate(request, STATIC_CACHE));
  }
});

// ------------------------- MESSAGE -------------------------
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
