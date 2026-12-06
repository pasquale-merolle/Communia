import { View } from 'react-native';

import { LocalSvg } from '@/src/ui/atoms/LocalSvg';
import { cerchioXml } from '@/src/ui/svg/cerchio';
import { luoghiXml } from '@/src/ui/svg/luoghi';
import { scambiXml } from '@/src/ui/svg/scambi';
import { spiritoXml } from '@/src/ui/svg/spirito';

const figures = {
  spirito: spiritoXml,
  scambi: scambiXml,
  luoghi: luoghiXml,
  cerchio: cerchioXml,
} as const;

export function IntroFigure({
  kind,
  desktop = false,
}: {
  kind: keyof typeof figures;
  desktop?: boolean;
}) {
  const width = desktop ? 288 : 264;
  const height = desktop ? 240 : 220;
  return (
    <View style={{ width, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <LocalSvg xml={figures[kind]} width={width} height={height} />
    </View>
  );
}
