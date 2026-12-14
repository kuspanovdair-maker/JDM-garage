export type CarId =
  | 'chaser_jzx100'
  | 'mark2_jzx100'
  | 'silvia_s15'
  | '180sx'
  | 'skyline_r34'
  | 'rx7_fd3s'
  | 'supra_jza80';

export type EngineId = '1JZ-GTE' | '2JZ-GTE' | 'SR20DET' | 'RB26DETT' | '13B-REW';
export type EngineSoundFamily = 'inline6' | 'inline4' | 'rotary';

export type RimStyle = 'te37' | 'meister' | 'bbs' | 'advan' | 'blitz03' | 'star';
export type RimFinish = 'chrome' | 'bronze' | 'gloss' | 'matte' | 'brushed';
export type PaintFinish = 'gloss' | 'metallic' | 'pearlescent' | 'matte';
export type HeadlightTint = 'clear' | 'yellow' | 'smoked';
export type GarageTheme = 'osaka_neon' | 'bunker' | 'dealership';
export type AuctionGrade = 'R' | '3' | '3.5' | '4' | '4.5';

export type CameraPreset =
  | 'full'
  | 'engine'
  | 'frontFitment'
  | 'rearFitment'
  | 'underbody'
  | 'interior';

export type DrawerTab =
  | 'restore'
  | 'paint'
  | 'stance'
  | 'engine'
  | 'garage';

export interface CarSpec {
  id: CarId;
  name: string;
  chassisCode: string;
  year: number;
  baseMarketPrice: number;
  defaultEngine: EngineId;
  length: number;
  width: number;
  height: number;
  wheelbase: number;
  trackWidth: number;
  hasPopups: boolean;
  defaultColor: string;
  bodyStyle: 'sedan' | 'coupe' | 'fastback';
  descriptionRu: string;
}

export interface EngineSpec {
  id: EngineId;
  name: string;
  family: EngineSoundFamily;
  baseHp: number;
  baseTorqueNm: number;
  redlineRpm: number;
  swapCost: number;
  valveCoverColor: string;
  descriptionRu: string;
}

export interface LiveryConfig {
  driftStripes: boolean;
  kanjiDecals: boolean;
  sponsorStack: boolean;
  windshieldBanner: boolean;
  racingNumber: string; // '' or '01'..'99'
  liveryColor: string;
  liveryOpacity: number; // 0.2 .. 1.0
}

export interface CarBuild {
  uid: string;
  carId: CarId;
  customTitle: string;
  isBarnFind: boolean;
  valueMultiplier: number; // 1 for standard, 3 for rare barn finds
  auctionGrade: AuctionGrade;
  mileageKm: number;
  purchasePrice: number;

  // Состояние реставрации
  rustPercent: number; // 100 = ржавый хлам, 0 = идеальный металл
  weldingProgress: number; // 0 .. 100
  isPrimed: boolean;

  // Внешность и покраска
  paintColor: string;
  paintColorSecondary: string; // для хамелеона (Color-Shift)
  paintFinish: PaintFinish;
  carbonHood: boolean;
  windowTint: number; // 0.15 .. 0.92
  headlightTint: HeadlightTint;
  underglowColor: string; // 'none' | hex
  livery: LiveryConfig;

  // Колёса и стенс (Перед / Зад независимо)
  frontHeight: number; // -0.075 .. +0.055
  rearHeight: number; // -0.075 .. +0.055
  frontOffset: number; // -0.20 .. +0.20
  rearOffset: number; // -0.20 .. +0.20
  frontWidthJ: number; // 8.5 .. 13.0
  rearWidthJ: number; // 8.5 .. 13.0
  frontLip: number; // 0.02 .. 0.16
  rearLip: number; // 0.02 .. 0.16
  frontRimSize: number; // 16 .. 20
  rearRimSize: number; // 16 .. 20
  frontProfile: number; // 28 .. 55 (ниже -> сильнее «домик»)
  rearProfile: number; // 28 .. 55
  frontCamber: number; // -16 .. 0
  rearCamber: number; // -16 .. 0
  rimStyle: RimStyle;
  rimCenterColor: string;
  rimLipColor: string;
  caliperColor: string;
  rimFinish: RimFinish;

  // Двигатель и диностенд
  engineId: EngineId;
  engineStage: number; // 1 .. 5
  boostBar: number; // 0.8 .. 2.5 BAR
  titaniumExhaust: boolean;
  twoWayLsd: boolean;
  dynoVerified: boolean;
  dynoPeakHp: number;
  dynoPeakTorque: number;
  dynoCurve: { rpm: number; hp: number; torque: number }[];
}

export interface AuctionLot {
  lotId: string;
  carId: CarId;
  title: string;
  grade: AuctionGrade;
  mileageKm: number;
  rustPercent: number;
  engineHealth: number; // 30 .. 100
  isBarnFind: boolean;
  barnFindTag?: string;
  startingBid: number;
  currentBid: number;
  buyNowPrice: number;
  secondsLeft: number;
  inspectorNoteRu: string;
  presetColor: string;
  presetEngine: EngineId;
}

export interface ClientContract {
  id: string;
  clientName: string;
  districtRu: string;
  summaryRu: string;
  requiredCarId: CarId;
  minHp: number;
  maxCamberDeg: number; // например, -8 означает нужен развал не меньше -8° (<= -8)
  requiredRimStyle?: RimStyle;
  requireVinyl?: boolean;
  requireZeroRust: boolean;
  rewardBonusPct: number; // +50%
  reputationReward: number;
}

export interface PhotoSettings {
  active: boolean;
  fov: number; // 24 .. 75
  rollDeg: number; // -25 .. +25
  exposure: number; // 0.6 .. 2.0
  neonBrightness: number; // 0.2 .. 2.5
  rimLightIntensity: number; // 0 .. 3.5
}

export interface ToastNotice {
  id: number;
  kind: 'info' | 'success' | 'warning';
  title: string;
  detail: string;
}

export interface LiveDynoState {
  rpm: number;
  gear: number;
  throttle: boolean;
  wheelAngle: number;
  rollerAngle: number;
  exhaustHeat: number; // 0 .. 1 (cherry-red glow)
  backfireTimer: number;
  currentHp: number;
  currentTorque: number;
  sparkTimer: number; // искры при пескоструе / сварке
  runPeakHp: number;
  runPeakTorque: number;
  samples: { rpm: number; hp: number; torque: number }[];
}
