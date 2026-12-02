import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Shell } from '@/src/ui/Shell';
import { styles } from '@/src/ui/theme';

export default function ChatListScreen() {
  return (
    <Shell>
      <Lista />
    </Shell>
  );
}

function Lista() {
  const { board, me } = useCommunity();
  const router = useRouter();
  if (!me) return null;
  const threads = board.threads
    .filter((thread) => thread.participantIds.includes(me.id))
    .map((thread) => {
      const messages = board.messages.filter((message) => message.threadId === thread.id);
      const last = [...messages].sort((a, b) => (a.at < b.at ? 1 : -1))[0];
      const otherId = thread.participantIds.find((id) => id !== me.id);
      const other = board.people.find((person) => person.id === otherId);
      return { thread, last, other };
    })
    .sort((a, b) => ((a.last?.at ?? '') < (b.last?.at ?? '') ? 1 : -1));

  return (
    <View>
      <Text accessibilityRole="header" style={styles.h1}>
        Messaggi
      </Text>
      <Text style={styles.lead}>La chat resta nell’app. Inviare non conta come scambio.</Text>
      {threads.length === 0 ? (
        <Text style={styles.body}>Non hai ancora messaggi. Si scrive a partire da un annuncio.</Text>
      ) : null}
      {threads.map(({ thread, last, other }) => (
        <Pressable key={thread.id} accessibilityRole="link" onPress={() => router.push(`/chat/${thread.id}`)} style={styles.card}>
          <Text style={styles.cardTitle}>{other?.name ?? 'Qualcuno'}</Text>
          <Text style={styles.body}>{last?.body ?? 'Nessun messaggio'}</Text>
          {last ? <Text style={styles.muted}>{formatWhen(last.at)}</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}
