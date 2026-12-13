// Ortak UI parçaları: cam kart, buton, chip, segment, anahtar satırı, cihaz illüstrasyonu.
import React from 'react';
import { Pressable, StyleSheet, Switch, View, type ViewStyle } from 'react-native';
import { Text } from '../i18n';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '../theme';
import type { DeviceKind } from '../core/types';

/** Glassmorphism kart: blur + yarı saydam dolgu + ince kenarlık (açık modda yumuşak neomorfik gölge). */
export function GlassCard({ children, style, glow }: { children: React.ReactNode; style?: ViewStyle; glow?: boolean }) {
  const { colors, mode } = useTheme();
  return (
    <View style={[{
      borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: glow ? colors.accent : colors.cardBorder,
      shadowColor: glow ? colors.accent : colors.shadow, shadowOpacity: glow ? 0.35 : mode === 'light' ? 0.10 : 0.35,
      shadowRadius: glow ? 22 : 16, shadowOffset: { width: 0, height: 8 }, elevation: 6,
    }, style]}>
      <BlurView intensity={35} tint={colors.blurTint} style={StyleSheet.absoluteFill} />
      <View style={{ backgroundColor: colors.card, padding: 18 }}>{children}</View>
    </View>
  );
}

export const H = ({ children, size = 18 }: { children: React.ReactNode; size?: number }) => {
  const { colors } = useTheme();
  return <Text style={{ color: colors.text, fontSize: size, fontWeight: '700', letterSpacing: -0.2 }}>{children}</Text>;
};
export const Dim = ({ children, size = 13 }: { children: React.ReactNode; size?: number }) => {
  const { colors } = useTheme();
  return <Text style={{ color: colors.textDim, fontSize: size, lineHeight: size * 1.4 }}>{children}</Text>;
};

export function Button({ label, onPress, variant = 'primary', disabled }: { label: string; onPress: () => void; variant?: 'primary' | 'ghost'; disabled?: boolean }) {
  const { colors } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({
      paddingVertical: 13, paddingHorizontal: 18, borderRadius: 16, alignItems: 'center', opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
      backgroundColor: primary ? colors.accent : 'transparent', borderWidth: primary ? 0 : 1, borderColor: colors.cardBorder,
      transform: [{ scale: pressed ? 0.98 : 1 }],
    })}>
      <Text style={{ color: primary ? colors.onAccent : colors.text, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={{
      paddingVertical: 7, paddingHorizontal: 13, borderRadius: 999, marginRight: 8, marginBottom: 8,
      backgroundColor: active ? colors.accent : colors.track,
    }}>
      <Text style={{ color: active ? colors.onAccent : colors.text, fontWeight: '600', fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { key: T; label: string; disabled?: boolean }[]; value: T; onChange: (v: T) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.track, borderRadius: 16, padding: 4 }}>
      {options.map((o) => (
        <Pressable key={o.key} disabled={o.disabled} onPress={() => onChange(o.key)} style={{
          flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', opacity: o.disabled ? 0.4 : 1,
          backgroundColor: value === o.key ? colors.accent : 'transparent',
        }}>
          <Text style={{ color: value === o.key ? colors.onAccent : colors.text, fontWeight: '700', fontSize: 13 }}>{o.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ToggleRow({ label, hint, value, onChange }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={{ color: colors.text, fontWeight: '600', fontSize: 15 }}>{label}</Text>
        {hint ? <Dim size={12}>{hint}</Dim> : null}
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.accent, false: colors.track }} thumbColor="#fff" />
    </View>
  );
}

/** Gerçek ürün görseli yoksa (profil.image yok) tür bazlı vektör illüstrasyon. */
export function DeviceIllustration({ kind, size = 120 }: { kind: DeviceKind; size?: number }) {
  const { colors } = useTheme();
  const s = colors.accent, f = colors.track;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {kind === 'headphones' && (<>
        <Path d="M22 74 V62 a38 38 0 0 1 76 0 V74" stroke={s} strokeWidth={6} fill="none" strokeLinecap="round" />
        <Rect x={14} y={68} width={24} height={36} rx={11} fill={f} stroke={s} strokeWidth={4} />
        <Rect x={82} y={68} width={24} height={36} rx={11} fill={f} stroke={s} strokeWidth={4} />
      </>)}
      {kind === 'speaker' && (<>
        <Rect x={32} y={12} width={56} height={96} rx={16} fill={f} stroke={s} strokeWidth={4} />
        <Circle cx={60} cy={40} r={9} stroke={s} strokeWidth={4} fill="none" />
        <Circle cx={60} cy={78} r={17} stroke={s} strokeWidth={4} fill="none" />
      </>)}
      {kind === 'tv' && (<>
        <Rect x={10} y={22} width={100} height={64} rx={8} fill={f} stroke={s} strokeWidth={4} />
        <Path d="M44 104 H76 M60 86 V104" stroke={s} strokeWidth={5} strokeLinecap="round" />
      </>)}
      {(kind === 'remote' || kind === 'iot' || kind === 'unknown') && (<>
        <Circle cx={60} cy={60} r={36} fill={f} stroke={s} strokeWidth={4} strokeDasharray="6 8" />
        <Path d="M52 46 L70 62 L60 72 V40 L70 56 L52 72" stroke={s} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </>)}
    </Svg>
  );
}

export const kindLabel: Record<DeviceKind, string> = {
  headphones: 'Kulaklık', speaker: 'Hoparlör', tv: 'Televizyon', remote: 'Kumanda', iot: 'IoT Cihazı', unknown: 'Bilinmeyen',
};
