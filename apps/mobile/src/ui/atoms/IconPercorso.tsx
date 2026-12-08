import Svg, { Circle, Path } from 'react-native-svg';

import { theme } from '@/src/ui/theme';

export function IconPercorso({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="6.5" cy="7" r="2.5" stroke={theme.leafInk} strokeWidth="2" />
      <Circle cx="17.5" cy="17" r="2.5" stroke={theme.leafInk} strokeWidth="2" />
      <Path d="M9 8.2c2.4 0 3.2 2.4 5.2 5.4 1 1.5 2 2.4 3.3 2.4" stroke={theme.leafInk} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}
