import React from 'react';
import { Plus, MessageSquare, Trash2, PanelLeftClose } from 'lucide-react';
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
  onModalOpenChange
}) {
  const todayThreads = threads.filter(t => t.group === 'Today' || !t.group);
  const yesterdayThreads = threads.filter(t => t.group === 'Yesterday');
  const previousThreads = threads.filter(t => t.group === 'Previous 7 Days');
  const hasThreads = threads.length > 0;

  return (
    <aside
      style={{ backgroundColor: 'var(--bg-surface)' }}
      aria-label="Workspace Navigation Sidebar"
      className={`border-r border-[#334155]/60 h-screen flex flex-col justify-between p-4 transition-all duration-300 z-30 select-none ${
        isCollapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Top Header & Logo */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#6366F1] text-white font-bold text-sm flex items-center justify-center shadow-md shadow-[#6366F1]/20">
                P
              </div>
              <span className="font-bold text-base text-[#F8FAFC] tracking-tight">Pramiti</span>
            </div>
          )}

          <button
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            className="p-1.5 rounded-lg hover:bg-[#1E293B] text-[#CBD5E1] hover:text-white transition-colors cursor-pointer"
            title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            <PanelLeftClose className={`w-5 h-5 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>

        {/* "+ New Chat" Button */}
        <button
          onClick={onNewThread}
          aria-label="Create new chat session"
          className={`w-full bg-[#6366F1] hover:bg-[#4F46E5] text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg shadow-[#6366F1]/20 flex items-center justify-center gap-2 transition-all active:scale-95 text-sm cursor-pointer ${
            isCollapsed ? 'px-0' : ''
          }`}
          title="New Chat (Ctrl + N)"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          {!isCollapsed && <span>New Chat</span>}
        </button>
      </div>

      {/* Chronological Chat List */}
      <nav className="flex-1 overflow-y-auto my-4 space-y-4 pr-1" aria-label="Recent Chat Sessions">
        {!isCollapsed && (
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
                    <div className="text-[10px] font-bold text-[#CBD5E1]/60 uppercase tracking-wider px-2 mb-1.5">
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
                    <div className="text-[10px] font-bold text-[#CBD5E1]/60 uppercase tracking-wider px-2 mb-1.5">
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

        {isCollapsed && (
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
      <div className="pt-2 border-t border-[#334155]/60">
        {!isCollapsed ? (
          <UserProfileCapsule user={user} onLogout={onLogout} onModalOpenChange={onModalOpenChange} />
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-lg bg-[#6366F1] text-white font-bold text-xs flex items-center justify-center" aria-label={`Logged in as ${user?.email || 'User'}`}>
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
