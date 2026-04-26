import { format, parseISO, isValid } from 'date-fns';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(input: string | Date, pattern = 'EEE, dd MMM yyyy'): string {
  const d = typeof input === 'string' ? parseISO(input) : input;
  if (!isValid(d)) return '';
  return format(d, pattern);
}

export function formatShortDate(input: string | Date): string {
  const d = typeof input === 'string' ? parseISO(input) : input;
  if (!isValid(d)) return '';
  return format(d, 'dd MMM');
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m.toString().padStart(2, '0')}m`;
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function pad(n: number, len = 2): string {
  return n.toString().padStart(len, '0');
}

export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${pad(m)}:${pad(s)}`;
}

export function generateBookingId(): string {
  const date = format(new Date(), 'yyyyMMdd');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `CIN-${date}-${rand}`;
}

export function generatePaymentId(): string {
  return `pay_${Math.random().toString(36).slice(2, 10)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}
