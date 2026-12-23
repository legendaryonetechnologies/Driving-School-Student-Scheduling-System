import { useState } from 'react';
import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  inverted?: boolean;
}

const SIZE_MAP = {
  sm: 'h-7 w-7',
  md: 'h-8 w-8',
  lg: 'h-10 w-10',
  xl: 'h-14 w-14',
};

export function BrandLogo({ className, size = 'md', showText = false, inverted = false }: BrandLogoProps) {
  const [src, setSrc] = useState<string>(BRAND.logoLocal);

  return (
    <div className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
      <img
        src={src}
        alt="Legendary One Official Logo"
        onError={() => {
          if (src !== BRAND.logoFallback) setSrc(BRAND.logoFallback);
        }}
        className={cn(SIZE_MAP[size], 'object-contain shrink-0 rounded-sm')}
        loading="eager"
      />
      {showText && (
        <div className="flex flex-col leading-tight min-w-0">
          <span
            className={cn(
              'font-display font-bold text-[15px] tracking-tight truncate',
              inverted ? 'text-white' : 'text-[var(--text-primary)]'
            )}
          >
            {BRAND.shortName}
          </span>
          <span
            className={cn(
              'text-[10px] font-medium tracking-wide uppercase truncate',
              inverted ? 'text-[#A8C4D4]' : 'text-[var(--text-muted)]'
            )}
          >
            Operations Suite
          </span>
        </div>
      )}
    </div>
  );
}

interface DeveloperCreditProps {
  className?: string;
  inverted?: boolean;
  compact?: boolean;
}

export function DeveloperCredit({ className, inverted = false, compact = false }: DeveloperCreditProps) {
  return (
    <p
      className={cn(
        'text-[11px] leading-snug',
        inverted ? 'text-[#9BB5C6]' : 'text-[var(--text-muted)]',
        compact ? 'text-center' : '',
        className
      )}
    >
      Powered by{' '}
      <a
        href={BRAND.companyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'font-semibold underline-offset-2 hover:underline transition-colors',
          inverted ? 'text-[#70D6DC] hover:text-white' : 'text-[#087F8C] dark:text-[#70D6DC]'
        )}
      >
        Legendary One
      </a>
    </p>
  );
}
