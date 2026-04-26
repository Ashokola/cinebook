import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, MapPin, Search, Languages } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { cities } from '@/data/theaters';

const LANGUAGES = ['Any', 'English', 'Hindi', 'Tamil', 'Telugu'];

export function QuickBookWidget() {
  const navigate = useNavigate();
  const city = useAuthStore((s) => s.city);
  const setCity = useAuthStore((s) => s.setCity);
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [language, setLanguage] = useState('Any');
  const [query, setQuery] = useState('');

  return (
    <div className="max-w-8xl mx-auto px-4 lg:px-8 -mt-12 relative z-20">
      <div className="surface rounded-2xl border border-line p-3 md:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-2xl">
        <div className="md:col-span-3 flex items-center gap-2 px-3 h-12 bg-app rounded-xl border border-line">
          <MapPin className="w-4 h-4 text-accent" />
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="bg-transparent flex-1 text-sm focus:outline-none"
          >
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-4 flex items-center gap-2 px-3 h-12 bg-app rounded-xl border border-line">
          <Search className="w-4 h-4 text-muted-app" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, cast, director…"
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-2 px-3 h-12 bg-app rounded-xl border border-line">
          <Calendar className="w-4 h-4 text-muted-app" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </div>
        <div className="md:col-span-2 flex items-center gap-2 px-3 h-12 bg-app rounded-xl border border-line">
          <Languages className="w-4 h-4 text-muted-app" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent flex-1 text-sm focus:outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-1">
          <Button
            fullWidth
            className="h-12 rounded-xl"
            onClick={() => {
              const params = new URLSearchParams();
              if (query) params.set('q', query);
              if (language !== 'Any') params.set('lang', language);
              navigate(`/movies?${params.toString()}`);
            }}
          >
            Find
          </Button>
        </div>
      </div>
    </div>
  );
}
