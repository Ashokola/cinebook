import type { Seat } from '@/types';
import { generateSeatLayout, type SeatLayout } from '@/utils/seatGenerator';
import { fetchShowById } from './shows';
import { delay } from './_helpers';

const layoutCache = new Map<string, SeatLayout>();

export async function fetchSeatLayout(showId: string): Promise<SeatLayout> {
  if (layoutCache.has(showId)) return delay(layoutCache.get(showId)!, 200);
  const show = await fetchShowById(showId);
  const basePrice = show?.basePrice ?? 200;
  const layout = generateSeatLayout(showId, basePrice);
  layoutCache.set(showId, layout);
  return delay(layout, 400);
}

export function getCachedLayout(showId: string): SeatLayout | undefined {
  return layoutCache.get(showId);
}

export function setCachedLayout(showId: string, layout: SeatLayout) {
  layoutCache.set(showId, layout);
}

export function findSeat(layout: SeatLayout, seatId: string): Seat | undefined {
  for (const row of layout.rows) {
    const found = row.seats.find((s) => s.id === seatId);
    if (found) return found;
  }
  return undefined;
}
