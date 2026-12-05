import { Text } from 'react-native';

export function Note({ children }: { children: string }) {
  return (
    <Text className="mb-3 rounded-2xl bg-note p-3 font-sans text-base leading-6 text-leafInk">{children}</Text>
  );
}
