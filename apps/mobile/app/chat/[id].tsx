import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View, useWindowDimensions } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { formatWhen } from '@/src/domain/format';
import { Button, Meta, TextLink, Title } from '@/src/ui/atoms';
import { ChatRow, Field } from '@/src/ui/molecules';
import { DESKTOP } from '@/src/ui/photos';
import { AppTemplate } from '@/src/ui/templates';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board } = useCommunity();
  const threadId = typeof id === 'string' ? id : '';
  const thread = board.threads.find((item) => item.id === threadId);
  const { me } = useCommunity();
  const other = me
    ? board.people.find((person) => person.id === thread?.participantIds.find((personId) => personId !== me.id))
    : undefined;
  return (
    <AppTemplate title={other?.name ?? 'Messaggi'} content="feed">
      <Conversazione />
    </AppTemplate>
  );
}

function Conversazione() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board, me, sendMessage, markThreadRead } = useCommunity();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const desktop = width >= DESKTOP;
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
        <Title>Questa conversazione non c’è</Title>
        <TextLink href="/chat">Torna ai messaggi</TextLink>
      </View>
    );
  }
  const other = board.people.find((person) => person.id === thread.participantIds.find((personId) => personId !== me.id));
  const messages = board.messages
    .filter((message) => message.threadId === thread.id)
    .sort((a, b) => (a.at > b.at ? 1 : -1));

  const threads = board.threads
    .filter((item) => item.participantIds.includes(me.id))
    .map((item) => {
      const threadMessages = board.messages.filter((message) => message.threadId === item.id);
      const last = [...threadMessages].sort((a, b) => (a.at < b.at ? 1 : -1))[0];
      const otherId = item.participantIds.find((personId) => personId !== me.id);
      const person = board.people.find((entry) => entry.id === otherId);
      return { thread: item, last, other: person };
    })
    .sort((a, b) => ((a.last?.at ?? '') < (b.last?.at ?? '') ? 1 : -1));

  const threadPane = (
    <View className="flex-1">
      <TextLink href="/chat">Torna ai messaggi</TextLink>
      {other ? <Meta>{other.place}</Meta> : null}
      {messages.map((message) => {
        const author = board.people.find((person) => person.id === message.authorId);
        const mine = message.authorId === me.id;
        return (
          <View
            key={message.id}
            className={mine ? 'mb-2.5 self-end rounded-2xl bg-leafWash p-4' : 'mb-2.5 self-start rounded-2xl bg-cardEarth p-4'}
          >
            <Meta bold>{`${author?.name ?? 'Qualcuno'} · ${formatWhen(message.at)}`}</Meta>
            <Text className="font-sans text-base leading-6 text-leafText">{message.body}</Text>
          </View>
        );
      })}
      <Field label="Messaggio" placeholder="Scrivi un messaggio" value={text} onChangeText={setText} multiline />
      <Button
        label="Invia"
        onPress={() => {
          sendMessage(thread.id, text);
          setText('');
        }}
      />
      <Meta>Inviare non conta come scambio.</Meta>
      {other ? (() => {
        if (thread.noticeId) {
          const linked = board.notices.find((item) => item.id === thread.noticeId);
          if (!linked || linked.authorId !== me.id) return null;
          return (
            <TextLink href={`/concludi?annuncio=${thread.noticeId}&con=${other.id}`}>
              Chiudi il cerchio
            </TextLink>
          );
        }
        return (
          <TextLink href={`/concludi?con=${other.id}`}>Proponi uno scambio</TextLink>
        );
      })() : null}
    </View>
  );

  if (!desktop) return threadPane;

  return (
    <View className="flex-row gap-6">
      <View className="w-[320px]">
        {threads.map(({ thread: item, last, other: person }) => (
          <ChatRow
            key={item.id}
            name={person?.name ?? 'Qualcuno'}
            preview={last?.body ?? 'Nessun messaggio'}
            when={last ? formatWhen(last.at) : undefined}
            onPress={() => router.push(`/chat/${item.id}`)}
          />
        ))}
      </View>
      {threadPane}
    </View>
  );
}
