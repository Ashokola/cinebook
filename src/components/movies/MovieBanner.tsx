import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Star } from 'lucide-react';
import type { Movie } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatDuration } from '@/utils/formatters';
import { cn } from '@/utils/cn';

interface Props {
  movies: Movie[];
  onPlayTrailer?: (movie: Movie) => void;
}

export function MovieBanner({ movies, onPlayTrailer }: Props) {
  const [index, setIndex] = useState(0);
  const movie = movies[index];

  useEffect(() => {
    if (movies.length < 2) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % movies.length);
    }, 5000);
    return () => clearInterval(id);
  }, [movies.length]);

  if (!movie) return null;

  return (
    <section className="relative w-full overflow-hidden h-[85vh] min-h-[520px] max-h-[820px] bg-black">
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={movie.backdropUrl}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 max-w-8xl mx-auto px-4 lg:px-8 h-full flex items-end pb-16 md:items-center md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, x: -32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -32 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="max-w-2xl glass rounded-3xl p-6 md:p-10 border border-white/10 text-white"
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {movie.genre.map((g) => (
                <Badge key={g} tone="accent">
                  {g}
                </Badge>
              ))}
              <Badge tone="neutral" className="!bg-white/10 !text-white !border-white/20">
                {movie.certificate}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.05] mb-3 text-balance">
              {movie.title}
            </h1>
            <p className="text-white/70 text-lg max-w-xl mb-5">
              {movie.tagline}
            </p>
            <div className="flex items-center gap-4 text-sm text-white/80 mb-6">
              <span className="inline-flex items-center gap-1 text-gold font-semibold">
                <Star className="w-4 h-4 fill-current" /> {movie.rating.toFixed(1)}
              </span>
              <span>{formatDuration(movie.duration)}</span>
              <span>{movie.language.join(', ')}</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/movie/${movie.id}`}
                className="inline-flex items-center justify-center h-13 px-7 rounded-xl bg-accent text-white font-semibold shadow-lg shadow-accent/30 hover:bg-accent-hover hover:scale-[1.02] transition"
              >
                Book Tickets
              </Link>
              <button
                onClick={() => onPlayTrailer?.(movie)}
                className="inline-flex items-center gap-2 h-13 px-6 rounded-xl border border-white/30 bg-white/5 hover:bg-white/10 font-semibold transition"
              >
                <Play className="w-4 h-4" /> Watch Trailer
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {movies.map((m, i) => (
          <button
            key={m.id}
            onClick={() => setIndex(i)}
            aria-label={`Show ${m.title}`}
            className={cn(
              'h-1.5 rounded-full transition-all',
              i === index ? 'w-10 bg-accent' : 'w-3 bg-white/40 hover:bg-white/60',
            )}
          />
        ))}
      </div>
    </section>
  );
}
