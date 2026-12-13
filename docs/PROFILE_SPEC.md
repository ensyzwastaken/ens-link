# Topluluk Cihaz Profili (JSON) — v1

Dosya: `src/profiles/community/<marka>-<model>.json`  ·  Tipler: `src/core/types.ts → DeviceProfile`

| Alan | Zorunlu | Açıklama |
|---|---|---|
| `schemaVersion` | ✓ | Şimdilik `1` |
| `id`, `brand`, `model`, `kind` | ✓ | `kind`: headphones · speaker · tv · remote · iot |
| `match.namePatterns` | ✓* | Reklam adına uygulanan RegExp (büyük/küçük harf duyarsız). *En az bir `match` alanı şart |
| `match.manufacturerIds` | | Bluetooth SIG company ID (ondalık) |
| `match.serviceUuids` | | 16-bit kısa UUID (`"110b"`) |
| `capabilities` | ✓ | `eq, anc, ambient, gameMode, dualBattery, rename, findMe, touchControls, remote` |
| `estimatedLatencyMs` | | `{music, game}` — tahmini |
| `protocol.status` | | `experimental` (varsayılan) veya `verified` (en az 2 bağımsız kişi test etti) |
| `protocol.commands` | | Anahtarlar: `anc.on/off/ambient`, `latency.game/music`, `eq.apply` (`{gains}` = işaretli bayt, 0.5 dB adım) |

Tanıma puanı: ad eşleşmesi 0.60 + üretici ID 0.25 + servis UUID 0.15; **≥ 0.60 → "tanındı"**.
PR kontrol listesi: kendi cihazında test ettin · komutların kaynağını yaz · telifli görsel/logo ekleme.
