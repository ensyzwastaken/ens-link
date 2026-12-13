// Kulaklık / hoparlör kontrolleri: ANC/Ambient, gecikme modu, Kulaklığımı Bul, dokunmatik özelleştirme.
// Her kontrol profilin `capabilities` alanına göre gösterilir/devre dışı bırakılır (dinamik arayüz).
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '../../../i18n';
import type { DeviceProfile } from '../../../core/types';
import type { AncMode, DeviceController, LatencyMode } from '../../../services/controllers';
import { useTheme } from '../../../theme';
import { Button, Dim, GlassCard, H, Segmented, ToggleRow } from '../../../ui/primitives';
import { EqualizerPanel, EQ_PRESETS } from './EqualizerPanel';

const ACTIONS = ['Oynat / Duraklat', 'Sonraki parça', 'Önceki parça', 'Sesli asistan', 'ANC modu değiştir'];

export function AudioControls({ profile, controller, run }: {
  profile: DeviceProfile | null; controller: DeviceController; run: (fn: () => Promise<unknown>) => void;
}) {
  const { colors } = useTheme();
  const cap = profile?.capabilities ?? {};
  const [gains, setGains] = useState<number[]>(EQ_PRESETS['Düz']);
  const [anc, setAnc] = useState<AncMode>('off');
  const [game, setGame] = useState(false);
  const [touch, setTouch] = useState<Record<string, number>>({ 'Çift dokunuş': 0, 'Üç dokunuş': 1, 'Basılı tutma': 3 });

  return (
    <View style={{ gap: 16 }}>
      <EqualizerPanel gains={gains} onChange={(g) => { setGains(g); run(() => controller.setEq(g)); }} />

      <GlassCard>
        <H>Gürültü kontrolü</H>
        <View style={{ marginTop: 10 }}>
          <Segmented<AncMode> value={anc} onChange={(m) => { setAnc(m); run(() => controller.setAnc(m)); }}
            options={[{ key: 'off', label: 'Kapalı' }, { key: 'anc', label: 'ANC', disabled: !cap.anc }, { key: 'ambient', label: 'Şeffaf', disabled: !cap.ambient }]} />
        </View>
        {!cap.anc && <Dim size={12}>Bu cihaz ANC/Şeffaf mod desteği bildirmiyor.</Dim>}
      </GlassCard>

      <GlassCard>
        <ToggleRow label="Oyun modu (düşük gecikme)" hint={game ? 'Gecikme öncelikli' : 'Ses kalitesi öncelikli (Müzik modu)'} value={game}
          onChange={(v) => { setGame(v); run(() => controller.setLatency((v ? 'game' : 'music') as LatencyMode)); }} />
        <View style={{ height: 14 }} />
        <Button label="Kulaklığımı bul (alarm çal)" variant="ghost" onPress={() => run(() => controller.findMe())} />
      </GlassCard>

      <GlassCard>
        <H>Dokunmatik kontroller</H>
        <View style={{ marginTop: 8 }}>
          {Object.entries(touch).map(([gesture, idx]) => (
            <Pressable key={gesture} onPress={() => { const n = (idx + 1) % ACTIONS.length; setTouch({ ...touch, [gesture]: n }); run(() => controller.setTouchAction(gesture, ACTIONS[n])); }}
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.track }}>
              <Text style={{ color: colors.text, fontWeight: '600' }}>{gesture}</Text>
              <Text style={{ color: colors.accent, fontWeight: '700' }}>{ACTIONS[idx]}</Text>
            </Pressable>
          ))}
        </View>
        <Dim size={11}>Değiştirmek için satıra dokunun.</Dim>
      </GlassCard>
    </View>
  );
}
