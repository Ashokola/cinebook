import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggle: () => void;
  initialize: () => void;
}

function applyClass(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'dark',
      setMode: (mode) => {
        applyClass(mode);
        set({ mode });
      },
      toggle: () => {
        const next = get().mode === 'dark' ? 'light' : 'dark';
        applyClass(next);
        set({ mode: next });
      },
      initialize: () => {
        const stored = get().mode;
        if (stored) {
          applyClass(stored);
          return;
        }
        const prefersDark = window.matchMedia(
          '(prefers-color-scheme: dark)',
        ).matches;
        const mode: ThemeMode = prefersDark ? 'dark' : 'light';
        applyClass(mode);
        set({ mode });
      },
    }),
    {
      name: 'cinebook-theme',
      partialize: (s) => ({ mode: s.mode }),
    },
  ),
);
