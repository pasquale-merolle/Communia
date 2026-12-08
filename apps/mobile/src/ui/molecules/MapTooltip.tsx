import { Text, View } from 'react-native';

import { Button } from '@/src/ui/atoms/Button';
import { forestShadow } from '@/src/ui/photos';

export function MapTooltip({
  name,
  placeKind,
  distance,
  onRoute,
}: {
  name: string;
  placeKind: string;
  distance: string;
  onRoute: () => void;
}) {
  return (
    <View className="w-[220px] rounded-xl border border-mist bg-paper px-3.5 py-3" style={{ boxShadow: forestShadow }}>
      <Text className="font-sans text-base font-semibold leading-6 text-leafInk">{name}</Text>
      <Text className="font-sans text-[13px] leading-5 text-bark">{placeKind}</Text>
      <Text className="mb-2 font-sans text-[13px] leading-5 text-leafText">{distance}</Text>
      <Button kind="ghost" label="Calcola percorso" onPress={onRoute} />
    </View>
  );
}
