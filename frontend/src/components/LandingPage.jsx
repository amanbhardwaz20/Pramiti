import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight, Zap, Code2, Cpu, Clock, LogIn, Pause, Play
} from 'lucide-react';
import LivingCanvas from './LivingCanvas';
import PramitiLogo from './PramitiLogo';
import { useChatContext } from '../context/ChatContext';
import {
  MOTION_EASE,
  MOTION_DURATION,
  SPRING_SNAPPY,
  VIEWPORT_ONCE,
  fadeSlideUp,
  staggerContainer,
  staggerItem,
  buttonTap,
  cardHover
} from '../config/motion';

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const chatCtx = useChatContext();
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activePersonaTab, setActivePersonaTab] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [marqueePaused, setMarqueePaused] = useState(false);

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

  const personas = [
    {
      id: 'female_assistant',
      name: 'Female Assistant (Pramiti)',
      role: 'Empathetic Companion & Thinker',
      avatar: '🌸',
      accent: 'from-[#FACC15]/10 via-white/[0.03] to-transparent',
      border: 'border-[#FACC15]/30',
      quote: '"Dost, let us create something extraordinary today. What is on your mind?"',
      traits: ['Witty Hinglish Tone', 'Empathetic Reasoning', 'Multimodal Vision Analysis']
    },
    {
      id: 'coding_specialist',
      name: 'Coding Specialist',
      role: 'Principal Engineer',
      avatar: '💻',
      accent: 'from-white/[0.08] via-[#FACC15]/[0.05] to-transparent',
      border: 'border-white/20',
      quote: '"Clean, modular, production-grade distributed architecture with zero boilerplate."',
      traits: ['Algorithm Optimization', 'Memory Profiling', 'Live Sandbox Execution']
    },
    {
      id: 'general_assistant',
      name: 'General Assistant',
      role: 'Everyday Intelligence',
      avatar: '🤖',
      accent: 'from-[#FACC15]/12 via-white/[0.03] to-transparent',
      border: 'border-[#FACC15]/35',
      quote: '"Objective, structured insights synthesized across multi-domain knowledge."',
      traits: ['Fact Density', 'Unbiased Logic', 'Instant Retrieval']
    },
    {
      id: 'nobody',
      name: 'Nobody',
      role: 'Sarcastic Intellect',
      avatar: '😏',
      accent: 'from-white/[0.07] via-[#FACC15]/[0.04] to-transparent',
      border: 'border-white/20',
      quote: '"Sure, let me fix that for you before you manage to break it again."',
      traits: ['Dry Sarcasm', 'Sharp Humor', 'Unfiltered Reality']
    },
    {
      id: 'executive_brief',
      name: 'Executive Brief',
      role: 'Decision Strategist',
      avatar: '📊',
      accent: 'from-[#FACC15]/10 via-white/[0.04] to-transparent',
      border: 'border-[#FACC15]/30',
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
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const chapters = [
    {
      num: '01',
      title: 'Google Gemini 4 Hydrogen',
      category: 'Primary Engine',
      desc: 'High-speed multimodal reasoning and vision analysis for complex textual and visual processing.',
      specs: 'Primary Router • Multimodal Vision'
    },
    {
      num: '02',
      title: 'Groq GPT-OSS 120B Failover',
      category: 'Redundancy',
      desc: 'Automatic sub-second failover execution when primary providers encounter rate limits or transient latency.',
      specs: '280ms TTFT • Instant Fallback'
    },
    {
      num: '03',
      title: '7-Minute Ephemeral Vault',
      category: 'Privacy',
      desc: 'Client-side ephemeral memory safety. Generated media payloads are wiped automatically with URL.revokeObjectURL().',
      specs: 'Zero Persistent Logs • Automatic Cleanup'
    },
    {
      num: '04',
      title: 'Live Code Sandbox Runner',
      category: 'Developer',
      desc: 'Isolated iframe runtime allowing immediate preview and interactive testing of generated HTML, React, and SVG artifacts.',
      specs: '1-Click Preview • Instant Copy'
    }
  ];

  return (
    <AnimatePresence mode="wait">
      {!isLoaded ? (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.35, ease: MOTION_EASE.premium }}
          className="fixed inset-0 bg-[#060607] text-white flex flex-col items-center justify-center z-50 select-none"
        >
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="rgba(255, 255, 255, 0.08)"
                strokeWidth="2"
                fill="transparent"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                stroke="url(#preloaderGradient)"
                strokeWidth="2.5"
                fill="transparent"
                strokeDasharray={251.3}
                strokeDashoffset={251.3 - (251.3 * loadingPercent) / 100}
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
            <div className="absolute inset-0 flex flex-col items-center justify-center font-mono-code">
              <span className="text-lg font-bold text-white tracking-tighter">{loadingPercent}%</span>
            </div>
          </div>
          <p className="text-[11px] font-mono-code uppercase tracking-widest text-[#FACC15]/80 mt-4 animate-pulse">
            Initializing Pramiti
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: MOTION_EASE.premium }}
          className="min-h-screen w-full bg-[#060607] text-[#FAFAFA] selection:bg-[#FACC15]/30 selection:text-white relative overflow-x-hidden"
        >
          {/* Ambient Living Canvas Background */}
          <LivingCanvas className="opacity-85" />

          {/* Floating Header (70% Black Glass + 20% White + 10% Yellow Accent) */}
          <motion.header
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
            className="fixed top-0 left-0 right-0 h-16 px-6 sm:px-12 flex items-center justify-between z-40 bg-[#060607]/75 backdrop-blur-xl border-b border-white/[0.08]"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl overflow-hidden shadow-lg border border-white/15 bg-[#11141D] flex items-center justify-center">
                <PramitiLogo className="w-full h-full" />
              </div>
              <span className="font-mono-code text-xs uppercase tracking-wider font-semibold text-white">
                Pramiti AI
              </span>
            </div>

            <nav className="hidden md:flex items-center gap-8 text-xs font-mono-code text-[#A1A1AA]">
              <button onClick={() => scrollToSection('matrix')} className="hover:text-[#FACC15] transition-colors cursor-pointer btn-tactile">
                01. ARCHITECTURE
              </button>
              <button onClick={() => scrollToSection('personas')} className="hover:text-[#FACC15] transition-colors cursor-pointer btn-tactile">
                02. PERSONAS
              </button>
              <button onClick={() => scrollToSection('privacy')} className="hover:text-[#FACC15] transition-colors cursor-pointer btn-tactile">
                03. PRIVACY
              </button>
            </nav>

            <motion.button
              whileHover={{ scale: 1.025 }}
              whileTap={buttonTap}
              onClick={() => handleLaunchWithPersona()}
              disabled={isSigningIn}
              className="px-4 py-2 rounded-full bg-white/[0.08] hover:bg-[#FACC15] border border-white/20 hover:border-[#FACC15] text-xs font-semibold text-white hover:text-[#060607] transition-colors backdrop-blur-md cursor-pointer flex items-center gap-2 group"
            >
              <span>{isSigningIn ? 'Connecting...' : (isAuthenticated ? 'Enter Workspace' : 'Sign In with Google')}</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </motion.button>
          </motion.header>

          {/* Auth Error Toast if any */}
          {authError && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-rose-500/20 border border-rose-500 text-rose-200 rounded-xl text-xs font-mono-code shadow-2xl backdrop-blur-md"
            >
              ⚠️ {authError}
            </motion.div>
          )}

          {/* Monumental Hero Stage */}
          <section className="min-h-screen pt-28 pb-16 px-6 sm:px-12 flex flex-col justify-center items-center text-center relative z-20 max-w-5xl mx-auto">
            <motion.div
              variants={staggerContainer(0.08, 0.05)}
              initial="hidden"
              animate="visible"
              className="space-y-6"
            >
              <motion.div variants={fadeSlideUp} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.05] border border-white/10 text-[11px] font-mono-code text-[#D4D4D8] backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FACC15] animate-pulse" />
                <span>NOIR ATELIER · MULTI-MODEL INTELLIGENCE</span>
              </motion.div>

              <motion.h1
                variants={fadeSlideUp}
                className="text-4xl sm:text-6xl md:text-7xl font-light text-white tracking-tight leading-[1.08] font-serif-luxury italic"
              >
                Smart enough to <span className="font-sans not-italic font-bold text-white">help</span>. Too bored to <span className="text-[#FACC15] not-italic font-sans font-bold">care</span>.
              </motion.h1>

              <motion.p
                variants={fadeSlideUp}
                className="text-sm sm:text-base md:text-lg text-[#D4D4D8]/80 max-w-xl mx-auto font-sans leading-relaxed"
              >
                Coded by Aman Mishra. He apologizes for the attitude.
              </motion.p>

              <motion.div
                variants={fadeSlideUp}
                className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <motion.button
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={buttonTap}
                  onClick={() => handleLaunchWithPersona()}
                  disabled={isSigningIn}
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#FACC15] hover:bg-[#FDE047] text-[#060607] font-semibold text-sm flex items-center justify-center gap-2.5 shadow-[0_14px_36px_-6px_rgba(250,204,21,0.38)] hover:shadow-[0_18px_42px_-4px_rgba(250,204,21,0.5)] transition-all cursor-pointer group"
                >
                  <span>{isSigningIn ? 'Authenticating...' : 'Launch Workspace'}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={buttonTap}
                  onClick={() => scrollToSection('personas')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/15 hover:border-white/30 text-white font-mono-code text-xs transition-all cursor-pointer"
                >
                  Explore Personas ↓
                </motion.button>
              </motion.div>
            </motion.div>

            {/* Live Status Ribbon with Accessible Pause Control */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
              className="mt-20 w-full py-3.5 border-y border-white/[0.08] bg-[#0B0B0D]/80 backdrop-blur-xl overflow-hidden relative flex items-center"
            >
              <div
                data-paused={marqueePaused}
                className="flex items-center gap-10 whitespace-nowrap animate-marquee font-mono-code text-xs text-[#A1A1AA] pr-12"
              >
                <span className="flex items-center gap-2 text-[#FACC15]">
                  <Zap className="w-3.5 h-3.5" /> GEMINI 4 HYDROGEN // PRIMARY
                </span>
                <span>•</span>
                <span className="flex items-center gap-2 text-white">
                  <Cpu className="w-3.5 h-3.5 text-[#FACC15]" /> GROQ GPT-OSS 120B // FAILOVER
                </span>
                <span>•</span>
                <span className="flex items-center gap-2 text-[#D4D4D8]">
                  <Clock className="w-3.5 h-3.5 text-[#FACC15]" /> 7-MINUTE EPHEMERAL AUTO PURGE
                </span>
                <span>•</span>
                <span className="flex items-center gap-2 text-white">
                  <Code2 className="w-3.5 h-3.5 text-[#FACC15]" /> LIVE CODE SANDBOX
                </span>
              </div>

              <button
                type="button"
                onClick={() => setMarqueePaused((p) => !p)}
                aria-label={marqueePaused ? 'Play status ticker' : 'Pause status ticker'}
                title={marqueePaused ? 'Play ticker' : 'Pause ticker'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-[#060607]/90 border border-white/15 text-[#D4D4D8] hover:text-[#FACC15] hover:border-[#FACC15]/40 transition-colors cursor-pointer z-10 btn-tactile"
              >
                {marqueePaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              </button>
            </motion.div>
          </section>

          {/* Numbered Capabilities Matrix */}
          <section id="matrix" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/[0.08]">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              variants={fadeSlideUp}
              className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4"
            >
              <div>
                <div className="text-xs font-mono-code text-[#FACC15] uppercase tracking-widest mb-1">
                  [ 01 // CAPABILITIES ]
                </div>
                <h2 className="text-2xl sm:text-4xl font-light font-serif-luxury italic text-white">
                  System Architecture
                </h2>
              </div>
              <p className="text-[#A1A1AA] text-xs sm:text-sm font-sans max-w-sm">
                High performance, multi-model redundancy, and strict ephemeral data safety.
              </p>
            </motion.div>

            <motion.div
              variants={staggerContainer(0.07, 0.04)}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              {chapters.map((ch, idx) => (
                <motion.div
                  key={idx}
                  variants={staggerItem}
                  whileHover={cardHover}
                  className="p-6 rounded-3xl bg-[#0D0D10]/90 border border-white/10 hover:border-[#FACC15]/45 backdrop-blur-2xl transition-colors relative overflow-hidden group shadow-xl"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-2xl font-serif-luxury italic text-[#FACC15]/90">
                      {ch.num}
                    </span>
                    <span className="text-[10px] font-mono-code uppercase px-2.5 py-0.5 rounded-full bg-white/[0.05] border border-white/10 text-white group-hover:border-[#FACC15]/35 group-hover:text-[#FACC15] transition-colors">
                      {ch.category}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-medium text-white mb-2 tracking-tight">
                    {ch.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] leading-relaxed font-sans mb-4">
                    {ch.desc}
                  </p>

                  <div className="pt-3 border-t border-white/[0.07] text-[10px] font-mono-code text-[#8E8E98]">
                    {ch.specs}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </section>

          {/* Interactive Persona Section */}
          <section id="personas" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/[0.08]">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              variants={fadeSlideUp}
              className="text-center max-w-xl mx-auto mb-12 space-y-2"
            >
              <div className="text-xs font-mono-code text-[#FACC15] uppercase tracking-widest">
                [ 02 // PERSONAS ]
              </div>
              <h2 className="text-2xl sm:text-4xl font-light font-serif-luxury italic text-white">
                Conversational Personas
              </h2>
              <p className="text-[#A1A1AA] text-xs sm:text-sm font-sans">
                Tailor the AI tone to your task. Featuring Female Assistant (Pramiti), Coding Specialist, and more.
              </p>
            </motion.div>

            {/* Persona Selectors Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
              {personas.map((p, idx) => {
                const isSelected = activePersonaTab === idx;
                return (
                  <motion.button
                    key={p.id}
                    whileHover={{ y: -2 }}
                    whileTap={buttonTap}
                    onClick={() => {
                      setActivePersonaTab(idx);
                      if (chatCtx && chatCtx.setActivePersona) {
                        chatCtx.setActivePersona(p.id);
                      }
                    }}
                    className={`relative p-3 rounded-2xl border text-left transition-colors cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'border-[#FACC15]/50 text-white shadow-[0_10px_28px_-8px_rgba(250,204,21,0.28)]'
                        : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/[0.08] text-[#A1A1AA] hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="landingPersonaActive"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 bg-[#FACC15]/[0.11] -z-10"
                      />
                    )}
                    <div className="text-xl mb-1.5">{p.avatar}</div>
                    <div className="text-xs font-bold truncate">{p.name}</div>
                    <div className={`text-[10px] truncate ${isSelected ? 'text-[#FACC15]' : 'text-[#8E8E98]'}`}>
                      {p.role}
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Highlighted Persona Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activePersonaTab}
                initial={{ opacity: 0, y: 10, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.28, ease: MOTION_EASE.premium }}
                className={`p-6 sm:p-10 rounded-3xl bg-gradient-to-br ${personas[activePersonaTab].accent} bg-[#0B0B0E]/95 border ${personas[activePersonaTab].border} backdrop-blur-2xl shadow-2xl relative overflow-hidden`}
              >
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="space-y-3 max-w-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{personas[activePersonaTab].avatar}</span>
                      <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">
                          {personas[activePersonaTab].name}
                        </h3>
                        <p className="text-xs font-mono-code text-[#FACC15]">
                          {personas[activePersonaTab].role}
                        </p>
                      </div>
                    </div>

                    <blockquote className="text-base sm:text-lg font-serif-luxury italic text-white/95 leading-snug">
                      {personas[activePersonaTab].quote}
                    </blockquote>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {personas[activePersonaTab].traits.map((trait, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-[#E4E4E7] font-mono-code"
                        >
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-full md:w-auto shrink-0">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={buttonTap}
                      onClick={() => handleLaunchWithPersona(personas[activePersonaTab].id)}
                      disabled={isSigningIn}
                      className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-[#FACC15] text-[#060607] font-semibold text-xs uppercase tracking-wider transition-colors shadow-xl cursor-pointer flex items-center justify-center gap-2 group"
                    >
                      <LogIn className="w-3.5 h-3.5 text-[#060607] transition-transform duration-150 group-hover:translate-x-0.5" />
                      <span>Start with this Persona</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </section>

          {/* Privacy Section */}
          <section id="privacy" className="py-20 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/[0.08]">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT_ONCE}
              variants={fadeSlideUp}
              whileHover={cardHover}
              className="p-8 rounded-3xl bg-[#0D0D10]/90 border border-white/10 hover:border-[#FACC15]/35 backdrop-blur-2xl transition-colors"
            >
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-mono-code text-[#FACC15] uppercase tracking-widest">
                  [ 03 // PRIVACY & EPHEMERAL MEMORY ]
                </div>
                <h3 className="text-xl sm:text-2xl font-serif-luxury italic text-white">
                  7-Minute In-Memory Auto-Purge
                </h3>
                <p className="text-xs sm:text-sm text-[#A1A1AA] font-sans leading-relaxed">
                  Generated images and media payloads are held strictly in temporary client-side memory. After 7 minutes or upon closing the session, memory blobs are automatically purged via <code className="text-[#FACC15] font-mono-code">URL.revokeObjectURL()</code>.
                </p>
              </div>
            </motion.div>
          </section>

          {/* Clean Studio Footer */}
          <footer className="py-12 px-6 sm:px-12 border-t border-white/10 bg-[#060607]/85 backdrop-blur-2xl relative z-20">
            <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg overflow-hidden border border-white/15 bg-[#11141D] flex items-center justify-center">
                  <PramitiLogo className="w-full h-full" />
                </div>
                <div>
                  <div className="font-mono-code text-xs uppercase tracking-widest text-white">
                    PRAMITI AI
                  </div>
                  <p className="text-xs text-[#A1A1AA] font-serif-luxury italic">
                    Autonomous intelligence with an attitude. Designed with precision.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
