import React, { useId } from 'react';

export default function PramitiLogo({
  className = 'w-full h-full',
  showWordmark = true,
  showBackground = true,
  ariaLabel = 'Pramiti AI Logo',
}) {
  const uid = useId().replace(/:/g, '');

  const bgGlowPurpleId = `pramiti-bg-purple-${uid}`;
  const bgGlowGoldId = `pramiti-bg-gold-${uid}`;
  const pGradId = `pramiti-p-grad-${uid}`;
  const bowlGradId = `pramiti-bowl-grad-${uid}`;
  const basinGlowId = `pramiti-basin-glow-${uid}`;
  const orbGradId = `pramiti-orb-grad-${uid}`;
  const outerFlameId = `pramiti-outer-flame-${uid}`;
  const innerFlameId = `pramiti-inner-flame-${uid}`;
  const rimFlareId = `pramiti-rim-flare-${uid}`;
  const wordGradId = `pramiti-word-grad-${uid}`;
  const softGlowId = `pramiti-soft-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 1024 1024"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        {/* Ambient radial glows matching original dark composition */}
        <radialGradient id={bgGlowPurpleId} cx="50%" cy="46%" r="36%">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.48" />
          <stop offset="48%" stopColor="#5B21B6" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#11141D" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={bgGlowGoldId} cx="50%" cy="29%" r="22%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#D97706" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#11141D" stopOpacity="0" />
        </radialGradient>

        {/* P letterform stroke gradient: warm champagne-gold top -> rose-peach -> deep violet bottom */}
        <linearGradient id={pGradId} x1="512" y1="220" x2="430" y2="705" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE998" />
          <stop offset="24%" stopColor="#F4C776" />
          <stop offset="48%" stopColor="#D285A2" />
          <stop offset="72%" stopColor="#8F43DE" />
          <stop offset="100%" stopColor="#5B21B6" />
        </linearGradient>

        {/* Diya elliptical rim gradient */}
        <linearGradient id={bowlGradId} x1="512" y1="378" x2="512" y2="472" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F3C77A" />
          <stop offset="45%" stopColor="#B86BD6" />
          <stop offset="78%" stopColor="#D9A87E" />
          <stop offset="100%" stopColor="#FFE8A3" />
        </linearGradient>

        {/* Soft purple basin luminance under front bowl rim */}
        <radialGradient id={basinGlowId} cx="50%" cy="18%" r="72%">
          <stop offset="0%" stopColor="#A855F7" stopOpacity="0.72" />
          <stop offset="42%" stopColor="#6D28D9" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#1E1B4B" stopOpacity="0" />
        </radialGradient>

        {/* Golden luminous orb (bindu) */}
        <radialGradient id={orbGradId} cx="42%" cy="34%" r="65%">
          <stop offset="0%" stopColor="#FFF7C2" />
          <stop offset="45%" stopColor="#FCD34D" />
          <stop offset="82%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>

        {/* Outer hollow flame gradient */}
        <linearGradient id={outerFlameId} x1="512" y1="162" x2="512" y2="379" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE998" />
          <stop offset="38%" stopColor="#F5C474" />
          <stop offset="70%" stopColor="#D07FA4" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>

        {/* Inner teardrop flame gradient */}
        <linearGradient id={innerFlameId} x1="512" y1="274" x2="512" y2="364" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE89C" />
          <stop offset="45%" stopColor="#E49689" />
          <stop offset="100%" stopColor="#6D28D9" />
        </linearGradient>

        {/* Specular highlight flare on front rim of diya */}
        <radialGradient id={rimFlareId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
          <stop offset="38%" stopColor="#FDE68A" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
        </radialGradient>

        {/* Wordmark brushed gold */}
        <linearGradient id={wordGradId} x1="230" y1="760" x2="794" y2="850" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DFBA6E" />
          <stop offset="50%" stopColor="#E7C67E" />
          <stop offset="100%" stopColor="#CFA456" />
        </linearGradient>

        {/* Gentle vector glow filter */}
        <filter id={softGlowId} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Dark obsidian-navy backdrop */}
      {showBackground && (
        <>
          <rect width="1024" height="1024" fill="#11141D" />
          <circle cx="512" cy="465" r="380" fill={`url(#${bgGlowPurpleId})`} />
          <circle cx="512" cy="295" r="240" fill={`url(#${bgGlowGoldId})`} />
        </>
      )}

      {/* Subtle basin glow beneath the diya rim */}
      <path
        d="M 350 424 A 162 152 0 0 0 674 424 Q 512 486 350 424 Z"
        fill={`url(#${basinGlowId})`}
      />

      {/* Outer Letter "P" Frame — Left Bar (sharp top-left corner, straight stem to sharp bottom-left, curved inner tail) */}
      <path
        d="M 452 251 H 335 V 698 H 352 C 384 698 396 666 396 626 V 586"
        stroke={`url(#${pGradId})`}
        strokeWidth="16"
        strokeLinecap="butt"
        strokeLinejoin="miter"
        filter={`url(#${softGlowId})`}
      />
      <path
        d="M 452 251 H 335 V 698 H 352 C 384 698 396 666 396 626 V 586"
        stroke={`url(#${pGradId})`}
        strokeWidth="14"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />

      {/* Outer Letter "P" Frame — Right Loop sweeping from top-right gap clockwise into bottom bowl */}
      <path
        d="M 572 251 H 592 C 665 251 709 328 709 426 C 709 536 622 622 514 622 C 424 622 348 548 336 452"
        stroke={`url(#${pGradId})`}
        strokeWidth="16"
        strokeLinecap="butt"
        filter={`url(#${softGlowId})`}
      />
      <path
        d="M 572 251 H 592 C 665 251 709 328 709 426 C 709 536 622 622 514 622 C 424 622 348 548 336 452"
        stroke={`url(#${pGradId})`}
        strokeWidth="14"
        strokeLinecap="butt"
      />

      {/* Diya Bowl — Back rim left & right arcs (with clean center gap behind the orb) */}
      <path
        d="M 472 384 C 396 390 344 406 344 424"
        stroke={`url(#${bowlGradId})`}
        strokeWidth="12"
        strokeLinecap="butt"
      />
      <path
        d="M 552 384 C 628 390 680 406 680 424"
        stroke={`url(#${bowlGradId})`}
        strokeWidth="12"
        strokeLinecap="butt"
      />

      {/* Diya Bowl — Continuous front rim */}
      <path
        d="M 344 424 C 344 450 420 468 512 468 C 604 468 680 450 680 424"
        stroke={`url(#${bowlGradId})`}
        strokeWidth="13"
        strokeLinecap="round"
        filter={`url(#${softGlowId})`}
      />
      <path
        d="M 344 424 C 344 450 420 468 512 468 C 604 468 680 450 680 424"
        stroke={`url(#${bowlGradId})`}
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* Specular golden flare at bottom-center of front bowl rim */}
      <ellipse cx="512" cy="467" rx="46" ry="18" fill={`url(#${rimFlareId})`} />

      {/* Luminous Golden Orb (Bindu) */}
      <circle cx="512" cy="414" r="24" fill={`url(#${orbGradId})`} filter={`url(#${softGlowId})`} />
      <circle cx="512" cy="414" r="24" fill={`url(#${orbGradId})`} />

      {/* Outer Hollow Flame (using evenodd fill rule for crisp teardrop cutout) */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 512 162 C 506 206 462 238 462 292 C 462 332 486 358 512 379 C 538 358 562 332 562 292 C 562 238 518 206 512 162 Z
           M 512 214 C 524 242 544 264 544 298 C 544 328 528 348 512 365 C 496 348 480 328 480 298 C 480 264 500 242 512 214 Z"
        fill={`url(#${outerFlameId})`}
        filter={`url(#${softGlowId})`}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M 512 162 C 506 206 462 238 462 292 C 462 332 486 358 512 379 C 538 358 562 332 562 292 C 562 238 518 206 512 162 Z
           M 512 214 C 524 242 544 264 544 298 C 544 328 528 348 512 365 C 496 348 480 328 480 298 C 480 264 500 242 512 214 Z"
        fill={`url(#${outerFlameId})`}
      />

      {/* Inner Solid Teardrop Flame */}
      <path
        d="M 512 272 C 504 296 491 312 491 331 C 491 347 501 359 512 368 C 523 359 533 347 533 331 C 533 312 520 296 512 272 Z"
        fill={`url(#${innerFlameId})`}
      />

      {/* PRAMITI Wordmark */}
      {showWordmark && (
        <text
          x="512"
          y="836"
          textAnchor="middle"
          fill={`url(#${wordGradId})`}
          fontFamily="'Plus Jakarta Sans', 'Montserrat', 'Inter', system-ui, sans-serif"
          fontWeight="700"
          fontSize="106"
          letterSpacing="20"
        >
          PRAMITI
        </text>
      )}
    </svg>
  );
}
