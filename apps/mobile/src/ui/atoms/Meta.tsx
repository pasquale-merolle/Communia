import { Text } from 'react-native';

export function Meta({ children, bold = false }: { children: string; bold?: boolean }) {
  return (
    <Text className={`mb-1 font-sans text-[13px] leading-5 text-bark ${bold ? 'font-semibold' : ''}`}>
      {children}
    </Text>
  );
}
