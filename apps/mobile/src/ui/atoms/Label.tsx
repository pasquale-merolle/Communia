import { Text } from 'react-native';

export function Label({ children }: { children: string }) {
  return <Text className="mb-1 font-sans text-base font-semibold leading-6 text-leafInk">{children}</Text>;
}
