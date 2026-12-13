// =============================================================================
// BLE katmanı — react-native-ble-plx sarmalayıcısı.
// ÖNEMLİ SINIRLAR (docs/ARCHITECTURE.md'ye bakın):
//  • ble-plx yalnızca BLE (GATT) konuşur; klasik Bluetooth (A2DP/SPP/RFCOMM) için ayrı native modül gerekir.
//  • Cihaz adı yazma (GATT 0x1800/0x2A00) yalnızca cihaz yazılabilir bıraktıysa çalışır.
// =============================================================================
import { BleManager, type Device } from 'react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';
import { Buffer } from 'buffer';
import type { GattCommand, ScannedDevice } from '../../core/types';

/** Hem gerçek BLE hem de demo tarayıcı bu arayüzü uygular → UI fark etmez. */
export interface Scanner {
  start(onDevice: (d: ScannedDevice) => void): Promise<void>;
  stop(): void;
}

export class NotSupportedError extends Error {
  constructor(what: string) { super(`Bu cihaz profili "${what}" özelliğini henüz desteklemiyor`); }
}

const full = (u: string) => (u.length <= 8 ? `0000${u.padStart(4, '0')}-0000-1000-8000-00805f9b34fb` : u);

export class BleService implements Scanner {
  private manager = new BleManager();

  private async ensurePermissions() {
    if (Platform.OS !== 'android') return;
    const P = PermissionsAndroid.PERMISSIONS;
    const req = Platform.Version >= 31 ? [P.BLUETOOTH_SCAN, P.BLUETOOTH_CONNECT] : [P.ACCESS_FINE_LOCATION];
    const res = await PermissionsAndroid.requestMultiple(req);
    if (!Object.values(res).every((v) => v === 'granted')) throw new Error('Bluetooth izni verilmedi');
  }

  private waitPoweredOn() {
    return new Promise<void>((resolve, reject) => {
      const sub = this.manager.onStateChange((s) => {
        if (s === 'PoweredOn') { sub.remove(); resolve(); }
        else if (s === 'Unauthorized' || s === 'Unsupported') { sub.remove(); reject(new Error(`Bluetooth: ${s}`)); }
      }, true);
    });
  }

  async start(onDevice: (d: ScannedDevice) => void) {
    await this.ensurePermissions();
    await this.waitPoweredOn();
    // allowDuplicates:true → RSSI güncellemeleri gelir (radar mesafesi canlı kalır). UI tarafında throttle edilir.
    this.manager.startDeviceScan(null, { allowDuplicates: true }, (err, d) => {
      if (err || !d) return;
      onDevice(toScanned(d));
    });
  }
  stop() { this.manager.stopDeviceScan(); }

  async connect(id: string) {
    const d = await this.manager.connectToDevice(id, { timeout: 10000 });
    await d.discoverAllServicesAndCharacteristics();
    return d;
  }
  disconnect(id: string) { return this.manager.cancelDeviceConnection(id).catch(() => undefined); }

  /** Standart Battery Service (0x180F / 0x2A19). Yoksa null. */
  async readBattery(id: string): Promise<number | null> {
    try {
      const c = await this.manager.readCharacteristicForDevice(id, full('180f'), full('2a19'));
      return c.value ? Buffer.from(c.value, 'base64')[0] : null;
    } catch { return null; }
  }

  /** Standart Generic Access → Device Name (0x1800 / 0x2A00) yazımı. */
  renameGatt(id: string, name: string) {
    return this.manager.writeCharacteristicWithResponseForDevice(id, full('1800'), full('2a00'), Buffer.from(name, 'utf8').toString('base64'));
  }

  /** "Kulaklığımı bul": standart Immediate Alert (0x1802 / 0x2A06), 0x02 = yüksek alarm. */
  findMe(id: string) {
    return this.manager.writeCharacteristicWithoutResponseForDevice(id, full('1802'), full('2a06'), Buffer.from([0x02]).toString('base64'));
  }

  /** Profil tabanlı vendor komutu (hex → base64 → GATT write). */
  writeCommand(id: string, cmd: GattCommand, hex = cmd.hex) {
    const b64 = Buffer.from(hex, 'hex').toString('base64');
    return cmd.withResponse === false
      ? this.manager.writeCharacteristicWithoutResponseForDevice(id, full(cmd.service), full(cmd.characteristic), b64)
      : this.manager.writeCharacteristicWithResponseForDevice(id, full(cmd.service), full(cmd.characteristic), b64);
  }
}

function toScanned(d: Device): ScannedDevice {
  let manufacturerId: number | null = null;
  if (d.manufacturerData) { const b = Buffer.from(d.manufacturerData, 'base64'); if (b.length >= 2) manufacturerId = b.readUInt16LE(0); }
  return { id: d.id, name: d.name ?? d.localName ?? null, rssi: d.rssi, serviceUUIDs: d.serviceUUIDs ?? [], manufacturerId, lastSeen: Date.now() };
}
