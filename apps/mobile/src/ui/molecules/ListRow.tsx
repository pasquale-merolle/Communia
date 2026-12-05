import { Pressable, Text } from 'react-native';

export function ListRow({
  title,
  meta,
  body,
  unread,
  onPress,
}: {
  title: string;
  meta?: string;
  body?: string;
  unread?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      className="mb-3 rounded-3xl bg-paper p-4"
    >
      {meta ? <Text className="mb-1 font-sans text-[13px] font-semibold leading-5 text-bark">{meta}</Text> : null}
      <Text className={`font-sans text-base leading-6 text-leafInk ${unread ? 'font-semibold' : ''}`}>{title}</Text>
      {body ? <Text className={`mt-1 font-sans text-base leading-6 text-leafText ${unread ? 'font-semibold' : ''}`}>{body}</Text> : null}
    </Pressable>
  );
}
