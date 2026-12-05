import { Text, View } from 'react-native';

import type { MapPin } from '@/src/ui/mapPins';

export type { MapPin };

export function CommunityMap({
  placing,
}: {
  people: MapPin[];
  placing: boolean;
  draft: { lat: number; lng: number } | null;
  onPlace: (lat: number, lng: number) => void;
}) {
  return (
    <View className="mb-3 min-h-[160px] rounded-3xl border border-mist bg-paper p-4">
      <Text className="mb-3 font-sans text-base leading-6 text-leafText">
        La mappa interattiva si apre nel browser, con OpenStreetMap. Su questo schermo restano i nomi e le distanze.
      </Text>
      {placing ? (
        <Text className="font-sans text-[13px] leading-5 text-bark">
          Per mettere il punto, apri Communia nel browser.
        </Text>
      ) : null}
    </View>
  );
}
