import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { ArrowRight, Command, Play, RotateCcw } from 'lucide-react';
import { PERSONA_META } from '../config/studio';
import { useChatContext } from '../context/ChatContext';
import CommandPalette from './CommandPalette';
import {
  SpotlightFrame,
  CornerCrosshairs,
  ClipReveal,
  ScrollReveal,
  MagneticButton,
  TactileButton,
  AnimatedTabs,
  EASE_ENTER,
  SPRING_UI,
} from './ui/motion';

const PERSONA_KEYS = [
  'female_assistant',
  'nobody',
  'coding_specialist',
  'general_assistant',
  'executive_brief',
];

/**
 * Live streaming typewriter console embedded directly in the Hero.
 * Demonstrates 3-layer motion: typing stream (primary), status pulse (secondary), cursor glow (ambient).
 */
function LivePersonaConsole({ personaKey, onLaunch }) {
  const persona = PERSONA_META[personaKey];
  const fullText = useMemo(() => persona.demoReplies.join('\n'), [persona]);
  const [charCount, setCharCount] = useState(0);
  const [showUser, setShowUser] = useState(false);

  useEffect(() => {
    setCharCount(0);
    setShowUser(false);
    const t0 = setTimeout(() => setShowUser(true), 120);
    let interval;
    const t1 = setTimeout(() => {
      interval = setInterval(() => {
        setCharCount((c) => {
          if (c >= fullText.length) {
            clearInterval(interval);
            return c;
          }
          return c + 2;
        });
      }, 22);
    }, 420);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      if (interval) clearInterval(interval);
    };
  }, [personaKey, fullText]);

  const streamed = fullText.slice(0, charCount);
  const isDone = charCount >= fullText.length;

  return (
    <SpotlightFrame
      accent={`${persona.accent}18`}
      className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]"
    >
      <CornerCrosshairs />

      {/* Console Top Chrome */}
      <div className="h-10 px-4 border-b border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <motion.span
            animate={{ scale: isDone ? 1 : [1, 1.35, 1], opacity: isDone ? 1 : [0.6, 1, 0.6] }}
            transition={{ duration: 1.1, repeat: isDone ? 0 : Infinity, ease: 'easeInOut' }}
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: persona.accent }}
          />
          <span className="text-xs font-medium text-[var(--fg)]">{persona.name}</span>
          <span className="text-[11px] font-mono-ui text-[var(--fg-muted)]">/ {persona.tag}</span>
        </div>

        <span className="text-[10px] font-mono-ui text-[var(--fg-muted)]">
          {isDone ? 'idle · 3.8-flash' : 'streaming...'}
        </span>
      </div>

      {/* Live Stream Area */}
      <div className="p-5 sm:p-6 min-h-[250px] flex flex-col justify-between gap-6">
        <div className="space-y-5">
          {/* User Prompt */}
          <AnimatePresence mode="wait">
            {showUser && (
              <motion.div
                key={`u-${personaKey}`}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_ENTER }}
                className="flex justify-end"
              >
                <div className="max-w-[85%] px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[13px] text-[var(--fg)]">
                  {persona.demoUser}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Assistant Streamed Reply */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span
                className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: persona.accent }}
              />
              <div className="text-[13.5px] sm:text-[14px] leading-[1.7] text-[var(--fg-secondary)] whitespace-pre-line font-sans">
                {streamed}
                {!isDone && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.65, repeat: Infinity }}
                    className="inline-block w-[6px] h-[14px] ml-0.5 align-middle bg-[var(--fg)]"
                  />
                )}
              </div>
            </div>

            {persona.demoCode && isDone && (
              <motion.pre
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: EASE_ENTER }}
                className="ml-4 p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)] text-[11.5px] font-mono-ui text-zinc-300 overflow-x-auto"
              >
                <code>{persona.demoCode}</code>
              </motion.pre>
            )}
          </div>
        </div>

        {/* Console Footer */}
        <div className="pt-3.5 border-t border-[var(--border)] flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--fg-muted)] truncate">{persona.sub}</span>
          <TactileButton
            type="button"
            onClick={() => onLaunch(personaKey)}
            className="text-xs font-medium text-[var(--fg)] hover:opacity-80 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <span>Open with {persona.shortName}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </TactileButton>
        </div>
      </div>
    </SpotlightFrame>
  );
}

/**
 * Interactive Failover Waterfall Demonstration (No static flashcard).
 */
function FailoverSimulator() {
  const [simState, setSimState] = useState('normal'); // 'normal' | 'failover'

  const routes = [
    {
      name: 'Gemini 3.8 Flash',
      role: 'Primary · Vision & text',
      latency: simState === 'normal' ? '190ms' : '429 rate-limit',
      status: simState === 'normal' ? 'active' : 'tripped',
    },
    {
      name: 'Groq Llama 3.3 70B',
      role: 'Fallback 1 · Sub-second text',
      latency: simState === 'normal' ? 'standby' : '145ms · active',
      status: simState === 'normal' ? 'standby' : 'active',
    },
    {
      name: 'OpenRouter Free',
      role: 'Fallback 2 · Resilient backup',
      latency: 'standby',
      status: 'standby',
    },
  ];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono-ui text-[var(--fg-muted)]">ROUTER WATERFALL</span>
        <TactileButton
          type="button"
          onClick={() => setSimState((s) => (s === 'normal' ? 'failover' : 'normal'))}
          className="px-2.5 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[11px] font-mono-ui text-[var(--fg)] inline-flex items-center gap-1.5 cursor-pointer"
        >
          {simState === 'normal' ? (
            <>
              <Play className="w-3 h-3" />
              <span>Simulate 429</span>
            </>
          ) : (
            <>
              <RotateCcw className="w-3 h-3" />
              <span>Reset route</span>
            </>
          )}
        </TactileButton>
      </div>

      <div className="space-y-2">
        {routes.map((r, i) => {
          const isActive = r.status === 'active';
          const isTripped = r.status === 'tripped';
          return (
            <motion.div
              key={r.name}
              layout
              transition={SPRING_UI}
              className={`relative px-3.5 py-2.5 rounded-lg border flex items-center justify-between ${
                isActive
                  ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                  : isTripped
                  ? 'border-amber-500/35 bg-amber-500/[0.05]'
                  : 'border-[var(--border)] bg-[var(--bg-elevated)]/60'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <motion.span
                  animate={isActive ? { scale: [1, 1.35, 1] } : { scale: 1 }}
                  transition={{ duration: 1.6, repeat: isActive ? Infinity : 0 }}
                  className={`w-1.5 h-1.5 rounded-full ${
                    isActive ? 'bg-emerald-400' : isTripped ? 'bg-amber-400' : 'bg-[var(--fg-muted)]'
                  }`}
                />
                <div>
                  <div className="text-xs font-medium text-[var(--fg)]">{r.name}</div>
                  <div className="text-[11px] text-[var(--fg-muted)]">{r.role}</div>
                </div>
              </div>
              <motion.span
                key={`${r.name}-${r.latency}`}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: i * 0.04 }}
                className={`text-[11px] font-mono-ui ${
                  isActive ? 'text-emerald-400' : isTripped ? 'text-amber-400' : 'text-[var(--fg-muted)]'
                }`}
              >
                {r.latency}
              </motion.span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive Code vs Preview Toggle Showcase.
 */
function SandboxShowcase() {
  const [mode, setMode] = useState('preview');

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[var(--border)] flex items-center justify-between">
        <span className="text-xs font-mono-ui text-[var(--fg-muted)]">SANDBOX · clock.svg</span>
        <AnimatedTabs
          layoutId="landing-sandbox-mode"
          value={mode}
          onChange={setMode}
          items={[
            { value: 'preview', label: 'Preview' },
            { value: 'code', label: 'Code' },
          ]}
        />
      </div>

      <div className="p-5 min-h-[175px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {mode === 'preview' ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: EASE_ENTER }}
              className="flex items-center gap-6"
            >
              <div className="relative w-24 h-24 rounded-full border border-[var(--border-strong)] flex items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 rounded-full border border-dashed border-white/20"
                />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                  className="w-0.5 h-8 bg-[var(--fg)] origin-bottom -translate-y-4 rounded-full"
                />
                <span className="w-2 h-2 rounded-full bg-[var(--fg)] relative z-10" />
              </div>
              <div className="space-y-1 text-left">
                <div className="text-xs font-medium text-[var(--fg)]">Isolated iframe runtime</div>
                <div className="text-[11px] font-mono-ui text-[var(--fg-muted)]">
                  HTML · SVG · 1-click inspect
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.pre
              key="code"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: EASE_ENTER }}
              className="w-full p-3 rounded-lg bg-[var(--code-bg)] border border-[var(--border)] text-[11.5px] font-mono-ui text-zinc-300 overflow-x-auto"
            >
              <code>{`<svg viewBox="0 0 100 100">\n  <circle cx="50" cy="50" r="44" stroke="#fff" />\n  <line x1="50" y1="50" x2="50" y2="18" />\n</svg>`}</code>
            </motion.pre>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const chatCtx = useChatContext();
  const [selectedPersona, setSelectedPersona] = useState('female_assistant');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const progressX = useSpring(scrollYProgress, { stiffness: 200, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleStart = (personaId) => {
    const target = personaId || selectedPersona;
    if (chatCtx?.setActivePersona) {
      chatCtx.setActivePersona(target);
    } else {
      try {
        localStorage.setItem('pramiti_active_persona', target);
      } catch {}
    }
    if (onGoogleSignIn) {
      setIsSigningIn(true);
      onGoogleSignIn();
    }
  };

  const tabItems = PERSONA_KEYS.map((id) => ({
    value: id,
    label: PERSONA_META[id].shortName,
    dot: PERSONA_META[id].accent,
  }));

  const cmdItems = [
    ...PERSONA_KEYS.map((id) => ({
      id: `p-${id}`,
      label: `Preview ${PERSONA_META[id].name}`,
      group: PERSONA_META[id].tag,
      dot: PERSONA_META[id].accent,
      onSelect: () => setSelectedPersona(id),
    })),
    {
      id: 'signin',
      label: isAuthenticated ? 'Open Workspace' : 'Continue with Google',
      hint: 'Enter',
      onSelect: () => handleStart(selectedPersona),
    },
    {
      id: 'arch',
      label: 'Jump to Routing & Sandbox',
      group: 'Section',
      onSelect: () => document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' }),
    },
  ];

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--fg)] relative flex flex-col selection:bg-white/20">
      {/* Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: progressX, transformOrigin: '0%' }}
        className="fixed top-0 left-0 right-0 h-[1.5px] bg-white/70 z-50 pointer-events-none"
      />

      {/* Ambient Architectural Grid */}
      <div className="fixed inset-0 bg-studio-grid pointer-events-none" />

      {/* Top Bar */}
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: EASE_ENTER }}
        className="sticky top-0 z-30 h-14 px-5 sm:px-8 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md flex items-center justify-between"
      >
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Pramiti"
            className="w-6 h-6 rounded-md object-cover border border-[var(--border-strong)]"
          />
          <span className="text-sm font-semibold tracking-tight">Pramiti</span>
        </div>

        <div className="flex items-center gap-2.5">
          <TactileButton
            type="button"
            onClick={() => setCmdOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-[var(--border)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] text-xs font-mono-ui text-[var(--fg-muted)] hover:text-[var(--fg)] cursor-pointer transition-colors"
          >
            <Command className="w-3 h-3" />
            <span>K</span>
          </TactileButton>

          <TactileButton
            type="button"
            onClick={() => handleStart()}
            disabled={isSigningIn}
            className="px-3.5 py-1.5 rounded-lg bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--btn-fg)] text-xs font-medium cursor-pointer transition-colors"
          >
            {isSigningIn ? 'Signing in...' : isAuthenticated ? 'Open workspace' : 'Sign in'}
          </TactileButton>
        </div>
      </motion.header>

      {/* Auth Error */}
      <AnimatePresence>
        {authError && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-auto mt-4 px-4 py-2 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] text-xs font-mono-ui border border-[var(--danger)]/20 z-20"
          >
            {authError}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Stage */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-24 space-y-28">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left: Choreographed Type */}
          <div className="lg:col-span-5 space-y-6">
            <ClipReveal delay={0.05}>
              <h1 className="text-4xl sm:text-5xl lg:text-[54px] leading-[1.04] tracking-[-0.035em] font-semibold">
                Built to talk back.
              </h1>
            </ClipReveal>
            <ClipReveal delay={0.14}>
              <div className="text-3xl sm:text-4xl lg:text-[46px] leading-[1.08] font-serif-display italic text-[var(--fg-secondary)]">
                Not another polite bot.
              </div>
            </ClipReveal>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_ENTER }}
              className="text-sm sm:text-[15px] leading-relaxed text-[var(--fg-secondary)] max-w-md"
            >
              Switch between Hinglish banter with Pramiti, dry comebacks from Nobody, or
              straight technical answers in Coder. Coded by Aman Mishra.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.34, ease: EASE_ENTER }}
              className="pt-2 flex flex-wrap items-center gap-3.5"
            >
              <MagneticButton
                type="button"
                onClick={() => handleStart()}
                disabled={isSigningIn}
                className="group px-5 py-2.5 rounded-lg bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--btn-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{isSigningIn ? 'Connecting...' : 'Continue with Google'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                className="text-xs font-mono-ui text-[var(--fg-muted)] hover:text-[var(--fg)] transition-colors cursor-pointer"
              >
                Press ⌘K
              </button>
            </motion.div>
          </div>

          {/* Right: Live Interactive Streaming Console */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE_ENTER }}
            className="lg:col-span-7 space-y-3"
          >
            <div className="overflow-x-auto no-scrollbar">
              <AnimatedTabs
                items={tabItems}
                value={selectedPersona}
                onChange={setSelectedPersona}
                layoutId="hero-persona-tabs"
              />
            </div>

            <LivePersonaConsole personaKey={selectedPersona} onLaunch={handleStart} />
          </motion.div>
        </section>

        {/* Scroll-Choreographed Split Showcase (NO flashcards) */}
        <section
          id="architecture"
          className="pt-16 border-t border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-12 items-start"
        >
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <ScrollReveal>
              <div className="text-[11px] font-mono-ui text-[var(--fg-muted)] uppercase tracking-widest">
                Under the hood
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-2">
                Fast failover, zero stale history.
              </h2>
              <p className="text-sm leading-relaxed text-[var(--fg-secondary)] mt-3">
                Requests stream on Gemini 3.8 Flash first and automatically switch to Groq
                Llama 3.3 70B or OpenRouter if latency spikes. Inactive threads expire after
                seven days.
              </p>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <ScrollReveal delay={0.05}>
              <FailoverSimulator />
            </ScrollReveal>
            <ScrollReveal delay={0.1}>
              <SandboxShowcase />
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-auto border-t border-[var(--border)] px-5 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
          <span>Pramiti · Coded by Aman Mishra</span>
          <span className="font-mono-ui text-[11px]">
            Gemini 3.8 Flash · Groq Llama 3.3 · OpenRouter
          </span>
        </div>
      </footer>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} items={cmdItems} />
    </div>
  );
}
