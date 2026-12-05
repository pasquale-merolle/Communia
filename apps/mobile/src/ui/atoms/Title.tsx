import { Text } from 'react-native';

export function Title({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mb-2 font-sans text-[22px] font-semibold leading-7 text-leafInk">
      {children}
    </Text>
  );
}
