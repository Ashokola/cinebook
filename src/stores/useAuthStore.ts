import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { loginRequest, registerRequest, type RegisterInput } from '@/api/users';

interface AuthState {
  user: User | null;
  city: string;
  isAuthenticated: () => boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; message?: string }>;
  logout: () => void;
  setCity: (city: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      city: 'Mumbai',
      isAuthenticated: () => !!get().user,
      login: async (email, password) => {
        const res = await loginRequest(email, password);
        if (res.ok) {
          set({ user: res.user });
          return { ok: true };
        }
        return { ok: false, message: res.message };
      },
      register: async (input) => {
        const res = await registerRequest(input);
        if (res.ok) {
          set({ user: res.user });
          return { ok: true };
        }
        return { ok: false, message: res.message };
      },
      logout: () => set({ user: null }),
      setCity: (city) => set({ city }),
    }),
    {
      name: 'cinebook-auth',
      partialize: (s) => ({ user: s.user, city: s.city }),
    },
  ),
);
