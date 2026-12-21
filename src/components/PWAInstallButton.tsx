import React, { useState } from 'react';
import { CheckCircle2, Download, MoreVertical, Share2, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sound } from '../utils/audio';

interface PWAInstallButtonProps {
  variant?: 'title' | 'menu';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'title' }) => {
  const { isInstallable, isInstalled, justInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Tampilkan pemberitahuan singkat ketika event appinstalled baru saja terpanggil
  if (justInstalled) {
    return (
      <div
        role="status"
        className="animate-pop-in inline-flex items-center gap-2 rounded-2xl border-[2.5px] border-[#14532D] bg-[#DCFCE7] px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-[#14532D] shadow-[0_3px_0_#15803D]"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
        Aplikasi berhasil dipasang!
      </div>
    );
  }

  // Sembunyikan tombol sepenuhnya jika aplikasi sudah terinstal (mode standalone)
  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    sound.unlock();
    sound.playClick();
    if (isInstallable) {
      const outcome = await install();
      if (outcome === 'accepted') {
        sound.playCorrect();
      }
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'menu'
      ? 'btn-game flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#0369A1] bg-[#E0F2FE] py-2 font-display text-sm font-bold text-[#0369A1] shadow-[0_3px_0_#0369A1] cursor-pointer'
      : isInstallable
        ? 'btn-game flex h-11 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#14532D] bg-gradient-to-b from-[#22C55E] to-[#15803D] px-3.5 font-display text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer whitespace-nowrap'
        : 'btn-game flex h-11 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-3 font-display text-xs sm:text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer whitespace-nowrap';

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        aria-label={isInstallable ? 'Instal Aplikasi Ekspedisi Budaya Nusantara' : 'Petunjuk Cara Instal Aplikasi'}
        title={
          isInstallable
            ? 'Instal Ekspedisi Budaya Nusantara ke perangkat'
            : 'Petunjuk cara memasang aplikasi di HP'
        }
        className={buttonClasses}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className={variant === 'menu' ? 'inline' : 'hidden sm:inline'}>
          {isInstallable ? 'Instal Aplikasi' : 'Cara Instal'}
        </span>
      </button>

      {/* Panduan Instalasi Manual (jika browser tidak mendukung beforeinstallprompt) */}
      {showGuide && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-[2px]"
          onClick={() => setShowGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Petunjuk Instalasi Aplikasi"
        >
          <div
            className="animate-pop-in w-full max-w-[430px] overflow-hidden rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] shadow-[0_12px_0_rgba(89,52,22,0.55),0_24px_44px_rgba(0,0,0,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#EED9BD] bg-[#FEF3C7] px-5 py-3">
              <div className="flex items-center gap-2">
                <Smartphone className="h-5 w-5 text-[#B45309]" />
                <h3 className="font-display text-lg font-bold text-[#5C3415]">
                  Pasang di HP {isIOS ? 'iPhone / iPad' : 'Android'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowGuide(false);
                }}
                aria-label="Tutup panduan"
                className="btn-game flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#B45309] bg-white text-[#8B4513] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 text-left text-sm font-semibold leading-relaxed text-[#4A2E1A]">
              <p className="mb-3 rounded-xl border border-[#FCD34D] bg-[#FEF9C3] px-3.5 py-2 text-xs font-bold text-[#78350F]">
                Dialog instalasi otomatis belum tersedia di browser ini. Kamu tetap bisa memasang game secara manual:
              </p>

              {isIOS ? (
                <ol className="flex flex-col gap-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      1
                    </span>
                    <span>
                      Buka game ini di browser <strong>Safari</strong>, lalu ketuk tombol{' '}
                      <strong className="inline-flex items-center gap-0.5">
                        Bagikan <Share2 className="h-3.5 w-3.5" />
                      </strong>
                      .
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      2
                    </span>
                    <span>
                      Pilih <strong>Tambah ke Layar Utama (Add to Home Screen)</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      3
                    </span>
                    <span>Ketuk <strong>Tambah</strong> di pojok kanan atas.</span>
                  </li>
                </ol>
              ) : (
                <ol className="flex flex-col gap-2.5">
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      1
                    </span>
                    <span>
                      Buka game ini di browser <strong>Google Chrome</strong>, lalu ketuk ikon menu{' '}
                      <strong className="inline-flex items-center gap-0.5">
                        titik tiga <MoreVertical className="h-3.5 w-3.5" />
                      </strong>{' '}
                      di pojok kanan atas.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      2
                    </span>
                    <span>
                      Pilih menu <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke Layar utama</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-white">
                      3
                    </span>
                    <span>
                      Ketuk <strong>Instal</strong> untuk memasang ikon <strong>Budaya ID</strong> di layar utama HP!
                    </span>
                  </li>
                </ol>
              )}

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setShowGuide(false);
                  }}
                  className="btn-game rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-6 py-2 font-display text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
                >
                  Mengerti
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
