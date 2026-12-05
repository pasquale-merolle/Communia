import { Text, View } from 'react-native';

import { LogoEsteso } from '@/src/ui/atoms/LogoEsteso';
import { Pin } from '@/src/ui/atoms/Pin';

export function Brand({ showPlace = true }: { showPlace?: boolean }) {
  return (
    <View className="mb-4">
      <LogoEsteso />
      {showPlace ? (
        <View className="mt-2 flex-row items-center gap-2">
          <Pin />
          <Text className="font-sans text-[13px] leading-5 text-bark">Ca Bortolani · Valsamoggia</Text>
        </View>
      ) : null}
      <Text className="mt-2 font-sans text-sm leading-5 text-leafText">Da queste parti ci si dà una mano.</Text>
    </View>
  );
}
