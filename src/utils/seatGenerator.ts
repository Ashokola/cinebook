import type { Seat, SeatCategory } from '@/types';

interface CategoryConfig {
  category: SeatCategory;
  rows: string[];
  seatsPerRow: number;
  multiplier: number;
}

const CATEGORY_CONFIG: CategoryConfig[] = [
  { category: 'RECLINER', rows: ['A', 'B'], seatsPerRow: 8, multiplier: 2.5 },
  { category: 'PREMIUM', rows: ['C', 'D', 'E'], seatsPerRow: 14, multiplier: 1.8 },
  { category: 'EXECUTIVE', rows: ['F', 'G', 'H', 'I', 'J'], seatsPerRow: 16, multiplier: 1.3 },
  { category: 'NORMAL', rows: ['K', 'L', 'M', 'N', 'O', 'P'], seatsPerRow: 18, multiplier: 1.0 },
];

export interface SeatRow {
  row: string;
  category: SeatCategory;
  multiplier: number;
  seats: Seat[];
  aisleAfter: number;
}

export interface SeatLayout {
  rows: SeatRow[];
  totalSeats: number;
  categoryConfig: CategoryConfig[];
}

function seededRandom(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return ((state >>> 0) % 10000) / 10000;
  };
}

function hashShowId(showId: string): number {
  let h = 2166136261;
  for (let i = 0; i < showId.length; i++) {
    h ^= showId.charCodeAt(i);
    h = (h * 16777619) >>> 0;
  }
  return h >>> 0;
}

export function generateSeatLayout(showId: string, basePrice: number): SeatLayout {
  const random = seededRandom(hashShowId(showId));
  const rows: SeatRow[] = [];
  let totalSeats = 0;

  for (const cfg of CATEGORY_CONFIG) {
    for (const rowLabel of cfg.rows) {
      const aisleAfter = Math.ceil(cfg.seatsPerRow / 2);
      const price = Math.round(basePrice * cfg.multiplier);
      const seats: Seat[] = [];

      for (let n = 1; n <= cfg.seatsPerRow; n++) {
        const isBooked = random() < 0.35;
        seats.push({
          id: `${rowLabel}${n}`,
          row: rowLabel,
          number: n,
          category: cfg.category,
          status: isBooked ? 'booked' : 'available',
          price,
        });
      }

      rows.push({
        row: rowLabel,
        category: cfg.category,
        multiplier: cfg.multiplier,
        seats,
        aisleAfter,
      });
      totalSeats += cfg.seatsPerRow;
    }
  }

  return { rows, totalSeats, categoryConfig: CATEGORY_CONFIG };
}

export function countAvailable(layout: SeatLayout): number {
  return layout.rows.reduce(
    (acc, r) => acc + r.seats.filter((s) => s.status === 'available').length,
    0,
  );
}
