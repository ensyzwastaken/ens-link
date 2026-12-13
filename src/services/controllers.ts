// =============================================================================
// DeviceController: UI'nın cihazla konuştuğu TEK arayüz. UI, cihazın BLE mi Wi-Fi mı
// konuştuğunu bilmez. Uygulamalar: GattController (gerçek), DemoController (prototip).
// Profil `protocol.commands` içinde komut tanımlamıyorsa NotSupportedError fırlatılır.
// =============================================================================
import type { Battery, Found } from '../core/types';
import { BleService, NotSupportedError } from './ble/BleService';

export type AncMode = 'off' | 'anc' | 'ambient';
export type LatencyMode = 'music' | 'game';

export interface DeviceController {
  readBattery(): Promise<Battery>;
  rename(name: string): Promise<void>;
  findMe(): Promise<void>;
  setEq(gains: number[]): Promise<void>;
  setAnc(mode: AncMode): Promise<void>;
  setLatency(mode: LatencyMode): Promise<void>;
  setTouchAction(gesture: string, action: string): Promise<void>;
}

const signedHex = (g: number) => (Math.round(g * 2) & 0xff).toString(16).padStart(2, '0'); // 0.5 dB adım, işaretli bayt

export class GattController implements DeviceController {
  constructor(private ble: BleService, private found: Found) {}
  private get id() { return this.found.device.id; }
  private get cmds() { return this.found.recognition.status === 'recognized' ? this.found.recognition.profile.protocol?.commands ?? {} : {}; }
  private async send(key: string, hex?: string) {
    const c = this.cmds[key]; if (!c) throw new NotSupportedError(key);
    await this.ble.writeCommand(this.id, c, hex);
  }
  async readBattery() { return { left: await this.ble.readBattery(this.id), right: null }; } // L/R ayrımı vendor protokolü ister
  async rename(name: string) { await this.ble.renameGatt(this.id, name); }
  async findMe() { await this.ble.findMe(this.id); }
  setEq(gains: number[]) { return this.send('eq.apply', this.cmds['eq.apply']?.hex.replace('{gains}', gains.map(signedHex).join(''))); }
  setAnc(m: AncMode) { return this.send(m === 'off' ? 'anc.off' : m === 'anc' ? 'anc.on' : 'anc.ambient'); }
  setLatency(m: LatencyMode) { return this.send(`latency.${m}`); }
  async setTouchAction(): Promise<void> { throw new NotSupportedError('touch'); }
}

/** Prototip: komutları konsola yazar, hep başarılı döner. */
export class DemoController implements DeviceController {
  async readBattery() { return { left: 82, right: 76 }; }
  async rename(n: string) { console.log('[demo] rename →', n); }
  async findMe() { console.log('[demo] findMe'); }
  async setEq(g: number[]) { console.log('[demo] eq', g.join(',')); }
  async setAnc(m: AncMode) { console.log('[demo] anc', m); }
  async setLatency(m: LatencyMode) { console.log('[demo] latency', m); }
  async setTouchAction(g: string, a: string) { console.log('[demo] touch', g, a); }
}

export { NotSupportedError };
