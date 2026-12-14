import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RimFinish, RimStyle } from '../types';
import { liveDyno } from '../store';

function createTireTextures(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const cColor = document.createElement('canvas');
  cColor.width = 128;
  cColor.height = 128;
  const ctx = cColor.getContext('2d')!;
  ctx.fillStyle = '#181a1f';
  ctx.fillRect(0, 0, 128, 128);

  const cBump = document.createElement('canvas');
  cBump.width = 128;
  cBump.height = 128;
  const btx = cBump.getContext('2d')!;
  btx.fillStyle = '#b4b4b4';
  btx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#0c0d10';
  ctx.lineWidth = 4;
  btx.strokeStyle = '#202020';
  btx.lineWidth = 5;
  for (let y = 0; y < 128; y += 16) {
    [ctx, btx].forEach((g) => {
      g.beginPath();
      g.moveTo(8, y);
      g.lineTo(54, y + 11);
      g.moveTo(120, y);
      g.lineTo(74, y + 11);
      g.stroke();
    });
  }
  ctx.fillStyle = '#101216';
  ctx.fillRect(58, 0, 12, 128);
  btx.fillStyle = '#303030';
  btx.fillRect(58, 0, 12, 128);

  const map = new THREE.CanvasTexture(cColor);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 7);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 7);

  return { map, bumpMap };
}

function createRotorTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 22, 64 + Math.sin(a) * 22);
    ctx.lineTo(64 + Math.cos(a + 0.35) * 58, 64 + Math.sin(a + 0.35) * 58);
    ctx.stroke();
  }
  ctx.fillStyle = '#1e293b';
  for (let r = 28; r <= 54; r += 9) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + r * 0.03;
      ctx.beginPath();
      ctx.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedTireTex: { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } | null = null;
let cachedRotorTex: THREE.CanvasTexture | null = null;

function getTireTextures() {
  if (!cachedTireTex) cachedTireTex = createTireTextures();
  return cachedTireTex;
}

function getRotorTexture() {
  if (!cachedRotorTex) cachedRotorTex = createRotorTexture();
  return cachedRotorTex;
}

function getFinishMaterial(finish: RimFinish, color: string) {
  switch (finish) {
    case 'chrome':
      return { color, metalness: 0.96, roughness: 0.06, clearcoat: 1.0 };
    case 'bronze':
      return { color, metalness: 0.84, roughness: 0.24, clearcoat: 0.4 };
    case 'gloss':
      return { color, metalness: 0.35, roughness: 0.14, clearcoat: 1.0 };
    case 'matte':
      return { color, metalness: 0.16, roughness: 0.72, clearcoat: 0.05 };
    case 'brushed':
      return { color, metalness: 0.92, roughness: 0.24, clearcoat: 0.25 };
  }
}

export interface WheelAssemblyProps {
  side: 1 | -1; // +1 = левое (+X), -1 = правое (-X)
  isRear?: boolean;
  rimSizeInches: number;
  widthJ: number;
  lipDepth: number;
  profile: number; // 28 .. 55
  camberDeg: number; // -16 .. 0
  rimStyle: RimStyle;
  centerColor: string;
  lipColor: string;
  caliperColor: string;
  rimFinish: RimFinish;
  spinWithDyno?: boolean;
}

export const WheelAssembly: React.FC<WheelAssemblyProps> = ({
  side,
  isRear = false,
  rimSizeInches,
  widthJ,
  lipDepth,
  profile,
  camberDeg,
  rimStyle,
  centerColor,
  lipColor,
  caliperColor,
  rimFinish,
  spinWithDyno = false,
}) => {
  const spinGroupRef = useRef<THREE.Group>(null);
  const rotorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const tireTex = useMemo(() => getTireTextures(), []);
  const rotorTex = useMemo(() => getRotorTexture(), []);

  // Расчёт габаритов: диаметр диска, ширина в метрах, натяг резины «домиком»
  const rimRadius = (rimSizeInches * 0.0254) * 0.5;
  const widthM = widthJ * 0.0254;
  const halfW = widthM * 0.5;
  const sidewallH = 0.032 + ((profile - 28) / 27) * 0.052;
  const outerRadius = rimRadius + sidewallH;
  // Чем ниже профиль и шире диск — тем сильнее «домик» (натянутые боковины)
  const stretchInset = Math.max(0.012, (56 - profile) * 0.0012 + Math.max(0, widthJ - 9.5) * 0.004);
  const treadHalfW = Math.max(halfW * 0.64, halfW - stretchInset);

  const tireGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(rimRadius - 0.005, -halfW * 0.98),
      new THREE.Vector2(rimRadius + sidewallH * 0.38, -halfW * 0.99),
      new THREE.Vector2(outerRadius - 0.008, -treadHalfW),
      new THREE.Vector2(outerRadius, -treadHalfW * 0.88),
      new THREE.Vector2(outerRadius, treadHalfW * 0.88),
      new THREE.Vector2(outerRadius - 0.008, treadHalfW),
      new THREE.Vector2(rimRadius + sidewallH * 0.38, halfW * 0.99),
      new THREE.Vector2(rimRadius - 0.005, halfW * 0.98),
    ];
    const geo = new THREE.LatheGeometry(pts, 44);
    geo.rotateZ(Math.PI / 2);
    return geo;
  }, [rimRadius, halfW, sidewallH, outerRadius, treadHalfW]);

  const barrelGeo = useMemo(() => {
    const outerX = halfW * side;
    const innerX = -halfW * side;
    const lipFaceX = outerX - Math.min(lipDepth, halfW * 1.1) * side;
    const pts = [
      new THREE.Vector2(rimRadius - 0.024, innerX),
      new THREE.Vector2(rimRadius + 0.004, innerX),
      new THREE.Vector2(rimRadius + 0.004, outerX),
      new THREE.Vector2(rimRadius - 0.012, outerX),
      new THREE.Vector2(rimRadius - 0.017, lipFaceX),
      new THREE.Vector2(rimRadius - 0.028, lipFaceX),
      new THREE.Vector2(rimRadius - 0.032, innerX),
    ];
    const geo = new THREE.LatheGeometry(pts, 44);
    geo.rotateZ(Math.PI / 2);
    return geo;
  }, [rimRadius, halfW, lipDepth, side]);

  const centerMatProps = useMemo(
    () => getFinishMaterial(rimFinish, centerColor),
    [rimFinish, centerColor]
  );
  const lipMatProps = useMemo(
    () => getFinishMaterial(rimFinish === 'matte' ? 'gloss' : 'chrome', lipColor),
    [rimFinish, lipColor]
  );

  const outerRimX = halfW * side;
  const spokePlaneX = outerRimX - Math.min(lipDepth * 0.9, halfW * 0.98) * side;
  const spokeR = rimRadius - 0.02;
  const camberRad = THREE.MathUtils.degToRad(camberDeg) * side;

  useFrame(() => {
    if (spinWithDyno && spinGroupRef.current && isRear) {
      spinGroupRef.current.rotation.x = liveDyno.wheelAngle;
    } else if (spinGroupRef.current && !spinWithDyno) {
      spinGroupRef.current.rotation.x = 0;
    }

    if (rotorMatRef.current) {
      const heat = isRear ? liveDyno.exhaustHeat * 0.6 : 0;
      rotorMatRef.current.emissive.setRGB(heat * 0.9, heat * 0.16, 0.01);
      rotorMatRef.current.emissiveIntensity = heat * 1.3;
    }
  });

  const spokes = useMemo(() => {
    const items: React.ReactNode[] = [];

    if (rimStyle === 'te37') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0, spokeR * 0.54, 0]} castShadow>
              <boxGeometry args={[0.022, spokeR * 0.84, 0.038]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    } else if (rimStyle === 'meister') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0.005 * side, spokeR * 0.52, 0]} castShadow>
              <boxGeometry args={[0.026, spokeR * 0.85, 0.048]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    } else if (rimStyle === 'bbs') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0, spokeR * 0.54, 0.015]} rotation={[0.17, 0, 0]}>
              <boxGeometry args={[0.015, spokeR * 0.86, 0.013]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
            <mesh position={[0, spokeR * 0.54, -0.015]} rotation={[-0.17, 0, 0]}>
              <boxGeometry args={[0.015, spokeR * 0.86, 0.013]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    } else if (rimStyle === 'advan') {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0, spokeR * 0.52, 0.02]} rotation={[0.11, 0, 0]} castShadow>
              <boxGeometry args={[0.022, spokeR * 0.84, 0.028]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
            <mesh position={[0, spokeR * 0.52, -0.02]} rotation={[-0.11, 0, 0]} castShadow>
              <boxGeometry args={[0.022, spokeR * 0.84, 0.028]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    } else if (rimStyle === 'blitz03') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0, spokeR * 0.53, 0.018]} rotation={[0.08, 0, 0]}>
              <boxGeometry args={[0.018, spokeR * 0.84, 0.022]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
            <mesh position={[0, spokeR * 0.53, -0.018]} rotation={[-0.08, 0, 0]}>
              <boxGeometry args={[0.018, spokeR * 0.84, 0.022]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        items.push(
          <group key={i} rotation={[a, 0, 0]}>
            <mesh position={[0, spokeR * 0.52, 0]} rotation={[0, 0, 0.06 * side]}>
              <boxGeometry args={[0.02, spokeR * 0.86, 0.044]} />
              <meshPhysicalMaterial {...centerMatProps} />
            </mesh>
          </group>
        );
      }
    }

    return items;
  }, [rimStyle, spokeR, side, centerMatProps]);

  const lugs = useMemo(() => {
    const arr: React.ReactNode[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      arr.push(
        <mesh
          key={i}
          position={[0.015 * side, Math.cos(a) * 0.046, Math.sin(a) * 0.046]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.007, 0.007, 0.026, 8]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.2} />
        </mesh>
      );
    }
    return arr;
  }, [side]);

  return (
    <group rotation={[0, 0, camberRad]}>
      {/* Вентилируемый тормозной диск и суппорт (наклоняются вместе со ступицей) */}
      <group ref={spinGroupRef}>
        {/* Покрышка */}
        <mesh geometry={tireGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={tireTex.map}
            bumpMap={tireTex.bumpMap}
            bumpScale={0.009}
            roughness={0.86}
            metalness={0.04}
          />
        </mesh>

        {/* Глубокая полка диска (Deep-Dish Barrel / Lip) */}
        <mesh geometry={barrelGeo} castShadow>
          <meshPhysicalMaterial {...lipMatProps} />
        </mesh>

        {/* Центральная звезда и спицы */}
        <group position={[spokePlaneX, 0, 0]}>
          {spokes}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.072, 0.078, 0.028, 24]} />
            <meshPhysicalMaterial {...centerMatProps} />
          </mesh>
          <mesh position={[0.015 * side, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 0.014, 16]} />
            <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.28} />
          </mesh>
          {lugs}
        </group>

        {/* Тормозной ротор */}
        <mesh position={[-halfW * 0.16 * side, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[rimRadius * 0.72, rimRadius * 0.72, 0.022, 32]} />
          <meshStandardMaterial
            ref={rotorMatRef}
            map={rotorTex}
            metalness={0.84}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Неподвижный тормозной суппорт */}
      <mesh
        position={[-halfW * 0.16 * side, rimRadius * 0.24, -rimRadius * 0.44]}
        rotation={[0.4, 0, 0]}
      >
        <boxGeometry args={[0.056, 0.095, 0.13]} />
        <meshStandardMaterial color={caliperColor} metalness={0.62} roughness={0.28} />
      </mesh>
    </group>
  );
};
