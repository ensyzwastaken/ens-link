# Katkı Rehberi
Yeni cihaz eklemenin en kolay yolu bir **profil JSON'u** yazmaktır (kod bilmek gerekmez).

1. `src/profiles/community/<marka>-<model>.json` dosyasını `docs/PROFILE_SPEC.md`'ye göre oluştur.
2. `src/profiles/index.ts` içine import satırını ekle.
3. Profili **kendi cihazında** test et. Kaynağı (kendi denemen / resmi belge) PR açıklamasına yaz.
4. `protocol.status` değerini `experimental` bırak; en az 2 bağımsız kişi doğrulayınca `verified` yapılır.

Kurallar: marka logosu/telifli ürün görseli ekleme · yalnızca sahibi olduğun cihazlarda keşif yap · kişisel veri (MAC adresi vb.) paylaşma.
Kod katkılarında `DeviceController` arayüzünü koru; UI doğrudan BLE/ağ çağırmasın (bkz. docs/ARCHITECTURE.md).
