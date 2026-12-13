# ENS link — Mimari ve Yol Haritası

> Amaç: Markaya bağlı olmayan, topluluk profilleriyle genişleyen, açık kaynak evrensel cihaz kontrol merkezi.

## 1. Framework kararı: React Native (TypeScript) + Expo Dev Client

| Kriter | React Native + ble-plx | Flutter + flutter_blue_plus |
|---|---|---|
| Açık kaynak katkı eşiği | Çok düşük (JS/TS, geniş geliştirici havuzu) | Orta (Dart) |
| BLE olgunluğu | ble-plx: olgun, arka plan/restore desteği | flutter_blue_plus: olgun |
| Klasik BT (A2DP/RFCOMM) | Özel native modül gerekir | Özel plugin gerekir |
| Animasyon/cam efekti | Reanimated + expo-blur | Çok güçlü (Skia/Impeller) |
| Karar | **Seçildi** — topluluk profili katkıcıları çoğunlukla web/JS tabanlı | İyi alternatif |

Expo **Dev Client** (Expo Go değil) kullanılır: ble-plx native kod içerir.

Kütüphaneler: `react-native-ble-plx`, `expo-audio` (ses efekti; alternatif `react-native-sound`), `expo-haptics`,
`react-native-reanimated`, `react-native-svg`, `expo-blur`, `expo-linear-gradient`, `react-native-safe-area-context`, `buffer`.

## 2. Katmanlı mimari (UI → hook → controller → transport)

```
UI (features/*)  ──►  hook (useDeviceScan)  ──►  DeviceController  ──►  Transport (BLE GATT | Wi-Fi | RFCOMM | IR)
                              │                         ▲
                              ▼                         │ komut haritası
                  DeviceRecognitionEngine ──► DeviceProfile (JSON, topluluk)
```
Kural: UI hiçbir zaman BLE/ağ API'si çağırmaz; yalnızca `DeviceController` arayüzünü bilir.
Böylece yeni marka = yeni profil/controller, UI değişmez.

## 3. Klasör yapısı (GitHub standardı)

```
ens-link/
├─ App.tsx · app.json · babel.config.js · tsconfig.json
├─ assets/sounds/            discover.wav · connect.wav · error.wav
├─ docs/                     ARCHITECTURE.md · PROFILE_SPEC.md
├─ src/
│  ├─ core/                  types.ts · recognition/DeviceRecognitionEngine.ts (saf, testlenebilir)
│  ├─ profiles/              index.ts · community/*.json   ← topluluk katkı noktası
│  ├─ services/
│  │   ├─ ble/               BleService.ts · DemoScanner.ts
│  │   ├─ fx/                SoundFx.ts (ses + haptik)
│  │   ├─ controllers.ts     DeviceController arayüzü + Gatt/Demo uygulamaları
│  │   └─ remote/            (sonraki aşama) samsung-tizen.ts · lg-webos.ts · androidtv.ts · roku.ts
│  ├─ features/home/         HomeScreen.tsx · useDeviceScan.ts · components/*
│  ├─ state/ · theme/ · ui/  ayarlar · tema · ortak bileşenler
├─ scripts/                  (sonraki) validate-profiles.ts — JSON şema doğrulaması (CI)
├─ .github/                  workflows/ci.yml · ISSUE_TEMPLATE/new-device.md · PULL_REQUEST_TEMPLATE.md
└─ LICENSE (GPL-3.0 veya Apache-2.0) · CONTRIBUTING.md · CODE_OF_CONDUCT.md
```
Lisans notu: marka sahiplerinin protokollerini tersine mühendislikle keşfeden profiller için hukuki riski
`CONTRIBUTING.md`'de açıkla (birlikte çalışabilirlik, yalnızca kendi cihazın, marka logosu/ürün görseli yok).

## 4. Platform gerçekleri (tasarımı belirleyen kısıtlar)

1. **Klasik Bluetooth vs BLE:** Çoğu kulaklık/hoparlör ses için *klasik* BT (A2DP) kullanır ve BLE'de yalnızca
   reklam/GATT sunar. ble-plx klasik cihazları taramaz. Telefona zaten eşlenmiş cihazlar iOS'ta uygulamaya listelenmez;
   Android'de `BluetoothAdapter.getBondedDevices` için küçük bir native modül gerekir.
2. **ANC / EQ / dokunmatik ayarları vendor protokolüdür** (JBL, Sony, Bose... her biri kapalı ve farklı; genelde
   RFCOMM/SPP veya özel GATT). Bu yüzden `protocol.commands` profilde tanımlanır; yoksa UI özelliği devre dışı bırakır.
   `experimental` profiller sahada doğrulanana kadar `verified` yapılmaz.
3. **Cihaz adı:** Standart yol GATT 0x2A00 yazımıdır; birçok cihaz salt-okunur bırakır. iOS'ta başka cihazın
   *eşleşme takma adı* değiştirilemez. UI bunu açıkça belirtir.
4. **TV kontrolü Bluetooth'la yapılmaz:** Samsung/LG/Android TV/Roku Wi-Fi API'leri kullanır (aynı ağda keşif: mDNS/SSDP).
   BT yalnızca BLE-HID kumandalar içindir. Bu yüzden `RemoteTransport` soyutlaması vardır.
5. **Gecikme:** Gerçek A2DP gecikmesi uygulamadan ölçülemez; profildeki `estimatedLatencyMs` "tahmini" etiketiyle gösterilir.
6. **Arka planda tarama:** Android → foreground service + kalıcı bildirim; iOS → `bluetooth-central` modu, arka planda
   yalnızca **servis UUID filtreli** tarama ve state restoration. "Menzile girince ses" özelliği bu yüzden
   bilinen servis UUID'leriyle sınırlıdır; bunu ayarlarda açıkla.
7. **Yazılım EQ:** Üçüncü taraf kulaklığın sesini telefon uygulaması genel olarak EQ'layamaz; EQ ya cihaza komutla ya da
   kendi çalar/ses oturumumuzda (sonraki aşama) uygulanır.

## 5. Aşamalar

| Aşama | Kapsam |
|---|---|
| 0 (bu depo) | İskelet, tema, radar, tanıma motoru, sahte tarayıcı, ses+haptik, kartlar, EQ/ANC/kumanda UI, ad değiştirme (GATT) |
| 1 | Gerçek donanımda test; kalıcı ayarlar; profil JSON şema doğrulama + CI; Android bonded cihaz modülü |
| 2 | RFCOMM transport; ilk `verified` profiller; Samsung/LG/Roku/AndroidTV taşıyıcıları + mDNS/SSDP keşfi |
| 3 | Arka plan servisi, widget/bildirim kısayolları, profil mağazası (repo'dan indir), i18n |
