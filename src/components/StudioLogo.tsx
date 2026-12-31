import React from 'react';
import { STUDIO_CONFIG } from '../data/studioConfig';
import { PROVIDED_LOGO_SRC } from './Preloader';

interface StudioLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const StudioLogo: React.FC<StudioLogoProps> = ({
  className = '',
  showWordmark = true,
  size = 'md',
}) => {
  const boxSize =
    size === 'sm'
      ? 'h-8 w-8'
      : size === 'lg'
        ? 'h-16 w-16'
        : 'h-9 w-9';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <span
        className={`relative inline-flex items-center justify-center overflow-hidden rounded-full border border-[#FF8C00]/45 bg-[#0C0C0E] shadow-[0_0_20px_-4px_rgba(255,94,0,0.55)] ${boxSize}`}
        aria-hidden="true"
      >
        <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#FF5E00]/22 via-transparent to-[#FF8C00]/16" />
        <img
          src={PROVIDED_LOGO_SRC}
          alt=""
          className="relative h-full w-full object-contain brightness-0 invert"
          style={{ transform: 'scale(1.54)', transformOrigin: '45% 50%' }}
        />
      </span>
      {showWordmark && (
        <span className="font-display text-[15px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0">
          {STUDIO_CONFIG.studioName}
        </span>
      )}
    </span>
  );
};
