import { View } from 'react-native';

import { LocalSvg } from '@/src/ui/atoms/LocalSvg';
import { logoCommuniaXml } from '@/src/ui/svg/logoCommunia';

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LocalSvg xml={logoCommuniaXml} width={size} height={size} />
    </View>
  );
}
