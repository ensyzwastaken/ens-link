// =============================================================================
// Açılış (Onboarding): 3 tanıtım sayfası + 1 izin sayfası.
// "Şimdilik atla" ile izin vermeden Demo moduyla uygulamaya girilebilir; izinler sonra da istenebilir.
// =============================================================================
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text, useLang } from '../../i18n';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { requestBluetoothPermissions } from '../../services/permissions';
import { useTheme } from '../../theme';
import { useSettings } from '../../state/settings';
import { Button, Chip, DeviceIllustration, Dim } from '../../ui/primitives';
import type { DeviceKind } from '../../core/types';

const SLIDES: { kind: DeviceKind; title: string; body: string }[] = [
  { kind: 'unknown', title: 'Yakındaki cihazları keşfet', body: 'ENS link, çevrendeki Bluetooth cihazlarını radar ekranında gösterir ve ne olduklarını tanımaya çalışır.' },
  { kind: 'headphones', title: 'Her markayı tek yerden yönet', body: 'Ekolayzır, gürültü engelleme, ad değiştirme ve pil bilgisi. Cihaz destekliyorsa tek uygulamada.' },
  { kind: 'tv', title: 'Topluluk birlikte geliştirir', body: 'ENS link açık kaynaktır. Yeni bir kulaklık veya TV modeli için herkes profil ekleyebilir.' },
];

function Perm({ title, text }: { title: string; text: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, borderWidth: 1, borderRadius: 18, padding: 14, gap: 4 }}>
      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15 }}>{title}</Text>
      <Dim size={13}>{text}</Dim>
    </View>
  );
}

export default function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const { colors } = useTheme();
  const { setLanguage } = useSettings();
  const lang = useLang();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const ref = useRef<ScrollView>(null);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [denied, setDenied] = useState(false);
  const last = SLIDES.length;                    // son sayfa = izinler

  const goTo = (i: number) => { ref.current?.scrollTo({ x: i * width, animated: true }); setPage(i); };
  const grant = async () => {
    setBusy(true);
    const ok = await requestBluetoothPermissions().catch(() => false);
    setBusy(false);
    if (ok) onDone(); else setDenied(true);      // reddedildiyse açıkla; kullanıcı atlayıp demo ile devam edebilir
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={[colors.bgTop, colors.bgBottom]} style={StyleSheet.absoluteFill} />
      {/* ilk ekranda dil seçimi */}
      <View style={{ position: 'absolute', top: insets.top + 10, right: 20, flexDirection: 'row', zIndex: 5 }}>
        <Chip label="Türkçe" active={lang === 'tr'} onPress={() => setLanguage('tr')} />
        <Chip label="English" active={lang === 'en'} onPress={() => setLanguage('en')} />
      </View>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}>
        {SLIDES.map((s) => (
          <View key={s.title} style={{ width, paddingHorizontal: 32, paddingTop: insets.top + 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 30, fontWeight: '900', color: colors.text, marginBottom: 36 }}>ENS<Text style={{ color: colors.accent }}> link</Text></Text>
            <DeviceIllustration kind={s.kind} size={170} />
            <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, textAlign: 'center', marginTop: 32, marginBottom: 12 }}>{s.title}</Text>
            <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textDim, textAlign: 'center' }}>{s.body}</Text>
          </View>
        ))}
        {/* izin sayfası */}
        <View style={{ width, paddingHorizontal: 32, paddingTop: insets.top + 60 }}>
          <Text style={{ fontSize: 26, fontWeight: '800', color: colors.text, marginBottom: 12 }}>Başlamak için izin gerekli</Text>
          <Dim size={15}>Cihazları bulup bağlanabilmek için Bluetooth iznine ihtiyacımız var.</Dim>
          <View style={{ marginTop: 24, gap: 16 }}>
            <Perm title="Yakındaki cihazlar (Bluetooth)" text="Çevrendeki cihazları taramak ve seçtiğin cihaza bağlanmak için." />
            <Perm title="Konum (yalnızca Android 11 ve altı)" text="Android, eski sürümlerde Bluetooth taramasını konum iznine bağlıyor. Konumun toplanmaz ve kullanılmaz." />
          </View>
          {denied && <Text style={{ color: colors.accent, marginTop: 20, fontWeight: '600' }}>İzin verilmedi. Telefon ayarlarından açabilir ya da Demo modunda devam edebilirsin.</Text>}
        </View>
      </ScrollView>

      {/* alt: noktalar + düğmeler */}
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 20, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 8 }}>
          {Array.from({ length: last + 1 }).map((_, i) => (
            <View key={i} style={{ width: i === page ? 22 : 8, height: 8, borderRadius: 4, marginHorizontal: 3, backgroundColor: i === page ? colors.accent : colors.track }} />
          ))}
        </View>
        {page < last ? (
          <><Button label="Devam" onPress={() => goTo(page + 1)} /><Button variant="ghost" label="Atla" onPress={() => goTo(last)} /></>
        ) : (
          <><Button label={busy ? 'İzin isteniyor…' : 'İzin ver ve başla'} disabled={busy} onPress={grant} />
            <Button variant="ghost" label="Şimdilik atla (Demo modu)" onPress={onDone} /></>
        )}
      </View>
    </View>
  );
}
