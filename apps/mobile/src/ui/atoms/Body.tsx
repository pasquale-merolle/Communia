import type { ReactNode } from 'react';
import { Text } from 'react-native';

export function Body({ children }: { children: ReactNode }) {
  return <Text className="mb-3 font-sans text-base leading-6 text-leafText">{children}</Text>;
}
