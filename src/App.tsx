import React, { useEffect, useState } from 'react';
import {
  Camera,
  Gavel,
  Volume2,
  VolumeX,
  Download,
  Award,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { GarageScene } from './scene/GarageScene';
import { GarageDrawer } from './ui/GarageDrawer';
import { AuctionModal } from './ui/AuctionModal';
import { PhotoMode } from './ui/PhotoMode';
import { calculateCarValuation, useGarageStore } from './store';
import { CameraPreset } from './types';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const PWAInstallButton: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (isInstalled) return null;

  if (deferredPrompt) {
    return (
      <button
        onClick={async () => {
          await deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            setIsInstalled(true);
            setDeferredPrompt(null);
          }
        }}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Установить PWA</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">На экран</span>
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
            <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#121622] p-5 text-slate-100 shadow-2xl">
              <h3 className="font-display text-base font-bold text-amber-400">
                Установка на iPhone / iPad
              </h3>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                1. Нажмите кнопку <strong>Поделиться</strong> в панели Safari.
                <br />
                2. Прокрутите список вниз и выберите <strong>На экран «Домой»</strong>.
              </p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
              >
                Понятно
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: 'full', label: 'Общий' },
  { id: 'engine', label: 'Мотор' },
  { id: 'frontFitment', label: 'Перед' },
  { id: 'rearFitment', label: 'Зад' },
  { id: 'underbody', label: 'Днище' },
  { id: 'interior', label: 'Салон' },
];

export function App() {
  const cash = useGarageStore((s) => s.cash);
  const reputation = useGarageStore((s) => s.reputation);
  const activeCar = useGarageStore((s) => s.activeCar);
  const cameraPreset = useGarageStore((s) => s.cameraPreset);
  const setCameraPreset = useGarageStore((s) => s.setCameraPreset);
  const setAuctionModalOpen = useGarageStore((s) => s.setAuctionModalOpen);
  const muted = useGarageStore((s) => s.muted);
  const toggleMute = useGarageStore((s) => s.toggleMute);
  const photoActive = useGarageStore((s) => s.photoSettings.active);
  const updatePhotoSettings = useGarageStore((s) => s.updatePhotoSettings);
  const toasts = useGarageStore((s) => s.toasts);
  const dismissToast = useGarageStore((s) => s.dismissToast);

  const valuation = calculateCarValuation(activeCar);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#090b10]">
      {/* 3D Сцена гаража */}
      <GarageScene />

      {/* Верхняя панель управления (скрывается в фоторежиме) */}
      {!photoActive && (
        <header className="fixed top-0 inset-x-0 z-20 p-2.5 sm:px-4 sm:py-3 pointer-events-none">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#0b0e16]/88 px-3 py-2 shadow-xl pointer-events-auto">
            {/* Зона 1: Бренд и текущая машина */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="font-display text-sm sm:text-base font-bold tracking-wider text-amber-400 whitespace-nowrap shrink-0">
                JDM GARAGE · ОСАКА
              </div>
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-300 truncate">
                <span className="text-slate-500">·</span>
                <span className="font-semibold text-white truncate">{activeCar.customTitle}</span>
                <span className="text-slate-500">·</span>
                <span className="font-mono text-emerald-400 tabular-nums">
                  Цена ¥{valuation.toLocaleString('ru-RU')}
                </span>
              </div>
            </div>

            {/* Зона 2: Быстрые пресеты камеры */}
            <div className="hidden xl:flex items-center gap-1 bg-black/40 p-1 rounded-lg border border-white/10">
              {CAMERA_PRESETS.map((cam) => (
                <button
                  key={cam.id}
                  onClick={() => setCameraPreset(cam.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    cameraPreset === cam.id
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            {/* Зона 3: Экономика, Аукцион, Фото и PWA */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-xs">
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  ¥{cash.toLocaleString('ru-RU')}
                </span>
                <span className="text-slate-500">·</span>
                <span className="hidden sm:inline font-mono text-cyan-300 tabular-nums">
                  Реп. {reputation}
                </span>
              </div>

              <button
                onClick={() => setAuctionModalOpen(true, 'auctions')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
              >
                <Gavel className="w-3.5 h-3.5" />
                <span>Аукцион</span>
              </button>

              <button
                onClick={() => setAuctionModalOpen(true, 'contracts')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                <Award className="w-3.5 h-3.5 text-cyan-400" />
                <span>Заказы</span>
              </button>

              <button
                onClick={() => updatePhotoSettings({ active: true })}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 shrink-0"
                title="Фоторежим"
                aria-label="Фоторежим"
              >
                <Camera className="w-4 h-4" />
              </button>

              <button
                onClick={toggleMute}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 shrink-0"
                title={muted ? 'Включить звук' : 'Выключить звук'}
                aria-label="Звук"
              >
                {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
              </button>

              <PWAInstallButton />
            </div>
          </div>

          {/* Мобильная/планшетная компактная полоса камер под шапкой */}
          <div className="xl:hidden mt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar pointer-events-auto">
            {CAMERA_PRESETS.map((cam) => (
              <button
                key={cam.id}
                onClick={() => setCameraPreset(cam.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                  cameraPreset === cam.id
                    ? 'bg-amber-500 border-amber-400 text-slate-950'
                    : 'bg-[#0b0e16]/85 border-white/10 text-slate-300'
                }`}
              >
                {cam.label}
              </button>
            ))}
          </div>
        </header>
      )}

      {/* Выдвижная панель мастерской */}
      <GarageDrawer />

      {/* Модальное окно Аукциона и VIP-Заказов */}
      <AuctionModal />

      {/* Фоторежим */}
      <PhotoMode />

      {/* Всплывающие уведомления */}
      <div className="fixed top-20 left-3 z-50 flex flex-col gap-2 max-w-xs pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            onClick={() => dismissToast(t.id)}
            className="pointer-events-auto cursor-pointer rounded-xl border border-white/15 bg-[#0e131e]/95 px-3.5 py-2.5 shadow-2xl flex items-start gap-2.5"
          >
            {t.kind === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : t.kind === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            )}
            <div className="text-xs">
              <div className="font-bold text-white">{t.title}</div>
              <div className="text-slate-300 mt-0.5 leading-snug">{t.detail}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
