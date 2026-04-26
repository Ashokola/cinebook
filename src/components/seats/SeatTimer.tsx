import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { useCountdown } from '@/hooks/useCountdown';
import { SEAT_TTL_MS } from '@/stores/useSeatStore';
import { formatCountdown } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface Props {
  expiresAt?: number;
  onExpire?: () => void;
  totalMs?: number;
}

export function SeatTimer({ expiresAt, onExpire, totalMs = SEAT_TTL_MS }: Props) {
  const remaining = useCountdown(expiresAt, 250);
  if (!expiresAt) return null;

  if (remaining === 0 && onExpire) {
    queueMicrotask(onExpire);
  }

  const pct = Math.max(0, Math.min(100, (remaining / totalMs) * 100));
  const danger = remaining <= 60_000 && remaining > 0;

  return (
    <motion.div
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -16, opacity: 0 }}
      className={cn(
        'sticky top-16 z-30 mx-auto max-w-8xl px-4 lg:px-8 -mt-px',
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-2 px-4 py-2.5 rounded-b-2xl border border-line bg-card-app shadow-md',
          danger && 'animate-pulse-red',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <Lock className={cn('w-4 h-4', danger ? 'text-red-500' : 'text-amber-500')} />
            <span className="font-medium">Your seats are held for</span>
            <span
              className={cn(
                'font-mono text-lg font-bold tabular-nums',
                danger ? 'text-red-500' : 'text-app',
              )}
            >
              {formatCountdown(remaining)}
            </span>
          </div>
          <span className="text-xs text-muted-app hidden sm:block">
            RabbitMQ TTL · 5min · DLQ consumer ready
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-app overflow-hidden">
          <div
            className={cn(
              'h-full transition-[width] duration-200',
              danger ? 'bg-red-500' : 'bg-accent',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}
