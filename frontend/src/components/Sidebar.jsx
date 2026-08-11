import React from 'react';
import { Plus, MessageSquare, Trash2, PanelLeftClose, X } from 'lucide-react';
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
  const todayThreads = threads.filter(t => t.group === 'Today' || !t.group);
  const yesterdayThreads = threads.filter(t => t.group === 'Yesterday');
  const previousThreads = threads.filter(t => t.group === 'Previous 7 Days');
  const hasThreads = threads.length > 0;

  return (
    <aside
      aria-label="Workspace Navigation Sidebar"
      className={`fixed inset-y-0 left-0 z-50 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } md:relative md:translate-x-0 md:z-auto transition-transform duration-300 ease-in-out bg-[var(--sidebar-bg,var(--bg-card))] border-r border-[var(--sidebar-border,var(--border-color))] flex flex-col justify-between p-4 select-none h-full overflow-visible ${
        isCollapsed ? 'w-72 md:w-16' : 'w-72 md:w-64'
      } shrink-0 text-[var(--text-primary,#ffffff)]`}
    >
      {/* Top Header & Logo */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          {(!isCollapsed || sidebarOpen) ? (
            <div className="flex items-center gap-2.5">
              <img
                src="/pramiti-logo.png"
                alt="Pramiti Logo"
                className="w-8 h-8 rounded-xl object-cover shadow-md border border-[var(--border-color)]"
              />
              <span className="font-bold text-base text-[var(--text-primary,#ffffff)] tracking-tight">Pramiti</span>
            </div>
          ) : (
            <div className="hidden md:flex justify-center w-full mb-1">
              <img
                src="/pramiti-logo.png"
                alt="Pramiti Logo"
                className="w-8 h-8 rounded-xl object-cover shadow-md border border-[var(--border-color)]"
              />
            </div>
          )}

          <div className="flex items-center gap-1">
            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              aria-label="Close Sidebar Drawer"
              className="p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer md:hidden"
              title="Close Sidebar"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-lg hover:bg-[var(--secondary-bg)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer hidden md:block"
              title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              <PanelLeftClose className={`w-5 h-5 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* "+ New Chat" Button */}
        <button
          onClick={() => {
            onNewThread();
            if (onClose) onClose();
          }}
          aria-label="Create new chat session"
          className={`w-full bg-[var(--button-primary-bg,var(--primary))] hover:bg-[var(--button-primary-hover,var(--primary-hover))] text-[var(--button-primary-text,var(--primary-text))] font-bold py-2.5 px-4 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 text-sm cursor-pointer ${
            isCollapsed ? 'px-0 md:px-0' : ''
          }`}
          title="New Chat (Ctrl + N)"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {(!isCollapsed || sidebarOpen) && <span>New Chat</span>}
        </button>
      </div>

      {/* Chronological Chat List */}
      <nav className="flex-1 overflow-y-auto my-4 space-y-4 pr-1" aria-label="Recent Chat Sessions">
        {(!isCollapsed || sidebarOpen) && (
          <>
            {!hasThreads ? (
              <div className="text-xs text-[var(--text-muted,#64748b)] px-3 py-2 italic">No previous chats</div>
            ) : (
              <>
                {todayThreads.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold text-[var(--text-muted,#64748b)] uppercase tracking-wider px-2 mb-1.5">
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
                    <div className="text-[10px] font-bold text-[var(--text-muted,#64748b)] uppercase tracking-wider px-2 mb-1.5">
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
                    <div className="text-[10px] font-bold text-[var(--text-muted,#64748b)] uppercase tracking-wider px-2 mb-1.5">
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
      <div className="pt-2 border-t border-[var(--border-color)] min-w-0 relative overflow-visible">
        {(!isCollapsed || sidebarOpen) ? (
          <UserProfileCapsule user={user} onLogout={onLogout} onModalOpenChange={onModalOpenChange} />
        ) : (
          <div className="flex justify-center min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[var(--primary)] text-[var(--primary-text)] font-bold text-xs flex items-center justify-center flex-shrink-0" aria-label={`Logged in as ${user?.email || 'User'}`}>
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
      className={`group cursor-pointer ${
        isActive
          ? 'bg-[var(--chat-item-active,var(--secondary-bg))] text-[var(--chat-item-text,var(--text-primary))] border-l-4 border-[var(--primary)] font-semibold rounded-r-xl px-3 py-2.5 text-xs flex items-center justify-between gap-2.5 shadow-sm'
          : 'text-[var(--text-secondary,#334155)] hover:bg-[var(--chat-item-hover,var(--secondary-bg))] hover:text-[var(--text-primary)] rounded-xl px-3 py-2.5 text-xs flex items-center justify-between gap-2.5 transition-colors'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted,#64748b)]'}`} aria-hidden="true" />

        {thread.isTitling ? (
          <div className="h-3 w-28 bg-gray-400/40 rounded animate-pulse" />
        ) : (
          <span className="truncate">{thread.title || 'New Chat'}</span>
        )}
      </div>

      <button
        onClick={onDelete}
        aria-label={`Delete thread ${thread.title}`}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/10 text-[var(--text-muted)] hover:text-red-500 transition-all cursor-pointer"
        title="Delete Thread"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
