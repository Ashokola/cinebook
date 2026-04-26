import { useQuery } from '@tanstack/react-query';
import {
  fetchMovies,
  fetchMovieById,
  fetchNowShowing,
  fetchComingSoon,
  searchMovies,
} from '@/api/movies';

export function useMovies() {
  return useQuery({ queryKey: ['movies'], queryFn: fetchMovies });
}

export function useMovie(id?: string) {
  return useQuery({
    queryKey: ['movie', id],
    queryFn: () => fetchMovieById(id!),
    enabled: !!id,
  });
}

export function useNowShowing() {
  return useQuery({ queryKey: ['movies', 'now'], queryFn: fetchNowShowing });
}

export function useComingSoon() {
  return useQuery({ queryKey: ['movies', 'coming'], queryFn: fetchComingSoon });
}

export function useMovieSearch(query: string) {
  return useQuery({
    queryKey: ['movies', 'search', query],
    queryFn: () => searchMovies(query),
    enabled: query.trim().length > 0,
  });
}
