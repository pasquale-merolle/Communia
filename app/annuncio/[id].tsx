import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { useCommunity } from '@/src/data/store';
import { asPoint, distanceKm, formatDistance, formatHours, formatScore } from '@/src/domain/format';
import { categoryLabel, kindLabel } from '@/src/domain/labels';
import { classes } from '@/src/ui/classes';
import { Shell } from '@/src/ui/Shell';
import { Button, TextLink } from '@/src/ui/ui';

export default function AnnuncioScreen() {
  return (
    <Shell>
      <Annuncio />
    </Shell>
  );
}

function Annuncio() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { board, me, openThread } = useCommunity();
  const router = useRouter();
  const notice = board.notices.find((item) => item.id === id);
  if (!me) return null;
  if (!notice) {
    return (
      <View>
        <Text className={classes.h1}>Questo annuncio non c’è più</Text>
        <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      </View>
    );
  }
  const author = board.people.find((person) => person.id === notice.authorId);
  const mine = author?.id === me.id;
  const here = asPoint(me);
  const there = author ? asPoint(author) : null;
  const distance = mine ? 'sei tu' : here && there ? formatDistance(distanceKm(here, there)) : 'punto non messo';
  const saldo = author ? author.hoursGiven - author.hoursReceived : 0;

  return (
    <View>
      <TextLink href="/bacheca">Torna alla bacheca</TextLink>
      <Text className={classes.meta}>
        {categoryLabel[notice.category]} · {kindLabel[notice.kind]} · {notice.intent === 'offro' ? 'Offro' : 'Cerco'}
      </Text>
      <Text accessibilityRole="header" className={classes.h1}>
        {notice.title}
      </Text>
      <Text className={classes.body}>{notice.body}</Text>
      {author ? (
        <View className={classes.card}>
          <Text className={classes.cardTitle}>{author.name}</Text>
          <Text className={classes.body}>{author.place}</Text>
          <Text className={classes.body}>{distance}</Text>
          <Text className={classes.body}>
            {author.feedbackCount === 0
              ? 'Reputazione: ancora nessun feedback'
              : `Reputazione: ${formatScore(author.reputation)} su 5 · ${author.feedbackCount} feedback`}
          </Text>
          <Text className={classes.body}>Banca del tempo: {formatHours(saldo)}</Text>
          <Text className={classes.muted}>{author.about}</Text>
        </View>
      ) : null}
      {author && !mine ? (
        <Button
          label={`Scrivi a ${author.name}`}
          onPress={() => {
            const threadId = openThread(author.id, notice.id);
            if (threadId) router.push(`/chat/${threadId}`);
          }}
        />
      ) : null}
      {mine ? <Text className={classes.body}>Questo annuncio è tuo.</Text> : null}
      <TextLink href={author && !mine ? `/concludi?con=${author.id}&annuncio=${notice.id}` : '/concludi'}>
        Segna uno scambio concluso
      </TextLink>
      <Text className={classes.muted}>
        Un messaggio non basta. Si segna concluso solo quando il dono, lo scambio, il prestito o le ore hanno portato valore.
      </Text>
    </View>
  );
}
