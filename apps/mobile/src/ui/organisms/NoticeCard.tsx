import { Image, Pressable, Text, View } from 'react-native';

import { PlaceDisc } from '@/src/ui/atoms/PlaceDisc';
import { photos } from '@/src/ui/photos';

export function NoticeCard({
  category,
  kind,
  intent,
  title,
  body,
  author,
  place,
  distance,
  hasPlace,
  closedSummary,
  onPress,
}: {
  category: string;
  kind: string;
  intent: string;
  title: string;
  body: string;
  author: string;
  place: string;
  distance: string;
  hasPlace: boolean;
  closedSummary?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      className="mb-3 overflow-hidden rounded-3xl border border-mist bg-paper"
    >
      <Image
        source={photos.savigno2}
        resizeMode="cover"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="w-full"
        style={{ height: 144 }}
      />
      <View className="p-4">
        <Text className="mb-1 font-sans text-[13px] font-semibold leading-5 text-bark">
          {category} · {kind} · {intent}
        </Text>
        <Text className="mb-1.5 font-sans text-lg font-semibold leading-6 text-leafInk">{title}</Text>
        <Text className="mb-2 font-sans text-base leading-6 text-leafText">{body}</Text>
        <View className="flex-row items-center gap-2">
          {hasPlace ? <PlaceDisc /> : null}
          <Text className="flex-1 font-sans text-[13px] leading-5 text-bark">
            {author} · {place} · {distance}
          </Text>
        </View>
        {closedSummary ? (
          <Text className="mt-2 font-sans text-[13px] leading-5 text-bark">{closedSummary}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}
