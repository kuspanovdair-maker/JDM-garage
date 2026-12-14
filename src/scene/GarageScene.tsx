import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CAR_SPECS, ENGINE_SPECS, calculateTheoreticalOutput, liveDyno, useGarageStore } from '../store';
import { soundEngine } from '../audio/SoundEngine';
import { CarModel } from './CarModel';
import { DynoRollers } from './DynoRollers';
import { CameraPreset, GarageTheme } from '../types';

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

function createFloorTexture(theme: GarageTheme): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;

  if (theme === 'dealership') {
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.12)';
  } else if (theme === 'bunker') {
    ctx.fillStyle = '#1c1f24';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  } else {
    ctx.fillStyle = '#0e131d';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.1)';
  }

  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createKanjiSignTexture(text: string, sub: string, color: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090b10';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = color;
  ctx.font = 'bold 74px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 102);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 28px monospace';
  ctx.fillText(sub, 256, 152);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const StudioEnvironment: React.FC<{ exposure: number }> = ({ exposure }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();
    return () => {
      envTex.dispose();
    };
  }, [gl, scene]);

  useEffect(() => {
    gl.toneMappingExposure = exposure;
  }, [gl, exposure]);

  return null;
};

const CameraRig: React.FC<{
  preset: CameraPreset;
  triggerId: number;
  liftY: number;
  fov: number;
  rollDeg: number;
  photoActive: boolean;
}> = ({ preset, triggerId, liftY, fov, rollDeg, photoActive }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(4.3, 2.0, 4.7));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.7, 0));

  useEffect(() => {
    isAnimating.current = true;
    const baseLift = liftY;
    if (preset === 'engine') {
      desiredPos.current.set(1.65, 1.85 + baseLift, 2.85);
      desiredTarget.current.set(0, 0.75 + baseLift, 1.35);
    } else if (preset === 'frontFitment') {
      desiredPos.current.set(2.15, 0.52 + baseLift, 2.15);
      desiredTarget.current.set(0.65, 0.34 + baseLift, 1.3);
    } else if (preset === 'rearFitment') {
      desiredPos.current.set(-2.35, 0.62 + baseLift, -2.55);
      desiredTarget.current.set(0, 0.38 + baseLift, -1.35);
    } else if (preset === 'underbody') {
      desiredPos.current.set(1.9, 0.32, -2.35);
      desiredTarget.current.set(0, 0.85 + baseLift, -0.4);
    } else if (preset === 'interior') {
      desiredPos.current.set(-1.35, 1.25 + baseLift, 0.35);
      desiredTarget.current.set(-0.2, 0.85 + baseLift, 0.1);
    } else {
      desiredPos.current.set(4.15, 1.85 + baseLift * 0.6, 4.45);
      desiredTarget.current.set(0, 0.65 + baseLift * 0.75, 0);
    }
  }, [preset, triggerId, liftY]);

  useFrame((_, delta) => {
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.fov !== fov) {
      cam.fov = THREE.MathUtils.damp(cam.fov, fov, 8, delta);
      cam.updateProjectionMatrix();
    }

    if (controlsRef.current) {
      if (isAnimating.current) {
        camera.position.lerp(desiredPos.current, 1 - Math.exp(-6 * delta));
        controlsRef.current.target.lerp(desiredTarget.current, 1 - Math.exp(-6 * delta));
        if (camera.position.distanceTo(desiredPos.current) < 0.04) {
          isAnimating.current = false;
        }
      }
      controlsRef.current.update();
    }

    if (photoActive && Math.abs(rollDeg) > 0.1) {
      camera.rotation.z += THREE.MathUtils.degToRad(rollDeg);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      minDistance={1.5}
      maxDistance={11.5}
      maxPolarAngle={Math.PI * 0.495}
      minPolarAngle={0.08}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};

/**
 * 2-стоечный гидравлический подъёмник + физический тик диностенда
 */
const GarageWorkshopContent: React.FC = () => {
  const activeCar = useGarageStore((s) => s.activeCar);
  const showroomCars = useGarageStore((s) => s.showroomCars);
  const showroomSlotsUnlocked = useGarageStore((s) => s.showroomSlotsUnlocked);
  const garageTheme = useGarageStore((s) => s.garageTheme);
  const liftRaised = useGarageStore((s) => s.liftRaised);
  const hoodOpen = useGarageStore((s) => s.hoodOpen);
  const popupsOpen = useGarageStore((s) => s.popupsOpen);
  const onDyno = useGarageStore((s) => s.onDyno);
  const cameraPreset = useGarageStore((s) => s.cameraPreset);
  const cameraTriggerId = useGarageStore((s) => s.cameraTriggerId);
  const photoSettings = useGarageStore((s) => s.photoSettings);
  const toggleHood = useGarageStore((s) => s.toggleHood);

  const liftGroupRef = useRef<THREE.Group>(null);
  const liftArmsRef = useRef<THREE.Group>(null);
  const liftHeightRef = useRef(0);

  const floorTex = useMemo(() => createFloorTexture(garageTheme), [garageTheme]);
  const signOsaka = useMemo(
    () => createKanjiSignTexture('大阪夜', 'OSAKA NIGHTS GARAGE', '#f59e0b'),
    []
  );
  const signKansai = useMemo(
    () => createKanjiSignTexture('関西魂', 'STANCE & DYNO LAB', '#06b6d4'),
    []
  );

  const activeSpec = CAR_SPECS[activeCar.carId];
  const engineSpec = ENGINE_SPECS[activeCar.engineId];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetLift = liftRaised ? 1.18 : 0;
    liftHeightRef.current = THREE.MathUtils.damp(liftHeightRef.current, targetLift, 4.5, dt);

    if (liftGroupRef.current) {
      liftGroupRef.current.position.y = liftHeightRef.current;
    }
    if (liftArmsRef.current) {
      liftArmsRef.current.position.y = liftHeightRef.current;
    }

    // Симуляция вращения и звука на диностенде
    if (onDyno) {
      const theory = calculateTheoreticalOutput(activeCar);
      const redline = theory.redline;
      const idleRpm = 950;

      if (liveDyno.throttle) {
        const accel = (2600 + activeCar.engineStage * 420) * dt;
        liveDyno.rpm += accel / (0.65 + liveDyno.gear * 0.28);

        if (liveDyno.rpm >= redline - 120) {
          if (liveDyno.gear < 5) {
            liveDyno.gear += 1;
            liveDyno.rpm = redline * 0.62;
            liveDyno.backfireTimer = 0.18;
            soundEngine.playBackfire();
          } else {
            liveDyno.rpm = redline - 180 + (Math.random() - 0.5) * 140;
            if (Math.random() < 0.08) {
              liveDyno.backfireTimer = 0.14;
              soundEngine.playBackfire();
            }
          }
        }
        liveDyno.exhaustHeat = Math.min(1, liveDyno.exhaustHeat + dt * 0.45);
      } else {
        if (liveDyno.rpm > 3600 && liveDyno.exhaustHeat > 0.25) {
          // Сброс с буста -> турбо-флаттер
          if (Math.random() < 0.04) {
            soundEngine.playTurboFlutter();
          }
        }
        liveDyno.rpm = Math.max(idleRpm, liveDyno.rpm - 3200 * dt);
        if (liveDyno.rpm < 2400 && liveDyno.gear > 1) {
          liveDyno.gear -= 1;
        }
        liveDyno.exhaustHeat = Math.max(0, liveDyno.exhaustHeat - dt * 0.22);
      }

      if (liveDyno.backfireTimer > 0) {
        liveDyno.backfireTimer = Math.max(0, liveDyno.backfireTimer - dt);
      }

      // Расчёт кривой момента и мощности по текущим оборотам
      const rpmNorm = THREE.MathUtils.clamp((liveDyno.rpm - 1000) / (redline - 1000), 0, 1);
      const torqueCurve = Math.sin(Math.pow(rpmNorm, 0.72) * Math.PI * 0.88);
      const curTorque = Math.round(theory.peakTorque * (0.45 + 0.55 * torqueCurve));
      const curHp = Math.round((curTorque * liveDyno.rpm) / 7127);

      liveDyno.currentHp = curHp;
      liveDyno.currentTorque = curTorque;
      if (curHp > liveDyno.runPeakHp) liveDyno.runPeakHp = curHp;
      if (curTorque > liveDyno.runPeakTorque) liveDyno.runPeakTorque = curTorque;

      if (liveDyno.throttle && liveDyno.gear >= 3) {
        const bucket = Math.round(liveDyno.rpm / 350) * 350;
        const exists = liveDyno.samples.find((s) => s.rpm === bucket);
        if (!exists && bucket >= 2000) {
          liveDyno.samples.push({ rpm: bucket, hp: curHp, torque: curTorque });
          liveDyno.samples.sort((a, b) => a.rpm - b.rpm);
        }
      }

      const speedRad = (liveDyno.rpm / 1000) * (1.8 + liveDyno.gear * 1.15);
      liveDyno.wheelAngle += speedRad * dt * 2.4;
      liveDyno.rollerAngle -= speedRad * dt * 4.8;

      soundEngine.updateDynoEngine(
        true,
        liveDyno.rpm,
        redline,
        liveDyno.throttle,
        activeCar.boostBar,
        engineSpec.family,
        activeCar.titaniumExhaust
      );
    } else {
      liveDyno.exhaustHeat = Math.max(0, liveDyno.exhaustHeat - dt * 0.5);
      liveDyno.backfireTimer = 0;
      soundEngine.updateDynoEngine(false, 950, 7500, false, 1.0, 'inline6', false);
    }
  });

  // Координаты 4 парковочных мест шоурума внутри 3D гаража
  const showroomSpots: [number, number, number][] = [
    [-5.8, 0, -3.5],
    [5.8, 0, -3.5],
    [-5.8, 0, 2.8],
    [5.8, 0, 2.8],
  ];

  const isDealership = garageTheme === 'dealership';
  const isBunker = garageTheme === 'bunker';
  const bgHex = isDealership ? '#cbd5e1' : isBunker ? '#121418' : '#090b10';
  const wallColor = isDealership ? '#e2e8f0' : isBunker ? '#1f242c' : '#111622';
  const neonStrength = photoSettings.neonBrightness;

  return (
    <>
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 14, 34]} />

      <StudioEnvironment exposure={photoSettings.exposure} />

      <CameraRig
        preset={cameraPreset}
        triggerId={cameraTriggerId}
        liftY={liftRaised ? 1.15 : 0}
        fov={photoSettings.fov}
        rollDeg={photoSettings.rollDeg}
        photoActive={photoSettings.active}
      />

      {/* Трёхточечное студийное освещение */}
      <hemisphereLight
        args={[isDealership ? '#ffffff' : '#94a3b8', isDealership ? '#64748b' : '#0f172a', isDealership ? 1.15 : 0.75]}
      />
      <directionalLight
        position={[5.5, 8.5, 6.5]}
        intensity={isDealership ? 2.2 : 1.7}
        color={isBunker ? '#fed7aa' : '#fff7ed'}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-5, 4.5, -5.5]}
        intensity={photoSettings.rimLightIntensity}
        color={isDealership ? '#e0f2fe' : '#38bdf8'}
      />

      {/* Неоновые акценты Осаки */}
      {garageTheme === 'osaka_neon' && (
        <>
          <pointLight position={[-4.5, 3.2, -5.5]} color="#f59e0b" intensity={3.2 * neonStrength} distance={14} />
          <pointLight position={[4.5, 3.2, -5.5]} color="#06b6d4" intensity={3.2 * neonStrength} distance={14} />
          <pointLight position={[0, 4.8, 0]} color="#e2e8f0" intensity={1.8 * neonStrength} distance={12} />
        </>
      )}

      {/* Пол гаража */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={isDealership ? 0.16 : isBunker ? 0.65 : 0.28}
          metalness={isDealership ? 0.3 : 0.18}
        />
      </mesh>

      {/* Архитектура гаражного бокса (задняя стена, потолочные балки и лампы) */}
      <group>
        <mesh position={[0, 3.2, -8.5]} receiveShadow>
          <boxGeometry args={[26, 6.4, 0.35]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} metalness={0.15} />
        </mesh>
        <mesh position={[-11, 3.2, 0]} receiveShadow>
          <boxGeometry args={[0.35, 6.4, 24]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} metalness={0.15} />
        </mesh>
        <mesh position={[11, 3.2, 0]} receiveShadow>
          <boxGeometry args={[0.35, 6.4, 24]} />
          <meshStandardMaterial color={wallColor} roughness={0.75} metalness={0.15} />
        </mesh>

        {/* Потолочные световые панели */}
        {[-2.2, 0, 2.2].map((x, idx) => (
          <mesh key={idx} position={[x, 4.45, 0]}>
            <boxGeometry args={[0.24, 0.06, 5.4]} />
            <meshBasicMaterial color={isBunker ? '#fdba74' : '#f8fafc'} />
          </mesh>
        ))}

        {/* Вывески Осаки на задней стене */}
        {garageTheme === 'osaka_neon' && (
          <>
            <mesh position={[-3.2, 3.1, -8.28]}>
              <planeGeometry args={[3.4, 1.25]} />
              <meshBasicMaterial map={signOsaka} />
            </mesh>
            <mesh position={[3.2, 3.1, -8.28]}>
              <planeGeometry args={[3.4, 1.25]} />
              <meshBasicMaterial map={signKansai} />
            </mesh>
          </>
        )}

        {/* Верстак и шкаф с инструментами у задней стены */}
        <group position={[0, 0, -7.6]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <boxGeometry args={[3.2, 0.96, 0.72]} />
            <meshStandardMaterial color="#b91c1c" metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.98, 0]}>
            <boxGeometry args={[3.28, 0.05, 0.76]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      </group>

      {/* 2-СТОЕЧНЫЙ ГИДРАВЛИЧЕСКИЙ ПОДЪЁМНИК */}
      <group>
        {[-1.55, 1.55].map((x, idx) => (
          <group key={idx} position={[x, 0, 0.15]}>
            {/* Плита основания стойки */}
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.42, 0.04, 0.56]} />
              <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Вертикальная колонна */}
            <mesh position={[0, 1.85, 0]} castShadow>
              <boxGeometry args={[0.22, 3.7, 0.24]} />
              <meshStandardMaterial color="#dc2626" metalness={0.55} roughness={0.32} />
            </mesh>
            {/* Верхний кожух и гидроцилиндр */}
            <mesh position={[0, 3.65, 0]}>
              <boxGeometry args={[0.26, 0.12, 0.28]} />
              <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Подвижные лапы подъёмника */}
        <group ref={liftArmsRef}>
          {[-1.42, 1.42].map((x, idx) => {
            const dir = x < 0 ? 1 : -1;
            return (
              <group key={idx} position={[x, 0.08, 0.15]}>
                <mesh castShadow>
                  <boxGeometry args={[0.18, 0.28, 0.34]} />
                  <meshStandardMaterial color="#f59e0b" metalness={0.6} roughness={0.35} />
                </mesh>
                {/* Передняя и задняя выдвижные лапы под пороги */}
                <mesh position={[dir * 0.44, 0.02, 0.65]} rotation={[0, dir * 0.42, 0]} castShadow>
                  <boxGeometry args={[0.92, 0.06, 0.09]} />
                  <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
                </mesh>
                <mesh position={[dir * 0.44, 0.02, -0.65]} rotation={[0, -dir * 0.42, 0]} castShadow>
                  <boxGeometry args={[0.92, 0.06, 0.09]} />
                  <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* АКТИВНЫЙ АВТОМОБИЛЬ НА ПОДЪЁМНИКЕ / ДИНОСТЕНДЕ */}
      <group ref={liftGroupRef}>
        <CarModel
          build={activeCar}
          hoodOpen={hoodOpen}
          popupsOpen={popupsOpen}
          onToggleHood={toggleHood}
          spinWithDyno={onDyno}
          isInteractive={true}
          neonBrightness={photoSettings.neonBrightness}
        />
      </group>

      {/* НАПОЛЬНЫЙ ДИНОСТЕНД */}
      <DynoRollers visible={onDyno} rearAxleZ={-activeSpec.wheelbase * 0.5} />

      {/* СЛОТЫ ШОУРУМА ВНУТРИ 3D ГАРАЖА (1..4 места) */}
      {showroomSpots.map(([sx, sy, sz], idx) => {
        const unlocked = idx < showroomSlotsUnlocked;
        const parkedCar = showroomCars[idx];
        return (
          <group key={idx} position={[sx, sy, sz]} rotation={[0, sx < 0 ? 0.42 : -0.42, 0]}>
            {/* Разметка парковочного места */}
            <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[2.35, 4.9]} />
              <meshBasicMaterial
                color={unlocked ? '#f59e0b' : '#334155'}
                transparent
                opacity={unlocked ? 0.14 : 0.07}
              />
            </mesh>
            {parkedCar && (
              <CarModel
                build={parkedCar}
                hoodOpen={false}
                popupsOpen={false}
                spinWithDyno={false}
                isInteractive={false}
                neonBrightness={photoSettings.neonBrightness}
              />
            )}
          </group>
        );
      })}
    </>
  );
};

export const GarageScene: React.FC = () => {
  return (
    <div className="fixed inset-0 w-full h-full">
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        gl={{
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        camera={{ fov: 44, near: 0.1, far: 120, position: [4.15, 1.85, 4.45] }}
      >
        <GarageWorkshopContent />
      </Canvas>
    </div>
  );
};
