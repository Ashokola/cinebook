import type { Booking } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface Props {
  booking: Booking;
  onView: (b: Booking) => void;
  onCancel?: (b: Booking) => void;
  cancelable?: boolean;
}

const STATUS_TONE: Record<Booking['status'], 'success' | 'danger' | 'warn' | 'neutral'> = {
  confirmed: 'success',
  cancelled: 'danger',
  pending: 'warn',
  expired: 'neutral',
};

export function BookingCard({ booking, onView, onCancel, cancelable }: Props) {
  return (
    <div className="surface rounded-2xl border border-line p-4 md:p-5 flex gap-4">
      {booking.posterUrl && (
        <img
          src={booking.posterUrl}
          alt=""
          className="w-20 h-28 md:w-24 md:h-36 object-cover rounded-xl"
        />
      )}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-base md:text-lg leading-tight">
              {booking.movieTitle}
            </h3>
            <div className="text-xs text-muted-app mt-0.5">
              {booking.theaterName} · {booking.format ?? 'Standard'}
            </div>
          </div>
          <Badge tone={STATUS_TONE[booking.status]}>{booking.status}</Badge>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-muted-app">
          <span>📅 {formatDate(booking.showDate)}</span>
          <span>🕒 {booking.showTime}</span>
          <span className="font-mono text-accent">#{booking.id}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {booking.seats.map((s) => (
            <Badge key={s.id} tone="accent">
              {s.id}
            </Badge>
          ))}
        </div>
        <div className="flex items-center justify-between mt-1">
          <div className="font-semibold">
            {formatCurrency(booking.finalAmount)}
          </div>
          <div className={cn('flex gap-2')}>
            {cancelable && onCancel && booking.status === 'confirmed' && (
              <Button variant="outline" size="sm" onClick={() => onCancel(booking)}>
                Cancel
              </Button>
            )}
            <Button size="sm" onClick={() => onView(booking)}>
              View Ticket
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
