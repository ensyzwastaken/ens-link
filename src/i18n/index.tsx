// =============================================================================
// Çok dilli yapı (TR / EN). Kaynak dil Türkçedir: kodda yazan Türkçe metin ANAHTARDIR.
//  • Dil "tr" ise metin aynen gösterilir.
//  • Dil "en" ise aşağıdaki EN sözlüğünde aranır; bulunamazsa Türkçesi görünür (çökmez).
// Bileşenler RN'in <Text>'i yerine buradaki <Text>'i kullanır → string içerikler otomatik çevrilir.
// Yeni dil eklemek: yeni sözlük + Language tipine ekleme. Yeni metin eklemek: EN'e bir satır.
// =============================================================================
import React from 'react';
import { Text as RNText, type TextProps } from 'react-native';
import { useSettings } from '../state/settings';

export type Lang = 'tr' | 'en';

export function resolveLang(pref: 'system' | Lang): Lang {
  if (pref !== 'system') return pref;
  try { return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('tr') ? 'tr' : 'en'; } catch { return 'tr'; }
}

const EN: Record<string, string> = {
  // genel / ana ekran
  '🔊 Ses açık': '🔊 Sound on', '🔇 Ses kapalı': '🔇 Sound off', '☾ Koyu': '☾ Dark', '☀ Açık': '☀ Light',
  'Yakındaki cihazları bulmak için taramayı başlatın.': 'Start a scan to find nearby devices.',
  'Taramayı durdur': 'Stop scanning', 'Cihazları tara': 'Scan for devices',
  'Temel kontroller': 'Basic controls', 'Cihazı bul (alarm)': 'Find device (alarm)',
  'Bluetooth izni verilmedi': 'Bluetooth permission was not granted',
  // kartlar
  'BAĞLANDI': 'CONNECTED', 'CİHAZ BULUNDU': 'DEVICE DETECTED', 'DEVICE DETECTED': '',
  'Sol pil': 'Left battery', 'Sağ pil': 'Right battery', 'Pil': 'Battery', 'Bağlantı kalitesi': 'Link quality', 'Gecikme (tahmini)': 'Latency (est.)',
  'Uyumlu: Tüm Özellikler Aktif': 'Compatible: All Features Active', 'Bağlantıyı kes': 'Disconnect', 'Bağlanıyor…': 'Connecting…', 'Bağlan': 'Connect',
  'Adsız cihaz': 'Unnamed device', 'Bu cihaz ne olabilir?': 'What could this device be?', 'Tür tahmin edilemedi': "Couldn't guess the type",
  'Kısmi Uyumlu · Temel Bluetooth kontrolleri aktif': 'Partially compatible · Basic Bluetooth controls active',
  'Temel kontrollerle bağlan': 'Connect with basic controls', 'Bu cihazı tanımla / Topluluk kütüphanesine ekle': 'Identify this device / Add to community library',
  'Kulaklık': 'Headphones', 'Hoparlör': 'Speaker', 'Televizyon': 'Television', 'Kumanda': 'Remote', 'IoT Cihazı': 'IoT device', 'Bilinmeyen': 'Unknown',
  'Adında TV ipucu var': 'TV hint in the name', 'Adında kulaklık ipucu var': 'Headphone hint in the name', 'Adında hoparlör ipucu var': 'Speaker hint in the name',
  'Adında kumanda ipucu var': 'Remote hint in the name', 'A2DP Sink servisi': 'A2DP Sink service', 'Handsfree servisi': 'Handsfree service',
  'HID (klavye/kumanda) servisi': 'HID (keyboard/remote) service', 'Immediate Alert servisi': 'Immediate Alert service',
  // EQ ve ses kontrolleri
  'Ekolayzır': 'Equalizer', 'Düz': 'Flat', 'Vokal': 'Vocal', 'Akustik': 'Acoustic', 'Caz': 'Jazz', 'Elektronik': 'Electronic', 'Tiz': 'Treble',
  'Değerler dB cinsindendir (−12 … +12). Cihaz EQ komutunu profilinde tanımlıyorsa donanıma yazılır.': 'Values are in dB (−12 … +12). Written to the hardware if the device profile defines an EQ command.',
  'Gürültü kontrolü': 'Noise control', 'Kapalı': 'Off', 'Şeffaf': 'Ambient',
  'Bu cihaz ANC/Şeffaf mod desteği bildirmiyor.': 'This device does not report ANC/Ambient support.',
  'Oyun modu (düşük gecikme)': 'Game mode (low latency)', 'Gecikme öncelikli': 'Latency priority', 'Ses kalitesi öncelikli (Müzik modu)': 'Sound quality priority (Music mode)',
  'Kulaklığımı bul (alarm çal)': 'Find my headphones (play alarm)', 'Dokunmatik kontroller': 'Touch controls',
  'Çift dokunuş': 'Double tap', 'Üç dokunuş': 'Triple tap', 'Basılı tutma': 'Press and hold',
  'Oynat / Duraklat': 'Play / Pause', 'Sonraki parça': 'Next track', 'Önceki parça': 'Previous track', 'Sesli asistan': 'Voice assistant', 'ANC modu değiştir': 'Switch ANC mode',
  'Değiştirmek için satıra dokunun.': 'Tap a row to change it.',
  // TV
  'Geri': 'Back', 'Ana sayfa': 'Home', 'Giriş': 'Input', 'Ses': 'Volume', 'Sus': 'Mute', 'Kanal': 'Channel',
  'Touchpad ve klavye': 'Touchpad and keyboard', 'Parmağınızı sürükleyin · dokunarak tıklayın': 'Drag your finger · tap to click',
  "TV'ye yazı gönder…": 'Send text to the TV…', 'Gönder': 'Send', 'Kısayollar': 'Shortcuts',
  'TV sesini kulaklığa aktar (Bluetooth ayarları)': 'Send TV audio to headphones (Bluetooth settings)', 'Ekran yansıt': 'Cast screen',
  // yeniden adlandırma
  'Cihazı yeniden adlandır': 'Rename device', 'Adı kaydet': 'Save name',
  'Yeni ad, telefonunuzun Bluetooth listesinde görünmesi için cihazı kapatıp açmanız ya da eşleşmeyi yenilemeniz gerekebilir. Bazı cihazlar adı değiştirmeye izin vermez.':
    "To see the new name in your phone's Bluetooth list you may need to power-cycle the device or re-pair it. Some devices do not allow renaming.",
  // açılış
  'Yakındaki cihazları keşfet': 'Discover nearby devices',
  'ENS link, çevrendeki Bluetooth cihazlarını radar ekranında gösterir ve ne olduklarını tanımaya çalışır.': 'ENS link shows the Bluetooth devices around you on a radar and tries to recognize what they are.',
  'Her markayı tek yerden yönet': 'Manage every brand in one place',
  'Ekolayzır, gürültü engelleme, ad değiştirme ve pil bilgisi. Cihaz destekliyorsa tek uygulamada.': 'Equalizer, noise cancelling, renaming and battery info, in a single app when your device supports it.',
  'Topluluk birlikte geliştirir': 'Built together by the community',
  'ENS link açık kaynaktır. Yeni bir kulaklık veya TV modeli için herkes profil ekleyebilir.': 'ENS link is open source. Anyone can add a profile for a new headphone or TV model.',
  'Başlamak için izin gerekli': 'Permission needed to get started',
  'Cihazları bulup bağlanabilmek için Bluetooth iznine ihtiyacımız var.': 'We need Bluetooth permission to find and connect to devices.',
  'Yakındaki cihazlar (Bluetooth)': 'Nearby devices (Bluetooth)', 'Çevrendeki cihazları taramak ve seçtiğin cihaza bağlanmak için.': 'To scan for devices around you and connect to the one you choose.',
  'Konum (yalnızca Android 11 ve altı)': 'Location (Android 11 and below only)',
  'Android, eski sürümlerde Bluetooth taramasını konum iznine bağlıyor. Konumun toplanmaz ve kullanılmaz.': 'On older versions Android ties Bluetooth scanning to the location permission. Your location is not collected or used.',
  'İzin verilmedi. Telefon ayarlarından açabilir ya da Demo modunda devam edebilirsin.': 'Permission was not granted. You can enable it in your phone settings or continue in Demo mode.',
  'Devam': 'Next', 'Atla': 'Skip', 'İzin isteniyor…': 'Requesting permission…', 'İzin ver ve başla': 'Allow and start', 'Şimdilik atla (Demo modu)': 'Skip for now (Demo mode)',
  // ayarlar
  'Cihazlar': 'Devices', 'Ayarlar': 'Settings', 'Dil': 'Language', 'Sistem': 'System',
  'Ses ve titreşim': 'Sound and haptics', 'Ses efektleri': 'Sound effects', 'Cihaz bulununca ve bağlanınca ses çalar': 'Plays a sound when a device is found or connected',
  'Titreşim': 'Haptics', 'Hafif dokunsal geri bildirim': 'Light tactile feedback', 'Sesi dene': 'Test sound',
  'Görünüm': 'Appearance', 'Koyu': 'Dark', 'Açık': 'Light', 'Geliştirici': 'Developer', 'Demo modu': 'Demo mode',
  'Gerçek donanım olmadan sahte cihazlarla dener. Gerçek taramak için kapatın.': 'Tries fake devices without real hardware. Turn off to scan for real.',
  'Hakkında': 'About', 'Açık kaynak evrensel cihaz kontrol uygulaması': 'Open-source universal device control app',
  "GitHub'da aç": 'Open on GitHub', 'Açılış ekranını tekrar göster': 'Show the welcome screen again',
};

// Sayı/ad içeren (dinamik) metinler için kalıplar.
type Tr = (s: string) => string;
const PATTERNS: [RegExp, (m: RegExpMatchArray, tr: Tr) => string][] = [
  [/^Taranıyor… (\d+) cihaz bulundu$/, (m) => `Scanning… ${m[1]} devices found`],
  [/^(\d+) cihaz bulundu$/, (m) => `${m[1]} devices found`],
  [/^Sinyal: (.+) dBm$/, (m) => `Signal: ${m[1]} dBm`],
  [/^Dayanak: (.+)$/, (m, tr) => `Basis: ${m[1].split(', ').map(tr).join(', ')}`],
  [/^(.+?) m[iıuü]\? (\d+)%$/, (m, tr) => `${tr(m[1])}? ${m[2]}%`],
  [/^(✓ )?Adsız$/, (m) => `${m[1] ?? ''}Unnamed`],
  [/^Hata: (.+)$/, (m) => `Error: ${m[1]}`],
  [/^Bu cihaz profili "(.+)" özelliğini henüz desteklemiyor$/, (m) => `This device profile does not support "${m[1]}" yet`],
  [/^Bu (.+) için özel arayüz yok\. Ad değiştirme ve "bul" gibi standart Bluetooth işlevleri kullanılabilir\.$/,
    (m, tr) => `There is no dedicated interface for this ${tr(m[1][0].toUpperCase() + m[1].slice(1)).toLowerCase()}. Standard Bluetooth functions such as rename and "find" are available.`],
];

export function translate(s: string, lang: Lang): string {
  if (lang === 'tr') return s;
  const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/)!;           // baştaki/sondaki boşlukları koru
  const core = m[2];
  if (!core) return s;
  if (Object.prototype.hasOwnProperty.call(EN, core)) return m[1] + EN[core] + m[3];
  const tr: Tr = (x) => translate(x, lang);
  for (const [re, fn] of PATTERNS) { const r = core.match(re); if (r) return m[1] + fn(r, tr) + m[3]; }
  return s;                                              // çeviri yoksa Türkçesi görünür
}

export const useLang = (): Lang => resolveLang(useSettings().language);
export const useT = () => { const lang = useLang(); return (s: string) => translate(s, lang); };

const walk = (n: React.ReactNode, lang: Lang): React.ReactNode =>
  typeof n === 'string' ? translate(n, lang) : Array.isArray(n) ? n.map((c) => walk(c, lang)) : n;

/** RN <Text> yerine kullan: string çocukları otomatik çevirir, diğer her şey aynıdır. */
export function Text({ children, ...rest }: TextProps) {
  const lang = useLang();
  return <RNText {...rest}>{walk(children, lang)}</RNText>;
}
