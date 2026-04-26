import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useShow } from '@/hooks/useShowtimes';
import { useMovie } from '@/hooks/useMovies';
import { useTheater } from '@/hooks/useShowtimes';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSeatStore } from '@/stores/useSeatStore';
import { useExternalSeatTraffic, useSeatSelection } from '@/hooks/useSeatLock';
import { SeatMap } from '@/components/seats/SeatMap';
import { SeatLegend } from '@/components/seats/SeatLegend';
import { SeatTimer } from '@/components/seats/SeatTimer';
import { BookingSummary } from '@/components/booking/BookingSummary';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Spinner';
import { useBookingStore } from '@/stores/useBookingStore';
import { createBookingDraft } from '@/api/bookings';
import { formatDate } from '@/utils/formatters';

export function SeatSelectionPage() {
  const { showId } = useParams<{ showId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const { data: show, isLoading: showLoading } = useShow(showId);
  const { data: movie } = useMovie(show?.movieId);
  const { data: theater } = useTheater(show?.theaterId);

  const layout = useSeatStore((s) => s.layoutsByShow[showId ?? '']);
  const loadLayout = useSeatStore((s) => s.loadLayout);
  const selectedIds = useSeatStore((s) => s.selectedSeatIds[showId ?? ''] ?? []);
  const expiresAt = useSeatStore((s) => s.expiryByShow[showId ?? '']);
  const selectedSeats = useSeatStore((s) => s.selectedSeats(showId ?? ''));
  const clearAll = useSeatStore((s) => s.clearAllSelections);
  const upsertBooking = useBookingStore((s) => s.upsertBooking);

  const { toggle } = useSeatSelection(showId ?? '');
  useExternalSeatTraffic({ showId: showId ?? '', enabled: !!showId });

  const [expiredOpen, setExpiredOpen] = useState(false);
  const [proceeding, setProceeding] = useState(false);

  useEffect(() => {
    if (!showId || !user) return;
    void loadLayout(showId);
  }, [showId, user, loadLayout]);

  useEffect(() => {
    if (!user) {
      navigate(`/login?redirect=/select-seats/${showId ?? ''}`, { replace: true });
    }
  }, [user, navigate, showId]);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const handleProceed = async () => {
    if (!show || !movie || !theater || !user || selectedSeats.length === 0) return;
    setProceeding(true);
    try {
      const booking = await createBookingDraft({
        userId: user.id,
        movieId: movie.id,
        showId: show.id,
        theaterId: theater.id,
        seats: selectedSeats,
        showDate: show.date,
        showTime: show.time,
        movieTitle: movie.title,
        theaterName: theater.name,
        posterUrl: movie.posterUrl,
        format: show.format,
      });
      upsertBooking(booking);
      navigate(`/payment/${booking.id}`);
    } finally {
      setProceeding(false);
    }
  };

  const handleExpiry = () => {
    if (expiredOpen) return;
    if (!showId || !user) return;
    clearAll(showId, user.id);
    setExpiredOpen(true);
    toast.error('Your seat hold has expired. Please reselect.');
  };

  if (showLoading || !show) {
    return (
      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-10">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <>
      <SeatTimer expiresAt={expiresAt} onExpire={handleExpiry} />

      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-app hover:text-app mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="surface rounded-2xl border border-line p-4 md:p-5 mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-app">Now booking</div>
            <h1 className="text-xl md:text-2xl font-extrabold leading-tight">
              {movie?.title ?? 'Selecting seats…'}
            </h1>
            <div className="text-sm text-muted-app">
              {theater?.name} · {show.format} · {formatDate(show.date)} · {show.time}
            </div>
          </div>
          <div className="text-xs text-muted-app inline-flex items-center gap-2">
            <RefreshCw className="w-3 h-3" /> Live availability
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="surface rounded-2xl border border-line p-4 md:p-6"
            >
              {layout ? (
                <SeatMap
                  layout={layout}
                  userId={user?.id ?? 'guest'}
                  selectedIds={selectedSet}
                  onSeatClick={toggle}
                />
              ) : (
                <Skeleton className="h-72 w-full" />
              )}
              <div className="mt-4">
                <SeatLegend />
              </div>
            </motion.div>
          </div>

          <div>
            <BookingSummary
              seats={selectedSeats}
              onRemove={(id) => toggle(id)}
              onProceed={handleProceed}
              proceedDisabled={proceeding || selectedSeats.length === 0}
            />
            <div className="mt-4 surface rounded-2xl border border-line p-4 text-xs text-muted-app">
              <div className="font-semibold text-app mb-1">RabbitMQ TTL Lock</div>
              Each tap publishes a SeatLockEvent with a 5-min TTL. If payment isn't completed,
              the message lands on the Dead Letter Queue and the consumer auto-releases the seat.
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={expiredOpen}
        onClose={() => setExpiredOpen(false)}
        title="Your seat hold has expired"
      >
        <p className="text-sm text-muted-app">
          The 5-minute TTL on your seat selection has elapsed. The Dead Letter
          Queue consumer has automatically released those seats back to the
          available pool. Please choose your seats again.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            onClick={() => setExpiredOpen(false)}
            className="h-11 px-5 rounded-xl bg-accent text-white font-semibold"
          >
            Reselect seats
          </button>
        </div>
      </Modal>
    </>
  );
}
