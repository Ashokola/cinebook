import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 text-center">
      <div>
        <motion.div
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-accent/10 text-accent mb-4"
        >
          <Film className="w-12 h-12" />
        </motion.div>
        <h1 className="text-5xl font-extrabold">🎬 Scene Not Found</h1>
        <p className="text-muted-app mt-3 max-w-md mx-auto">
          The reel snapped. We couldn't find the page you were looking for —
          but the show must go on.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-accent text-white font-semibold hover:bg-accent-hover hover:scale-[1.02] transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
