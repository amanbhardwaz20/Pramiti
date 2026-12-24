import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Plus, Search, Trash2, LogOut, Clock
} from 'lucide-react';
import { MOTION_EASE, buttonTap } from '../config/motion';

export default function ConstellationMenu({
  isOpen,
  onClose,
  threads = [],
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  user,
  onLogout
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredThreads = useMemo(() => {
    const seenIds = new Set();
    const uniqueList = [];

    for (const t of threads) {
      if (t && t.id && !seenIds.has(t.id)) {
        seenIds.add(t.id);
        uniqueList.push(t);
      }
    }

    if (!searchQuery.trim()) return uniqueList;
    const q = searchQuery.toLowerCase();
    return uniqueList.filter(t => (t.title || '').toLowerCase().includes(q));
  }, [threads, searchQuery]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: MOTION_EASE.premium }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Luxury Slide-Over Menu */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.36, ease: MOTION_EASE.premium }}
            className="relative w-full max-w-md md:max-w-lg h-full bg-[var(--bg-card)] border-r border-[var(--border-strong)] text-[var(--text-main)] flex flex-col z-10 shadow-2xl backdrop-blur-3xl overflow-hidden"
          >
            {/* Menu Header */}
            <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] flex items-center justify-center shadow-sm">
                  <img src="/logo.png" alt="Pramiti Logo" className="w-full h-full object-cover rounded-[10px]" />
                </div>
                <div>
                  <h2 className="font-bold tracking-wider uppercase text-[var(--text-main)] font-mono-code text-xs">
                    Pramiti Sessions
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)] font-serif-luxury italic">
                    Conversations & Memory Archive
                  </p>
                </div>
              </div>

              <motion.button
                whileTap={buttonTap}
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-sub)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                title="Close menu"
              >
                <X className="w-4 h-4" />
              </motion.button>
            </div>

            {/* Action Bar: New Chat & Search */}
            <div className="p-6 space-y-4 border-b border-[var(--border-subtle)] relative z-10">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={buttonTap}
                onClick={() => {
                  onNewThread();
                  onClose();
                }}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-amber-500 hover:from-violet-500 hover:to-amber-400 text-white font-semibold text-sm flex items-center justify-between shadow-xl shadow-violet-600/20 hover:shadow-violet-600/35 transition-shadow group cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 transition-transform duration-200 group-hover:rotate-90" />
                  <span>New Chat</span>
                </span>
                <span className="text-[10px] font-mono-code bg-black/30 px-2 py-0.5 rounded text-violet-100">
                  ⌘N
                </span>
              </motion.button>

              {/* Thread Filter Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search chats..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 bg-[var(--bg-input)] hover:bg-[var(--bg-chip-hover)] focus:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] focus:border-violet-500/50 rounded-xl text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] outline-none transition-colors"
                />
              </div>
            </div>

            {/* Thread History Vault */}
            <div className="flex-1 overflow-y-auto p-6 space-y-2.5 no-scrollbar relative z-10">
              <div className="flex items-center justify-between text-[11px] font-mono-code text-[var(--text-muted)] uppercase tracking-widest px-1 mb-2">
                <span>Recent Chats ({filteredThreads.length})</span>
                <span className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
                  <Clock className="w-3 h-3" /> 7-Day Purge
                </span>
              </div>

              {filteredThreads.length === 0 ? (
                <div className="py-12 text-center text-[var(--text-muted)] text-xs">
                  No chats found.
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {filteredThreads.map((thread, idx) => {
                    const isActive = thread.id === activeThreadId;
                    return (
                      <motion.div
                        key={thread.id}
                        layout
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -16 }}
                        transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.25), ease: MOTION_EASE.premium }}
                        whileHover={{ x: 4 }}
                        onClick={() => {
                          onSelectThread(thread.id);
                          onClose();
                        }}
                        className={`group relative p-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between ${
                          isActive
                            ? 'bg-violet-600/15 border-violet-500/50 text-[var(--text-main)] shadow-md'
                            : 'bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border-[var(--border-chip)] text-[var(--text-sub)] hover:text-[var(--text-main)]'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="text-xs font-semibold truncate flex items-center gap-2">
                            {isActive && (
                              <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse shrink-0" />
                            )}
                            <span className="truncate">{thread.title || 'New Chat'}</span>
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] font-mono-code mt-0.5 flex items-center gap-2">
                            <span>{thread.updatedAt ? new Date(thread.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}</span>
                            <span>•</span>
                            <span className="text-violet-400">Chat</span>
                          </div>
                        </div>

                        <motion.button
                          whileTap={buttonTap}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteThread(thread.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/20 text-[var(--text-muted)] hover:text-rose-400 transition-all cursor-pointer"
                          title="Delete Session"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </motion.button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Bottom Clean Profile Bar with Dedicated Red Logout Button */}
            <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center border border-white/20 shadow-md shrink-0">
                  {user?.email ? user.email.charAt(0).toUpperCase() : 'P'}
                </div>
                <div className="text-xs min-w-0">
                  <p className="font-bold text-[var(--text-main)] truncate max-w-[150px]">
                    {user?.email ? user.email.split('@')[0] : 'Explorer'}
                  </p>
                  <p className="text-[10px] text-[var(--text-muted)] font-mono-code truncate max-w-[150px]">
                    {user?.email || 'Active User'}
                  </p>
                </div>
              </div>

              {/* Red Logout Button */}
              <motion.button
                whileTap={buttonTap}
                onClick={onLogout}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm shrink-0"
                title="Log out of Pramiti"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
