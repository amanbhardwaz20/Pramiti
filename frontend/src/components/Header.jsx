import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronDown, Sparkles, Code, Bot, FileText, Check,
  Menu, UserX, Crown,
  LogOut, Shield, Settings, ArrowLeft
} from 'lucide-react';
import { useChatContext } from '../context/ChatContext';
import { dropdownPopover, buttonTap } from '../config/motion';
import PramitiLogo from './PramitiLogo';

export default function Header({
  activePersona: propPersona,
  onSelectPersona: propOnSelectPersona,
  activeModel: propModel,
  onSelectModel: propOnSelectModel,
  onToggleSidebar,
  onNewThread,
  onOpenPreferences,
  onOpenAdmin,
  onBackToChat,
  user,
  onLogout,
  currentView = 'chat',
  isModalOpen = false
}) {
  const chatCtx = useChatContext();

  const [personaOpen, setPersonaOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const personaRef = useRef(null);
  const modelRef = useRef(null);
  const profileRef = useRef(null);

  const showChatSelectors = currentView === 'chat' && !isModalOpen;

  const activePersona = propPersona || chatCtx.activePersona || 'female_assistant';
  const activeModel = propModel || chatCtx.activeModel || 'google/gemini-4-helium';

  const userEmail = user?.email || 'User';
  const userName = user?.user_metadata?.full_name || userEmail.split('@')[0] || 'Explorer';
  const isSuperAdmin = userEmail === 'amankumarmishra341@gmail.com' || user?.role === 'super_admin';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        e.target.closest('[role="dialog"]') ||
        e.target.closest('.fixed.inset-0') ||
        e.target.closest('.fixed.z-\\[100\\]')
      ) {
        return;
      }
      if (personaRef.current && !personaRef.current.contains(e.target)) {
        setPersonaOpen(false);
      }
      if (modelRef.current && !modelRef.current.contains(e.target)) {
        setModelOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPersona = (id) => {
    if (chatCtx.setActivePersona) {
      chatCtx.setActivePersona(id);
    } else {
      if (propOnSelectPersona) propOnSelectPersona(id);
      try {
        localStorage.setItem('pramiti_active_persona', id);
      } catch (e) {
        console.warn('LocalStorage persona save error:', e);
      }
    }
    setPersonaOpen(false);
  };

  const handleSelectModel = (id) => {
    if (chatCtx.setActiveModel) {
      chatCtx.setActiveModel(id, true);
    } else {
      if (propOnSelectModel) propOnSelectModel(id);
      try {
        localStorage.setItem('pramiti_active_model', id);
      } catch (e) {
        console.warn('LocalStorage model save error:', e);
      }
    }
    setPersonaOpen(false);
    setModelOpen(false);
  };

  const personas = [
    {
      id: 'female_assistant',
      label: 'Female Assistant (Pramiti)',
      icon: Sparkles,
      avatar: '🌸',
      desc: 'Warm & witty Hinglish companion. By Aman Mishra.'
    },
    {
      id: 'coding_specialist',
      label: 'Coding Specialist',
      icon: Code,
      avatar: '💻',
      desc: 'System architecture & clean code. Engineered with Aman.'
    },
    {
      id: 'general_assistant',
      label: 'General Assistant',
      icon: Bot,
      avatar: '🤖',
      desc: 'Multilingual reasoning & structured facts.'
    },
    {
      id: 'nobody',
      label: 'Nobody',
      icon: UserX,
      avatar: '😏',
      desc: 'Smart enough to help. Too bored to care.'
    },
    {
      id: 'executive_brief',
      label: 'Executive Brief',
      icon: FileText,
      avatar: '📊',
      desc: 'Actionable executive insights & zero fluff.'
    }
  ];

  const models = [
    { id: 'google/gemini-4-helium', label: 'Gemini 4 Helium', badgeLabel: 'Gemini 4 Helium', shortLabel: 'Gemini', tag: 'Primary Vision/Text' },
    { id: 'openai/gpt-oss-120b', label: 'Groq: GPT-OSS 120B', badgeLabel: 'GPT-OSS 120B', shortLabel: 'GPT-OSS', tag: 'Fast Sub-second' },
    { id: 'google/gemini-4-carbon', label: 'Gemini 4 Carbon', badgeLabel: 'Gemini 4 Carbon', shortLabel: 'Carbon', tag: 'Deep Reasoning' },
    { id: 'qwen/qwen3.8-27b', label: 'Groq: Qwen 3.8 27B', badgeLabel: 'Qwen 3.8 27B', shortLabel: 'Qwen', tag: 'Multimodal Vision' },
    { id: 'openrouter/free', label: 'OpenRouter Free', badgeLabel: 'OpenRouter', shortLabel: 'Auto', tag: 'Failover' }
  ];

  const currentPersona = personas.find(p => p.id === activePersona || (p.id.startsWith('female') && (activePersona || '').startsWith('female'))) || personas[0];
  const currentModel = models.find(m => m.id === activeModel || (m.id.includes('gemini-4-helium') && (activeModel || '').includes('gemini-4-h')) || (m.id.includes('gpt-oss') && (activeModel || '').includes('gpt-oss'))) || models[0];

  return (
    <header className="h-14 sm:h-16 safe-top bg-[var(--bg-root)]/90 backdrop-blur-2xl border-b border-[var(--border-subtle)] text-[var(--text-main)] w-full flex items-center justify-between gap-1.5 sm:gap-4 px-2.5 sm:px-6 shrink-0 z-30 select-none relative transition-colors duration-200" role="banner">
      {/* Left: Gemini-style Menu Toggle + Pramiti Logo */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {currentView === 'admin' ? (
          <motion.button
            whileTap={buttonTap}
            onClick={() => onBackToChat ? onBackToChat() : window.history.back()}
            className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] text-[var(--text-main)] transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold shadow-sm"
            title="Return to Chat"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span className="hidden sm:inline">Back</span>
          </motion.button>
        ) : (
          <>
            {/* Sidebar / History Drawer Toggle */}
            <motion.button
              whileTap={buttonTap}
              onClick={onToggleSidebar}
              className="p-1.5 sm:p-2 rounded-xl text-[var(--text-sub)] hover:text-[var(--text-main)] hover:bg-[var(--bg-chip)] border border-transparent hover:border-[var(--border-subtle)] transition-all cursor-pointer flex items-center justify-center shrink-0"
              title="Toggle Chat History (⌘K)"
              aria-label="Chat History"
            >
              <Menu className="w-5 h-5" />
            </motion.button>

            {/* Original Pramiti Logo */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={buttonTap}
              className="flex items-center gap-2 cursor-pointer select-none shrink-0"
              onClick={onNewThread}
              title="Pramiti AI"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl overflow-hidden border border-[var(--border-strong)] bg-[#11141D] shadow-sm flex items-center justify-center shrink-0">
                <PramitiLogo className="w-full h-full" />
              </div>
              <span className="font-serif-luxury italic text-lg sm:text-xl text-[var(--text-main)] tracking-tight hidden sm:inline font-bold">
                Pramiti
              </span>
            </motion.div>
          </>
        )}
      </div>

      {!showChatSelectors ? (
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-main)]">
          <span className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center gap-1.5 font-mono-code text-[11px] sm:text-xs">
            <Crown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
            <span>Super Admin</span>
          </span>
        </div>
      ) : (
        /* Center: Persona & Model Switcher Capsules */
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Persona Switcher Pill */}
          <div ref={personaRef} className="relative shrink-0">
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => setPersonaOpen(!personaOpen)}
              aria-expanded={personaOpen}
              className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 sm:py-1.5 bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-chip)] hover:border-[var(--accent-border)] rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer text-[var(--text-main)] transition-colors shadow-sm"
            >
              <span className="text-xs">{currentPersona.avatar}</span>
              <span className="hidden md:inline">{currentPersona.label}</span>
              <ChevronDown className={`w-3 h-3 text-[var(--text-muted)] transition-transform duration-150 ${personaOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
              {personaOpen && (
                <motion.div
                  variants={dropdownPopover}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:top-full sm:left-1/2 sm:-translate-x-1/2 mt-2 z-50 sm:w-72 bg-[var(--bg-elevated)] backdrop-blur-2xl rounded-2xl p-2 shadow-2xl flex flex-col gap-1 text-xs border border-[var(--border-strong)] text-[var(--text-main)]"
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-mono-code text-[var(--text-muted)] tracking-wider font-semibold">
                    Select Persona
                  </div>
                  {personas.map(p => {
                    const isSelected = p.id === activePersona;
                    return (
                      <motion.button
                        key={p.id}
                        type="button"
                        whileTap={buttonTap}
                        onClick={() => handleSelectPersona(p.id)}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-colors cursor-pointer ${
                          isSelected ? 'theme-pill-active border font-semibold' : 'hover:bg-[var(--bg-chip-hover)] text-[var(--text-sub)]'
                        }`}
                      >
                        <span className="text-base shrink-0">{p.avatar}</span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-[var(--text-main)]">{p.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">{p.desc}</div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[var(--accent-primary)] shrink-0" />}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Model Switcher Pill */}
          <div ref={modelRef} className="relative shrink-0">
            <motion.button
              type="button"
              whileTap={buttonTap}
              onClick={() => setModelOpen(!modelOpen)}
              aria-expanded={modelOpen}
              className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-chip)] hover:border-[var(--accent-border)] rounded-full text-xs font-semibold text-[var(--text-sub)] hover:text-[var(--text-main)] transition-colors cursor-pointer shadow-sm"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse shrink-0" />
              <span className="font-mono-code text-[11px] hidden sm:inline">{currentModel.badgeLabel}</span>
              <span className="font-mono-code text-[11px] sm:hidden">{currentModel.shortLabel || 'AI'}</span>
              <ChevronDown className={`w-3 h-3 text-[var(--text-muted)] transition-transform duration-150 ${modelOpen ? 'rotate-180' : ''}`} />
            </motion.button>

            <AnimatePresence>
              {modelOpen && (
                <motion.div
                  variants={dropdownPopover}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:top-full sm:right-0 mt-2 z-50 sm:w-72 bg-[var(--bg-elevated)] backdrop-blur-2xl rounded-2xl p-2 shadow-2xl flex flex-col gap-1 text-xs border border-[var(--border-strong)] text-[var(--text-main)]"
                >
                  <div className="px-3 py-1.5 text-[10px] uppercase font-mono-code text-[var(--text-muted)] tracking-wider font-semibold">
                    Select Model
                  </div>
                  {models.map(m => {
                    const isSelected = m.id === activeModel;
                    return (
                      <motion.button
                        key={m.id}
                        type="button"
                        whileTap={buttonTap}
                        onClick={() => handleSelectModel(m.id)}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected ? 'theme-pill-active border font-semibold' : 'hover:bg-[var(--bg-chip-hover)] text-[var(--text-sub)]'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-semibold font-mono-code text-[var(--text-main)]">{m.label}</div>
                          <div className="text-[10px] text-[var(--text-muted)]">{m.tag}</div>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[var(--accent-primary)]" />}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Right: Direct Profile Capsule & Dropdown */}
      <div className="flex items-center shrink-0" ref={profileRef}>
        <div className="relative">
          <motion.button
            whileTap={buttonTap}
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1 rounded-full bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] hover:border-[var(--accent-border)] transition-colors cursor-pointer group shadow-sm shrink-0"
            title="User Profile"
          >
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full theme-btn-accent font-bold text-[11px] sm:text-xs flex items-center justify-center border border-white/20 shrink-0">
              {userEmail.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-semibold text-[var(--text-main)] max-w-[90px] truncate hidden lg:inline">
              {userName}
            </span>
            <ChevronDown className={`w-3 h-3 text-[var(--text-muted)] group-hover:text-[var(--text-main)] transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
          </motion.button>

          {/* Profile Dropdown Popover */}
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                variants={dropdownPopover}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:top-full sm:right-0 mt-2 z-50 sm:w-64 bg-[var(--bg-elevated)] backdrop-blur-2xl rounded-2xl p-2.5 shadow-2xl border border-[var(--border-strong)] text-[var(--text-main)]"
              >
                {/* User Bio Header */}
                <div className="p-2.5 border-b border-[var(--border-subtle)] mb-1.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full theme-btn-accent font-bold text-sm flex items-center justify-center border border-white/20 shrink-0">
                      {userEmail.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-[var(--text-main)] truncate">{userName}</div>
                      <div className="text-[10px] text-[var(--text-muted)] font-mono-code truncate" title={userEmail}>
                        {userEmail}
                      </div>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <div className="mt-2.5 px-2.5 py-1 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent-border)] text-[var(--accent-primary)] text-[10px] font-mono-code flex items-center gap-1.5 font-semibold">
                      <Crown className="w-3 h-3" />
                      <span>Super Admin Access</span>
                    </div>
                  )}
                </div>

                {/* Actions List */}
                <div className="space-y-0.5 text-xs">
                  {isSuperAdmin && onOpenAdmin && (
                    <motion.button
                      whileTap={buttonTap}
                      onClick={() => {
                        onOpenAdmin();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--accent-soft)] text-[var(--accent-primary)] transition-colors cursor-pointer text-left font-medium"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>Super Admin Console</span>
                    </motion.button>
                  )}

                  {onOpenPreferences && (
                    <motion.button
                      whileTap={buttonTap}
                      onClick={() => {
                        onOpenPreferences();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--bg-chip-hover)] text-[var(--text-sub)] hover:text-[var(--text-main)] transition-colors cursor-pointer text-left font-medium"
                    >
                      <Settings className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                      <span>Preferences & Themes</span>
                    </motion.button>
                  )}

                  {onLogout && (
                    <motion.button
                      whileTap={buttonTap}
                      onClick={() => {
                        onLogout();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-rose-500/15 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer text-left font-semibold border-t border-[var(--border-subtle)] mt-1 pt-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Log Out</span>
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
