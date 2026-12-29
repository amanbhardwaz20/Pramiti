import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import Header from './Header';
import HistorySheet from './HistorySheet';
import MessageFeed from './MessageFeed';
import Composer from './Composer';
import PreferencesDialog from './PreferencesDialog';
import AdminConsole from './AdminConsole';
import { Dialog, EASE_OUT } from './ui/primitives';
import { PERSONA_META } from '../config/themes';
import { useChatStream } from '../hooks/useChatStream';
import { useChatContext } from '../context/ChatContext';
import { supabase } from '../config/supabaseClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

const makeUuid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `123e4567-e89b-12d3-a456-${Date.now().toString().padStart(12, '0').slice(-12)}`;

export default function WorkspaceShell({ user, onLogout }) {
  const chatCtx = useChatContext();
  const activePersona = chatCtx.activePersona || 'female_assistant';
  const setActivePersona = chatCtx.setActivePersona || (() => {});
  const activeModel = chatCtx.activeModel || 'google/gemini-3.8-flash';
  const setActiveModel = chatCtx.setActiveModel || (() => {});

  const [historyOpen, setHistoryOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [view, setView] = useState(() => (window.location.pathname.includes('/admin') ? 'admin' : 'chat'));
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(() => makeUuid());
  const [previewCode, setPreviewCode] = useState(null);
  const endRef = useRef(null);

  const navigate = useCallback((nextView, threadId = null) => {
    setView(nextView);
    if (threadId) setActiveThreadId(threadId);
    window.history.pushState(
      { view: nextView, threadId: threadId || activeThreadId },
      '',
      nextView === 'admin' ? '/admin' : '/'
    );
  }, [activeThreadId]);

  useEffect(() => {
    const onPop = (e) => {
      if (e.state?.view) {
        setView(e.state.view);
        if (e.state.threadId) setActiveThreadId(e.state.threadId);
      } else {
        setView(window.location.pathname.includes('/admin') ? 'admin' : 'chat');
      }
      setHistoryOpen(false);
      setPrefsOpen(false);
      setPreviewCode(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Load cached threads (7-day filter)
  useEffect(() => {
    if (user?.id) {
      try {
        const cached = localStorage.getItem(`pramiti_${user.id}_saved_threads`);
        if (cached) {
          const parsed = JSON.parse(cached);
          const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
          const valid = (Array.isArray(parsed) ? parsed : []).filter((t) => {
            const ts = t.updatedAt || t.updated_at || t.createdAt || t.created_at;
            return !ts || new Date(ts).getTime() >= cutoff;
          });
          if (valid.length > 0) {
            setThreads(valid);
            setActiveThreadId(valid[0].id);
            return;
          }
        }
      } catch {}
    }
    const id = makeUuid();
    setThreads([{ id, title: 'New chat', updatedAt: new Date().toISOString() }]);
    setActiveThreadId(id);
  }, [user?.id]);

  // Auto-titling
  const handleAutoTitle = useCallback(async (threadId, promptOrTitle, isDirect = false) => {
    if (!threadId || !promptOrTitle) return;

    const applyTitle = async (title) => {
      setThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, title, updatedAt: new Date().toISOString() } : t))
      );
      if (user?.id) {
        try {
          await supabase.from('threads').upsert(
            { id: threadId, user_id: user.id, title, updated_at: new Date().toISOString() },
            { onConflict: 'id' }
          );
        } catch {}
      }
    };

    if (isDirect) {
      await applyTitle(promptOrTitle);
      return;
    }

    const quick = promptOrTitle.length > 32 ? `${promptOrTitle.slice(0, 32).trim()}...` : promptOrTitle.trim();
    await applyTitle(quick);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${API_BASE_URL}/api/chat/auto-title`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session?.access_token || ''}`,
        },
        body: JSON.stringify({ initialPrompt: promptOrTitle }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.title) await applyTitle(data.title);
      }
    } catch {}
  }, [user?.id]);

  const {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    regenerateResponse,
    stopStreaming,
  } = useChatStream({
    activeThreadId,
    user,
    activePersona,
    activeModel,
    onAutoTitle: handleAutoTitle,
  });

  // Sync threads from Supabase
  const fetchThreads = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data: dbThreads, error: dbErr } = await supabase
        .from('threads')
        .select('*')
        .eq('user_id', user.id)
        .order('updated_at', { ascending: false });

      if (!dbErr && dbThreads) {
        const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const recent = dbThreads.filter((t) => {
          const ts = t.updated_at || t.created_at;
          return !ts || new Date(ts).getTime() >= cutoff;
        });

        setThreads((prev) => {
          const map = new Map();
          recent.forEach((t) => {
            map.set(t.id, {
              id: t.id,
              title: t.title || 'New chat',
              updatedAt: t.updated_at || t.created_at || new Date().toISOString(),
            });
          });
          prev.forEach((p) => {
            if (!map.has(p.id) && (p.title !== 'New chat' || p.id === activeThreadId)) {
              map.set(p.id, p);
            }
          });
          return Array.from(map.values()).sort(
            (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
          );
        });
      }
    } catch {}
  }, [user?.id, activeThreadId]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  useEffect(() => {
    if (user?.id && threads.length > 0) {
      try {
        localStorage.setItem(`pramiti_${user.id}_saved_threads`, JSON.stringify(threads));
      } catch {}
    }
  }, [threads, user?.id]);

  const handleNewThread = useCallback(() => {
    const hasUser = messages.some((m) => m.role === 'user' && (m.content || '').trim());
    if (!hasUser && activeThreadId) {
      setMessages([]);
      navigate('chat', activeThreadId);
      return;
    }
    const id = makeUuid();
    setThreads((prev) => [{ id, title: 'New chat', updatedAt: new Date().toISOString() }, ...prev]);
    setActiveThreadId(id);
    setMessages([]);
    navigate('chat', id);
  }, [messages, activeThreadId, setMessages, navigate]);

  const handleDeleteThread = async (id) => {
    const next = threads.filter((t) => t.id !== id);
    setThreads(next);
    try {
      localStorage.removeItem(`pramiti_msgs_${id}`);
      if (user?.id) localStorage.removeItem(`pramiti_${user.id}_msgs_${id}`);
    } catch {}
    if (user?.id) {
      try {
        await supabase.from('messages').delete().eq('thread_id', id);
        await supabase.from('threads').delete().eq('id', id);
      } catch {}
    }
    if (activeThreadId === id) {
      if (next.length > 0) {
        setActiveThreadId(next[0].id);
      } else {
        const fresh = makeUuid();
        setThreads([{ id: fresh, title: 'New chat', updatedAt: new Date().toISOString() }]);
        setActiveThreadId(fresh);
        setMessages([]);
      }
    }
  };

  // Global shortcuts
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setHistoryOpen((o) => !o);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewThread();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handleNewThread]);

  // Auto-scroll
  useEffect(() => {
    const enabled = localStorage.getItem('pramiti_auto_scroll') !== 'false';
    if (enabled && messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isStreaming]);

  const meta = PERSONA_META[activePersona] || PERSONA_META.female_assistant;
  const hasMessages = messages.length > 0;

  return (
    <div className="fixed inset-0 h-[100dvh] w-full flex flex-col bg-[var(--bg)] text-[var(--fg)] overflow-hidden">
      <Header
        activePersona={activePersona}
        onSelectPersona={setActivePersona}
        activeModel={activeModel}
        onSelectModel={setActiveModel}
        onToggleHistory={() => setHistoryOpen((o) => !o)}
        onNewThread={handleNewThread}
        onOpenPreferences={() => setPrefsOpen(true)}
        onOpenAdmin={() => navigate('admin')}
        onBackToChat={() => navigate('chat')}
        user={user}
        onLogout={onLogout}
        currentView={view}
      />

      <HistorySheet
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        threads={threads}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => navigate('chat', id)}
        onNewThread={handleNewThread}
        onDeleteThread={handleDeleteThread}
        user={user}
        onLogout={onLogout}
      />

      <AnimatePresence mode="wait" initial={false}>
        {view === 'admin' ? (
          <motion.main
            key="admin"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            <AdminConsole />
          </motion.main>
        ) : (
          <motion.main
            key="chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="flex-1 min-h-0 flex flex-col overflow-hidden"
          >
            {error && (
              <div className="mx-auto mt-2 px-3.5 py-1.5 rounded-lg bg-[var(--danger-bg)] text-[var(--danger)] text-xs font-mono-ui max-w-3xl">
                {error}
              </div>
            )}

            <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col">
              {!hasMessages ? (
                <div className="my-auto px-5 py-10 max-w-xl mx-auto w-full text-center">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activePersona}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_OUT }}
                      className="space-y-2.5"
                    >
                      <div className="inline-flex items-center gap-2 text-xs font-mono-ui text-[var(--fg-muted)]">
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: meta.accent }}
                        />
                        <span>{meta.name}</span>
                      </div>
                      <h1 className="text-3xl sm:text-4xl font-serif-display tracking-tight text-[var(--fg)]">
                        {meta.greeting}
                      </h1>
                      <p className="text-xs sm:text-sm text-[var(--fg-muted)]">
                        {meta.sub}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <MessageFeed
                    messages={messages}
                    isStreaming={isStreaming}
                    activePersona={activePersona}
                    onRegenerate={regenerateResponse}
                    onPreviewCode={setPreviewCode}
                  />
                  <div ref={endRef} className="h-4 shrink-0" />
                </>
              )}
            </div>

            <Composer
              onSend={sendMessage}
              isStreaming={isStreaming}
              onStop={stopStreaming}
              activePersona={activePersona}
            />
          </motion.main>
        )}
      </AnimatePresence>

      <PreferencesDialog open={prefsOpen} onClose={() => setPrefsOpen(false)} />

      {/* HTML/SVG Sandbox Preview */}
      <Dialog
        open={Boolean(previewCode)}
        onClose={() => setPreviewCode(null)}
        className="max-w-4xl h-[82vh] flex flex-col overflow-hidden"
      >
        <div className="h-12 px-4 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <span className="text-xs font-mono-ui text-[var(--fg-secondary)]">Preview</span>
          <button
            type="button"
            onClick={() => setPreviewCode(null)}
            aria-label="Close preview"
            className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {previewCode && (
          <iframe
            srcDoc={previewCode}
            title="Code preview"
            sandbox="allow-scripts allow-modals"
            className="flex-1 w-full bg-white border-0"
          />
        )}
      </Dialog>
    </div>
  );
}
