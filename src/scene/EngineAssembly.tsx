import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EngineId } from '../types';
import { liveDyno } from '../store';

function createValveBadgeTexture(title: string, bg: string, fg: string, accent: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 64);

  // Ребра охлаждения / полосы
  ctx.fillStyle = accent;
  ctx.fillRect(8, 8, 240, 4);
  ctx.fillRect(8, 52, 240, 4);

  ctx.fillStyle = fg;
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRotorHousingGeometry(): THREE.ExtrudeGeometry {
  // Характерный эпитрохоидный профиль корпуса роторного двигателя 13B-REW
  const s = new THREE.Shape();
  const rx = 0.145;
  const ry = 0.115;
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const pinch = 1 - 0.14 * Math.cos(2 * t);
    const x = Math.cos(t) * rx * pinch;
    const y = Math.sin(t) * ry;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.11,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export interface EngineAssemblyProps {
  engineId: EngineId;
  stage: number;
  boostBar: number;
  bayWidth: number;
  isInteractive?: boolean;
  onDyno?: boolean;
}

export const EngineAssembly: React.FC<EngineAssemblyProps> = ({
  engineId,
  stage,
  boostBar,
  bayWidth,
  isInteractive = true,
  onDyno = false,
}) => {
  const camGearLeftRef = useRef<THREE.Mesh>(null);
  const camGearRightRef = useRef<THREE.Mesh>(null);
  const crankPulleyRef = useRef<THREE.Mesh>(null);
  const turboHot1Ref = useRef<THREE.MeshStandardMaterial>(null);
  const turboHot2Ref = useRef<THREE.MeshStandardMaterial>(null);
  const manifoldMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const badgeTex = useMemo(() => {
    switch (engineId) {
      case '1JZ-GTE':
        return createValveBadgeTexture('1JZ-GTE VVTi', '#1e293b', '#f8fafc', '#94a3b8');
      case '2JZ-GTE':
        return createValveBadgeTexture('2JZ-GTE 3.0', '#991b1b', '#f8fafc', '#f59e0b');
      case 'SR20DET':
        return createValveBadgeTexture('SR20DET', '#090b10', '#e2e8f0', '#38bdf8');
      case 'RB26DETT':
        return createValveBadgeTexture('RB26DETT N1', '#b91c1c', '#ffffff', '#e2e8f0');
      case '13B-REW':
        return createValveBadgeTexture('13B-REW TWIN', '#18181b', '#facc15', '#eab308');
    }
  }, [engineId]);

  const rotorHousingGeo = useMemo(() => createRotorHousingGeometry(), []);

  useFrame((_, delta) => {
    const spinSpeed = onDyno ? (liveDyno.rpm / 1000) * 8.5 : 0;
    if (spinSpeed > 0) {
      if (camGearLeftRef.current) camGearLeftRef.current.rotation.z -= spinSpeed * delta;
      if (camGearRightRef.current) camGearRightRef.current.rotation.z -= spinSpeed * delta;
      if (crankPulleyRef.current) crankPulleyRef.current.rotation.z -= spinSpeed * 1.6 * delta;
    }

    const heat = isInteractive ? liveDyno.exhaustHeat : 0;
    [turboHot1Ref.current, turboHot2Ref.current, manifoldMatRef.current].forEach((mat) => {
      if (!mat) return;
      mat.emissive.setRGB(heat * 1.25, heat * 0.25, 0.02);
      mat.emissiveIntensity = heat * 2.6;
    });
  });

  const turboScale = 0.92 + (stage - 1) * 0.08 + Math.max(0, boostBar - 1.0) * 0.07;

  return (
    <group>
      {/* Подкапотная ниша и моторный щит */}
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[bayWidth, 0.22, 0.9]} />
        <meshStandardMaterial color="#090d14" roughness={0.86} metalness={0.22} />
      </mesh>

      {/* Алюминиевый радиатор и два вентилятора спереди */}
      <group position={[0, 0.06, 0.44]}>
        <mesh>
          <boxGeometry args={[0.74, 0.28, 0.045]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.28} />
        </mesh>
        {[-0.18, 0.18].map((x, idx) => (
          <mesh key={idx} position={[x, 0, -0.028]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.02, 16]} />
            <meshStandardMaterial color="#1e293b" roughness={0.65} />
          </mesh>
        ))}
      </group>

      {/* 1. РОТОРНЫЙ ДВИГАТЕЛЬ 13B-REW (Mazda RX-7 FD3S) */}
      {engineId === '13B-REW' && (
        <group position={[0, 0.06, -0.02]}>
          {/* Передняя, центральная и задняя чугунные крышки (Plates) */}
          {[-0.14, 0, 0.14].map((z, idx) => (
            <mesh key={idx} position={[0, 0, z]}>
              <boxGeometry args={[0.25, 0.22, 0.032]} />
              <meshStandardMaterial color="#334155" metalness={0.78} roughness={0.44} />
            </mesh>
          ))}

          {/* Два эпитрохоидных алюминиевых корпуса роторов */}
          {[-0.07, 0.07].map((z, idx) => (
            <mesh key={idx} geometry={rotorHousingGeo} position={[0, 0.01, z]}>
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.28} />
            </mesh>
          ))}

          {/* Характерный верхний впускной коллектор 13B-REW с дугообразными раннерами */}
          <group position={[0.02, 0.16, 0]}>
            <mesh>
              <boxGeometry args={[0.22, 0.07, 0.3]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.82} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.2, 0.26]} />
              <meshStandardMaterial map={badgeTex} roughness={0.35} metalness={0.4} />
            </mesh>
            {[-0.08, -0.025, 0.025, 0.08].map((z, i) => (
              <mesh key={i} position={[0.09, -0.04, z]} rotation={[0, 0, -0.42]}>
                <cylinderGeometry args={[0.018, 0.018, 0.12, 10]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.86} roughness={0.25} />
              </mesh>
            ))}
          </group>

          {/* Шкив эксцентрикового вала + генератор сверху */}
          <mesh ref={crankPulleyRef} position={[0, -0.02, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.024, 18]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.82} roughness={0.25} />
          </mesh>
          <mesh position={[0.1, 0.13, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.046, 0.046, 0.09, 14]} />
            <meshStandardMaterial color="#64748b" metalness={0.78} roughness={0.35} />
          </mesh>

          {/* Секвентальная пара турбин 13B-REW */}
          <group position={[-0.21, 0.04, 0]} scale={turboScale}>
            {[-0.07, 0.07].map((z, i) => (
              <group key={i} position={[0, 0, z]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.055, 0.026, 10, 20]} />
                  <meshStandardMaterial color="#e2e8f0" metalness={0.92} roughness={0.14} />
                </mesh>
                <mesh position={[0, -0.03, -0.04]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.05, 0.024, 10, 20]} />
                  <meshStandardMaterial
                    ref={i === 0 ? turboHot1Ref : turboHot2Ref}
                    color="#78350f"
                    metalness={0.75}
                    roughness={0.45}
                  />
                </mesh>
              </group>
            ))}
            {/* Алюминиевая Y-pipe */}
            <mesh position={[0.02, 0.09, 0]} rotation={[0, 0, -0.4]}>
              <cylinderGeometry args={[0.024, 0.024, 0.22, 10]} />
              <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.14} />
            </mesh>
          </group>
        </group>
      )}

      {/* 2. РЯДНАЯ ЧЕТВЁРКА SR20DET */}
      {engineId === 'SR20DET' && (
        <group position={[0, 0.07, -0.02]}>
          {/* Компактный алюминиевый блок 4 цил. */}
          <mesh>
            <boxGeometry args={[0.23, 0.2, 0.42]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.78} roughness={0.38} />
          </mesh>
          {/* Ребристая крышка SR20DET */}
          <mesh position={[0, 0.125, 0]}>
            <boxGeometry args={[0.22, 0.055, 0.4]} />
            <meshPhysicalMaterial color="#111827" metalness={0.35} roughness={0.3} clearcoat={0.7} />
          </mesh>
          <mesh position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.17, 0.34]} />
            <meshStandardMaterial map={badgeTex} roughness={0.3} metalness={0.45} />
          </mesh>
          {/* Маслозаливная горловина Nismo */}
          <mesh position={[-0.06, 0.165, 0.14]}>
            <cylinderGeometry args={[0.025, 0.025, 0.022, 14]} />
            <meshStandardMaterial color="#38bdf8" metalness={0.85} roughness={0.22} />
          </mesh>

          {/* 4-раннерный впускной коллектор (+X) */}
          <group position={[0.16, 0.08, 0]}>
            <mesh>
              <cylinderGeometry args={[0.045, 0.045, 0.34, 14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.28} />
            </mesh>
            {[-0.12, -0.04, 0.04, 0.12].map((z, i) => (
              <mesh key={i} position={[-0.06, 0.01, z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.018, 0.018, 0.11, 10]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
          </group>

          {/* Равнодлинный коллектор и турбина (-X) */}
          <group position={[-0.2, 0.08, 0]}>
            {[-0.12, -0.04, 0.04, 0.12].map((z, i) => (
              <mesh key={i} position={[0.06, 0.01, z]} rotation={[0, 0, Math.PI / 2.2]}>
                <cylinderGeometry args={[0.016, 0.016, 0.13, 10]} />
                <meshStandardMaterial
                  ref={i === 0 ? manifoldMatRef : undefined}
                  color="#78350f"
                  metalness={0.82}
                  roughness={0.35}
                />
              </mesh>
            ))}
            <group position={[-0.02, 0.03, 0.02]} scale={turboScale}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.068, 0.032, 12, 22]} />
                <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.14} />
              </mesh>
              <mesh position={[0, 0, -0.075]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.062, 0.03, 12, 22]} />
                <meshStandardMaterial ref={turboHot1Ref} color="#78350f" metalness={0.75} roughness={0.45} />
              </mesh>
            </group>
          </group>
        </group>
      )}

      {/* 3. РЯДНЫЕ ШЕСТЁРКИ: 1JZ-GTE / 2JZ-GTE / RB26DETT */}
      {(engineId === '1JZ-GTE' || engineId === '2JZ-GTE' || engineId === 'RB26DETT') && (
        <group position={[0, 0.07, 0]}>
          {/* Чугунный длинный блок 6 цилиндров */}
          <mesh>
            <boxGeometry args={[0.25, 0.22, 0.6]} />
            <meshStandardMaterial color="#334155" metalness={0.76} roughness={0.44} />
          </mesh>

          {/* Две раздельные крышки распредвалов + центральная крышка свечей */}
          {[-0.075, 0.075].map((x, idx) => (
            <mesh key={idx} position={[x, 0.13, -0.01]}>
              <boxGeometry args={[0.088, 0.056, 0.56]} />
              <meshPhysicalMaterial
                color={
                  engineId === 'RB26DETT'
                    ? '#b91c1c'
                    : engineId === '2JZ-GTE'
                    ? '#1e293b'
                    : '#475569'
                }
                metalness={0.42}
                roughness={0.24}
                clearcoat={0.85}
              />
            </mesh>
          ))}

          {/* Центральная планка свечей с табличкой двигателя */}
          <mesh position={[0, 0.138, -0.01]}>
            <boxGeometry args={[0.062, 0.044, 0.54]} />
            <meshStandardMaterial
              color={engineId === '2JZ-GTE' ? '#b91c1c' : '#cbd5e1'}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          <mesh position={[0, 0.163, -0.01]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
            <planeGeometry args={[0.46, 0.095]} />
            <meshStandardMaterial map={badgeTex} roughness={0.28} metalness={0.4} />
          </mesh>

          {/* Открытые разрезные шестерни распредвалов (вращаются на дино!) */}
          <group position={[0, 0.12, 0.285]}>
            <mesh ref={camGearLeftRef} position={[0.068, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.022, 18]} />
              <meshStandardMaterial
                color={engineId === '2JZ-GTE' ? '#ef4444' : '#38bdf8'}
                metalness={0.88}
                roughness={0.2}
              />
            </mesh>
            <mesh ref={camGearRightRef} position={[-0.068, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.022, 18]} />
              <meshStandardMaterial
                color={engineId === '2JZ-GTE' ? '#ef4444' : '#38bdf8'}
                metalness={0.88}
                roughness={0.2}
              />
            </mesh>
            <mesh ref={crankPulleyRef} position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.058, 0.058, 0.024, 18]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.86} roughness={0.24} />
            </mesh>
          </group>

          {/* Сторона впуска (+X): у RB26 6 дросселей ITB, у 1JZ/2JZ кастомный ресивер + топливная рейка */}
          <group position={[0.17, 0.09, 0]}>
            <mesh>
              <cylinderGeometry args={[0.052, 0.052, 0.5, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.88} roughness={0.22} />
            </mesh>
            {[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((z, i) => (
              <group key={i} position={[-0.06, 0.015, z]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.017, 0.017, 0.12, 10]} />
                  <meshStandardMaterial
                    color={engineId === 'RB26DETT' ? '#d4af37' : '#94a3b8'}
                    metalness={0.86}
                    roughness={0.25}
                  />
                </mesh>
              </group>
            ))}
            {/* Анодированная топливная рейка */}
            <mesh position={[-0.05, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.014, 0.014, 0.48, 10]} />
              <meshStandardMaterial color="#f59e0b" metalness={0.85} roughness={0.22} />
            </mesh>
          </group>

          {/* Выпускной коллектор 6-в-1 / Twin-Turbo (-X) */}
          <group position={[-0.17, 0.08, 0]}>
            {[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((z, i) => (
              <mesh key={i} position={[0.04, 0.01, z]} rotation={[0, 0, Math.PI / 2.3]}>
                <cylinderGeometry args={[0.015, 0.015, 0.12, 10]} />
                <meshStandardMaterial
                  ref={i === 0 ? manifoldMatRef : undefined}
                  color="#92400e"
                  metalness={0.84}
                  roughness={0.34}
                />
              </mesh>
            ))}

            {/* У RB26DETT — Twin-Turbo (две турбины), у 1JZ/2JZ — большая верхняя турбина */}
            {engineId === 'RB26DETT' && stage < 4 ? (
              <group position={[-0.05, 0.03, 0]} scale={turboScale * 0.85}>
                {[-0.1, 0.1].map((z, idx) => (
                  <group key={idx} position={[0, 0, z]}>
                    <mesh rotation={[0, 0, Math.PI / 2]}>
                      <torusGeometry args={[0.058, 0.028, 12, 20]} />
                      <meshStandardMaterial color="#e2e8f0" metalness={0.94} roughness={0.12} />
                    </mesh>
                    <mesh position={[0, 0, -0.065]} rotation={[0, 0, Math.PI / 2]}>
                      <torusGeometry args={[0.054, 0.026, 12, 20]} />
                      <meshStandardMaterial
                        ref={idx === 0 ? turboHot1Ref : turboHot2Ref}
                        color="#78350f"
                        metalness={0.75}
                        roughness={0.45}
                      />
                    </mesh>
                  </group>
                ))}
              </group>
            ) : (
              <group position={[-0.06, 0.06, 0.04]} scale={turboScale * 1.08}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.078, 0.036, 14, 24]} />
                  <meshStandardMaterial color="#f1f5f9" metalness={0.95} roughness={0.12} />
                </mesh>
                <mesh position={[0, 0, -0.088]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.072, 0.034, 14, 24]} />
                  <meshStandardMaterial ref={turboHot1Ref} color="#78350f" metalness={0.75} roughness={0.45} />
                </mesh>
                {/* Нулевик ("грибок") на входе турбины */}
                <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.068, 0.05, 0.06, 16]} />
                  <meshStandardMaterial color="#ef4444" roughness={0.75} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      )}

      {/* Полированный пайпинг интеркулера с синими силиконовыми муфтами */}
      <group>
        <mesh position={[-0.24, 0.18, 0.28]} rotation={[Math.PI / 3.8, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.42, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
        </mesh>
        <mesh position={[0.21, 0.18, 0.28]} rotation={[Math.PI / 3.8, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.42, 12]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.95} roughness={0.12} />
        </mesh>
        {/* Силиконовые муфты */}
        {[-0.24, 0.21].map((x, idx) => (
          <mesh key={idx} position={[x, 0.13, 0.36]} rotation={[Math.PI / 3.8, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.07, 12]} />
            <meshStandardMaterial color="#2563eb" roughness={0.35} />
          </mesh>
        ))}
      </group>

      {/* Распорка стаканов (Strut Tower Bar) */}
      <mesh position={[0, 0.28, -0.1]}>
        <boxGeometry args={[bayWidth + 0.04, 0.024, 0.046]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.82} roughness={0.22} />
      </mesh>
    </group>
  );
};
