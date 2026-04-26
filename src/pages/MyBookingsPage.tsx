import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isAfter, parseISO, addHours, parse } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/useAuthStore';
import { useBookingStore } from '@/stores/useBookingStore';
import { useSeatStore } from '@/stores/useSeatStore';
import { BookingCard } from '@/components/booking/BookingCard';
import { TicketCard } from '@/components/booking/BookingConfirmation';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/utils/formatters';
import type { Booking } from '@/types';
import { cn } from '@/utils/cn';

type Tab = 'upcoming' | 'past' | 'cancelled';

function showStartDate(b: Booking): Date {
  return parse(`${b.showDate} ${b.showTime}`, 'yyyy-MM-dd hh:mm a', new Date());
}

export function MyBookingsPage() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const bookingsForUser = useBookingStore((s) => s.bookingsForUser);
  const cancelBooking = useBookingStore((s) => s.cancelBooking);
  const releaseBookedSeats = useSeatStore((s) => s.releaseBookedSeats);

  const [tab, setTab] = useState<Tab>('upcoming');
  const [viewing, setViewing] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  useEffect(() => {
    if (!user) navigate('/login?redirect=/my-bookings', { replace: true });
  }, [user, navigate]);

  const all = user ? bookingsForUser(user.id) : [];

  const grouped = useMemo(() => {
    const now = new Date();
    const upcoming: Booking[] = [];
    const past: Booking[] = [];
    const cancelled: Booking[] = [];
    for (const b of all) {
      if (b.status === 'cancelled') {
        cancelled.push(b);
        continue;
      }
      try {
        const d = showStartDate(b);
        if (isAfter(d, now)) upcoming.push(b);
        else past.push(b);
      } catch {
        upcoming.push(b);
      }
    }
    return { upcoming, past, cancelled };
  }, [all]);

  const list = grouped[tab];

  const handleCancel = (b: Booking) => {
    setCancelTarget(b);
  };

  const confirmCancel = () => {
    if (!cancelTarget) return;
    cancelBooking(cancelTarget.id);
    releaseBookedSeats(
      cancelTarget.showId,
      cancelTarget.seats.map((s) => s.id),
    );
    toast.success(
      `Booking cancelled — refund of ${formatCurrency(cancelTarget.finalAmount - 25)} initiated`,
    );
    setCancelTarget(null);
  };

  const isCancelable = (b: Booking) => {
    try {
      const d = showStartDate(b);
      return isAfter(d, addHours(new Date(), 2));
    } catch {
      return false;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-10">
      <h1 className="text-3xl md:text-4xl font-extrabold mb-2">My Bookings</h1>
      <p className="text-sm text-muted-app mb-6">
        All your past, upcoming, and cancelled bookings in one place.
      </p>

      <div className="inline-flex bg-card-app border border-line rounded-xl p-1 mb-6">
        {(['upcoming', 'past', 'cancelled'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium capitalize transition',
              tab === t ? 'bg-accent text-white' : 'text-muted-app hover:text-app',
            )}
          >
            {t} ({grouped[t].length})
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="surface rounded-2xl border border-line p-10 text-center">
          <div className="text-5xl mb-2">🎟</div>
          <h3 className="text-lg font-semibold">No {tab} bookings</h3>
          <p className="text-sm text-muted-app mb-4">
            Discover what's playing this week.
          </p>
          <Link
            to="/movies"
            className="inline-flex h-11 px-5 rounded-xl bg-accent text-white items-center font-semibold"
          >
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {list.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onView={setViewing}
              onCancel={handleCancel}
              cancelable={tab === 'upcoming' && isCancelable(b)}
            />
          ))}
        </div>
      )}

      <Modal open={!!viewing} onClose={() => setViewing(null)} size="xl" title="Your ticket">
        {viewing && <TicketCard booking={viewing} />}
      </Modal>

      <Modal
        open={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel booking?"
      >
        {cancelTarget && (
          <div className="space-y-3">
            <p className="text-sm text-muted-app">
              You're cancelling{' '}
              <span className="font-semibold text-app">{cancelTarget.movieTitle}</span> on{' '}
              {cancelTarget.showDate} at {cancelTarget.showTime}.
            </p>
            <div className="surface-secondary rounded-xl border border-line p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-app">Paid</span>
                <span>{formatCurrency(cancelTarget.finalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-app">Convenience fee (non-refundable)</span>
                <span>−{formatCurrency(25)}</span>
              </div>
              <div className="flex justify-between font-semibold pt-1 border-t border-line">
                <span>Refund amount</span>
                <span className="text-accent">
                  {formatCurrency(cancelTarget.finalAmount - 25)}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setCancelTarget(null)}>
                Keep booking
              </Button>
              <Button variant="danger" onClick={confirmCancel}>
                Confirm cancellation
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
