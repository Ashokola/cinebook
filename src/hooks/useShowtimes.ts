import { useQuery } from '@tanstack/react-query';
import { fetchShowsForMovie, fetchShowById, fetchTheaters, fetchTheaterById } from '@/api/shows';

export function useShowsForMovie(movieId?: string) {
  return useQuery({
    queryKey: ['shows', movieId],
    queryFn: () => fetchShowsForMovie(movieId!),
    enabled: !!movieId,
  });
}

export function useShow(showId?: string) {
  return useQuery({
    queryKey: ['show', showId],
    queryFn: () => fetchShowById(showId!),
    enabled: !!showId,
  });
}

export function useTheaters() {
  return useQuery({ queryKey: ['theaters'], queryFn: fetchTheaters });
}

export function useTheater(id?: string) {
  return useQuery({
    queryKey: ['theater', id],
    queryFn: () => fetchTheaterById(id!),
    enabled: !!id,
  });
}
