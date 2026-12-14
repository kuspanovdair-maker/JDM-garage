import React, { useEffect, useRef, useState } from 'react';
import {
  Wrench,
  Paintbrush,
  Gauge,
  Flame,
  Building2,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  Lightbulb,
  CarFront,
  Sparkles,
} from 'lucide-react';
import {
  CAR_SPECS,
  ENGINE_SPECS,
  GARAGE_THEMES,
  RIM_CATALOG,
  calculateCarValuation,
  calculateStanceScore,
  calculateTheoreticalOutput,
  liveDyno,
  useGarageStore,
} from '../store';
import {
  DrawerTab,
  EngineId,
  HeadlightTint,
  PaintFinish,
  RimFinish,
} from '../types';

const PAINT_PRESETS = [
  { name: 'Белый жемчуг', hex: '#f8fafc' },
  { name: 'Миднайт Пёрпл', hex: '#4c1d95' },
  { name: 'Ванган Синий', hex: '#1d4ed8' },
  { name: 'Красный Адван', hex: '#dc2626' },
  { name: 'Золото Top Secret', hex: '#d4af37' },
  { name: 'Угольный графит', hex: '#1e293b' },
  { name: 'Лайм Дрифт', hex: '#84cc16' },
  { name: 'Сакура Пинк', hex: '#ec4899' },
];

const UNDERGLOW_OPTIONS = [
  { label: 'Выкл', value: 'none' },
  { label: 'Циан', value: '#06b6d4' },
  { label: 'Янтарь', value: '#f59e0b' },
  { label: 'Неон-розовый', value: '#ec4899' },
  { label: 'Изумруд', value: '#10b981' },
  { label: 'Ультрафиолет', value: '#8b5cf6' },
];

export const GarageDrawer: React.FC = () => {
  const activeTab = useGarageStore((s) => s.activeTab);
  const setActiveTab = useGarageStore((s) => s.setActiveTab);
  const drawerOpen = useGarageStore((s) => s.drawerOpen);
  const setDrawerOpen = useGarageStore((s) => s.setDrawerOpen);
  const photoActive = useGarageStore((s) => s.photoSettings.active);

  const activeCar = useGarageStore((s) => s.activeCar);
  const showroomCars = useGarageStore((s) => s.showroomCars);
  const showroomSlotsUnlocked = useGarageStore((s) => s.showroomSlotsUnlocked);
  const garageTheme = useGarageStore((s) => s.garageTheme);
  const unlockedThemes = useGarageStore((s) => s.unlockedThemes);
  const toolSpeedLevel = useGarageStore((s) => s.toolSpeedLevel);
  const cash = useGarageStore((s) => s.cash);

  const liftRaised = useGarageStore((s) => s.liftRaised);
  const hoodOpen = useGarageStore((s) => s.hoodOpen);
  const popupsOpen = useGarageStore((s) => s.popupsOpen);
  const onDyno = useGarageStore((s) => s.onDyno);

  const toggleLift = useGarageStore((s) => s.toggleLift);
  const toggleHood = useGarageStore((s) => s.toggleHood);
  const togglePopups = useGarageStore((s) => s.togglePopups);
  const toggleDynoMode = useGarageStore((s) => s.toggleDynoMode);
  const setCameraPreset = useGarageStore((s) => s.setCameraPreset);
  const performSandblastWeld = useGarageStore((s) => s.performSandblastWeld);
  const applyPrimer = useGarageStore((s) => s.applyPrimer);
  const updateActiveCar = useGarageStore((s) => s.updateActiveCar);
  const updateLivery = useGarageStore((s) => s.updateLivery);
  const swapEngine = useGarageStore((s) => s.swapEngine);
  const upgradeEngineStage = useGarageStore((s) => s.upgradeEngineStage);
  const buyTitaniumExhaust = useGarageStore((s) => s.buyTitaniumExhaust);
  const buyTwoWayLsd = useGarageStore((s) => s.buyTwoWayLsd);
  const commitDynoResult = useGarageStore((s) => s.commitDynoResult);
  const parkActiveInShowroom = useGarageStore((s) => s.parkActiveInShowroom);
  const swapWithShowroomSlot = useGarageStore((s) => s.swapWithShowroomSlot);
  const unlockShowroomSlot = useGarageStore((s) => s.unlockShowroomSlot);
  const selectOrBuyTheme = useGarageStore((s) => s.selectOrBuyTheme);
  const upgradeTools = useGarageStore((s) => s.upgradeTools);
  const sellActiveCarStandard = useGarageStore((s) => s.sellActiveCarStandard);

  const [axleMode, setAxleMode] = useState<'front' | 'rear'>('front');
  const [dynoHud, setDynoHud] = useState({
    rpm: 950,
    gear: 1,
    hp: 0,
    torque: 0,
    peakHp: 0,
    peakTorque: 0,
    samples: [] as { rpm: number; hp: number; torque: number }[],
  });

  const holdWeldRef = useRef<number | null>(null);

  // Обновление живых показаний диностенда в UI на 15 Гц без нагрузки на React
  useEffect(() => {
    if (!onDyno) return;
    const id = window.setInterval(() => {
      setDynoHud({
        rpm: Math.round(liveDyno.rpm),
        gear: liveDyno.gear,
        hp: liveDyno.currentHp,
        torque: liveDyno.currentTorque,
        peakHp: liveDyno.runPeakHp,
        peakTorque: liveDyno.runPeakTorque,
        samples: [...liveDyno.samples],
      });
    }, 66);
    return () => window.clearInterval(id);
  }, [onDyno]);

  useEffect(() => {
    return () => {
      if (holdWeldRef.current) window.clearInterval(holdWeldRef.current);
      liveDyno.throttle = false;
    };
  }, []);

  if (photoActive) return null;

  const spec = CAR_SPECS[activeCar.carId];
  const stance = calculateStanceScore(activeCar);
  const theory = calculateTheoreticalOutput(activeCar);
  const valuation = calculateCarValuation(activeCar);

  const tabs: { id: DrawerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'restore', label: 'Кузов', icon: <Wrench className="w-4 h-4" /> },
    { id: 'paint', label: 'Покраска', icon: <Paintbrush className="w-4 h-4" /> },
    { id: 'stance', label: 'Стенс', icon: <Gauge className="w-4 h-4" /> },
    { id: 'engine', label: 'Мотор/Дино', icon: <Flame className="w-4 h-4" /> },
    { id: 'garage', label: 'Шоурум', icon: <Building2 className="w-4 h-4" /> },
  ];

  const startWeldingHold = () => {
    performSandblastWeld(14);
    if (holdWeldRef.current) window.clearInterval(holdWeldRef.current);
    holdWeldRef.current = window.setInterval(() => {
      performSandblastWeld(10);
    }, 180);
  };

  const stopWeldingHold = () => {
    if (holdWeldRef.current) {
      window.clearInterval(holdWeldRef.current);
      holdWeldRef.current = null;
    }
  };

  return (
    <aside
      className={`fixed z-30 transition-transform duration-200 ease-out
        bottom-0 left-0 right-0
        lg:left-auto lg:right-4 lg:top-16 lg:bottom-4 lg:w-[395px]
        flex flex-col rounded-t-2xl lg:rounded-xl border border-white/15 bg-[#0b0e16]/90 text-slate-100 shadow-2xl
        ${drawerOpen ? 'h-[47vh] lg:h-auto' : 'h-13 lg:h-13 lg:bottom-auto'}`}
    >
      {/* Верхняя полоса меню / кнопка сворачивания (видна всегда, на мобилке не закрывает 3D машину) */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === t.id && drawerOpen
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <button
          onClick={() => setDrawerOpen(!drawerOpen)}
          className="ml-2 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 shrink-0"
          aria-label={drawerOpen ? 'Свернуть панель' : 'Развернуть панель'}
        >
          {drawerOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Тело панели */}
      {drawerOpen && (
        <div className="flex-1 overflow-y-auto jdm-scroll p-3.5 space-y-4 text-xs">
          {/* 1. РЕСТАВРАЦИЯ И ПОДЪЁМНИК */}
          {activeTab === 'restore' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={toggleLift}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg font-semibold transition-colors ${
                    liftRaised
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  <ArrowUpDown className="w-4 h-4" />
                  {liftRaised ? 'Опустить подъёмник' : 'Поднять на подъёмнике'}
                </button>
                <button
                  onClick={toggleHood}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg font-semibold transition-colors ${
                    hoodOpen
                      ? 'bg-cyan-500 text-slate-950'
                      : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  <CarFront className="w-4 h-4" />
                  {hoodOpen ? 'Закрыть капот' : 'Открыть капот'}
                </button>
              </div>

              {spec.hasPopups && (
                <button
                  onClick={togglePopups}
                  className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold border transition-colors ${
                    popupsOpen
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" />
                  Выдвижные фары Pop-Up: {popupsOpen ? 'Открыты' : 'Спрятаны'}
                </button>
              )}

              {/* Блок пескоструя и сварки */}
              <div className="rounded-xl border border-white/10 bg-black/30 p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-100">Пескоструй и сварка кузова</span>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      activeCar.rustPercent === 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    Ржавчина: {activeCar.rustPercent}%
                  </span>
                </div>

                <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-150"
                    style={{ width: `${100 - activeCar.rustPercent}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onPointerDown={startWeldingHold}
                    onPointerUp={stopWeldingHold}
                    onPointerLeave={stopWeldingHold}
                    disabled={activeCar.rustPercent === 0}
                    className={`py-2.5 px-3 rounded-lg font-bold transition-colors ${
                      activeCar.rustPercent === 0
                        ? 'bg-emerald-500/20 text-emerald-300 cursor-default'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 active:scale-95'
                    }`}
                  >
                    {activeCar.rustPercent === 0 ? 'Металл чист (100%)' : 'Зачистить и варить'}
                  </button>
                  <button
                    onClick={applyPrimer}
                    disabled={activeCar.rustPercent > 0 || activeCar.isPrimed}
                    className={`py-2.5 px-3 rounded-lg font-semibold transition-colors ${
                      activeCar.isPrimed
                        ? 'bg-cyan-500/20 text-cyan-300'
                        : activeCar.rustPercent > 0
                        ? 'bg-white/5 text-slate-500 cursor-not-allowed'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                  >
                    {activeCar.isPrimed ? 'Грунт нанесён' : 'Нанести грунт'}
                  </button>
                </div>

                {activeCar.isBarnFind && (
                  <div className="flex items-center gap-2 text-[11px] text-amber-300 pt-1">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>
                      Редкая находка в сарае! При снижении ржавчины до 0% рыночная стоимость вырастет в 3 раза.
                    </span>
                  </div>
                )}
              </div>

              <div className="text-[11px] text-slate-400 leading-relaxed">
                Совет: поднимите авто на подъёмнике и выберите камеру «Днище», чтобы осмотреть титановую трассу выхлопа, неон и редуктор 2-Way LSD. Клик по капоту в 3D открывает моторный отсек.
              </div>
            </div>
          )}

          {/* 2. ПОКРАСКА И СТУДИЯ ВИНИЛОВ */}
          {activeTab === 'paint' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="font-semibold text-slate-200">Тип покрытия</div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['gloss', 'Глянец'],
                      ['metallic', 'Металлик'],
                      ['pearlescent', 'Хамелеон'],
                      ['matte', 'Матовый'],
                    ] as [PaintFinish, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => updateActiveCar({ paintFinish: val }, 'spray')}
                      className={`py-1.5 px-2 rounded-lg font-medium transition-colors ${
                        activeCar.paintFinish === val
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-white/10 hover:bg-white/15 text-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">Цвет кузова</span>
                  <input
                    type="color"
                    value={activeCar.paintColor}
                    onChange={(e) => updateActiveCar({ paintColor: e.target.value }, 'none')}
                    className="w-8 h-6 rounded bg-transparent border border-white/20 cursor-pointer"
                  />
                </div>
                <div className="grid grid-cols-8 gap-1.5">
                  {PAINT_PRESETS.map((p) => (
                    <button
                      key={p.hex}
                      title={p.name}
                      onClick={() => updateActiveCar({ paintColor: p.hex }, 'spray')}
                      className={`h-7 rounded-md border transition-transform ${
                        activeCar.paintColor.toLowerCase() === p.hex.toLowerCase()
                          ? 'border-amber-400 scale-105'
                          : 'border-white/20'
                      }`}
                      style={{ backgroundColor: p.hex }}
                    />
                  ))}
                </div>
              </div>

              {activeCar.paintFinish === 'pearlescent' && (
                <div className="flex items-center justify-between bg-black/30 p-2.5 rounded-lg border border-white/10">
                  <span className="text-slate-300">Оттенок перелива (Color-Shift)</span>
                  <input
                    type="color"
                    value={activeCar.paintColorSecondary}
                    onChange={(e) => updateActiveCar({ paintColorSecondary: e.target.value }, 'none')}
                    className="w-9 h-6 rounded bg-transparent border border-white/20 cursor-pointer"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => updateActiveCar({ carbonHood: !activeCar.carbonHood }, 'wrench')}
                  className={`py-2 px-3 rounded-lg font-semibold border transition-colors ${
                    activeCar.carbonHood
                      ? 'border-amber-500/60 bg-amber-500/20 text-amber-300'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  Карбон-капот: {activeCar.carbonHood ? 'Да' : 'Нет'}
                </button>
                <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10">
                  <span className="text-slate-300">Тонировка</span>
                  <input
                    type="range"
                    min={0.15}
                    max={0.94}
                    step={0.05}
                    value={activeCar.windowTint}
                    onChange={(e) => updateActiveCar({ windowTint: Number(e.target.value) }, 'none')}
                    className="jdm-slider w-20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-semibold text-slate-200">Оптика (тонировка фар)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['clear', 'Прозрачная'],
                      ['yellow', 'Жёлтая JDM'],
                      ['smoked', 'Дымчатая'],
                    ] as [HeadlightTint, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => updateActiveCar({ headlightTint: val }, 'wrench')}
                      className={`py-1.5 rounded-lg font-medium ${
                        activeCar.headlightTint === val
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-white/10 text-slate-300 hover:bg-white/15'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="font-semibold text-slate-200">Неон под днище</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {UNDERGLOW_OPTIONS.map((u) => (
                    <button
                      key={u.value}
                      onClick={() => updateActiveCar({ underglowColor: u.value }, 'wrench')}
                      className={`py-1.5 px-2 rounded-lg font-medium border ${
                        activeCar.underglowColor === u.value
                          ? 'border-amber-400 bg-white/15 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300'
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* СТУДИЯ ВИНИЛОВ И ЛИВРЕЙ */}
              <div className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-400">Студия винилов и наклеек</span>
                  <input
                    type="color"
                    value={activeCar.livery.liveryColor}
                    onChange={(e) => updateLivery({ liveryColor: e.target.value })}
                    className="w-7 h-5 rounded bg-transparent border border-white/20 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <ToggleBtn
                    active={activeCar.livery.driftStripes}
                    label="Дрифт-полосы"
                    onClick={() => updateLivery({ driftStripes: !activeCar.livery.driftStripes })}
                  />
                  <ToggleBtn
                    active={activeCar.livery.kanjiDecals}
                    label="Кандзи 大阪夜"
                    onClick={() => updateLivery({ kanjiDecals: !activeCar.livery.kanjiDecals })}
                  />
                  <ToggleBtn
                    active={activeCar.livery.sponsorStack}
                    label="Спонсоры на дверь"
                    onClick={() => updateLivery({ sponsorStack: !activeCar.livery.sponsorStack })}
                  />
                  <ToggleBtn
                    active={activeCar.livery.windshieldBanner}
                    label="Полоса на лобовое"
                    onClick={() =>
                      updateLivery({ windshieldBanner: !activeCar.livery.windshieldBanner })
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Гоночный номер</span>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="Напр. 77"
                      value={activeCar.livery.racingNumber}
                      onChange={(e) => updateLivery({ racingNumber: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15 text-white font-mono text-xs outline-none focus:border-amber-400"
                    />
                  </label>
                  <label className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>Прозрачность</span>
                      <span className="font-mono tabular-nums">
                        {Math.round(activeCar.livery.liveryOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1.0}
                      step={0.05}
                      value={activeCar.livery.liveryOpacity}
                      onChange={(e) => updateLivery({ liveryOpacity: Number(e.target.value) })}
                      className="jdm-slider mt-1"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* 3. СТЕНС, ДИСКИ И ПОДВЕСКА */}
          {activeTab === 'stance' && (
            <div className="space-y-3.5">
              {/* Живой рейтинг фитмента */}
              <div className="flex items-center justify-between rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                <div>
                  <div className="text-[11px] text-amber-300">Оценка стенса и фитмента</div>
                  <div className="font-display text-sm font-bold text-white">{stance.labelRu}</div>
                </div>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {stance.score}
                  <span className="text-xs text-slate-400">/100</span>
                </div>
              </div>

              {/* Переключатель оси: Передняя / Задняя */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-white/5 border border-white/10">
                <button
                  onClick={() => setAxleMode('front')}
                  className={`py-1.5 rounded-md font-semibold transition-colors ${
                    axleMode === 'front' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Передняя ось
                </button>
                <button
                  onClick={() => setAxleMode('rear')}
                  className={`py-1.5 rounded-md font-semibold transition-colors ${
                    axleMode === 'rear' ? 'bg-amber-500 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  Задняя ось
                </button>
              </div>

              {axleMode === 'front' ? (
                <div className="space-y-2.5">
                  <SliderRow
                    label="Клиренс (Перед)"
                    valueLabel={`${Math.round((activeCar.frontHeight + 0.08) * 1000)} мм`}
                    min={-0.075}
                    max={0.055}
                    step={0.005}
                    value={activeCar.frontHeight}
                    onChange={(v) => updateActiveCar({ frontHeight: v }, 'none')}
                  />
                  <SliderRow
                    label="Вылет / Проставки"
                    valueLabel={`${activeCar.frontOffset >= 0 ? '+' : ''}${activeCar.frontOffset.toFixed(2)}`}
                    min={-0.2}
                    max={0.2}
                    step={0.01}
                    value={activeCar.frontOffset}
                    onChange={(v) => updateActiveCar({ frontOffset: v }, 'none')}
                  />
                  <SliderRow
                    label="Ширина диска"
                    valueLabel={`${activeCar.frontWidthJ.toFixed(1)}J`}
                    min={8.5}
                    max={13.0}
                    step={0.5}
                    value={activeCar.frontWidthJ}
                    onChange={(v) => updateActiveCar({ frontWidthJ: v }, 'none')}
                  />
                  <SliderRow
                    label="Глубина полки (Lip)"
                    valueLabel={`${Math.round(activeCar.frontLip * 1000)} мм`}
                    min={0.02}
                    max={0.16}
                    step={0.005}
                    value={activeCar.frontLip}
                    onChange={(v) => updateActiveCar({ frontLip: v }, 'none')}
                  />
                  <SliderRow
                    label="Диаметр диска"
                    valueLabel={`${activeCar.frontRimSize}"`}
                    min={16}
                    max={20}
                    step={1}
                    value={activeCar.frontRimSize}
                    onChange={(v) => updateActiveCar({ frontRimSize: v }, 'wrench')}
                  />
                  <SliderRow
                    label="Профиль (натяг «домиком»)"
                    valueLabel={`${activeCar.frontProfile}`}
                    min={28}
                    max={55}
                    step={1}
                    value={activeCar.frontProfile}
                    onChange={(v) => updateActiveCar({ frontProfile: v }, 'none')}
                  />
                  <SliderRow
                    label="Развал (Camber)"
                    valueLabel={`${activeCar.frontCamber.toFixed(1)}°`}
                    min={-16}
                    max={0}
                    step={0.5}
                    value={activeCar.frontCamber}
                    onChange={(v) => updateActiveCar({ frontCamber: v }, 'none')}
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  <SliderRow
                    label="Клиренс (Зад)"
                    valueLabel={`${Math.round((activeCar.rearHeight + 0.08) * 1000)} мм`}
                    min={-0.075}
                    max={0.055}
                    step={0.005}
                    value={activeCar.rearHeight}
                    onChange={(v) => updateActiveCar({ rearHeight: v }, 'none')}
                  />
                  <SliderRow
                    label="Вылет / Проставки"
                    valueLabel={`${activeCar.rearOffset >= 0 ? '+' : ''}${activeCar.rearOffset.toFixed(2)}`}
                    min={-0.2}
                    max={0.2}
                    step={0.01}
                    value={activeCar.rearOffset}
                    onChange={(v) => updateActiveCar({ rearOffset: v }, 'none')}
                  />
                  <SliderRow
                    label="Ширина диска"
                    valueLabel={`${activeCar.rearWidthJ.toFixed(1)}J`}
                    min={8.5}
                    max={13.0}
                    step={0.5}
                    value={activeCar.rearWidthJ}
                    onChange={(v) => updateActiveCar({ rearWidthJ: v }, 'none')}
                  />
                  <SliderRow
                    label="Глубина полки (Lip)"
                    valueLabel={`${Math.round(activeCar.rearLip * 1000)} мм`}
                    min={0.02}
                    max={0.16}
                    step={0.005}
                    value={activeCar.rearLip}
                    onChange={(v) => updateActiveCar({ rearLip: v }, 'none')}
                  />
                  <SliderRow
                    label="Диаметр диска"
                    valueLabel={`${activeCar.rearRimSize}"`}
                    min={16}
                    max={20}
                    step={1}
                    value={activeCar.rearRimSize}
                    onChange={(v) => updateActiveCar({ rearRimSize: v }, 'wrench')}
                  />
                  <SliderRow
                    label="Профиль (натяг «домиком»)"
                    valueLabel={`${activeCar.rearProfile}`}
                    min={28}
                    max={55}
                    step={1}
                    value={activeCar.rearProfile}
                    onChange={(v) => updateActiveCar({ rearProfile: v }, 'none')}
                  />
                  <SliderRow
                    label="Развал (Camber)"
                    valueLabel={`${activeCar.rearCamber.toFixed(1)}°`}
                    min={-16}
                    max={0}
                    step={0.5}
                    value={activeCar.rearCamber}
                    onChange={(v) => updateActiveCar({ rearCamber: v }, 'none')}
                  />
                </div>
              )}

              {/* 6 моделей дисков + двухцветная покраска */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="font-semibold text-slate-200">Дизайн дисков</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {RIM_CATALOG.map((rim) => (
                    <button
                      key={rim.id}
                      onClick={() => updateActiveCar({ rimStyle: rim.id }, 'wrench')}
                      className={`p-2 rounded-lg text-left border transition-colors ${
                        activeCar.rimStyle === rim.id
                          ? 'border-amber-400 bg-amber-500/15 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      <div className="font-semibold truncate">{rim.name}</div>
                      <div className="text-[10px] text-slate-400 truncate">{rim.descRu}</div>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <label className="flex items-center justify-between bg-white/5 px-2 py-1.5 rounded-lg border border-white/10">
                    <span className="text-[11px] text-slate-300">Центр</span>
                    <input
                      type="color"
                      value={activeCar.rimCenterColor}
                      onChange={(e) => updateActiveCar({ rimCenterColor: e.target.value }, 'none')}
                      className="w-6 h-5 bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-white/5 px-2 py-1.5 rounded-lg border border-white/10">
                    <span className="text-[11px] text-slate-300">Полка</span>
                    <input
                      type="color"
                      value={activeCar.rimLipColor}
                      onChange={(e) => updateActiveCar({ rimLipColor: e.target.value }, 'none')}
                      className="w-6 h-5 bg-transparent cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between bg-white/5 px-2 py-1.5 rounded-lg border border-white/10">
                    <span className="text-[11px] text-slate-300">Суппорт</span>
                    <input
                      type="color"
                      value={activeCar.caliperColor}
                      onChange={(e) => updateActiveCar({ caliperColor: e.target.value }, 'none')}
                      className="w-6 h-5 bg-transparent cursor-pointer"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['chrome', 'Хром'],
                      ['bronze', 'Бронза'],
                      ['gloss', 'Глянец'],
                      ['matte', 'Матовый'],
                    ] as [RimFinish, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      onClick={() => updateActiveCar({ rimFinish: val }, 'wrench')}
                      className={`py-1.5 rounded-lg font-medium ${
                        activeCar.rimFinish === val
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. ДВИГАТЕЛЬ, СВАПЫ И ИНТЕРАКТИВНЫЙ ДИНОСТЕНД */}
          {activeTab === 'engine' && (
            <div className="space-y-4">
              {/* Блок диностенда */}
              <div className="rounded-xl border border-cyan-500/30 bg-[#0d1624] p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display font-bold text-sm text-cyan-300">
                      ИНТЕРАКТИВНЫЙ ДИНОСТЕНД
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Расчётная мощность: {theory.peakHp} л.с. · {theory.peakTorque} Нм
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (!onDyno) {
                        liveDyno.rpm = 950;
                        liveDyno.gear = 1;
                        liveDyno.runPeakHp = 0;
                        liveDyno.runPeakTorque = 0;
                        liveDyno.samples = [];
                      }
                      toggleDynoMode();
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-colors whitespace-nowrap ${
                      onDyno
                        ? 'bg-rose-500 text-white'
                        : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    }`}
                  >
                    {onDyno ? 'Снять со стенда' : 'На диностенд'}
                  </button>
                </div>

                {onDyno && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-3 gap-2 text-center rounded-lg bg-black/45 p-2 border border-white/10">
                      <div>
                        <div className="text-[10px] text-slate-400">Обороты / КПП</div>
                        <div className="font-mono font-bold text-amber-400 tabular-nums">
                          {dynoHud.rpm} · {dynoHud.gear} пер.
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Пик Л.С.</div>
                        <div className="font-mono font-bold text-emerald-400 tabular-nums">
                          {dynoHud.peakHp} л.с.
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400">Пик Момент</div>
                        <div className="font-mono font-bold text-cyan-300 tabular-nums">
                          {dynoHud.peakTorque} Нм
                        </div>
                      </div>
                    </div>

                    {/* Шкала оборотов */}
                    <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 via-amber-400 to-rose-500 transition-all duration-75"
                        style={{
                          width: `${Math.min(100, (dynoHud.rpm / theory.redline) * 100)}%`,
                        }}
                      />
                    </div>

                    {/* SVG Кривая Л.С. / Нм */}
                    <DynoChart samples={dynoHud.samples} maxHp={Math.max(400, theory.peakHp + 80)} />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onPointerDown={() => {
                          liveDyno.throttle = true;
                        }}
                        onPointerUp={() => {
                          liveDyno.throttle = false;
                        }}
                        onPointerLeave={() => {
                          liveDyno.throttle = false;
                        }}
                        className="py-3 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 active:bg-rose-400 text-white font-display font-bold tracking-wide transition-colors"
                      >
                        ГАЗ (УДЕРЖИВАТЬ)
                      </button>
                      <button
                        onClick={() => {
                          const peakHp = Math.max(dynoHud.peakHp, theory.peakHp);
                          const peakTorque = Math.max(dynoHud.peakTorque, theory.peakTorque);
                          commitDynoResult(peakHp, peakTorque, dynoHud.samples);
                        }}
                        disabled={dynoHud.peakHp < 100}
                        className={`py-3 px-3 rounded-lg font-bold transition-colors ${
                          dynoHud.peakHp >= 100
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-white/10 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        Зафиксировать замер
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Тюнинг и буст */}
              <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-white">
                      Stage {activeCar.engineStage} / 5 · {activeCar.engineId}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {activeCar.dynoVerified
                        ? `Замер подтверждён: ${activeCar.dynoPeakHp} л.с.`
                        : 'Требуется замер на диностенде'}
                    </div>
                  </div>
                  <button
                    onClick={upgradeEngineStage}
                    disabled={activeCar.engineStage >= 5}
                    className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap ${
                      activeCar.engineStage >= 5
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    {activeCar.engineStage >= 5
                      ? 'Макс Stage 5'
                      : `Stage ${activeCar.engineStage + 1} · ¥${(
                          activeCar.engineStage * 180
                        ).toLocaleString('ru-RU')}к`}
                  </button>
                </div>

                <SliderRow
                  label="Давление турбины (Boost)"
                  valueLabel={`${activeCar.boostBar.toFixed(1)} BAR`}
                  min={0.8}
                  max={2.5}
                  step={0.1}
                  value={activeCar.boostBar}
                  onChange={(v) => updateActiveCar({ boostBar: v, dynoVerified: false }, 'none')}
                />

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={buyTitaniumExhaust}
                    disabled={activeCar.titaniumExhaust}
                    className={`py-2 px-2.5 rounded-lg font-semibold border ${
                      activeCar.titaniumExhaust
                        ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                        : 'border-white/15 bg-white/10 hover:bg-white/15 text-white'
                    }`}
                  >
                    {activeCar.titaniumExhaust ? 'Титан. выхлоп ✓' : 'Титан. выхлоп ¥145к'}
                  </button>
                  <button
                    onClick={buyTwoWayLsd}
                    disabled={activeCar.twoWayLsd}
                    className={`py-2 px-2.5 rounded-lg font-semibold border ${
                      activeCar.twoWayLsd
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-white/15 bg-white/10 hover:bg-white/15 text-white'
                    }`}
                  >
                    {activeCar.twoWayLsd ? '2-Way LSD ✓' : '2-Way LSD ¥115к'}
                  </button>
                </div>
              </div>

              {/* Свап двигателей */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-200">Свап двигателя</span>
                  <button
                    onClick={() => {
                      if (!hoodOpen) toggleHood();
                      setCameraPreset('engine');
                    }}
                    className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-cyan-300"
                  >
                    {hoodOpen ? 'К мотору' : 'Открыть капот'}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {(Object.keys(ENGINE_SPECS) as EngineId[]).map((id) => {
                    const eng = ENGINE_SPECS[id];
                    const installed = activeCar.engineId === id;
                    return (
                      <div
                        key={id}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border ${
                          installed
                            ? 'border-amber-400/60 bg-amber-500/15'
                            : 'border-white/10 bg-white/5'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">{eng.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">
                            База {eng.baseHp} л.с. · отсечка {eng.redlineRpm} об/мин
                          </div>
                        </div>
                        <button
                          onClick={() => swapEngine(id)}
                          disabled={installed}
                          className={`px-2.5 py-1.5 rounded-lg font-bold shrink-0 ${
                            installed
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-white/15 hover:bg-amber-500 hover:text-slate-950 text-white'
                          }`}
                        >
                          {installed ? 'Установлен' : `¥${(eng.swapCost / 1000).toFixed(0)}к`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 5. ГАРАЖ, ШОУРУМ И ПРОДАЖА */}
          {activeTab === 'garage' && (
            <div className="space-y-4">
              {/* Оценка и продажа текущего авто */}
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/20 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-emerald-300">Рыночная оценка проекта</div>
                    <div className="font-mono text-lg font-bold text-white tabular-nums">
                      ¥{valuation.toLocaleString('ru-RU')}
                    </div>
                  </div>
                  {activeCar.isBarnFind && (
                    <span className="text-[11px] font-bold text-amber-300">
                      {activeCar.rustPercent <= 5 ? 'Бонус Находки x3' : 'Снимите ржавчину для x3'}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={sellActiveCarStandard}
                    className="py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold"
                  >
                    Продать авто
                  </button>
                  <button
                    onClick={parkActiveInShowroom}
                    className="py-2 px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold"
                  >
                    В шоурум
                  </button>
                </div>
              </div>

              {/* Парковочные слоты шоурума (1..4) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">
                    Места шоурума ({showroomCars.length}/{showroomSlotsUnlocked})
                  </span>
                  {showroomSlotsUnlocked < 4 && (
                    <button
                      onClick={unlockShowroomSlot}
                      className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-[11px]"
                    >
                      + Слот (¥{(showroomSlotsUnlocked * 600).toLocaleString('ru-RU')}к)
                    </button>
                  )}
                </div>

                <div className="space-y-1.5">
                  {Array.from({ length: showroomSlotsUnlocked }).map((_, idx) => {
                    const car = showroomCars[idx];
                    return (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-white/10 bg-white/5"
                      >
                        {car ? (
                          <>
                            <div className="min-w-0">
                              <div className="font-semibold text-white truncate">
                                #{idx + 1} · {car.customTitle}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {car.engineId} · Оценка ¥{calculateCarValuation(car).toLocaleString('ru-RU')}
                              </div>
                            </div>
                            <button
                              onClick={() => swapWithShowroomSlot(idx)}
                              className="px-2.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shrink-0"
                            >
                              На подъёмник
                            </button>
                          </>
                        ) : (
                          <span className="text-slate-400">Слот #{idx + 1} — свободное место</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Оформление гаража */}
              <div className="space-y-2">
                <div className="font-semibold text-slate-200">Эстетика гаража</div>
                <div className="space-y-1.5">
                  {GARAGE_THEMES.map((t) => {
                    const unlocked = unlockedThemes.includes(t.id);
                    const active = garageTheme === t.id;
                    return (
                      <button
                        key={t.id}
                        onClick={() => selectOrBuyTheme(t.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-lg border text-left transition-colors ${
                          active
                            ? 'border-amber-400 bg-amber-500/15'
                            : 'border-white/10 bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-white">{t.nameRu}</div>
                          <div className="text-[10px] text-slate-400">{t.descRu}</div>
                        </div>
                        <span className="font-mono text-xs font-bold text-amber-300 shrink-0 ml-2">
                          {active
                            ? 'Активна'
                            : unlocked
                            ? 'Выбрать'
                            : `¥${(t.price / 1000).toFixed(0)}к`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ускорение инструмента */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/5">
                <div>
                  <div className="font-semibold text-white">
                    Инструменты реставрации (Ур.{toolSpeedLevel}/3)
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Ускоряет пескоструй и сварку кузова
                  </div>
                </div>
                <button
                  onClick={upgradeTools}
                  disabled={toolSpeedLevel >= 3}
                  className={`px-3 py-1.5 rounded-lg font-bold shrink-0 ${
                    toolSpeedLevel >= 3
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  }`}
                >
                  {toolSpeedLevel >= 3
                    ? 'Максимум'
                    : `Улучшить ¥${(toolSpeedLevel * 320).toLocaleString('ru-RU')}к`}
                </button>
              </div>

              <div className="text-[10px] text-slate-500">
                Баланс: ¥{cash.toLocaleString('ru-RU')} · Все сохранения записываются локально.
              </div>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};

const SliderRow: React.FC<{
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}> = ({ label, valueLabel, min, max, step, value, onChange }) => (
  <label className="block space-y-1">
    <div className="flex items-center justify-between text-[11px]">
      <span className="text-slate-300">{label}</span>
      <span className="font-mono font-semibold text-amber-300 tabular-nums">{valueLabel}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="jdm-slider"
    />
  </label>
);

const ToggleBtn: React.FC<{ active: boolean; label: string; onClick: () => void }> = ({
  active,
  label,
  onClick,
}) => (
  <button
    onClick={onClick}
    className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition-colors ${
      active
        ? 'border-amber-400 bg-amber-500/20 text-amber-200 font-semibold'
        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
    }`}
  >
    {label}
  </button>
);

const DynoChart: React.FC<{
  samples: { rpm: number; hp: number; torque: number }[];
  maxHp: number;
}> = ({ samples, maxHp }) => {
  const w = 320;
  const h = 76;

  const hpPoints = samples
    .map((s) => {
      const x = ((s.rpm - 1500) / 8000) * w;
      const y = h - Math.min(1, s.hp / maxHp) * (h - 10) - 4;
      return `${Math.max(0, Math.min(w, x)).toFixed(1)},${Math.max(4, Math.min(h, y)).toFixed(1)}`;
    })
    .join(' ');

  const tqPoints = samples
    .map((s) => {
      const x = ((s.rpm - 1500) / 8000) * w;
      const y = h - Math.min(1, s.torque / maxHp) * (h - 10) - 4;
      return `${Math.max(0, Math.min(w, x)).toFixed(1)},${Math.max(4, Math.min(h, y)).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="rounded-lg bg-black/50 border border-white/10 p-2">
      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
        <span>График диностенда (Л.С. — оранжевый / Нм — голубой)</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-16 overflow-visible">
        <line x1="0" y1={h * 0.25} x2={w} y2={h * 0.25} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
        <line x1="0" y1={h * 0.5} x2={w} y2={h * 0.5} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
        <line x1="0" y1={h * 0.75} x2={w} y2={h * 0.75} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 3" />
        {samples.length > 1 && (
          <>
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2" points={tqPoints} />
            <polyline fill="none" stroke="#f59e0b" strokeWidth="2.4" points={hpPoints} />
          </>
        )}
      </svg>
    </div>
  );
};
