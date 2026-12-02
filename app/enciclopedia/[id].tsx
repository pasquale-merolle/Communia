import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { diary } from '@/src/domain/seed';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';
import { TextLink } from '@/src/ui/ui';

export default function SchedaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const entry = diary.find((item) => item.id === id);

  return (
    <Shell>
      <TextLink href="/enciclopedia">Torna all’enciclopedia</TextLink>
      {entry ? (
        <View>
          <Text style={styles.meta}>Diario di stagione</Text>
          <Text accessibilityRole="header" style={styles.h1}>
            {entry.title}
          </Text>
          {entry.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={styles.body}>
              {paragraph}
            </Text>
          ))}
          <View style={styles.card}>
            <Text style={styles.body}>Se questa scheda ti fa venire in mente uno scambio, mettilo in bacheca.</Text>
            <TextLink href="/nuovo">Metti un annuncio</TextLink>
          </View>
        </View>
      ) : (
        <Text style={styles.h1}>Questa scheda non c’è</Text>
      )}
    </Shell>
  );
}
