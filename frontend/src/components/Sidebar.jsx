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
      } md:relative md:translate-x-0 md:z-auto transition-transform duration-300 ease-in-out bg-[#161b22] border-r border-gray-800 flex flex-col justify-between p-4 select-none h-full overflow-visible ${
        isCollapsed ? 'w-72 md:w-16' : 'w-72 md:w-64'
      } shrink-0`}
    >
      {/* Top Header & Logo */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          {(!isCollapsed || sidebarOpen) ? (
            <div className="flex items-center gap-2.5">
              <img
                src="/pramiti-logo.png"
                alt="Pramiti Logo"
                className="w-8 h-8 rounded-xl object-cover shadow-md shadow-indigo-500/30 border border-indigo-500/30"
              />
              <span className="font-bold text-base text-[#F8FAFC] tracking-tight">Pramiti</span>
            </div>
          ) : (
            <div className="hidden md:flex justify-center w-full mb-1">
              <img
                src="/pramiti-logo.png"
                alt="Pramiti Logo"
                className="w-8 h-8 rounded-xl object-cover shadow-md shadow-indigo-500/30 border border-indigo-500/30"
              />
            </div>
          )}

          <div className="flex items-center gap-1">
            {/* Mobile Close Button */}
            <button
              onClick={onClose}
              aria-label="Close Sidebar Drawer"
              className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer md:hidden"
              title="Close Sidebar"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer hidden md:block"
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
          className={`w-full bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-[#6366F1]/20 flex items-center justify-center gap-2 transition-all active:scale-95 text-sm cursor-pointer ${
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
              <div className="text-xs text-slate-500 px-3 py-2 italic">No previous chats</div>
            ) : (
              <>
                {todayThreads.length > 0 && (
                  <div>
                    <div className="text-[10px] font-bold text-[#CBD5E1]/60 uppercase tracking-wider px-2 mb-1.5">
                      Today
                    </div>
                    <div className="space-y-1">
                      {todayThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => {
                            onSelectThread(t.id);
                            if (onClose) onClose();
                          }}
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
                    <div className="text-[10px] font-bold text-[#CBD5E1]/60 uppercase tracking-wider px-2 mb-1.5">
                      Yesterday
                    </div>
                    <div className="space-y-1">
                      {yesterdayThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => {
                            onSelectThread(t.id);
                            if (onClose) onClose();
                          }}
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
                    <div className="text-[10px] font-bold text-[#CBD5E1]/60 uppercase tracking-wider px-2 mb-1.5">
                      Previous 7 Days
                    </div>
                    <div className="space-y-1">
                      {previousThreads.map(t => (
                        <ChatItem
                          key={t.id}
                          thread={t}
                          isActive={activeThreadId === t.id}
                          onSelect={() => {
                            onSelectThread(t.id);
                            if (onClose) onClose();
                          }}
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

        {(isCollapsed && !sidebarOpen) && (
          <div className="flex flex-col items-center gap-2">
            {threads.slice(0, 5).map(t => (
              <button
                key={t.id}
                onClick={() => onSelectThread(t.id)}
                aria-label={`Select chat thread: ${t.title}`}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  activeThreadId === t.id ? 'bg-[#6366F1] text-white' : 'hover:bg-[#1E293B] text-[#CBD5E1]'
                }`}
                title={t.title}
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* User Profile Capsule at Bottom */}
      <div className="pt-2 border-t border-[#334155]/60 min-w-0 relative overflow-visible">
        {(!isCollapsed || sidebarOpen) ? (
          <UserProfileCapsule user={user} onLogout={onLogout} onModalOpenChange={onModalOpenChange} />
        ) : (
          <div className="flex justify-center min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#6366F1] text-white font-bold text-xs flex items-center justify-center flex-shrink-0" aria-label={`Logged in as ${user?.email || 'User'}`}>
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
          ? 'bg-[#1E293B] text-white border border-[#334155] font-medium rounded-xl px-3 py-2.5 text-xs flex items-center justify-between gap-2.5 shadow-sm'
          : 'text-[#CBD5E1] hover:bg-[#1E293B]/60 hover:text-white rounded-xl px-3 py-2.5 text-xs flex items-center justify-between gap-2.5 transition-colors'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <MessageSquare className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[#818CF8]' : 'text-[#CBD5E1]/70'}`} aria-hidden="true" />

        {thread.isTitling ? (
          <div className="h-3 w-28 bg-[#334155] rounded animate-pulse" />
        ) : (
          <span className="truncate">{thread.title || 'New Chat'}</span>
        )}
      </div>

      <button
        onClick={onDelete}
        aria-label={`Delete thread ${thread.title}`}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-[#111827] text-[#CBD5E1] hover:text-red-400 transition-all cursor-pointer"
        title="Delete Thread"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
