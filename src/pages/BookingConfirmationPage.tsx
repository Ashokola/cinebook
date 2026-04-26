import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import * as htmlToImage from 'html-to-image';
import {
  CheckCircle2,
  Download,
  Share2,
  Mail,
  CalendarPlus,
  MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useBookingStore } from '@/stores/useBookingStore';
import { TicketCard } from '@/components/booking/BookingConfirmation';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/utils/formatters';

function ConfettiBurst() {
  const colors = ['#E50914', '#F5C518', '#3B82F6', '#22C55E', '#8B5CF6'];
  const pieces = Array.from({ length: 36 });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.4;
        const dur = 1.4 + Math.random() * 0.8;
        const rot = Math.random() * 360;
        const c = colors[i % colors.length];
        return (
          <motion.span
            key={i}
            initial={{ y: -30, opacity: 0, rotate: 0 }}
            animate={{ y: 600, opacity: [0, 1, 0], rotate: rot }}
            transition={{ delay, duration: dur, ease: 'easeOut' }}
            className="absolute w-2.5 h-3.5 rounded-sm"
            style={{ left: `${left}%`, background: c }}
          />
        );
      })}
    </div>
  );
}

export function BookingConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const booking = useBookingStore((s) => s.getBooking(bookingId ?? ''));
  const ticketRef = useRef<HTMLDivElement>(null);
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    if (!booking) return;
    const t = setTimeout(() => setShowConfetti(false), 2200);
    return () => clearTimeout(t);
  }, [booking]);

  if (!booking) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold mb-2">Booking not found</h1>
        <p className="text-muted-app mb-4">
          We couldn't find a booking with that ID.
        </p>
        <Link to="/" className="text-accent font-semibold">
          ← Back to home
        </Link>
      </div>
    );
  }

  const handleDownload = async () => {
    if (!ticketRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(ticketRef.current, { cacheBust: true, pixelRatio: 2 });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `${booking.id}.png`;
      a.click();
      toast.success('Ticket downloaded');
    } catch (e) {
      toast.error('Could not generate image');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `${booking.movieTitle} — CineBook`,
      text: `My ticket for ${booking.movieTitle} on ${formatDate(booking.showDate)} ${booking.showTime}`,
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // user cancelled
      }
    } else {
      await navigator.clipboard.writeText(shareData.url);
      toast.success('Link copied to clipboard');
    }
  };

  const calendarUrl = (() => {
    const date = booking.showDate.replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `${booking.movieTitle} — CineBook`,
    )}&dates=${date}T140000Z/${date}T170000Z&details=${encodeURIComponent(
      `Booking ${booking.id}\nSeats: ${booking.seats.map((s) => s.id).join(', ')}\nTheater: ${booking.theaterName}`,
    )}&location=${encodeURIComponent(booking.theaterName)}`;
  })();

  return (
    <div className="relative max-w-4xl mx-auto px-4 lg:px-8 py-10">
      {showConfetti && <ConfettiBurst />}

      <div className="text-center mb-8 relative z-10">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/15"
        >
          <CheckCircle2 className="w-12 h-12 text-emerald-500" />
        </motion.div>
        <motion.h1
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="text-3xl md:text-4xl font-extrabold mt-3"
        >
          🎉 Booking Confirmed!
        </motion.h1>
        <p className="text-muted-app mt-2">
          The TTL lock was cleared on payment success — your seats are now permanently booked.
        </p>
      </div>

      <TicketCard ref={ticketRef} booking={booking} />

      <div className="flex flex-wrap gap-3 justify-center mt-6">
        <Button variant="outline" leftIcon={<Download className="w-4 h-4" />} onClick={handleDownload}>
          Download Ticket
        </Button>
        <Button variant="outline" leftIcon={<Share2 className="w-4 h-4" />} onClick={handleShare}>
          Share
        </Button>
        <Button
          variant="outline"
          leftIcon={<Mail className="w-4 h-4" />}
          onClick={() => toast.success(`Ticket sent to your email`)}
        >
          Email Ticket
        </Button>
        <a
          href={calendarUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-card-app border border-line text-sm font-semibold hover:border-accent hover:text-accent"
        >
          <CalendarPlus className="w-4 h-4" /> Add to Google Calendar
        </a>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-10">
        <div className="surface rounded-2xl border border-line p-5">
          <h3 className="font-bold mb-2">What to bring</h3>
          <ul className="text-sm text-muted-app space-y-1 list-disc list-inside">
            <li>A valid government-issued photo ID</li>
            <li>This e-ticket (digital QR is sufficient)</li>
            <li>Reach 15 minutes before showtime</li>
          </ul>
        </div>
        <div className="surface rounded-2xl border border-line p-5">
          <h3 className="font-bold mb-2 inline-flex items-center gap-2">
            <MapPin className="w-4 h-4 text-accent" /> Theater directions
          </h3>
          <p className="text-sm text-muted-app mb-3">
            {booking.theaterName} — open in Maps from your phone.
          </p>
          <div className="h-32 rounded-xl bg-app border border-dashed border-line flex items-center justify-center text-muted-app text-xs">
            Map preview · {booking.theaterName}
          </div>
        </div>
        <div className="surface rounded-2xl border border-line p-5 md:col-span-2">
          <h3 className="font-bold mb-2">Cancellation policy</h3>
          <p className="text-sm text-muted-app">
            Cancellations allowed up to 2 hours before showtime. Refunds are
            credited to the original payment method within 5–7 business days.
            Convenience fees are non-refundable.
          </p>
        </div>
      </div>

      <div className="text-center mt-10">
        <Button onClick={() => navigate('/')}>Book More Tickets</Button>
      </div>
    </div>
  );
}
