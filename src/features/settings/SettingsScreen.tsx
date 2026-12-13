// Ayarlar sekmesi: dil, ses/titreşim, görünüm, demo modu, hakkında. Değişiklikler anında uygulanır ve kaydedilir.
import React from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_VERSION, REPO_URL } from '../../config';
import { Text } from '../../i18n';
import { sfx } from '../../services/fx/SoundFx';
import { useSettings, type Language, type ThemePref } from '../../state/settings';
import { useTheme } from '../../theme';
import { Button, Dim, GlassCard, H, Segmented, ToggleRow } from '../../ui/primitives';

export default function SettingsScreen({ onReplayOnboarding }: { onReplayOnboarding: () => void }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useSettings();
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100, gap: 16 }}>
        <Text style={{ fontSize: 28, fontWeight: '900', color: colors.text }}>Ayarlar</Text>

        <GlassCard>
          <H>Dil</H>
          <View style={{ marginTop: 12 }}>
            <Segmented<Language> value={s.language} onChange={s.setLanguage}
              options={[{ key: 'system', label: 'Sistem' }, { key: 'tr', label: 'Türkçe' }, { key: 'en', label: 'English' }]} />
          </View>
        </GlassCard>

        <GlassCard>
          <H>Ses ve titreşim</H>
          <View style={{ gap: 16, marginTop: 14 }}>
            <ToggleRow label="Ses efektleri" hint="Cihaz bulununca ve bağlanınca ses çalar" value={s.soundEnabled} onChange={s.setSoundEnabled} />
            <ToggleRow label="Titreşim" hint="Hafif dokunsal geri bildirim" value={s.hapticEnabled} onChange={s.setHapticEnabled} />
            <Button variant="ghost" label="Sesi dene" onPress={() => sfx.play('connect', { sound: s.soundEnabled, haptic: s.hapticEnabled })} />
          </View>
        </GlassCard>

        <GlassCard>
          <H>Görünüm</H>
          <View style={{ marginTop: 12 }}>
            <Segmented<ThemePref> value={s.themePref} onChange={s.setThemePref}
              options={[{ key: 'system', label: 'Sistem' }, { key: 'dark', label: 'Koyu' }, { key: 'light', label: 'Açık' }]} />
          </View>
        </GlassCard>

        <GlassCard>
          <H>Geliştirici</H>
          <View style={{ marginTop: 14 }}>
            <ToggleRow label="Demo modu" hint="Gerçek donanım olmadan sahte cihazlarla dener. Gerçek taramak için kapatın." value={s.demoMode} onChange={s.setDemoMode} />
          </View>
        </GlassCard>

        <GlassCard>
          <H>Hakkında</H>
          <Dim>{`ENS link v${APP_VERSION}`}</Dim>
          <Dim>Açık kaynak evrensel cihaz kontrol uygulaması</Dim>
          <View style={{ gap: 10, marginTop: 14 }}>
            <Button variant="ghost" label="GitHub'da aç" onPress={() => Linking.openURL(REPO_URL)} />
            <Button variant="ghost" label="Açılış ekranını tekrar göster" onPress={onReplayOnboarding} />
          </View>
        </GlassCard>
      </ScrollView>
    </View>
  );
}
