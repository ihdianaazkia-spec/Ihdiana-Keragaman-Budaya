/**
 * Mendaftarkan /service-worker.js dengan aman tanpa mengganggu Preview maupun localStorage.
 */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  // Daftarkan setelah halaman selesai dimuat agar tidak memperlambat render awal
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js', { scope: '/' })
      .then((registration) => {
        // Jika ada service worker versi baru menunggu aktivasi, aktifkan secara halus saat siap
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: 'SKIP_WAITING' });
            }
          });
        });
      })
      .catch((err) => {
        // Jangan crash aplikasi jika lingkungan preview menolak registrasi SW
        console.warn('[PWA] Pendaftaran service worker dilewati:', err?.message || err);
      });
  });
}
