import { Pressable, Text, View } from 'react-native';

import { Avatar } from '@/src/ui/atoms/Avatar';

export function ChatRow({
  name,
  preview,
  when,
  onPress,
}: {
  name: string;
  preview: string;
  when?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      className="mb-3 flex-row items-start gap-3 rounded-3xl bg-paper p-4"
    >
      <Avatar name={name} size={44} />
      <View className="flex-1">
        <Text className="mb-1 font-sans text-base font-semibold leading-6 text-leafInk">{name}</Text>
        <Text className="font-sans text-base leading-6 text-leafText">{preview}</Text>
        {when ? <Text className="mt-1 font-sans text-[13px] leading-5 text-bark">{when}</Text> : null}
      </View>
    </Pressable>
  );
}
