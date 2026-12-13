import React, { useId } from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 44,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGrad = `fbl-bg-${uid}`;
  const goldGrad = `fbl-gold-${uid}`;
  const arcGrad = `fbl-arc-${uid}`;
  const glowFilter = `fbl-glow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Future Board Legend Logo"
    >
      <defs>
        <linearGradient id={bgGrad} x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#312e81" />
          <stop offset="55%" stopColor="#1e1b4b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>

        <linearGradient id={goldGrad} x1="18" y1="10" x2="46" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>

        <linearGradient id={arcGrad} x1="12" y1="42" x2="52" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="55%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>

        <filter id={glowFilter} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="1.4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer Crest Shield */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={`url(#${bgGrad})`}
        stroke={`url(#${goldGrad})`}
        strokeWidth="2"
      />

      {/* Subtle Inner Bezel & Geometric Compass Circle */}
      <rect
        x="5.5"
        y="5.5"
        width="53"
        height="53"
        rx="13"
        stroke="#818cf8"
        strokeOpacity="0.24"
        strokeWidth="1"
      />
      <circle
        cx="32"
        cy="33"
        r="19"
        stroke="#a5b4fc"
        strokeOpacity="0.22"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />

      {/* Subtle Mathematical Right-Angle / Tangent Accent */}
      <path
        d="M 14 48 H 50"
        stroke="#6366f1"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Drafting Compass Emblem (Apex A-frame) */}
      <path
        d="M 32 10.5 V 14.2"
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M 30.2 18.8 L 19.5 45.5"
        stroke="#f8fafc"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M 33.8 18.8 L 44.5 45.5"
        stroke={`url(#${goldGrad})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="17"
        r="3.2"
        fill="#1e1b4b"
        stroke={`url(#${goldGrad})`}
        strokeWidth="2.4"
      />

      {/* Rising Parabola / Rocket Ascent Curve */}
      <path
        d="M 12.5 39.5 C 23 44.5 39 36 50.5 16.5"
        stroke={`url(#${arcGrad})`}
        strokeWidth="3"
        strokeLinecap="round"
        filter={`url(#${glowFilter})`}
      />

      {/* Glowing Legend North Star at Summit */}
      <path
        d="M 51 10 L 52.6 14.4 L 57 16 L 52.6 17.6 L 51 22 L 49.4 17.6 L 45 16 L 49.4 14.4 Z"
        fill="#fef08a"
        filter={`url(#${glowFilter})`}
      />

      {/* Tiny Companion Sparkle */}
      <circle cx="15.5" cy="18.5" r="1.5" fill="#93c5fd" fillOpacity="0.85" />

      {/* Crisp "241" Code Badge at Base */}
      <rect
        x="22.5"
        y="46.5"
        width="19"
        height="10.5"
        rx="4"
        fill="#1e1b4b"
        stroke="#fbbf24"
        strokeOpacity="0.7"
        strokeWidth="1"
      />
      <text
        x="32"
        y="54.2"
        textAnchor="middle"
        fill="#fde68a"
        fontFamily="JetBrains Mono, ui-monospace, monospace"
        fontWeight="700"
        fontSize="7.8"
        letterSpacing="0.5"
      >
        241
      </text>
    </svg>
  );
};
