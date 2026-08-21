import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';

// Procedural Interactive Nebula & Rings
function NebulaMesh({ isGenerating = false }) {
  const meshRef = useRef();
  const ringRef1 = useRef();
  const ringRef2 = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const speedMultiplier = isGenerating ? 2.8 : 1.0;

    if (meshRef.current) {
      meshRef.current.rotation.x = time * 0.15 * speedMultiplier;
      meshRef.current.rotation.y = time * 0.22 * speedMultiplier;
    }
    if (ringRef1.current) {
      ringRef1.current.rotation.z = -time * 0.1 * speedMultiplier;
      ringRef1.current.rotation.x = Math.sin(time * 0.3) * 0.4;
    }
    if (ringRef2.current) {
      ringRef2.current.rotation.y = time * 0.12 * speedMultiplier;
      ringRef2.current.rotation.z = Math.cos(time * 0.25) * 0.5;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Central Morphing Core */}
      <Float speed={2} rotationIntensity={1} floatIntensity={1.5}>
        <Sphere ref={meshRef} args={[1.35, 64, 64]} scale={isGenerating ? 1.45 : 1.25}>
          <MeshDistortMaterial
            color={isGenerating ? "#a855f7" : "#6366f1"}
            attach="material"
            distort={isGenerating ? 0.65 : 0.42}
            speed={isGenerating ? 3.5 : 1.8}
            roughness={0.15}
            metalness={0.85}
            wireframe={false}
          />
        </Sphere>
      </Float>

      {/* Orbiting Celestial Armillary Rings */}
      <group ref={ringRef1}>
        <mesh rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[2.5, 0.015, 32, 100]} />
          <meshStandardMaterial
            color="#d4af37"
            emissive="#d4af37"
            emissiveIntensity={isGenerating ? 0.9 : 0.4}
            metalness={0.95}
            roughness={0.1}
          />
        </mesh>
      </group>

      <group ref={ringRef2}>
        <mesh rotation={[-Math.PI / 4, Math.PI / 6, 0]}>
          <torusGeometry args={[3.2, 0.012, 32, 100]} />
          <meshStandardMaterial
            color="#8b5cf6"
            emissive="#8b5cf6"
            emissiveIntensity={isGenerating ? 0.8 : 0.3}
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

// Interactive Cosmic Particles
function ParticleField({ count = 280 }) {
  const points = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = THREE.MathUtils.randFloatSpread(360);
      const phi = THREE.MathUtils.randFloatSpread(360);
      const distance = 3 + Math.random() * 8;
      p[i * 3] = distance * Math.sin(theta) * Math.cos(phi);
      p[i * 3 + 1] = distance * Math.sin(theta) * Math.sin(phi);
      p[i * 3 + 2] = distance * Math.cos(theta);
    }
    return p;
  }, [count]);

  const pointsRef = useRef();

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[points, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        color="#e2e8f0"
        transparent
        opacity={0.65}
        sizeAttenuation
      />
    </points>
  );
}

export default function LivingCanvas({ isGenerating = false, className = "" }) {
  return (
    <div className={`absolute inset-0 pointer-events-none overflow-hidden select-none ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ pointerEvents: 'none' }}
      >
        <ambientLight intensity={0.6} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#c084fc" />
        <pointLight position={[-10, -10, -5]} intensity={1.2} color="#60a5fa" />
        <spotLight position={[0, 8, 4]} intensity={2.0} color="#f59e0b" angle={0.6} penumbra={1} />
        
        <NebulaMesh isGenerating={isGenerating} />
        <ParticleField count={220} />
      </Canvas>
      {/* Editorial Grain Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
        }}
      />
    </div>
  );
}
