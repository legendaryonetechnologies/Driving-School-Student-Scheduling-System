import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  badge?: ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, badge, className }: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-5', className)}>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-[24px] sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            {title}
          </h1>
          {badge}
        </div>
        {description && (
          <p className="mt-1 text-[13px] text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: ReactNode;
  accent?: 'teal' | 'navy' | 'amber' | 'green' | 'red' | 'indigo' | 'purple';
  onClick?: () => void;
}

const ACCENT_BG = {
  teal: 'bg-[#087F8C]/10 text-[#087F8C] dark:bg-[#70D6DC]/15 dark:text-[#70D6DC]',
  navy: 'bg-[#203A55]/10 text-[#203A55] dark:bg-[#9bb5c6]/15 dark:text-[#d8e6ef]',
  amber: 'bg-[#D89B38]/12 text-[#b07a22] dark:bg-[#E8B867]/15 dark:text-[#E8B867]',
  green: 'bg-[#23834F]/10 text-[#23834F] dark:bg-[#4ec986]/15 dark:text-[#86e3b0]',
  red: 'bg-[#C84A4A]/10 text-[#C84A4A] dark:bg-[#e87979]/15 dark:text-[#f5b0b0]',
  indigo: 'bg-[#5266BC]/10 text-[#5266BC] dark:bg-[#7c8ee0]/15 dark:text-[#b4c0f5]',
  purple: 'bg-[#9064B7]/10 text-[#9064B7] dark:bg-[#b892db]/15 dark:text-[#dcc4f2]',
};

export function KpiCard({ label, value, sublabel, icon, accent = 'teal', onClick }: KpiCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'card-surface p-4 text-left transition-all duration-150 w-full',
        onClick && 'hover:border-[#087F8C]/50 hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#087F8C]/40'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium text-[var(--text-secondary)] leading-snug">{label}</span>
        <span className={cn('inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', ACCENT_BG[accent])}>
          {icon}
        </span>
      </div>
      <div className="mt-2 font-display text-[26px] sm:text-[28px] font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
        {value}
      </div>
      {sublabel && (
        <p className="mt-1.5 text-[11px] text-[var(--text-muted)] truncate">{sublabel}</p>
      )}
    </Tag>
  );
}
