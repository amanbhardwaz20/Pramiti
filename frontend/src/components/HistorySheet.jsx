import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { X, Plus, Search, Trash2, LogOut } from 'lucide-react';
import { Sheet, GlidingList, GlidingItem, TactileButton, EASE_ENTER } from './ui/motion';

export default function HistorySheet({
  open,
  onClose,
  threads = [],
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  user,
  onLogout,
}) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const t of threads) {
      if (t?.id && !seen.has(t.id)) {
        seen.add(t.id);
        list.push(t);
      }
    }
    const q = query.trim().toLowerCase();
    return q ? list.filter((t) => (t.title || '').toLowerCase().includes(q)) : list;
  }, [threads, query]);

  return (
    <Sheet open={open} onClose={onClose} side="left" className="w-full max-w-[320px]">
      <div className="h-14 px-4 border-b border-[var(--border)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold tracking-tight">History</span>
          <span className="text-[11px] font-mono-ui text-[var(--fg-muted)]">7d</span>
        </div>
        <TactileButton
          type="button"
          onClick={onClose}
          aria-label="Close history"
          className="w-7 h-7 rounded-md flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--fg)] hover:bg-[var(--bg-hover)] cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </TactileButton>
      </div>

      <div className="p-3 space-y-2.5 border-b border-[var(--border)] shrink-0">
        <TactileButton
          type="button"
          onClick={() => {
            onNewThread();
            onClose();
          }}
          className="w-full h-9 px-3 rounded-lg bg-[var(--btn-bg)] hover:bg-[var(--btn-hover)] text-[var(--btn-fg)] text-xs font-medium flex items-center justify-between cursor-pointer transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <Plus className="w-3.5 h-3.5" />
            <span>New chat</span>
          </span>
          <span className="font-mono-ui text-[10px] opacity-60">⌘N</span>
        </TactileButton>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--fg-muted)] pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter threads..."
            className="w-full h-8 pl-8 pr-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] focus:border-[var(--border-strong)] text-xs text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none transition-colors"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 no-scrollbar">
        {filtered.length === 0 ? (
          <div className="py-10 text-center text-xs text-[var(--fg-muted)]">
            No conversations yet.
          </div>
        ) : (
          <GlidingList layoutId="history-thread-hover" className="space-y-0.5">
            {filtered.map((thread, idx) => {
              const isActive = thread.id === activeThreadId;
              return (
                <GlidingItem
                  key={thread.id}
                  active={isActive}
                  onClick={() => {
                    onSelectThread(thread.id);
                    onClose();
                  }}
                  className="group px-2.5 py-2 flex items-center justify-between gap-2"
                >
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.22, delay: Math.min(idx * 0.03, 0.24), ease: EASE_ENTER }}
                    className="min-w-0 flex-1"
                  >
                    <div className="text-[13px] text-[var(--fg)] truncate font-medium">
                      {thread.title || 'New chat'}
                    </div>
                  </motion.div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteThread(thread.id);
                    }}
                    aria-label="Delete thread"
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-[var(--fg-muted)] hover:text-[var(--danger)] transition-opacity cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </GlidingItem>
              );
            })}
          </GlidingList>
        )}
      </div>

      <div className="p-3 border-t border-[var(--border)] flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="text-xs font-medium truncate">
            {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}
          </div>
          <div className="text-[11px] font-mono-ui text-[var(--fg-muted)] truncate">
            {user?.email}
          </div>
        </div>
        <TactileButton
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          title="Sign out"
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--fg-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-bg)] cursor-pointer transition-colors shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </TactileButton>
      </div>
    </Sheet>
  );
}
