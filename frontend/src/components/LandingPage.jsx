import React, { useState, useEffect, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import LivingCanvas from './LivingCanvas';
import PramitiLogo from './PramitiLogo';
import { useChatContext } from '../context/ChatContext';
import {
  MOTION_EASE,
  MOTION_DURATION,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  buttonTap
} from '../config/motion';

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const chatCtx = useChatContext();
  const scrollContainerRef = useRef(null);
  const archSectionRef = useRef(null);
  const personaSectionRef = useRef(null);

  const [loadingPercent, setLoadingPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activePersonaTab, setActivePersonaTab] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Root scrollport timeline
  const { scrollYProgress } = useScroll({ container: scrollContainerRef });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001
  });

  // Section-targeted scroll timelines for rich scrollytelling
  const { scrollYProgress: archProgress } = useScroll({
    target: archSectionRef,
    container: scrollContainerRef,
    offset: ['start end', 'end start']
  });
  const { scrollYProgress: personaProgress } = useScroll({
    target: personaSectionRef,
    container: scrollContainerRef,
    offset: ['start end', 'center center']
  });

  // Hero scroll parallax & kinetic band transforms
  const heroY = useTransform(smoothProgress, [0, 0.38], [0, -90]);
  const heroScale = useTransform(smoothProgress, [0, 0.38], [1, 0.96]);
  const heroOpacity = useTransform(smoothProgress, [0, 0.3], [1, 0.15]);

  const bandPrimaryX = useTransform(smoothProgress, [0, 1], ['4%', '-36%']);
  const bandSecondaryX = useTransform(smoothProgress, [0, 1], ['-24%', '14%']);

  const archHeaderY = useTransform(archProgress, [0, 0.45], [32, 0]);
  const archRuleScale = useTransform(archProgress, [0.05, 0.4], [0.15, 1]);

  const personaStageScale = useTransform(personaProgress, [0, 1], [0.94, 1]);
  const personaStageY = useTransform(personaProgress, [0, 1], [40, 0]);
  const personaStageOpacity = useTransform(personaProgress, [0, 0.7], [0.35, 1]);

  // Precision stroke preloader
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsLoaded(true), 180);
          return 100;
        }
        return prev + 6;
      });
    }, 18);
    return () => clearInterval(interval);
  }, []);

  const personas = [
    {
      id: 'female_assistant',
      num: '01',
      name: 'Pramiti',
      role: 'Hinglish Companion',
      quote: '"Dost, let us create something extraordinary today. What is on your mind?"',
      traits: 'Witty Hinglish / Empathetic Reasoning / Multimodal Vision'
    },
    {
      id: 'coding_specialist',
      num: '02',
      name: 'Coding Specialist',
      role: 'Principal Systems Architect',
      quote: '"Clean, modular, production-grade distributed architecture with zero boilerplate."',
      traits: 'Algorithm Optimization / Memory Profiling / Live Sandbox'
    },
    {
      id: 'general_assistant',
      num: '03',
      name: 'General Assistant',
      role: 'Multilingual Analyst',
      quote: '"Objective, structured insights synthesized across multi-domain knowledge."',
      traits: 'High Fact Density / Unbiased Logic / Instant Retrieval'
    },
    {
      id: 'nobody',
      num: '04',
      name: 'Nobody',
      role: 'Dry Sarcastic Replica',
      quote: '"Sure, let me fix that for you before you manage to break it again."',
      traits: 'Deadpan Sarcasm / Sharp Humor / Unfiltered Reality'
    },
    {
      id: 'executive_brief',
      num: '05',
      name: 'Executive Brief',
      role: 'Decision Strategist',
      quote: '"Three actionable strategic levers, zero superfluous prose."',
      traits: 'Bullet Synthesis / Risk Matrices / Rapid Clarity'
    }
  ];

  // Three completely distinct capabilities (zero repetition)
  const capabilities = [
    {
      num: '01',
      title: 'Multi-Provider Failover',
      subtitle: 'Gemini 4 Helium → Groq GPT-OSS 120B → Qwen 3.8 → OpenRouter Free',
      desc: 'Automatic sub-second routing across multimodal and fast text engines when primary endpoints throttle.'
    },
    {
      num: '02',
      title: 'Live Iframe Sandbox',
      subtitle: '1-Click Isolated Execution',
      desc: 'Render and test generated HTML, SVG, and interactive web code directly beside your conversation stream.'
    },
    {
      num: '03',
      title: '7-Minute Ephemeral Vault',
      subtitle: 'URL.revokeObjectURL() Memory Purge',
      desc: 'Uploaded images and generated object URLs live strictly in browser memory and self-destruct after seven minutes.'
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
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <AnimatePresence mode="wait">
      {!isLoaded ? (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.32, ease: MOTION_EASE.premium }}
          className="fixed inset-0 bg-[#060607] text-white flex flex-col items-center justify-center z-50 select-none"
        >
          <div className="relative w-20 h-20 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="rgba(255, 255, 255, 0.12)"
                strokeWidth="1.5"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                stroke="url(#preloaderGradient)"
                strokeWidth="2.2"
                fill="transparent"
                strokeDasharray={213.6}
                strokeDashoffset={213.6 - (213.6 * loadingPercent) / 100}
                strokeLinecap="round"
                className="transition-all duration-75 ease-out"
              />
              <defs>
                <linearGradient id="preloaderGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FACC15" />
                  <stop offset="55%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#EAB308" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute font-mono-code text-xs font-bold text-white tracking-tight">
              {Math.min(100, loadingPercent)}%
            </span>
          </div>
        </motion.div>
      ) : (
        <motion.div
          ref={scrollContainerRef}
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: MOTION_EASE.premium }}
          className="h-full w-full overflow-y-auto overflow-x-hidden bg-[#060607] text-white selection:bg-[#FACC15]/35 selection:text-white relative scroll-smooth"
        >
          {/* Scroll Progress Hairline */}
          <motion.div
            aria-hidden="true"
            style={{ scaleX: smoothProgress }}
            className="fixed top-0 left-0 right-0 h-[2px] bg-[#FACC15] origin-left z-50 pointer-events-none"
          />

          {/* Ambient GPU Canvas */}
          <LivingCanvas className="opacity-85" />

          {/* Minimalist Sticky Header */}
          <motion.header
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
            className="sticky top-0 left-0 right-0 h-16 px-6 sm:px-12 flex items-center justify-between z-40 bg-[#060607]/85 backdrop-blur-xl border-b border-white/[0.12]"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl overflow-hidden border border-white/20 bg-[#11141D] flex items-center justify-center">
                <PramitiLogo className="w-full h-full" />
              </div>
              <span className="font-mono-code text-xs uppercase tracking-[0.22em] font-semibold text-white">
                Pramiti
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-10 text-[11px] font-mono-code uppercase tracking-widest text-[#E4E4E7]">
              {[
                { id: 'capabilities', label: '01 Capabilities' },
                { id: 'personas', label: '02 Personas' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="relative py-1 hover:text-[#FACC15] transition-colors cursor-pointer group"
                >
                  <span>{item.label}</span>
                  <span className="absolute left-0 bottom-0 h-[1px] w-full bg-[#FACC15] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200" />
                </button>
              ))}
            </nav>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={buttonTap}
              onClick={() => handleLaunchWithPersona()}
              disabled={isSigningIn}
              className="px-4 py-2 rounded-full bg-white text-[#060607] hover:bg-[#FACC15] text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 group"
            >
              <span>{isSigningIn ? 'Connecting...' : (isAuthenticated ? 'Workspace' : 'Sign In')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>
          </motion.header>

          {/* Auth Error Notice */}
          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-rose-500/20 border border-rose-500 text-rose-200 rounded-xl text-xs font-mono-code shadow-2xl backdrop-blur-md"
            >
              ⚠️ {authError}
            </motion.div>
          )}

          {/* Hero Stage with Scroll Parallax & Kinetic Typography */}
          <section className="min-h-[82vh] pt-14 pb-10 px-6 sm:px-12 max-w-6xl mx-auto flex flex-col justify-center relative z-20">
            <motion.div
              style={{ y: heroY, scale: heroScale, opacity: heroOpacity }}
              className="space-y-8"
            >
              <div className="space-y-2">
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.65, ease: MOTION_EASE.premium }}
                    className="text-5xl sm:text-7xl md:text-8xl font-light tracking-tight leading-[0.98] font-serif-luxury italic text-white"
                  >
                    Smart enough to help.
                  </motion.h1>
                </div>
                <div className="overflow-hidden">
                  <motion.p
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.65, delay: 0.08, ease: MOTION_EASE.premium }}
                    className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.02] font-sans text-white"
                  >
                    Too bored to <span className="text-[#FACC15]">care.</span>
                  </motion.p>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18, ease: MOTION_EASE.premium }}
                className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/[0.16] max-w-4xl"
              >
                <p className="text-sm sm:text-base text-[#E4E4E7] max-w-md font-sans leading-relaxed">
                  Autonomous conversation engine engineered by Aman Mishra.
                </p>

                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={buttonTap}
                  onClick={() => handleLaunchWithPersona()}
                  disabled={isSigningIn}
                  className="px-7 py-3.5 rounded-full bg-[#FACC15] hover:bg-[#FDE047] text-[#060607] font-semibold text-sm flex items-center gap-2.5 shadow-[0_14px_38px_-6px_rgba(250,204,21,0.45)] transition-all cursor-pointer group self-start sm:self-auto"
                >
                  <span>{isSigningIn ? 'Authenticating...' : 'Launch Workspace'}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </motion.button>
              </motion.div>
            </motion.div>
          </section>

          {/* Dual Scroll-Scrubbed Kinetic Typographic Strip (Non-repeating concepts) */}
          <section aria-hidden="true" className="py-10 border-y border-white/[0.12] overflow-hidden relative z-20 select-none">
            <motion.div
              style={{ x: bandPrimaryX }}
              className="whitespace-nowrap font-serif-luxury italic text-3xl sm:text-5xl text-white tracking-tight flex items-center gap-8"
            >
              <span>Voice-Tuned</span>
              <span className="text-[#FACC15] font-mono-code not-italic text-lg">/</span>
              <span>Streaming SSE</span>
              <span className="text-[#FACC15] font-mono-code not-italic text-lg">/</span>
              <span>Multimodal Vision</span>
              <span className="text-[#FACC15] font-mono-code not-italic text-lg">/</span>
              <span>Zero-Trace Memory</span>
              <span className="text-[#FACC15] font-mono-code not-italic text-lg">/</span>
              <span>Instant Failover</span>
            </motion.div>

            <motion.div
              style={{ x: bandSecondaryX }}
              className="whitespace-nowrap font-mono-code uppercase text-xs sm:text-sm tracking-[0.32em] text-[#D4D4D8] mt-3 flex items-center gap-8"
            >
              <span>Low Latency</span>
              <span className="text-[#FACC15]">•</span>
              <span>Client Downscaling</span>
              <span className="text-[#FACC15]">•</span>
              <span>Isolated Preview</span>
              <span className="text-[#FACC15]">•</span>
              <span>Private Sessions</span>
              <span className="text-[#FACC15]">•</span>
              <span>Clean Code</span>
            </motion.div>
          </section>

          {/* 01: Open Editorial Capabilities Ledger (Scroll-linked + Zero Boxes) */}
          <section ref={archSectionRef} id="capabilities" className="py-24 sm:py-32 px-6 sm:px-12 max-w-6xl mx-auto relative z-20">
            <motion.div
              style={{ y: archHeaderY }}
              className="mb-12 space-y-4"
            >
              <span className="text-xs font-mono-code text-[#FACC15] uppercase tracking-[0.22em] block">
                01 / Capabilities
              </span>
              <h2 className="text-3xl sm:text-5xl font-light font-serif-luxury italic text-white">
                Engineered for speed and zero clutter.
              </h2>
              <motion.div
                style={{ scaleX: archRuleScale }}
                className="h-[1px] w-full bg-[#FACC15]/60 origin-left"
              />
            </motion.div>

            <div className="border-b border-white/[0.14]">
              {capabilities.map((row, idx) => (
                <motion.div
                  key={row.num}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: MOTION_EASE.premium }}
                  className="group relative border-t border-white/[0.14] py-9 sm:py-11 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
                >
                  <span className="absolute top-0 left-0 h-[1.5px] w-full bg-[#FACC15] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out" />

                  <div className="md:col-span-2">
                    <span className="text-2xl sm:text-3xl font-serif-luxury italic text-[#FACC15]">
                      {row.num}
                    </span>
                  </div>

                  <div className="md:col-span-5 transition-transform duration-200 group-hover:translate-x-2">
                    <h3 className="text-xl sm:text-2xl font-medium text-white tracking-tight">
                      {row.title}
                    </h3>
                    <p className="text-[11px] font-mono-code text-[#FACC15]/90 mt-1.5">
                      {row.subtitle}
                    </p>
                  </div>

                  <div className="md:col-span-5">
                    <p className="text-sm text-[#E4E4E7] leading-relaxed font-sans">
                      {row.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* 02: Open-Stage Interactive Persona Atelier (Scroll-linked Scale + Zero Boxes) */}
          <section ref={personaSectionRef} id="personas" className="py-24 sm:py-32 px-6 sm:px-12 max-w-6xl mx-auto relative z-20 border-t border-white/[0.12]">
            <motion.div
              style={{
                scale: personaStageScale,
                y: personaStageY,
                opacity: personaStageOpacity
              }}
            >
              <div className="mb-12">
                <span className="text-xs font-mono-code text-[#FACC15] uppercase tracking-[0.22em] block mb-2">
                  02 / Personas
                </span>
                <h2 className="text-3xl sm:text-5xl font-light font-serif-luxury italic text-white">
                  Five voices. One studio.
                </h2>
              </div>

              {/* Typographic Tab Strip with Animated Yellow Underline */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-white/[0.14] pb-4 mb-12">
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
                      className={`relative pb-2 text-left cursor-pointer transition-colors flex items-baseline gap-2 ${
                        isSelected ? 'text-white' : 'text-[#A1A1AA] hover:text-white'
                      }`}
                    >
                      <span className={`text-[11px] font-mono-code ${isSelected ? 'text-[#FACC15]' : 'text-[#71717A]'}`}>
                        {p.num}
                      </span>
                      <span className="text-sm sm:text-base font-medium tracking-tight">
                        {p.name}
                      </span>
                      {isSelected && (
                        <motion.span
                          layoutId="landingPersonaUnderline"
                          transition={SPRING_SNAPPY}
                          className="absolute left-0 right-0 -bottom-[17px] h-[2px] bg-[#FACC15]"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              {/* Open Asymmetrical Persona Stage */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePersonaTab}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: MOTION_EASE.premium }}
                  className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end"
                >
                  <div className="md:col-span-7">
                    <blockquote className="text-2xl sm:text-4xl md:text-5xl font-serif-luxury italic text-white leading-[1.15]">
                      {personas[activePersonaTab].quote}
                    </blockquote>
                  </div>

                  <div className="md:col-span-5 md:border-l md:border-white/[0.16] md:pl-8 space-y-5">
                    <div>
                      <div className="text-xs font-mono-code uppercase tracking-widest text-[#FACC15]">
                        {personas[activePersonaTab].role}
                      </div>
                      <p className="text-xs sm:text-sm font-mono-code text-[#E4E4E7] mt-2 leading-relaxed">
                        {personas[activePersonaTab].traits}
                      </p>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={buttonTap}
                      onClick={() => handleLaunchWithPersona(personas[activePersonaTab].id)}
                      disabled={isSigningIn}
                      className="px-6 py-3 rounded-full bg-white hover:bg-[#FACC15] text-[#060607] font-semibold text-xs uppercase tracking-widest transition-colors cursor-pointer inline-flex items-center gap-2 group"
                    >
                      <span>Start as {personas[activePersonaTab].name}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </section>

          {/* Clean Editorial Footer */}
          <footer className="py-10 px-6 sm:px-12 border-t border-white/[0.12] bg-[#060607]/95 relative z-20">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg overflow-hidden border border-white/20 bg-[#11141D] flex items-center justify-center">
                  <PramitiLogo className="w-full h-full" />
                </div>
                <span className="font-mono-code text-[11px] uppercase tracking-[0.22em] text-white">
                  Pramiti AI
                </span>
              </div>
              <p className="text-xs text-[#E4E4E7]/75 font-serif-luxury italic">
                Crafted by Aman Mishra.
              </p>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
