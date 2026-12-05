import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Brand } from '@/src/ui/molecules/Brand';
import { forestShadow } from '@/src/ui/photos';

export function GuestPanel({ children }: { children: ReactNode }) {
  return (
    <View
      className="w-full rounded-t-3xl bg-paper px-6 pb-8 pt-6 lg:max-w-[400px] lg:rounded-3xl lg:px-7 lg:py-8"
      style={{ boxShadow: forestShadow }}
    >
      <Brand />
      {children}
    </View>
  );
}
