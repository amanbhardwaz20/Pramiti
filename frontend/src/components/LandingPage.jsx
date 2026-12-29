import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sun, Moon } from 'lucide-react';
import { PERSONA_META } from '../config/themes';
import { useThemeContext } from '../context/ThemeContext';
import { useChatContext } from '../context/ChatContext';
import {
  AnimatedTabs,
  TactileButton,
  TextReveal,
  EASE_OUT,
} from './ui/primitives';

const PERSONA_ORDER = [
  'female_assistant',
  'nobody',
  'coding_specialist',
  'general_assistant',
  'executive_brief',
];

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const { activeTheme, toggleTheme } = useThemeContext();
  const chatCtx = useChatContext();
  const [selectedPersona, setSelectedPersona] = useState('female_assistant');
  const [isSigningIn, setIsSigningIn] = useState(false);

  const current = PERSONA_META[selectedPersona];

  const tabItems = PERSONA_ORDER.map((id) => ({
    value: id,
    label: PERSONA_META[id].shortName,
    dot: PERSONA_META[id].accent,
  }));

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

  return (
    <div className="min-h-screen w-full bg-[var(--bg)] text-[var(--fg)] relative flex flex-col">
      {/* Subtle hairline drafting grid */}
      <div className="fixed inset-0 bg-hairline-grid pointer-events-none opacity-60" />

      {/* Top Navigation */}
      <header className="sticky top-0 z-30 h-14 px-5 sm:px-8 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Pramiti"
            className="w-6 h-6 rounded-md object-cover border border-[var(--border-strong)]"
          />
          <span className="text-sm font-semibold tracking-tight">Pramiti</span>
        </div>

        <div className="flex items-center gap-2">
          <TactileButton
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-secondary)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            {activeTheme === 'carbon' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </TactileButton>

          <TactileButton
            type="button"
            onClick={() => handleStart()}
            disabled={isSigningIn}
            className="px-3.5 py-1.5 rounded-lg bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-fg)] text-xs font-medium cursor-pointer transition-colors"
          >
            {isSigningIn ? 'Signing in...' : isAuthenticated ? 'Open workspace' : 'Sign in'}
          </TactileButton>
        </div>
      </header>

      {/* Error Banner */}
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

      {/* Main Split Editorial Hero */}
      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-24 pb-20 flex flex-col justify-between gap-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Copy & Action */}
          <div className="lg:col-span-6 space-y-7">
            <TextReveal>
              <h1 className="text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] tracking-[-0.03em] font-semibold">
                Five distinct voices.
                <br />
                <span className="font-serif-display italic font-normal text-[var(--fg-secondary)]">
                  One quiet workspace.
                </span>
              </h1>
            </TextReveal>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.12, ease: EASE_OUT }}
              className="text-sm sm:text-[15px] leading-relaxed text-[var(--fg-secondary)] max-w-md"
            >
              Chat in Hinglish with Pramiti, get humbled by Nobody, debug systems with Coder,
              or condense notes in Brief. Built by Aman Mishra with automatic multi-provider
              failover and 7-day history cleanup.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <TactileButton
                type="button"
                onClick={() => handleStart()}
                disabled={isSigningIn}
                className="group px-5 py-2.5 rounded-lg bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-fg)] text-sm font-medium inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>{isSigningIn ? 'Connecting...' : 'Continue with Google'}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </TactileButton>

              <span className="text-xs font-mono-ui text-[var(--fg-muted)] px-1">
                Free · No card required
              </span>
            </motion.div>
          </div>

          {/* Right Column: Live Interactive Persona Preview */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: EASE_OUT }}
            className="lg:col-span-6 w-full"
          >
            <div className="mb-3 overflow-x-auto no-scrollbar">
              <AnimatedTabs
                items={tabItems}
                value={selectedPersona}
                onChange={setSelectedPersona}
                layoutId="landing-persona-tab"
              />
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] overflow-hidden">
              {/* Preview Header */}
              <div className="px-4 py-2.5 border-b border-[var(--border)] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-2 rounded-full transition-colors duration-200"
                    style={{ backgroundColor: current.accent }}
                  />
                  <span className="text-xs font-medium">{current.name}</span>
                  <span className="text-xs text-[var(--fg-muted)]">· {current.role}</span>
                </div>
                <span className="text-[10px] font-mono-ui text-[var(--fg-muted)]">
                  preview
                </span>
              </div>

              {/* Animated Exchange */}
              <div className="p-5 min-h-[210px] flex flex-col justify-between gap-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedPersona}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="space-y-4"
                  >
                    {/* User message */}
                    <div className="flex justify-end">
                      <div className="max-w-[82%] px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[13px] leading-relaxed">
                        {current.sampleUser}
                      </div>
                    </div>

                    {/* Assistant reply */}
                    <div className="flex items-start gap-2.5">
                      <span
                        className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: current.accent }}
                      />
                      <div className="text-[13px] leading-relaxed text-[var(--fg-secondary)] whitespace-pre-line">
                        {current.sampleReply}
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between">
                  <span className="text-[11px] text-[var(--fg-muted)] truncate pr-3">
                    {current.sub}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStart(selectedPersona)}
                    className="text-xs font-medium text-[var(--fg)] hover:underline underline-offset-4 shrink-0 cursor-pointer"
                  >
                    Try {current.shortName} →
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Hairline Architecture Notes Row (No cliché feature card grid) */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-[var(--border)]"
        >
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-ui text-[var(--fg-muted)]">01 · ROUTING</div>
            <h2 className="text-sm font-semibold">Gemini 3.8 Flash + failover</h2>
            <p className="text-[13px] leading-relaxed text-[var(--fg-secondary)]">
              Primary multimodal streaming on Gemini 3.8 Flash, with automatic fallback to
              Groq Llama 3.3 70B and OpenRouter free tiers if a provider stalls.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-ui text-[var(--fg-muted)]">02 · PRIVACY</div>
            <h2 className="text-sm font-semibold">7-day auto-purge</h2>
            <p className="text-[13px] leading-relaxed text-[var(--fg-secondary)]">
              Inactive threads and messages expire automatically after seven days. Images
              are compressed client-side before upload.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="text-[11px] font-mono-ui text-[var(--fg-muted)]">03 · WORKSPACE</div>
            <h2 className="text-sm font-semibold">Built for reading & code</h2>
            <p className="text-[13px] leading-relaxed text-[var(--fg-secondary)]">
              Clean markdown formatting, copy-ready code blocks, isolated HTML/SVG preview
              sandbox, and keyboard shortcuts throughout.
            </p>
          </div>
        </motion.section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--border)] px-5 sm:px-8 py-5">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--fg-muted)]">
          <span>Pramiti · Built by Aman Mishra</span>
          <span className="font-mono-ui text-[11px]">
            Gemini 3.8 Flash · Llama 3.3 70B · OpenRouter
          </span>
        </div>
      </footer>
    </div>
  );
}
