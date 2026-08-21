import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Plus, Search, Trash2, Shield, Sparkles, LogOut, 
  Clock, Flame, Cpu, Terminal, Compass, Layers, Globe
} from 'lucide-react';

export default function ConstellationMenu({
  isOpen,
  onClose,
  threads = [],
  activeThreadId,
  onSelectThread,
  onNewThread,
  onDeleteThread,
  user,
  onLogout,
  onOpenAdmin,
  activePersona = 'female_assistant',
  activeModel = 'google/gemini-3.6-flash'
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const isSuperAdmin = user?.email === 'amankumarmishra341@gmail.com';

  const filteredThreads = useMemo(() => {
    if (!searchQuery.trim()) return threads;
    const q = searchQuery.toLowerCase();
    return threads.filter(t => (t.title || '').toLowerCase().includes(q));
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
            {/* Ambient Background Gradient Accent */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

            {/* Menu Header */}
            <div className="p-6 border-b border-[var(--border-subtle)] flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-elevated)] flex items-center justify-center">
                  <img src="/logo.png" alt="Pramiti Logo" className="w-full h-full object-cover rounded-[10px]" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-wider uppercase text-[var(--text-main)] font-mono-code text-xs">
                    Pramiti Sessions
                  </h2>
                  <p className="text-[11px] text-[var(--text-muted)] font-serif-luxury italic">
                    Conversations & Settings
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-sub)] hover:text-[var(--text-main)] transition-all cursor-pointer"
                title="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Bar: New Thread & Search */}
            <div className="p-6 space-y-4 border-b border-[var(--border-subtle)] relative z-10">
              <button
                onClick={() => {
                  onNewThread();
                  onClose();
                }}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium text-sm flex items-center justify-between shadow-xl shadow-violet-600/25 hover:shadow-violet-600/40 transition-all group cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Plus className="w-4 h-4 transition-transform group-hover:rotate-90" />
                  <span>Initiate New Session</span>
                </span>
                <span className="text-[10px] font-mono-code bg-black/30 px-2 py-0.5 rounded text-violet-200">
                  ⌘N
                </span>
              </button>

              {/* Thread Filter Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter active sessions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-[var(--bg-input)] hover:bg-[var(--bg-chip-hover)] focus:bg-[var(--bg-elevated)] border border-[var(--border-subtle)] focus:border-violet-500/50 rounded-xl text-xs text-[var(--text-main)] placeholder-[var(--text-muted)] outline-none transition-all"
                />
              </div>
            </div>

            {/* Thread History Vault */}
            <div className="flex-1 overflow-y-auto p-6 space-y-2.5 no-scrollbar relative z-10">
              <div className="flex items-center justify-between text-[11px] font-mono-code text-[var(--text-muted)] uppercase tracking-widest px-1 mb-2">
                <span>Archives ({filteredThreads.length})</span>
                <span className="flex items-center gap-1 text-[10px] text-amber-500 font-semibold">
                  <Clock className="w-3 h-3" /> 7-Day Purge
                </span>
              </div>

              {filteredThreads.length === 0 ? (
                <div className="py-12 text-center text-[var(--text-muted)] text-xs">
                  No sessions found matching query.
                </div>
              ) : (
                filteredThreads.map((thread) => {
                  const isActive = thread.id === activeThreadId;
                  return (
                    <motion.div
                      key={thread.id}
                      whileHover={{ x: 4 }}
                      onClick={() => {
                        onSelectThread(thread.id);
                        onClose();
                      }}
                      className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                        isActive
                          ? 'bg-violet-600/15 border-violet-500/40 text-[var(--text-main)] shadow-lg'
                          : 'bg-[var(--bg-chip)] hover:bg-[var(--bg-chip-hover)] border-[var(--border-chip)] text-[var(--text-sub)] hover:text-[var(--text-main)]'
                      }`}
                    >
                      <div className="min-w-0 pr-3">
                        <div className="text-xs font-medium truncate flex items-center gap-2">
                          {isActive && (
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse shrink-0" />
                          )}
                          <span className="truncate">{thread.title || 'Untitled Session'}</span>
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono-code mt-0.5 flex items-center gap-2">
                          <span>{thread.updatedAt ? new Date(thread.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}</span>
                          <span>•</span>
                          <span className="text-violet-400">Pramiti Link</span>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteThread(thread.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-rose-500/20 text-[var(--text-muted)] hover:text-rose-400 transition-all"
                        title="Delete Session"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Bottom Atelier Telemetry & Profile */}
            <div className="p-6 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-4 relative z-10">
              {/* Telemetry Indicator */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-code">
                <div className="p-2.5 rounded-xl bg-[var(--bg-chip)] border border-[var(--border-subtle)] flex items-center gap-2 text-[var(--text-sub)]">
                  <Cpu className="w-3.5 h-3.5 text-violet-400" />
                  <span className="truncate">{activeModel.split('/').pop()}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[var(--bg-chip)] border border-[var(--border-subtle)] flex items-center gap-2 text-[var(--text-sub)]">
                  <Compass className="w-3.5 h-3.5 text-amber-400" />
                  <span className="capitalize">{activePersona.replace('_', ' ')}</span>
                </div>
              </div>

              {/* User Bar */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center border border-white/20 shadow-md">
                    {user?.email ? user.email.charAt(0).toUpperCase() : 'P'}
                  </div>
                  <div className="text-xs min-w-0">
                    <p className="font-medium text-[var(--text-main)] truncate max-w-[150px]">
                      {user?.email ? user.email.split('@')[0] : 'Explorer'}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] font-mono-code truncate max-w-[150px]">
                      {user?.email || 'Anonymous'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {isSuperAdmin && (
                    <button
                      onClick={() => {
                        onOpenAdmin();
                        onClose();
                      }}
                      className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs transition-all"
                      title="Super Admin Telemetry"
                    >
                      <Shield className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={onLogout}
                    className="p-2 rounded-xl bg-[var(--bg-chip)] hover:bg-rose-500/15 border border-[var(--border-subtle)] hover:border-rose-500/30 text-[var(--text-sub)] hover:text-rose-400 transition-all"
                    title="Disconnect Session"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
