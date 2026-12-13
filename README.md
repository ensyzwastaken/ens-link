# ENS link
Her marka kulaklık, hoparlör ve TV için açık kaynak evrensel kontrol merkezi. Mimari: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Kurulum
```bash
npx create-expo-app ens-link --template blank-typescript   # sonra bu depodaki dosyaları üzerine kopyala
cd ens-link
npx expo install react-native-reanimated react-native-svg expo-blur expo-linear-gradient expo-haptics expo-audio expo-status-bar react-native-safe-area-context
npm i react-native-ble-plx buffer
npx expo prebuild
npx expo run:android   # veya run:ios (gerçek cihaz önerilir; BLE simülatörde çalışmaz)
```
Uygulama **Demo modu** açık başlar: donanım olmadan radar, kartlar, EQ ve kumandayı dener. Gerçek tarama için kapat.
Not: `expo-audio` ve diğer paketlerin API'si SDK sürümüne göre değişebilir; `npx expo install` uyumlu sürümü seçer.

## APK
Depoyu GitHub'a `main` dalına push et → Actions sekmesi → "Build APK" → Artifacts → `ens-link-apk`.
`git tag v0.1.0 && git push --tags` yaparsan APK Releases sayfasına da eklenir.
Gerekenler: `package-lock.json` depoda olmalı. Bu APK test amaçlı (debug anahtarıyla imzalı); Play Store için kendi imza anahtarını ekle.
Ek paket: `npx expo install @react-native-async-storage/async-storage`

## Katkı
Bkz. [CONTRIBUTING.md](CONTRIBUTING.md). `src/config.ts` içindeki `REPO_URL` değerini kendi depona göre değiştir.
