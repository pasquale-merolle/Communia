import { Text } from 'react-native';

export function DisplayTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mb-2 font-sans text-[28px] font-semibold leading-[34px] text-leafInk">
      {children}
    </Text>
  );
}
