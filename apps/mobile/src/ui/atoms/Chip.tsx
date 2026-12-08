import { Pressable, Text, View } from 'react-native';

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress?: () => void;
}) {
  const className = `min-h-11 justify-center rounded-full border px-3.5 py-2 ${
    selected ? 'border-leafInk bg-leafWash' : 'border-mist bg-paper'
  }`;
  const text = (
    <Text className={`font-sans text-sm leading-5 ${selected ? 'font-semibold text-leafInk' : 'text-leafText'}`}>
      {label}
    </Text>
  );
  if (!onPress) {
    return <View className={className}>{text}</View>;
  }
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={className}
    >
      {text}
    </Pressable>
  );
}
