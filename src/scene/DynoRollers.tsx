import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { liveDyno } from '../store';

function createKnurledRollerTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  for (let i = -128; i < 256; i += 10) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.moveTo(i + 128, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface DynoRollersProps {
  visible: boolean;
  rearAxleZ: number;
}

export const DynoRollers: React.FC<DynoRollersProps> = ({ visible, rearAxleZ }) => {
  const roller1Ref = useRef<THREE.Mesh>(null);
  const roller2Ref = useRef<THREE.Mesh>(null);
  const roller3Ref = useRef<THREE.Mesh>(null);
  const roller4Ref = useRef<THREE.Mesh>(null);
  const fanBladesRef = useRef<THREE.Group>(null);

  const rollerTex = useMemo(() => createKnurledRollerTexture(), []);

  useFrame((_, delta) => {
    if (!visible) return;
    const angle = liveDyno.rollerAngle;
    [roller1Ref, roller2Ref, roller3Ref, roller4Ref].forEach((r) => {
      if (r.current) r.current.rotation.z = angle;
    });
    if (fanBladesRef.current) {
      fanBladesRef.current.rotation.z += delta * 18;
    }
  });

  if (!visible) return null;

  return (
    <group>
      {/* Напольная рама диностенда */}
      <mesh position={[0, 0.015, rearAxleZ]} receiveShadow>
        <boxGeometry args={[2.5, 0.03, 1.35]} />
        <meshStandardMaterial color="#181c24" metalness={0.7} roughness={0.45} />
      </mesh>

      {/* Жёлтые предупреждающие полосы по бокам дино-платформы */}
      {[-1.22, 1.22].map((x, idx) => (
        <mesh key={idx} position={[x, 0.032, rearAxleZ]}>
          <boxGeometry args={[0.06, 0.008, 1.35]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.2} roughness={0.5} />
        </mesh>
      ))}

      {/* Вращающиеся валы (по два под каждое заднее колесо) */}
      {[-0.78, 0.78].map((sideX, sIdx) => (
        <group key={sIdx} position={[sideX, 0.01, rearAxleZ]}>
          <mesh
            ref={sIdx === 0 ? roller1Ref : roller3Ref}
            position={[0, 0, 0.19]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.14, 0.14, 0.62, 24]} />
            <meshStandardMaterial map={rollerTex} metalness={0.86} roughness={0.32} />
          </mesh>
          <mesh
            ref={sIdx === 0 ? roller2Ref : roller4Ref}
            position={[0, 0, -0.19]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <cylinderGeometry args={[0.14, 0.14, 0.62, 24]} />
            <meshStandardMaterial map={rollerTex} metalness={0.86} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Упоры передних колёс */}
      {[-0.76, 0.76].map((x, idx) => (
        <mesh key={idx} position={[x, 0.06, 1.65]} castShadow>
          <boxGeometry args={[0.32, 0.12, 0.2]} />
          <meshStandardMaterial color="#ef4444" roughness={0.5} metalness={0.3} />
        </mesh>
      ))}

      {/* Мобильный вентилятор охлаждения интеркулера спереди */}
      <group position={[0, 0.45, 3.05]}>
        <mesh position={[0, -0.38, 0]} castShadow>
          <boxGeometry args={[0.68, 0.12, 0.42]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.24, 24, 1, true]} />
          <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <group ref={fanBladesRef}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]}>
              <boxGeometry args={[0.08, 0.56, 0.02]} />
              <meshStandardMaterial color="#f59e0b" roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
