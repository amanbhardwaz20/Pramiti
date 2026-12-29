import React, { useEffect, useRef } from 'react';
import { useThemeContext } from '../context/ThemeContext';

const THEME_PARTICLES = {
  'noir-solar': ['#FFFFFF', '#D4D4D8', '#FACC15'],
  'obsidian-platinum': ['#A855F7', '#6366F1', '#FFFFFF'],
  'pure-light': ['#4F46E5', '#09090B', '#64748B'],
  'slate-liquid-silver': ['#38BDF8', '#94A3B8', '#F8FAFC'],
  'charcoal-titanium': ['#D4AF37', '#A1A1AA', '#FAFAFA'],
};

/**
 * Minimalist ambient canvas: sparse, quiet micro-particles without
 * generic blurry hero orbs or concentric AI rings.
 */
export default function LivingCanvas({ isGenerating = false, className = '' }) {
  const { activeTheme } = useThemeContext();
  const canvasRef = useRef(null);
  const generatingRef = useRef(isGenerating);
  generatingRef.current = isGenerating;

  const palette = THEME_PARTICLES[activeTheme] || THEME_PARTICLES['noir-solar'];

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

    const count = Math.min(48, Math.max(24, Math.floor((width * height) / 42000)));
    const particles = Array.from({ length: count }, (_, i) => {
      const isAccent = i % 6 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isAccent ? 1.4 : 0.9,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.05 - Math.random() * 0.08,
        alpha: isAccent ? 0.42 : 0.16,
        color: isAccent ? palette[2] : palette[i % 2],
      };
    });

    let rafId = null;

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const speedMult = generatingRef.current ? 2.2 : 1;

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx * speedMult;
          p.y += p.vy * speedMult;
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
          if (p.y < -8) p.y = height + 8;
          if (p.y > height + 8) p.y = -8;
        }
        ctx.globalAlpha = p.alpha;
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
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 w-full h-full pointer-events-none z-0 ${className}`}
      style={{ opacity: 'var(--canvas-opacity, 0.72)' }}
    />
  );
}
