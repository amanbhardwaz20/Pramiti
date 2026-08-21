import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight, Shield, Zap, Terminal, Code2, 
  Cpu, Compass, Lock, Eye, ChevronRight, Play, CheckCircle2,
  Clock, Flame, Layers, Box, Globe, ChevronDown, LogIn
} from 'lucide-react';
import LivingCanvas from './LivingCanvas';
import { useChatContext } from '../context/ChatContext';

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated, user }) {
  const chatCtx = useChatContext();
  const [loadingPercent, setLoadingPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activePersonaTab, setActivePersonaTab] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);

  // Precision Stroke Preloader
  useEffect(() => {
    const interval = setInterval(() => {
      setLoadingPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => setIsLoaded(true), 250);
          return 100;
        }
        return prev + 5;
      });
    }, 25);
    return () => clearInterval(interval);
  }, []);

  const personas = [
    {
      id: 'female_assistant',
      name: 'Female Assistant (Pramiti)',
      role: 'Empathetic Companion & Thinker',
      avatar: '🌸',
      accent: 'from-purple-500/20 to-pink-500/10',
      border: 'border-purple-500/30',
      quote: '"Dost, let us create something extraordinary today. What is on your mind?"',
      traits: ['Witty Hinglish Tone', 'Empathetic Reasoning', 'Multimodal Vision Analysis']
    },
    {
      id: 'coding_specialist',
      name: 'Coding Specialist',
      role: 'Principal Engineer',
      avatar: '💻',
      accent: 'from-blue-500/20 to-cyan-500/10',
      border: 'border-blue-500/30',
      quote: '"Clean, modular, production-grade distributed architecture with zero boilerplate."',
      traits: ['Algorithm Optimization', 'Memory Profiling', 'Live Sandbox Execution']
    },
    {
      id: 'general_assistant',
      name: 'General Assistant',
      role: 'Everyday Intelligence',
      avatar: '🤖',
      accent: 'from-amber-500/20 to-orange-500/10',
      border: 'border-amber-500/30',
      quote: '"Objective, structured insights synthesized across multi-domain knowledge."',
      traits: ['Fact Density', 'Unbiased Logic', 'Instant Retrieval']
    },
    {
      id: 'nobody',
      name: 'Nobody',
      role: 'Sarcastic Intellect',
      avatar: '😏',
      accent: 'from-rose-500/20 to-red-500/10',
      border: 'border-rose-500/30',
      quote: '"Sure, let me fix that for you before you manage to break it again."',
      traits: ['Dry Sarcasm', 'Sharp Humor', 'Unfiltered Reality']
    },
    {
      id: 'executive_brief',
      name: 'Executive Brief',
      role: 'Decision Strategist',
      avatar: '📊',
      accent: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/30',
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
      title: 'Google Gemini 3.6 Flash',
      category: 'Primary Engine',
      desc: 'High-speed multimodal reasoning and vision analysis for complex textual and visual processing.',
      specs: 'Primary Router • Multimodal Vision'
    },
    {
      num: '02',
      title: 'Groq Llama 3.3 70B Failover',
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

  if (!isLoaded) {
    return (
      <div className="fixed inset-0 bg-[#050507] text-white flex flex-col items-center justify-center z-50 select-none">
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
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="50%" stopColor="#d4af37" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center font-mono-code">
            <span className="text-lg font-bold text-white tracking-tighter">{loadingPercent}%</span>
          </div>
        </div>
        <p className="text-[11px] font-mono-code uppercase tracking-widest text-neutral-400 mt-4 animate-pulse">
          Initializing Pramiti
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050507] text-white selection:bg-violet-500/30 selection:text-white relative overflow-x-hidden">
      {/* 3D WebGL Living Canvas Background */}
      <LivingCanvas className="opacity-80" />

      {/* Floating Header */}
      <header className="fixed top-0 left-0 right-0 h-16 px-6 sm:px-12 flex items-center justify-between z-40 backdrop-blur-md border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl overflow-hidden shadow-lg border border-white/10 p-0.5 bg-neutral-900 flex items-center justify-center">
            <img src="/logo.png" alt="Pramiti AI Logo" className="w-full h-full object-cover rounded-[10px]" />
          </div>
          <span className="font-mono-code text-xs uppercase tracking-wider font-semibold text-white">
            Pramiti AI
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono-code text-neutral-400">
          <button onClick={() => scrollToSection('matrix')} className="hover:text-white transition-colors cursor-pointer">
            01. ARCHITECTURE
          </button>
          <button onClick={() => scrollToSection('personas')} className="hover:text-white transition-colors cursor-pointer">
            02. PERSONAS
          </button>
          <button onClick={() => scrollToSection('privacy')} className="hover:text-white transition-colors cursor-pointer">
            03. PRIVACY
          </button>
        </nav>

        <button
          onClick={() => handleLaunchWithPersona()}
          disabled={isSigningIn}
          className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/40 text-xs font-medium text-white transition-all backdrop-blur-md cursor-pointer flex items-center gap-2 group"
        >
          <span>{isSigningIn ? 'Connecting...' : (isAuthenticated ? 'Enter Workspace' : 'Sign In with Google')}</span>
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </header>

      {/* Auth Error Toast if any */}
      {authError && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 bg-rose-500/20 border border-rose-500 text-rose-200 rounded-xl text-xs font-mono-code shadow-2xl backdrop-blur-md">
          ⚠️ {authError}
        </div>
      )}

      {/* Monumental Hero Stage */}
      <section className="min-h-screen pt-28 pb-16 px-6 sm:px-12 flex flex-col justify-center items-center text-center relative z-20 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-light text-white tracking-tight leading-[1.08] font-serif-luxury italic">
            Smart enough to <span className="font-sans not-italic font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-500">help</span>. Too bored to <span className="text-amber-200">care</span>.
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-neutral-400 max-w-xl mx-auto font-sans leading-relaxed">
            Coded by Aman Mishra. He apologizes for the attitude.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => handleLaunchWithPersona()}
              disabled={isSigningIn}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 hover:from-violet-500 hover:to-amber-400 text-white font-medium text-sm flex items-center justify-center gap-2.5 shadow-2xl shadow-violet-600/30 hover:shadow-violet-600/50 hover:scale-[1.02] transition-all cursor-pointer group"
            >
              <span>{isSigningIn ? 'Authenticating...' : 'Launch Workspace'}</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
            </button>

            <button
              onClick={() => scrollToSection('personas')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-neutral-300 hover:text-white font-mono-code text-xs transition-all cursor-pointer"
            >
              Explore Personas ↓
            </button>
          </div>
        </motion.div>

        {/* Live Status Ribbon */}
        <div className="mt-20 w-full py-3.5 border-y border-white/[0.06] bg-black/40 backdrop-blur-xl overflow-hidden relative">
          <div className="flex items-center gap-10 whitespace-nowrap animate-marquee font-mono-code text-xs text-neutral-400">
            <span className="flex items-center gap-2 text-violet-300">
              <Zap className="w-3.5 h-3.5" /> GEMINI 3.6 FLASH // PRIMARY
            </span>
            <span>•</span>
            <span className="flex items-center gap-2 text-emerald-300">
              <Cpu className="w-3.5 h-3.5" /> GROQ LLAMA 3.3 70B // FAILOVER
            </span>
            <span>•</span>
            <span className="flex items-center gap-2 text-amber-300">
              <Clock className="w-3.5 h-3.5" /> 7-MINUTE EPHEMERAL AUTO PURGE
            </span>
            <span>•</span>
            <span className="flex items-center gap-2 text-cyan-300">
              <Code2 className="w-3.5 h-3.5" /> LIVE CODE SANDBOX
            </span>
          </div>
        </div>
      </section>

      {/* Numbered Capabilities Matrix */}
      <section id="matrix" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {chapters.map((ch, idx) => (
            <motion.div
              key={idx}
              whileHover={{ y: -3 }}
              className="p-6 rounded-3xl bg-[#0a0a0f]/80 border border-white/10 hover:border-violet-500/40 backdrop-blur-2xl transition-all relative overflow-hidden"
            >
              <div className="flex items-start justify-between mb-4">
                <span className="text-2xl font-serif-luxury italic text-neutral-400">
                  {ch.num}
                </span>
                <span className="text-[10px] font-mono-code uppercase px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/10 text-violet-300">
                  {ch.category}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-medium text-white mb-2 tracking-tight">
                {ch.title}
              </h3>
              <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed font-sans mb-4">
                {ch.desc}
              </p>

              <div className="pt-3 border-t border-white/5 text-[10px] font-mono-code text-neutral-400">
                {ch.specs}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Persona Section */}
      <section id="personas" className="py-24 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
          <div className="text-xs font-mono-code text-amber-400 uppercase tracking-widest">
            [ 02 // PERSONAS ]
          </div>
          <h2 className="text-2xl sm:text-4xl font-light font-serif-luxury italic text-white">
            Conversational Personas
          </h2>
          <p className="text-neutral-400 text-xs sm:text-sm font-sans">
            Tailor the AI tone to your task. Featuring Female Assistant (Pramiti), Coding Specialist, and more.
          </p>
        </div>

        {/* Persona Selectors Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-6">
          {personas.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setActivePersonaTab(idx);
                if (chatCtx && chatCtx.setActivePersona) {
                  chatCtx.setActivePersona(p.id);
                }
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                activePersonaTab === idx
                  ? 'bg-violet-600/15 border-violet-500/50 shadow-lg shadow-violet-500/20 text-white'
                  : 'bg-white/[0.02] hover:bg-white/[0.05] border-white/5 text-neutral-400 hover:text-white'
              }`}
            >
              <div className="text-xl mb-1.5">{p.avatar}</div>
              <div className="text-xs font-bold truncate">{p.name}</div>
              <div className="text-[10px] text-neutral-400 truncate">{p.role}</div>
            </button>
          ))}
        </div>

        {/* Highlighted Persona Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePersonaTab}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className={`p-6 sm:p-10 rounded-3xl bg-gradient-to-br ${personas[activePersonaTab].accent} bg-[#09090e]/95 border ${personas[activePersonaTab].border} backdrop-blur-2xl shadow-2xl relative overflow-hidden`}
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-lg">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{personas[activePersonaTab].avatar}</span>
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
                    <span
                      key={tIdx}
                      className="px-2.5 py-0.5 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] text-neutral-200 font-mono-code"
                    >
                      {trait}
                    </span>
                  ))}
                </div>
              </div>

              <div className="w-full md:w-auto shrink-0">
                <button
                  onClick={() => handleLaunchWithPersona(personas[activePersonaTab].id)}
                  disabled={isSigningIn}
                  className="w-full md:w-auto px-6 py-3.5 rounded-2xl bg-white text-black font-medium text-xs uppercase tracking-wider hover:bg-neutral-200 transition-all shadow-xl cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogIn className="w-3.5 h-3.5 text-black" />
                  <span>Start with this Persona</span>
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Privacy Section */}
      <section id="privacy" className="py-20 px-6 sm:px-12 max-w-5xl mx-auto relative z-20 border-t border-white/5">
        <div className="p-8 rounded-3xl bg-[#0a0a0f]/80 border border-white/10 backdrop-blur-2xl">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-mono-code text-emerald-400 uppercase tracking-widest">
              [ 03 // PRIVACY & EPHEMERAL MEMORY ]
            </div>
            <h3 className="text-xl sm:text-2xl font-serif-luxury italic text-white">
              7-Minute In-Memory Auto-Purge
            </h3>
            <p className="text-xs sm:text-sm text-neutral-400 font-sans leading-relaxed">
              Generated images and media payloads are held strictly in temporary client-side memory. After 7 minutes or upon closing the session, memory blobs are automatically purged via <code className="text-violet-300 font-mono-code">URL.revokeObjectURL()</code>.
            </p>
          </div>
        </div>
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
