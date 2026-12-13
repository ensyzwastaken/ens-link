// Uygulama ayarları. AsyncStorage'a kaydedilir; uygulama kapanıp açılınca korunur.
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Language = 'system' | 'tr' | 'en';
export type ThemePref = 'system' | 'dark' | 'light';
interface State { language: Language; themePref: ThemePref; soundEnabled: boolean; hapticEnabled: boolean; demoMode: boolean }
interface Settings extends State {
  setLanguage: (v: Language) => void; setThemePref: (v: ThemePref) => void;
  setSoundEnabled: (v: boolean) => void; setHapticEnabled: (v: boolean) => void;
  /** true: gerçek donanım olmadan sahte cihazlarla çalışır (prototip/test için). */
  setDemoMode: (v: boolean) => void;
}
const KEY = 'ens.settings.v1';
const DEFAULTS: State = { language: 'system', themePref: 'dark', soundEnabled: true, hapticEnabled: true, demoMode: true };

const Ctx = createContext<Settings>(null as unknown as Settings);
export const useSettings = () => useContext(Ctx);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(DEFAULTS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setS({ ...DEFAULTS, ...JSON.parse(v) }); }).catch(() => undefined).finally(() => setReady(true));
  }, []);
  useEffect(() => { if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => undefined); }, [s, ready]);

  const value = useMemo<Settings>(() => ({
    ...s,
    setLanguage: (language) => setS((p) => ({ ...p, language })),
    setThemePref: (themePref) => setS((p) => ({ ...p, themePref })),
    setSoundEnabled: (soundEnabled) => setS((p) => ({ ...p, soundEnabled })),
    setHapticEnabled: (hapticEnabled) => setS((p) => ({ ...p, hapticEnabled })),
    setDemoMode: (demoMode) => setS((p) => ({ ...p, demoMode })),
  }), [s]);
  if (!ready) return null;                       // kayıtlı ayarlar okunana kadar (çok kısa) boş: dil/tema "yanıp sönmesin"
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
