/**
 * Pramiti AI — Brand Motion Identity System
 *
 * Archetype: Premium / Luxury (90%) + Corporate Crispness (10%)
 * - Signature Easing: cubic-bezier(0.22, 1, 0.36, 1) (smooth deceleration, 0% overshoot)
 * - Exit Easing: cubic-bezier(0.3, 0, 1, 1) (MD3 Accelerate, shorter than entrance)
 * - Duration Palette: Quick (150ms) | Standard (320ms) | Slow (520ms)
 * - 1/3 Choreography Rule: Stagger totals stay strictly < 450ms
 */

export const MOTION_EASE = {
  /** Signature entrance & layout curve (smooth deceleration) */
  premium: [0.22, 1, 0.36, 1],
  /** Standard Material Design 3 on-screen curve */
  standard: [0.2, 0, 0, 1],
  /** Exit / dismissal acceleration curve */
  exit: [0.3, 0, 1, 1],
  /** Subtle ambient breathing */
  ambient: [0.4, 0, 0.2, 1],
  /** Micro-punctuation for confirmation checkmarks / copy badges */
  pop: [0.175, 0.885, 0.32, 1.275],
};

export const MOTION_DURATION = {
  instant: 0.09,
  quick: 0.15,
  standard: 0.32,
  slow: 0.52,
  exit: 0.2,
};

export const SPRING_GENTLE = {
  type: 'spring',
  stiffness: 280,
  damping: 30,
  mass: 0.9,
};

export const SPRING_SNAPPY = {
  type: 'spring',
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
};

/** Standard entrance: subtle vertical rise + scale 0.985 -> 1 + opacity */
export const fadeSlideUp = {
  hidden: { opacity: 0, y: 16, scale: 0.985 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: MOTION_DURATION.slow,
      delay,
      ease: MOTION_EASE.premium,
    },
  }),
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.985,
    transition: {
      duration: MOTION_DURATION.exit,
      ease: MOTION_EASE.exit,
    },
  },
};

/** Emergent scale-in for modals, dialogs, and hero switches */
export const scaleFade = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.standard,
      ease: MOTION_EASE.premium,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 6,
    transition: {
      duration: MOTION_DURATION.exit,
      ease: MOTION_EASE.exit,
    },
  },
};

/** Dropdown / popover entrance anchored from top */
export const dropdownPopover = {
  hidden: { opacity: 0, y: -6, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.18,
      ease: MOTION_EASE.premium,
    },
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.98,
    transition: {
      duration: 0.13,
      ease: MOTION_EASE.exit,
    },
  },
};

/** Stagger container respecting the 1/3 rule (<400ms total stagger) */
export const staggerContainer = (staggerChildren = 0.055, delayChildren = 0.04) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});

export const staggerItem = {
  hidden: { opacity: 0, y: 14, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: MOTION_EASE.premium,
    },
  },
};

/** Tactile press feedback for buttons & pills */
export const buttonTap = {
  scale: 0.965,
  transition: { duration: 0.08, ease: MOTION_EASE.standard },
};

/** Crisp hover lift for primary buttons */
export const buttonHover = {
  scale: 1.02,
  transition: { duration: 0.12, ease: MOTION_EASE.premium },
};

/** Subtle card lift for interactive surfaces */
export const cardHover = {
  y: -3,
  scale: 1.008,
  transition: { duration: 0.18, ease: MOTION_EASE.premium },
};
