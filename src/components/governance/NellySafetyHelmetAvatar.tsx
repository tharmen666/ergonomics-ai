import React from 'react';
import { motion } from 'framer-motion';

export type HelmetAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface NellySafetyHelmetAvatarProps {
  size?: HelmetAvatarSize;
  isSpeaking?: boolean;
  className?: string;
  label?: string;
}

const SIZE_CLASSES: Record<HelmetAvatarSize, string> = {
  xs: 'w-7 h-7',
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-20 h-20',
};

/**
 * Nelly Safety Helmet Emblem ONLY (zero human face, zero portrait).
 * Geometric SVG protective hard-hat styled in deep navy (#002E4E),
 * tech blue (#006097), warm stone (#F3F0EC), safety amber (#F59E0B),
 * and crisp white visor accent.
 */
export const NellySafetyHelmetAvatar: React.FC<NellySafetyHelmetAvatarProps> = ({
  size = 'md',
  isSpeaking = false,
  className = '',
  label = 'Nelly — Protective Safety Helmet Emblem',
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none ${SIZE_CLASSES[size]} ${className}`}
      role="img"
      aria-label={label}
      title={label}
    >
      {/* Animated pulse ring when Nelly is speaking */}
      {isSpeaking && (
        <motion.span
          animate={{ scale: [1, 1.26, 1], opacity: [0.85, 0.15, 0.85] }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -inset-1 rounded-full border-2 border-[#F59E0B] shadow-[0_0_18px_rgba(245,158,11,0.75)] pointer-events-none"
        />
      )}

      <div
        className={`relative w-full h-full rounded-full overflow-hidden flex items-center justify-center border-2 transition-colors ${
          isSpeaking
            ? 'border-[#F59E0B] shadow-[0_0_20px_rgba(245,158,11,0.5)]'
            : 'border-[#006097]/75 shadow-[0_4px_14px_rgba(0,46,78,0.65)]'
        }`}
        style={{ background: 'radial-gradient(circle at 35% 25%, #006097 0%, #002E4E 78%)' }}
      >
        <svg
          viewBox="0 0 64 64"
          className="w-[84%] h-[84%] drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Outer subtle warm stone halo arc */}
          <circle
            cx="32"
            cy="32"
            r="29"
            stroke="#F3F0EC"
            strokeOpacity="0.22"
            strokeWidth="1.2"
          />

          {/* Safety Helmet Outer Shell (Warm Stone + Tech Blue lower trim) */}
          <path
            d="M14 36C14 23.85 22.06 15 32 15C41.94 15 50 23.85 50 36V39.5H14V36Z"
            fill="#F3F0EC"
            stroke="#002E4E"
            strokeWidth="1.8"
          />

          {/* Safety Amber (#F59E0B) Central Crown Ridge */}
          <path
            d="M27.5 14.5C27.5 12.8 29.5 11.5 32 11.5C34.5 11.5 36.5 12.8 36.5 14.5V35.5H27.5V14.5Z"
            fill="#F59E0B"
            stroke="#002E4E"
            strokeWidth="1.4"
          />

          {/* Side Geometric Tech-Blue Reinforcement Ribs */}
          <path
            d="M20 23.5C21.5 21.5 23.6 20 25.5 19.2V34.5H20V23.5Z"
            fill="#006097"
            fillOpacity="0.88"
          />
          <path
            d="M44 23.5C42.5 21.5 40.4 20 38.5 19.2V34.5H44V23.5Z"
            fill="#006097"
            fillOpacity="0.88"
          />

          {/* White High-Contrast Protective Visor Accent */}
          <path
            d="M15.5 37.5H48.5L51.5 42.5C46 46 39.2 47.5 32 47.5C24.8 47.5 18 46 12.5 42.5L15.5 37.5Z"
            fill="#FFFFFF"
            stroke="#002E4E"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />

          {/* Safety Amber Brim Stripe */}
          <path
            d="M17.5 41.2H46.5"
            stroke="#F59E0B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {/* Shield Emblem Badge at Bottom */}
          <path
            d="M27.5 49.5L32 47.8L36.5 49.5V52.8C36.5 55.2 34.4 57 32 57.8C29.6 57 27.5 55.2 27.5 52.8V49.5Z"
            fill="#006097"
            stroke="#F3F0EC"
            strokeWidth="1.1"
          />
          <path
            d="M30 52.6L31.4 54L34.3 51"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default NellySafetyHelmetAvatar;

