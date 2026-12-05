import { Text, View } from 'react-native';

import { LogoMark } from '@/src/ui/atoms/LogoMark';

export function LogoEsteso({ size = 28 }: { size?: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <LogoMark size={size} />
      <Text className="font-display text-[22px] leading-7 text-leafInk">Communia</Text>
    </View>
  );
}
