import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { ArrowLeft, ShieldCheck, CheckCircle2, Sparkles } from 'lucide-react';
import { useBookingStore } from '@/stores/useBookingStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { useSeatStore } from '@/stores/useSeatStore';
import { processPayment } from '@/api/bookings';
import { Skeleton } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { PaymentForm } from '@/components/booking/PaymentForm';
import { SeatTimer } from '@/components/seats/SeatTimer';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { calculatePrice, groupByCategory } from '@/utils/priceCalculator';
import { cn } from '@/utils/cn';

const ADDONS = [
  { id: 'popcorn', label: 'Popcorn Combo', price: 200, emoji: '🍿' },
  { id: 'drink', label: 'Beverage', price: 100, emoji: '🥤' },
  { id: 'nachos', label: 'Nachos & Salsa', price: 150, emoji: '🌽' },
];

type Stage = 'idle' | 'processing' | 'auth' | 'success' | 'failed';

export function PaymentPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  const booking = useBookingStore((s) => s.getBooking(bookingId ?? ''));
  const upsert = useBookingStore((s) => s.upsertBooking);
  const expiresAt = useSeatStore((s) =>
    booking ? s.expiryByShow[booking.showId] : undefined,
  );
  const confirmSeats = useSeatStore((s) => s.confirmSeats);

  const [stage, setStage] = useState<Stage>('idle');
  const [shake, setShake] = useState(false);
  const [addons, setAddons] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) navigate(`/login?redirect=/payment/${bookingId ?? ''}`, { replace: true });
  }, [user, bookingId, navigate]);

  const addonTotal = useMemo(
    () =>
      ADDONS.filter((a) => addons.has(a.id)).reduce((acc, a) => acc + a.price, 0),
    [addons],
  );

  if (!booking) {
    return (
      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-10">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const breakdown = calculatePrice(booking.seats);
  const finalAmount = breakdown.total + addonTotal;
  const groups = groupByCategory(booking.seats);

  const handlePay = async (input: { method: string; cardNumber?: string }) => {
    setStage('processing');
    setTimeout(() => setStage('auth'), 700);
    const res = await processPayment({
      bookingId: booking.id,
      method: input.method,
      cardNumber: input.cardNumber,
    });
    if (!res.success) {
      setShake(true);
      setStage('failed');
      toast.error(res.message);
      setTimeout(() => setShake(false), 600);
      setTimeout(() => setStage('idle'), 1200);
      return;
    }
    upsert({
      ...booking,
      paymentMethod: input.method,
      paymentId: res.paymentId,
      finalAmount,
      status: 'confirmed',
    });
    confirmSeats(
      booking.showId,
      booking.seats.map((s) => s.id),
    );
    setStage('success');
    toast.success('Booking confirmed!');
    setTimeout(() => navigate(`/booking-confirmation/${booking.id}`, { replace: true }), 1800);
  };

  return (
    <>
      <SeatTimer expiresAt={expiresAt} />

      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-6">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm text-muted-app hover:text-app mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid lg:grid-cols-[420px_1fr] gap-6">
          <div className="space-y-4">
            <div className="surface rounded-2xl border border-line p-5 flex gap-4">
              {booking.posterUrl && (
                <img
                  src={booking.posterUrl}
                  alt=""
                  className="w-20 h-28 rounded-xl object-cover"
                />
              )}
              <div>
                <h2 className="font-extrabold text-lg leading-tight">
                  {booking.movieTitle}
                </h2>
                <div className="text-xs text-muted-app mt-0.5">
                  {booking.theaterName} · {booking.format ?? 'Standard'}
                </div>
                <div className="text-sm mt-1">
                  {formatDate(booking.showDate)} · {booking.showTime}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {booking.seats.map((s) => (
                    <Badge key={s.id} tone="accent">{s.id}</Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="surface rounded-2xl border border-line p-5 space-y-2">
              <div className="text-xs uppercase tracking-wider text-muted-app font-semibold mb-1">
                Price details
              </div>
              {groups.map((g) => (
                <div key={g.category} className="flex justify-between text-sm">
                  <span className="text-muted-app">
                    {g.count} × {g.category[0] + g.category.slice(1).toLowerCase()} ({formatCurrency(g.price)})
                  </span>
                  <span>{formatCurrency(g.total)}</span>
                </div>
              ))}
              <div className="flex justify-between text-sm border-t border-line pt-2">
                <span className="text-muted-app">Convenience fee</span>
                <span>{formatCurrency(breakdown.convenienceFee)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-app">GST (18%)</span>
                <span>{formatCurrency(breakdown.gst)}</span>
              </div>
              {addonTotal > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-app">F&B add-ons</span>
                  <span>{formatCurrency(addonTotal)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-line">
                <span className="font-semibold">Total</span>
                <span className="text-xl font-extrabold text-accent">
                  {formatCurrency(finalAmount)}
                </span>
              </div>
            </div>

            <div className="surface rounded-2xl border border-line p-4 space-y-2">
              <div className="text-xs uppercase tracking-wider text-muted-app font-semibold">
                F&B Add-ons (optional)
              </div>
              <div className="grid grid-cols-3 gap-2">
                {ADDONS.map((a) => {
                  const active = addons.has(a.id);
                  return (
                    <button
                      key={a.id}
                      onClick={() => {
                        const next = new Set(addons);
                        if (active) next.delete(a.id);
                        else next.add(a.id);
                        setAddons(next);
                      }}
                      className={cn(
                        'rounded-xl border p-3 text-center transition',
                        active
                          ? 'border-accent bg-accent/10'
                          : 'border-line hover:border-accent',
                      )}
                    >
                      <div className="text-2xl">{a.emoji}</div>
                      <div className="text-xs font-medium mt-1">{a.label}</div>
                      <div className="text-xs text-muted-app">{formatCurrency(a.price)}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="surface rounded-2xl border border-line p-4 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <div>
                <div className="text-sm font-semibold">Your seats are secured</div>
                <div className="text-xs text-muted-app">
                  Held under TTL lock until payment completes.
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <PaymentForm
              amount={formatCurrency(finalAmount)}
              loading={stage === 'processing' || stage === 'auth'}
              shake={shake}
              onSubmit={handlePay}
            />

            <AnimatePresence>
              {(stage === 'processing' || stage === 'auth' || stage === 'success') && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 rounded-2xl bg-app/80 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10"
                >
                  {stage === 'success' ? (
                    <>
                      <motion.div
                        initial={{ scale: 0.6 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                      >
                        <CheckCircle2 className="w-16 h-16 text-emerald-500" />
                      </motion.div>
                      <div className="text-xl font-extrabold">Payment Successful!</div>
                      <div className="text-sm text-muted-app inline-flex items-center gap-1">
                        <Sparkles className="w-4 h-4 text-accent" /> Generating your ticket…
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-full border-4 border-accent border-t-transparent animate-spin" />
                      <div className="font-semibold">
                        {stage === 'processing'
                          ? 'Processing payment…'
                          : 'Authenticating with bank…'}
                      </div>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
