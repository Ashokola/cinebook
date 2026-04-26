import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  MapPin,
  Menu,
  X,
  Ticket,
  ChevronDown,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMovieSearch } from '@/hooks/useMovies';
import { cities } from '@/data/theaters';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/movies', label: 'Movies' },
  { to: '/movies?filter=coming', label: 'Coming Soon' },
  { to: '/my-bookings', label: 'My Bookings' },
];

function useDebounced<T>(value: T, ms: number) {
  const [d, setD] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setD(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return d;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cityOpen, setCityOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const city = useAuthStore((s) => s.city);
  const setCity = useAuthStore((s) => s.setCity);
  const logout = useAuthStore((s) => s.logout);

  const navigate = useNavigate();
  const debouncedQ = useDebounced(searchQuery, 300);
  const { data: searchResults } = useMovieSearch(debouncedQ);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-200',
        scrolled
          ? 'backdrop-blur-md bg-app/80 border-b border-line'
          : 'bg-app',
      )}
    >
      <div className="max-w-8xl mx-auto px-4 lg:px-8 h-16 flex items-center gap-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-lg shrink-0">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-accent/10 text-accent">
            <Ticket className="w-5 h-5" />
          </span>
          <span>
            <span className="text-accent">Cine</span>Book
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'text-accent bg-accent/10'
                    : 'text-muted-app hover:text-app hover:bg-card-app',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex-1" />

        <div className="hidden md:flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setCityOpen((v) => !v)}
              className="flex items-center gap-1 h-10 px-3 rounded-xl bg-card-app border border-line text-sm hover:bg-app"
            >
              <MapPin className="w-4 h-4 text-accent" />
              {city}
              <ChevronDown className="w-4 h-4 text-muted-app" />
            </button>
            <AnimatePresence>
              {cityOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 mt-2 w-48 surface border border-line rounded-xl py-2 z-50 shadow-2xl"
                >
                  {cities.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setCity(c);
                        setCityOpen(false);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-2 text-sm hover:bg-card-app',
                        c === city && 'text-accent font-semibold',
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.div
            animate={{ width: searchOpen ? 320 : 40 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="relative h-10 overflow-visible"
          >
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="absolute left-0 top-0 h-10 w-10 inline-flex items-center justify-center rounded-xl bg-card-app border border-line text-muted-app hover:text-app"
            >
              <Search className="w-5 h-5" />
            </button>
            {searchOpen && (
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies, cast, director…"
                className="absolute left-0 top-0 h-10 w-full pl-10 pr-3 rounded-xl bg-card-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                onBlur={() => {
                  setTimeout(() => {
                    if (!searchQuery) setSearchOpen(false);
                  }, 150);
                }}
              />
            )}
            <AnimatePresence>
              {searchOpen && searchQuery && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="absolute right-0 top-12 w-80 surface border border-line rounded-xl overflow-hidden z-50 shadow-2xl"
                >
                  {searchResults && searchResults.length === 0 && (
                    <div className="px-4 py-6 text-sm text-muted-app text-center">
                      No movies found.
                    </div>
                  )}
                  {(searchResults ?? []).slice(0, 6).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        navigate(`/movie/${m.id}`);
                        setSearchOpen(false);
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2 hover:bg-card-app text-left"
                    >
                      <img
                        src={m.posterUrl}
                        className="w-10 h-14 rounded-md object-cover"
                        alt=""
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium truncate">{m.title}</div>
                        <div className="text-xs text-muted-app truncate">
                          {m.genre.join(' · ')}
                        </div>
                      </div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <ThemeToggle />

          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="flex items-center gap-2 h-10 px-2 pr-3 rounded-xl bg-card-app border border-line"
              >
                {user.avatar ? (
                  <img src={user.avatar} className="w-7 h-7 rounded-full" alt="" />
                ) : (
                  <span className="w-7 h-7 inline-flex items-center justify-center rounded-full bg-accent text-white text-xs font-bold">
                    {user.name.charAt(0)}
                  </span>
                )}
                <span className="text-sm font-medium hidden xl:inline max-w-[120px] truncate">
                  {user.name}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-app" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute right-0 mt-2 w-52 surface border border-line rounded-xl py-2 z-50 shadow-2xl"
                  >
                    <div className="px-4 py-2 border-b border-line">
                      <div className="text-sm font-medium truncate">{user.name}</div>
                      <div className="text-xs text-muted-app truncate">{user.email}</div>
                    </div>
                    <Link
                      to="/my-bookings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-card-app"
                    >
                      <Ticket className="w-4 h-4" /> My Bookings
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                        navigate('/');
                      }}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-card-app"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
                Login
              </Button>
              <Button size="sm" onClick={() => navigate('/register')}>
                Sign Up
              </Button>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-card-app border border-line"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            className="fixed inset-0 z-50 bg-app lg:hidden"
          >
            <div className="flex items-center justify-between px-4 h-16 border-b border-line">
              <span className="font-extrabold text-lg">
                <span className="text-accent">Cine</span>Book
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-card-app border border-line"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-2">
              {NAV_LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'px-4 py-3 rounded-xl text-base font-medium',
                      isActive
                        ? 'text-accent bg-accent/10'
                        : 'text-app hover:bg-card-app',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ))}
              <div className="h-px bg-line my-3" />
              <ThemeToggle className="self-start" />
              {user ? (
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="mt-3 inline-flex items-center gap-2 text-red-500 font-medium"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              ) : (
                <div className="flex gap-2 mt-3">
                  <Button
                    fullWidth
                    variant="outline"
                    onClick={() => {
                      navigate('/login');
                      setMobileOpen(false);
                    }}
                  >
                    <UserIcon className="w-4 h-4" /> Login
                  </Button>
                  <Button
                    fullWidth
                    onClick={() => {
                      navigate('/register');
                      setMobileOpen(false);
                    }}
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
