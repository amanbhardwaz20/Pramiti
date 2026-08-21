import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useThemeContext } from '../context/ThemeContext';

// Ethereal Stardust Particle Mesh with dynamic color palette per theme
function CosmicParticleField({ count = 380, isGenerating = false, theme = 'obsidian-platinum' }) {
  const pointsRef = useRef();

  const [points, colors] = useMemo(() => {
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);

    // Color palettes per theme
    let colorA, colorB, colorC;
    if (theme === 'pure-light') {
      // High contrast on pure white canvas: rich indigo, royal violet, and amber
      colorA = new THREE.Color('#4f46e5');
      colorB = new THREE.Color('#7c3aed');
      colorC = new THREE.Color('#d97706');
    } else if (theme === 'slate-liquid-silver') {
      colorA = new THREE.Color('#38bdf8');
      colorB = new THREE.Color('#818cf8');
      colorC = new THREE.Color('#94a3b8');
    } else if (theme === 'charcoal-titanium') {
      colorA = new THREE.Color('#d4af37');
      colorB = new THREE.Color('#f59e0b');
      colorC = new THREE.Color('#a1a1aa');
    } else {
      // Obsidian Platinum
      colorA = new THREE.Color('#a855f7');
      colorB = new THREE.Color('#6366f1');
      colorC = new THREE.Color('#f59e0b');
    }

    for (let i = 0; i < count; i++) {
      const theta = THREE.MathUtils.randFloatSpread(360);
      const phi = THREE.MathUtils.randFloatSpread(360);
      const distance = 4 + Math.random() * 9;
      p[i * 3] = distance * Math.sin(theta) * Math.cos(phi);
      p[i * 3 + 1] = distance * Math.sin(theta) * Math.sin(phi);
      p[i * 3 + 2] = distance * Math.cos(theta);

      const mixed = Math.random() < 0.4 ? colorA : Math.random() < 0.7 ? colorB : colorC;
      c[i * 3] = mixed.r;
      c[i * 3 + 1] = mixed.g;
      c[i * 3 + 2] = mixed.b;
    }
    return [p, c];
  }, [count, theme]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const speed = isGenerating ? 0.08 : 0.02;

    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * speed;
      pointsRef.current.rotation.x = Math.sin(time * speed * 0.5) * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={points.length / 3}
          array={points}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={theme === 'pure-light' ? 0.075 : 0.055}
        vertexColors
        transparent
        opacity={theme === 'pure-light' ? 0.85 : 0.65}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

// Delicate Celestial Rings
function CelestialRings({ isGenerating = false, theme = 'obsidian-platinum' }) {
  const ring1 = useRef();
  const ring2 = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const speed = isGenerating ? 0.4 : 0.1;

    if (ring1.current) {
      ring1.current.rotation.z = -time * speed * 0.5;
      ring1.current.rotation.x = Math.PI / 4 + Math.sin(time * 0.2) * 0.1;
    }
    if (ring2.current) {
      ring2.current.rotation.y = time * speed * 0.6;
      ring2.current.rotation.z = -Math.PI / 6 + Math.cos(time * 0.25) * 0.1;
    }
  });

  const ringColor = theme === 'charcoal-titanium' 
    ? '#d4af37' 
    : theme === 'slate-liquid-silver' 
    ? '#38bdf8' 
    : theme === 'pure-light' 
    ? '#6366f1' 
    : '#8b5cf6';

  return (
    <group position={[0, 0, -2]}>
      <group ref={ring1}>
        <mesh>
          <torusGeometry args={[4.2, theme === 'pure-light' ? 0.014 : 0.008, 16, 120]} />
          <meshBasicMaterial
            color={ringColor}
            transparent
            opacity={theme === 'pure-light' ? 0.45 : 0.3}
          />
        </mesh>
      </group>

      <group ref={ring2}>
        <mesh>
          <torusGeometry args={[5.0, theme === 'pure-light' ? 0.012 : 0.006, 16, 120]} />
          <meshBasicMaterial
            color={ringColor}
            transparent
            opacity={theme === 'pure-light' ? 0.35 : 0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function LivingCanvas({ isGenerating = false, className = '' }) {
  const { activeTheme } = useThemeContext();

  return (
    <div className={`absolute inset-0 pointer-events-none z-0 transition-opacity duration-700 ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <CosmicParticleField count={320} isGenerating={isGenerating} theme={activeTheme} />
        <CelestialRings isGenerating={isGenerating} theme={activeTheme} />
      </Canvas>
    </div>
  );
}
