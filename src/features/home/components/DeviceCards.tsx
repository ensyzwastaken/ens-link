// =============================================================================
// Durum A: DeviceFoundCard  → tanınan cihaz ("CİHAZ BULUNDU")
// Durum B: UnknownDeviceCard → tanınmayan cihaz (tür tahmini + topluluğa ekle)
// =============================================================================
import React, { useEffect } from 'react';
import { Image, Linking, View } from 'react-native';
import { Text } from '../../../i18n';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import type { Battery, Found } from '../../../core/types';
import { REPO_URL } from '../../../config';
import { useTheme } from '../../../theme';
import { Button, Chip, DeviceIllustration, Dim, GlassCard, H, kindLabel } from '../../../ui/primitives';

/** Onay ikonu etrafında nabız (pulse) animasyonu. */
function PulseCheck() {
  const { colors } = useTheme();
  const p = useSharedValue(0);
  useEffect(() => { p.value = withRepeat(withTiming(1, { duration: 1600, easing: Easing.out(Easing.quad) }), -1, false); }, []);
  const ring = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 1], [0.6, 0]), transform: [{ scale: interpolate(p.value, [0, 1], [1, 2.1]) }] }));
  return (
    <View style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: colors.success }, ring]} />
      <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
      </View>
    </View>
  );
}

const Stat = ({ label, value }: { label: string; value: string }) => {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: 10, backgroundColor: colors.track, borderRadius: 14, marginHorizontal: 4 }}>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 17 }}>{value}</Text>
      <Dim size={11}>{label}</Dim>
    </View>
  );
};

/** RSSI → yaklaşık bağlantı kalitesi % (-100 dBm = 0, -35 dBm = 100). */
const quality = (rssi: number | null) => (rssi == null ? '—' : `${Math.round(Math.min(Math.max(((rssi + 100) / 65) * 100, 0), 100))}%`);

export function DeviceFoundCard({ found, battery, connected, busy, onConnect, onDisconnect }: {
  found: Found; battery?: Battery; connected?: boolean; busy?: boolean; onConnect?: () => void; onDisconnect?: () => void;
}) {
  const { colors } = useTheme();
  if (found.recognition.status !== 'recognized') return null;
  const p = found.recognition.profile;
  const dual = p.capabilities.dualBattery && battery?.right != null;
  const pct = (v: number | null | undefined) => (v == null ? '—' : `%${v}`);
  return (
    <GlassCard glow>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <PulseCheck />
        <Text style={{ color: colors.success, fontWeight: '900', fontSize: 16, marginLeft: 12, letterSpacing: 0.6 }}>
          {connected ? 'BAĞLANDI' : 'CİHAZ BULUNDU'}
        </Text>
        <Dim size={11}>{'  '}DEVICE DETECTED</Dim>
      </View>

      <View style={{ alignItems: 'center', marginVertical: 6 }}>
        <DeviceIllustration kind={p.kind} size={120} />
        <View style={{ marginTop: 8, alignItems: 'center' }}>
          <H size={20}>{`${p.brand} ${p.model}`}</H>
          <Dim>{kindLabel[p.kind]}</Dim>
        </View>
      </View>

      <View style={{ flexDirection: 'row', marginVertical: 12 }}>
        {dual ? (<><Stat label="Sol pil" value={pct(battery?.left)} /><Stat label="Sağ pil" value={pct(battery?.right)} /></>)
              : <Stat label="Pil" value={pct(battery?.left)} />}
        <Stat label="Bağlantı kalitesi" value={quality(found.device.rssi)} />
        {/* Gecikme: profildeki TAHMİNİ değer (gerçek ölçüm değil); ölçüm için codec/AVDTP verisi gerekir */}
        <Stat label="Gecikme (tahmini)" value={p.estimatedLatencyMs ? `~${p.estimatedLatencyMs.music} ms` : '—'} />
      </View>

      <View style={{ alignSelf: 'center', backgroundColor: 'rgba(34,197,94,0.15)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14, marginBottom: 14 }}>
        <Text style={{ color: colors.success, fontWeight: '700', fontSize: 13 }}>Uyumlu: Tüm Özellikler Aktif</Text>
      </View>

      {connected ? <Button label="Bağlantıyı kes" variant="ghost" onPress={onDisconnect!} />
                 : <Button label={busy ? 'Bağlanıyor…' : 'Bağlan'} disabled={busy} onPress={onConnect!} />}
    </GlassCard>
  );
}

export function UnknownDeviceCard({ found, busy, connected, onConnect, onDisconnect }: {
  found: Found; busy?: boolean; connected?: boolean; onConnect?: () => void; onDisconnect?: () => void;
}) {
  const { colors } = useTheme();
  if (found.recognition.status !== 'unknown') return null;
  const { guesses, reasons } = found.recognition;
  const d = found.device;

  // Topluluk kütüphanesine ekle: önceden doldurulmuş GitHub Issue açar.
  // GİZLİLİK: cihaz kimliği (MAC/UUID) pakete KONMAZ; yalnızca ad, üretici ID'si ve servis UUID'leri.
  const contribute = () => {
    const body = ['### Cihaz imzası', `- Ad: ${d.name ?? '(yok)'}`, `- Üretici ID: ${d.manufacturerId ?? '(yok)'}`,
      `- Servis UUID'leri: ${d.serviceUUIDs.join(', ') || '(yok)'}`, '', '### Marka / Model', '', '### Hangi özellikler çalışıyor?'].join('\n');
    Linking.openURL(`${REPO_URL}/issues/new?template=new-device.md&title=${encodeURIComponent(`Yeni cihaz: ${d.name ?? 'Bilinmeyen'}`)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <GlassCard>
      <View style={{ alignItems: 'center', marginBottom: 8 }}>
        <DeviceIllustration kind={guesses[0].kind} size={96} />
        <H size={19}>{d.name ?? 'Adsız cihaz'}</H>
        <Dim size={12}>{`Sinyal: ${d.rssi ?? '—'} dBm`}</Dim>
      </View>

      <Dim>Bu cihaz ne olabilir?</Dim>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
        {guesses.filter((g) => g.kind !== 'unknown').map((g, i) => (
          <Chip key={g.kind} active={i === 0} label={`${kindLabel[g.kind]} mi? ${Math.round(g.score * 100)}%`} />
        ))}
        {guesses[0].kind === 'unknown' && <Chip label="Tür tahmin edilemedi" />}
      </View>
      {reasons.length > 0 && <Dim size={12}>{`Dayanak: ${[...new Set(reasons)].join(', ')}`}</Dim>}

      <View style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,107,0,0.16)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 14, marginVertical: 14 }}>
        <Text style={{ color: colors.accent, fontWeight: '700', fontSize: 13 }}>Kısmi Uyumlu · Temel Bluetooth kontrolleri aktif</Text>
      </View>

      <View style={{ gap: 10 }}>
        {connected ? <Button label="Bağlantıyı kes" variant="ghost" onPress={onDisconnect!} />
                   : <Button label={busy ? 'Bağlanıyor…' : 'Temel kontrollerle bağlan'} disabled={busy} onPress={onConnect!} />}
        <Button label="Bu cihazı tanımla / Topluluk kütüphanesine ekle" variant="ghost" onPress={contribute} />
      </View>
    </GlassCard>
  );
}
