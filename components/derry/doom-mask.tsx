'use client';

import { useLoader } from '@react-three/fiber';
import { useMemo } from 'react';
import { BufferGeometry, Vector3 } from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

interface DoomMaskMeshProps {
  targetSize?: number;
  accent?: string;
  metal?: string;
  glowOpacity?: number;
}

export function DoomMaskMesh({
  targetSize = 3,
  accent = '#7ef0b6',
  metal = '#c5ccd1',
  glowOpacity = 0.08,
}: DoomMaskMeshProps) {
  const sourceGeometry = useLoader(STLLoader, '/models/doom-mask.stl') as BufferGeometry;

  const normalized = useMemo(() => {
    const geometry = sourceGeometry.clone();
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();

    const box = geometry.boundingBox;
    const center = new Vector3();
    const size = new Vector3();

    if (box) {
      box.getCenter(center);
      box.getSize(size);
      geometry.translate(-center.x, -center.y, -center.z);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      return {
        geometry,
        scale: targetSize / maxDim,
      };
    }

    return { geometry, scale: 1 };
  }, [sourceGeometry, targetSize]);

  return (
    <group rotation={[-Math.PI / 2, Math.PI, 0]}>
      <mesh geometry={normalized.geometry} scale={normalized.scale} castShadow receiveShadow>
        <meshStandardMaterial color={metal} metalness={0.92} roughness={0.24} envMapIntensity={1.15} />
      </mesh>
      <mesh geometry={normalized.geometry} scale={normalized.scale * 1.012}>
        <meshBasicMaterial color={accent} transparent opacity={glowOpacity} />
      </mesh>
    </group>
  );
}
