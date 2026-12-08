import Svg, { Path } from 'react-native-svg';

import { theme } from '@/src/ui/theme';

export function IconTogliPosizione({ size = 20 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 21s7-6.2 7-11.2A7 7 0 1 0 5 9.8C5 14.8 12 21 12 21Z"
        stroke={theme.leafInk}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <Path d="M9.8 8.2l4.4 4.4M14.2 8.2l-4.4 4.4" stroke={theme.leafInk} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}
