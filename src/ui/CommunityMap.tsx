import { Text, View } from 'react-native';

import { classes } from '@/src/ui/classes';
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
    <View className={`${classes.card} min-h-[160px]`}>
      <Text className={classes.body}>
        La mappa interattiva si apre nel browser, con OpenStreetMap. Su questo schermo restano i nomi e le distanze.
      </Text>
      {placing ? <Text className={classes.muted}>Per mettere il punto, apri Communia nel browser.</Text> : null}
    </View>
  );
}
