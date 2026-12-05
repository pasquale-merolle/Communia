import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Body } from '@/src/ui/atoms';
import { ChatRow } from '@/src/ui/molecules';
import { AppTemplate } from '@/src/ui/templates';

export default function ChatListScreen() {
  return (
    <AppTemplate>
      <Lista />
    </AppTemplate>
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
      <Body>Si scrive da un annuncio. Inviare non è uno scambio.</Body>
      {threads.length === 0 ? (
        <Body>Non hai ancora messaggi. Si scrive a partire da un annuncio.</Body>
      ) : null}
      {threads.map(({ thread, last, other }) => (
        <ChatRow
          key={thread.id}
          name={other?.name ?? 'Qualcuno'}
          preview={last?.body ?? 'Nessun messaggio'}
          when={last ? formatWhen(last.at) : undefined}
          onPress={() => router.push(`/chat/${thread.id}`)}
        />
      ))}
    </View>
  );
}
