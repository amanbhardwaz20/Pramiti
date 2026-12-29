import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Plus, Search, Trash2, LogOut, Clock
} from 'lucide-react';
import { MOTION_EASE, buttonTap } from '../config/motion';
import PramitiLogo from './PramitiLogo';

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
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Luxury Slide-Over Menu */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 280 }}
            className="relative w-full max-w-md md:max-w-lg h-full bg-[var(--bg-card)] border-r border-[var(--border-strong)] text-[var(--text-main)] flex flex-col z-10 shadow-2xl backdrop-blur-3xl overflow-hidden"
          >
            {/* Menu Header */}
            <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[#11141D] flex items-center justify-center shadow-sm">
                  <PramitiLogo className="w-full h-full" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-wider uppercase text-[var(--text-main)] font-mono-code text-xs">
                    Pramiti Sessions
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)] font-serif-luxury italic">
                    Conversations & Memory Archive
                  </p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.06 }}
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
                whileHover={{ scale: 1.015 }}
                whileTap={buttonTap}
                onClick={() => {
                  onNewThread();
                  onClose();
                }}
                className="w-full py-3.5 px-5 rounded-2xl theme-btn-accent font-semibold text-sm flex items-center justify-between transition-all group cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 transition-transform duration-150 group-hover:rotate-90" />
                  <span>New Chat</span>
                </span>
                <span className="text-[10px] font-mono-code bg-black/20 px-2 py-0.5 rounded opacity-85">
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
                  className="w-full pl-9 pr-4 py-2.5 bg-[var(--bg-input)] hover:bg-[var(--bg-chip-hover)] focus:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] focus:border-[var(--accent-border)] rounded-xl text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] outline-none transition-all"
                />
              </div>
            </div>

            {/* Thread History Vault */}
            <div className="flex-1 overflow-y-auto p-6 space-y-2.5 no-scrollbar relative z-10">
              <div className="flex items-center justify-between text-[11px] font-mono-code text-[var(--text-muted)] uppercase tracking-widest px-1 mb-2">
                <span>Recent Chats ({filteredThreads.length})</span>
                <span className="flex items-center gap-1 text-[10px] text-[var(--accent-primary)] font-semibold">
                  <Clock className="w-3 h-3" /> 7-Day Purge
                </span>
              </div>

              {filteredThreads.length === 0 ? (
                <div className="py-12 text-center text-[var(--text-muted)] text-xs">
                  No chats found.
                </div>
              ) : (
                filteredThreads.map((thread, idx) => {
                  const isActive = thread.id === activeThreadId;
                  return (
                    <motion.div
                      key={thread.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.22, delay: Math.min(idx * 0.025, 0.2), ease: MOTION_EASE.premium }}
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => {
                        onSelectThread(thread.id);
                        onClose();
                      }}
                      className={`group relative p-3.5 rounded-xl border transition-colors cursor-pointer flex items-center justify-between ${
                        isActive
                          ? 'theme-pill-active shadow-md'
                          : 'bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border-[var(--border-chip)] text-[var(--text-sub)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <div className="min-w-0 pr-3">
                        <div className="text-xs font-semibold truncate flex items-center gap-2">
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] animate-pulse shrink-0" />
                          )}
                          <span className="truncate">{thread.title || 'New Chat'}</span>
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono-code mt-0.5 flex items-center gap-2">
                          <span>{thread.updatedAt ? new Date(thread.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}</span>
                          <span>•</span>
                          <span className="text-[var(--accent-primary)]">Chat</span>
                        </div>
                      </div>

                      <motion.button
                        whileTap={buttonTap}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteThread(thread.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/20 text-[var(--text-muted)] hover:text-rose-400 transition-all"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </motion.button>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Bottom Clean Profile Bar with Dedicated Red Logout Button */}
            <div className="p-5 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full theme-btn-accent font-bold text-xs flex items-center justify-center border border-white/20 shrink-0">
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
                whileHover={{ scale: 1.03 }}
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
