import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { Button, Field, TextLink } from '@/src/ui/ui';

export default function ChatScreen() {
  return (
    <Shell>
      <Conversazione />
    </Shell>
  );
}

function Conversazione() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board, me, sendMessage, markThreadRead } = useCommunity();
  const [text, setText] = useState('');
  const threadId = typeof id === 'string' ? id : '';

  useEffect(() => {
    if (threadId) markThreadRead(threadId);
  }, [threadId, markThreadRead, board.alerts]);

  if (!me) return null;
  const thread = board.threads.find((item) => item.id === threadId);
  if (!thread || !thread.participantIds.includes(me.id)) {
    return (
      <View>
        <Text className={classes.h1}>Questa conversazione non c’è</Text>
        <TextLink href="/chat">Torna ai messaggi</TextLink>
      </View>
    );
  }
  const other = board.people.find((person) => person.id === thread.participantIds.find((personId) => personId !== me.id));
  const messages = board.messages
    .filter((message) => message.threadId === thread.id)
    .sort((a, b) => (a.at > b.at ? 1 : -1));

  return (
    <View>
      <TextLink href="/chat">Torna ai messaggi</TextLink>
      <Text accessibilityRole="header" className={classes.h1}>
        {other?.name ?? 'Messaggi'}
      </Text>
      {other ? <Text className={classes.muted}>{other.place}</Text> : null}
      {messages.map((message) => {
        const author = board.people.find((person) => person.id === message.authorId);
        const mine = message.authorId === me.id;
        return (
          <View
            key={message.id}
            className={mine ? 'mb-2.5 self-end rounded-2xl bg-leafWash p-4' : 'mb-2.5 self-start rounded-2xl bg-cardEarth p-4'}
          >
            <Text className={classes.meta}>
              {author?.name ?? 'Qualcuno'} · {formatWhen(message.at)}
            </Text>
            <Text className={classes.body}>{message.body}</Text>
          </View>
        );
      })}
      <Field label="Messaggio" value={text} onChangeText={setText} multiline />
      <Button
        label="Invia"
        onPress={() => {
          sendMessage(thread.id, text);
          setText('');
        }}
      />
      <Text className={classes.muted}>Inviare non conta come scambio.</Text>
      {other ? (
        <TextLink href={`/concludi?con=${other.id}${thread.noticeId ? `&annuncio=${thread.noticeId}` : ''}`}>
          Segna lo scambio come concluso
        </TextLink>
      ) : null}
    </View>
  );
}
