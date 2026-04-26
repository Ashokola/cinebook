import { useMemo, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { addDays, format } from 'date-fns';
import { Star, Play, Clock } from 'lucide-react';
import { useMovie, useMovies } from '@/hooks/useMovies';
import { useShowsForMovie, useTheaters } from '@/hooks/useShowtimes';
import type { Show } from '@/types';
import { useAuthStore } from '@/stores/useAuthStore';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Spinner';
import { MovieCarousel } from '@/components/movies/MovieCarousel';
import { formatDate, formatDuration, formatNumber, formatShortDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';

export function MovieDetailPage() {
  const { movieId } = useParams<{ movieId: string }>();
  const { data: movie, isLoading } = useMovie(movieId);
  const { data: shows } = useShowsForMovie(movieId);
  const { data: theaters } = useTheaters();
  const { data: allMovies } = useMovies();
  const navigate = useNavigate();
  const isAuthed = useAuthStore((s) => s.isAuthenticated());

  const today = new Date();
  const dates = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  const [selectedDate, setSelectedDate] = useState<string>(format(today, 'yyyy-MM-dd'));
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);

  const showsByTheater = useMemo<Map<string, Show[]>>(() => {
    const map = new Map<string, Show[]>();
    if (!shows) return map;
    for (const s of shows) {
      if (s.date !== selectedDate) continue;
      const list = map.get(s.theaterId);
      if (list) list.push(s);
      else map.set(s.theaterId, [s]);
    }
    return map;
  }, [shows, selectedDate]);

  const similar = useMemo(() => {
    if (!movie || !allMovies) return [];
    return allMovies
      .filter((m) => m.id !== movie.id && m.genre.some((g) => movie.genre.includes(g)))
      .slice(0, 8);
  }, [movie, allMovies]);

  if (isLoading || !movie) {
    return (
      <div className="max-w-8xl mx-auto px-4 lg:px-8 py-10">
        <Skeleton className="w-full h-72 mb-8" />
        <Skeleton className="w-1/3 h-8 mb-3" />
        <Skeleton className="w-2/3 h-4" />
      </div>
    );
  }

  const goBookSeats = (showId: string) => {
    if (!isAuthed) {
      navigate(`/login?redirect=/select-seats/${showId}`);
      return;
    }
    navigate(`/select-seats/${showId}`);
  };

  return (
    <>
      <div className="relative h-[44vh] min-h-[320px] w-full overflow-hidden">
        <img src={movie.backdropUrl} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-app via-app/70 to-transparent" />
      </div>

      <div className="max-w-8xl mx-auto px-4 lg:px-8 -mt-32 relative z-10">
        <div className="surface rounded-3xl border border-line p-6 md:p-8 grid md:grid-cols-[260px_1fr] gap-6 md:gap-8">
          <motion.img
            src={movie.posterUrl}
            alt={movie.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-[260px] aspect-[2/3] object-cover rounded-2xl shadow-2xl mx-auto md:mx-0 transition-transform duration-300 hover:rotate-[-1deg]"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <Badge tone="neutral">{movie.certificate}</Badge>
              {movie.genre.map((g) => (
                <Badge key={g} tone="accent">{g}</Badge>
              ))}
              {movie.language.map((l) => (
                <Badge key={l} tone="violet">{l}</Badge>
              ))}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold leading-tight text-balance">
              {movie.title}
            </h1>
            <p className="text-muted-app italic mt-2">{movie.tagline}</p>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
              <span className="inline-flex items-center gap-1 text-gold font-semibold">
                <Star className="w-4 h-4 fill-current" />
                {movie.rating.toFixed(1)} / 10
              </span>
              <span className="text-muted-app">
                ({formatNumber(movie.votes || movie.likes)} votes)
              </span>
              <span className="inline-flex items-center gap-1 text-muted-app">
                <Clock className="w-4 h-4" /> {formatDuration(movie.duration)}
              </span>
              <span className="text-muted-app">
                Director: <span className="text-app font-medium">{movie.director}</span>
              </span>
              <span className="text-muted-app">
                Releases: <span className="text-app font-medium">{formatDate(movie.releaseDate)}</span>
              </span>
            </div>

            <div className="mt-4 text-sm leading-relaxed text-muted-app">
              {descExpanded ? movie.description : movie.description.slice(0, 220)}
              {movie.description.length > 220 && (
                <button
                  onClick={() => setDescExpanded((v) => !v)}
                  className="ml-1 text-accent font-semibold"
                >
                  {descExpanded ? 'Show less' : '… Read more'}
                </button>
              )}
            </div>

            <div className="mt-5">
              <div className="text-xs uppercase tracking-wider text-muted-app mb-2">Cast</div>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {movie.cast.map((c) => (
                  <div key={c} className="shrink-0 flex flex-col items-center gap-1 w-20">
                    <div className="w-14 h-14 rounded-full bg-card-app border border-line inline-flex items-center justify-center text-sm font-bold text-muted-app">
                      {c.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="text-xs text-center truncate w-full">{c}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-6">
              <button
                onClick={() => setTrailerOpen(true)}
                className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-card-app border border-line font-semibold hover:bg-app"
              >
                <Play className="w-4 h-4" /> Watch Trailer
              </button>
              {movie.isNowShowing ? (
                <a
                  href="#showtimes"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-accent text-white font-semibold hover:bg-accent-hover hover:scale-[1.02] transition shadow-lg shadow-accent/20"
                >
                  Book Tickets →
                </a>
              ) : (
                <Badge tone="violet" className="!h-12 !px-4 !text-sm !rounded-xl">
                  In theatres {formatShortDate(movie.releaseDate)}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {movie.isNowShowing && (
          <section id="showtimes" className="mt-10">
            <h2 className="text-2xl font-extrabold mb-3">Select Date</h2>
            <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
              {dates.map((d) => {
                const iso = format(d, 'yyyy-MM-dd');
                const active = iso === selectedDate;
                return (
                  <button
                    key={iso}
                    onClick={() => setSelectedDate(iso)}
                    className={cn(
                      'shrink-0 w-16 h-20 rounded-2xl border flex flex-col items-center justify-center font-semibold transition',
                      active
                        ? 'bg-accent text-white border-accent shadow-lg shadow-accent/20'
                        : 'bg-card-app border-line hover:border-accent',
                    )}
                  >
                    <span className="text-xs uppercase tracking-wider opacity-80">
                      {format(d, 'EEE')}
                    </span>
                    <span className="text-2xl">{format(d, 'd')}</span>
                    <span className="text-[10px] uppercase opacity-70">
                      {format(d, 'MMM')}
                    </span>
                  </button>
                );
              })}
            </div>

            <h2 className="text-2xl font-extrabold mt-8 mb-3">Showtimes</h2>
            {showsByTheater.size === 0 ? (
              <div className="surface rounded-2xl border border-line p-8 text-center text-muted-app">
                No shows available on this date.
              </div>
            ) : (
              <div className="space-y-4">
                {Array.from(showsByTheater.entries()).map(([theaterId, list]) => {
                  const theater = theaters?.find((t) => t.id === theaterId);
                  if (!theater) return null;
                  return (
                    <div key={theaterId} className="surface rounded-2xl border border-line p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <div>
                          <div className="font-bold text-base">{theater.name}</div>
                          <div className="text-xs text-muted-app">
                            {theater.location} · {theater.city} · ⭐ {theater.rating}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {theater.amenities.slice(0, 4).map((a) => (
                            <Badge key={a} tone="neutral">{a}</Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {list.map((show) => {
                          const ratio = show.availableSeats / show.totalSeats;
                          const status =
                            ratio < 0.1 ? 'Sold Out' : ratio < 0.3 ? 'Filling Fast' : 'Available';
                          const tone =
                            status === 'Sold Out'
                              ? 'danger'
                              : status === 'Filling Fast'
                                ? 'warn'
                                : 'success';
                          return (
                            <button
                              key={show.id}
                              onClick={() => goBookSeats(show.id)}
                              disabled={status === 'Sold Out'}
                              className={cn(
                                'group inline-flex flex-col items-start gap-1 px-4 py-2 rounded-xl border text-left transition',
                                status === 'Sold Out'
                                  ? 'opacity-50 cursor-not-allowed border-line'
                                  : 'border-line hover:border-accent hover:-translate-y-0.5 bg-app',
                              )}
                            >
                              <span className="font-semibold text-sm">{show.time}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-app">{show.format}</span>
                                <Badge tone={tone}>{status}</Badge>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {similar.length > 0 && (
          <section className="mt-12 mb-10">
            <h2 className="text-2xl font-extrabold mb-4">You May Also Like</h2>
            <MovieCarousel movies={similar} />
          </section>
        )}
      </div>

      <Modal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        title={`${movie.title} — Trailer`}
        size="xl"
      >
        <div className="aspect-video bg-black rounded-xl flex items-center justify-center text-white/70">
          <div className="text-center">
            <Play className="w-12 h-12 mx-auto mb-3 text-accent" />
            <div className="font-semibold">Trailer playback simulated for demo</div>
            {movie.trailerUrl && (
              <a
                href={movie.trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="text-accent underline text-sm"
              >
                Open external trailer ↗
              </a>
            )}
          </div>
        </div>
      </Modal>

      <Link
        to="/movies"
        className="hidden sr-only"
        aria-hidden
        tabIndex={-1}
      />
    </>
  );
}
