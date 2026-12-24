import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import Lenis from 'lenis';
import {
  ArrowUpRight, Zap, Code2, Cpu, Clock, LogIn, ShieldCheck, Sparkles
} from 'lucide-react';
import LivingCanvas from './LivingCanvas';
import { useChatContext } from '../context/ChatContext';
import {
  MOTION_EASE,
  MOTION_DURATION,
  SPRING_GENTLE,
  VIEWPORT_ONCE,
  fadeSlideUp,
  staggerContainer,
  staggerItem,
  buttonTap,
  cardHover,
} from '../config/motion';

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const chatCtx = useChatContext();
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activePersonaTab, setActivePersonaTab] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 50, y: 30 });
  const lenisRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  // Precision Stroke Preloader
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsLoaded(true), 220);
          return 100;
        }
        return prev + 5;
      });
    }, 22);
    return () => clearInterval(interval);
  }, []);

  // Buttery Lenis Smooth Scroll (respects prefers-reduced-motion)
  useEffect(() => {
    if (!isLoaded) return;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isLoaded]);

  const handleMouseMove = (e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setCursorPos({ x, y });
  };

  const personas = [
    {
      id: 'female_assistant',
      name: 'Female Assistant (Pramiti)',
      role: 'Empathetic Companion & Thinker',
      avatar: '🌸',
      accent: 'from-purple-500/20 via-pink-500/10 to-transparent',
      glow: 'rgba(168, 85, 247, 0.25)',
      border: 'border-purple-500/35',
      quote: '"Dost, let us create something extraordinary today. What is on your mind?"',
      traits: ['Witty Hinglish Tone', 'Empathetic Reasoning', 'Multimodal Vision Analysis']
    },
    {
      id: 'coding_specialist',
      name: 'Coding Specialist',
      role: 'Principal Engineer',
      avatar: '💻',
      accent: 'from-blue-500/20 via-cyan-500/10 to-transparent',
      glow: 'rgba(59, 130, 246, 0.25)',
      border: 'border-blue-500/35',
      quote: '"Clean, modular, production-grade distributed architecture with zero boilerplate."',
      traits: ['Algorithm Optimization', 'Memory Profiling', 'Live Sandbox Execution']
    },
    {
      id: 'general_assistant',
      name: 'General Assistant',
      role: 'Everyday Intelligence',
      avatar: '🤖',
      accent: 'from-amber-500/20 via-orange-500/10 to-transparent',
      glow: 'rgba(245, 158, 11, 0.25)',
      border: 'border-amber-500/35',
      quote: '"Objective, structured insights synthesized across multi-domain knowledge."',
      traits: ['Fact Density', 'Unbiased Logic', 'Instant Retrieval']
    },
    {
      id: 'nobody',
      name: 'Nobody',
      role: 'Sarcastic Intellect',
      avatar: '😏',
      accent: 'from-rose-500/20 via-red-500/10 to-transparent',
      glow: 'rgba(244, 63, 94, 0.25)',
      border: 'border-rose-500/35',
      quote: '"Sure, let me fix that for you before you manage to break it again."',
      traits: ['Dry Sarcasm', 'Sharp Humor', 'Unfiltered Reality']
    },
    {
      id: 'executive_brief',
      name: 'Executive Brief',
      role: 'Decision Strategist',
      avatar: '📊',
      accent: 'from-emerald-500/20 via-teal-500/10 to-transparent',
      glow: 'rgba(16, 185, 129, 0.25)',
      border: 'border-emerald-500/35',
      quote: '"Key Takeaways: 3 actionable strategic levers with zero superfluous prose."',
      traits: ['C-Suite Bullet Points', 'Risk Matrices', 'Actionable Summaries']
    }
  ];

  const handleLaunchWithPersona = (personaId) => {
    const targetPersona = personaId || personas[activePersonaTab].id;
    if (chatCtx && chatCtx.setActivePersona) {
      chatCtx.setActivePersona(targetPersona);
    } else {
      try {
        localStorage.setItem('pramiti_active_persona', targetPersona);
      } catch (_) {}
    }

    if (onGoogleSignIn) {
      setIsSigningIn(true);
      onGoogleSignIn();
    }
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -40 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const chapters = [
    {
      num: '01',
      title: 'Google Gemini 3.6 Flash',
      category: 'Primary Engine',
      desc: 'High-speed multimodal reasoning and vision analysis for complex textual and visual processing.',
      specs: 'Primary Router • Multimodal Vision',
      icon: Zap,
      color: 'text-violet-400',
    },
    {
      num: '02',
      title: 'Groq Llama 3.3 70B Failover',
      category: 'Redundancy',
      desc: 'Automatic sub-second failover execution when primary providers encounter rate limits or transient latency.',
      specs: '280ms TTFT • Instant Fallback',
      icon: Cpu,
      color: 'text-emerald-400',
    },
    {
      num: '03',
      title: '7-Minute Ephemeral Vault',
      category: 'Privacy',
      desc: 'Client-side ephemeral memory safety. Generated media payloads are wiped automatically with URL.revokeObjectURL().',
      specs: 'Zero Persistent Logs • Automatic Cleanup',
      icon: Clock,
      color: 'text-amber-400',
    },
    {
      num: '04',
      title: 'Live Code Sandbox Runner',
      category: 'Developer',
      desc: 'Isolated iframe runtime allowing immediate preview and interactive testing of generated HTML, React, and SVG artifacts.',
      specs: '1-Click Preview • Instant Copy',
      icon: Code2,
      color: 'text-cyan-400',
    }
  ];

  const marqueeItems = (
    <>
      <span className="flex items-center gap-2 text-violet-300">
        <Zap className="w-3.5 h-3.5" /> GEMINI 3.6 FLASH // PRIMARY
      </span>
      <span className="text-white/20">•</span>
      <span className="flex items-center gap-2 text-emerald-300">
        <Cpu className="w-3.5 h-3.5" /> GROQ LLAMA 3.3 70B // FAILOVER
      </span>
      <span className="text-white/20">•</span>
      <span className="flex items-center gap-2 text-amber-300">
        <Clock className="w-3.5 h-3.5" /> 7-MINUTE EPHEMERAL AUTO PURGE
      </span>
      <span className="text-white/20">•</span>
      <span className="flex items-center gap-2 text-cyan-300">
        <Code2 className="w-3.5 h-3.5" /> LIVE CODE SANDBOX
      </span>
      <span className="text-white/20">•</span>
    </>
  );

  return (
    <div
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full bg-[#050507] text-white selection:bg-violet-500/30 selection:text-white relative overflow-x-hidden"
    >
      {/* Precision Astrolabe Preloader with Smooth Exit */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div
            key="preloader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(10px)' }}
            transition={{ duration: 0.5, ease: MOTION_EASE.premium }}
            className="fixed inset-0 bg-[#050507] text-white flex flex-col items-center justify-center z-50 select-none"
          >
            {/* Ambient radial glow behind preloader */}
            <div className="absolute w-72 h-72 rounded-full bg-violet-600/15 blur-[90px] pointer-events-none" />

            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* Outer orbital dashed ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-white/10"
              />
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="56"
                  cy="56"
                  r="44"
                  stroke="rgba(255, 255, 255, 0.08)"
                  strokeWidth="2"
                  fill="transparent"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="44"
                  stroke="url(#preloaderGradient)"
                  strokeWidth="2.5"
                  fill="transparent"
                  strokeDasharray={276.46}
                  strokeDashoffset={276.46 - (276.46 * loadingPercent) / 100}
                  strokeLinecap="round"
                  className="transition-all duration-75 ease-out"
                />
                <defs>
                  <linearGradient id="preloaderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="50%" stopColor="#d4af37" />
                    <stop offset="100%" stopColor="#6366f1" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center font-mono-code">
                <span className="text-lg font-bold text-white tracking-tighter tabular-nums">
                  {loadingPercent}%
                </span>
              </div>
            </div>
            <motion.p
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="text-[11px] font-mono-code uppercase tracking-[0.25em] text-neutral-400 mt-5"
            >
              Initializing Pramiti
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll-Driven Reading Progress Bar */}
      <motion.div
        style={{ scaleX, transformOrigin: '0%' }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-violet-500 via-indigo-400 to-amber-400 z-50 pointer-events-none"
      />

      {/* Ambient Layer 1: Interactive Cursor Spotlight */}
      <div
        className="fixed inset-0 pointer-events-none z-10 transition-opacity duration-500"
        style={{
          background: `radial-gradient(650px circle at ${cursorPos.x}% ${cursorPos.y}%, rgba(139, 92, 246, 0.10), transparent 60%)`,
        }}
      />

      {/* Ambient Layer 2: 3D WebGL Living Canvas Background */}
      <LivingCanvas className="opacity-80" />

      {/* Floating Glass Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={isLoaded ? { y: 0, opacity: 1 } : { y: -20, opacity: 0 }}
        transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE.premium }}
        className="fixed top-0 left-0 right-0 h-16 px-6 sm:px-12 flex items-center justify-between z-40 bg-[#050507]/70 backdrop-blur-xl border-b border-white/[0.06]"
      >
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: 6, scale: 1.05 }}
            transition={{ duration: 0.2, ease: MOTION_EASE.premium }}
            className="w-8 h-8 rounded-xl overflow-hidden shadow-lg border border-white/10 p-0.5 bg-neutral-900 flex items-center justify-center"
          >
            <img src="/logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-[10px]" />
          </motion.div>
          <span className="font-mono-code text-xs uppercase tracking-wider font-semibold text-white">
            Pramiti AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono-code text-neutral-400">
          {[
            { id: 'matrix', label: '01. ARCHITECTURE' },
            { id: 'personas', label: '02. PERSONAS' },
            { id: 'privacy', label: '03. PRIVACY' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => scrollToSection(item.id)}
              className="relative py-1 hover:text-white transition-colors cursor-pointer group"
            >
              <span>{item.label}</span>
              <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gradient-to-r from-violet-400 to-amber-300 group-hover:w-full transition-all duration-300 ease-out" />
            </button>
          ))}
        </nav>

        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={buttonTap}
          onClick={() => handleLaunchWithPersona()}
          disabled={isSigningIn}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-xs font-medium text-white transition-colors backdrop-blur-md cursor-pointer flex items-center gap-2 group"
        >
          <span>{isSigningIn ? 'Connecting...' : (isAuthenticated ? 'Enter Workspace' : 'Sign In with Google')}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </motion.button>
      </motion.header>

      {/* Auth Error Toast if any */}
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.25, ease: MOTION_EASE.premium }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-rose-500/20 border border-rose-500 text-rose-200 rounded-xl text-xs font-mono-code shadow-2xl backdrop-blur-md"
          >
            ⚠️ {authError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Monumental Hero Stage */}
      <section className="min-h-screen pt-28 pb-16 px-6 sm:px-12 flex flex-col justify-center items-center text-center relative z-20 max-w-5xl mx-auto">
        <motion.div
          variants={staggerContainer(0.09, 0.08)}
          initial="hidden"
          animate={isLoaded ? 'visible' : 'hidden'}
          className="space-y-6 flex flex-col items-center"
        >
          {/* Ambient Studio Pill */}
          <motion.div
            variants={fadeSlideUp}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-xl text-[11px] font-mono-code text-neutral-300 shadow-lg"
          >
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Creative Intelligence Studio</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </motion.div>

          {/* Editorial Headline */}
          <motion.h1
            variants={fadeSlideUp}
            className="text-4xl sm:text-6xl md:text-7xl font-light text-white tracking-tight leading-[1.08] font-serif-luxury italic max-w-4xl"
          >
            Smart enough to{' '}
            <span className="font-sans not-italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-500">
              help
            </span>
            . Too bored to <span className="text-amber-200">care</span>.
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={fadeSlideUp}
            className="text-sm sm:text-base md:text-lg text-neutral-400 max-w-xl mx-auto font-sans leading-relaxed"
          >
            Coded by Aman Mishra. He apologizes for the attitude.
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            variants={fadeSlideUp}
            className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
          >
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={buttonTap}
              onClick={() => handleLaunchWithPersona()}
              disabled={isSigningIn}
              className="relative w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 text-white font-medium text-sm flex items-center justify-center gap-2.5 shadow-2xl shadow-violet-600/30 hover:shadow-violet-600/50 transition-shadow cursor-pointer group overflow-hidden"
            >
              {/* Subtle Shimmer Sweep */}
              <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 animate-shimmer pointer-events-none" />
              <span className="relative z-10">{isSigningIn ? 'Authenticating...' : 'Launch Workspace'}</span>
              <ArrowUpRight className="relative z-10 w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={buttonTap}
              onClick={() => scrollToSection('personas')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-neutral-300 hover:text-white font-mono-code text-xs transition-colors cursor-pointer"
            >
              Explore Personas ↓
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Seamless Dual-Track Live Status Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: MOTION_DURATION.slow, delay: 0.45, ease: MOTION_EASE.premium }}
          className="mt-20 w-full py-3.5 border-y border-white/[0.06] bg-black/40 backdrop-blur-xl overflow-hidden relative"
        >
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#050507] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#050507] to-transparent z-10 pointer-events-none" />
          <div className="animate-marquee font-mono-code text-xs text-neutral-400">
            <div className="flex items-center gap-10 whitespace-nowrap pr-10">{marqueeItems}</div>
            <div className="flex items-center gap-10 whitespace-nowrap pr-10" aria-hidden="true">{marqueeItems}</div>
          </div>
        </motion.div>
      </section>

      {/* Numbered Capabilities Matrix */}
      <section id="matrix" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeSlideUp}
          className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
        >
          <div>
            <div className="text-xs font-mono-code text-violet-400 uppercase tracking-widest mb-1">
              [ 01 // CAPABILITIES ]
            </div>
            <h2 className="text-2xl sm:text-4xl font-light font-serif-luxury italic text-white">
              System Architecture
            </h2>
          </div>
          <p className="text-neutral-400 text-xs sm:text-sm font-sans max-w-sm">
            High performance, multi-model redundancy, and strict ephemeral data safety.
          </p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={staggerContainer(0.06, 0.05)}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {chapters.map((ch, idx) => {
            const IconComp = ch.icon;
            return (
              <motion.div
                key={idx}
                variants={staggerItem}
                whileHover={cardHover}
                className="group p-6 rounded-3xl bg-[#0a0a0f]/80 border border-white/10 hover:border-violet-500/40 backdrop-blur-2xl transition-colors relative overflow-hidden"
              >
                {/* Secondary hover glow layer */}
                <div className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-violet-500/10 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

                <div className="flex items-start justify-between mb-4 relative z-10">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-serif-luxury italic text-neutral-400 group-hover:text-white transition-colors">
                      {ch.num}
                    </span>
                    <div className="w-7 h-7 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-200">
                      <IconComp className={`w-3.5 h-3.5 ${ch.color}`} />
                    </div>
                  </div>
                  <span className="text-[10px] font-mono-code uppercase px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-violet-300">
                    {ch.category}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-medium text-white mb-2 tracking-tight relative z-10">
                  {ch.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-sans mb-4 relative z-10">
                  {ch.desc}
                </p>

                <div className="pt-3 border-t border-white/5 text-[10px] font-mono-code text-neutral-400 relative z-10 flex items-center justify-between">
                  <span>{ch.specs}</span>
                  <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-70 group-hover:translate-x-0 transition-all duration-200" />
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Interactive Persona Section */}
      <section id="personas" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeSlideUp}
          className="text-center max-w-xl mx-auto mb-12 space-y-2"
        >
          <div className="text-xs font-mono-code text-amber-400 uppercase tracking-widest">
            [ 02 // PERSONAS ]
          </div>
          <h2 className="text-2xl sm:text-4xl font-light font-serif-luxury italic text-white">
            Conversational Personas
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm font-sans">
            Tailor the AI tone to your task. Featuring Female Assistant (Pramiti), Coding Specialist, and more.
          </p>
        </motion.div>

        {/* Persona Selectors Tabs with Shared layoutId Highlight */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
          {personas.map((p, idx) => {
            const isSelected = activePersonaTab === idx;
            return (
              <motion.button
                key={p.id}
                whileTap={buttonTap}
                onClick={() => {
                  setActivePersonaTab(idx);
                  if (chatCtx && chatCtx.setActivePersona) {
                    chatCtx.setActivePersona(p.id);
                  }
                }}
                className={`relative p-3 rounded-2xl border text-left transition-colors cursor-pointer overflow-hidden ${
                  isSelected
                    ? 'border-violet-500/50 text-white'
                    : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/5 text-neutral-400 hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="landingPersonaPill"
                    transition={SPRING_GENTLE}
                    className="absolute inset-0 bg-violet-600/15 shadow-lg shadow-violet-500/20 rounded-2xl pointer-events-none"
                  />
                )}
                <div className="relative z-10 text-xl mb-1.5">{p.avatar}</div>
                <div className="relative z-10 text-xs font-bold truncate">{p.name}</div>
                <div className="relative z-10 text-[10px] text-neutral-400 truncate">{p.role}</div>
              </motion.button>
            );
          })}
        </div>

        {/* Highlighted Persona Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePersonaTab}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
            className={`p-6 sm:p-10 rounded-3xl bg-gradient-to-br ${personas[activePersonaTab].accent} bg-[#09090e]/95 border ${personas[activePersonaTab].border} backdrop-blur-2xl shadow-2xl relative overflow-hidden`}
          >
            {/* Ambient persona aura */}
            <div
              className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-60"
              style={{ background: personas[activePersonaTab].glow }}
            />

            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3 max-w-lg">
                <div className="flex items-center gap-3">
                  <motion.span
                    initial={{ scale: 0.8, rotate: -8 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ duration: 0.35, ease: MOTION_EASE.pop }}
                    className="text-3xl"
                  >
                    {personas[activePersonaTab].avatar}
                  </motion.span>
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {personas[activePersonaTab].name}
                    </h3>
                    <p className="text-xs font-mono-code text-violet-300">
                      {personas[activePersonaTab].role}
                    </p>
                  </div>
                </div>

                <blockquote className="text-base sm:text-lg font-serif-luxury italic text-white/90 leading-snug">
                  {personas[activePersonaTab].quote}
                </blockquote>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {personas[activePersonaTab].traits.map((trait, tIdx) => (
                    <motion.span
                      key={tIdx}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25, delay: 0.06 * tIdx, ease: MOTION_EASE.premium }}
                      className="px-2.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-neutral-200 font-mono-code"
                    >
                      {trait}
                    </motion.span>
                  ))}
                </div>
              </div>

              <div className="w-full md:w-auto shrink-0">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={buttonTap}
                  onClick={() => handleLaunchWithPersona(personas[activePersonaTab].id)}
                  disabled={isSigningIn}
                  className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-white text-black font-medium text-xs uppercase tracking-wider hover:bg-neutral-200 transition-colors shadow-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogIn className="w-3.5 h-3.5 text-black" />
                  <span>Start with this Persona</span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Privacy Section */}
      <section id="privacy" className="py-20 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          variants={fadeSlideUp}
          className="p-8 rounded-3xl bg-[#0a0a0f]/80 border border-white/10 backdrop-blur-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8 relative overflow-hidden"
        >
          <div className="space-y-2 max-w-2xl relative z-10">
            <div className="text-xs font-mono-code text-emerald-400 uppercase tracking-widest flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>[ 03 // PRIVACY & EPHEMERAL MEMORY ]</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif-luxury italic text-white">
              7-Minute In-Memory Auto-Purge
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 font-sans leading-relaxed">
              Generated images and media payloads are held strictly in temporary client-side memory. After 7 minutes or upon closing the session, memory blobs are automatically purged via <code className="text-violet-300 font-mono-code">URL.revokeObjectURL()</code>.
            </p>
          </div>

          {/* Ephemeral Vault Orbital Indicator */}
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center self-center md:self-auto">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border border-dashed border-emerald-500/35"
            />
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-2 rounded-full bg-emerald-500/10 border border-emerald-500/25"
            />
            <div className="text-center font-mono-code relative z-10">
              <div className="text-sm font-bold text-emerald-400">7m</div>
              <div className="text-[9px] uppercase tracking-wider text-neutral-400">Purge</div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Clean Studio Footer */}
      <footer className="py-12 px-6 sm:px-12 border-t border-white/10 bg-black/60 backdrop-blur-2xl relative z-20">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-lg overflow-hidden border border-white/10 p-0.5 bg-neutral-900 flex items-center justify-center">
              <img src="/logo.png" alt="Pramiti Logo" className="w-full h-full object-cover rounded-md" />
            </div>
            <div>
              <div className="font-mono-code text-xs uppercase tracking-widest text-white">
                PRAMITI AI
              </div>
              <p className="text-xs text-neutral-400 font-serif-luxury italic">
                Autonomous intelligence with an attitude. Designed with precision.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
