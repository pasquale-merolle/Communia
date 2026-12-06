import { Text, View } from 'react-native';

import { LocalSvg } from '@/src/ui/atoms/LocalSvg';
import { logoWhiteXml } from '@/src/ui/svg/logoWhite';

export function LogoWhite({ size = 36 }: { size?: number }) {
  return (
    <View className="flex-row items-center gap-2">
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <LocalSvg xml={logoWhiteXml} width={size} height={size} />
      </View>
      <Text className="font-display text-[28px] leading-[34px] text-white">Communia</Text>
    </View>
  );
}
