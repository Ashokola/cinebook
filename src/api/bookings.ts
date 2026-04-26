import type { Booking, Seat } from '@/types';
import { delay } from './_helpers';
import { generateBookingId, generatePaymentId } from '@/utils/formatters';
import { calculatePrice } from '@/utils/priceCalculator';

export interface CreateBookingInput {
  userId: string;
  movieId: string;
  showId: string;
  theaterId: string;
  seats: Seat[];
  showDate: string;
  showTime: string;
  movieTitle: string;
  theaterName: string;
  posterUrl?: string;
  format?: Booking['format'];
}

export async function createBookingDraft(input: CreateBookingInput): Promise<Booking> {
  const id = generateBookingId();
  const { subtotal, convenienceFee, gst, total } = calculatePrice(input.seats);
  const booking: Booking = {
    id,
    userId: input.userId,
    movieId: input.movieId,
    showId: input.showId,
    theaterId: input.theaterId,
    seats: input.seats,
    totalAmount: subtotal,
    convenienceFee,
    gst,
    finalAmount: total,
    status: 'pending',
    paymentMethod: '',
    paymentId: '',
    bookedAt: new Date().toISOString(),
    qrCode: id,
    showDate: input.showDate,
    showTime: input.showTime,
    movieTitle: input.movieTitle,
    theaterName: input.theaterName,
    posterUrl: input.posterUrl,
    format: input.format,
  };
  return delay(booking, 200);
}

export interface PaymentInput {
  bookingId: string;
  method: string;
  cardNumber?: string;
}

export interface PaymentResult {
  success: boolean;
  paymentId: string;
  message: string;
}

export async function processPayment(input: PaymentInput): Promise<PaymentResult> {
  const card = input.cardNumber?.replace(/\s+/g, '') ?? '';
  const willFail = card === '4000000000000002';
  await new Promise((r) => setTimeout(r, 1500));
  if (willFail) {
    return {
      success: false,
      paymentId: '',
      message: 'Your card was declined by the issuing bank. Please try another method.',
    };
  }
  return {
    success: true,
    paymentId: generatePaymentId(),
    message: 'Payment captured successfully.',
  };
}
