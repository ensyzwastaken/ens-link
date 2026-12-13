// =============================================================================
// Dalgalı radar: genişleyen halkalar + dönen tarama kolu + cihaz noktaları.
// Nokta konumu: açı = id hash'i (sabit), yarıçap = RSSI (güçlü sinyal = merkeze yakın).
// Animasyonlar Reanimated worklet'leriyle UI thread'inde çalışır (JS thread'i yormaz).
// =============================================================================
import React, { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import type { Found } from '../../../core/types';
import { useTheme } from '../../../theme';

function Ring({ size, delay, active, color }: { size: number; delay: number; active: boolean; color: string }) {
  const p = useSharedValue(0);
  useEffect(() => {
    if (active) { p.value = 0; p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 3000, easing: Easing.out(Easing.quad) }), -1, false)); }
    else { cancelAnimation(p); p.value = 0; }
  }, [active]);
  const style = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.1, 1], [0, 0.55, 0]), transform: [{ scale: interpolate(p.value, [0, 1], [0.15, 1]) }] }));
  return <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: color }, style]} />;
}

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rssiToRadius = (rssi: number | null) => 0.18 + 0.75 * (1 - Math.min(Math.max(((rssi ?? -100) + 35) / 65, 0), 1));

export function Radar({ size, active, devices, selectedId, onSelect }: { size: number; active: boolean; devices: Found[]; selectedId: string | null; onSelect: (id: string) => void }) {
  const { colors } = useTheme();
  const R = size / 2;
  const rot = useSharedValue(0);
  useEffect(() => {
    if (active) rot.value = withRepeat(withTiming(360, { duration: 2600, easing: Easing.linear }), -1, false);
    else cancelAnimation(rot);
  }, [active]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value}deg` }] }));
  // Tarama kolu: 50°'lik geriye doğru solan dilim
  const x = R - R * Math.sin((50 * Math.PI) / 180), y = R - R * Math.cos((50 * Math.PI) / 180);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {[1, 0.66, 0.33].map((k) => <Circle key={k} cx={R} cy={R} r={R * k - 2} stroke={colors.cardBorder} strokeWidth={1.5} fill="none" />)}
      </Svg>
      {[0, 1000, 2000].map((d) => <Ring key={d} size={size} delay={d} active={active} color={colors.accent} />)}
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', width: size, height: size }, sweep]}>
        <Svg width={size} height={size}><Path d={`M${R} ${R} L${R} 0 A${R} ${R} 0 0 0 ${x} ${y} Z`} fill={colors.accent} opacity={0.28} /></Svg>
      </Animated.View>
      {/* merkez: Bluetooth simgesi */}
      <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={26} height={26} viewBox="0 0 24 24"><Path d="M6.5 7.5L17.5 16.5L12 21.5V2.5L17.5 7.5L6.5 16.5" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      </View>
      {/* cihaz noktaları */}
      {devices.map((f) => {
        const a = (hash(f.device.id) % 360) * (Math.PI / 180), r = rssiToRadius(f.device.rssi) * R;
        const ok = f.recognition.status === 'recognized', sel = f.device.id === selectedId;
        return (
          <Pressable key={f.device.id} onPress={() => onSelect(f.device.id)} hitSlop={12}
            style={{ position: 'absolute', left: R + r * Math.sin(a) - 11, top: R - r * Math.cos(a) - 11, width: 22, height: 22, borderRadius: 11,
              backgroundColor: ok ? colors.success : colors.textDim, borderWidth: sel ? 3 : 0, borderColor: colors.accent }} />
        );
      })}
    </View>
  );
}
