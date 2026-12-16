import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Settings = { timerMinutes: number | null; sound: boolean; music: boolean; voice: boolean };
const DEFAULT_SETTINGS: Settings = { timerMinutes: null, sound: true, music: true, voice: true };

type Store = {
  ready: boolean;
  favourites: string[];
  toggleFavourite: (id: string) => void;
  settings: Settings;
  setSettings: (s: Partial<Settings>) => void;
  /** Epoch ms when the screen timer locks the app, or null when off. */
  timerEndsAt: number | null;
  startTimer: (minutes: number | null) => void;
};

const Ctx = createContext<Store | null>(null);

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback; // corrupt or unreadable: start clean rather than crash a toddler's game
  }
}
const save = (key: string, value: unknown) => AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const [timerEndsAt, setTimerEndsAt] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const fav = await load<{ ids: string[] }>('favourites', { ids: [] });
      const st = await load<Settings>('settings', DEFAULT_SETTINGS);
      const tm = await load<{ endsAt: number | null }>('timer', { endsAt: null });
      setFavourites(Array.isArray(fav.ids) ? fav.ids : []);
      setSettingsState(st);
      setTimerEndsAt(typeof tm.endsAt === 'number' ? tm.endsAt : null);
      setReady(true);
    })();
  }, []);

  const toggleFavourite = useCallback((id: string) => {
    setFavourites(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      save('favourites', { ids: next });
      return next;
    });
  }, []);

  const setSettings = useCallback((s: Partial<Settings>) => {
    setSettingsState(prev => {
      const next = { ...prev, ...s };
      save('settings', next);
      return next;
    });
  }, []);

  const startTimer = useCallback((minutes: number | null) => {
    const endsAt = minutes ? Date.now() + minutes * 60_000 : null;
    setTimerEndsAt(endsAt);
    save('timer', { endsAt });
  }, []);

  const value = useMemo(
    () => ({ ready, favourites, toggleFavourite, settings, setSettings, timerEndsAt, startTimer }),
    [ready, favourites, toggleFavourite, settings, setSettings, timerEndsAt, startTimer],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
