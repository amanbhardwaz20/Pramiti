import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useMotionTemplate } from 'motion/react';
import { Check, Copy } from 'lucide-react';

/**
 * Motion System Constants (derived from motion-design skill + Animate UI springs)
 * - Entrances: decelerate [0.22, 1, 0.36, 1]
 * - Exits: accelerate [0.32, 0, 0.67, 0] (65-75% of entrance duration)
 * - Springs: tactile, interruptible, zero floaty lag
 */
export const EASE_ENTER = [0.22, 1, 0.36, 1];
export const EASE_EXIT = [0.32, 0, 0.67, 0];

export const SPRING_UI = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

export const SPRING_SHEET = {
  type: 'spring',
  stiffness: 340,
  damping: 36,
  mass: 0.9,
};

export const SPRING_MAGNETIC = {
  type: 'spring',
  stiffness: 300,
  damping: 22,
};

/**
 * Ambient cursor-tracked spotlight surface (Linear / Raycast hairline glow).
 * Zero purple/neon clutter — pure white subtle light grazing the surface & border.
 */
export function SpotlightFrame({ children, className = '', accent = 'rgba(255,255,255,0.065)' }) {
  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

  const handleMouseLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
  };

  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mouseX}px ${mouseY}px, ${accent}, transparent 70%)`;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

/**
 * Precision corner crosshairs (+ marks at 4 corners of architectural frames).
 */
export function CornerCrosshairs() {
  const mark = 'pointer-events-none absolute text-[11px] font-mono-ui text-white/25 select-none leading-none';
  return (
    <>
      <span className={`${mark} -top-[6px] -left-[4px]`}>+</span>
      <span className={`${mark} -top-[6px] -right-[4px]`}>+</span>
      <span className={`${mark} -bottom-[6px] -left-[4px]`}>+</span>
      <span className={`${mark} -bottom-[6px] -right-[4px]`}>+</span>
    </>
  );
}

/**
 * Clip-masked line reveal for headlines & focal text (Setup -> Action -> Resolution).
 */
export function ClipReveal({ children, delay = 0, duration = 0.62, className = '' }) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: '105%', opacity: 0 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration, delay, ease: EASE_ENTER }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-triggered reveal respecting the 1/3 rule & deceleration easing.
 */
export function ScrollReveal({ children, delay = 0, y = 26, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.52, delay, ease: EASE_ENTER }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Magnetic interactive button (Primary + Secondary offset reaction).
 */
export function MagneticButton({ children, className = '', strength = 0.22, ...props }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      style={{ x, y }}
      transition={SPRING_MAGNETIC}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/**
 * Tactile pressable button with subtle scale feedback.
 */
export function TactileButton({ children, className = '', ...props }) {
  return (
    <motion.button
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.96 }}
      transition={{ duration: 0.12, ease: EASE_ENTER }}
      className={className}
      {...props}
    >
      {children}
    </motion.button>
  );
}

/**
 * Animate UI-style Sliding Pill Tabs using shared layoutId.
 */
export function AnimatedTabs({ items, value, onChange, layoutId, className = '' }) {
  return (
    <div
      role="tablist"
      className={`inline-flex items-center p-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] ${className}`}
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
            className={`relative px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap select-none inline-flex items-center gap-2 ${
              active ? 'text-[var(--fg)]' : 'text-[var(--fg-muted)] hover:text-[var(--fg-secondary)]'
            }`}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_UI}
                className="absolute inset-0 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-strong)]"
              />
            )}
            {item.dot && (
              <motion.span
                animate={active ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                transition={{ duration: 0.35, ease: EASE_ENTER }}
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
 * Animate UI Gliding Highlight List — hover background slides smoothly across items.
 */
export function GlidingList({ children, className = '', layoutId = 'gliding-highlight' }) {
  const [hoveredKey, setHoveredKey] = useState(null);

  return (
    <div className={className} onMouseLeave={() => setHoveredKey(null)}>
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
            transition={{ ...SPRING_UI, opacity: { duration: 0.14 } }}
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
 * Anchored spring Popover with stagger-ready container.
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
          initial={{ opacity: 0, y: -6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.96 }}
          transition={SPRING_UI}
          style={{ boxShadow: 'var(--shadow-popover)' }}
          className={`absolute top-full mt-2 z-50 rounded-xl bg-[var(--bg-surface)] p-1.5 ${alignClass} ${className}`}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Slide-over Spring Sheet.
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
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: offscreen }}
            animate={{ x: 0 }}
            exit={{ x: offscreen }}
            transition={SPRING_SHEET}
            style={{ boxShadow: 'var(--shadow-sheet)' }}
            className={`fixed top-0 bottom-0 ${sidePos} border-[var(--border)] bg-[var(--bg-surface)] z-10 flex flex-col ${className}`}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Centered Spring Dialog.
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
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={SPRING_UI}
            style={{ boxShadow: 'var(--shadow-popover)' }}
            className={`relative z-10 w-full rounded-xl bg-[var(--bg-surface)] text-[var(--fg)] ${className}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/**
 * Animated Copy Button with crisp icon morph.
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
      whileTap={{ scale: 0.92 }}
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : 'Copy'}
      className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="check"
            initial={{ scale: 0.65, opacity: 0, rotate: -12 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.65, opacity: 0 }}
            transition={{ duration: 0.16, ease: EASE_ENTER }}
            className="inline-flex items-center gap-1 text-emerald-400"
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
            transition={{ duration: 0.14 }}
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
