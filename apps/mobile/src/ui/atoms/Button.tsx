import { Pressable, Text } from 'react-native';

import { forestShadow } from '@/src/ui/photos';

export function Button({
  label,
  onPress,
  kind = 'primary',
  wide = false,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost';
  wide?: boolean;
}) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={primary ? ({ boxShadow: forestShadow } as const) : undefined}
      className={`mb-3 min-h-12 justify-center rounded-full px-8 py-3.5 active:opacity-80 ${
        wide ? 'w-full items-center self-stretch' : 'self-start'
      } ${primary ? 'bg-forest' : 'border border-mist bg-transparent'}`}
    >
      <Text className={`font-sans text-base font-semibold leading-6 ${primary ? 'text-white' : 'text-leafInk'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
