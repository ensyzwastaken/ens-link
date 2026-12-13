// =============================================================================
// Device Recognition Engine
// Girdi : ScannedDevice (ad, servis UUID'leri, üretici ID'si)
// Çıktı : Recognition
//   - recognized : bir topluluk profiliyle yeterince eşleşti  → "CİHAZ BULUNDU" (Durum A)
//   - unknown    : eşleşme yok → sınıf/servis/ad ipuçlarından TÜR TAHMİNİ (Durum B)
// Saf fonksiyonlardır: test etmesi kolay, UI'dan bağımsız.
// =============================================================================
import { PROFILES } from '../../profiles';
import type { DeviceKind, DeviceProfile, Recognition, ScannedDevice } from '../types';

const BT_BASE = '-0000-1000-8000-00805f9b34fb';
/** "0000110b-0000-1000-8000-00805f9b34fb" → "110b" */
export const shortUuid = (u: string) => {
  const l = u.toLowerCase();
  return l.startsWith('0000') && l.endsWith(BT_BASE) ? l.slice(4, 8) : l;
};

const RECOGNIZE_THRESHOLD = 0.6;

function scoreProfile(d: ScannedDevice, p: DeviceProfile): number {
  let s = 0;
  const name = d.name ?? '';
  if (p.match.namePatterns?.some((src) => new RegExp(src, 'i').test(name))) s += 0.6;     // en güçlü sinyal
  if (d.manufacturerId != null && p.match.manufacturerIds?.includes(d.manufacturerId)) s += 0.25;
  const short = d.serviceUUIDs.map(shortUuid);
  if (p.match.serviceUuids?.some((u) => short.includes(u.toLowerCase()))) s += 0.15;
  return Math.min(s, 1);
}

// --- Durum B için sezgisel ipuçları -----------------------------------------
const NAME_HINTS: [RegExp, DeviceKind, number, string][] = [
  [/\btv\b|bravia|tizen|webos|roku|vizio|televizyon/i, 'tv', 0.7, 'Adında TV ipucu var'],
  [/buds|pods|headphone|headset|earbud|wh-|wf-|tune|kulakl/i, 'headphones', 0.6, 'Adında kulaklık ipucu var'],
  [/speaker|boom|flip|charge|soundbar|hoparl|party/i, 'speaker', 0.6, 'Adında hoparlör ipucu var'],
  [/remote|kumanda|controller/i, 'remote', 0.6, 'Adında kumanda ipucu var'],
];
const SERVICE_HINTS: Record<string, [DeviceKind, number, string][]> = {
  '110b': [['headphones', 0.35, 'A2DP Sink servisi'], ['speaker', 0.35, 'A2DP Sink servisi']],
  '111e': [['headphones', 0.3, 'Handsfree servisi']],
  '1812': [['remote', 0.5, 'HID (klavye/kumanda) servisi']],
  '1802': [['iot', 0.1, 'Immediate Alert servisi']],
};

function guessKind(d: ScannedDevice) {
  const acc = new Map<DeviceKind, number>();
  const reasons: string[] = [];
  const add = (k: DeviceKind, v: number) => acc.set(k, (acc.get(k) ?? 0) + v);

  for (const [re, kind, w, why] of NAME_HINTS) if (d.name && re.test(d.name)) { add(kind, w); reasons.push(why); }
  for (const u of d.serviceUUIDs.map(shortUuid))
    for (const [kind, w, why] of SERVICE_HINTS[u] ?? []) { add(kind, w); reasons.push(why); }

  const guesses = [...acc.entries()].map(([kind, score]) => ({ kind, score: Math.min(score, 1) }))
    .sort((a, b) => b.score - a.score).slice(0, 3);
  return { guesses: guesses.length ? guesses : [{ kind: 'unknown' as DeviceKind, score: 0 }], reasons };
}

export function recognize(d: ScannedDevice, profiles: DeviceProfile[] = PROFILES): Recognition {
  let best: { p: DeviceProfile; s: number } | null = null;
  for (const p of profiles) {
    const s = scoreProfile(d, p);
    if (!best || s > best.s) best = { p, s };
  }
  if (best && best.s >= RECOGNIZE_THRESHOLD) return { status: 'recognized', profile: best.p, confidence: best.s };
  return { status: 'unknown', ...guessKind(d) };
}
