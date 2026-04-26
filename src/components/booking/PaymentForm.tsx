import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Smartphone, Building2, Wallet, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/Button';

type Method = 'card' | 'upi' | 'netbanking' | 'wallet';

const TABS: { id: Method; label: string; icon: typeof CreditCard }[] = [
  { id: 'card', label: 'Card', icon: CreditCard },
  { id: 'upi', label: 'UPI', icon: Smartphone },
  { id: 'netbanking', label: 'Net Banking', icon: Building2 },
  { id: 'wallet', label: 'Wallet', icon: Wallet },
];

const BANKS = ['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'PNB', 'Canara', 'BoB'];
const WALLETS = ['Paytm', 'Amazon Pay', 'Mobikwik', 'PhonePe Wallet'];
const UPI_APPS = ['GPay', 'PhonePe', 'Paytm', 'BHIM'];

function formatCard(value: string): string {
  return value
    .replace(/[^\d]/g, '')
    .slice(0, 16)
    .replace(/(\d{4})/g, '$1 ')
    .trim();
}

interface Props {
  amount: string;
  loading?: boolean;
  shake?: boolean;
  onSubmit: (input: { method: string; cardNumber?: string }) => void;
}

export function PaymentForm({ amount, loading, shake, onSubmit }: Props) {
  const [method, setMethod] = useState<Method>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [showCvv, setShowCvv] = useState(false);
  const [holder, setHolder] = useState('');
  const [upi, setUpi] = useState('');
  const [bank, setBank] = useState(BANKS[0]);
  const [wallet, setWallet] = useState(WALLETS[0]);
  const [flipped, setFlipped] = useState(false);

  const handleSubmit = () => {
    if (method === 'card') {
      if (cardNumber.replace(/\s/g, '').length !== 16 || !expiry || cvv.length < 3) {
        return;
      }
      onSubmit({ method: 'Card', cardNumber: cardNumber.replace(/\s/g, '') });
      return;
    }
    if (method === 'upi') {
      if (!upi.includes('@')) return;
      onSubmit({ method: `UPI · ${upi}` });
      return;
    }
    if (method === 'netbanking') {
      onSubmit({ method: `Net Banking · ${bank}` });
      return;
    }
    onSubmit({ method: `Wallet · ${wallet}` });
  };

  return (
    <motion.div
      animate={shake ? { x: [-6, 6, -4, 4, -2, 2, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
      className="surface rounded-2xl border border-line p-5 md:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = t.id === method;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setMethod(t.id)}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition',
                active
                  ? 'bg-accent text-white border-accent shadow shadow-accent/20'
                  : 'bg-app text-muted-app border-line hover:text-app',
              )}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {method === 'card' && (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-4"
          >
            <div className="rounded-2xl p-5 bg-gradient-to-br from-slate-900 via-slate-800 to-black text-white relative overflow-hidden h-44">
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 p-5"
                style={{ backfaceVisibility: 'hidden' }}
              >
                <div className="flex justify-between items-start">
                  <div className="text-xs uppercase tracking-widest text-white/60">
                    Credit / Debit
                  </div>
                  <div className="w-10 h-7 rounded bg-amber-300/80" />
                </div>
                <div className="mt-6 text-xl font-mono tracking-widest">
                  {cardNumber || '•••• •••• •••• ••••'}
                </div>
                <div className="absolute bottom-5 left-5 right-5 flex justify-between text-xs">
                  <div>
                    <div className="text-white/50">Cardholder</div>
                    <div className="font-medium">{holder || 'YOUR NAME'}</div>
                  </div>
                  <div>
                    <div className="text-white/50">Expires</div>
                    <div className="font-medium">{expiry || 'MM/YY'}</div>
                  </div>
                </div>
              </motion.div>
              <motion.div
                animate={{ rotateY: flipped ? 0 : -180 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 p-5"
                style={{ backfaceVisibility: 'hidden', transform: 'rotateY(-180deg)' }}
              >
                <div className="absolute left-0 right-0 top-6 h-9 bg-black" />
                <div className="absolute right-5 bottom-12 px-3 py-1 rounded bg-white text-slate-900 font-mono">
                  {cvv || '***'}
                </div>
              </motion.div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-app">Card Number</label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCard(e.target.value))}
                placeholder="4111 1111 1111 1111"
                className="mt-1 w-full h-11 px-3 rounded-xl bg-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                inputMode="numeric"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-app">Expiry (MM/YY)</label>
                <input
                  value={expiry}
                  onChange={(e) =>
                    setExpiry(
                      e.target.value
                        .replace(/[^\d]/g, '')
                        .slice(0, 4)
                        .replace(/(\d{2})(\d{1,2})/, '$1/$2'),
                    )
                  }
                  placeholder="08/29"
                  className="mt-1 w-full h-11 px-3 rounded-xl bg-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-app">CVV</label>
                <div className="mt-1 flex items-center gap-1 h-11 px-3 rounded-xl bg-app border border-line">
                  <input
                    type={showCvv ? 'text' : 'password'}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/[^\d]/g, '').slice(0, 4))}
                    onFocus={() => setFlipped(true)}
                    onBlur={() => setFlipped(false)}
                    placeholder="123"
                    className="bg-transparent flex-1 text-sm focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCvv((v) => !v)}
                    className="text-muted-app hover:text-app"
                  >
                    {showCvv ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-app">Cardholder name</label>
              <input
                value={holder}
                onChange={(e) => setHolder(e.target.value.toUpperCase().slice(0, 26))}
                placeholder="MANISH CHOUHAN"
                className="mt-1 w-full h-11 px-3 rounded-xl bg-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="text-xs text-muted-app bg-app rounded-xl border border-dashed border-line p-3">
              <div className="font-semibold mb-1">Test Cards</div>
              <div>4111 1111 1111 1111 — Success</div>
              <div>4000 0000 0000 0002 — Decline</div>
            </div>
          </motion.div>
        )}

        {method === 'upi' && (
          <motion.div
            key="upi"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-4"
          >
            <div>
              <label className="text-xs font-medium text-muted-app">UPI ID</label>
              <input
                value={upi}
                onChange={(e) => setUpi(e.target.value)}
                placeholder="manish@upi"
                className="mt-1 w-full h-11 px-3 rounded-xl bg-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {UPI_APPS.map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setUpi(`user@${app.toLowerCase()}`)}
                  className="h-12 rounded-xl bg-app border border-line text-sm hover:border-accent hover:text-accent"
                >
                  {app}
                </button>
              ))}
            </div>
            <div className="bg-app rounded-xl border border-dashed border-line p-4 flex items-center gap-4">
              <div className="w-24 h-24 grid grid-cols-6 grid-rows-6 gap-px bg-app-secondary p-2 rounded-md">
                {Array.from({ length: 36 }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'block',
                      (i * 13) % 5 === 0 ? 'bg-app text-app' : 'bg-card-app',
                    )}
                  />
                ))}
              </div>
              <div className="text-xs text-muted-app">
                Or scan this QR with your favourite UPI app to pay.
              </div>
            </div>
          </motion.div>
        )}

        {method === 'netbanking' && (
          <motion.div
            key="netbanking"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex flex-col gap-3"
          >
            <label className="text-xs font-medium text-muted-app">Choose your bank</label>
            <select
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="h-11 px-3 rounded-xl bg-app border border-line text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            >
              {BANKS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
            <p className="text-xs text-muted-app">
              You'll be redirected to your bank's secure page (simulated).
            </p>
          </motion.div>
        )}

        {method === 'wallet' && (
          <motion.div
            key="wallet"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid grid-cols-2 gap-2"
          >
            {WALLETS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setWallet(w)}
                className={cn(
                  'h-14 rounded-xl border text-sm font-medium transition',
                  wallet === w
                    ? 'bg-accent text-white border-accent'
                    : 'bg-app border-line hover:border-accent',
                )}
              >
                {w}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        size="lg"
        loading={loading}
        onClick={handleSubmit}
        className="!w-full"
      >
        Pay {amount}
      </Button>
    </motion.div>
  );
}
