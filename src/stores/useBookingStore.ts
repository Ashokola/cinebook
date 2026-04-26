import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Booking, BookingStatus } from '@/types';

interface BookingState {
  bookings: Booking[];
  reminders: string[];
  upsertBooking: (booking: Booking) => void;
  setStatus: (id: string, status: BookingStatus) => void;
  cancelBooking: (id: string) => Booking | null;
  getBooking: (id: string) => Booking | undefined;
  bookingsForUser: (userId: string) => Booking[];
  toggleReminder: (movieId: string) => boolean;
  hasReminder: (movieId: string) => boolean;
}

export const useBookingStore = create<BookingState>()(
  persist(
    (set, get) => ({
      bookings: [],
      reminders: [],
      upsertBooking: (booking) =>
        set((s) => {
          const idx = s.bookings.findIndex((b) => b.id === booking.id);
          if (idx >= 0) {
            const next = [...s.bookings];
            next[idx] = booking;
            return { bookings: next };
          }
          return { bookings: [booking, ...s.bookings] };
        }),
      setStatus: (id, status) =>
        set((s) => ({
          bookings: s.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
        })),
      cancelBooking: (id) => {
        const target = get().bookings.find((b) => b.id === id);
        if (!target) return null;
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === id ? { ...b, status: 'cancelled' as const } : b,
          ),
        }));
        return target;
      },
      getBooking: (id) => get().bookings.find((b) => b.id === id),
      bookingsForUser: (userId) =>
        get().bookings.filter((b) => b.userId === userId),
      toggleReminder: (movieId) => {
        const has = get().reminders.includes(movieId);
        set((s) => ({
          reminders: has
            ? s.reminders.filter((id) => id !== movieId)
            : [...s.reminders, movieId],
        }));
        return !has;
      },
      hasReminder: (movieId) => get().reminders.includes(movieId),
    }),
    {
      name: 'cinebook-bookings',
      partialize: (s) => ({ bookings: s.bookings, reminders: s.reminders }),
    },
  ),
);
