// Metro dinamik require desteklemez; bu yüzden profiller burada STATİK kaydedilir.
// Yeni profil = JSON dosyası + aşağıya 1 satır import (ya da build-time script: scripts/build-profiles.ts).
import jbl from './community/jbl-tune-510bt.json';
import samsung from './community/samsung-tu8000.json';
import example from './community/generic-anc-headphones.json';
import type { DeviceProfile } from '../core/types';

export const PROFILES = [jbl, samsung, example] as unknown as DeviceProfile[];
