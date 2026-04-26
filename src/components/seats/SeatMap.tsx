import { motion } from 'framer-motion';
import { Lock, X } from 'lucide-react';
import type { Seat } from '@/types';
import type { SeatLayout, SeatRow } from '@/utils/seatGenerator';
import { formatCurrency } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface Props {
  layout: SeatLayout;
  userId: string;
  onSeatClick: (seatId: string) => void;
  selectedIds: Set<string>;
}

function categoryLabel(cat: SeatRow['category']) {
  switch (cat) {
    case 'RECLINER': return 'Recliner';
    case 'PREMIUM': return 'Premium';
    case 'EXECUTIVE': return 'Executive';
    case 'NORMAL': return 'Normal';
  }
}

function statusToClasses(seat: Seat, isMine: boolean) {
  switch (seat.status) {
    case 'available':
      return seat.category === 'PREMIUM' || seat.category === 'RECLINER'
        ? 'bg-violet-500/90 text-white hover:bg-violet-400 hover:scale-110'
        : 'bg-emerald-500/90 text-white hover:bg-emerald-400 hover:scale-110';
    case 'locked':
      if (isMine)
        return 'bg-blue-500 text-white ring-2 ring-blue-300 scale-110';
      return 'bg-amber-500/90 text-white cursor-not-allowed';
    case 'booked':
      return 'bg-red-500/40 text-white/60 cursor-not-allowed';
    case 'selected':
      return 'bg-blue-500 text-white ring-2 ring-blue-300 scale-110';
  }
}

function statusAria(seat: Seat) {
  switch (seat.status) {
    case 'available': return 'available';
    case 'locked': return 'temporarily held';
    case 'booked': return 'already booked';
    case 'selected': return 'selected';
  }
}

export function SeatMap({ layout, userId, onSeatClick, selectedIds }: Props) {
  const grouped = layout.rows.reduce<Record<string, SeatRow[]>>((acc, row) => {
    acc[row.category] = acc[row.category] ?? [];
    acc[row.category].push(row);
    return acc;
  }, {});

  const categoryOrder: SeatRow['category'][] = ['RECLINER', 'PREMIUM', 'EXECUTIVE', 'NORMAL'];

  return (
    <div className="overflow-x-auto pb-6 scrollbar-hide">
      <div className="min-w-fit mx-auto">
        <div className="text-center text-xs uppercase tracking-[0.5em] text-muted-app mb-3">
          Screen
        </div>
        <div className="relative h-3 w-[80%] mx-auto mb-10 bg-gradient-to-b from-white/40 to-transparent dark:from-white/20 dark:to-transparent rounded-[100%] shadow-[0_0_28px_rgba(229,9,20,0.35)]" />

        {categoryOrder.map((cat, i) => {
          const rows = grouped[cat];
          if (!rows || rows.length === 0) return null;
          const price = rows[0].seats[0]?.price ?? 0;
          const available = rows.reduce(
            (acc, r) => acc + r.seats.filter((s) => s.status === 'available').length,
            0,
          );
          return (
            <div key={cat} className={cn(i > 0 && 'mt-6')}>
              <div className="flex items-center justify-between text-xs mb-2 px-2">
                <span className="font-semibold uppercase tracking-wider text-muted-app">
                  {categoryLabel(cat)} · {formatCurrency(price)}
                </span>
                <span className="text-muted-app">{available} available</span>
              </div>
              <div className="space-y-1.5">
                {rows.map((row) => (
                  <div key={row.row} className="flex items-center justify-center gap-1.5">
                    <span className="w-5 text-center text-xs font-mono text-muted-app">
                      {row.row}
                    </span>
                    {row.seats.map((seat, idx) => {
                      const isMine = selectedIds.has(seat.id);
                      const showAisle = idx === row.aisleAfter;
                      return (
                        <span key={seat.id} className="inline-flex">
                          {showAisle && <span className="inline-block w-4" aria-hidden />}
                          <motion.button
                            type="button"
                            onClick={() => onSeatClick(seat.id)}
                            disabled={
                              seat.status === 'booked' ||
                              (seat.status === 'locked' && !isMine)
                            }
                            initial={false}
                            animate={{ scale: isMine ? 1.1 : 1 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                            title={`${seat.id} · ${formatCurrency(seat.price)} · ${statusAria(seat)}`}
                            aria-label={`Row ${seat.row} Seat ${seat.number}, ${statusAria(seat)}, ${formatCurrency(seat.price)}`}
                            className={cn(
                              'relative w-6 h-6 sm:w-7 sm:h-7 rounded-md text-[10px] font-semibold flex items-center justify-center transition-all',
                              statusToClasses(seat, isMine),
                            )}
                          >
                            {seat.status === 'booked' ? (
                              <X className="w-3 h-3" />
                            ) : seat.status === 'locked' && !isMine ? (
                              <Lock className="w-3 h-3" />
                            ) : (
                              seat.number
                            )}
                          </motion.button>
                        </span>
                      );
                    })}
                    <span className="w-5 text-center text-xs font-mono text-muted-app">
                      {row.row}
                    </span>
                  </div>
                ))}
              </div>
              {i < categoryOrder.length - 1 && grouped[categoryOrder[i + 1]] && (
                <div className="flex items-center justify-center gap-2 mt-4 mb-0">
                  <div className="h-px bg-line flex-1" />
                  <span className="text-[10px] uppercase tracking-[0.4em] text-muted-app">
                    Aisle
                  </span>
                  <div className="h-px bg-line flex-1" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
