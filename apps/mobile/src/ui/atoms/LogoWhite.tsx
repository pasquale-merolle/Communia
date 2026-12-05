import { Text, View } from 'react-native';

import { LogoMark } from '@/src/ui/atoms/LogoMark';

export function LogoWhite({ size = 24 }: { size?: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <LogoMark size={size} inverted />
      <Text className="font-display text-lg leading-6 text-white">Communia</Text>
    </View>
  );
}
