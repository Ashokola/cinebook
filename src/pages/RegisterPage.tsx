import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Mail, Lock, User as UserIcon, Phone, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';
import { cn } from '@/utils/cn';

function passwordStrength(p: string): { score: number; label: string; color: string } {
  let s = 0;
  if (p.length >= 8) s++;
  if (/[A-Z]/.test(p)) s++;
  if (/[0-9]/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p)) s++;
  if (p.length >= 12) s++;
  const map = [
    { label: 'Too short', color: 'bg-red-500' },
    { label: 'Weak', color: 'bg-amber-500' },
    { label: 'Okay', color: 'bg-yellow-500' },
    { label: 'Good', color: 'bg-emerald-500' },
    { label: 'Strong', color: 'bg-emerald-500' },
    { label: 'Excellent', color: 'bg-emerald-500' },
  ];
  return { score: s, ...map[Math.min(s, map.length - 1)] };
}

export function RegisterPage() {
  const navigate = useNavigate();
  const register = useAuthStore((s) => s.register);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = useMemo(() => passwordStrength(password), [password]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email';
    if (!/^\+?\d[\d\s-]{7,}$/.test(phone)) e.phone = 'Enter a valid phone';
    if (strength.score < 3) e.password = 'Password is too weak';
    if (confirm !== password) e.confirm = 'Passwords do not match';
    if (!agreed) e.agreed = 'You must accept the terms';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    const res = await register({ name: name.trim(), email: email.trim(), phone: phone.trim(), password });
    setLoading(false);
    if (!res.ok) {
      setErrors({ email: res.message ?? 'Registration failed' });
      return;
    }
    toast.success(`Welcome to CineBook, ${name.split(' ')[0]}!`);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-6 md:p-10">
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={submit}
        className="surface rounded-3xl border border-line p-6 md:p-8 w-full max-w-lg flex flex-col gap-4"
      >
        <div>
          <h1 className="text-3xl font-extrabold">Create your account</h1>
          <p className="text-sm text-muted-app mt-1">
            Already have one?{' '}
            <Link to="/login" className="text-accent font-semibold">
              Sign in
            </Link>
          </p>
        </div>

        <Field
          label="Full name"
          icon={<UserIcon className="w-4 h-4 text-muted-app" />}
          error={errors.name}
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Manish Chouhan"
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </Field>

        <Field label="Email" icon={<Mail className="w-4 h-4 text-muted-app" />} error={errors.email}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </Field>

        <Field label="Phone" icon={<Phone className="w-4 h-4 text-muted-app" />} error={errors.phone}>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 9876543210"
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </Field>

        <div>
          <label className="text-xs font-medium text-muted-app">Password</label>
          <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-xl bg-app border border-line">
            <Lock className="w-4 h-4 text-muted-app" />
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent flex-1 text-sm focus:outline-none"
            />
            <button type="button" onClick={() => setShow((v) => !v)} className="text-muted-app hover:text-app">
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {password && (
            <div className="mt-2">
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      'h-1 flex-1 rounded-full',
                      i < strength.score ? strength.color : 'bg-line',
                    )}
                  />
                ))}
              </div>
              <div className="text-xs text-muted-app mt-1">{strength.label}</div>
            </div>
          )}
          {errors.password && <div className="text-xs text-red-500 mt-1">{errors.password}</div>}
        </div>

        <Field label="Confirm password" icon={<Lock className="w-4 h-4 text-muted-app" />} error={errors.confirm}>
          <input
            type={show ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="bg-transparent flex-1 text-sm focus:outline-none"
          />
        </Field>

        <label className="inline-flex items-start gap-2 text-xs text-muted-app">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 accent-accent"
          />
          <span>
            I agree to the <a className="text-accent" href="#">Terms of Service</a> and{' '}
            <a className="text-accent" href="#">Privacy Policy</a>.
          </span>
        </label>
        {errors.agreed && <div className="text-xs text-red-500">{errors.agreed}</div>}

        <Button type="submit" fullWidth loading={loading}>
          Create account
        </Button>
      </motion.form>
    </div>
  );
}

interface FieldProps {
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, icon, error, children }: FieldProps) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-app">{label}</label>
      <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-xl bg-app border border-line">
        {icon}
        {children}
      </div>
      {error && <div className="text-xs text-red-500 mt-1">{error}</div>}
    </div>
  );
}
