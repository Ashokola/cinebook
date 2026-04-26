import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { Layout } from '@/components/layout/Layout';
import { useThemeStore } from '@/stores/useThemeStore';
import { useAuthStore } from '@/stores/useAuthStore';
import { HomePage } from '@/pages/HomePage';
import { MoviesPage } from '@/pages/MoviesPage';
import { MovieDetailPage } from '@/pages/MovieDetailPage';
import { SeatSelectionPage } from '@/pages/SeatSelectionPage';
import { PaymentPage } from '@/pages/PaymentPage';
import { BookingConfirmationPage } from '@/pages/BookingConfirmationPage';
import { MyBookingsPage } from '@/pages/MyBookingsPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ShowtimesPage } from '@/pages/ShowtimesPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthed = useAuthStore((s) => s.isAuthenticated());
  const location = useLocation();
  if (!isAuthed) {
    const target = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${target}`} replace />;
  }
  return <>{children}</>;
}

function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><HomePage /></PageTransition>} />
        <Route path="/movies" element={<PageTransition><MoviesPage /></PageTransition>} />
        <Route path="/movie/:movieId" element={<PageTransition><MovieDetailPage /></PageTransition>} />
        <Route path="/showtimes/:movieId" element={<ShowtimesPage />} />
        <Route
          path="/select-seats/:showId"
          element={
            <ProtectedRoute>
              <PageTransition><SeatSelectionPage /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/payment/:bookingId"
          element={
            <ProtectedRoute>
              <PageTransition><PaymentPage /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/booking-confirmation/:bookingId"
          element={
            <ProtectedRoute>
              <PageTransition><BookingConfirmationPage /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute>
              <PageTransition><MyBookingsPage /></PageTransition>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<PageTransition><LoginPage /></PageTransition>} />
        <Route path="/register" element={<PageTransition><RegisterPage /></PageTransition>} />
        <Route path="*" element={<PageTransition><NotFoundPage /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const initialize = useThemeStore((s) => s.initialize);
  useEffect(() => {
    initialize();
  }, [initialize]);
  const mode = useThemeStore((s) => s.mode);

  return (
    <Layout>
      <AnimatedRoutes />
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: mode === 'dark' ? '#1A1A24' : '#FFFFFF',
            color: mode === 'dark' ? '#F1F5F9' : '#0F1117',
            border: `1px solid ${mode === 'dark' ? '#2D2D3D' : '#E5E7EB'}`,
            borderRadius: '12px',
            fontSize: '14px',
          },
        }}
      />
    </Layout>
  );
}
