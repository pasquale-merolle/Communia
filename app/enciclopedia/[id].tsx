import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { diary } from '@/src/domain/seed';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { TextLink } from '@/src/ui/ui';

export default function SchedaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = diary.find((item) => item.id === id);

  return (
    <Shell>
      <TextLink href="/enciclopedia">Torna all’enciclopedia</TextLink>
      {entry ? (
        <View>
          <Text className={classes.meta}>Diario di stagione</Text>
          <Text accessibilityRole="header" className={classes.h1}>
            {entry.title}
          </Text>
          {entry.paragraphs.map((paragraph) => (
            <Text key={paragraph} className={classes.body}>
              {paragraph}
            </Text>
          ))}
          <View className={classes.card}>
            <Text className={classes.body}>Se questa scheda ti fa venire in mente uno scambio, mettilo in bacheca.</Text>
            <TextLink href="/nuovo">Metti un annuncio</TextLink>
          </View>
        </View>
      ) : (
        <Text className={classes.h1}>Questa scheda non c’è</Text>
      )}
    </Shell>
  );
}
