import { theaters } from '@/data/theaters';
import { movies } from '@/data/movies';
import type { Show, ShowFormat, Theater } from '@/types';
import { delay } from './_helpers';
import { addDays, format } from 'date-fns';

const FORMATS: ShowFormat[] = ['Standard', 'IMAX', '4DX', 'Dolby', '3D'];
const TIMES = ['10:30 AM', '1:45 PM', '5:00 PM', '8:30 PM'];

function pickFormat(theater: Theater, idx: number): ShowFormat {
  const supported = FORMATS.filter((f) =>
    theater.amenities.some((a) => a.toLowerCase().includes(f.toLowerCase())) ||
    f === 'Standard',
  );
  return supported[idx % supported.length] ?? 'Standard';
}

function showId(movieId: string, theaterId: string, date: string, time: string): string {
  return `s-${movieId}-${theaterId}-${date}-${time.replace(/[: ]/g, '')}`;
}

function basePriceFor(format: ShowFormat): number {
  switch (format) {
    case 'IMAX': return 320;
    case '4DX': return 380;
    case 'Dolby': return 280;
    case '3D': return 240;
    default: return 200;
  }
}

const showsCache = new Map<string, Show[]>();

function buildShowsForMovie(movieId: string): Show[] {
  if (showsCache.has(movieId)) return showsCache.get(movieId)!;
  const list: Show[] = [];
  const today = new Date();
  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const date = format(addDays(today, dayOffset), 'yyyy-MM-dd');
    theaters.forEach((theater, ti) => {
      TIMES.forEach((time, idx) => {
        const fmt = pickFormat(theater, idx + ti);
        const base = basePriceFor(fmt);
        const id = showId(movieId, theater.id, date, time);
        list.push({
          id,
          movieId,
          theaterId: theater.id,
          date,
          time,
          format: fmt,
          language: 'English',
          basePrice: base,
          totalSeats: 188,
          availableSeats: Math.floor(40 + Math.random() * 100),
        });
      });
    });
  }
  showsCache.set(movieId, list);
  return list;
}

export async function fetchShowsForMovie(movieId: string): Promise<Show[]> {
  const movie = movies.find((m) => m.id === movieId);
  if (!movie || !movie.isNowShowing) return delay([]);
  return delay(buildShowsForMovie(movieId));
}

export async function fetchShowById(id: string): Promise<Show | null> {
  for (const movie of movies) {
    const list = buildShowsForMovie(movie.id);
    const found = list.find((s) => s.id === id);
    if (found) return delay(found, 200);
  }
  return delay(null, 200);
}

export async function fetchTheaters(): Promise<Theater[]> {
  return delay(theaters, 200);
}

export async function fetchTheaterById(id: string): Promise<Theater | null> {
  return delay(theaters.find((t) => t.id === id) ?? null, 100);
}
