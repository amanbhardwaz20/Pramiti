import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Copy } from 'lucide-react';

/**
 * Shared physics inspired by Animate UI (animate-ui.com)
 * Crisp, interruptible, zero sluggish floatiness.
 */
export const SPRING_UI = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.7,
};

export const SPRING_SHEET = {
  type: 'spring',
  stiffness: 380,
  damping: 38,
  mass: 0.85,
};

export const EASE_OUT = [0.22, 1, 0.36, 1];
export const EASE_EXIT = [0.32, 0, 0.67, 0];

/**
 * Sliding pill tab group using shared layoutId.
 */
export function AnimatedTabs({ items, value, onChange, layoutId, className = '', itemClassName = '' }) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] ${className}`}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap select-none flex items-center gap-1.5 ${
              active ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg-secondary)]'
            } ${itemClassName}`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_UI}
                className="absolute inset-0 rounded-md bg-[var(--bg-subtle)] border border-[var(--border-strong)]"
              />
            )}
            {item.dot && (
              <span
                className="relative z-10 w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: item.dot }}
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Gliding hover highlight list (Animate UI Highlight pattern).
 */
export function GlidingList({ children, className = '', layoutId = 'gliding-highlight' }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  return (
    <div
      className={className}
      onMouseLeave={() => setHoveredKey(null)}
    >
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        const itemKey = child.key;
        return React.cloneElement(child, {
          _isHovered: hoveredKey === itemKey,
          _onHover: () => setHoveredKey(itemKey),
          _layoutId: layoutId,
        });
      })}
    </div>
  );
}

export function GlidingItem({
  children,
  className = '',
  active = false,
  _isHovered,
  _onHover,
  _layoutId,
  onClick,
  ...props
}) {
  return (
    <div
      onMouseEnter={_onHover}
      onClick={onClick}
      className={`relative rounded-lg cursor-pointer select-none ${className}`}
      {...props}
    >
      <AnimatePresence>
        {_isHovered && (
          <motion.span
            layoutId={_layoutId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ...SPRING_UI, opacity: { duration: 0.12 } }}
            className="absolute inset-0 rounded-lg bg-[var(--bg-hover)] pointer-events-none"
          />
        )}
      </AnimatePresence>
      {active && (
        <span className="absolute inset-0 rounded-lg bg-[var(--bg-active)] pointer-events-none" />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Anchored spring popover menu with click-outside and Escape close.
 */
export function Popover({ open, onClose, anchorRef, align = 'left', className = '', children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (e) => {
      if (panelRef.current?.contains(e.target) || anchorRef?.current?.contains(e.target)) return;
      onClose();
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, onClose, anchorRef]);

  const alignClass = align === 'right' ? 'right-0 origin-top-right' : 'left-0 origin-top-left';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          initial={{ opacity: 0, y: -4, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -3, scale: 0.97 }}
          transition={{ duration: 0.16, ease: EASE_OUT }}
          style={{ boxShadow: 'var(--shadow-popover)' }}
          className={`absolute top-full mt-1.5 z-50 rounded-xl bg-[var(--bg-subtle)] p-1.5 ${alignClass} ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Slide-over Sheet primitive.
 */
export function Sheet({ open, onClose, side = 'left', className = '', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const offscreen = side === 'left' ? '-100%' : '100%';
  const sidePos = side === 'left' ? 'left-0 border-r' : 'right-0 border-l';

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={SPRING_SHEET}
            style={{ boxShadow: 'var(--shadow-sheet)' }}
            className={`fixed top-0 bottom-0 ${sidePos} border-[var(--border)] bg-[var(--bg-subtle)] z-10 flex flex-col ${className}`}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Centered Dialog primitive.
 */
export function Dialog({ open, onClose, className = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            style={{ boxShadow: 'var(--shadow-popover)' }}
            className={`relative z-10 w-full rounded-xl bg-[var(--bg-subtle)] text-[var(--fg)] ${className}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Tactile pressable button.
 */
export function TactileButton({ children, className = '', ...props }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.08, ease: EASE_OUT }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/**
 * Clean line reveal (clip + vertical rise, no blur gimmicks).
 */
export function TextReveal({ children, delay = 0, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, delay, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Copy button with crisp icon crossfade.
 */
export function CopyButton({ text, label = false, className = '' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : 'Copy'}
      className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={{ duration: 0.14, ease: EASE_OUT }}
            className="inline-flex items-center gap-1"
          >
            <Check className="w-3.5 h-3.5" />
            {label && <span>Copied</span>}
          </motion.span>
        ) : (
          <motion.span
            key="copy"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="inline-flex items-center gap-1"
          >
            <Copy className="w-3.5 h-3.5" />
            {label && <span>Copy</span>}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
