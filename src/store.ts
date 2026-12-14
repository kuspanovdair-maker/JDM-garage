import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AuctionGrade,
  AuctionLot,
  CameraPreset,
  CarBuild,
  CarId,
  CarSpec,
  ClientContract,
  DrawerTab,
  EngineId,
  EngineSpec,
  GarageTheme,
  HeadlightTint,
  LiveDynoState,
  PaintFinish,
  PhotoSettings,
  RimFinish,
  RimStyle,
  ToastNotice,
} from './types';
import { soundEngine } from './audio/SoundEngine';

export const CAR_SPECS: Record<CarId, CarSpec> = {
  chaser_jzx100: {
    id: 'chaser_jzx100',
    name: 'Toyota Chaser Tourer V',
    chassisCode: 'JZX100',
    year: 1998,
    baseMarketPrice: 2450000,
    defaultEngine: '1JZ-GTE',
    length: 4.71,
    width: 1.76,
    height: 1.4,
    wheelbase: 2.73,
    trackWidth: 1.54,
    hasPopups: false,
    defaultColor: '#f8fafc',
    bodyStyle: 'sedan',
    descriptionRu: 'Легендарный 4-дверный дрифт-седан Осаки с рядной шестёркой 1JZ-GTE.',
  },
  mark2_jzx100: {
    id: 'mark2_jzx100',
    name: 'Toyota Mark II Tourer V',
    chassisCode: 'JZX100',
    year: 1999,
    baseMarketPrice: 2350000,
    defaultEngine: '1JZ-GTE',
    length: 4.76,
    width: 1.76,
    height: 1.4,
    wheelbase: 2.73,
    trackWidth: 1.54,
    hasPopups: false,
    defaultColor: '#cbd5e1',
    bodyStyle: 'sedan',
    descriptionRu: 'Классика уличного стиля Kansai: строгий силуэт, длинная база и тяговитый турбомотор.',
  },
  silvia_s15: {
    id: 'silvia_s15',
    name: 'Nissan Silvia Spec-R',
    chassisCode: 'S15',
    year: 2001,
    baseMarketPrice: 2850000,
    defaultEngine: 'SR20DET',
    length: 4.44,
    width: 1.72,
    height: 1.29,
    wheelbase: 2.52,
    trackWidth: 1.51,
    hasPopups: false,
    defaultColor: '#2563eb',
    bodyStyle: 'coupe',
    descriptionRu: 'Эталонное купе для стенса и дрифта с острой рулёжкой и 6-ступенчатой КПП.',
  },
  '180sx': {
    id: '180sx',
    name: 'Nissan 180SX Type-X',
    chassisCode: 'RPS13',
    year: 1996,
    baseMarketPrice: 2150000,
    defaultEngine: 'SR20DET',
    length: 4.52,
    width: 1.71,
    height: 1.29,
    wheelbase: 2.47,
    trackWidth: 1.51,
    hasPopups: true,
    defaultColor: '#e11d48',
    bodyStyle: 'fastback',
    descriptionRu: 'Икона 90-х с моторизованными выдвижными фарами и лёгким фастбэк-кузовом.',
  },
  skyline_r34: {
    id: 'skyline_r34',
    name: 'Nissan Skyline GT-R',
    chassisCode: 'BNR34',
    year: 2000,
    baseMarketPrice: 6400000,
    defaultEngine: 'RB26DETT',
    length: 4.6,
    width: 1.78,
    height: 1.36,
    wheelbase: 2.66,
    trackWidth: 1.55,
    hasPopups: false,
    defaultColor: '#1d4ed8',
    bodyStyle: 'coupe',
    descriptionRu: 'Культовый король магистрали Wangan с легендарным RB26DETT Twin-Turbo.',
  },
  rx7_fd3s: {
    id: 'rx7_fd3s',
    name: 'Mazda RX-7 Type RS',
    chassisCode: 'FD3S',
    year: 1999,
    baseMarketPrice: 4300000,
    defaultEngine: '13B-REW',
    length: 4.29,
    width: 1.76,
    height: 1.23,
    wheelbase: 2.43,
    trackWidth: 1.52,
    hasPopups: true,
    defaultColor: '#f59e0b',
    bodyStyle: 'fastback',
    descriptionRu: 'Лёгкое роторное купе с идеальной развесовкой и выдвижными фарами.',
  },
  supra_jza80: {
    id: 'supra_jza80',
    name: 'Toyota Supra Top Secret',
    chassisCode: 'JZA80',
    year: 1997,
    baseMarketPrice: 7200000,
    defaultEngine: '2JZ-GTE',
    length: 4.52,
    width: 1.81,
    height: 1.27,
    wheelbase: 2.55,
    trackWidth: 1.56,
    hasPopups: false,
    defaultColor: '#d4af37',
    bodyStyle: 'fastback',
    descriptionRu: 'Сверхредкая находка из тайного ангара с золотым кузовом и легендарным 2JZ-GTE.',
  },
};

export const ENGINE_SPECS: Record<EngineId, EngineSpec> = {
  '1JZ-GTE': {
    id: '1JZ-GTE',
    name: '1JZ-GTE VVT-i 2.5L',
    family: 'inline6',
    baseHp: 280,
    baseTorqueNm: 378,
    redlineRpm: 7600,
    swapCost: 220000,
    valveCoverColor: '#334155',
    descriptionRu: 'Надёжная рядная шестёрка с сочным звуком и ранним спулом.',
  },
  '2JZ-GTE': {
    id: '2JZ-GTE',
    name: '2JZ-GTE Twin-Scroll 3.0L',
    family: 'inline6',
    baseHp: 330,
    baseTorqueNm: 451,
    redlineRpm: 8000,
    swapCost: 580000,
    valveCoverColor: '#b91c1c',
    descriptionRu: 'Чугунный блок-рекордсмен, способный переварить 1000+ л.с. на высоком бусте.',
  },
  SR20DET: {
    id: 'SR20DET',
    name: 'SR20DET Black Top 2.0L',
    family: 'inline4',
    baseHp: 250,
    baseTorqueNm: 275,
    redlineRpm: 7500,
    swapCost: 160000,
    valveCoverColor: '#0f172a',
    descriptionRu: 'Лёгкая алюминиевая четвёрка — минимум веса на передней оси.',
  },
  RB26DETT: {
    id: 'RB26DETT',
    name: 'RB26DETT N1 2.6L',
    family: 'inline6',
    baseHp: 320,
    baseTorqueNm: 392,
    redlineRpm: 8500,
    swapCost: 620000,
    valveCoverColor: '#dc2626',
    descriptionRu: 'Высокооборотистая классика GT-R с шестидроссельным впуском.',
  },
  '13B-REW': {
    id: '13B-REW',
    name: '13B-REW Twin-Rotor',
    family: 'rotary',
    baseHp: 280,
    baseTorqueNm: 314,
    redlineRpm: 9200,
    swapCost: 440000,
    valveCoverColor: '#eab308',
    descriptionRu: 'Взрывной роторный двигатель Ванкеля с отсечкой на 9200 об/мин.',
  },
};

export const RIM_CATALOG: { id: RimStyle; name: string; price: number; descRu: string }[] = [
  { id: 'te37', name: 'Volk TE37 (6 спиц)', price: 145000, descRu: 'Кованая классика 6 спиц' },
  { id: 'meister', name: 'Work Meister S1 (5 спиц)', price: 165000, descRu: 'Глубокая полка, 5 спиц' },
  { id: 'bbs', name: 'BBS LM (Сетка)', price: 185000, descRu: 'Многоспицевая сетка' },
  { id: 'advan', name: 'Advan Super (3 спицы)', price: 135000, descRu: 'Культовый стиль 90-х' },
  { id: 'blitz03', name: 'Blitz Type 03', price: 175000, descRu: 'Редкая разборная звезда' },
  { id: 'star', name: 'Deep-Dish Star', price: 155000, descRu: 'Агрессивная полка-звезда' },
];

export const GARAGE_THEMES: { id: GarageTheme; nameRu: string; price: number; descRu: string }[] = [
  {
    id: 'osaka_neon',
    nameRu: 'Неоновая Осака',
    price: 0,
    descRu: 'Ночной бокс с кандзи-вывесками и тёмным наливным полом',
  },
  {
    id: 'bunker',
    nameRu: 'Подземный бункер',
    price: 350000,
    descRu: 'Сырой бетон, тёплый натриевый свет и стальные балки',
  },
  {
    id: 'dealership',
    nameRu: 'Чистый шоурум',
    price: 650000,
    descRu: 'Светлая студия с софтбоксами и зеркальным полом',
  },
];

export const liveDyno: LiveDynoState = {
  rpm: 950,
  gear: 1,
  throttle: false,
  wheelAngle: 0,
  rollerAngle: 0,
  exhaustHeat: 0,
  backfireTimer: 0,
  currentHp: 0,
  currentTorque: 0,
  sparkTimer: 0,
  runPeakHp: 0,
  runPeakTorque: 0,
  samples: [],
};

export function calculateTheoreticalOutput(build: CarBuild): {
  peakHp: number;
  peakTorque: number;
  redline: number;
} {
  const eng = ENGINE_SPECS[build.engineId];
  const stageMult = 1 + (build.engineStage - 1) * 0.28;
  const boostMult = 0.72 + (build.boostBar / 1.4) * 0.45;
  const exhaustBonus = build.titaniumExhaust ? 1.07 : 1.0;
  const healthFactor = 1 - (build.rustPercent / 100) * 0.12;
  const peakHp = Math.round(eng.baseHp * stageMult * boostMult * exhaustBonus * healthFactor);
  const peakTorque = Math.round(
    eng.baseTorqueNm * (1 + (build.engineStage - 1) * 0.24) * boostMult * exhaustBonus * healthFactor
  );
  return { peakHp, peakTorque, redline: eng.redlineRpm };
}

export function calculateStanceScore(build: CarBuild): {
  score: number;
  labelRu: string;
} {
  // Идеальный стенс: клиренс -0.055..-0.025, вылет +0.02..+0.12, полка >= 0.08, ширина >= 10J, развал -4..-12, профиль <= 40
  const avgHeight = (build.frontHeight + build.rearHeight) * 0.5;
  const heightScore = Math.max(0, 25 - Math.abs(avgHeight + 0.045) * 420);

  const avgOffset = (build.frontOffset + build.rearOffset) * 0.5;
  const offsetScore = Math.max(0, 20 - Math.abs(avgOffset - 0.06) * 110);

  const avgCamber = (build.frontCamber + build.rearCamber) * 0.5;
  const camberScore =
    avgCamber <= -2 && avgCamber >= -13
      ? 20 - Math.abs(avgCamber + 7.5) * 1.4
      : Math.max(0, 12 - Math.abs(avgCamber + 7.5) * 1.8);

  const avgWidth = (build.frontWidthJ + build.rearWidthJ) * 0.5;
  const widthScore = Math.min(15, Math.max(4, (avgWidth - 8.0) * 3.4));

  const avgLip = (build.frontLip + build.rearLip) * 0.5;
  const lipScore = Math.min(10, avgLip * 65);

  const avgProfile = (build.frontProfile + build.rearProfile) * 0.5;
  const stretchScore = avgProfile <= 40 ? 10 : Math.max(2, 10 - (avgProfile - 40) * 0.5);

  const raw = Math.round(
    Math.min(100, Math.max(12, heightScore + offsetScore + camberScore + widthScore + lipScore + stretchScore))
  );

  let labelRu = 'Городской сток';
  if (raw >= 92) labelRu = 'Идеальный Хэллафлаш';
  else if (raw >= 80) labelRu = 'Боевой Стенс Осаки';
  else if (raw >= 65) labelRu = 'Уверенный Фитмент';
  else if (raw >= 45) labelRu = 'Стрит-подготовка';

  return { score: raw, labelRu };
}

export function calculateCarValuation(build: CarBuild): number {
  const spec = CAR_SPECS[build.carId];
  const stance = calculateStanceScore(build).score;
  const rustFactor = 1 - (build.rustPercent / 100) * 0.52;
  const hpSource = build.dynoVerified
    ? build.dynoPeakHp
    : calculateTheoreticalOutput(build).peakHp;
  const powerBonus = Math.max(0, hpSource - 240) * 1950;
  const stanceBonus = stance * 5200;
  const liveryBonus =
    (build.livery.driftStripes ? 60000 : 0) +
    (build.livery.kanjiDecals ? 55000 : 0) +
    (build.livery.sponsorStack ? 70000 : 0) +
    (build.livery.windshieldBanner ? 35000 : 0);
  const paintBonus =
    build.paintFinish === 'pearlescent'
      ? 180000
      : build.paintFinish === 'metallic'
      ? 90000
      : 45000;
  const modsBonus =
    (build.carbonHood ? 110000 : 0) +
    (build.titaniumExhaust ? 130000 : 0) +
    (build.twoWayLsd ? 95000 : 0) +
    (build.underglowColor !== 'none' ? 50000 : 0) +
    (build.dynoVerified ? 140000 : 0);

  // Редкие находки в сарае после полной реставрации (rust <= 5%) дают x3 стоимость!
  const barnFindMult =
    build.isBarnFind && build.rustPercent <= 5 ? build.valueMultiplier : build.isBarnFind ? 1.35 : 1.0;

  return Math.round(
    (spec.baseMarketPrice * rustFactor + powerBonus + stanceBonus + liveryBonus + paintBonus + modsBonus) *
      barnFindMult
  );
}

export function checkContractMatch(build: CarBuild, contract: ClientContract): {
  carMatch: boolean;
  hpMatch: boolean;
  camberMatch: boolean;
  rimMatch: boolean;
  vinylMatch: boolean;
  rustMatch: boolean;
  allMatched: boolean;
} {
  const hp = build.dynoVerified
    ? build.dynoPeakHp
    : calculateTheoreticalOutput(build).peakHp;
  const minCamberOnCar = Math.min(build.frontCamber, build.rearCamber);
  const hasAnyVinyl =
    build.livery.driftStripes ||
    build.livery.kanjiDecals ||
    build.livery.sponsorStack ||
    build.livery.windshieldBanner ||
    build.livery.racingNumber.trim().length > 0;

  const carMatch = build.carId === contract.requiredCarId;
  const hpMatch = hp >= contract.minHp;
  const camberMatch = minCamberOnCar <= contract.maxCamberDeg;
  const rimMatch = !contract.requiredRimStyle || build.rimStyle === contract.requiredRimStyle;
  const vinylMatch = !contract.requireVinyl || hasAnyVinyl;
  const rustMatch = !contract.requireZeroRust || build.rustPercent <= 2;

  return {
    carMatch,
    hpMatch,
    camberMatch,
    rimMatch,
    vinylMatch,
    rustMatch,
    allMatched: carMatch && hpMatch && camberMatch && rimMatch && vinylMatch && rustMatch,
  };
}

function createCarBuild(
  carId: CarId,
  opts?: Partial<{
    rustPercent: number;
    isBarnFind: boolean;
    valueMultiplier: number;
    customTitle: string;
    grade: AuctionGrade;
    mileageKm: number;
    purchasePrice: number;
    paintColor: string;
    paintColorSecondary: string;
    paintFinish: PaintFinish;
    engineId: EngineId;
  }>
): CarBuild {
  const spec = CAR_SPECS[carId];
  const uid = `car_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
  const rust = opts?.rustPercent ?? 48;
  return {
    uid,
    carId,
    customTitle: opts?.customTitle ?? `${spec.name} (${spec.chassisCode})`,
    isBarnFind: opts?.isBarnFind ?? false,
    valueMultiplier: opts?.valueMultiplier ?? 1,
    auctionGrade: opts?.grade ?? '3.5',
    mileageKm: opts?.mileageKm ?? 118400,
    purchasePrice: opts?.purchasePrice ?? 1250000,

    rustPercent: rust,
    weldingProgress: rust === 0 ? 100 : 0,
    isPrimed: false,

    paintColor: opts?.paintColor ?? spec.defaultColor,
    paintColorSecondary: opts?.paintColorSecondary ?? '#7c3aed',
    paintFinish: opts?.paintFinish ?? 'gloss',
    carbonHood: false,
    windowTint: 0.45,
    headlightTint: 'clear',
    underglowColor: 'none',
    livery: {
      driftStripes: false,
      kanjiDecals: false,
      sponsorStack: false,
      windshieldBanner: false,
      racingNumber: '',
      liveryColor: '#f59e0b',
      liveryOpacity: 0.92,
    },

    frontHeight: -0.025,
    rearHeight: -0.022,
    frontOffset: 0.02,
    rearOffset: 0.03,
    frontWidthJ: 9.5,
    rearWidthJ: 10.5,
    frontLip: 0.06,
    rearLip: 0.085,
    frontRimSize: 18,
    rearRimSize: 18,
    frontProfile: 40,
    rearProfile: 38,
    frontCamber: -3.5,
    rearCamber: -4.5,
    rimStyle: 'te37',
    rimCenterColor: '#d4a373',
    rimLipColor: '#e2e8f0',
    caliperColor: '#ef4444',
    rimFinish: 'bronze',

    engineId: opts?.engineId ?? spec.defaultEngine,
    engineStage: 1,
    boostBar: 1.0,
    titaniumExhaust: false,
    twoWayLsd: false,
    dynoVerified: false,
    dynoPeakHp: ENGINE_SPECS[opts?.engineId ?? spec.defaultEngine].baseHp,
    dynoPeakTorque: ENGINE_SPECS[opts?.engineId ?? spec.defaultEngine].baseTorqueNm,
    dynoCurve: [],
  };
}

function generateAuctionLots(): AuctionLot[] {
  const pool: {
    carId: CarId;
    grade: AuctionGrade;
    note: string;
    rust: number;
    health: number;
    priceMult: number;
    isBarnFind?: boolean;
    barnTag?: string;
    color?: string;
    engine?: EngineId;
  }[] = [
    {
      carId: 'chaser_jzx100',
      grade: '3.5',
      note: 'Небольшая коррозия порогов, турбина сухая, салон опрятный.',
      rust: 38,
      health: 78,
      priceMult: 0.56,
    },
    {
      carId: '180sx',
      grade: 'R',
      note: 'Следы кузовного ремонта спереди, фары Pop-Up работают исправно.',
      rust: 54,
      health: 70,
      priceMult: 0.48,
    },
    {
      carId: 'silvia_s15',
      grade: '4',
      note: 'Свежий завоз из Нагои, минимальная ржавчина на днище, 6-ст МКПП.',
      rust: 22,
      health: 86,
      priceMult: 0.65,
    },
    {
      carId: 'mark2_jzx100',
      grade: '3',
      note: 'Пробег по Японии, требуется пескоструй задних арок и сварка.',
      rust: 62,
      health: 65,
      priceMult: 0.45,
    },
    {
      carId: 'rx7_fd3s',
      grade: '3.5',
      note: 'Отличная компрессия ротора 13B, лёгкая коррозия под уплотнителями.',
      rust: 35,
      health: 80,
      priceMult: 0.62,
    },
    {
      carId: 'skyline_r34',
      grade: '4',
      note: 'Редкий экземпляр с аукциона USS Tokyo, оригинальный RB26DETT.',
      rust: 26,
      health: 88,
      priceMult: 0.68,
    },
  ];

  // Выбираем 3 обычных лота + 1 секретную находку в сарае (с вероятностью 75% или всегда для демонстрации)
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
  const barnFindChoice =
    Math.random() > 0.45
      ? {
          carId: 'supra_jza80' as CarId,
          grade: 'R' as AuctionGrade,
          note: 'Тайный ангар в Тибе! Заброшенный кузов Top Secret Gold, под слоем пыли и ржавчины — оригинал 2JZ. После реставрации стоит в 3 раза дороже!',
          rust: 88,
          health: 52,
          priceMult: 0.36,
          isBarnFind: true,
          barnTag: 'Находка в сарае · Top Secret Gold Supra (x3 цена)',
          color: '#d4af37',
          engine: '2JZ-GTE' as EngineId,
        }
      : {
          carId: 'skyline_r34' as CarId,
          grade: 'R' as AuctionGrade,
          note: 'Секретный гараж в Осаке! Запылённый R34 в редчайшем цвете Midnight Purple II. Полная реставрация принесёт x3 рыночной цены!',
          rust: 84,
          health: 58,
          priceMult: 0.38,
          isBarnFind: true,
          barnTag: 'Находка в сарае · Midnight Purple R34 (x3 цена)',
          color: '#4c1d95',
          engine: 'RB26DETT' as EngineId,
        };

  const all = [...shuffled, barnFindChoice];
  return all.map((item, idx) => {
    const spec = CAR_SPECS[item.carId];
    const startBid = Math.round(spec.baseMarketPrice * item.priceMult * 0.85);
    const buyNow = Math.round(spec.baseMarketPrice * item.priceMult * 1.18);
    return {
      lotId: `lot_${Date.now()}_${idx}`,
      carId: item.carId,
      title: item.isBarnFind && item.carId === 'skyline_r34'
        ? 'Nissan Skyline GT-R Midnight Purple'
        : spec.name,
      grade: item.grade,
      mileageKm: item.isBarnFind ? 64200 : 78000 + Math.floor(Math.random() * 95000),
      rustPercent: item.rust,
      engineHealth: item.health,
      isBarnFind: Boolean(item.isBarnFind),
      barnFindTag: item.barnTag,
      startingBid: startBid,
      currentBid: startBid,
      buyNowPrice: buyNow,
      secondsLeft: 60 + idx * 25,
      inspectorNoteRu: item.note,
      presetColor: item.color ?? spec.defaultColor,
      presetEngine: item.engine ?? spec.defaultEngine,
    };
  });
}

function generateContracts(): ClientContract[] {
  return [
    {
      id: 'vip_chaser_1',
      clientName: 'Такуми С.',
      districtRu: 'Осака · Дотонбори',
      summaryRu: 'Нужен Chaser JZX100 на 600+ л.с., с развалом от -9°, дисками TE37 и винилом',
      requiredCarId: 'chaser_jzx100',
      minHp: 600,
      maxCamberDeg: -9,
      requiredRimStyle: 'te37',
      requireVinyl: true,
      requireZeroRust: true,
      rewardBonusPct: 50,
      reputationReward: 350,
    },
    {
      id: 'vip_s15_2',
      clientName: 'Кэнзи М.',
      districtRu: 'Кобе · Порт',
      summaryRu: 'Ищу Silvia S15 на 480+ л.с., развал от -8°, полки Work Meister и без ржавчины',
      requiredCarId: 'silvia_s15',
      minHp: 480,
      maxCamberDeg: -8,
      requiredRimStyle: 'meister',
      requireVinyl: false,
      requireZeroRust: true,
      rewardBonusPct: 50,
      reputationReward: 300,
    },
    {
      id: 'vip_r34_3',
      clientName: 'Рюити К.',
      districtRu: 'Токио · Ванган',
      summaryRu: 'Заказ на Skyline R34 от 750+ л.с., чистый кузов и диски BBS LM',
      requiredCarId: 'skyline_r34',
      minHp: 750,
      maxCamberDeg: -3,
      requiredRimStyle: 'bbs',
      requireVinyl: false,
      requireZeroRust: true,
      rewardBonusPct: 50,
      reputationReward: 480,
    },
    {
      id: 'vip_180sx_4',
      clientName: 'Юки Т.',
      districtRu: 'Нагоя · Ночной клуб',
      summaryRu: 'Нужен 180SX Type-X 400+ л.с., развал от -10°, 3-спицевые Advan и винил-ливерия',
      requiredCarId: '180sx',
      minHp: 400,
      maxCamberDeg: -10,
      requiredRimStyle: 'advan',
      requireVinyl: true,
      requireZeroRust: true,
      rewardBonusPct: 50,
      reputationReward: 320,
    },
  ];
}

interface GarageStoreState {
  cash: number;
  reputation: number;
  garageTheme: GarageTheme;
  unlockedThemes: GarageTheme[];
  showroomSlotsUnlocked: number; // 1 .. 4
  toolSpeedLevel: number; // 1 .. 3

  // Активная машина и коллекция шоурума
  activeCar: CarBuild;
  showroomCars: CarBuild[];

  // Интерактивное состояние 3D бокса
  liftRaised: boolean;
  hoodOpen: boolean;
  popupsOpen: boolean;
  onDyno: boolean;
  cameraPreset: CameraPreset;
  cameraTriggerId: number;

  // UI состояние
  activeTab: DrawerTab;
  drawerOpen: boolean;
  auctionModalOpen: boolean;
  auctionInitialView: 'auctions' | 'contracts';
  muted: boolean;
  photoSettings: PhotoSettings;

  // Аукционы, контракты, уведомления
  auctionLots: AuctionLot[];
  contracts: ClientContract[];
  toasts: ToastNotice[];

  // Actions
  setActiveTab: (tab: DrawerTab) => void;
  setDrawerOpen: (open: boolean) => void;
  setAuctionModalOpen: (open: boolean, view?: 'auctions' | 'contracts') => void;
  setCameraPreset: (preset: CameraPreset) => void;
  toggleLift: () => void;
  toggleHood: () => void;
  togglePopups: () => void;
  toggleDynoMode: () => void;
  toggleMute: () => void;
  updatePhotoSettings: (patch: Partial<PhotoSettings>) => void;

  // Реставрация, покраска, стенс, двигатель
  performSandblastWeld: (amount?: number) => void;
  applyPrimer: () => void;
  updateActiveCar: (patch: Partial<CarBuild>, sound?: 'wrench' | 'spray' | 'none') => void;
  updateLivery: (patch: Partial<CarBuild['livery']>) => void;
  swapEngine: (engineId: EngineId) => void;
  upgradeEngineStage: () => void;
  buyTitaniumExhaust: () => void;
  buyTwoWayLsd: () => void;
  commitDynoResult: (peakHp: number, peakTorque: number, curve: { rpm: number; hp: number; torque: number }[]) => void;

  // Экономика, аукционы, шоурум, контракты
  refreshAuctions: () => void;
  tickAuctions: () => void;
  placeBid: (lotId: string) => void;
  buyLotNow: (lotId: string, customPrice?: number) => void;
  parkActiveInShowroom: () => void;
  swapWithShowroomSlot: (index: number) => void;
  unlockShowroomSlot: () => void;
  selectOrBuyTheme: (theme: GarageTheme) => void;
  upgradeTools: () => void;
  sellActiveCarStandard: () => void;
  deliverContract: (contractId: string) => void;
  pushToast: (kind: ToastNotice['kind'], title: string, detail: string) => void;
  dismissToast: (id: number) => void;
}

const initialCar = createCarBuild('chaser_jzx100', {
  rustPercent: 45,
  paintColor: '#f1f5f9',
  purchasePrice: 1200000,
});

export const useGarageStore = create<GarageStoreState>()(
  persist(
    (set, get) => ({
      cash: 3450000,
      reputation: 120,
      garageTheme: 'osaka_neon',
      unlockedThemes: ['osaka_neon'],
      showroomSlotsUnlocked: 1,
      toolSpeedLevel: 1,

      activeCar: initialCar,
      showroomCars: [],

      liftRaised: false,
      hoodOpen: false,
      popupsOpen: true,
      onDyno: false,
      cameraPreset: 'full',
      cameraTriggerId: 0,

      activeTab: 'restore',
      drawerOpen: true,
      auctionModalOpen: false,
      auctionInitialView: 'auctions',
      muted: false,
      photoSettings: {
        active: false,
        fov: 44,
        rollDeg: 0,
        exposure: 1.15,
        neonBrightness: 1.2,
        rimLightIntensity: 1.6,
      },

      auctionLots: generateAuctionLots(),
      contracts: generateContracts(),
      toasts: [],

      pushToast: (kind, title, detail) => {
        const id = Date.now() + Math.floor(Math.random() * 1000);
        set((s) => ({
          toasts: [...s.toasts.slice(-2), { id, kind, title, detail }],
        }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 4200);
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      setActiveTab: (tab) => set({ activeTab: tab, drawerOpen: true }),
      setDrawerOpen: (open) => set({ drawerOpen: open }),
      setAuctionModalOpen: (open, view) =>
        set((s) => ({
          auctionModalOpen: open,
          auctionInitialView: view ?? s.auctionInitialView,
        })),

      setCameraPreset: (preset) =>
        set((s) => ({ cameraPreset: preset, cameraTriggerId: s.cameraTriggerId + 1 })),

      toggleLift: () =>
        set((s) => {
          const next = !s.liftRaised;
          soundEngine.playHydraulicLift(next);
          return {
            liftRaised: next,
            onDyno: next ? false : s.onDyno,
          };
        }),

      toggleHood: () =>
        set((s) => {
          soundEngine.playImpactWrench();
          return { hoodOpen: !s.hoodOpen };
        }),

      togglePopups: () =>
        set((s) => {
          soundEngine.playHydraulicLift(!s.popupsOpen);
          return { popupsOpen: !s.popupsOpen };
        }),

      toggleDynoMode: () =>
        set((s) => {
          const next = !s.onDyno;
          soundEngine.playHydraulicLift(!next);
          return {
            onDyno: next,
            liftRaised: next ? false : s.liftRaised,
            cameraPreset: next ? 'rearFitment' : 'full',
            cameraTriggerId: s.cameraTriggerId + 1,
          };
        }),

      toggleMute: () =>
        set((s) => {
          const next = !s.muted;
          soundEngine.setMuted(next);
          return { muted: next };
        }),

      updatePhotoSettings: (patch) =>
        set((s) => ({
          photoSettings: { ...s.photoSettings, ...patch },
        })),

      performSandblastWeld: (amount) => {
        const s = get();
        if (s.activeCar.rustPercent <= 0) {
          s.pushToast('info', 'Кузов уже идеален', 'Ржавчина полностью удалена, металл проварен.');
          return;
        }
        const step = (amount ?? 16) * (1 + (s.toolSpeedLevel - 1) * 0.45);
        const nextRust = Math.max(0, Math.round(s.activeCar.rustPercent - step));
        const nextWeld = Math.min(100, Math.round(((100 - nextRust) / 100) * 100));
        liveDyno.sparkTimer = 0.28;
        soundEngine.playWeldingBurst();

        set({
          activeCar: {
            ...s.activeCar,
            rustPercent: nextRust,
            weldingProgress: nextWeld,
          },
        });

        if (nextRust === 0) {
          soundEngine.playCashChime();
          s.pushToast('success', 'Сварка завершена!', 'Кузов очищен от ржавчины до чистого металла.');
        }
      },

      applyPrimer: () => {
        const s = get();
        if (s.activeCar.rustPercent > 0) {
          s.pushToast('warning', 'Сначала уберите ржавчину', 'Завершите пескоструй и сварку до 0% ржавчины.');
          return;
        }
        soundEngine.playSprayPaint();
        set({
          activeCar: { ...s.activeCar, isPrimed: true },
        });
        s.pushToast('success', 'Грунт нанесён', 'Кузов загрунтован и готов к покраске в камере.');
      },

      updateActiveCar: (patch, sound = 'wrench') => {
        if (sound === 'wrench') soundEngine.playImpactWrench();
        else if (sound === 'spray') soundEngine.playSprayPaint();
        set((s) => ({
          activeCar: { ...s.activeCar, ...patch },
        }));
      },

      updateLivery: (patch) => {
        soundEngine.playSprayPaint();
        set((s) => ({
          activeCar: {
            ...s.activeCar,
            livery: { ...s.activeCar.livery, ...patch },
          },
        }));
      },

      swapEngine: (engineId) => {
        const s = get();
        if (s.activeCar.engineId === engineId) return;
        const eng = ENGINE_SPECS[engineId];
        if (s.cash < eng.swapCost) {
          s.pushToast('warning', 'Недостаточно иен', `Для свапа ${eng.name} нужно ¥${eng.swapCost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        set({
          cash: s.cash - eng.swapCost,
          hoodOpen: true,
          cameraPreset: 'engine',
          cameraTriggerId: s.cameraTriggerId + 1,
          activeCar: {
            ...s.activeCar,
            engineId,
            dynoVerified: false,
            dynoPeakHp: eng.baseHp,
            dynoPeakTorque: eng.baseTorqueNm,
            dynoCurve: [],
          },
        });
        s.pushToast('success', `Свап: ${eng.name}`, 'Двигатель установлен под капот. Проверьте мощность на диностенде!');
      },

      upgradeEngineStage: () => {
        const s = get();
        const curStage = s.activeCar.engineStage;
        if (curStage >= 5) return;
        const cost = curStage * 180000;
        if (s.cash < cost) {
          s.pushToast('warning', 'Недостаточно средств', `Stage ${curStage + 1} стоит ¥${cost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        set({
          cash: s.cash - cost,
          activeCar: {
            ...s.activeCar,
            engineStage: curStage + 1,
            dynoVerified: false,
          },
        });
        s.pushToast('success', `Установлен Stage ${curStage + 1}`, 'Кованая поршневая и доработанная турбина готовы к замеру.');
      },

      buyTitaniumExhaust: () => {
        const s = get();
        if (s.activeCar.titaniumExhaust) return;
        const cost = 145000;
        if (s.cash < cost) {
          s.pushToast('warning', 'Недостаточно средств', `Титановый выхлоп стоит ¥${cost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        set({
          cash: s.cash - cost,
          activeCar: { ...s.activeCar, titaniumExhaust: true, dynoVerified: false },
        });
        s.pushToast('success', 'Титановый выхлоп установлен', 'Осмотрите сияющую трассу под днищем на подъёмнике!');
      },

      buyTwoWayLsd: () => {
        const s = get();
        if (s.activeCar.twoWayLsd) return;
        const cost = 115000;
        if (s.cash < cost) {
          s.pushToast('warning', 'Недостаточно средств', `Блокировка 2-Way LSD стоит ¥${cost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        set({
          cash: s.cash - cost,
          activeCar: { ...s.activeCar, twoWayLsd: true },
        });
        s.pushToast('success', 'Установлен 2-Way LSD', 'Жёсткая блокировка дифференциала повысила ценность сборки.');
      },

      commitDynoResult: (peakHp, peakTorque, curve) => {
        soundEngine.playCashChime();
        set((s) => ({
          activeCar: {
            ...s.activeCar,
            dynoVerified: true,
            dynoPeakHp: peakHp,
            dynoPeakTorque: peakTorque,
            dynoCurve: curve,
          },
        }));
        get().pushToast(
          'success',
          `Замер зафиксирован: ${peakHp} л.с.`,
          `Пиковый момент ${peakTorque} Нм записан в карту автомобиля.`
        );
      },

      refreshAuctions: () => {
        soundEngine.playImpactWrench();
        set({ auctionLots: generateAuctionLots() });
      },

      tickAuctions: () => {
        set((s) => ({
          auctionLots: s.auctionLots.map((lot) => {
            if (lot.secondsLeft <= 1) {
              return { ...lot, secondsLeft: 0 };
            }
            return { ...lot, secondsLeft: lot.secondsLeft - 1 };
          }),
        }));
      },

      placeBid: (lotId) => {
        const s = get();
        const lot = s.auctionLots.find((l) => l.lotId === lotId);
        if (!lot) return;
        const nextBid = lot.currentBid + 50000;
        if (s.cash < nextBid) {
          s.pushToast('warning', 'Не хватает иен для ставки', `Минимальная ставка: ¥${nextBid.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        // Если ставка превысила или приблизилась к выкупу — сразу выигрываем лот для динамичного геймплея
        if (nextBid >= lot.buyNowPrice * 0.96 || lot.secondsLeft <= 10) {
          get().buyLotNow(lotId, nextBid);
          return;
        }
        set({
          auctionLots: s.auctionLots.map((l) =>
            l.lotId === lotId
              ? { ...l, currentBid: nextBid, secondsLeft: Math.max(l.secondsLeft, 18) }
              : l
          ),
        });
        s.pushToast('info', 'Ставка принята', `Вы лидируете по лоту ${lot.title}: ¥${nextBid.toLocaleString('ru-RU')}.`);
      },

      buyLotNow: (lotId, customPrice?: number) => {
        const s = get();
        const lot = s.auctionLots.find((l) => l.lotId === lotId);
        if (!lot) return;
        const price = customPrice ?? lot.buyNowPrice;
        if (s.cash < price) {
          s.pushToast('warning', 'Недостаточно иен', `Выкуп лота стоит ¥${price.toLocaleString('ru-RU')}.`);
          return;
        }

        // Если в шоуруме есть место, сохраняем старую машину туда, иначе предупреждаем или заменяем
        const newCar = createCarBuild(lot.carId, {
          rustPercent: lot.rustPercent,
          isBarnFind: lot.isBarnFind,
          valueMultiplier: lot.isBarnFind ? 3 : 1,
          customTitle: lot.title,
          grade: lot.grade,
          mileageKm: lot.mileageKm,
          purchasePrice: price,
          paintColor: lot.presetColor,
          paintColorSecondary: lot.carId === 'skyline_r34' ? '#06b6d4' : '#f59e0b',
          paintFinish: lot.isBarnFind ? 'metallic' : 'gloss',
          engineId: lot.presetEngine,
        });

        const updatedShowroom = [...s.showroomCars];
        if (updatedShowroom.length < s.showroomSlotsUnlocked) {
          updatedShowroom.push(s.activeCar);
        } else {
          // Продаём старую автоматически или оставляем в шоуруме, если слот занят — лучше добавим выручку от старой, чтобы не потерять прогресс!
          const autoSale = calculateCarValuation(s.activeCar);
          soundEngine.playCashChime();
          set({
            cash: s.cash - price + autoSale,
            activeCar: newCar,
            auctionLots: s.auctionLots.filter((l) => l.lotId !== lotId),
            auctionModalOpen: false,
            liftRaised: false,
            hoodOpen: false,
            onDyno: false,
          });
          s.pushToast(
            'success',
            `Куплен лот: ${lot.title}`,
            `Предыдущее авто продано за ¥${autoSale.toLocaleString('ru-RU')}. Новый проект уже на подъёмнике!`
          );
          return;
        }

        soundEngine.playCashChime();
        set({
          cash: s.cash - price,
          showroomCars: updatedShowroom,
          activeCar: newCar,
          auctionLots: s.auctionLots.filter((l) => l.lotId !== lotId),
          auctionModalOpen: false,
          liftRaised: false,
          hoodOpen: false,
          onDyno: false,
        });
        s.pushToast(
          'success',
          lot.isBarnFind ? 'РЕДКАЯ НАХОДКА В ГАРАЖЕ!' : 'Автомобиль доставлен в бокс',
          `${lot.title} поставлен на подъёмник, а прошлый проект перемещён в шоурум.`
        );
      },

      parkActiveInShowroom: () => {
        const s = get();
        if (s.showroomCars.length >= s.showroomSlotsUnlocked) {
          s.pushToast(
            'warning',
            'Шоурум заполнен',
            `Открыто слотов: ${s.showroomSlotsUnlocked}. Откройте новый слот во вкладке «Гараж».`
          );
          return;
        }
        // Если паркуем в шоурум, берём с аукциона недорогой стартовый кузов или меняемся местами
        soundEngine.playImpactWrench();
        const fallbackCar = createCarBuild('180sx', { rustPercent: 55, purchasePrice: 950000 });
        set({
          showroomCars: [...s.showroomCars, s.activeCar],
          activeCar: fallbackCar,
          liftRaised: false,
          hoodOpen: false,
          onDyno: false,
        });
        s.pushToast('success', 'Проект поставлен в шоурум', 'Машина припаркована в галерее, на подъёмник подан новый кузов 180SX.');
      },

      swapWithShowroomSlot: (index) => {
        const s = get();
        const target = s.showroomCars[index];
        if (!target) return;
        soundEngine.playHydraulicLift(false);
        const nextShowroom = [...s.showroomCars];
        nextShowroom[index] = s.activeCar;
        set({
          activeCar: target,
          showroomCars: nextShowroom,
          liftRaised: false,
          hoodOpen: false,
          onDyno: false,
        });
        s.pushToast('info', 'Машина подана на подъёмник', `${target.customTitle} готова к работе.`);
      },

      unlockShowroomSlot: () => {
        const s = get();
        if (s.showroomSlotsUnlocked >= 4) return;
        const cost = s.showroomSlotsUnlocked * 600000;
        if (s.cash < cost) {
          s.pushToast('warning', 'Недостаточно иен', `Новый парковочный слот стоит ¥${cost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playCashChime();
        set({
          cash: s.cash - cost,
          showroomSlotsUnlocked: s.showroomSlotsUnlocked + 1,
        });
        s.pushToast('success', 'Шоурум расширен!', `Теперь в вашем гараже ${s.showroomSlotsUnlocked + 1} парковочных места.`);
      },

      selectOrBuyTheme: (theme) => {
        const s = get();
        if (s.unlockedThemes.includes(theme)) {
          soundEngine.playImpactWrench();
          set({ garageTheme: theme });
          return;
        }
        const meta = GARAGE_THEMES.find((t) => t.id === theme);
        if (!meta) return;
        if (s.cash < meta.price) {
          s.pushToast('warning', 'Недостаточно иен', `Тема «${meta.nameRu}» стоит ¥${meta.price.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playCashChime();
        set({
          cash: s.cash - meta.price,
          unlockedThemes: [...s.unlockedThemes, theme],
          garageTheme: theme,
        });
        s.pushToast('success', `Интерьер: ${meta.nameRu}`, 'Новое оформление гаража активировано!');
      },

      upgradeTools: () => {
        const s = get();
        if (s.toolSpeedLevel >= 3) return;
        const cost = s.toolSpeedLevel * 320000;
        if (s.cash < cost) {
          s.pushToast('warning', 'Недостаточно иен', `Апгрейд инструментов стоит ¥${cost.toLocaleString('ru-RU')}.`);
          return;
        }
        soundEngine.playImpactWrench();
        set({
          cash: s.cash - cost,
          toolSpeedLevel: s.toolSpeedLevel + 1,
        });
        s.pushToast('success', `Инструменты Ур.${s.toolSpeedLevel + 1}`, 'Пескоструй и сварка теперь работают значительно быстрее.');
      },

      sellActiveCarStandard: () => {
        const s = get();
        const payout = calculateCarValuation(s.activeCar);
        soundEngine.playCashChime();

        let nextCar: CarBuild;
        const nextShowroom = [...s.showroomCars];
        if (nextShowroom.length > 0) {
          nextCar = nextShowroom.shift()!;
        } else {
          const ids: CarId[] = ['chaser_jzx100', '180sx', 'silvia_s15', 'mark2_jzx100'];
          const pick = ids[Math.floor(Math.random() * ids.length)];
          nextCar = createCarBuild(pick, { rustPercent: 48, purchasePrice: 980000 });
        }

        set({
          cash: s.cash + payout,
          reputation: s.reputation + (s.activeCar.rustPercent === 0 ? 120 : 40),
          activeCar: nextCar,
          showroomCars: nextShowroom,
          liftRaised: false,
          hoodOpen: false,
          onDyno: false,
        });
        s.pushToast(
          'success',
          `Продано за ¥${payout.toLocaleString('ru-RU')}`,
          s.activeCar.isBarnFind && s.activeCar.rustPercent <= 5
            ? 'Тройная цена за восстановленную редкую находку!'
            : 'Отличная сделка! В бокс подан следующий автомобиль.'
        );
      },

      deliverContract: (contractId) => {
        const s = get();
        const contract = s.contracts.find((c) => c.id === contractId);
        if (!contract) return;
        const match = checkContractMatch(s.activeCar, contract);
        if (!match.allMatched) {
          s.pushToast('warning', 'Требования не выполнены', 'Выполните все пункты VIP-заказа перед передачей машины.');
          return;
        }

        const baseVal = calculateCarValuation(s.activeCar);
        const totalPayout = Math.round(baseVal * (1 + contract.rewardBonusPct / 100));
        soundEngine.playCashChime();

        let nextCar: CarBuild;
        const nextShowroom = [...s.showroomCars];
        if (nextShowroom.length > 0) {
          nextCar = nextShowroom.shift()!;
        } else {
          nextCar = createCarBuild('silvia_s15', { rustPercent: 42, purchasePrice: 1100000 });
        }

        set({
          cash: s.cash + totalPayout,
          reputation: s.reputation + contract.reputationReward,
          activeCar: nextCar,
          showroomCars: nextShowroom,
          auctionModalOpen: false,
          liftRaised: false,
          hoodOpen: false,
          onDyno: false,
        });
        s.pushToast(
          'success',
          `VIP-заказ выполнен! +¥${totalPayout.toLocaleString('ru-RU')}`,
          `Получен бонус +50% и +${contract.reputationReward} репутации от клиента ${contract.clientName}.`
        );
      },
    }),
    {
      name: 'jdm-garage-tycoon-v1',
      partialize: (state) => ({
        cash: state.cash,
        reputation: state.reputation,
        garageTheme: state.garageTheme,
        unlockedThemes: state.unlockedThemes,
        showroomSlotsUnlocked: state.showroomSlotsUnlocked,
        toolSpeedLevel: state.toolSpeedLevel,
        activeCar: state.activeCar,
        showroomCars: state.showroomCars,
        muted: state.muted,
      }),
    }
  )
);
