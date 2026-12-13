// =============================================================================
// Sound FX + Haptik. Modüler: ses motoru değişirse (expo-audio → react-native-sound)
// yalnızca bu dosya değişir. Çağıran taraf sadece sfx.play('discover') der.
// =============================================================================
import { createAudioPlayer, type AudioPlayer } from 'expo-audio'; // SDK sürümüne göre API'yi doğrula
import * as Haptics from 'expo-haptics';

export type FxName = 'discover' | 'connect' | 'error';

const SOURCES: Record<FxName, number> = {
  discover: require('../../../assets/sounds/discover.wav'), // yükselen 2 nota
  connect: require('../../../assets/sounds/connect.wav'),   // 3 notalı arpej
  error: require('../../../assets/sounds/error.wav'),
};

class SoundFx {
  private players: Partial<Record<FxName, AudioPlayer>> = {};
  private lastPlayed = 0;

  private player(name: FxName) {
    return (this.players[name] ??= createAudioPlayer(SOURCES[name])); // tembel oluştur, yeniden kullan
  }

  /** Aynı anda onlarca cihaz görünürse ses yağmuru olmasın diye 800 ms soğuma süresi var. */
  async play(name: FxName, opts: { sound?: boolean; haptic?: boolean } = {}) {
    const { sound = true, haptic = true } = opts;
    const now = Date.now();
    if (now - this.lastPlayed < 800) return;
    this.lastPlayed = now;
    try {
      if (haptic) {
        if (name === 'error') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        else if (name === 'connect') await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        else await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); // hafif titreşim
      }
      if (sound) { const p = this.player(name); await p.seekTo(0); p.play(); }
    } catch (e) { console.warn('[SoundFx]', e); } // FX asla uygulamayı çökertmemeli
  }
}
export const sfx = new SoundFx();
