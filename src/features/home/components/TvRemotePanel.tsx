// =============================================================================
// Sanal TV kumandası. UI sadece `RemoteKey` gönderir; taşıma katmanı (RemoteTransport) markaya göre değişir:
//   Samsung Tizen → WebSocket (8001/8002) · LG webOS → WebSocket (3000) · Android TV → Remote v2 (protobuf/TLS)
//   Roku → HTTP ECP (8060) · BLE HID kumanda → ble-plx/HID · IR → (cihazın IR blaster'ı varsa)
// Prototipte MockTransport konsola yazar. Gerçek taşıyıcılar src/services/remote/ altına eklenir.
// =============================================================================
import React, { useMemo, useRef, useState } from 'react';
import { Linking, PanResponder, Platform, Pressable, TextInput, View } from 'react-native';
import { Text, useT } from '../../../i18n';
import { useTheme } from '../../../theme';
import { Button, Dim, GlassCard, H } from '../../../ui/primitives';

export type RemoteKey = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'OK' | 'BACK' | 'HOME' | 'POWER' | 'MUTE' | 'VOL_UP' | 'VOL_DOWN' | 'CH_UP' | 'CH_DOWN' | 'INPUT';
export interface RemoteTransport {
  sendKey(k: RemoteKey): Promise<void>;
  sendText(t: string): Promise<void>;
  movePointer(dx: number, dy: number): Promise<void>;
  click(): Promise<void>;
}
export const MockTransport: RemoteTransport = {
  sendKey: async (k) => console.log('[remote] key', k), sendText: async (t) => console.log('[remote] text', t),
  movePointer: async (x, y) => console.log('[remote] move', x, y), click: async () => console.log('[remote] click'),
};

function Key({ label, onPress, wide, accent }: { label: string; onPress: () => void; wide?: boolean; accent?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({
      width: wide ? 76 : 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', margin: 5,
      backgroundColor: accent ? colors.accent : colors.track, opacity: pressed ? 0.7 : 1,
    })}>
      <Text style={{ color: accent ? colors.onAccent : colors.text, fontWeight: '800', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function TvRemotePanel({ transport = MockTransport, run }: { transport?: RemoteTransport; run: (fn: () => Promise<unknown>) => void }) {
  const { colors } = useTheme();
  const t = useT();
  const [text, setText] = useState('');
  const send = (k: RemoteKey) => run(() => transport.sendKey(k));

  // Touchpad: parmak hareketini (dx, dy) imleç hareketine çevirir; kısa dokunuş = tıklama.
  const last = useRef({ x: 0, y: 0 }), moved = useRef(false);
  const pad = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { last.current = { x: 0, y: 0 }; moved.current = false; },
    onPanResponderMove: (_, g) => { moved.current = true; transport.movePointer(g.dx - last.current.x, g.dy - last.current.y); last.current = { x: g.dx, y: g.dy }; },
    onPanResponderRelease: () => { if (!moved.current) transport.click(); },
  }), [transport]);

  return (
    <View style={{ gap: 16 }}>
      <GlassCard>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H>Kumanda</H>
          <Key label="⏻" onPress={() => send('POWER')} accent />
        </View>
        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <Key label="▲" onPress={() => send('UP')} />
          <View style={{ flexDirection: 'row' }}>
            <Key label="◀" onPress={() => send('LEFT')} />
            <Key label="OK" onPress={() => send('OK')} accent />
            <Key label="▶" onPress={() => send('RIGHT')} />
          </View>
          <Key label="▼" onPress={() => send('DOWN')} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center' }}>
          <Key wide label="Geri" onPress={() => send('BACK')} /><Key wide label="Ana sayfa" onPress={() => send('HOME')} /><Key wide label="Giriş" onPress={() => send('INPUT')} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 10 }}>
          <View style={{ alignItems: 'center' }}><Dim size={11}>Ses</Dim><Key label="＋" onPress={() => send('VOL_UP')} /><Key label="Sus" onPress={() => send('MUTE')} /><Key label="－" onPress={() => send('VOL_DOWN')} /></View>
          <View style={{ alignItems: 'center' }}><Dim size={11}>Kanal</Dim><Key label="＋" onPress={() => send('CH_UP')} /><Key label="" onPress={() => undefined} /><Key label="－" onPress={() => send('CH_DOWN')} /></View>
        </View>
      </GlassCard>

      <GlassCard>
        <H>Touchpad ve klavye</H>
        <View {...pad.panHandlers} style={{ height: 130, borderRadius: 18, backgroundColor: colors.track, marginVertical: 12, alignItems: 'center', justifyContent: 'center' }}>
          <Dim>Parmağınızı sürükleyin · dokunarak tıklayın</Dim>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput value={text} onChangeText={setText} placeholder={t("TV'ye yazı gönder…")} placeholderTextColor={colors.textDim}
            style={{ flex: 1, color: colors.text, backgroundColor: colors.track, borderRadius: 14, paddingHorizontal: 14, height: 46 }} />
          <Button label="Gönder" onPress={() => { run(() => transport.sendText(text)); setText(''); }} />
        </View>
      </GlassCard>

      <GlassCard>
        <H>Kısayollar</H>
        <View style={{ gap: 10, marginTop: 10 }}>
          {/* TV sesini kulaklığa aktarma: iki yol var → (1) TV'nin kendi "Ses çıkışı" menüsü, (2) telefonun BT ayarları. */}
          <Button variant="ghost" label="TV sesini kulaklığa aktar (Bluetooth ayarları)" onPress={() => (Platform.OS === 'android' ? Linking.sendIntent('android.settings.BLUETOOTH_SETTINGS') : Linking.openSettings())} />
          <Button variant="ghost" label="Ekran yansıt" onPress={() => (Platform.OS === 'android' ? Linking.sendIntent('android.settings.CAST_SETTINGS') : Linking.openSettings())} />
        </View>
      </GlassCard>
    </View>
  );
}
