// =============================================================================
// ENS link — Ana Ekran. Yalnızca KOMPOZİSYON yapar; iş mantığı hook'ta (useDeviceScan),
// cihaz iletişimi controller'da, görsel parçalar components/ altındadır.
//
// Akış:  [Radar + Tara] → nokta/liste seç → kart (A: Bulundu | B: Bilinmeyen) → Bağlan
//        → bağlı cihaz türüne göre DİNAMİK kontrol paneli (kulaklık/hoparlör → EQ+ANC | TV → kumanda)
// =============================================================================
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '../../i18n';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NotSupportedError } from '../../services/controllers';
import { useSettings } from '../../state/settings';
import { useTheme } from '../../theme';
import { Button, Chip, Dim, GlassCard, H, kindLabel } from '../../ui/primitives';
import { AudioControls } from './components/AudioControls';
import { DeviceFoundCard, UnknownDeviceCard } from './components/DeviceCards';
import { Radar } from './components/Radar';
import { RenamePanel } from './components/RenamePanel';
import { TvRemotePanel } from './components/TvRemotePanel';
import { useDeviceScan } from './useDeviceScan';

export default function HomeScreen() {
  const { colors, mode, toggle } = useTheme();
  const { soundEnabled, setSoundEnabled } = useSettings();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scan = useDeviceScan();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Tüm kontrol çağrıları buradan geçer: hata/NotSupported tek yerde kullanıcıya çevrilir.
  const run = useCallback(async (fn: () => Promise<unknown>) => {
    try { await fn(); } catch (e) { setToast(e instanceof NotSupportedError ? e.message : `Hata: ${(e as Error).message}`); }
  }, []);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t); } }, [toast]);
  useEffect(() => { if (scan.error) setToast(scan.error); }, [scan.error]);

  const list = Object.values(scan.found).sort((a, b) => (b.device.rssi ?? -120) - (a.device.rssi ?? -120));
  const selected = selectedId ? scan.found[selectedId] : undefined;
  const conn = scan.connected;
  const view = conn?.found ?? selected;                       // bağlıysa bağlı cihaz, değilse seçili cihaz
  const profile = view?.recognition.status === 'recognized' ? view.recognition.profile : null;
  const kind = profile?.kind ?? (view?.recognition.status === 'unknown' ? view.recognition.guesses[0].kind : 'unknown');
  const radarSize = Math.min(width - 48, 320);

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100, gap: 16 }}>

        {/* ---- Üst çubuk: logo + tema + ses efekti ---- */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontSize: 26, fontWeight: '900', color: colors.text, letterSpacing: -0.5 }}>
            ENS<Text style={{ color: colors.accent }}> link</Text>
          </Text>
          <View style={{ flexDirection: 'row' }}>
            <Chip label={soundEnabled ? '🔊 Ses açık' : '🔇 Ses kapalı'} onPress={() => setSoundEnabled(!soundEnabled)} />
            <Chip label={mode === 'dark' ? '☾ Koyu' : '☀ Açık'} onPress={toggle} />
          </View>
        </View>

        {/* ---- Radar + tarama ---- */}
        <GlassCard>
          <View style={{ alignItems: 'center' }}>
            <Radar size={radarSize} active={scan.scanning} devices={list} selectedId={selectedId} onSelect={setSelectedId} />
          </View>
          <View style={{ marginTop: 14 }}>
            <Dim>{scan.scanning ? `Taranıyor… ${list.length} cihaz bulundu` : list.length ? `${list.length} cihaz bulundu` : 'Yakındaki cihazları bulmak için taramayı başlatın.'}</Dim>
          </View>
          <View style={{ marginTop: 12 }}>
            <Button label={scan.scanning ? 'Taramayı durdur' : 'Cihazları tara'} onPress={scan.scanning ? scan.stop : scan.start} />
          </View>
          {list.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 }}>
              {list.map((f) => (
                <Chip key={f.device.id} active={f.device.id === selectedId}
                  label={`${f.recognition.status === 'recognized' ? '✓ ' : ''}${f.device.name ?? 'Adsız'}`} onPress={() => setSelectedId(f.device.id)} />
              ))}
            </View>
          )}
        </GlassCard>

        {/* ---- Cihaz kartı: Durum A (tanındı) / Durum B (bilinmiyor) ---- */}
        {view && view.recognition.status === 'recognized' && (
          <DeviceFoundCard found={view} battery={conn?.battery} connected={!!conn} busy={scan.connecting === view.device.id}
            onConnect={() => scan.connect(view)} onDisconnect={scan.disconnect} />
        )}
        {view && view.recognition.status === 'unknown' && (
          <UnknownDeviceCard found={view} connected={!!conn} busy={scan.connecting === view.device.id}
            onConnect={() => scan.connect(view)} onDisconnect={scan.disconnect} />
        )}

        {/* ---- DİNAMİK KONTROLLER: bağlı cihazın türüne göre değişir ---- */}
        {conn && (kind === 'headphones' || kind === 'speaker') && <AudioControls profile={profile} controller={conn.controller} run={run} />}
        {conn && kind === 'tv' && <TvRemotePanel run={run} />}
        {conn && (kind === 'unknown' || kind === 'iot' || kind === 'remote') && (
          <GlassCard>
            <H>Temel kontroller</H>
            <Dim>{`Bu ${kindLabel[kind].toLowerCase()} için özel arayüz yok. Ad değiştirme ve "bul" gibi standart Bluetooth işlevleri kullanılabilir.`}</Dim>
            <View style={{ height: 12 }} />
            <Button variant="ghost" label="Cihazı bul (alarm)" onPress={() => run(() => conn.controller.findMe())} />
          </GlassCard>
        )}
        {conn && <RenamePanel initial={conn.found.device.name ?? ''} controller={conn.controller} run={run} />}

      </ScrollView>

      {toast && (
        <Pressable onPress={() => setToast(null)} style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 90, backgroundColor: colors.accent, borderRadius: 16, padding: 14 }}>
          <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center' }}>{toast}</Text>
        </Pressable>
      )}
    </View>
  );
}
