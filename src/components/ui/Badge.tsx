import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type Tone = 'neutral' | 'accent' | 'gold' | 'success' | 'warn' | 'danger' | 'violet';

const TONE: Record<Tone, string> = {
  neutral: 'bg-card-app border border-line text-app',
  accent: 'bg-accent/10 text-accent border border-accent/20',
  gold: 'bg-gold/15 text-gold border border-gold/30',
  success: 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/25',
  warn: 'bg-amber-500/15 text-amber-500 border border-amber-500/25',
  danger: 'bg-red-500/15 text-red-500 border border-red-500/25',
  violet: 'bg-violet-500/15 text-violet-400 border border-violet-500/25',
};

interface Props {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}

export function Badge({ children, tone = 'neutral', className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap',
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
