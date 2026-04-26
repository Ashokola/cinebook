import { create } from 'zustand';
import type { Seat } from '@/types';
import type { SeatLayout } from '@/utils/seatGenerator';
import { fetchSeatLayout, setCachedLayout } from '@/api/seats';

export const SEAT_TTL_MS = 5 * 60 * 1000;

export interface SeatLockEvent {
  seatId: string;
  showId: string;
  userId: string;
  ttl: number;
  lockedAt: number;
  expiresAt: number;
}

interface SeatStoreState {
  layoutsByShow: Record<string, SeatLayout>;
  selectedSeatIds: Record<string, string[]>;
  /** Active TTL timer handles per show:seat (cleared on payment success). */
  timers: Record<string, ReturnType<typeof setTimeout>>;
  /** Recent lock events — for the thesis flow visualization. */
  events: SeatLockEvent[];
  /** Earliest lock expiry across selections (for the TTL banner). */
  expiryByShow: Record<string, number | undefined>;

  loadLayout: (showId: string) => Promise<SeatLayout>;
  selectSeat: (
    showId: string,
    seatId: string,
    userId: string,
  ) => { ok: boolean; conflict?: boolean };
  deselectSeat: (showId: string, seatId: string) => void;
  /** Releases a locked seat back to available (DLQ consumer simulation). */
  unlockSeat: (showId: string, seatId: string, byTTL: boolean) => void;
  /** Confirms locked seats as booked (called after successful payment). */
  confirmSeats: (showId: string, seatIds: string[]) => void;
  /** Cancels confirmed (booked) seats — used by booking cancellation. */
  releaseBookedSeats: (showId: string, seatIds: string[]) => void;
  /** Used by the simulated other-users tick. */
  externalLock: (showId: string, seatId: string, otherUserId: string) => void;
  externalUnlock: (showId: string, seatId: string) => void;
  clearAllSelections: (showId: string, userId: string) => void;
  selectedSeats: (showId: string) => Seat[];
}

const timerKey = (showId: string, seatId: string) => `${showId}::${seatId}`;

function updateSeatInLayout(
  layout: SeatLayout,
  seatId: string,
  patch: Partial<Seat>,
): SeatLayout {
  return {
    ...layout,
    rows: layout.rows.map((row) => ({
      ...row,
      seats: row.seats.map((s) => (s.id === seatId ? { ...s, ...patch } : s)),
    })),
  };
}

function recomputeExpiry(layout: SeatLayout, userId: string): number | undefined {
  let earliest: number | undefined;
  for (const row of layout.rows) {
    for (const s of row.seats) {
      if (s.status === 'locked' && s.lockedBy === userId && s.lockExpiry) {
        if (!earliest || s.lockExpiry < earliest) earliest = s.lockExpiry;
      }
    }
  }
  return earliest;
}

export const useSeatStore = create<SeatStoreState>()((set, get) => ({
  layoutsByShow: {},
  selectedSeatIds: {},
  timers: {},
  events: [],
  expiryByShow: {},

  async loadLayout(showId: string) {
    const cached = get().layoutsByShow[showId];
    if (cached) return cached;
    const layout = await fetchSeatLayout(showId);
    setCachedLayout(showId, layout);
    set((s) => ({
      layoutsByShow: { ...s.layoutsByShow, [showId]: layout },
    }));
    return layout;
  },

  selectSeat(showId, seatId, userId) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return { ok: false };

    let seat: Seat | undefined;
    for (const row of layout.rows) {
      seat = row.seats.find((s) => s.id === seatId);
      if (seat) break;
    }
    if (!seat) return { ok: false };

    if (seat.status === 'booked' || (seat.status === 'locked' && seat.lockedBy !== userId)) {
      return { ok: false, conflict: true };
    }

    const now = Date.now();
    const expiresAt = now + SEAT_TTL_MS;
    const updated = updateSeatInLayout(layout, seatId, {
      status: 'locked',
      lockedBy: userId,
      lockedAt: now,
      lockExpiry: expiresAt,
    });

    const lockEvent: SeatLockEvent = {
      seatId,
      showId,
      userId,
      ttl: SEAT_TTL_MS,
      lockedAt: now,
      expiresAt,
    };

    const handle = setTimeout(() => {
      get().unlockSeat(showId, seatId, true);
    }, SEAT_TTL_MS);

    const key = timerKey(showId, seatId);
    const oldTimer = state.timers[key];
    if (oldTimer) clearTimeout(oldTimer);

    const newSelected = Array.from(
      new Set([...(state.selectedSeatIds[showId] ?? []), seatId]),
    );
    const newExpiry = recomputeExpiry(updated, userId);

    set({
      layoutsByShow: { ...state.layoutsByShow, [showId]: updated },
      selectedSeatIds: { ...state.selectedSeatIds, [showId]: newSelected },
      timers: { ...state.timers, [key]: handle },
      events: [lockEvent, ...state.events].slice(0, 50),
      expiryByShow: { ...state.expiryByShow, [showId]: newExpiry },
    });
    setCachedLayout(showId, updated);
    return { ok: true };
  },

  deselectSeat(showId, seatId) {
    get().unlockSeat(showId, seatId, false);
  },

  unlockSeat(showId, seatId, _byTTL) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return;

    let seat: Seat | undefined;
    for (const row of layout.rows) {
      seat = row.seats.find((s) => s.id === seatId);
      if (seat) break;
    }
    if (!seat) return;
    if (seat.status === 'booked') return;

    const updated = updateSeatInLayout(layout, seatId, {
      status: 'available',
      lockedBy: undefined,
      lockedAt: undefined,
      lockExpiry: undefined,
    });

    const key = timerKey(showId, seatId);
    const handle = state.timers[key];
    if (handle) clearTimeout(handle);
    const { [key]: _, ...remainingTimers } = state.timers;

    const userSelected = (state.selectedSeatIds[showId] ?? []).filter((id) => id !== seatId);
    const newExpiry =
      userSelected.length === 0
        ? undefined
        : recomputeExpiry(updated, seat.lockedBy ?? '');

    set({
      layoutsByShow: { ...state.layoutsByShow, [showId]: updated },
      selectedSeatIds: { ...state.selectedSeatIds, [showId]: userSelected },
      timers: remainingTimers,
      expiryByShow: { ...state.expiryByShow, [showId]: newExpiry },
    });
    setCachedLayout(showId, updated);
  },

  confirmSeats(showId, seatIds) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return;

    let updated = layout;
    const remainingTimers = { ...state.timers };
    for (const seatId of seatIds) {
      updated = updateSeatInLayout(updated, seatId, {
        status: 'booked',
        lockedBy: undefined,
        lockedAt: undefined,
        lockExpiry: undefined,
      });
      const key = timerKey(showId, seatId);
      const t = remainingTimers[key];
      if (t) {
        clearTimeout(t);
        delete remainingTimers[key];
      }
    }

    const userSelected = (state.selectedSeatIds[showId] ?? []).filter(
      (id) => !seatIds.includes(id),
    );

    set({
      layoutsByShow: { ...state.layoutsByShow, [showId]: updated },
      selectedSeatIds: { ...state.selectedSeatIds, [showId]: userSelected },
      timers: remainingTimers,
      expiryByShow: { ...state.expiryByShow, [showId]: undefined },
    });
    setCachedLayout(showId, updated);
  },

  releaseBookedSeats(showId, seatIds) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return;
    let updated = layout;
    for (const id of seatIds) {
      updated = updateSeatInLayout(updated, id, {
        status: 'available',
        lockedBy: undefined,
        lockedAt: undefined,
        lockExpiry: undefined,
      });
    }
    set({ layoutsByShow: { ...state.layoutsByShow, [showId]: updated } });
    setCachedLayout(showId, updated);
  },

  externalLock(showId, seatId, otherUserId) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return;
    let seat: Seat | undefined;
    for (const row of layout.rows) {
      seat = row.seats.find((s) => s.id === seatId);
      if (seat) break;
    }
    if (!seat || seat.status !== 'available') return;
    const now = Date.now();
    const updated = updateSeatInLayout(layout, seatId, {
      status: 'locked',
      lockedBy: otherUserId,
      lockedAt: now,
      lockExpiry: now + SEAT_TTL_MS,
    });
    set({ layoutsByShow: { ...state.layoutsByShow, [showId]: updated } });
    setCachedLayout(showId, updated);
  },

  externalUnlock(showId, seatId) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    if (!layout) return;
    let seat: Seat | undefined;
    for (const row of layout.rows) {
      seat = row.seats.find((s) => s.id === seatId);
      if (seat) break;
    }
    if (!seat || seat.status !== 'locked') return;
    if ((state.selectedSeatIds[showId] ?? []).includes(seatId)) return;
    const updated = updateSeatInLayout(layout, seatId, {
      status: 'available',
      lockedBy: undefined,
      lockedAt: undefined,
      lockExpiry: undefined,
    });
    set({ layoutsByShow: { ...state.layoutsByShow, [showId]: updated } });
    setCachedLayout(showId, updated);
  },

  clearAllSelections(showId, _userId) {
    const ids = [...(get().selectedSeatIds[showId] ?? [])];
    for (const id of ids) get().unlockSeat(showId, id, false);
  },

  selectedSeats(showId) {
    const state = get();
    const layout = state.layoutsByShow[showId];
    const ids = state.selectedSeatIds[showId] ?? [];
    if (!layout) return [];
    const collected: Seat[] = [];
    for (const row of layout.rows) {
      for (const s of row.seats) {
        if (ids.includes(s.id)) collected.push(s);
      }
    }
    return collected;
  },
}));
