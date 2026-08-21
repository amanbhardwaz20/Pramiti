import React, { useState } from 'react';
import { Plus, MessageSquare, Trash2, PanelLeftClose, X, Search, Sparkles } from 'lucide-react';
import UserProfileCapsule from './UserProfileCapsule';

export default function Sidebar({
  threads = [],
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  user,
  onLogout,
  isCollapsed,
  onToggleCollapse,
  onModalOpenChange,
  sidebarOpen = false,
  onClose
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredThreads = threads.filter(t => {
    if (!searchQuery.trim()) return true;
    return (t.title || '').toLowerCase().includes(searchQuery.toLowerCase());
  });

  const todayThreads = filteredThreads.filter(t => t.group === 'Today' || !t.group);
  const yesterdayThreads = filteredThreads.filter(t => t.group === 'Yesterday');
  const previousThreads = filteredThreads.filter(t => t.group === 'Previous 7 Days');
  const hasThreads = filteredThreads.length > 0;

  return (
    <aside
      aria-label="Workspace Navigation Sidebar"
      className={`fixed inset-y-0 left-0 z-50 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:relative md:translate-x-0 md:z-auto transition-all duration-200 ease-in-out bg-[#0f0f13] border-r border-white/[0.06] flex flex-col justify-between p-3 select-none h-full overflow-visible ${
        isCollapsed ? 'w-72 md:w-16' : 'w-72 md:w-64'
      } shrink-0 text-[#f0f0f5] shadow-xl`}
    >
      {/* Top Header & Logo */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-1">
          {(!isCollapsed || sidebarOpen) ? (
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl overflow-hidden border border-white/15 p-0.5 bg-neutral-900 shadow-md flex-shrink-0">
                <img
                  src="/pramiti-logo.png"
                  alt="Pramiti Logo"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
              <span className="font-bold text-sm text-white tracking-tight flex items-center gap-1.5">
                Pramiti
                <span className="text-[9px] font-mono-code px-1 py-0.2 rounded bg-white/[0.06] text-neutral-400">AI</span>
              </span>
            </div>
          ) : (
            <div className="hidden md:flex justify-center w-full mb-1">
              <div className="w-7 h-7 rounded-xl overflow-hidden border border-white/15 p-0.5 bg-neutral-900 shadow-md">
                <img
                  src="/pramiti-logo.png"
                  alt="Pramiti Logo"
                  className="w-full h-full object-cover rounded-lg"
                />
              </div>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              aria-label="Close Sidebar Drawer"
              className="p-1.5 rounded-lg hover:bg-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer md:hidden"
            >
              <X className="w-4 h-4" />
            </button>

            <button
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-lg hover:bg-white/[0.08] text-neutral-400 hover:text-white transition-colors cursor-pointer hidden md:block"
            >
              <PanelLeftClose className={`w-4 h-4 transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* "+ New chat" Button (Luxury Pill) */}
        <button
          onClick={() => {
            onNewThread();
            if (onClose) onClose();
          }}
          aria-label="Create new chat session"
          className={`w-full relative group bg-gradient-to-r from-violet-600/20 to-indigo-600/20 hover:from-violet-600/30 hover:to-indigo-600/30 border border-violet-500/30 text-white font-medium py-2.5 px-3 rounded-xl shadow-sm flex items-center justify-between transition-all duration-150 active:scale-95 text-xs cursor-pointer ${
            isCollapsed ? 'px-0 md:px-0 justify-center h-10' : ''
          }`}
          title="New Chat (Ctrl+N)"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-violet-400 group-hover:rotate-90 transition-transform duration-200" />
            {(!isCollapsed || sidebarOpen) && <span className="font-semibold text-white">New chat</span>}
          </div>
          {(!isCollapsed || sidebarOpen) && (
            <span className="text-[10px] font-mono-code text-neutral-500 bg-white/[0.06] px-1.5 py-0.5 rounded border border-white/[0.06]">⌘N</span>
          )}
        </button>

        {/* Search Input Bar */}
        {(!isCollapsed || sidebarOpen) && threads.length > 3 && (
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.06] focus:border-violet-500/40 rounded-xl pl-8 pr-2.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
            />
          </div>
        )}
      </div>

      {/* Chronological Chat List */}
      <nav className="flex-1 overflow-y-auto my-3 space-y-4 pr-1 no-scrollbar" aria-label="Recent Chat Sessions">
        {(!isCollapsed || sidebarOpen) && (
          <>
            {!hasThreads ? (
              <div className="text-xs text-neutral-500 px-3 py-6 italic text-center">
                {searchQuery ? 'No matching conversations' : 'No previous conversations'}
              </div>
            ) : (
              <>
                {todayThreads.length > 0 && (
                  <div>
                    <div className="text-[10px] font-mono-code uppercase tracking-wider text-neutral-400 px-2.5 mb-1.5">
                      Today
                    </div>
                    <div className="space-y-1">
                      {todayThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => onSelectThread(t.id)}
                          onDelete={(e) => {
                            e.stopPropagation();
                            onDeleteThread(t.id);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {yesterdayThreads.length > 0 && (
                  <div>
                    <div className="text-[10px] font-mono-code uppercase tracking-wider text-neutral-400 px-2.5 mb-1.5">
                      Yesterday
                    </div>
                    <div className="space-y-1">
                      {yesterdayThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => onSelectThread(t.id)}
                          onDelete={(e) => {
                            e.stopPropagation();
                            onDeleteThread(t.id);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {previousThreads.length > 0 && (
                  <div>
                    <div className="text-[10px] font-mono-code uppercase tracking-wider text-neutral-400 px-2.5 mb-1.5">
                      Previous 7 Days
                    </div>
                    <div className="space-y-1">
                      {previousThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => onSelectThread(t.id)}
                          onDelete={(e) => {
                            e.stopPropagation();
                            onDeleteThread(t.id);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </nav>

      {/* User Profile Capsule at Bottom */}
      <div className="pt-2 border-t border-white/[0.06] min-w-0 relative overflow-visible">
        {(!isCollapsed || sidebarOpen) ? (
          <UserProfileCapsule user={user} onLogout={onLogout} onModalOpenChange={onModalOpenChange} />
        ) : (
          <div className="flex justify-center min-w-0">
            <div className="w-8 h-8 rounded-full bg-violet-600/30 border border-violet-500/40 text-white font-bold text-xs flex items-center justify-center flex-shrink-0" aria-label={`Logged in as ${user?.email || 'User'}`}>
              {user?.email?.[0]?.toUpperCase() || 'A'}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function ChatItem({ thread, isActive, onSelect, onDelete }) {
  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      aria-selected={isActive}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group cursor-pointer rounded-xl px-2.5 py-2 text-xs flex items-center justify-between gap-2 transition-all ${
        isActive
          ? 'bg-violet-600/20 text-white font-medium border-l-2 border-violet-400 pl-2 shadow-sm'
          : 'text-neutral-300 hover:bg-white/[0.04] hover:text-white'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-violet-400' : 'text-neutral-400 group-hover:text-neutral-300'}`} />
        {thread.isTitling ? (
          <div className="h-3 w-24 bg-white/20 rounded animate-pulse" />
        ) : (
          <span className="truncate">{thread.title || 'New chat'}</span>
        )}
      </div>

      <button
        onClick={onDelete}
        aria-label={`Delete thread ${thread.title}`}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 transition-all cursor-pointer"
        title="Delete conversation"
      >
        <Trash2 className="w-3 h-3" />
      </button>
    </div>
  );
}
