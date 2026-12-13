// 10 bantlı ekolayzır: dikey sürükle-ayarla kaydırıcılar + hazır profiller. Bağımlılık yok (PanResponder).
import React, { useRef } from 'react';
import { PanResponder, Text, View } from 'react-native';
import { useTheme } from '../../../theme';
import { Chip, Dim, GlassCard, H } from '../../../ui/primitives';

export const EQ_FREQS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'];
export const EQ_PRESETS: Record<string, number[]> = {
  Düz: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost': [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
  Vokal: [-2, -2, -1, 1, 3, 4, 3, 1, 0, -1],
  Akustik: [4, 4, 3, 1, 1, 1, 2, 3, 3, 2],
  Caz: [3, 2, 1, 2, -2, -2, 0, 1, 2, 3],
  Elektronik: [4, 3, 1, 0, -2, 2, 1, 1, 3, 4],
  Tiz: [0, 0, 0, 0, 0, 1, 3, 5, 6, 7],
};
const H_PX = 150, MAX = 12;
const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

function Band({ value, label, onChange }: { value: number; label: string; onChange: (v: number) => void }) {
  const { colors } = useTheme();
  const start = useRef(0), vRef = useRef(value), cb = useRef(onChange);
  vRef.current = value; cb.current = onChange;           // PanResponder bir kez oluşur; güncel değeri ref'ten okur
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { start.current = vRef.current; },
    onPanResponderMove: (_, g) => cb.current(Math.round(clamp(start.current - (g.dy / H_PX) * MAX * 2) * 2) / 2), // 0.5 dB adım
  })).current;
  const y = ((MAX - value) / (MAX * 2)) * H_PX;
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ color: colors.textDim, fontSize: 10, marginBottom: 4 }}>{value > 0 ? `+${value}` : value}</Text>
      <View {...pan.panHandlers} style={{ height: H_PX, width: 30, alignItems: 'center' }}>
        <View style={{ position: 'absolute', top: 0, bottom: 0, width: 4, borderRadius: 2, backgroundColor: colors.track }} />
        <View style={{ position: 'absolute', top: Math.min(y, H_PX / 2), height: Math.abs(y - H_PX / 2), width: 4, backgroundColor: colors.accent }} />
        <View style={{ position: 'absolute', top: y - 9, width: 22, height: 18, borderRadius: 9, backgroundColor: colors.accent, borderWidth: 2, borderColor: '#fff' }} />
      </View>
      <Text style={{ color: colors.textDim, fontSize: 10, marginTop: 4 }}>{label}</Text>
    </View>
  );
}

export function EqualizerPanel({ gains, onChange }: { gains: number[]; onChange: (g: number[]) => void }) {
  const active = Object.entries(EQ_PRESETS).find(([, g]) => g.every((v, i) => v === gains[i]))?.[0];
  return (
    <GlassCard>
      <H>Ekolayzır</H>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginVertical: 10 }}>
        {Object.entries(EQ_PRESETS).map(([name, g]) => <Chip key={name} label={name} active={active === name} onPress={() => onChange(g)} />)}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {EQ_FREQS.map((f, i) => <Band key={f} label={f} value={gains[i]} onChange={(v) => onChange(gains.map((g, j) => (j === i ? v : g)))} />)}
      </View>
      <Dim size={11}>Değerler dB cinsindendir (−12 … +12). Cihaz EQ komutunu profilinde tanımlıyorsa donanıma yazılır.</Dim>
    </GlassCard>
  );
}
