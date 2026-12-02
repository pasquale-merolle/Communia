import { Text, View } from 'react-native';

import type { MapPin } from '@/src/ui/mapPins';
import { styles } from '@/src/ui/theme';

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
    <View style={[styles.card, { minHeight: 160 }]}>
      <Text style={styles.body}>
        La mappa interattiva si apre nel browser, con OpenStreetMap. Su questo schermo restano i nomi e le distanze.
      </Text>
      {placing ? <Text style={styles.muted}>Per mettere il punto, apri Communia nel browser.</Text> : null}
    </View>
  );
}
