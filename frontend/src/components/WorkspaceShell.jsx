import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ChatContainer from './ChatContainer';
import InputDock from './InputDock';
import OfflineBanner from './OfflineBanner';
import { useChatStream } from '../hooks/useChatStream';
import { supabase } from '../config/supabaseClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

import AdminConsole from './admin/AdminConsole';
import { useChatContext } from '../context/ChatContext';

export default function WorkspaceShell({ user, onLogout, sidebarOpen = false, setSidebarOpen }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const chatCtx = useChatContext();
  const activePersona = chatCtx.activePersona || 'general_assistant';
  const setActivePersona = chatCtx.setActivePersona || (() => {});
  const activeModel = chatCtx.activeModel || 'meta-llama/llama-3.3-70b-instruct';
  const setActiveModel = chatCtx.setActiveModel || (() => {});
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentView, setCurrentView] = useState('chat'); // 'chat' | 'admin'
  const [readOnlyMode, setReadOnlyMode] = useState(false);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(() => `t-${Date.now()}`);

  const handleToggleSidebar = () => {
    if (setSidebarOpen) {
      setSidebarOpen(prev => !prev);
    }
  };

  // 1. Load cached local threads & theme on initial mount (with 7-day auto-purge filter)
  useEffect(() => {
    try {
      const cachedKey = localStorage.getItem('pramiti_theme_key');
      if (cachedKey) {
        document.documentElement.setAttribute('data-theme', cachedKey);
      }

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

            // Evict expired local message caches
            const expiredThreads = parsed.filter(t => {
              const lastActivity = t.updatedAt || t.updated_at || t.createdAt || t.created_at;
              return lastActivity && new Date(lastActivity).getTime() < sevenDaysAgoMs;
            });
            expiredThreads.forEach(exp => {
              try {
                localStorage.removeItem(`pramiti_${user.id}_msgs_${exp.id}`);
                localStorage.removeItem(`pramiti_msgs_${exp.id}`);
              } catch (_) {}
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
      console.warn('Error reading cached state:', e);
    }

    const initialId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `123e4567-e89b-12d3-a456-${Date.now().toString().padStart(12, '0').slice(-12)}`;
    setThreads([{ id: initialId, title: 'New Chat', group: 'Today', updatedAt: new Date().toISOString() }]);
    setActiveThreadId(initialId);
  }, [user?.id]);

  // 2. Handle Dynamic Auto-Titling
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

    const quickTitle = initialPromptOrTitle.length > 25 ? initialPromptOrTitle.slice(0, 25).trim() + '...' : initialPromptOrTitle.trim();
    
    // Immediately set quickTitle in UI & local state
    setThreads(prev =>
      prev.map(t => (t.id === targetThreadId ? { ...t, title: quickTitle, isTitling: true } : t))
    );

    // Save quickTitle to Supabase immediately so fetchThreads won't overwrite with 'New Chat'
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
      console.warn('Auto-titling notice:', e);
      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, isTitling: false } : t))
      );
    }
  }, [user?.id]);

  // 3. Initialize streaming hook and messages state
  const {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    stopStreaming
  } = useChatStream({ activeThreadId, user, activePersona, activeModel, onAutoTitle: handleAutoTitle, isInspectionMode: readOnlyMode });

  // 4. Helper: Delete active thread if it has < 1 query / message (Declared AFTER messages)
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
        } catch (e) {
          console.warn('Notice cleaning empty thread:', e);
        }
      }
    }
  }, [activeThreadId, messages, user?.id]);

  // 5. Fetch threads from Supabase when user is authenticated
  const fetchThreads = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data: dbThreads, error: dbErr } = await supabase
        .from('threads')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!dbErr && dbThreads) {
        // Retrieve thread IDs that actually contain user messages
        const { data: msgRows } = await supabase
          .from('messages')
          .select('thread_id')
          .eq('user_id', user.id);

        const activeMsgSet = new Set((msgRows || []).map(m => m.thread_id));

        const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;

        // Identify & purge threads whose last query (updated_at) is older than 7 days
        const expiredDbThreads = dbThreads.filter(t => {
          const lastActivity = t.updated_at || t.created_at;
          return lastActivity && new Date(lastActivity).getTime() < sevenDaysAgoMs;
        });

        if (expiredDbThreads.length > 0) {
          const expiredIds = expiredDbThreads.map(t => t.id);
          supabase.from('messages').delete().in('thread_id', expiredIds).catch(() => {});
          supabase.from('threads').delete().in('id', expiredIds).catch(() => {});
          expiredIds.forEach(id => {
            try {
              localStorage.removeItem(`pramiti_${user.id}_msgs_${id}`);
              localStorage.removeItem(`pramiti_msgs_${id}`);
            } catch (_) {}
          });
        }

        // Purge empty database threads (threads with 0 messages titled 'New Chat')
        const emptyDbThreads = dbThreads.filter(t => !activeMsgSet.has(t.id) && (t.title === 'New Chat' || !t.title));
        if (emptyDbThreads.length > 0) {
          const emptyIds = emptyDbThreads.map(t => t.id);
          supabase.from('threads').delete().in('id', emptyIds).catch(() => {});
        }

        const validThreads = dbThreads.filter(t => {
          const lastActivity = t.updated_at || t.created_at;
          const isRecent = !lastActivity || new Date(lastActivity).getTime() >= sevenDaysAgoMs;
          return isRecent && (activeMsgSet.has(t.id) || (t.title && t.title !== 'New Chat'));
        });

        if (validThreads.length > 0) {
          setThreads(prev => {
            const mapPrev = new Map(prev.map(p => [p.id, p]));
            return validThreads.map(t => {
              const existing = mapPrev.get(t.id);
              const title = (t.title && t.title !== 'New Chat') 
                ? t.title 
                : (existing?.title && existing.title !== 'New Chat' ? existing.title : (t.title || 'New Chat'));
              return {
                id: t.id,
                title,
                group: 'Today',
                updatedAt: t.updated_at || t.created_at
              };
            });
          });
          setActiveThreadId(prev => (prev && validThreads.some(f => f.id === prev) ? prev : validThreads[0].id));
        } else {
          // No threads in database for user -> clear sidebar threads & reset to new thread
          setThreads([]);
          const freshId = `t-${Date.now()}`;
          setActiveThreadId(freshId);
          setMessages([]);
          try {
            if (user?.id) localStorage.removeItem(`pramiti_${user.id}_saved_threads`);
            Object.keys(localStorage).forEach(k => {
              if (k.startsWith('pramiti_msgs_') || (user?.id && k.startsWith(`pramiti_${user.id}_msgs_`))) localStorage.removeItem(k);
            });
          } catch (_) {}
        }
      }
    } catch (err) {
      console.warn('Error fetching threads:', err);
    }
  }, [user?.id, setMessages]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  // 6. Sync active threads array to localStorage (user-scoped)
  useEffect(() => {
    if (user?.id && threads && threads.length > 0) {
      try {
        localStorage.setItem(`pramiti_${user.id}_saved_threads`, JSON.stringify(threads));
      } catch (e) {
        console.warn('Error saving threads to localStorage:', e);
      }
    }
  }, [threads, user?.id]);

  // Handle + New Chat button click
  const handleNewThread = async () => {
    stopStreaming();
    setReadOnlyMode(false);

    // 1. Automatically delete current active thread if it has < 1 user query
    await cleanupActiveIfEmpty();

    // 2. Create clean local thread (do NOT insert empty row into DB yet)
    const newThreadId = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : `123e4567-e89b-12d3-a456-${Date.now().toString().padStart(12, '0').slice(-12)}`;
    const newThreadItem = { id: newThreadId, title: 'New Chat', group: 'Today' };

    setThreads(prev => [newThreadItem, ...prev.filter(t => t.id !== newThreadId)]);
    setActiveThreadId(newThreadId);
    setMessages([]);
  };

  // Handle Explicit User Delete Thread
  const handleDeleteThread = async (id) => {
    setThreads(prev => prev.filter(t => t.id !== id));
    if (user?.id) {
      try {
        await supabase.from('messages').delete().eq('thread_id', id);
        await supabase.from('threads').delete().eq('id', id);
      } catch (e) {
        console.warn('Failed to delete thread from Supabase:', e);
      }
    }
    if (activeThreadId === id) {
      handleNewThread();
    }
  };

  // Keyboard shortcut Ctrl + N for new thread
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        handleNewThread();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleRegenerate = () => {
    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMsg) {
      sendMessage(lastUserMsg.content);
    }
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden bg-[var(--bg-root)] text-white flex-col transition-colors duration-200"
    >
      {/* Offline Status Banner */}
      <OfflineBanner />

      <div className="flex-1 flex overflow-hidden w-full h-full relative">
        {/* Left Sidebar */}
        <Sidebar
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={async (id) => {
            setReadOnlyMode(false);
            if (id !== activeThreadId) {
              await cleanupActiveIfEmpty();
              setActiveThreadId(id);
            }
            setCurrentView('chat');
          }}
          onNewThread={() => {
            handleNewThread();
            setCurrentView('chat');
          }}
          onDeleteThread={handleDeleteThread}
          user={user}
          onLogout={onLogout}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onModalOpenChange={(val) => {
            if (val === 'admin') {
              setCurrentView('admin');
            } else {
              setIsModalOpen(val);
            }
          }}
          onOpenAdmin={() => setCurrentView('admin')}
          sidebarOpen={sidebarOpen}
          onClose={() => setSidebarOpen && setSidebarOpen(false)}
        />

        {/* Main Workspace Canvas */}
        <div
          className="flex-1 min-w-0 flex flex-col h-full overflow-hidden relative transition-colors duration-200 bg-[var(--bg-root)] text-white"
        >
          {/* Top Header Nav */}
          <Header
            activePersona={activePersona}
            onSelectPersona={setActivePersona}
            activeModel={activeModel}
            onSelectModel={setActiveModel}
            onToggleSidebar={handleToggleSidebar}
            currentView={currentView}
            isModalOpen={isModalOpen}
          />

          {currentView === 'admin' ? (
            <AdminConsole
              user={user}
              onClose={() => setCurrentView('chat')}
            />
          ) : (
            <>
              {/* Error Notification Banner */}
              {error && (
                <div className="bg-[#1E293B] border-b border-rose-500/30 px-6 py-2 text-xs text-rose-300 flex items-center justify-between">
                  <span>⚠️ {error}</span>
                </div>
              )}

              {/* Unified Parent Container */}
              <div className="flex-1 w-full max-w-4xl mx-auto flex flex-col h-full px-4 relative overflow-hidden">
                {/* Virtualized Messages Scroll Container */}
                <ChatContainer
                  messages={messages}
                  isStreaming={isStreaming}
                  user={user}
                  onRegenerate={handleRegenerate}
                />

                {/* Conditionally Render Floating Input Dock strictly when no modal is open */}
                {!isModalOpen && (
                  <InputDock
                    onSend={sendMessage}
                    isStreaming={isStreaming}
                    onStop={stopStreaming}
                  />
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
