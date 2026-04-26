import { Navigate, useParams } from 'react-router-dom';

export function ShowtimesPage() {
  const { movieId } = useParams<{ movieId: string }>();
  if (movieId) return <Navigate to={`/movie/${movieId}`} replace />;
  return <Navigate to="/movies" replace />;
}
