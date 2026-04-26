export type Certificate = 'U' | 'UA' | 'A' | 'S';
export type ShowFormat = 'Standard' | 'IMAX' | '4DX' | 'Dolby' | '3D';
export type SeatCategory = 'RECLINER' | 'PREMIUM' | 'EXECUTIVE' | 'NORMAL';
export type SeatStatus = 'available' | 'locked' | 'booked' | 'selected';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'expired';

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  description: string;
  genre: string[];
  language: string[];
  duration: number;
  rating: number;
  certificate: Certificate;
  releaseDate: string;
  posterUrl: string;
  backdropUrl: string;
  director: string;
  cast: string[];
  trailerUrl?: string;
  isNowShowing: boolean;
  isComingSoon: boolean;
  votes: number;
  likes: number;
}

export interface Theater {
  id: string;
  name: string;
  location: string;
  city: string;
  amenities: string[];
  rating: number;
}

export interface Show {
  id: string;
  movieId: string;
  theaterId: string;
  date: string;
  time: string;
  format: ShowFormat;
  language: string;
  availableSeats: number;
  totalSeats: number;
  basePrice: number;
}

export interface Seat {
  id: string;
  row: string;
  number: number;
  category: SeatCategory;
  status: SeatStatus;
  lockedBy?: string;
  lockedAt?: number;
  lockExpiry?: number;
  price: number;
}

export interface SeatLock {
  seatId: string;
  showId: string;
  userId: string;
  lockedAt: number;
  expiresAt: number;
  ttl: number;
}

export interface Booking {
  id: string;
  userId: string;
  movieId: string;
  showId: string;
  theaterId: string;
  seats: Seat[];
  totalAmount: number;
  convenienceFee: number;
  gst: number;
  finalAmount: number;
  status: BookingStatus;
  paymentMethod: string;
  paymentId: string;
  bookedAt: string;
  qrCode: string;
  showDate: string;
  showTime: string;
  movieTitle: string;
  theaterName: string;
  posterUrl?: string;
  format?: ShowFormat;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
}
