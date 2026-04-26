import { movies } from '@/data/movies';
import type { Movie } from '@/types';
import { delay } from './_helpers';

export async function fetchMovies(): Promise<Movie[]> {
  return delay(movies);
}

export async function fetchMovieById(id: string): Promise<Movie | null> {
  return delay(movies.find((m) => m.id === id) ?? null);
}

export async function fetchNowShowing(): Promise<Movie[]> {
  return delay(movies.filter((m) => m.isNowShowing));
}

export async function fetchComingSoon(): Promise<Movie[]> {
  return delay(movies.filter((m) => m.isComingSoon));
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const q = query.trim().toLowerCase();
  if (!q) return delay([], 100);
  const matches = movies.filter((m) => {
    return (
      m.title.toLowerCase().includes(q) ||
      m.director.toLowerCase().includes(q) ||
      m.genre.some((g) => g.toLowerCase().includes(q)) ||
      m.cast.some((c) => c.toLowerCase().includes(q))
    );
  });
  return delay(matches, 200);
}
