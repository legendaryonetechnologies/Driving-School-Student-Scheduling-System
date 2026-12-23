import { cn } from '@/lib/utils';

type BadgeTone =
  | 'teal'
  | 'navy'
  | 'indigo'
  | 'purple'
  | 'green'
  | 'blue'
  | 'amber'
  | 'red'
  | 'brown'
  | 'gray';

const TONES: Record<BadgeTone, string> = {
  teal: 'bg-[#087F8C]/12 text-[#066570] dark:bg-[#70D6DC]/15 dark:text-[#70D6DC] border-[#087F8C]/25',
  navy: 'bg-[#203A55]/12 text-[#203A55] dark:bg-[#9bb5c6]/15 dark:text-[#d8e6ef] border-[#203A55]/20',
  indigo: 'bg-[#5266BC]/12 text-[#3e4f99] dark:bg-[#7c8ee0]/18 dark:text-[#b4c0f5] border-[#5266BC]/25',
  purple: 'bg-[#9064B7]/12 text-[#6e4691] dark:bg-[#b892db]/18 dark:text-[#dcc4f2] border-[#9064B7]/25',
  green: 'bg-[#23834F]/12 text-[#1b693e] dark:bg-[#4ec986]/18 dark:text-[#86e3b0] border-[#23834F]/25',
  blue: 'bg-[#2D72B7]/12 text-[#21578c] dark:bg-[#6ca9e6]/18 dark:text-[#a8cff5] border-[#2D72B7]/25',
  amber: 'bg-[#D89B38]/15 text-[#9a6818] dark:bg-[#E8B867]/18 dark:text-[#f0cd8f] border-[#D89B38]/30',
  red: 'bg-[#C84A4A]/12 text-[#a33333] dark:bg-[#e87979]/18 dark:text-[#f5b0b0] border-[#C84A4A]/25',
  brown: 'bg-[#B86C39]/14 text-[#8c4f26] dark:bg-[#d99262]/18 dark:text-[#f0c09e] border-[#B86C39]/25',
  gray: 'bg-[#7A8290]/12 text-[#525a66] dark:bg-[#9CA3AF]/15 dark:text-[#c7cdd6] border-[#7A8290]/25',
};

export function statusTone(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (s.includes('completed') || s === 'paid' || s === 'present' || s === 'available' || s === 'issued — demo' || s.includes('passed') || s === 'approved' || s === 'reviewed' || s === 'closed' || s === 'active') return 'green';
  if (s.includes('in progress') || s.includes('in training') || s === 'practical') return 'teal';
  if (s.includes('theory')) return 'indigo';
  if (s.includes('mock') || s.includes('assessment')) return 'purple';
  if (s.includes('scheduled') || s === 'confirmed' || s === 'contacted' || s === 'checked in' || s === 'recorded — demo' || s === 'upcoming') return 'blue';
  if (s.includes('rescheduled') || s.includes('pending') || s.includes('partially') || s.includes('developing') || s.includes('hold') || s === 'waiting' || s === 'late' || s === 'high' || s === 'due' || s === 'open') return 'amber';
  if (s.includes('maintenance') || s.includes('service') || s.includes('parts')) return 'brown';
  if (s.includes('absent') || s.includes('overdue') || s.includes('error') || s.includes('rejected') || s.includes('expired') || s.includes('unpaid') || s === 'urgent' || s === 'action required' || s === 'critical') return 'red';
  if (s.includes('cancelled') || s.includes('retired') || s.includes('inactive') || s.includes('withdrawn') || s.includes('unavailable') || s.includes('leave')) return 'gray';
  return 'navy';
}

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}

export function StatusBadge({ label, tone, dot = true, className }: StatusBadgeProps) {
  const resolved = tone ?? statusTone(label);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap leading-4',
        TONES[resolved],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-85" />}
      {label}
    </span>
  );
}
