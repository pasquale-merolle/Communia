import { ScrollView, View } from 'react-native';

import { memberKindLabel } from '@/src/domain/labels';
import type { MemberKind, Notice } from '@/src/domain/types';
import { Button, Chip, Meta, Title } from '@/src/ui/atoms';
import { ListRow } from '@/src/ui/molecules/ListRow';
import { MapPin } from '@/src/ui/molecules/MapPin';
import { forestShadow } from '@/src/ui/photos';

export function MapPanel({
  name,
  photo,
  place,
  distance,
  kind,
  notices,
  self,
  sheet,
  onWrite,
  onRoute,
  onOpenNotice,
}: {
  name: string;
  photo?: string;
  place: string;
  distance: string;
  kind: MemberKind;
  notices: Notice[];
  self: boolean;
  sheet: boolean;
  onWrite: () => void;
  onRoute: () => void;
  onOpenNotice: (id: string) => void;
}) {
  return (
    <View
      className={`border-mist bg-paper px-4 py-4 ${sheet ? 'rounded-t-[20px] border-t' : 'h-full w-[320px] border-r'}`}
      style={{ boxShadow: forestShadow }}
    >
      <View className="mb-2 flex-row items-center gap-3">
        <MapPin name={name} photo={photo} kind={kind} self={self} />
        <View className="flex-1">
          <Title>{name}</Title>
          <Meta>{place}</Meta>
        </View>
      </View>
      <View className="mb-2 self-start">
        <Chip label={memberKindLabel[kind]} selected={false} />
      </View>
      <Meta>{distance}</Meta>
      <Meta bold>Annunci aperti</Meta>
      <ScrollView className={sheet ? 'max-h-40' : 'flex-1'} style={{ maxHeight: sheet ? 160 : 280 }}>
        {notices.map((notice) => (
          <ListRow key={notice.id} title={notice.title} meta={notice.body} onPress={() => onOpenNotice(notice.id)} />
        ))}
      </ScrollView>
      {self ? null : <Button kind="primary" label="Scrivi" wide onPress={onWrite} />}
      <Button kind="ghost" label="Calcola percorso" wide onPress={onRoute} />
    </View>
  );
}
