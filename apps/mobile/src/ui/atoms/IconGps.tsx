import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '@/src/ui/theme';

export function IconGps({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3.5" stroke={theme.leafInk} strokeWidth="2" />
      <Path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" stroke={theme.leafInk} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}
