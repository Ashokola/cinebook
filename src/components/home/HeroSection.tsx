import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { MovieBanner } from '@/components/movies/MovieBanner';
import type { Movie } from '@/types';
import { Skeleton } from '@/components/ui/Spinner';

interface Props {
  featured?: Movie[];
  loading?: boolean;
}

export function HeroSection({ featured, loading }: Props) {
  const [trailerFor, setTrailerFor] = useState<Movie | null>(null);

  if (loading || !featured || featured.length === 0) {
    return <Skeleton className="w-full h-[85vh] min-h-[520px] max-h-[820px]" />;
  }

  return (
    <>
      <MovieBanner movies={featured} onPlayTrailer={setTrailerFor} />
      <Modal
        open={!!trailerFor}
        onClose={() => setTrailerFor(null)}
        title={`${trailerFor?.title ?? ''} — Official Trailer`}
        size="xl"
      >
        <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center text-white/60">
          <div className="text-center">
            <div className="text-2xl font-bold mb-1">▶ Trailer Player</div>
            <div className="text-sm">Trailer playback simulated for demo.</div>
            {trailerFor?.trailerUrl && (
              <a
                href={trailerFor.trailerUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-accent underline"
              >
                Open external trailer ↗
              </a>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
