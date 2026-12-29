import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import LivingCanvas from './LivingCanvas';
import PramitiLogo from './PramitiLogo';
import { useChatContext } from '../context/ChatContext';
import { MOTION_EASE, SPRING_SNAPPY, buttonTap } from '../config/motion';

const MODES = [
  {
    id: 'female_assistant',
    name: 'Pramiti',
    summary: 'Friendly, casual conversation in English or Hinglish.'
  },
  {
    id: 'coding_specialist',
    name: 'Coding',
    summary: 'Clear code, debugging, and technical explanations.'
  },
  {
    id: 'general_assistant',
    name: 'General',
    summary: 'Straightforward answers for everyday questions and research.'
  },
  {
    id: 'nobody',
    name: 'Nobody',
    summary: 'Short, dry, sarcastic replies with no extra fluff.'
  },
  {
    id: 'executive_brief',
    name: 'Brief',
    summary: 'Concise bullet-point summaries focused on key takeaways.'
  }
];

const HIGHLIGHTS = [
  {
    title: 'Reliable replies',
    text: 'Switches to a backup AI provider automatically if the primary one is busy.'
  },
  {
    title: 'Live code preview',
    text: 'Open and test generated HTML or SVG right inside the workspace.'
  },
  {
    title: 'Built-in privacy',
    text: 'Temporary images clear from memory and chat history auto-deletes after 7 days.'
  }
];

export default function LandingPage({ onGoogleSignIn, authError, isAuthenticated }) {
  const chatCtx = useChatContext();
  const [selectedMode, setSelectedMode] = useState(0);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const handleLaunch = (modeId) => {
    const targetMode = modeId || MODES[selectedMode].id;
    if (chatCtx && chatCtx.setActivePersona) {
      chatCtx.setActivePersona(targetMode);
    } else {
      try {
        localStorage.setItem('pramiti_active_persona', targetMode);
      } catch (_) {}
    }

    if (onGoogleSignIn) {
      setIsSigningIn(true);
      onGoogleSignIn();
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto overflow-x-hidden bg-[#060607] text-white selection:bg-[#FACC15]/35 selection:text-white relative flex flex-col">
      <LivingCanvas className="opacity-45" />

      {/* Minimal Header */}
      <header className="sticky top-0 left-0 right-0 h-16 px-5 sm:px-10 flex items-center justify-between z-40 bg-[#060607]/90 backdrop-blur-md border-b border-white/[0.1]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/15 bg-[#11141D] flex items-center justify-center shrink-0">
            <PramitiLogo className="w-full h-full" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-white">
            Pramiti
          </span>
        </div>

        <motion.button
          whileTap={buttonTap}
          onClick={() => handleLaunch()}
          disabled={isSigningIn}
          className="px-4 py-2 rounded-lg bg-white text-[#060607] hover:bg-[#FACC15] text-xs font-semibold transition-colors cursor-pointer"
        >
          {isSigningIn ? 'Connecting...' : (isAuthenticated ? 'Open Workspace' : 'Sign in')}
        </motion.button>
      </header>

      {/* Auth Error Notice */}
      {authError && (
        <div className="mx-5 sm:mx-auto mt-4 max-w-xl px-4 py-2.5 bg-rose-500/15 border border-rose-500/40 text-rose-200 rounded-lg text-xs relative z-20">
          {authError}
        </div>
      )}

      {/* Main Content — Even Brightness, Clean Flow */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 sm:px-10 py-12 sm:py-16 flex flex-col justify-center gap-12 sm:gap-14 relative z-20">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: MOTION_EASE.premium }}
          className="space-y-5 max-w-2xl"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.08] text-white">
            Chat, write, and code with Pramiti.
          </h1>
          <p className="text-base sm:text-lg text-[#D4D4D8] leading-relaxed">
            A simple, private AI workspace with five chat styles, file uploads, and live code previews.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={buttonTap}
              onClick={() => handleLaunch()}
              disabled={isSigningIn}
              className="px-6 py-3 rounded-lg bg-[#FACC15] hover:bg-[#FDE047] text-[#060607] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <span>{isSigningIn ? 'Signing in...' : (isAuthenticated ? 'Go to Workspace' : 'Continue with Google')}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.section>

        {/* Three Plain-English Highlights */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.08, ease: MOTION_EASE.premium }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 border-t border-white/[0.12] pt-8"
        >
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <h2 className="text-sm font-semibold text-white">
                {item.title}
              </h2>
              <p className="text-sm text-[#D4D4D8] leading-relaxed">
                {item.text}
              </p>
            </div>
          ))}
        </motion.section>

        {/* Simple Mode Switcher */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14, ease: MOTION_EASE.premium }}
          className="border-t border-white/[0.12] pt-8 space-y-5"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-white/[0.12] pb-3">
            {MODES.map((mode, idx) => {
              const isSelected = selectedMode === idx;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    setSelectedMode(idx);
                    if (chatCtx && chatCtx.setActivePersona) {
                      chatCtx.setActivePersona(mode.id);
                    }
                  }}
                  className={`relative pb-1.5 text-sm font-medium transition-colors cursor-pointer ${
                    isSelected ? 'text-[#FACC15]' : 'text-[#D4D4D8] hover:text-white'
                  }`}
                >
                  {mode.name}
                  {isSelected && (
                    <motion.span
                      layoutId="landingModeLine"
                      transition={SPRING_SNAPPY}
                      className="absolute left-0 right-0 -bottom-[13px] h-[2px] bg-[#FACC15]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={MODES[selectedMode].id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: MOTION_EASE.premium }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <p className="text-sm sm:text-base text-[#E4E4E7]">
                {MODES[selectedMode].summary}
              </p>
              <motion.button
                whileTap={buttonTap}
                onClick={() => handleLaunch(MODES[selectedMode].id)}
                disabled={isSigningIn}
                className="text-sm font-semibold text-[#FACC15] hover:text-[#FDE047] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <span>Start with {MODES[selectedMode].name}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </motion.div>
          </AnimatePresence>
        </motion.section>
      </main>

      {/* Quiet Footer */}
      <footer className="px-5 sm:px-10 py-6 border-t border-white/[0.1] relative z-20">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4 text-xs text-[#D4D4D8]">
          <span>Pramiti</span>
          <span>Created by Aman Mishra</span>
        </div>
      </footer>
    </div>
  );
}
