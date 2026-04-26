import type { Seat } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { calculatePrice, groupByCategory } from '@/utils/priceCalculator';
import { formatCurrency } from '@/utils/formatters';
import { X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface Props {
  seats: Seat[];
  onRemove?: (seatId: string) => void;
  onProceed?: () => void;
  proceedLabel?: string;
  proceedDisabled?: boolean;
  showActions?: boolean;
  className?: string;
}

export function BookingSummary({
  seats,
  onRemove,
  onProceed,
  proceedLabel = 'Proceed to Payment',
  proceedDisabled,
  showActions = true,
  className,
}: Props) {
  const { subtotal, convenienceFee, gst, total } = calculatePrice(seats);
  const groups = groupByCategory(seats);

  return (
    <div
      className={cn(
        'surface rounded-2xl border border-line p-4 md:p-5 flex flex-col gap-4',
        className,
      )}
    >
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-app mb-2">
          Selected Seats
        </div>
        {seats.length === 0 ? (
          <div className="text-sm text-muted-app py-2">
            Select up to 10 seats to continue.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {seats.map((s) => (
              <button
                key={s.id}
                onClick={() => onRemove?.(s.id)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-500 border border-blue-500/30 text-xs font-medium hover:bg-blue-500/25"
              >
                {s.id}
                {onRemove && <X className="w-3 h-3" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {seats.length > 0 && (
        <div className="space-y-2 border-t border-line pt-4">
          {groups.map((g) => (
            <div key={g.category} className="flex justify-between text-sm">
              <span className="text-muted-app">
                {g.count} × {g.category[0] + g.category.slice(1).toLowerCase()}
              </span>
              <span className="font-medium">{formatCurrency(g.total)}</span>
            </div>
          ))}
          <div className="flex justify-between text-sm pt-1 border-t border-line">
            <span className="text-muted-app">Subtotal</span>
            <span>{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-app">Convenience fee</span>
            <span>{formatCurrency(convenienceFee)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-app">GST (18%)</span>
            <span>{formatCurrency(gst)}</span>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-line">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-extrabold text-accent">
              {formatCurrency(total)}
            </span>
          </div>
        </div>
      )}

      {seats.length >= 8 && (
        <Badge tone="warn" className="self-start">
          Bulk booking? Consider group packages for 10+ seats.
        </Badge>
      )}

      {showActions && onProceed && (
        <button
          onClick={onProceed}
          disabled={proceedDisabled || seats.length === 0}
          className="h-12 rounded-xl bg-accent text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent-hover hover:scale-[1.02] transition shadow-lg shadow-accent/20"
        >
          {proceedLabel}
        </button>
      )}
    </div>
  );
}
