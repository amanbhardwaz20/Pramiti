import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, CornerDownLeft } from 'lucide-react';
import { GlidingList, GlidingItem, SPRING_UI, EASE_ENTER } from './ui/motion';

export default function CommandPalette({ open, onClose, items = [] }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.group || '').toLowerCase().includes(q) ||
        (item.hint || '').toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].onSelect();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={SPRING_UI}
            style={{ boxShadow: 'var(--shadow-popover)' }}
            className="relative z-10 w-full max-w-lg rounded-xl bg-[var(--bg-surface)] border border-[var(--border-strong)] overflow-hidden"
          >
            {/* Search Input */}
            <div className="h-12 px-3.5 border-b border-[var(--border)] flex items-center gap-2.5">
              <Search className="w-4 h-4 text-[var(--fg-muted)] shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command, persona, model, or thread..."
                className="flex-1 bg-transparent text-sm text-[var(--fg)] placeholder:text-[var(--fg-muted)] outline-none"
              />
              <span className="text-[10px] font-mono-ui text-[var(--fg-muted)] px-1.5 py-0.5 rounded border border-[var(--border)]">
                ESC
              </span>
            </div>

            {/* Results */}
            <div className="max-h-72 overflow-y-auto p-1.5 no-scrollbar">
              {filtered.length === 0 ? (
                <div className="py-8 text-center text-xs text-[var(--fg-muted)]">
                  No matching commands.
                </div>
              ) : (
                <GlidingList layoutId="cmdk-hover" className="space-y-0.5">
                  {filtered.map((item, idx) => {
                    const isActive = idx === selectedIndex;
                    return (
                      <GlidingItem
                        key={item.id}
                        active={isActive}
                        onClick={() => {
                          item.onSelect();
                          onClose();
                        }}
                        className="px-3 py-2 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.dot && (
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.dot }}
                            />
                          )}
                          <span className="text-xs font-medium text-[var(--fg)] truncate">
                            {item.label}
                          </span>
                          {item.group && (
                            <span className="text-[10px] font-mono-ui text-[var(--fg-muted)] shrink-0">
                              {item.group}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.hint && (
                            <span className="text-[11px] font-mono-ui text-[var(--fg-muted)]">
                              {item.hint}
                            </span>
                          )}
                          {isActive && (
                            <motion.span
                              initial={{ opacity: 0, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.14, ease: EASE_ENTER }}
                            >
                              <CornerDownLeft className="w-3 h-3 text-[var(--fg-secondary)]" />
                            </motion.span>
                          )}
                        </div>
                      </GlidingItem>
                    );
                  })}
                </GlidingList>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
