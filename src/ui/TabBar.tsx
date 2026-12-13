// Alt sekme çubuğu (react-navigation gerektirmeyen sade sürüm). 2 sekme: Cihazlar / Ayarlar.
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../i18n';
import { useTheme } from '../theme';

export type Tab = 'home' | 'settings';

function Icon({ tab, color }: { tab: Tab; color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round">
      {tab === 'home'
        ? (<><Circle cx={12} cy={12} r={9} /><Circle cx={12} cy={12} r={4.5} /><Circle cx={12} cy={12} r={1} fill={color} /></>)
        : (<><Path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><Circle cx={16} cy={7} r={2.2} /><Circle cx={8} cy={17} r={2.2} /></>)}
    </Svg>
  );
}

export function TabBar({ tab, onChange }: { tab: Tab; onChange: (t: Tab) => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const items: { key: Tab; label: string }[] = [{ key: 'home', label: 'Cihazlar' }, { key: 'settings', label: 'Ayarlar' }];
  return (
    <View style={{ position: 'absolute', left: 16, right: 16, bottom: insets.bottom + 10, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: colors.cardBorder }}>
      <BlurView intensity={50} tint={colors.blurTint} style={StyleSheet.absoluteFill} />
      <View style={{ flexDirection: 'row', backgroundColor: colors.card, padding: 6, gap: 6 }}>
        {items.map((it) => {
          const on = tab === it.key;
          return (
            <Pressable key={it.key} onPress={() => onChange(it.key)} style={{ flex: 1, flexDirection: 'row', gap: 8, justifyContent: 'center', alignItems: 'center', paddingVertical: 11, borderRadius: 22, backgroundColor: on ? colors.accent : 'transparent' }}>
              <Icon tab={it.key} color={on ? '#fff' : colors.textDim} />
              <Text style={{ color: on ? '#fff' : colors.textDim, fontWeight: '700', fontSize: 14 }}>{it.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
