import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useSeatStore } from '@/stores/useSeatStore';
import { useAuthStore } from '@/stores/useAuthStore';

const SIM_OTHER_USER = 'other-user-sim';

interface Options {
  showId: string;
  enabled?: boolean;
}

/**
 * Drives the live "other users on the platform" simulation: every ~18s
 * an available seat is randomly locked by another user, and every ~30s
 * one of those external locks expires (TTL DLQ behaviour).
 */
export function useExternalSeatTraffic({ showId, enabled = true }: Options) {
  const layout = useSeatStore((s) => s.layoutsByShow[showId]);
  const externalLock = useSeatStore((s) => s.externalLock);
  const externalUnlock = useSeatStore((s) => s.externalUnlock);
  const userId = useAuthStore((s) => s.user?.id ?? 'guest');

  useEffect(() => {
    if (!enabled || !layout) return;
    const lockHandle = setInterval(() => {
      const current = useSeatStore.getState().layoutsByShow[showId];
      if (!current) return;
      const available = current.rows.flatMap((r) =>
        r.seats.filter((s) => s.status === 'available'),
      );
      if (available.length === 0) return;
      const target = available[Math.floor(Math.random() * available.length)];
      externalLock(showId, target.id, SIM_OTHER_USER);
    }, 18_000);

    const unlockHandle = setInterval(() => {
      const current = useSeatStore.getState().layoutsByShow[showId];
      if (!current) return;
      const externalLocked = current.rows.flatMap((r) =>
        r.seats.filter(
          (s) => s.status === 'locked' && s.lockedBy === SIM_OTHER_USER,
        ),
      );
      if (externalLocked.length === 0) return;
      const target = externalLocked[Math.floor(Math.random() * externalLocked.length)];
      externalUnlock(showId, target.id);
    }, 30_000);

    return () => {
      clearInterval(lockHandle);
      clearInterval(unlockHandle);
    };
  }, [showId, enabled, layout, externalLock, externalUnlock, userId]);
}

/**
 * Selects/deselects a seat with a 10% conflict simulation
 * (pessimistic-locking demonstration).
 */
export function useSeatSelection(showId: string) {
  const select = useSeatStore((s) => s.selectSeat);
  const deselect = useSeatStore((s) => s.deselectSeat);
  const externalLock = useSeatStore((s) => s.externalLock);
  const userId = useAuthStore((s) => s.user?.id ?? 'guest');

  function toggle(seatId: string) {
    const layout = useSeatStore.getState().layoutsByShow[showId];
    if (!layout) return;

    let seat;
    for (const row of layout.rows) {
      seat = row.seats.find((s) => s.id === seatId);
      if (seat) break;
    }
    if (!seat) return;

    if (seat.status === 'booked') {
      toast.error('This seat is already booked.');
      return;
    }

    if (seat.status === 'locked' && seat.lockedBy === userId) {
      deselect(showId, seatId);
      return;
    }

    if (seat.status === 'locked' && seat.lockedBy !== userId) {
      toast.error(`Seat ${seatId} is currently held by another user.`);
      return;
    }

    if (Math.random() < 0.1) {
      externalLock(showId, seatId, SIM_OTHER_USER);
      toast.error(`⚠️ Seat ${seatId} was just taken by another user!`, {
        duration: 4000,
      });
      return;
    }

    const selected = (useSeatStore.getState().selectedSeatIds[showId] ?? []).length;
    if (selected >= 10) {
      toast.error('You can book a maximum of 10 seats per booking.');
      return;
    }

    const result = select(showId, seatId, userId);
    if (result.ok && selected === 0) {
      toast.success('Seats reserved for 5 minutes', { id: 'seat-lock' });
    }
  }

  return { toggle };
}
