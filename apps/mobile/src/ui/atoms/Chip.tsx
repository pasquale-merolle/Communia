import { Pressable, Text } from 'react-native';

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`min-h-11 justify-center rounded-full border px-3.5 py-2 ${
        selected ? 'border-leafInk bg-leafWash' : 'border-mist bg-paper'
      }`}
    >
      <Text className={`font-sans text-sm leading-5 ${selected ? 'font-semibold text-leafInk' : 'text-leafText'}`}>
        {label}
      </Text>
    </Pressable>
  );
}
