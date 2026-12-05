import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { Body, Meta, TextLink, Title } from '@/src/ui/atoms';
import { AppTemplate } from '@/src/ui/templates';

export default function SchedaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board } = useCommunity();
  const entry = board.encyclopedia.find((item) => item.id === id);

  return (
    <AppTemplate title={entry?.title ?? 'Enciclopedia'}>
      <TextLink href="/enciclopedia">Torna all’enciclopedia</TextLink>
      {entry ? (
        <View>
          <Meta bold>Diario di stagione</Meta>
          {entry.paragraphs.map((paragraph) => (
            <Body key={paragraph}>{paragraph}</Body>
          ))}
          <View className="mb-3 rounded-3xl border border-mist bg-paper p-4">
            <Body>Se questa scheda ti fa venire in mente uno scambio, mettilo in bacheca.</Body>
            <TextLink href="/nuovo">Metti un annuncio</TextLink>
          </View>
        </View>
      ) : (
        <Title>Questa scheda non c’è</Title>
      )}
    </AppTemplate>
  );
}
