// =============================================================================
// Tema sistemi: marka paleti + Koyu/Açık mod. Bileşenler renkleri YALNIZCA useTheme() ile alır.
// =============================================================================
import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useSettings } from '../state/settings';

export const palette = {
  navy900: '#0A192F', navy800: '#0F172A', black: '#0D0D0D', white: '#FFFFFF',
  orange: '#FF6B00', orangeSoft: '#FF7A00', grey100: '#F1F4F8', grey300: '#CBD5E1', metal: '#94A3B8',
  success: '#22C55E', danger: '#EF4444',
};

export interface Colors {
  bgTop: string; bgBottom: string; card: string; cardBorder: string;
  text: string; textDim: string; accent: string; accentSoft: string; onAccent: string;
  track: string; success: string; danger: string; blurTint: 'dark' | 'light'; shadow: string;
}

const dark: Colors = {
  bgTop: palette.navy900, bgBottom: palette.black,
  card: 'rgba(255,255,255,0.06)', cardBorder: 'rgba(255,255,255,0.14)',
  text: palette.white, textDim: palette.metal, accent: palette.orange, accentSoft: palette.orangeSoft,
  onAccent: palette.white, track: 'rgba(255,255,255,0.10)', success: palette.success, danger: palette.danger,
  blurTint: 'dark', shadow: '#000',
};
const light: Colors = {
  bgTop: palette.white, bgBottom: palette.grey100,
  card: 'rgba(255,255,255,0.78)', cardBorder: 'rgba(10,25,47,0.08)',
  text: palette.navy900, textDim: '#526077', accent: palette.orange, accentSoft: palette.orangeSoft,
  onAccent: palette.white, track: 'rgba(10,25,47,0.08)', success: '#16A34A', danger: palette.danger,
  blurTint: 'light', shadow: '#0A192F',
};

interface ThemeCtx { mode: 'dark' | 'light'; colors: Colors; toggle: () => void }
const Ctx = createContext<ThemeCtx>(null as unknown as ThemeCtx);
export const useTheme = () => useContext(Ctx);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { themePref, setThemePref } = useSettings();       // Ayarlar sekmesindeki seçim: sistem / koyu / açık
  const system = useColorScheme();
  const mode: 'dark' | 'light' = themePref === 'system' ? (system === 'light' ? 'light' : 'dark') : themePref;
  const value = useMemo(() => ({ mode, colors: mode === 'dark' ? dark : light, toggle: () => setThemePref(mode === 'dark' ? 'light' : 'dark') }), [mode, setThemePref]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
