import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Individual reusable body part mesh that dynamically handles
 * neutral slate coloring vs. animated glowing emission when highlighted.
 */
function BodyPartMesh({ id, geometry, position, rotation, scale, isHighlighted, highlightColor, emissiveIntensity = 0.85 }) {
  const meshRef = useRef();

  // Pulse animation for highlighted parts
  useFrame((state) => {
    if (!meshRef.current) return;
    if (isHighlighted) {
      // Gentle breathing glow
      const pulse = Math.sin(state.clock.elapsedTime * 2.8) * 0.2;
      meshRef.current.material.emissiveIntensity = Math.max(0.4, emissiveIntensity + pulse);
    }
  });

  const materialProps = useMemo(() => {
    if (isHighlighted) {
      return {
        color: highlightColor || '#14b8a6',
        emissive: highlightColor || '#14b8a6',
        emissiveIntensity: emissiveIntensity,
        roughness: 0.25,
        metalness: 0.2,
        wireframe: false
      };
    }
    return {
      color: '#334155', // Neutral dark slate
      emissive: '#000000',
      emissiveIntensity: 0,
      roughness: 0.65,
      metalness: 0.15,
      wireframe: false
    };
  }, [isHighlighted, highlightColor, emissiveIntensity]);

  return (
    <mesh
      ref={meshRef}
      name={id}
      position={position || [0, 0, 0]}
      rotation={rotation || [0, 0, 0]}
      scale={scale || [1, 1, 1]}
      castShadow
      receiveShadow
    >
      {geometry}
      <meshStandardMaterial {...materialProps} />
    </mesh>
  );
}

/**
 * Low-Poly Segmented 3D Human Body Model.
 * Displays each anatomical part as an individually controllable mesh.
 */
export default function AyurvedicBody3D({ activeMapping }) {
  const highlightedPartsSet = useMemo(() => {
    if (!activeMapping) return new Set();
    if (activeMapping.isWholeBody) {
      return new Set([
        'head', 'neck', 'chest', 'upper_back', 'stomach', 'lower_back', 'pelvis',
        'left_shoulder', 'right_shoulder', 'left_upper_arm', 'right_upper_arm',
        'left_elbow', 'right_elbow', 'left_forearm', 'right_forearm',
        'left_hand', 'right_hand', 'left_hip', 'right_hip',
        'left_thigh', 'right_thigh', 'left_knee', 'right_knee',
        'left_shin', 'right_shin', 'left_foot', 'right_foot'
      ]);
    }
    return new Set(activeMapping.highlightedParts || []);
  }, [activeMapping]);

  const highlightColor = activeMapping?.highlightColor || '#14b8a6';
  const emissiveIntensity = activeMapping?.emissiveIntensity || 0.85;

  const isHighlighted = (partId) => highlightedPartsSet.has(partId);

  return (
    <group position={[0, -0.2, 0]}>
      {/* ================= HEAD & NECK ================= */}
      <BodyPartMesh
        id="head"
        geometry={<sphereGeometry args={[0.18, 32, 24]} />}
        position={[0, 1.62, 0]}
        scale={[0.95, 1.15, 1.05]}
        isHighlighted={isHighlighted('head')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      <BodyPartMesh
        id="neck"
        geometry={<cylinderGeometry args={[0.08, 0.095, 0.14, 20]} />}
        position={[0, 1.41, 0]}
        isHighlighted={isHighlighted('neck')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* ================= TORSO & BACK ================= */}
      {/* Chest / Thorax (Lungs, Heart) */}
      <BodyPartMesh
        id="chest"
        geometry={<cylinderGeometry args={[0.26, 0.23, 0.34, 24]} />}
        position={[0, 1.17, 0.01]}
        scale={[1.1, 1, 0.85]}
        isHighlighted={isHighlighted('chest')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Upper Back (Dorsal Spine) */}
      <BodyPartMesh
        id="upper_back"
        geometry={<boxGeometry args={[0.26, 0.30, 0.04]} />}
        position={[0, 1.17, -0.10]}
        isHighlighted={isHighlighted('upper_back')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Stomach / Epigastrium (Digestive Fire, Liver) */}
      <BodyPartMesh
        id="stomach"
        geometry={<cylinderGeometry args={[0.22, 0.21, 0.28, 24]} />}
        position={[0, 0.87, 0.01]}
        scale={[1.05, 1, 0.88]}
        isHighlighted={isHighlighted('stomach')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Lower Back / Lumbar */}
      <BodyPartMesh
        id="lower_back"
        geometry={<boxGeometry args={[0.22, 0.25, 0.04]} />}
        position={[0, 0.87, -0.09]}
        isHighlighted={isHighlighted('lower_back')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Pelvis / Lower Intestines (Pakwashaya) */}
      <BodyPartMesh
        id="pelvis"
        geometry={<cylinderGeometry args={[0.21, 0.18, 0.24, 24]} />}
        position={[0, 0.62, 0]}
        scale={[1.1, 1, 0.9]}
        isHighlighted={isHighlighted('pelvis')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* ================= UPPER LIMBS & JOINTS ================= */}
      {/* Shoulder Joints */}
      <BodyPartMesh
        id="left_shoulder"
        geometry={<sphereGeometry args={[0.09, 20, 16]} />}
        position={[-0.34, 1.25, 0]}
        isHighlighted={isHighlighted('left_shoulder')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_shoulder"
        geometry={<sphereGeometry args={[0.09, 20, 16]} />}
        position={[0.34, 1.25, 0]}
        isHighlighted={isHighlighted('right_shoulder')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Upper Arms */}
      <BodyPartMesh
        id="left_upper_arm"
        geometry={<cylinderGeometry args={[0.065, 0.06, 0.32, 16]} />}
        position={[-0.41, 1.03, 0]}
        rotation={[0, 0, 0.18]}
        isHighlighted={isHighlighted('left_upper_arm')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_upper_arm"
        geometry={<cylinderGeometry args={[0.065, 0.06, 0.32, 16]} />}
        position={[0.41, 1.03, 0]}
        rotation={[0, 0, -0.18]}
        isHighlighted={isHighlighted('right_upper_arm')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Elbow Joints */}
      <BodyPartMesh
        id="left_elbow"
        geometry={<sphereGeometry args={[0.075, 18, 14]} />}
        position={[-0.47, 0.82, 0]}
        isHighlighted={isHighlighted('left_elbow')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_elbow"
        geometry={<sphereGeometry args={[0.075, 18, 14]} />}
        position={[0.47, 0.82, 0]}
        isHighlighted={isHighlighted('right_elbow')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Forearms */}
      <BodyPartMesh
        id="left_forearm"
        geometry={<cylinderGeometry args={[0.058, 0.05, 0.30, 16]} />}
        position={[-0.51, 0.60, 0]}
        rotation={[0, 0, 0.12]}
        isHighlighted={isHighlighted('left_forearm')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_forearm"
        geometry={<cylinderGeometry args={[0.058, 0.05, 0.30, 16]} />}
        position={[0.51, 0.60, 0]}
        rotation={[0, 0, -0.12]}
        isHighlighted={isHighlighted('right_forearm')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Hands */}
      <BodyPartMesh
        id="left_hand"
        geometry={<boxGeometry args={[0.05, 0.12, 0.08]} />}
        position={[-0.54, 0.38, 0]}
        isHighlighted={isHighlighted('left_hand')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_hand"
        geometry={<boxGeometry args={[0.05, 0.12, 0.08]} />}
        position={[0.54, 0.38, 0]}
        isHighlighted={isHighlighted('right_hand')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* ================= LOWER LIMBS & JOINTS ================= */}
      {/* Hip Joints */}
      <BodyPartMesh
        id="left_hip"
        geometry={<sphereGeometry args={[0.09, 18, 14]} />}
        position={[-0.15, 0.49, 0]}
        isHighlighted={isHighlighted('left_hip')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_hip"
        geometry={<sphereGeometry args={[0.09, 18, 14]} />}
        position={[0.15, 0.49, 0]}
        isHighlighted={isHighlighted('right_hip')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Thighs */}
      <BodyPartMesh
        id="left_thigh"
        geometry={<cylinderGeometry args={[0.095, 0.08, 0.46, 20]} />}
        position={[-0.16, 0.22, 0]}
        rotation={[0, 0, -0.04]}
        isHighlighted={isHighlighted('left_thigh')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_thigh"
        geometry={<cylinderGeometry args={[0.095, 0.08, 0.46, 20]} />}
        position={[0.16, 0.22, 0]}
        rotation={[0, 0, 0.04]}
        isHighlighted={isHighlighted('right_thigh')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Knee Joints */}
      <BodyPartMesh
        id="left_knee"
        geometry={<sphereGeometry args={[0.08, 18, 14]} />}
        position={[-0.16, -0.05, 0.01]}
        isHighlighted={isHighlighted('left_knee')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_knee"
        geometry={<sphereGeometry args={[0.08, 18, 14]} />}
        position={[0.16, -0.05, 0.01]}
        isHighlighted={isHighlighted('right_knee')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Shins / Lower Legs */}
      <BodyPartMesh
        id="left_shin"
        geometry={<cylinderGeometry args={[0.075, 0.06, 0.44, 20]} />}
        position={[-0.16, -0.32, 0]}
        isHighlighted={isHighlighted('left_shin')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_shin"
        geometry={<cylinderGeometry args={[0.075, 0.06, 0.44, 20]} />}
        position={[0.16, -0.32, 0]}
        isHighlighted={isHighlighted('right_shin')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Feet */}
      <BodyPartMesh
        id="left_foot"
        geometry={<boxGeometry args={[0.09, 0.08, 0.20]} />}
        position={[-0.16, -0.58, 0.06]}
        isHighlighted={isHighlighted('left_foot')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />
      <BodyPartMesh
        id="right_foot"
        geometry={<boxGeometry args={[0.09, 0.08, 0.20]} />}
        position={[0.16, -0.58, 0.06]}
        isHighlighted={isHighlighted('right_foot')}
        highlightColor={highlightColor}
        emissiveIntensity={emissiveIntensity}
      />

      {/* Ground Pedestal / Ambient Disc */}
      <mesh position={[0, -0.63, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.3, 0.7, 32]} />
        <meshBasicMaterial color={highlightColor} transparent opacity={0.15} />
      </mesh>
    </group>
  );
}
