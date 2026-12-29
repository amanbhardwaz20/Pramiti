import React, { useEffect, useRef } from 'react';
import { useThemeContext } from '../context/ThemeContext';

const THEME_PALETTES = {
  'noir-solar': {
    particles: ['#FFFFFF', '#D4D4D8', '#FACC15', '#EAB308'],
    yellowWeight: 0.24,
    ringPrimary: 'rgba(250, 204, 21, 0.16)',
    ringSecondary: 'rgba(255, 255, 255, 0.07)',
    aura: 'radial-gradient(circle at 50% 24%, rgba(250, 204, 21, 0.07), transparent 56%)',
  },
  'obsidian-platinum': {
    particles: ['#A855F7', '#6366F1', '#F59E0B', '#FFFFFF'],
    yellowWeight: 0.2,
    ringPrimary: 'rgba(139, 92, 246, 0.16)',
    ringSecondary: 'rgba(255, 255, 255, 0.06)',
    aura: 'radial-gradient(circle at 50% 25%, rgba(139, 92, 246, 0.08), transparent 58%)',
  },
  'pure-light': {
    particles: ['#4F46E5', '#7C3AED', '#D97706', '#09090B'],
    yellowWeight: 0.2,
    ringPrimary: 'rgba(79, 70, 229, 0.12)',
    ringSecondary: 'rgba(15, 23, 42, 0.06)',
    aura: 'radial-gradient(circle at 50% 25%, rgba(79, 70, 229, 0.06), transparent 58%)',
  },
  'slate-liquid-silver': {
    particles: ['#38BDF8', '#818CF8', '#94A3B8', '#F8FAFC'],
    yellowWeight: 0.25,
    ringPrimary: 'rgba(56, 189, 248, 0.15)',
    ringSecondary: 'rgba(148, 163, 184, 0.08)',
    aura: 'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.07), transparent 58%)',
  },
  'charcoal-titanium': {
    particles: ['#D4AF37', '#F59E0B', '#A1A1AA', '#FAFAFA'],
    yellowWeight: 0.25,
    ringPrimary: 'rgba(212, 175, 55, 0.16)',
    ringSecondary: 'rgba(255, 255, 255, 0.07)',
    aura: 'radial-gradient(circle at 50% 25%, rgba(212, 175, 55, 0.07), transparent 58%)',
  },
};

export default function LivingCanvas({ isGenerating = false, className = '' }) {
  const { activeTheme } = useThemeContext();
  const canvasRef = useRef(null);
  const generatingRef = useRef(isGenerating);
  generatingRef.current = isGenerating;

  const palette = THEME_PALETTES[activeTheme] || THEME_PALETTES['noir-solar'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = Math.min(90, Math.max(45, Math.floor((width * height) / 22000)));
    const particles = Array.from({ length: count }, (_, i) => {
      const colorPool = palette.particles;
      const isAccent = i % 5 === 0;
      const color = isAccent ? colorPool[2] : colorPool[i % 2];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isAccent ? 1.5 + Math.random() * 1.1 : 0.8 + Math.random() * 1.1,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.18 - 0.06,
        alpha: isAccent ? 0.45 + Math.random() * 0.35 : 0.16 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        color,
      };
    });

    let rafId = null;
    let tick = 0;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const speedMult = generatingRef.current ? 2.4 : 1;
      tick += 0.012 * speedMult;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx * speedMult;
          p.y += p.vy * speedMult;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const pulse = prefersReducedMotion ? 1 : 0.78 + 0.22 * Math.sin(tick + p.phase);
        ctx.globalAlpha = p.alpha * pulse;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [palette]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden transition-opacity duration-700 ${className}`}
      style={{ opacity: 'var(--canvas-opacity, 0.78)' }}
    >
      {/* Subtle Architectural Radial Glow */}
      <div className="absolute inset-0" style={{ background: palette.aura }} />

      {/* Delicate Ambient Orbital Hairline Rings */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className="w-[540px] h-[540px] sm:w-[760px] sm:h-[760px] rounded-full border transition-transform duration-1000"
          style={{
            borderColor: palette.ringPrimary,
            transform: isGenerating ? 'scale(1.04) rotate(12deg)' : 'scale(1) rotate(0deg)',
          }}
        />
        <div
          className="absolute w-[380px] h-[380px] sm:w-[560px] sm:h-[560px] rounded-full border transition-transform duration-1000"
          style={{
            borderColor: palette.ringSecondary,
            transform: isGenerating ? 'scale(0.97) rotate(-10deg)' : 'scale(1) rotate(0deg)',
          }}
        />
      </div>

      {/* Lightweight GPU Particle Field */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
