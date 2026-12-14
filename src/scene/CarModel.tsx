import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CarBuild, CarId } from '../types';
import { CAR_SPECS, liveDyno } from '../store';
import { WheelAssembly } from './WheelAssembly';
import { EngineAssembly } from './EngineAssembly';

function createCarbonTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#12151a';
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      const alt = ((x + y) / 8) % 2 === 0;
      ctx.fillStyle = alt ? '#282d38' : '#0d1015';
      ctx.fillRect(x, y, 4, 8);
      ctx.fillStyle = alt ? '#171b22' : '#313744';
      ctx.fillRect(x + 4, y, 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIntercoolerTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 128, 64);
  ctx.fillStyle = '#475569';
  for (let y = 2; y < 64; y += 5) ctx.fillRect(0, y, 128, 2);
  for (let x = 4; x < 128; x += 8) ctx.fillRect(x, 0, 1, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

let cachedCarbon: THREE.CanvasTexture | null = null;
let cachedIc: THREE.CanvasTexture | null = null;

/**
 * Процедурная текстура кузова:
 * - Краска / грунт
 * - Ржавчина и царапины (динамически исчезают при пескоструе/сварке!)
 * - Винилы и ливреи (дрифт-полосы, кандзи, спонсоры, гоночный номер)
 */
function createBodyDynamicTexture(build: CarBuild): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Базовый цвет: если в грунте и ржавчина убрана — стальной/грунтовый оттенок, иначе цвет краски
  const baseColor =
    build.rustPercent > 0 && build.isPrimed
      ? '#64748b'
      : build.paintColor;

  if (build.paintFinish === 'pearlescent') {
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, baseColor);
    grad.addColorStop(0.5, build.paintColorSecondary);
    grad.addColorStop(1, baseColor);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = baseColor;
  }
  ctx.fillRect(0, 0, 512, 512);

  // Металлик зерно
  if (build.paintFinish === 'metallic' || build.paintFinish === 'pearlescent') {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 650; i++) {
      const rx = (i * 73) % 512;
      const ry = (i * 137) % 512;
      ctx.fillRect(rx, ry, 2, 2);
    }
  }

  // Ливрея: Дрифт-полосы
  const { livery } = build;
  ctx.save();
  ctx.globalAlpha = livery.liveryOpacity;
  if (livery.driftStripes) {
    ctx.fillStyle = livery.liveryColor;
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(512, 180);
    ctx.lineTo(512, 235);
    ctx.lineTo(0, 375);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 385);
    ctx.lineTo(512, 245);
    ctx.lineTo(512, 265);
    ctx.lineTo(0, 405);
    ctx.closePath();
    ctx.fill();
  }

  // Спонсорские полосы на боковинах
  if (livery.sponsorStack) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(195, 290, 120, 110);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('WORK', 206, 318);
    ctx.fillStyle = livery.liveryColor;
    ctx.fillText('HKS', 206, 344);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('BRIDE', 206, 370);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('NITTO', 206, 394);
  }

  // Кандзи JDM графика
  if (livery.kanjiDecals) {
    ctx.fillStyle = livery.liveryColor;
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('大阪夜', 65, 260);
    ctx.fillText('関西', 330, 150);
  }

  // Гоночный номер
  if (livery.racingNumber.trim()) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(320, 270, 96, 86);
    ctx.strokeStyle = livery.liveryColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(320, 270, 96, 86);
    ctx.fillStyle = '#090b10';
    ctx.font = 'bold 48px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(livery.racingNumber.slice(0, 2), 368, 330);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // Процедурная ржавчина и царапины (пропорционально rustPercent)
  if (build.rustPercent > 0) {
    const rNorm = build.rustPercent / 100;
    const patchCount = Math.floor(rNorm * 85);
    for (let i = 0; i < patchCount; i++) {
      const px = ((i * 97 + 19) % 480) + 16;
      const py = ((i * 151 + 43) % 480) + 16;
      const radius = 14 + ((i * 29) % 38) * rNorm;
      const g = ctx.createRadialGradient(px, py, 2, px, py, radius);
      g.addColorStop(0, `rgba(92, 42, 18, ${0.85 * rNorm})`);
      g.addColorStop(0.6, `rgba(146, 64, 14, ${0.55 * rNorm})`);
      g.addColorStop(1, 'rgba(146, 64, 14, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Царапины металла
    ctx.strokeStyle = `rgba(148, 163, 184, ${0.45 * rNorm})`;
    ctx.lineWidth = 1.8;
    const scratchCount = Math.floor(rNorm * 35);
    for (let i = 0; i < scratchCount; i++) {
      const sx = (i * 83) % 480;
      const sy = (i * 113) % 480;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 28, sy + (i % 2 === 0 ? 12 : -10));
      ctx.stroke();
    }
  } else if (build.isPrimed && build.paintFinish === 'matte') {
    // лёгкий сатин-эффект
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.24, 0.24);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBannerTexture(text: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 512, 96);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 82, 512, 14);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 58);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBodyShellShape(id: CarId, length: number, height: number): THREE.Shape {
  const halfL = length * 0.5;
  const sillY = 0.17;
  const beltY = height * 0.56;
  const roofY = height * 0.97;
  const s = new THREE.Shape();

  if (id === 'chaser_jzx100' || id === 'mark2_jzx100') {
    const isMark2 = id === 'mark2_jzx100';
    s.moveTo(-halfL, sillY + 0.04);
    s.lineTo(halfL - 0.04, sillY);
    s.lineTo(halfL, sillY + (isMark2 ? 0.27 : 0.31));
    s.lineTo(halfL - 0.14, beltY - 0.04);
    s.lineTo(halfL * 0.34, beltY + 0.03);
    s.lineTo(halfL * 0.08, roofY);
    s.lineTo(-halfL * 0.38, roofY);
    s.lineTo(-halfL * 0.68, beltY + 0.05);
    s.lineTo(-halfL + 0.04, beltY + 0.02);
    s.lineTo(-halfL, sillY + 0.04);
  } else if (id === '180sx') {
    s.moveTo(-halfL, sillY + 0.05);
    s.lineTo(halfL - 0.04, sillY);
    s.lineTo(halfL, sillY + 0.18);
    s.lineTo(halfL - 0.18, beltY - 0.1);
    s.lineTo(halfL * 0.3, beltY + 0.01);
    s.lineTo(halfL * 0.02, roofY);
    s.lineTo(-halfL * 0.32, roofY);
    s.lineTo(-halfL + 0.04, beltY + 0.04);
    s.lineTo(-halfL, sillY + 0.05);
  } else if (id === 'rx7_fd3s' || id === 'supra_jza80') {
    s.moveTo(-halfL, sillY + 0.05);
    s.lineTo(halfL - 0.06, sillY);
    s.lineTo(halfL, sillY + 0.21);
    s.quadraticCurveTo(halfL - 0.2, beltY - 0.02, halfL * 0.28, beltY);
    s.lineTo(-halfL * 0.02, roofY);
    s.quadraticCurveTo(-halfL * 0.25, roofY + 0.02, -halfL * 0.44, roofY - 0.03);
    s.quadraticCurveTo(-halfL * 0.78, beltY + 0.05, -halfL + 0.02, beltY - 0.02);
    s.lineTo(-halfL, sillY + 0.05);
  } else if (id === 'skyline_r34') {
    s.moveTo(-halfL, sillY + 0.03);
    s.lineTo(halfL - 0.04, sillY);
    s.lineTo(halfL, sillY + 0.34);
    s.lineTo(halfL - 0.1, beltY);
    s.lineTo(halfL * 0.32, beltY + 0.04);
    s.lineTo(halfL * 0.06, roofY);
    s.lineTo(-halfL * 0.34, roofY);
    s.lineTo(-halfL * 0.64, beltY + 0.07);
    s.lineTo(-halfL + 0.03, beltY + 0.05);
    s.lineTo(-halfL, sillY + 0.03);
  } else {
    s.moveTo(-halfL, sillY + 0.04);
    s.lineTo(halfL - 0.05, sillY);
    s.lineTo(halfL, sillY + 0.25);
    s.lineTo(halfL - 0.14, beltY - 0.03);
    s.lineTo(halfL * 0.32, beltY + 0.02);
    s.lineTo(halfL * 0.04, roofY);
    s.lineTo(-halfL * 0.34, roofY);
    s.lineTo(-halfL * 0.66, beltY + 0.04);
    s.lineTo(-halfL + 0.04, beltY + 0.01);
    s.lineTo(-halfL, sillY + 0.04);
  }
  return s;
}

function createFenderArchGeo(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.42, 0, Math.PI, false);
  s.absarc(0, 0, 0.34, Math.PI, 0, true);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  g.rotateY(Math.PI / 2);
  g.center();
  return g;
}

export interface CarModelProps {
  build: CarBuild;
  hoodOpen?: boolean;
  popupsOpen?: boolean;
  onToggleHood?: () => void;
  spinWithDyno?: boolean;
  isInteractive?: boolean;
  neonBrightness?: number;
}

export const CarModel: React.FC<CarModelProps> = ({
  build,
  hoodOpen = false,
  popupsOpen = true,
  onToggleHood,
  spinWithDyno = false,
  isInteractive = true,
  neonBrightness = 1.2,
}) => {
  const spec = CAR_SPECS[build.carId];

  const halfL = spec.length * 0.5;
  const halfW = spec.width * 0.5;
  const frontZ = spec.wheelbase * 0.5;
  const rearZ = -spec.wheelbase * 0.5;
  const trackHalf = spec.trackWidth * 0.5;

  const hoodPivotRef = useRef<THREE.Group>(null);
  const popupLeftRef = useRef<THREE.Group>(null);
  const popupRightRef = useRef<THREE.Group>(null);
  const exhaustTipMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const flameLeftRef = useRef<THREE.Mesh>(null);
  const flameRightRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);

  const carbonTex = useMemo(() => {
    if (!cachedCarbon) cachedCarbon = createCarbonTexture();
    return cachedCarbon;
  }, []);

  const icTex = useMemo(() => {
    if (!cachedIc) cachedIc = createIntercoolerTexture();
    return cachedIc;
  }, []);

  const bodyTexture = useMemo(() => createBodyDynamicTexture(build), [
    build.paintColor,
    build.paintColorSecondary,
    build.paintFinish,
    build.rustPercent,
    build.isPrimed,
    build.livery.driftStripes,
    build.livery.kanjiDecals,
    build.livery.sponsorStack,
    build.livery.racingNumber,
    build.livery.liveryColor,
    build.livery.liveryOpacity,
  ]);

  const bannerTexture = useMemo(
    () => createBannerTexture('OSAKA NIGHTS · JDM', build.livery.liveryColor),
    [build.livery.liveryColor]
  );

  const bodyGeometry = useMemo(() => {
    const shape = createBodyShellShape(build.carId, spec.length, spec.height);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: spec.width - 0.14,
      bevelEnabled: true,
      bevelThickness: 0.065,
      bevelSize: 0.045,
      bevelSegments: 3,
      curveSegments: 14,
    });
    geo.rotateY(-Math.PI / 2);
    geo.computeBoundingBox();
    const minY = geo.boundingBox ? geo.boundingBox.min.y : 0;
    geo.translate(spec.width * 0.5 - 0.07, -minY + 0.15, 0);
    return geo;
  }, [build.carId, spec.length, spec.height, spec.width]);

  const archGeometry = useMemo(() => createFenderArchGeo(), []);

  // Искры сварки / пескоструя
  const sparkGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(72 * 3);
    for (let i = 0; i < 72; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.5;
      pos[i * 3 + 1] = 0.25 + Math.random() * 0.9;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.4;
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  const bodyMatProps = useMemo(() => {
    const rustFactor = build.rustPercent / 100;
    const baseRough =
      build.paintFinish === 'matte'
        ? 0.72
        : build.paintFinish === 'metallic'
        ? 0.22
        : build.paintFinish === 'pearlescent'
        ? 0.15
        : 0.12;
    return {
      map: bodyTexture,
      metalness: build.paintFinish === 'metallic' ? 0.8 : build.paintFinish === 'pearlescent' ? 0.65 : 0.28,
      roughness: Math.min(0.92, baseRough + rustFactor * 0.62),
      clearcoat: build.paintFinish === 'matte' ? 0.06 : Math.max(0.05, 1.0 - rustFactor * 0.9),
      clearcoatRoughness: build.paintFinish === 'pearlescent' ? 0.06 : 0.12,
      iridescence: build.paintFinish === 'pearlescent' ? 0.85 : 0,
      iridescenceIOR: 1.45,
    };
  }, [bodyTexture, build.paintFinish, build.rustPercent]);

  const headlightStyle = useMemo(() => {
    if (build.headlightTint === 'yellow') {
      return { color: '#fde047', emissive: '#facc15', intensity: 1.8 };
    }
    if (build.headlightTint === 'smoked') {
      return { color: '#64748b', emissive: '#cbd5e1', intensity: 1.1 };
    }
    return { color: '#f8fafc', emissive: '#f1f5f9', intensity: 2.0 };
  }, [build.headlightTint]);

  // Радиусы колёс для точной посадки на пол y=0
  const frontOuterR = (build.frontRimSize * 0.0254) * 0.5 + 0.032 + ((build.frontProfile - 28) / 27) * 0.052;
  const rearOuterR = (build.rearRimSize * 0.0254) * 0.5 + 0.032 + ((build.rearProfile - 28) / 27) * 0.052;

  const avgHeight = (build.frontHeight + build.rearHeight) * 0.5;
  const bodyPitch = Math.atan2(build.frontHeight - build.rearHeight, spec.wheelbase);

  const hasDualExhaust = build.carId === 'skyline_r34' || build.carId === 'supra_jza80';

  useFrame((_, delta) => {
    // Плавное открытие капота
    if (hoodPivotRef.current) {
      const targetAngle = hoodOpen ? -0.92 : 0;
      hoodPivotRef.current.rotation.x = THREE.MathUtils.damp(
        hoodPivotRef.current.rotation.x,
        targetAngle,
        7.5,
        delta
      );
    }

    // Моторизованные выдвижные фары Pop-Up (180SX и RX-7)
    if (spec.hasPopups) {
      const targetPop = popupsOpen ? -0.58 : 0.02;
      if (popupLeftRef.current) {
        popupLeftRef.current.rotation.x = THREE.MathUtils.damp(
          popupLeftRef.current.rotation.x,
          targetPop,
          8,
          delta
        );
      }
      if (popupRightRef.current) {
        popupRightRef.current.rotation.x = THREE.MathUtils.damp(
          popupRightRef.current.rotation.x,
          targetPop,
          8,
          delta
        );
      }
    }

    // Нагрев титанового выхлопа и турбины на диностенде (до вишнёвого свечения!)
    const heat = isInteractive ? liveDyno.exhaustHeat : 0;
    if (exhaustTipMatRef.current) {
      exhaustTipMatRef.current.emissive.setRGB(heat * 1.15, heat * 0.24, 0.02);
      exhaustTipMatRef.current.emissiveIntensity = heat * 2.4;
    }

    // Языки пламени (Backfire) при переключениях/отсечке
    const bf = isInteractive ? liveDyno.backfireTimer : 0;
    const flameVisible = bf > 0;
    if (flameLeftRef.current) {
      flameLeftRef.current.visible = flameVisible;
      if (flameVisible) {
        const s = 0.7 + Math.random() * 0.65;
        flameLeftRef.current.scale.set(s, s, 1 + Math.random() * 1.3);
      }
    }
    if (flameRightRef.current) {
      flameRightRef.current.visible = flameVisible && hasDualExhaust;
      if (flameVisible && hasDualExhaust) {
        const s = 0.7 + Math.random() * 0.65;
        flameRightRef.current.scale.set(s, s, 1 + Math.random() * 1.3);
      }
    }

    // Искры при пескоструе и сварке
    if (sparksRef.current && isInteractive) {
      const active = liveDyno.sparkTimer > 0;
      sparksRef.current.visible = active;
      if (active) {
        liveDyno.sparkTimer = Math.max(0, liveDyno.sparkTimer - delta);
        const attr = sparksRef.current.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          let y = attr.getY(i) - delta * (1.8 + (i % 5) * 0.3);
          if (y < 0.05) y = 0.4 + Math.random() * 0.8;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      }
    }
  });

  const beltY = spec.height * 0.56;
  const roofY = spec.height * 0.97;

  return (
    <group>
      {/* Кузов и шасси (смещается по высоте и углу от настроек подвески) */}
      <group position={[0, avgHeight, 0]} rotation={[bodyPitch, 0, 0]}>
        {/* Основной кузов с процедурной текстурой краски, ржавчины и винила */}
        <mesh geometry={bodyGeometry} castShadow receiveShadow>
          <meshPhysicalMaterial {...bodyMatProps} />
        </mesh>

        {/* Расширенные арки колёс */}
        {[
          [halfW - 0.02, 0.34, frontZ],
          [-halfW + 0.02, 0.34, frontZ],
          [halfW - 0.02, 0.34, rearZ],
          [-halfW + 0.02, 0.34, rearZ],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} geometry={archGeometry} position={[x, y, z]} castShadow>
            <meshPhysicalMaterial {...bodyMatProps} />
          </mesh>
        ))}

        {/* Кликабельный открывающийся капот + детализированный моторный отсек */}
        <group
          ref={hoodPivotRef}
          position={[0, beltY - 0.015, halfL * 0.34]}
          onClick={(e) => {
            if (!isInteractive || !onToggleHood) return;
            e.stopPropagation();
            onToggleHood();
          }}
        >
          <mesh position={[0, 0.012, halfL * 0.28]} castShadow>
            <boxGeometry args={[spec.width - 0.34, 0.026, halfL * 0.54]} />
            {build.carbonHood ? (
              <meshPhysicalMaterial
                map={carbonTex}
                roughness={0.22}
                metalness={0.2}
                clearcoat={1}
              />
            ) : (
              <meshPhysicalMaterial {...bodyMatProps} />
            )}
          </mesh>
          {/* Воздухозаборник на капоте */}
          <mesh position={[0, 0.032, halfL * 0.32]} castShadow>
            <boxGeometry args={[0.42, 0.016, 0.24]} />
            <meshStandardMaterial color="#0f172a" roughness={0.6} />
          </mesh>
        </group>

        {/* Детализированная 3D модель двигателя (1JZ-GTE / 2JZ-GTE / SR20DET / RB26DETT / 13B-REW) */}
        <group position={[0, 0.42, frontZ - 0.05]}>
          <EngineAssembly
            engineId={build.engineId}
            stage={build.engineStage}
            boostBar={build.boostBar}
            bayWidth={spec.width - 0.52}
            isInteractive={isInteractive}
            onDyno={spinWithDyno}
          />
        </group>

        {/* Остекление + тонировка + наклейка на лобовое */}
        <group>
          <mesh
            position={[0, (beltY + roofY) * 0.5 + 0.01, halfL * 0.21]}
            rotation={[-0.86, 0, 0]}
          >
            <boxGeometry args={[spec.width - 0.34, 0.02, 0.68]} />
            <meshPhysicalMaterial
              color="#0b1120"
              roughness={0.05}
              metalness={0.15}
              transparent
              opacity={build.windowTint}
              clearcoat={1}
            />
          </mesh>

          {/* Лобовая наклейка (Windshield Banner) */}
          {build.livery.windshieldBanner && (
            <mesh
              position={[0, roofY - 0.06, halfL * 0.11]}
              rotation={[-0.86, 0, 0]}
            >
              <planeGeometry args={[spec.width - 0.36, 0.14]} />
              <meshStandardMaterial map={bannerTexture} roughness={0.3} />
            </mesh>
          )}

          {/* Заднее стекло */}
          <mesh
            position={[0, (beltY + roofY) * 0.5 + 0.01, -halfL * 0.48]}
            rotation={[spec.bodyStyle === 'fastback' ? 1.15 : 0.85, 0, 0]}
          >
            <boxGeometry args={[spec.width - 0.38, 0.02, 0.62]} />
            <meshPhysicalMaterial
              color="#0b1120"
              roughness={0.05}
              transparent
              opacity={build.windowTint}
              clearcoat={1}
            />
          </mesh>

          {/* Боковые стёкла */}
          {[halfW - 0.15, -halfW + 0.15].map((x, idx) => (
            <mesh key={idx} position={[x, (beltY + roofY) * 0.5, -halfL * 0.14]}>
              <boxGeometry args={[0.02, roofY - beltY - 0.05, spec.length * 0.38]} />
              <meshPhysicalMaterial
                color="#0b1120"
                roughness={0.05}
                transparent
                opacity={build.windowTint}
              />
            </mesh>
          ))}
        </group>

        {/* Детализированный салон (ковши, каркас, руль Nardi) */}
        <group position={[0, 0.48, -0.15]}>
          {[-0.34, 0.34].map((x, idx) => (
            <group key={idx} position={[x, 0.12, 0]}>
              <mesh position={[0, 0.16, -0.1]} rotation={[-0.18, 0, 0]}>
                <boxGeometry args={[0.42, 0.56, 0.1]} />
                <meshStandardMaterial color="#991b1b" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.08, 0.06]}>
                <boxGeometry args={[0.42, 0.1, 0.44]} />
                <meshStandardMaterial color="#111827" roughness={0.8} />
              </mesh>
            </group>
          ))}
          {/* Руль (правый руль JDM!) */}
          <mesh position={[-0.34, 0.25, 0.46]} rotation={[0.45, 0, 0]}>
            <torusGeometry args={[0.14, 0.018, 10, 24]} />
            <meshStandardMaterial color="#1f2937" roughness={0.6} />
          </mesh>
          {/* Болтовой каркас безопасности */}
          <mesh position={[0, 0.35, -0.45]}>
            <boxGeometry args={[spec.width - 0.48, 0.04, 0.04]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.3} />
          </mesh>
        </group>

        {/* Передний бампер, губа, интеркулер и фары */}
        <group position={[0, 0.24, halfL + 0.02]}>
          <mesh position={[0, -0.06, 0.06]} castShadow>
            <boxGeometry args={[spec.width + 0.04, 0.036, 0.22]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.25} />
          </mesh>
          {/* Фронтальный интеркулер */}
          <mesh position={[0, 0.04, 0.01]}>
            <boxGeometry args={[0.88, 0.23, 0.07]} />
            <meshStandardMaterial map={icTex} metalness={0.85} roughness={0.28} />
          </mesh>
        </group>

        {/* Фары (выдвижные Pop-Up для 180SX / RX-7 или классические блоки) */}
        {spec.hasPopups ? (
          <group position={[0, beltY - 0.03, halfL - 0.14]}>
            <group ref={popupLeftRef} position={[halfW - 0.32, 0, 0]}>
              <mesh position={[0, 0.04, 0.09]}>
                <boxGeometry args={[0.28, 0.1, 0.2]} />
                <meshPhysicalMaterial {...bodyMatProps} />
              </mesh>
              <mesh position={[0, 0.038, 0.195]}>
                <boxGeometry args={[0.24, 0.078, 0.015]} />
                <meshStandardMaterial
                  color={headlightStyle.color}
                  emissive={headlightStyle.emissive}
                  emissiveIntensity={popupsOpen ? headlightStyle.intensity : 0}
                />
              </mesh>
            </group>
            <group ref={popupRightRef} position={[-halfW + 0.32, 0, 0]}>
              <mesh position={[0, 0.04, 0.09]}>
                <boxGeometry args={[0.28, 0.1, 0.2]} />
                <meshPhysicalMaterial {...bodyMatProps} />
              </mesh>
              <mesh position={[0, 0.038, 0.195]}>
                <boxGeometry args={[0.24, 0.078, 0.015]} />
                <meshStandardMaterial
                  color={headlightStyle.color}
                  emissive={headlightStyle.emissive}
                  emissiveIntensity={popupsOpen ? headlightStyle.intensity : 0}
                />
              </mesh>
            </group>
          </group>
        ) : (
          <group position={[0, beltY - 0.1, halfL + 0.01]}>
            {[halfW - 0.3, -halfW + 0.3].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]}>
                <boxGeometry args={[0.36, 0.11, 0.04]} />
                <meshStandardMaterial
                  color={headlightStyle.color}
                  emissive={headlightStyle.emissive}
                  emissiveIntensity={headlightStyle.intensity}
                />
              </mesh>
            ))}
          </group>
        )}

        {/* Задние фонари (для R34/Supra фирменные круглые кольца) */}
        <group position={[0, beltY - 0.05, -halfL - 0.01]}>
          {build.carId === 'skyline_r34' ? (
            [-halfW + 0.24, -halfW + 0.44, halfW - 0.44, halfW - 0.24].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]} rotation={[0, Math.PI, 0]}>
                <torusGeometry args={[0.06, 0.018, 10, 20]} />
                <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.1} />
              </mesh>
            ))
          ) : (
            [halfW - 0.32, -halfW + 0.32].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0]}>
                <boxGeometry args={[0.4, 0.1, 0.04]} />
                <meshStandardMaterial color="#dc2626" emissive="#ef4444" emissiveIntensity={1.8} />
              </mesh>
            ))
          )}
        </group>

        {/* Антикрыло / Спойлер */}
        {build.carId === 'skyline_r34' || build.carId === 'supra_jza80' ? (
          <group position={[0, beltY + 0.02, -halfL + 0.14]}>
            {[halfW - 0.28, -halfW + 0.28].map((x, i) => (
              <mesh key={i} position={[x, 0.13, 0]}>
                <boxGeometry args={[0.04, 0.24, 0.14]} />
                <meshPhysicalMaterial {...bodyMatProps} />
              </mesh>
            ))}
            <mesh position={[0, 0.24, -0.02]} castShadow>
              <boxGeometry args={[spec.width - 0.1, 0.036, 0.26]} />
              <meshPhysicalMaterial
                map={build.carId === 'skyline_r34' ? carbonTex : bodyTexture}
                roughness={0.2}
                clearcoat={1}
              />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, beltY + 0.07, -halfL + 0.07]} rotation={[0.35, 0, 0]} castShadow>
            <boxGeometry args={[spec.width - 0.18, 0.045, 0.14]} />
            <meshPhysicalMaterial {...bodyMatProps} />
          </mesh>
        )}

        {/* Пороги и зеркала */}
        {[halfW - 0.02, -halfW + 0.02].map((x, i) => (
          <mesh key={i} position={[x, 0.17, 0]} castShadow>
            <boxGeometry args={[0.07, 0.07, spec.wheelbase - 0.6]} />
            <meshStandardMaterial color="#0f172a" roughness={0.5} />
          </mesh>
        ))}
        {[halfW + 0.04, -halfW - 0.04].map((x, i) => (
          <mesh key={i} position={[x, beltY + 0.03, halfL * 0.14]} castShadow>
            <boxGeometry args={[0.14, 0.07, 0.09]} />
            <meshPhysicalMaterial {...bodyMatProps} />
          </mesh>
        ))}

        {/* ДНИЩЕ АВТОМОБИЛЯ (видно при подъёме на 2-стоечном подъёмнике!) */}
        <group>
          {/* Несущие лонжероны и днище */}
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[spec.width - 0.45, 0.06, spec.length - 0.4]} />
            <meshStandardMaterial color="#111827" roughness={0.75} metalness={0.4} />
          </mesh>

          {/* Редуктор 2-Way LSD и полуоси на задней оси */}
          <group position={[0, 0.17, rearZ]}>
            <mesh>
              <sphereGeometry args={[0.14, 16, 12]} />
              <meshStandardMaterial
                color={build.twoWayLsd ? '#f59e0b' : '#475569'}
                metalness={0.85}
                roughness={0.32}
              />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.028, 0.028, spec.trackWidth - 0.25, 10]} />
              <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.3} />
            </mesh>
          </group>

          {/* Выхлопная трасса (светится вишнёвым на диностенде, титановая трасса с синим переливом!) */}
          <group>
            <mesh position={[0.14, 0.11, -0.15]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.034, 0.034, spec.length * 0.72, 12]} />
              <meshStandardMaterial
                ref={exhaustTipMatRef}
                color={build.titaniumExhaust ? '#cbd5e1' : '#64748b'}
                metalness={build.titaniumExhaust ? 0.94 : 0.65}
                roughness={build.titaniumExhaust ? 0.16 : 0.45}
              />
            </mesh>
            {/* Банка глушителя + обожжённый титановый наконечник */}
            <mesh position={[0.38, 0.14, -halfL - 0.04]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.36, 16]} />
              <meshStandardMaterial
                color={build.titaniumExhaust ? '#38bdf8' : '#94a3b8'}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>
            {hasDualExhaust && (
              <mesh position={[-0.38, 0.14, -halfL - 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.072, 0.072, 0.36, 16]} />
                <meshStandardMaterial
                  color={build.titaniumExhaust ? '#38bdf8' : '#94a3b8'}
                  metalness={0.92}
                  roughness={0.18}
                />
              </mesh>
            )}

            {/* Языки пламени (Backfire) */}
            <mesh
              ref={flameLeftRef}
              visible={false}
              position={[0.38, 0.14, -halfL - 0.36]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[0.08, 0.48, 12]} />
              <meshBasicMaterial color="#fb923c" transparent opacity={0.92} />
            </mesh>
            <mesh
              ref={flameRightRef}
              visible={false}
              position={[-0.38, 0.14, -halfL - 0.36]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <coneGeometry args={[0.08, 0.48, 12]} />
              <meshBasicMaterial color="#fb923c" transparent opacity={0.92} />
            </mesh>
          </group>

          {/* Неон днища */}
          {build.underglowColor !== 'none' && (
            <group>
              <mesh position={[0, 0.1, 0]}>
                <boxGeometry args={[spec.width - 0.46, 0.015, spec.length - 0.8]} />
                <meshBasicMaterial color={build.underglowColor} />
              </mesh>
              <pointLight
                position={[0, 0.04, 0]}
                color={build.underglowColor}
                intensity={3.5 * neonBrightness}
                distance={4.8}
                decay={2}
              />
            </group>
          )}
        </group>

        {/* Искры от пескоструя / сварки */}
        <points ref={sparksRef} geometry={sparkGeo} visible={false}>
          <pointsMaterial color="#fbbf24" size={0.055} transparent opacity={0.95} />
        </points>
      </group>

      {/* 4 КОЛЁСА (покрышки касаются y=0, независимо настраивается перед/зад) */}
      <group position={[trackHalf + build.frontOffset, frontOuterR, frontZ]}>
        <WheelAssembly
          side={1}
          isRear={false}
          rimSizeInches={build.frontRimSize}
          widthJ={build.frontWidthJ}
          lipDepth={build.frontLip}
          profile={build.frontProfile}
          camberDeg={build.frontCamber}
          rimStyle={build.rimStyle}
          centerColor={build.rimCenterColor}
          lipColor={build.rimLipColor}
          caliperColor={build.caliperColor}
          rimFinish={build.rimFinish}
          spinWithDyno={spinWithDyno}
        />
      </group>
      <group position={[-(trackHalf + build.frontOffset), frontOuterR, frontZ]}>
        <WheelAssembly
          side={-1}
          isRear={false}
          rimSizeInches={build.frontRimSize}
          widthJ={build.frontWidthJ}
          lipDepth={build.frontLip}
          profile={build.frontProfile}
          camberDeg={build.frontCamber}
          rimStyle={build.rimStyle}
          centerColor={build.rimCenterColor}
          lipColor={build.rimLipColor}
          caliperColor={build.caliperColor}
          rimFinish={build.rimFinish}
          spinWithDyno={spinWithDyno}
        />
      </group>
      <group position={[trackHalf + build.rearOffset, rearOuterR, rearZ]}>
        <WheelAssembly
          side={1}
          isRear={true}
          rimSizeInches={build.rearRimSize}
          widthJ={build.rearWidthJ}
          lipDepth={build.rearLip}
          profile={build.rearProfile}
          camberDeg={build.rearCamber}
          rimStyle={build.rimStyle}
          centerColor={build.rimCenterColor}
          lipColor={build.rimLipColor}
          caliperColor={build.caliperColor}
          rimFinish={build.rimFinish}
          spinWithDyno={spinWithDyno}
        />
      </group>
      <group position={[-(trackHalf + build.rearOffset), rearOuterR, rearZ]}>
        <WheelAssembly
          side={-1}
          isRear={true}
          rimSizeInches={build.rearRimSize}
          widthJ={build.rearWidthJ}
          lipDepth={build.rearLip}
          profile={build.rearProfile}
          camberDeg={build.rearCamber}
          rimStyle={build.rimStyle}
          centerColor={build.rimCenterColor}
          lipColor={build.rimLipColor}
          caliperColor={build.caliperColor}
          rimFinish={build.rimFinish}
          spinWithDyno={spinWithDyno}
        />
      </group>
    </group>
  );
};
