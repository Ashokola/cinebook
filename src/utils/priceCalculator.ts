import type { Seat } from '@/types';

export const CONVENIENCE_FEE_PER_SEAT = 25;
export const GST_RATE = 0.18;

export interface PriceBreakdown {
  subtotal: number;
  convenienceFee: number;
  gst: number;
  total: number;
}

export function calculatePrice(seats: Seat[]): PriceBreakdown {
  const subtotal = seats.reduce((acc, s) => acc + s.price, 0);
  const convenienceFee = seats.length * CONVENIENCE_FEE_PER_SEAT;
  const gst = Math.round((subtotal + convenienceFee) * GST_RATE);
  const total = subtotal + convenienceFee + gst;
  return { subtotal, convenienceFee, gst, total };
}

export function groupByCategory(seats: Seat[]) {
  const groups = new Map<string, { count: number; price: number; total: number }>();
  for (const s of seats) {
    const existing = groups.get(s.category);
    if (existing) {
      existing.count += 1;
      existing.total += s.price;
    } else {
      groups.set(s.category, { count: 1, price: s.price, total: s.price });
    }
  }
  return Array.from(groups.entries()).map(([category, info]) => ({
    category,
    ...info,
  }));
}
