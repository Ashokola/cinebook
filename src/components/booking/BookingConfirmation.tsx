import { forwardRef } from 'react';
import type { Booking } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency, formatDate } from '@/utils/formatters';

function QRPattern({ value, size = 96 }: { value: string; size?: number }) {
  const cells = 21;
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  const filled = (r: number, c: number): boolean => {
    const x = (h ^ (r * 73856093) ^ (c * 19349663)) >>> 0;
    return ((x >>> ((r + c) % 31)) & 1) === 1;
  };
  const isFinder = (r: number, c: number) => {
    const inBox = (rr: number, cc: number) =>
      r >= rr && r < rr + 7 && c >= cc && c < cc + 7;
    return inBox(0, 0) || inBox(0, cells - 7) || inBox(cells - 7, 0);
  };
  const finderCell = (r: number, c: number): boolean => {
    const inFinder = (rr: number, cc: number) => {
      const lr = r - rr;
      const lc = c - cc;
      if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
      if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
      return false;
    };
    if (r < 7 && c < 7) return inFinder(0, 0);
    if (r < 7 && c >= cells - 7) return inFinder(0, cells - 7);
    if (r >= cells - 7 && c < 7) return inFinder(cells - 7, 0);
    return false;
  };
  const cellSize = size / cells;
  const rects: JSX.Element[] = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let on: boolean;
      if (isFinder(r, c)) on = finderCell(r, c);
      else on = filled(r, c);
      if (on) {
        rects.push(
          <rect
            key={`${r}-${c}`}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize}
            height={cellSize}
            fill="currentColor"
          />,
        );
      }
    }
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="text-app bg-white rounded-md p-1"
    >
      <rect width={size} height={size} fill="white" />
      {rects}
    </svg>
  );
}

interface Props {
  booking: Booking;
}

export const TicketCard = forwardRef<HTMLDivElement, Props>(function TicketCard(
  { booking },
  ref,
) {
  return (
    <div
      ref={ref}
      className="surface rounded-2xl border border-line overflow-hidden flex flex-col md:flex-row max-w-2xl w-full mx-auto shadow-2xl"
    >
      <div className="flex-1 p-6 md:p-8 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          {booking.posterUrl && (
            <img
              src={booking.posterUrl}
              alt=""
              className="w-14 h-20 object-cover rounded-md"
            />
          )}
          <div>
            <h3 className="font-extrabold text-xl leading-tight">{booking.movieTitle}</h3>
            <div className="text-xs text-muted-app">
              {booking.format ?? 'Standard'} · {booking.theaterName}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-muted-app uppercase tracking-wider">Date</div>
            <div className="font-semibold">{formatDate(booking.showDate)}</div>
          </div>
          <div>
            <div className="text-xs text-muted-app uppercase tracking-wider">Time</div>
            <div className="font-semibold">{booking.showTime}</div>
          </div>
          <div>
            <div className="text-xs text-muted-app uppercase tracking-wider">Screen</div>
            <div className="font-semibold">Audi 3</div>
          </div>
          <div>
            <div className="text-xs text-muted-app uppercase tracking-wider">Booking ID</div>
            <div className="font-mono font-semibold text-accent">{booking.id}</div>
          </div>
        </div>

        <div>
          <div className="text-xs text-muted-app uppercase tracking-wider mb-1">Seats</div>
          <div className="flex flex-wrap gap-1.5">
            {booking.seats.map((s) => (
              <Badge key={s.id} tone="accent">
                {s.id}
              </Badge>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-line">
          <div className="text-xs text-muted-app">Total paid</div>
          <div className="font-extrabold text-xl text-accent">
            {formatCurrency(booking.finalAmount)}
          </div>
        </div>
        <div className="text-[10px] uppercase tracking-[0.4em] text-muted-app">
          Valid for {formatDate(booking.showDate)} show only
        </div>
      </div>

      <div className="border-t md:border-t-0 md:border-l border-dashed border-line p-6 flex flex-col items-center justify-center bg-app/40">
        <QRPattern value={booking.qrCode} />
        <div className="mt-3 text-[10px] uppercase tracking-[0.3em] text-muted-app">
          Scan at entry
        </div>
        <div className="mt-3 w-full">
          <div className="h-8 grid grid-cols-24 gap-px">
            {Array.from({ length: 24 }).map((_, i) => (
              <span
                key={i}
                className={(i * 7) % 5 === 0 ? 'bg-app' : 'bg-text-app'}
                style={{
                  background:
                    (i * 7) % 5 === 0 ? 'transparent' : 'currentColor',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
});
