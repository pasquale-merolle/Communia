import { Text, View } from 'react-native';

import { memberKindLabel, memberKinds } from '@/src/domain/labels';
import { forestShadow } from '@/src/ui/photos';
import { memberKindColor, theme } from '@/src/ui/theme';

export function MapLegend() {
  return (
    <View className="rounded-2xl border border-mist bg-paper px-3 py-2" style={{ boxShadow: forestShadow }}>
      <Text className="mb-1 font-sans text-[13px] font-semibold leading-5 text-leafInk">Tipi</Text>
      {memberKinds.map((kind) => (
        <View key={kind} className="flex-row items-center gap-2 py-0.5">
          <View
            className="rounded-full"
            style={{ width: 10, height: 10, backgroundColor: memberKindColor[kind], borderWidth: 1, borderColor: theme.paper }}
          />
          <Text className="font-sans text-[13px] leading-5 text-leafText">{memberKindLabel[kind]}</Text>
        </View>
      ))}
    </View>
  );
}
