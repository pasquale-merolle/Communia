import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { currentMonth } from '@/src/domain/format';
import { diary } from '@/src/domain/seed';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { TextLink } from '@/src/ui/ui';

export default function EnciclopediaScreen() {
  const router = useRouter();
  const month = currentMonth();
  const now = diary.find((entry) => entry.month === month);

  return (
    <Shell>
      <Text accessibilityRole="header" className={classes.h1}>
        Enciclopedia
      </Text>
      <Text className={classes.lead}>
        Il diario di stagione dice cosa c’è adesso e cosa si pianifica. Serve a non chiedere pomodori a dicembre.
      </Text>
      {now ? (
        <View className={classes.cardEarth}>
          <Text className={classes.meta}>Adesso</Text>
          <Text className={classes.cardTitle}>{now.title}</Text>
          <Text className={classes.body}>{now.paragraphs[0]}</Text>
          <TextLink href={`/enciclopedia/${now.id}`}>Apri la scheda</TextLink>
        </View>
      ) : null}
      {diary.map((entry) => (
        <Pressable
          key={entry.id}
          accessibilityRole="link"
          onPress={() => router.push(`/enciclopedia/${entry.id}`)}
          className={classes.cardPress}
        >
          <Text className={classes.cardTitle}>
            {entry.title}
            {entry.month === month ? ' · Adesso' : ''}
          </Text>
        </Pressable>
      ))}
    </Shell>
  );
}
