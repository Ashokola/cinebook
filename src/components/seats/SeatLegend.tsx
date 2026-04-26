import { cn } from '@/utils/cn';

const ITEMS: { label: string; cls: string; ariaSwatch: string }[] = [
  { label: 'Available', cls: 'bg-emerald-500', ariaSwatch: '🟢' },
  { label: 'Held', cls: 'bg-amber-500', ariaSwatch: '🟡' },
  { label: 'Booked', cls: 'bg-red-500/60', ariaSwatch: '🔴' },
  { label: 'Selected', cls: 'bg-blue-500 ring-2 ring-blue-300', ariaSwatch: '🔵' },
  { label: 'Premium', cls: 'bg-violet-500', ariaSwatch: '🟣' },
];

export function SeatLegend({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-app',
        className,
      )}
    >
      {ITEMS.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span className={cn('w-3.5 h-3.5 rounded-sm', it.cls)} aria-hidden />
          <span className="sr-only">{it.ariaSwatch}</span>
          {it.label}
        </span>
      ))}
    </div>
  );
}
