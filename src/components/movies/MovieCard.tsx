import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, BellRing, Bell } from 'lucide-react';
import type { Movie } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatDuration, formatNumber, formatShortDate } from '@/utils/formatters';
import { useBookingStore } from '@/stores/useBookingStore';
import { cn } from '@/utils/cn';
import toast from 'react-hot-toast';

interface Props {
  movie: Movie;
  variant?: 'default' | 'coming';
  index?: number;
}

export function MovieCard({ movie, variant = 'default', index = 0 }: Props) {
  const toggleReminder = useBookingStore((s) => s.toggleReminder);
  const hasReminder = useBookingStore((s) => s.hasReminder(movie.id));

  const handleReminder = (e: React.MouseEvent) => {
    e.preventDefault();
    const added = toggleReminder(movie.id);
    toast.success(
      added ? `We'll remind you on ${formatShortDate(movie.releaseDate)}` : 'Reminder removed',
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group"
    >
      <Link
        to={`/movie/${movie.id}`}
        className="block surface rounded-2xl overflow-hidden border border-line transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl"
      >
        <div className="relative aspect-[2/3] overflow-hidden bg-card-app">
          <img
            src={movie.posterUrl}
            alt={movie.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 dark:brightness-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/0 to-transparent opacity-90" />
          <div className="absolute top-2 left-2 flex gap-1">
            <Badge tone="gold" className="!px-2 !py-0.5">
              <Star className="w-3 h-3 fill-current" />
              {movie.rating.toFixed(1)}
            </Badge>
            <Badge tone="neutral" className="!px-2 !py-0.5">
              {movie.certificate}
            </Badge>
          </div>
          {variant === 'coming' && (
            <div className="absolute top-2 right-2">
              <Badge tone="violet">
                {formatShortDate(movie.releaseDate)}
              </Badge>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-3">
            <div className="text-white font-semibold text-sm leading-tight line-clamp-2">
              {movie.title}
            </div>
            <div className="text-white/70 text-xs mt-0.5">
              {formatDuration(movie.duration)} · {movie.genre[0]}
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity">
            {variant === 'coming' ? (
              <button
                onClick={handleReminder}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm',
                  hasReminder
                    ? 'bg-violet-500/90 text-white'
                    : 'bg-white text-slate-900 hover:bg-slate-100',
                )}
              >
                {hasReminder ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                {hasReminder ? 'Reminded' : 'Remind Me'}
              </button>
            ) : (
              <span className="px-4 py-2 rounded-xl bg-accent text-white font-semibold text-sm">
                Book Now →
              </span>
            )}
          </div>
        </div>
        <div className="p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {movie.genre.slice(0, 2).map((g) => (
                <Badge key={g} tone="accent">
                  {g}
                </Badge>
              ))}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                toast.success(`Liked ${movie.title}`);
              }}
              className="inline-flex items-center gap-1 text-xs text-muted-app hover:text-accent"
            >
              <Heart className="w-4 h-4" />
              {formatNumber(movie.likes)}
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
