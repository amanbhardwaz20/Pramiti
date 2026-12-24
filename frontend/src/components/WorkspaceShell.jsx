import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Header from './Header';
import ConstellationMenu from './ConstellationMenu';
import EditorialFeed from './EditorialFeed';
import SpotlightInput, { PERSONA_DETAILS } from './SpotlightInput';
import LivingCanvas from './LivingCanvas';
import PreferencesModal from './PreferencesModal';
import AdminConsole from './admin/AdminConsole';
import { useChatStream } from '../hooks/useChatStream';
import { supabase } from '../config/supabaseClient';
import { useChatContext } from '../context/ChatContext';
import { MOTION_EASE, MOTION_DURATION, scaleFade, buttonTap } from '../config/motion';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

export default function WorkspaceShell({ user, onLogout }) {
  const chatCtx = useChatContext();
  const activePersona = chatCtx.activePersona || 'general_assistant';
  const setActivePersona = chatCtx.setActivePersona || (() => {});
  const activeModel = chatCtx.activeModel || 'google/gemini-3.6-flash';
  const setActiveModel = chatCtx.setActiveModel || (() => {});

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [currentView, setCurrentView] = useState(() => {
    return window.location.pathname.includes('/admin') ? 'admin' : 'chat';
  });
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(() => `t-${Date.now()}`);
  const [previewCodeModal, setPreviewCodeModal] = useState(null);

  const navigateToView = useCallback((view, threadId = null) => {
    setCurrentView(view);
    if (threadId) {
      setActiveThreadId(threadId);
    }
    const stateObj = { view, threadId: threadId || activeThreadId };
    const path = view === 'admin' ? '/admin' : '/';
    window.history.pushState(stateObj, '', path);
  }, [activeThreadId]);

  // Browser Back/Forward navigation listener
  useEffect(() => {
    const handlePopState = (event) => {
      const state = event.state;
      if (state && state.view) {
        setCurrentView(state.view);
        if (state.threadId) {
          setActiveThreadId(state.threadId);
        }
      } else {
        if (window.location.pathname.includes('/admin')) {
          setCurrentView('admin');
        } else {
          setCurrentView('chat');
        }
      }
      setIsMenuOpen(false);
      setIsPreferencesOpen(false);
      setPreviewCodeModal(null);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // 1. Initial cached threads loader with 7-day auto-purge filter
  useEffect(() => {
    try {
      if (user?.id) {
        const cached = localStorage.getItem(`pramiti_${user.id}_saved_threads`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
            const validLocalThreads = parsed.filter(t => {
              const lastActivity = t.updatedAt || t.updated_at || t.createdAt || t.created_at;
              if (!lastActivity) return true;
              return new Date(lastActivity).getTime() >= sevenDaysAgoMs;
            });

            if (validLocalThreads.length > 0) {
              setThreads(validLocalThreads);
              setActiveThreadId(validLocalThreads[0].id);
              return;
            }
          }
        }
      }
    } catch (e) {
      console.warn('Notice reading cached threads:', e);
    }

    const initialId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `123e4567-e89b-12d3-a456-${Date.now().toString().padStart(12, '0').slice(-12)}`;
    setThreads([{ id: initialId, title: 'New Chat', group: 'Today', updatedAt: new Date().toISOString() }]);
    setActiveThreadId(initialId);
  }, [user?.id]);

  // 2. Dynamic Auto-Titling Handler
  const handleAutoTitle = useCallback(async (targetThreadId, initialPromptOrTitle, isDirectTitle = false) => {
    if (!targetThreadId || !initialPromptOrTitle) return;

    if (isDirectTitle) {
      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, title: initialPromptOrTitle, isTitling: false } : t))
      );
      if (user?.id) {
        try {
          await supabase.from('threads').upsert(
            { id: targetThreadId, user_id: user.id, title: initialPromptOrTitle, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );
        } catch (_) {}
      }
      return;
    }

    const quickTitle = initialPromptOrTitle.length > 28 ? initialPromptOrTitle.slice(0, 28).trim() + '...' : initialPromptOrTitle.trim();
    
    setThreads(prev =>
      prev.map(t => (t.id === targetThreadId ? { ...t, title: quickTitle, isTitling: true } : t))
    );

    if (user?.id) {
      try {
        await supabase.from('threads').upsert(
          { id: targetThreadId, user_id: user.id, title: quickTitle, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );
      } catch (_) {}
    }

    try {
      const titleRes = await fetch(`${API_BASE_URL}/api/chat/auto-title`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initialPrompt: initialPromptOrTitle })
      });
      const titleData = await titleRes.json();
      const finalTitle = titleData && titleData.title ? titleData.title : quickTitle;

      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, title: finalTitle, isTitling: false } : t))
      );

      if (user?.id && targetThreadId) {
        await supabase.from('threads').upsert(
          { id: targetThreadId, user_id: user.id, title: finalTitle, updated_at: new Date().toISOString() },
          { onConflict: 'id' }
        );
      }
    } catch (e) {
      console.warn('Auto-titling fallback:', e);
      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, isTitling: false } : t))
      );
    }
  }, [user?.id]);

  // 3. Streaming Chat Hook
  const {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    regenerateResponse,
    stopStreaming
  } = useChatStream({ activeThreadId, user, activePersona, activeModel, onAutoTitle: handleAutoTitle, isInspectionMode: readOnlyMode });

  // 4. Thread Cleanups & DB sync
  const cleanupActiveIfEmpty = useCallback(async () => {
    if (!activeThreadId) return;
    const hasUserMsg = Array.isArray(messages) && messages.some(m => m.role === 'user' && m.content && m.content.trim().length > 0);
    if (!hasUserMsg) {
      const emptyId = activeThreadId;
      setThreads(prev => prev.filter(t => t.id !== emptyId));
      try {
        localStorage.removeItem(`pramiti_msgs_${emptyId}`);
      } catch (_) {}

      if (user?.id) {
        try {
          await supabase.from('messages').delete().eq('thread_id', emptyId);
          await supabase.from('threads').delete().eq('id', emptyId);
        } catch (_) {}
      }
    }
  }, [activeThreadId, messages, user?.id]);

  // 5. Fetch threads from Supabase
  const fetchThreads = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data: dbThreads, error: dbErr } = await supabase
        .from('threads')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!dbErr && dbThreads) {
        const { data: msgRows } = await supabase
          .from('messages')
          .select('thread_id')
          .eq('user_id', user.id);

        const activeMsgSet = new Set((msgRows || []).map(m => m.thread_id));
        const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

        const validThreads = dbThreads.filter(t => {
          const lastActivity = t.updated_at || t.created_at;
          const isRecent = !lastActivity || new Date(lastActivity).getTime() >= sevenDaysAgoMs;
          return isRecent && (activeMsgSet.has(t.id) || (t.title && t.title !== 'New Chat'));
        });

        setThreads(prev => {
          const map = new Map();

          // 1. Add valid DB threads (keyed by unique ID)
          validThreads.forEach(t => {
            const existingLocal = prev.find(p => p.id === t.id);
            const title = (t.title && t.title !== 'New Chat') 
              ? t.title 
              : (existingLocal?.title && existingLocal.title !== 'New Chat' ? existingLocal.title : (t.title || 'New Chat'));

            map.set(t.id, {
              id: t.id,
              title,
              group: 'Today',
              updatedAt: t.updated_at || t.created_at || new Date().toISOString()
            });
          });

          // 2. Add active or non-empty local threads
          prev.forEach(p => {
            if (!map.has(p.id) && (p.title !== 'New Chat' || p.id === activeThreadId)) {
              map.set(p.id, p);
            }
          });

          // 3. Sort by recent activity
          return Array.from(map.values()).sort((a, b) => {
            const timeA = new Date(a.updatedAt || 0).getTime();
            const timeB = new Date(b.updatedAt || 0).getTime();
            return timeB - timeA;
          });
        });
      }
    } catch (err) {
      console.warn('Fetch threads err:', err);
    }
  }, [user?.id, activeThreadId]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  // 6. Persistence of active threads to localStorage
  useEffect(() => {
    if (user?.id && threads.length > 0) {
      try {
        localStorage.setItem(`pramiti_${user.id}_saved_threads`, JSON.stringify(threads));
      } catch (_) {}
    }
  }, [threads, user?.id]);

  // 7. Global Keyboard Shortcuts (⌘K, ⌘N, Escape)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsMenuOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        handleNewThread();
      }
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        setIsPreferencesOpen(false);
        setPreviewCodeModal(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleNewThread = async () => {
    // If the currently active chat is already empty, just keep using it instead of generating multiple empty "New Chat" entries
    const hasUserMsg = Array.isArray(messages) && messages.some(m => m.role === 'user' && m.content && m.content.trim().length > 0);
    if (!hasUserMsg && activeThreadId) {
      setMessages([]);
      setReadOnlyMode(false);
      setCurrentView('chat');
      return;
    }

    await cleanupActiveIfEmpty();
    const newId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `123e4567-e89b-12d3-a456-${Date.now().toString().padStart(12, '0').slice(-12)}`;
    const newThreadObj = { id: newId, title: 'New Chat', group: 'Today', updatedAt: new Date().toISOString() };
    
    // Filter out previous empty "New Chat" placeholders so only 1 active new draft exists
    setThreads(prev => [newThreadObj, ...prev.filter(t => t.id !== newId && t.title !== 'New Chat')]);
    setActiveThreadId(newId);
    setMessages([]);
    setReadOnlyMode(false);
    setCurrentView('chat');
  };

  const handleDeleteThread = async (id) => {
    const remaining = threads.filter(t => t.id !== id);
    setThreads(remaining);
    try {
      localStorage.removeItem(`pramiti_msgs_${id}`);
      if (user?.id) localStorage.removeItem(`pramiti_${user.id}_msgs_${id}`);
    } catch (_) {}

    if (user?.id) {
      try {
        await supabase.from('messages').delete().eq('thread_id', id);
        await supabase.from('threads').delete().eq('id', id);
      } catch (_) {}
    }

    if (activeThreadId === id) {
      if (remaining.length > 0) {
        setActiveThreadId(remaining[0].id);
      } else {
        handleNewThread();
      }
    }
  };

  const messagesEndRef = useRef(null);

  // Auto-scroll to the bottom of the feed on new messages or during streaming
  useEffect(() => {
    const autoScrollSetting = localStorage.getItem('pramiti_auto_scroll');
    const isAutoScrollEnabled = autoScrollSetting === null || autoScrollSetting === 'true';

    if (isAutoScrollEnabled && messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isStreaming]);

  const hasMessages = Array.isArray(messages) && messages.length > 0;

  return (
    <div className="fixed inset-0 h-[100dvh] w-full bg-[var(--bg-root)] text-[var(--text-primary)] selection:bg-violet-500/30 overflow-hidden font-sans transition-colors duration-300 flex flex-col">
      {/* 3D WebGL Living Canvas in Background */}
      <LivingCanvas isGenerating={isStreaming} className="opacity-70" />

      {/* Constellation Navigation Drawer */}
      <ConstellationMenu
        isOpen={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={async (id) => {
          setReadOnlyMode(false);
          if (id !== activeThreadId) {
            await cleanupActiveIfEmpty();
            setActiveThreadId(id);
          }
          navigateToView('chat', id);
        }}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
        user={user}
        onLogout={onLogout}
        onOpenAdmin={() => navigateToView('admin')}
        activePersona={activePersona}
        activeModel={activeModel}
      />

      {/* Main Studio Viewport */}
      <div className="flex-1 flex flex-col h-full min-h-0 w-full relative z-10 overflow-hidden">
        {/* Floating Atelier Header */}
        <Header
          activePersona={activePersona}
          onSelectPersona={setActivePersona}
          activeModel={activeModel}
          onSelectModel={setActiveModel}
          onToggleSidebar={() => setIsMenuOpen(prev => !prev)}
          onNewThread={handleNewThread}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          onOpenAdmin={() => navigateToView('admin')}
          onBackToChat={() => navigateToView('chat')}
          user={user}
          onLogout={onLogout}
          currentView={currentView}
        />

        <AnimatePresence mode="wait">
          {currentView === 'admin' ? (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: MOTION_EASE.premium }}
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <AdminConsole
                user={user}
                onClose={() => navigateToView('chat')}
              />
            </motion.div>
          ) : (
            <motion.div
              key="chat-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: MOTION_EASE.premium }}
              className="flex-1 min-h-0 w-full max-w-4xl mx-auto flex flex-col h-full px-2 sm:px-6 lg:px-8 relative overflow-hidden"
            >
              {/* Error Notification Bar */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE.premium }}
                    className="my-2 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 flex items-center justify-between"
                  >
                    <span>⚠️ {error}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Scrollable Conversation Matrix or Centered Welcome Hero */}
              <div className="flex-1 min-h-0 w-full overflow-y-auto pt-2 sm:pt-6 px-1 no-scrollbar scroll-smooth flex flex-col">
                {!hasMessages ? (
                  /* Centered Persona Welcome Hero with Choreographed Persona Morph */
                  <div className="my-auto flex flex-col items-center justify-center text-center px-3 sm:px-4 py-4 sm:py-8 select-none relative">
                    {/* Ambient Persona Aura */}
                    <motion.div
                      key={`aura-${activePersona}`}
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, ease: MOTION_EASE.premium }}
                      className="absolute w-72 h-72 rounded-full blur-[90px] pointer-events-none"
                      style={{ background: PERSONA_DETAILS[activePersona]?.aura || 'rgba(139, 92, 246, 0.16)' }}
                    />

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activePersona}
                        initial={{ opacity: 0, y: 12, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.985 }}
                        transition={{ duration: MOTION_DURATION.standard, ease: MOTION_EASE.premium }}
                        className="relative z-10 flex flex-col items-center"
                      >
                        {/* Pramiti Logo + Active Persona Badge */}
                        <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
                          <motion.div
                            whileHover={{ rotate: 6, scale: 1.05 }}
                            className="w-8 h-8 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] shadow-md flex items-center justify-center"
                          >
                            <img src="/logo.png" alt="Pramiti Logo" className="w-full h-full object-cover rounded-[10px]" />
                          </motion.div>
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-chip)] border border-[var(--border-subtle)] text-[11px] font-mono-code text-[var(--text-main)] backdrop-blur-md shadow-sm">
                            <span>{PERSONA_DETAILS[activePersona]?.avatar || '🌸'}</span>
                            <span className="font-semibold">{PERSONA_DETAILS[activePersona]?.label || 'Female Assistant (Pramiti)'}</span>
                          </div>
                        </div>

                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-normal tracking-tight text-[var(--text-main)] font-serif-luxury italic leading-tight mb-2 sm:mb-3 max-w-2xl">
                          {PERSONA_DETAILS[activePersona]?.heading || "Suno, aaj kya baat karni hai?"}
                        </h1>
                        <p className="text-xs sm:text-sm text-[var(--text-sub)] font-sans max-w-md mx-auto leading-relaxed">
                          {PERSONA_DETAILS[activePersona]?.description || "Warm, playful, and emotionally intelligent Hinglish companion. Coded by Aman Mishra."}
                        </p>

                        {/* Quick Prompt Starter Chips */}
                        {Array.isArray(PERSONA_DETAILS[activePersona]?.starters) && (
                          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 max-w-xl">
                            {PERSONA_DETAILS[activePersona].starters.map((starter, sIdx) => (
                              <motion.button
                                key={starter}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.28, delay: 0.1 + sIdx * 0.05, ease: MOTION_EASE.premium }}
                                whileHover={{ y: -2, scale: 1.02 }}
                                whileTap={buttonTap}
                                onClick={() => sendMessage(starter, [])}
                                className="px-3.5 py-1.5 rounded-full bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] hover:border-violet-500/40 text-[11px] sm:text-xs text-[var(--text-sub)] hover:text-[var(--text-main)] transition-colors cursor-pointer flex items-center gap-1.5 group shadow-sm"
                              >
                                <span>{starter}</span>
                                <ArrowUpRight className="w-3 h-3 opacity-50 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                              </motion.button>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                ) : (
                  <>
                    <EditorialFeed
                      messages={messages}
                      isStreaming={isStreaming}
                      user={user}
                      onRegenerate={regenerateResponse}
                      onPreviewCode={(code) => setPreviewCodeModal(code)}
                    />
                    <div ref={messagesEndRef} className="h-4 shrink-0" />
                  </>
                )}
              </div>

              {/* Bottom Pinned Prompt Input Dock */}
              <div className="w-full shrink-0 safe-bottom pt-1">
                <SpotlightInput
                  onSend={sendMessage}
                  isStreaming={isStreaming}
                  onStop={stopStreaming}
                  hasMessages={hasMessages}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Preferences Modal */}
      <AnimatePresence>
        {isPreferencesOpen && (
          <PreferencesModal
            onClose={() => setIsPreferencesOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Code Sandbox Modal Runner */}
      <AnimatePresence>
        {previewCodeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.premium }}
            onClick={() => setPreviewCodeModal(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              variants={scaleFade}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl h-[85vh] bg-[#09090d] border border-white/15 rounded-3xl overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono-code uppercase text-white font-semibold">Live Sandbox Runner</span>
                </div>
                <motion.button
                  whileTap={buttonTap}
                  onClick={() => setPreviewCodeModal(null)}
                  className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-mono-code text-white transition-colors cursor-pointer"
                >
                  Close Sandbox (Esc)
                </motion.button>
              </div>
              <iframe
                srcDoc={previewCodeModal}
                title="Sandbox Runner"
                className="flex-1 w-full h-full bg-white border-0"
                sandbox="allow-scripts allow-modals"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
