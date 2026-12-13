// Donanımsız prototip için sahte tarayıcı: iki "tanınan", bir "bilinmeyen" cihaz yayar.
import type { ScannedDevice } from '../../core/types';
import type { Scanner } from './BleService';

const FAKES: Omit<ScannedDevice, 'lastSeen' | 'rssi'>[] = [
  { id: 'demo-jbl', name: 'JBL TUNE 510BT', serviceUUIDs: ['0000110b-0000-1000-8000-00805f9b34fb'], manufacturerId: 0x0057 },
  { id: 'demo-tv', name: 'Samsung TU8000 Series', serviceUUIDs: [], manufacturerId: null },
  { id: 'demo-unknown', name: 'BT_Device_X92', serviceUUIDs: ['0000110b-0000-1000-8000-00805f9b34fb'], manufacturerId: null },
  { id: 'demo-anc', name: 'ENS-DEMO ANC', serviceUUIDs: ['0000110b-0000-1000-8000-00805f9b34fb'], manufacturerId: null },
];

export class DemoScanner implements Scanner {
  private timers: ReturnType<typeof setTimeout>[] = [];
  private iv?: ReturnType<typeof setInterval>;
  private base = new Map<string, number>();
  async start(onDevice: (d: ScannedDevice) => void) {
    FAKES.forEach((f, i) => {
      this.base.set(f.id, -45 - i * 12);
      this.timers.push(setTimeout(() => onDevice({ ...f, rssi: this.base.get(f.id)!, lastSeen: Date.now() }), 1200 + i * 1400));
    });
    // RSSI titreşimi → radar noktaları canlı görünür
    this.iv = setInterval(() => FAKES.forEach((f) => onDevice({ ...f, rssi: this.base.get(f.id)! + Math.round(Math.random() * 6 - 3), lastSeen: Date.now() })), 1500);
  }
  stop() { this.timers.forEach(clearTimeout); this.timers = []; if (this.iv) clearInterval(this.iv); }
}
