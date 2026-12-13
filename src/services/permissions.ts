// İzin isteme: Onboarding'in son adımı bunu çağırır.
//  • Android 12+  : BLUETOOTH_SCAN + BLUETOOTH_CONNECT (konum gerekmez; manifest'te neverForLocation)
//  • Android ≤ 11 : ACCESS_FINE_LOCATION (BLE taraması için Android'in kuralı; konum verisi toplanmaz)
//  • iOS          : izin penceresi, BleManager ilk kez durum sorgulayınca sistem tarafından açılır
import { PermissionsAndroid, Platform } from 'react-native';
import { BleManager } from 'react-native-ble-plx';

export async function requestBluetoothPermissions(): Promise<boolean> {
  if (Platform.OS === 'android') {
    const P = PermissionsAndroid.PERMISSIONS;
    const wanted = Platform.Version >= 31 ? [P.BLUETOOTH_SCAN, P.BLUETOOTH_CONNECT] : [P.ACCESS_FINE_LOCATION];
    const res = await PermissionsAndroid.requestMultiple(wanted);
    return Object.values(res).every((v) => v === 'granted');
  }
  // iOS: durum sorgusu sistem izin penceresini tetikler; 'Unauthorized' = kullanıcı reddetti
  const m = new BleManager();
  const state = await new Promise<string>((resolve) => {
    const sub = m.onStateChange((s) => { if (s !== 'Unknown' && s !== 'Resetting') { sub.remove(); resolve(s); } }, true);
  });
  m.destroy();
  return state !== 'Unauthorized' && state !== 'Unsupported';
}
