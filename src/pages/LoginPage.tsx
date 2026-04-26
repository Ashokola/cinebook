import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Mail, Lock, Eye, EyeOff, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/stores/useAuthStore';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') ?? '/';
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('test@cinebook.com');
  const [password, setPassword] = useState('Test@123');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await login(email.trim(), password);
    setLoading(false);
    if (!res.ok) {
      setError(res.message ?? 'Login failed');
      return;
    }
    toast.success('Welcome back!');
    navigate(redirect, { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      <div className="relative hidden lg:block bg-black">
        <div className="absolute inset-0 grid grid-cols-3 gap-1.5 p-6 opacity-70">
          {[
            'photo-1485846234645-a62644f84728',
            'photo-1542204165-65bf26472b9b',
            'photo-1518709268805-4e9042af2176',
            'photo-1574267432553-4b4628081c31',
            'photo-1500051638674-ff996a0ec29e',
            'photo-1517604931442-7e0c8ed2963c',
            'photo-1446776811953-b23d57bd21aa',
            'photo-1478720568477-152d9b164e26',
            'photo-1505739998589-00fc191ce01d',
          ].map((id, i) => (
            <motion.img
              key={id}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              src={`https://images.unsplash.com/${id}?auto=format&fit=crop&w=400&q=70`}
              alt=""
              className="w-full h-full object-cover rounded-md aspect-[2/3]"
            />
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/30" />
        <div className="relative z-10 h-full flex items-end p-12 text-white">
          <div>
            <Ticket className="w-10 h-10 text-accent mb-3" />
            <h2 className="text-4xl font-extrabold leading-tight max-w-md">
              Welcome back to the show.
            </h2>
            <p className="text-white/70 mt-3 max-w-md">
              Sign in to book tickets, manage your reservations, and unlock
              member-only screenings.
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 md:p-10">
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={submit}
          className="w-full max-w-sm flex flex-col gap-5"
        >
          <div>
            <h1 className="text-3xl font-extrabold">Sign in</h1>
            <p className="text-sm text-muted-app mt-1">
              Don't have an account?{' '}
              <Link to="/register" className="text-accent font-semibold">
                Create one
              </Link>
            </p>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-app">Email</label>
            <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-xl bg-card-app border border-line">
              <Mail className="w-4 h-4 text-muted-app" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 bg-transparent text-sm focus:outline-none"
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-app">Password</label>
            <div className="mt-1 flex items-center gap-2 h-11 px-3 rounded-xl bg-card-app border border-line">
              <Lock className="w-4 h-4 text-muted-app" />
              <input
                type={show ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-sm focus:outline-none"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                className="text-muted-app hover:text-app"
              >
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-muted-app">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-accent"
              />
              Remember me
            </label>
            <a href="#" className="text-accent hover:underline">
              Forgot password?
            </a>
          </div>

          {error && (
            <div className="text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} fullWidth>
            Sign in
          </Button>

          <div className="flex items-center gap-3 text-xs text-muted-app">
            <span className="flex-1 h-px bg-line" /> or continue with{' '}
            <span className="flex-1 h-px bg-line" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => toast('Social login simulated for demo')}
              className="h-11 rounded-xl bg-card-app border border-line text-sm font-medium hover:bg-app"
            >
              Google
            </button>
            <button
              type="button"
              onClick={() => toast('Social login simulated for demo')}
              className="h-11 rounded-xl bg-card-app border border-line text-sm font-medium hover:bg-app"
            >
              Facebook
            </button>
          </div>

          <div className="text-xs bg-app rounded-xl border border-dashed border-line p-3">
            <div className="font-semibold mb-1">Test credentials</div>
            <div>Email: test@cinebook.com</div>
            <div>Password: Test@123</div>
          </div>
        </motion.form>
      </div>
    </div>
  );
}
