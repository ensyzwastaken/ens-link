// Bluetooth cihaz adı değiştirme. Standart yol: GATT Generic Access → Device Name (0x2A00) yazımı.
// Cihaz bu özelliği yazılabilir bırakmadıysa hata döner; UI bunu kullanıcıya açıkça söyler.
import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import type { DeviceController } from '../../../services/controllers';
import { useTheme } from '../../../theme';
import { Button, Dim, GlassCard, H } from '../../../ui/primitives';

export function RenamePanel({ initial, controller, run }: { initial: string; controller: DeviceController; run: (fn: () => Promise<unknown>) => void }) {
  const { colors } = useTheme();
  const [name, setName] = useState(initial);
  const valid = name.trim().length > 0 && name.length <= 32; // GATT Device Name için güvenli sınır
  return (
    <GlassCard>
      <H>Cihazı yeniden adlandır</H>
      <TextInput value={name} onChangeText={setName} maxLength={32} placeholderTextColor={colors.textDim}
        style={{ color: colors.text, backgroundColor: colors.track, borderRadius: 14, paddingHorizontal: 14, height: 46, marginVertical: 12 }} />
      <Button label="Adı kaydet" disabled={!valid || name === initial} onPress={() => run(() => controller.rename(name.trim()))} />
      <View style={{ height: 8 }} />
      <Dim size={11}>Yeni ad, telefonunuzun Bluetooth listesinde görünmesi için cihazı kapatıp açmanız ya da eşleşmeyi yenilemeniz gerekebilir. Bazı cihazlar adı değiştirmeye izin vermez.</Dim>
    </GlassCard>
  );
}
