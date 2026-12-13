// =============================================================================
// ENS link — Çekirdek tipler. UI'dan ve BLE kütüphanesinden BAĞIMSIZDIR.
// Tüm modüller (recognition, services, features) bu sözleşmeyi paylaşır.
// =============================================================================

export type DeviceKind = 'headphones' | 'speaker' | 'tv' | 'remote' | 'iot' | 'unknown';

/** Taramadan gelen ham cihaz (kütüphane nesnesi değil, sade veri). */
export interface ScannedDevice {
  id: string;                    // Android: MAC, iOS: CoreBluetooth UUID
  name: string | null;
  rssi: number | null;
  serviceUUIDs: string[];        // reklam (advertisement) paketindeki servis UUID'leri
  manufacturerId: number | null; // Bluetooth SIG company identifier
  lastSeen: number;
}

/** GATT'a yazılacak tek bir vendor komutu (topluluk profillerinde tanımlanır). */
export interface GattCommand {
  service: string;               // kısa (180f) veya tam UUID
  characteristic: string;
  hex: string;                   // örn "AA0301"; EQ için "{gains}" yer tutucusu kullanılabilir
  withResponse?: boolean;
}

export type RemoteKind = 'ble-hid' | 'samsung-tizen' | 'lg-webos' | 'androidtv' | 'roku' | 'ir';

/** Topluluk Cihaz Profili (JSON). Şema: docs/PROFILE_SPEC.md */
export interface DeviceProfile {
  schemaVersion: 1;
  id: string;                    // "jbl-tune-510bt"
  brand: string;
  model: string;
  kind: DeviceKind;
  match: {
    namePatterns?: string[];     // RegExp kaynakları (büyük/küçük harf duyarsız)
    manufacturerIds?: number[];
    serviceUuids?: string[];     // kısa 16-bit hex ("110b")
  };
  capabilities: {
    eq?: boolean; anc?: boolean; ambient?: boolean; gameMode?: boolean;
    dualBattery?: boolean; rename?: boolean; findMe?: boolean; touchControls?: boolean;
    remote?: RemoteKind;
  };
  estimatedLatencyMs?: { music: number; game: number };
  protocol?: {
    transport: 'gatt' | 'rfcomm' | 'wifi';
    status: 'verified' | 'experimental';
    commands?: Record<string, GattCommand>; // "anc.on", "anc.off", "anc.ambient", "latency.game", "eq.apply"...
  };
  maintainers?: string[];
}

export type Recognition =
  | { status: 'recognized'; profile: DeviceProfile; confidence: number }
  | { status: 'unknown'; guesses: { kind: DeviceKind; score: number }[]; reasons: string[] };

export interface Found { device: ScannedDevice; recognition: Recognition }

export interface Battery { left: number | null; right: number | null } // tek hücreli cihazlarda yalnız left
