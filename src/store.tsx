// The app's memory. One state object, saved to the phone after every change,
// so closing the app never loses work. Screens change it with update().
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { freshState } from './demoData';
import type { AppState } from './types';

const KEY = 'lsl-demo-state-v1';

interface Store {
  st: AppState;
  /** Change the state. countsAsUnsent: true adds one to the "unsent" pill. */
  update: (recipe: (draft: AppState) => void, countsAsUnsent?: boolean) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<AppState | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setSt(raw ? (JSON.parse(raw) as AppState) : freshState()))
      .catch(() => setSt(freshState()));
  }, []);

  useEffect(() => {
    if (!st) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(st)).catch(() => {});
    }, 150);
  }, [st]);

  const update = useCallback((recipe: (d: AppState) => void, countsAsUnsent = true) => {
    setSt((cur) => {
      if (!cur) return cur;
      const draft = JSON.parse(JSON.stringify(cur)) as AppState;
      recipe(draft);
      if (countsAsUnsent) draft.unsent += 1;
      return draft;
    });
  }, []);

  const reset = useCallback(() => setSt(freshState()), []);

  if (!st) return null;
  return <Ctx.Provider value={{ st, update, reset }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}

/** Short unique id made on the phone (works offline). */
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
