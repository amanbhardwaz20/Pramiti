import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
import HeaderNav from './HeaderNav';
import ChatContainer from './ChatContainer';
import InputDock from './InputDock';
import OfflineBanner from './OfflineBanner';
import { useChatStream } from '../hooks/useChatStream';
import { supabase } from '../config/supabaseClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL || 'https://pramiti-backend.onrender.com';

import AdminConsole from './admin/AdminConsole';
import { ChatProvider } from '../context/ChatContext';

export default function WorkspaceShell({ user, onLogout, sidebarOpen = false, setSidebarOpen }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activePersona, setActivePersona] = useState('general_assistant');
  const [activeModel, setActiveModel] = useState('meta-llama/llama-3.3-70b-instruct');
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

  // 1. Load cached local threads & theme on initial mount
  useEffect(() => {
    try {
      const cachedKey = localStorage.getItem('pramiti_theme_key');
      if (cachedKey) {
        document.documentElement.setAttribute('data-theme', cachedKey);
      }

      const cached = localStorage.getItem('pramiti_saved_threads');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setThreads(parsed);
          setActiveThreadId(parsed[0].id);
          return;
        }
      }
    } catch (e) {
      console.warn('Error reading cached state:', e);
    }

    const initialId = `t-${Date.now()}`;
    setThreads([{ id: initialId, title: 'New Chat', group: 'Today' }]);
    setActiveThreadId(initialId);
  }, []);

  // 2. Fetch threads from Supabase when user is authenticated
  const fetchThreads = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data, error: dbErr } = await supabase
        .from('threads')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!dbErr && data && data.length > 0) {
        const formattedThreads = data.map(t => ({
          id: t.id,
          title: t.title || 'New Chat',
          group: 'Today'
        }));
        setThreads(formattedThreads);
        setActiveThreadId(prev => (prev && formattedThreads.some(f => f.id === prev) ? prev : data[0].id));
      }
    } catch (err) {
      console.warn('Error fetching threads:', err);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchThreads();
  }, [fetchThreads]);

  // 3. Sync active threads array to localStorage
  useEffect(() => {
    if (threads && threads.length > 0) {
      try {
        localStorage.setItem('pramiti_saved_threads', JSON.stringify(threads));
      } catch (e) {
        console.warn('Error saving threads to localStorage:', e);
      }
    }
  }, [threads]);

  // Handle Dynamic Auto-Titling
  const handleAutoTitle = useCallback(async (targetThreadId, initialPromptOrTitle, isDirectTitle = false) => {
    if (!targetThreadId || !initialPromptOrTitle) return;

    if (isDirectTitle) {
      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, title: initialPromptOrTitle, isTitling: false } : t))
      );
      return;
    }

    const quickTitle = initialPromptOrTitle.length > 25 ? initialPromptOrTitle.slice(0, 25).trim() + '...' : initialPromptOrTitle.trim();
    setThreads(prev =>
      prev.map(t => (t.id === targetThreadId ? { ...t, title: quickTitle, isTitling: true } : t))
    );

    try {
      const titleRes = await fetch(`${API_BASE_URL}/api/chat/auto-title`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ initialPrompt: initialPromptOrTitle })
      });
      const titleData = await titleRes.json();

      if (titleData && titleData.title) {
        setThreads(prev =>
          prev.map(t => (t.id === targetThreadId ? { ...t, title: titleData.title, isTitling: false } : t))
        );

        if (user?.id && targetThreadId) {
          await supabase
            .from('threads')
            .update({ title: titleData.title })
            .eq('id', targetThreadId);
        }
      } else {
        setThreads(prev =>
          prev.map(t => (t.id === targetThreadId ? { ...t, isTitling: false } : t))
        );
      }
    } catch (e) {
      console.warn('Auto-titling failed:', e);
      setThreads(prev =>
        prev.map(t => (t.id === targetThreadId ? { ...t, isTitling: false } : t))
      );
    }
  }, [user?.id]);

  const {
    messages,
    setMessages,
    isStreaming,
    error,
    sendMessage,
    stopStreaming
  } = useChatStream({ activeThreadId, user, activePersona, activeModel, onAutoTitle: handleAutoTitle, isInspectionMode: readOnlyMode });

  // Handle + New Chat button click
  const handleNewThread = async () => {
    stopStreaming();

    let newThreadId = `t-${Date.now()}`;
    let threadTitle = 'New Chat';

    try {
      if (user?.id) {
        const { data: newThread, error: threadErr } = await supabase
          .from('threads')
          .insert([{ user_id: user.id, title: 'New Chat' }])
          .select()
          .single();

        if (!threadErr && newThread) {
          newThreadId = newThread.id;
        }
      }

      const newThreadItem = { id: newThreadId, title: threadTitle, group: 'Today' };
      setThreads(prev => [newThreadItem, ...prev.filter(t => t.id !== newThreadId)]);
      setActiveThreadId(newThreadId);
      setMessages([]);
    } catch (err) {
      console.warn('Failed to create thread record:', err);
      const fallbackId = `t-${Date.now()}`;
      setThreads(prev => [{ id: fallbackId, title: 'New Chat', group: 'Today' }, ...prev.filter(t => t.id !== fallbackId)]);
      setActiveThreadId(fallbackId);
      setMessages([]);
    }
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
    <ChatProvider>
      <div
        style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-color)' }}
        className="flex h-screen w-full overflow-hidden bg-[#0d1117] flex-col transition-colors duration-200"
      >
        {/* Offline Status Banner */}
        <OfflineBanner />

        <div className="flex-1 flex overflow-hidden w-full h-full relative">
          {/* Left Sidebar */}
          <Sidebar
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={(id) => {
              setActiveThreadId(id);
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
            style={{ backgroundColor: 'var(--bg-main)' }}
            className="flex-1 min-w-0 flex flex-col h-full overflow-hidden relative transition-colors duration-200"
          >
            {/* Top Header Nav */}
            <HeaderNav
              activePersona={activePersona}
              onSelectPersona={setActivePersona}
              activeModel={activeModel}
              onSelectModel={setActiveModel}
              onToggleSidebar={handleToggleSidebar}
              currentView={currentView}
              isModalOpen={isModalOpen}
            />

            {/* Read-Only Inspection Mode Banner */}
            {readOnlyMode && (
              <div className="bg-[#1E293B] border-b border-amber-500/40 px-4 py-2 text-xs text-amber-300 flex items-center justify-between font-mono z-20 shadow-md">
                <span className="font-semibold flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                  <span>🔒 Read-Only Super Admin Inspection - Replying Disabled</span>
                </span>
                <button
                  type="button"
                  onClick={() => setReadOnlyMode(false)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Exit Inspection Mode
                </button>
              </div>
            )}

            {currentView === 'admin' ? (
              <AdminConsole
                user={user}
                onClose={() => setCurrentView('chat')}
                onInspectChat={(threadId) => {
                  if (threadId) {
                    setMessages([]);          // Clear stale messages immediately
                    setReadOnlyMode(true);    // Must be set BEFORE setActiveThreadId so isInspectionMode=true when hook fires
                    setCurrentView('chat');
                    setActiveThreadId(threadId);
                  } else {
                    setReadOnlyMode(false);
                    setCurrentView('chat');
                  }
                }}
              />
            ) : (
              <>
                {/* Error Notification Banner */}
                {error && (
                  <div className="bg-[#1E293B] border-b border-rose-500/30 px-6 py-2 text-xs text-rose-300 flex items-center justify-between">
                    <span>⚠️ {error}</span>
                  </div>
                )}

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
                    readOnlyMode={readOnlyMode}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </ChatProvider>
  );
}
