import React from 'react';
import { Camera, X, RotateCcw } from 'lucide-react';
import { useGarageStore } from '../store';
import { soundEngine } from '../audio/SoundEngine';

export const PhotoMode: React.FC = () => {
  const photo = useGarageStore((s) => s.photoSettings);
  const updatePhoto = useGarageStore((s) => s.updatePhotoSettings);
  const pushToast = useGarageStore((s) => s.pushToast);

  if (!photo.active) return null;

  const handleCapture = () => {
    soundEngine.playShutter();
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `jdm-garage-osaka-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      pushToast('success', 'Снимок сохранён', 'Кадр успешно экспортирован в PNG.');
    } catch {
      pushToast('warning', 'Ошибка снимка', 'Не удалось сохранить изображение с холста.');
    }
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-5 pointer-events-none flex justify-center">
      <div className="pointer-events-auto w-full max-w-2xl rounded-xl border border-white/15 bg-[#0b0e16]/90 p-4 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-amber-400" />
            <h3 className="font-display text-sm font-bold tracking-wide">
              ФОТОРЕЖИМ · СТУДИЯ ОСАКИ
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                updatePhoto({
                  fov: 44,
                  rollDeg: 0,
                  exposure: 1.15,
                  neonBrightness: 1.2,
                  rimLightIntensity: 1.6,
                })
              }
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Сброс
            </button>
            <button
              onClick={handleCapture}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950"
            >
              <Camera className="w-3.5 h-3.5" />
              Сделать снимок
            </button>
            <button
              onClick={() => updatePhoto({ active: false, rollDeg: 0 })}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-rose-500/30 text-slate-200"
              aria-label="Выйти из фоторежима"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Фокус (FOV)</span>
              <span className="font-mono tabular-nums">{photo.fov}°</span>
            </div>
            <input
              type="range"
              min={24}
              max={75}
              step={1}
              value={photo.fov}
              onChange={(e) => updatePhoto({ fov: Number(e.target.value) })}
              className="jdm-slider"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Крен камеры</span>
              <span className="font-mono tabular-nums">{photo.rollDeg}°</span>
            </div>
            <input
              type="range"
              min={-25}
              max={25}
              step={1}
              value={photo.rollDeg}
              onChange={(e) => updatePhoto({ rollDeg: Number(e.target.value) })}
              className="jdm-slider"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Экспозиция</span>
              <span className="font-mono tabular-nums">{photo.exposure.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={2.0}
              step={0.05}
              value={photo.exposure}
              onChange={(e) => updatePhoto({ exposure: Number(e.target.value) })}
              className="jdm-slider"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Яркость неона</span>
              <span className="font-mono tabular-nums">{photo.neonBrightness.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.5}
              step={0.1}
              value={photo.neonBrightness}
              onChange={(e) => updatePhoto({ neonBrightness: Number(e.target.value) })}
              className="jdm-slider"
            />
          </label>

          <label className="space-y-1">
            <div className="flex justify-between text-slate-300">
              <span>Контровый свет</span>
              <span className="font-mono tabular-nums">{photo.rimLightIntensity.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={0}
              max={3.5}
              step={0.1}
              value={photo.rimLightIntensity}
              onChange={(e) => updatePhoto({ rimLightIntensity: Number(e.target.value) })}
              className="jdm-slider"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
