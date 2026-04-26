import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Zap,
  Lock,
  Radio,
  Rocket,
  ArrowRight,
} from 'lucide-react';
import { HeroSection } from '@/components/home/HeroSection';
import { QuickBookWidget } from '@/components/home/QuickBookWidget';
import { NowShowing } from '@/components/home/NowShowing';
import { ComingSoon } from '@/components/home/ComingSoon';
import { useNowShowing, useComingSoon } from '@/hooks/useMovies';
import { useNavigate } from 'react-router-dom';

const GENRES = [
  { name: 'Action', emoji: '🎬' },
  { name: 'Comedy', emoji: '😂' },
  { name: 'Drama', emoji: '🎭' },
  { name: 'Horror', emoji: '👻' },
  { name: 'Sci-Fi', emoji: '🚀' },
  { name: 'Romance', emoji: '💕' },
  { name: 'Thriller', emoji: '🔍' },
  { name: 'Animation', emoji: '🎨' },
];

const FEATURES = [
  {
    icon: Zap,
    color: 'text-amber-500',
    title: 'Event-Driven Seat Release',
    desc: 'No polling. Seats unlock the instant a TTL expires via the message queue.',
  },
  {
    icon: Lock,
    color: 'text-emerald-500',
    title: 'Double-Booking Prevention',
    desc: 'Pessimistic locking ensures only one user ever holds a seat at a time.',
  },
  {
    icon: Radio,
    color: 'text-blue-500',
    title: 'Real-Time Updates',
    desc: 'Live seat status streams across every connected client in milliseconds.',
  },
  {
    icon: Rocket,
    color: 'text-violet-500',
    title: 'Built for Scale',
    desc: 'Stateless microservices and RabbitMQ keep latency flat under heavy load.',
  },
];

export function HomePage() {
  const { data: now, isLoading: nowLoading } = useNowShowing();
  const { data: coming, isLoading: comingLoading } = useComingSoon();
  const navigate = useNavigate();

  const featured = (now ?? []).slice(0, 3);

  return (
    <>
      <HeroSection featured={featured} loading={nowLoading} />
      <QuickBookWidget />
      <NowShowing movies={now} loading={nowLoading} />
      <ComingSoon movies={coming} loading={comingLoading} />

      <section className="max-w-8xl mx-auto px-4 lg:px-8 mt-16">
        <h2 className="text-3xl font-extrabold mb-6 relative inline-block">
          Browse by Genre
          <span className="absolute -bottom-1 left-0 w-12 h-1 bg-emerald-500 rounded-full" />
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {GENRES.map((g, i) => (
            <motion.button
              key={g.name}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(`/movies?genre=${g.name}`)}
              className="surface rounded-2xl border border-line p-4 flex flex-col items-center gap-2 hover:border-accent hover:-translate-y-0.5 transition"
            >
              <span className="text-3xl">{g.emoji}</span>
              <span className="text-sm font-medium">{g.name}</span>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="max-w-8xl mx-auto px-4 lg:px-8 mt-20 relative">
        <div className="absolute inset-0 -z-10 opacity-50 pointer-events-none">
          <div className="absolute -top-10 left-1/3 w-72 h-72 bg-accent/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-violet-500/10 blur-[120px] rounded-full" />
        </div>
        <div className="text-center mb-10">
          <span className="text-xs uppercase tracking-[0.4em] text-accent">Why CineBook</span>
          <h2 className="text-3xl md:text-4xl font-extrabold mt-2 max-w-2xl mx-auto text-balance">
            A booking experience built on event-driven architecture.
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="surface rounded-2xl border border-line p-5 hover:-translate-y-1 hover:shadow-2xl transition"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-card-app inline-flex items-center justify-center ${f.color}`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg mt-4">{f.title}</h3>
                <p className="text-sm text-muted-app mt-2">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="max-w-8xl mx-auto px-4 lg:px-8 mt-20 mb-10">
        <div className="surface rounded-3xl border border-line p-8 md:p-12 bg-gradient-to-br from-accent/10 via-transparent to-violet-500/10 relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h3 className="text-2xl md:text-3xl font-extrabold leading-tight">
              Ready for showtime?
            </h3>
            <p className="text-muted-app mt-3 mb-6">
              Browse the full catalogue and reserve your spot. Seats lock the moment you tap them.
            </p>
            <Link
              to="/movies"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-accent text-white font-semibold hover:bg-accent-hover hover:scale-[1.02] transition"
            >
              Explore Movies <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
