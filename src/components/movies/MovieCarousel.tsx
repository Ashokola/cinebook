import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Movie } from '@/types';
import { MovieCard } from './MovieCard';

interface Props {
  movies: Movie[];
  variant?: 'default' | 'coming';
}

export function MovieCarousel({ movies, variant }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!trackRef.current) return;
    const w = trackRef.current.clientWidth * 0.9;
    trackRef.current.scrollBy({
      left: dir === 'left' ? -w : w,
      behavior: 'smooth',
    });
  };

  return (
    <div className="relative">
      <button
        onClick={() => scroll('left')}
        aria-label="Scroll left"
        className="hidden md:inline-flex absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-card-app border border-line shadow-md hover:bg-app"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => scroll('right')}
        aria-label="Scroll right"
        className="hidden md:inline-flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full bg-card-app border border-line shadow-md hover:bg-app"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
      <div
        ref={trackRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-2 -mx-1 px-1"
      >
        {movies.map((m, i) => (
          <div
            key={m.id}
            className="snap-start shrink-0 w-[180px] sm:w-[200px] md:w-[220px]"
          >
            <MovieCard movie={m} variant={variant} index={i} />
          </div>
        ))}
      </div>
    </div>
  );
}
