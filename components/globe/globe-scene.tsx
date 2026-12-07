"use client";

import { useEffect, useMemo, useRef, type FC } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { Group, MathUtils } from "three";
import { useNormalizedPointer } from "@/hooks/use-normalized-pointer";
import { type GlobeSceneProps } from "@/types/globe-types";
import { DoomMaskMesh } from "@/components/derry/doom-mask";

function Sparks({ compact }: { compact: boolean }) {
  const nodes = useMemo(
    () =>
      Array.from({ length: compact ? 16 : 28 }, (_, index) => ({
        position: [
          (Math.sin(index * 1.83) * 2.7) + (index % 2 ? 0.3 : -0.2),
          Math.cos(index * 1.11) * 2.05,
          -1.4 + (index % 7) * 0.18,
        ] as [number, number, number],
        scale: 0.02 + ((index * 17) % 7) * 0.008,
      })),
    [compact]
  );

  return (
    <group>
      {nodes.map((node, index) => (
        <mesh key={index} position={node.position} scale={node.scale}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color={index % 3 === 0 ? '#d8ffe9' : '#65d194'} transparent opacity={0.75} />
        </mesh>
      ))}
    </group>
  );
}

function EnergyRings({ compact }: { compact: boolean }) {
  const rings = useMemo(() => [
    { rotation: [Math.PI / 2.45, 0.25, 0.22], radius: compact ? 1.34 : 1.56 },
    { rotation: [Math.PI / 2, -0.6, -0.18], radius: compact ? 1.58 : 1.92 },
    { rotation: [Math.PI / 1.7, 0.15, 0.55], radius: compact ? 1.82 : 2.22 },
  ] as { rotation: ThreeElements['group']['rotation']; radius: number }[], [compact]);

  return (
    <group>
      {rings.map((ring, index) => (
        <mesh key={index} rotation={ring.rotation}>
          <torusGeometry args={[ring.radius, 0.012, 12, 96]} />
          <meshBasicMaterial color={index === 1 ? '#d5f3df' : '#68d99d'} transparent opacity={0.7 - index * 0.12} />
        </mesh>
      ))}
    </group>
  );
}

export const GlobeScene: FC<GlobeSceneProps> = ({ count: _count, paused, compact }) => {
  const root = useRef<Group>(null);
  const rings = useRef<Group>(null);
  const pointer = useNormalizedPointer();
  const scrollY = useRef(0);

  useEffect(() => {
    const sync = () => {
      scrollY.current = window.scrollY;
    };

    sync();
    window.addEventListener('scroll', sync, { passive: true });
    return () => window.removeEventListener('scroll', sync);
  }, []);

  useFrame((state, delta) => {
    if (!root.current) return;

    const step = Math.min(delta, 0.05);
    const time = state.clock.getElapsedTime();
    const xBase = compact ? 0.0 : 1.85;
    const yBase = compact ? -0.6 : -0.08;
    const zBase = compact ? 0.2 : 0;

    const bob = paused ? 0 : Math.sin(time * 0.88) * 0.12;
    const drift = paused ? 0 : Math.sin(time * 0.36) * 0.14;

    const targetX = xBase + (paused ? 0 : pointer.current.x * 0.38);
    const targetY = yBase + (paused ? 0 : pointer.current.y * 0.22) + bob;
    const targetZ = zBase + drift;
    const targetYaw = (compact ? -0.08 : -0.44) + (paused ? 0 : pointer.current.x * 0.18) + scrollY.current * 0.00008;
    const targetPitch = 0.16 + (paused ? 0 : pointer.current.y * 0.16);
    const targetRoll = paused ? 0 : Math.sin(time * 0.55) * 0.035;

    root.current.position.x = MathUtils.damp(root.current.position.x, targetX, 3.2, step);
    root.current.position.y = MathUtils.damp(root.current.position.y, targetY, 3.2, step);
    root.current.position.z = MathUtils.damp(root.current.position.z, targetZ, 2.7, step);
    root.current.rotation.y = MathUtils.damp(root.current.rotation.y, targetYaw, 2.9, step);
    root.current.rotation.x = MathUtils.damp(root.current.rotation.x, targetPitch, 2.9, step);
    root.current.rotation.z = MathUtils.damp(root.current.rotation.z, targetRoll, 2.4, step);

    const targetScale = compact ? 1.18 : 1.62;
    root.current.scale.setScalar(MathUtils.damp(root.current.scale.x || targetScale, targetScale, 4, step));

    if (rings.current && !paused) {
      rings.current.rotation.y += step * 0.12;
      rings.current.rotation.x += step * 0.03;
    }
  });

  return (
    <>
      <fog attach="fog" args={['#07100d', 6.8, 18]} />
      <ambientLight intensity={1.25} color="#eaf5ef" />
      <directionalLight position={[4, 5, 4]} intensity={3.2} color="#e8fff2" />
      <pointLight position={[0, 2.4, 4.5]} intensity={19} distance={12} color="#ffe7a9" />
      <pointLight position={[-3.6, -0.5, 2.2]} intensity={16} distance={14} color="#2bdb83" />
      <spotLight position={[2.5, 2.8, 5.4]} intensity={34} angle={0.38} penumbra={0.9} color="#a1ffd0" />

      <group ref={root}>
        <group ref={rings}>
          <EnergyRings compact={compact} />
          <Sparks compact={compact} />
        </group>

        <DoomMaskMesh targetSize={compact ? 2.5 : 3.1} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.15, 0]}>
          <circleGeometry args={[compact ? 1.35 : 1.6, 60]} />
          <meshBasicMaterial color="#2ff59d" transparent opacity={0.08} />
        </mesh>
      </group>
    </>
  );
};
