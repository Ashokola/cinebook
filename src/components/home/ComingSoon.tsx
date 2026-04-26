import type { Movie } from '@/types';
import { MovieCarousel } from '@/components/movies/MovieCarousel';
import { Skeleton } from '@/components/ui/Spinner';

interface Props {
  movies?: Movie[];
  loading?: boolean;
}

export function ComingSoon({ movies, loading }: Props) {
  return (
    <section className="max-w-8xl mx-auto px-4 lg:px-8 mt-16">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h2 className="text-3xl font-extrabold relative inline-block">
            Coming Soon
            <span className="absolute -bottom-1 left-0 w-12 h-1 bg-violet-500 rounded-full" />
          </h2>
          <p className="text-sm text-muted-app mt-3">
            Get notified the moment tickets drop.
          </p>
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] w-full" />
          ))}
        </div>
      ) : (
        <MovieCarousel movies={movies ?? []} variant="coming" />
      )}
    </section>
  );
}
