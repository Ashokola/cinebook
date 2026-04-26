import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter } from 'lucide-react';
import { useMovies } from '@/hooks/useMovies';
import { MovieCard } from '@/components/movies/MovieCard';
import { GenreFilter } from '@/components/movies/GenreFilter';
import { Skeleton } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';

const GENRES = [
  'Action', 'Drama', 'Sci-Fi', 'Thriller', 'Romance', 'Mystery',
  'Adventure', 'Music',
];
const LANGS = ['Hindi', 'English', 'Tamil', 'Telugu', 'Bengali', 'Italian', 'Turkish'];
const FORMATS = ['IMAX', '4DX', 'Dolby', '3D', 'Standard'];
const SORTS = [
  { id: 'popularity', label: 'Popularity' },
  { id: 'rating', label: 'Rating' },
  { id: 'release', label: 'Release Date' },
  { id: 'name', label: 'Name' },
];
type Filter = 'now' | 'coming' | 'all';

export function MoviesPage() {
  const { data: movies, isLoading } = useMovies();
  const [params, setParams] = useSearchParams();

  const initialFilter = (params.get('filter') as Filter) || 'all';
  const initialGenre = params.get('genre');
  const initialQuery = params.get('q') ?? '';

  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [genres, setGenres] = useState<string[]>(initialGenre ? [initialGenre] : []);
  const [langs, setLangs] = useState<string[]>([]);
  const [formats, setFormats] = useState<string[]>([]);
  const [sort, setSort] = useState<string>('popularity');
  const [query, setQuery] = useState<string>(initialQuery);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (filter !== 'all') next.set('filter', filter);
    else next.delete('filter');
    if (genres[0]) next.set('genre', genres[0]);
    else next.delete('genre');
    setParams(next, { replace: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, genres]);

  const filtered = useMemo(() => {
    let list = movies ?? [];
    if (filter === 'now') list = list.filter((m) => m.isNowShowing);
    if (filter === 'coming') list = list.filter((m) => m.isComingSoon);
    if (genres.length > 0)
      list = list.filter((m) => m.genre.some((g) => genres.includes(g)));
    if (langs.length > 0)
      list = list.filter((m) => m.language.some((l) => langs.includes(l)));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.director.toLowerCase().includes(q) ||
          m.cast.some((c) => c.toLowerCase().includes(q)),
      );
    }
    const sorted = [...list];
    switch (sort) {
      case 'rating': sorted.sort((a, b) => b.rating - a.rating); break;
      case 'release': sorted.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate)); break;
      case 'name': sorted.sort((a, b) => a.title.localeCompare(b.title)); break;
      default: sorted.sort((a, b) => (b.likes + b.votes) - (a.likes + a.votes));
    }
    return sorted;
  // formats reserved for future use
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movies, filter, genres, langs, query, sort, formats]);

  const toggle = (list: string[], v: string, set: (l: string[]) => void) => {
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };

  return (
    <div className="max-w-8xl mx-auto px-4 lg:px-8 py-10">
      <div className="flex items-center gap-3 mb-2">
        <h1 className="text-3xl md:text-4xl font-extrabold">Movies</h1>
        <Badge tone="accent">{filtered.length}</Badge>
      </div>
      <p className="text-sm text-muted-app mb-6">
        Discover what's hitting screens this week.
      </p>

      <div className="sticky top-16 z-20 -mx-4 px-4 lg:-mx-8 lg:px-8 py-3 backdrop-blur-md bg-app/80 border-b border-line mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-card-app border border-line rounded-xl p-1">
            {(['all', 'now', 'coming'] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium capitalize transition',
                  filter === f ? 'bg-accent text-white' : 'text-muted-app hover:text-app',
                )}
              >
                {f === 'now' ? 'Now Showing' : f === 'coming' ? 'Coming Soon' : 'All'}
              </button>
            ))}
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name…"
            className="h-10 px-3 rounded-xl bg-card-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-10 px-3 rounded-xl bg-card-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>Sort: {s.label}</option>
            ))}
          </select>

          <div className="flex items-center gap-2 text-xs text-muted-app">
            <Filter className="w-4 h-4" /> {genres.length + langs.length + formats.length} active
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <GenreFilter
            options={GENRES}
            selected={genres}
            onToggle={(v) => toggle(genres, v, setGenres)}
          />
          <div className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <button
                key={l}
                onClick={() => toggle(langs, l, setLangs)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs border transition',
                  langs.includes(l)
                    ? 'bg-violet-500 text-white border-violet-500'
                    : 'bg-card-app border-line text-muted-app hover:text-app',
                )}
              >
                {l}
              </button>
            ))}
            {FORMATS.map((f) => (
              <button
                key={f}
                onClick={() => toggle(formats, f, setFormats)}
                className={cn(
                  'px-2.5 py-1 rounded-full text-xs border transition',
                  formats.includes(f)
                    ? 'bg-emerald-500 text-white border-emerald-500'
                    : 'bg-card-app border-line text-muted-app hover:text-app',
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[2/3] w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface rounded-2xl border border-line p-10 text-center">
          <div className="text-5xl mb-2">🎞️</div>
          <h3 className="text-lg font-semibold">No movies match your filters</h3>
          <p className="text-sm text-muted-app">Try clearing some filters above.</p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
        >
          <AnimatePresence>
            {filtered.map((m, i) => (
              <motion.div
                layout
                key={m.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
              >
                <MovieCard movie={m} index={i} variant={m.isComingSoon ? 'coming' : 'default'} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
