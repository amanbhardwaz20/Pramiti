import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * ArmillarySphere Component
 * Renders an ancient multi-axis celestial astrolabe with 4 nested metallic rings and a glowing core.
 */
function ArmillarySphere() {
  const groupRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const ring3Ref = useRef();
  const ring4Ref = useRef();
  const coreRef = useRef();

  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();

    // Independent multi-axis rotation speeds for each ring
    if (ring1Ref.current) ring1Ref.current.rotation.x += delta * 0.25;
    if (ring2Ref.current) ring2Ref.current.rotation.y += delta * 0.35;
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z += delta * 0.45;
      ring3Ref.current.rotation.x += delta * 0.15;
    }
    if (ring4Ref.current) {
      ring4Ref.current.rotation.x += delta * 0.55;
      ring4Ref.current.rotation.y += delta * 0.25;
    }

    // Gentle pulsating core scale & brightness
    if (coreRef.current) {
      const pulse = 1 + Math.sin(time * 2) * 0.08;
      coreRef.current.scale.set(pulse, pulse, pulse);
    }

    // Mouse parallax tracking: subtle spring-interpolated group tilt towards cursor
    if (groupRef.current) {
      const targetX = state.pointer.y * 0.35;
      const targetY = state.pointer.x * 0.35;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, 0.05);
    }
  });

  return (
    <group ref={groupRef} scale={[0.86, 0.86, 0.86]}>
      {/* Outer Ring 1 - Major Ecliptic Meridian Ring */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.0, 0.036, 32, 100]} />
        <meshPhysicalMaterial
          color="#52525b"
          metalness={0.88}
          roughness={0.2}
          clearcoat={0.8}
          clearcoatRoughness={0.1}
          reflectivity={0.9}
        />
      </mesh>

      {/* Ring 2 - Equinoctial Celestial Ring */}
      <mesh ref={ring2Ref} rotation={[Math.PI / 4, 0, 0]}>
        <torusGeometry args={[1.6, 0.032, 32, 100]} />
        <meshPhysicalMaterial
          color="#71717a"
          metalness={0.85}
          roughness={0.22}
          clearcoat={0.7}
          clearcoatRoughness={0.12}
          reflectivity={0.8}
        />
      </mesh>

      {/* Ring 3 - Solstitial Armillary Band */}
      <mesh ref={ring3Ref} rotation={[0, Math.PI / 3, Math.PI / 6]}>
        <torusGeometry args={[1.2, 0.028, 32, 100]} />
        <meshPhysicalMaterial
          color="#52525b"
          metalness={0.9}
          roughness={0.18}
          clearcoat={0.85}
          clearcoatRoughness={0.08}
          reflectivity={0.95}
        />
      </mesh>

      {/* Ring 4 - Inner Precision Ring */}
      <mesh ref={ring4Ref} rotation={[Math.PI / 6, Math.PI / 4, 0]}>
        <torusGeometry args={[0.8, 0.024, 32, 100]} />
        <meshPhysicalMaterial
          color="#a1a1aa"
          metalness={0.82}
          roughness={0.25}
          clearcoat={0.6}
          clearcoatRoughness={0.15}
          reflectivity={0.75}
        />
      </mesh>

      {/* Central Ethereal Core Sphere */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={1.4}
          roughness={0.25}
          metalness={0.5}
        />
      </mesh>
    </group>
  );
}

/**
 * WebGL Capability Check Helper
 */
function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
  } catch (e) {
    return false;
  }
}

/**
 * CelestialAstrolabe Component
 * Renders the standalone 3D interactive armillary sphere floating directly without cards, text, or border frames.
 */
export default function CelestialAstrolabe() {
  const [hasWebGL, setHasWebGL] = useState(true);

  useEffect(() => {
    setHasWebGL(isWebGLAvailable());
  }, []);

  if (!hasWebGL) return null;

  return (
    <div className="w-full max-w-3xl h-[330px] sm:h-[380px] relative select-none flex items-center justify-center my-2">
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[6, 8, 6]} intensity={2.4} color="#ffffff" />
          <directionalLight position={[-6, -6, -4]} intensity={0.8} color="#475569" />
          <pointLight position={[0, 0, 3]} intensity={1.6} color="#f59e0b" />

          <ArmillarySphere />
        </Suspense>
      </Canvas>
    </div>
  );
}
