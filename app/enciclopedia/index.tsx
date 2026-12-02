import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { currentMonth } from '@/src/domain/format';
import { diary } from '@/src/domain/seed';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';

export default function EnciclopediaScreen() {
  const router = useRouter();
  const month = currentMonth();
  const now = diary.find((entry) => entry.month === month);

  return (
    <Shell>
      <Text accessibilityRole="header" style={styles.h1}>
        Enciclopedia
      </Text>
      <Text style={styles.lead}>
        Il diario di stagione dice cosa c’è adesso e cosa si pianifica. Serve a non chiedere pomodori a dicembre.
      </Text>
      {now ? (
        <View style={styles.card}>
          <Text style={styles.meta}>Adesso</Text>
          <Text style={styles.cardTitle}>{now.title}</Text>
          <Text style={styles.body}>{now.paragraphs[0]}</Text>
          <Pressable accessibilityRole="link" onPress={() => router.push(`/enciclopedia/${now.id}`)}>
            <Text style={styles.textLink}>Apri la scheda</Text>
          </Pressable>
        </View>
      ) : null}
      {diary.map((entry) => (
        <Pressable key={entry.id} accessibilityRole="link" onPress={() => router.push(`/enciclopedia/${entry.id}`)} style={styles.card}>
          <Text style={styles.cardTitle}>
            {entry.title}
            {entry.month === month ? ' · Adesso' : ''}
          </Text>
        </Pressable>
      ))}
    </Shell>
  );
}
