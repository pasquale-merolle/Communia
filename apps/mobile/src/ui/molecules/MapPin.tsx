import { View } from 'react-native';

import type { MemberKind } from '@/src/domain/types';
import { Avatar } from '@/src/ui/atoms/Avatar';
import { memberKindColor, theme } from '@/src/ui/theme';

export function MapPin({
  name,
  photo,
  kind,
  self = false,
}: {
  name: string;
  photo?: string;
  kind: MemberKind;
  self?: boolean;
}) {
  const ring = self ? 40 : 36;
  const face = self ? 26 : 28;
  return (
    <View
      className="items-center justify-center"
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: self ? 2 : 0,
        borderColor: self ? theme.goldenrod : 'transparent',
      }}
    >
      <View
        className="items-center justify-center"
        style={{
          width: ring,
          height: ring,
          borderRadius: ring / 2,
          borderWidth: 2,
          borderColor: memberKindColor[kind],
          backgroundColor: theme.paper,
        }}
      >
        <Avatar name={name} photo={photo} size={face} />
      </View>
    </View>
  );
}
