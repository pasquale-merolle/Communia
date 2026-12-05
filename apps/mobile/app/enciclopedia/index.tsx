import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { currentMonth } from '@/src/domain/format';
import { Body, Meta, TextLink } from '@/src/ui/atoms';
import { ListRow } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function EnciclopediaScreen() {
  const router = useRouter();
  const { board } = useCommunity();
  const month = currentMonth();
  const diary = board.encyclopedia;
  const now = diary.find((entry) => entry.month === month);

  return (
    <AppTemplate>
      <Body>Il diario di stagione dice cosa c’è adesso e cosa si pianifica. Serve a non chiedere pomodori a dicembre.</Body>
      {now ? (
        <View className="mb-3 rounded-3xl bg-cardEarth p-4">
          <Meta bold>Adesso</Meta>
          <Text className="mb-1.5 font-sans text-lg font-semibold leading-6 text-leafInk">{now.title}</Text>
          <Body>{now.paragraphs[0]}</Body>
          <TextLink href={`/enciclopedia/${now.id}`}>Apri la scheda</TextLink>
        </View>
      ) : null}
      {diary.map((entry) => (
        <ListRow
          key={entry.id}
          title={entry.month === month ? `${entry.title} · Adesso` : entry.title}
          onPress={() => router.push(`/enciclopedia/${entry.id}`)}
        />
      ))}
    </AppTemplate>
  );
}
