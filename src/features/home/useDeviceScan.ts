// =============================================================================
// useDeviceScan — tarama yaşam döngüsü + tanıma + ses efekti tetikleme (iş mantığı burada, UI'da değil).
//   start() → Scanner(BLE|Demo) → throttle → recognize() → state
//   Yeni cihaz görüldüğünde: sfx.play('discover');  bağlanınca: sfx.play('connect')
// =============================================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import { recognize } from '../../core/recognition/DeviceRecognitionEngine';
import type { Battery, Found, ScannedDevice } from '../../core/types';
import { BleService, type Scanner } from '../../services/ble/BleService';
import { DemoScanner } from '../../services/ble/DemoScanner';
import { DemoController, GattController, type DeviceController } from '../../services/controllers';
import { sfx } from '../../services/fx/SoundFx';
import { useSettings } from '../../state/settings';

export interface Connected { found: Found; battery: Battery; controller: DeviceController }
const SCAN_TIMEOUT_MS = 30_000;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function useDeviceScan() {
  const { soundEnabled, hapticEnabled, demoMode } = useSettings();
  const [scanning, setScanning] = useState(false);
  const [found, setFound] = useState<Record<string, Found>>({});
  const [connecting, setConnecting] = useState<string | null>(null);
  const [connected, setConnected] = useState<Connected | null>(null);
  const [error, setError] = useState<string | null>(null);

  const bleRef = useRef<BleService | null>(null);           // BleManager'ı yalnızca gerçek modda oluştur
  const scannerRef = useRef<Scanner | null>(null);
  const buffer = useRef(new Map<string, ScannedDevice>());  // allowDuplicates seli → 500 ms'de bir toplu state güncellemesi
  const seen = useRef(new Set<string>());
  const flushTimer = useRef<ReturnType<typeof setInterval>>();
  const stopTimer = useRef<ReturnType<typeof setTimeout>>();
  const getBle = () => (bleRef.current ??= new BleService());

  const flush = useCallback(() => {
    if (!buffer.current.size) return;
    const batch = [...buffer.current.values()]; buffer.current.clear();
    setFound((prev) => {
      const next = { ...prev };
      for (const d of batch) {
        const old = next[d.id];
        const recognition = old && old.device.name === d.name ? old.recognition : recognize(d); // ad değişirse yeniden tanı
        next[d.id] = { device: d, recognition };
        if (!seen.current.has(d.id) && (d.name || recognition.status === 'recognized')) { // adsız gürültüde ses çalma
          seen.current.add(d.id);
          sfx.play('discover', { sound: soundEnabled, haptic: hapticEnabled });                                  // ← SES + HAPTİK TETİKLEYİCİ
        }
      }
      return next;
    });
  }, [soundEnabled, hapticEnabled]);

  const stop = useCallback(() => {
    scannerRef.current?.stop(); clearInterval(flushTimer.current); clearTimeout(stopTimer.current); setScanning(false);
  }, []);

  const start = useCallback(async () => {
    setError(null); seen.current.clear(); setFound({});
    const scanner: Scanner = demoMode ? new DemoScanner() : getBle();
    scannerRef.current = scanner;
    try {
      setScanning(true);
      flushTimer.current = setInterval(flush, 500);
      stopTimer.current = setTimeout(stop, SCAN_TIMEOUT_MS);
      await scanner.start((d) => buffer.current.set(d.id, d));
    } catch (e) { setError((e as Error).message); sfx.play('error', { sound: soundEnabled, haptic: hapticEnabled }); stop(); }
  }, [demoMode, flush, stop, soundEnabled, hapticEnabled]);

  const connect = useCallback(async (f: Found) => {
    stop(); setConnecting(f.device.id); setError(null);
    try {
      let controller: DeviceController;
      if (demoMode) { await sleep(900); controller = new DemoController(); }
      else { const ble = getBle(); await ble.connect(f.device.id); controller = new GattController(ble, f); }
      const battery = await controller.readBattery();
      setConnected({ found: f, battery, controller });
      sfx.play('connect', { sound: soundEnabled, haptic: hapticEnabled });                                       // ← BAĞLANTI SESİ
    } catch (e) { setError((e as Error).message); sfx.play('error', { sound: soundEnabled, haptic: hapticEnabled }); }
    finally { setConnecting(null); }
  }, [demoMode, stop, soundEnabled, hapticEnabled]);

  const disconnect = useCallback(async () => {
    if (connected && !demoMode) await getBle().disconnect(connected.found.device.id);
    setConnected(null);
  }, [connected, demoMode]);

  useEffect(() => () => stop(), [stop]);
  return { scanning, found, connecting, connected, error, start, stop, connect, disconnect };
}
